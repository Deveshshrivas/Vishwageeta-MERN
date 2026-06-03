const crypto = require('crypto');
const { randomUUID } = require('crypto');
const { Op } = require('sequelize');
const {
  MembershipPlan,
  UserProfile,
  UserMembership,
  User,
} = require('../database/models');
const catchAsync = require('../utils/catchAsync');
const { getPhonePe } = require('../config/phonepe');
const { CLIENT_URL } = require('../config/env');
const { StandardCheckoutPayRequest } = require('@phonepe-pg/pg-sdk-node');

function genReceipt() {
  return `MEM${Date.now().toString().slice(-8)}`;
}

function calcEndDate(durationUnit, durationValue) {
  if (durationUnit === 'lifetime') return null;
  const d = new Date();
  if (durationUnit === 'year') d.setFullYear(d.getFullYear() + durationValue);
  if (durationUnit === 'month') d.setMonth(d.getMonth() + durationValue);
  return d.toISOString().split('T')[0];
}

// Plans (public)

// GET /api/membership/plans
exports.getPlans = catchAsync(async (req, res) => {
  const plans = await MembershipPlan.findAll({
    where: { is_active: true },
    order: [['createdAt', 'ASC']],
  });
  res.json({ success: true, plans });
});

// Profile (using UserProfile from migration)

// GET /api/membership/profile
exports.getProfile = catchAsync(async (req, res) => {
  const profile = await UserProfile.findOne({
    where: { userId: req.user.id },
  });
  res.json({ success: true, profile: profile || null });
});

// POST /api/membership/profile — create or update
exports.saveProfile = catchAsync(async (req, res) => {
  const { phone, date_of_birth, fullName, fatherName, state, city, address, occupation } = req.body;

  const data = {
    phone: phone || null,
    date_of_birth: date_of_birth || null,
    fullName: fullName || null,
    fatherName: fatherName || null,
    state: state || null,
    city: city || null,
    address: address || null,
    occupation: occupation || null,
  };
  if (req.file) data.photo_url = req.file.relativePath;

  let profile = await UserProfile.findOne({ where: { userId: req.user.id } });
  if (profile) {
    await profile.update(data);
  } else {
    profile = await UserProfile.create({ ...data, userId: req.user.id });
  }
  res.json({ success: true, profile });
});

// Subscription

// GET /api/membership/my-subscription
exports.getMySubscription = catchAsync(async (req, res) => {
  const sub = await UserMembership.findOne({
    where: { userId: req.user.id, status: ['active', 'pending'] },
    include: [{ model: MembershipPlan, as: 'plan' }],
    order: [['createdAt', 'DESC']],
  });

  // Auto-expire
  if (
    sub &&
    sub.status === 'active' &&
    sub.end_date &&
    new Date(sub.end_date) < new Date()
  ) {
    await sub.update({ status: 'expired' });
    sub.status = 'expired';
  }

  res.json({ success: true, subscription: sub || null });
});

// POST /api/membership/create-order — initiate PhonePe order
exports.createOrder = catchAsync(async (req, res) => {
  const { planId } = req.body;
  const plan = await MembershipPlan.findByPk(planId);
  if (!plan || !plan.is_active)
    return res.status(404).json({ success: false, message: 'Plan not found' });

  const profile = await UserProfile.findOne({
    where: { userId: req.user.id },
  });
  if (!profile)
    return res
      .status(400)
      .json({ success: false, message: 'Please complete your profile first' });

  // Block if active subscription exists
  const existing = await UserMembership.findOne({
    where: { userId: req.user.id, status: 'active' },
  });
  if (existing) {
    if (existing.end_date && new Date(existing.end_date) < new Date()) {
      await existing.update({ status: 'expired' });
    } else {
      return res.status(400).json({
        success: false,
        message:
          'You already have an active membership. You can renew after it expires.',
      });
    }
  }

  const receiptNumber = genReceipt();
  const merchantOrderId = `MEM-${receiptNumber}-${randomUUID().slice(0, 8)}`;

  const sub = await UserMembership.create({
    userId: req.user.id,
    planId: plan.id,
    start_date: new Date().toISOString().split('T')[0],
    status: 'pending',
    payment_ref: merchantOrderId,
  });

  const redirectUrl = `${CLIENT_URL}/portal/membership/callback?ref=${receiptNumber}`;

  const request = StandardCheckoutPayRequest.builder()
    .merchantOrderId(merchantOrderId)
    .amount(Math.round(Number(plan.price) * 100)) // paise
    .redirectUrl(redirectUrl)
    .build();

  const response = await getPhonePe().pay(request);

  res.json({
    success: true,
    subscriptionId: sub.id,
    redirectUrl: response.redirectUrl,
    planName: plan.name,
    memberName: req.user.name,
    memberEmail: req.user.email,
    memberPhone: profile.phone,
  });
});

// POST /api/membership/verify-payment — verify after PhonePe redirect
exports.verifyPayment = catchAsync(async (req, res) => {
  const { subscriptionId } = req.body;

  const sub = await UserMembership.findByPk(subscriptionId, {
    include: [{ model: MembershipPlan, as: 'plan' }],
  });
  if (!sub)
    return res
      .status(404)
      .json({ success: false, message: 'Subscription not found' });

  if (sub.status === 'active')
    return res.json({
      success: true,
      subscription: sub,
      message: 'Already active',
    });

  const merchantOrderId = sub.payment_ref;
  const statusResponse = await getPhonePe().getOrderStatus(merchantOrderId);

  if (statusResponse.state === 'COMPLETED') {
    const endDate = calcEndDate(
      sub.plan.duration_unit,
      sub.plan.duration_value
    );

    await sub.update({
      status: 'active',
      end_date: endDate,
    });

    return res.json({
      success: true,
      subscription: sub,
      message: 'Membership activated successfully!',
    });
  }

  if (statusResponse.state === 'FAILED') {
    await sub.update({ status: 'cancelled' });
    return res.status(400).json({ success: false, message: 'Payment failed' });
  }

  res.status(202).json({
    success: false,
    message: 'Payment pending',
    state: statusResponse.state,
  });
});

// Admin routes

// GET /api/membership/admin/plans
exports.adminGetPlans = catchAsync(async (req, res) => {
  const plans = await MembershipPlan.findAll({
    order: [['createdAt', 'DESC']],
  });
  res.json({ success: true, plans });
});

// POST /api/membership/admin/plans
exports.adminCreatePlan = catchAsync(async (req, res) => {
  let { name, price, duration_value, duration_unit, is_active } = req.body;
  if (!name || price === undefined || price === '' || !duration_unit)
    return res.status(400).json({
      success: false,
      message: 'Name, price and duration are required',
    });

  const plan = await MembershipPlan.create({
    name: name.trim(),
    price: Number(price),
    duration_value:
      duration_unit === 'lifetime' ? null : Number(duration_value) || 1,
    duration_unit,
    is_active: is_active === false || is_active === 'false' ? false : true,
  });
  res.status(201).json({ success: true, plan });
});

// PUT /api/membership/admin/plans/:id
exports.adminUpdatePlan = catchAsync(async (req, res) => {
  const plan = await MembershipPlan.findByPk(req.params.id);
  if (!plan)
    return res.status(404).json({ success: false, message: 'Plan not found' });

  let { name, price, duration_value, duration_unit, is_active } = req.body;

  await plan.update({
    name: name?.trim() || plan.name,
    price: price !== undefined ? Number(price) : plan.price,
    duration_unit: duration_unit || plan.duration_unit,
    duration_value:
      (duration_unit || plan.duration_unit) === 'lifetime'
        ? null
        : Number(duration_value) || plan.duration_value,
    is_active: is_active === false || is_active === 'false' ? false : true,
  });
  res.json({ success: true, plan });
});

// DELETE /api/membership/admin/plans/:id
exports.adminDeletePlan = catchAsync(async (req, res) => {
  const plan = await MembershipPlan.findByPk(req.params.id);
  if (!plan)
    return res.status(404).json({ success: false, message: 'Plan not found' });
  await plan.destroy();
  res.json({ success: true, message: 'Plan deleted' });
});

// GET /api/membership/admin/members
exports.adminGetMembers = catchAsync(async (req, res) => {
  const { search, status } = req.query;
  const userWhere = {};
  if (search)
    userWhere[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { email: { [Op.like]: `%${search}%` } },
    ];
  if (status === 'disabled') userWhere.isActive = false;
  else userWhere.isActive = true;

  const profiles = await UserProfile.findAll({
    include: [
      {
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'email', 'isActive'],
        where: userWhere,
      },
      {
        model: UserMembership,
        as: 'subscriptions',
        include: [{ model: MembershipPlan, as: 'plan' }],
        order: [['createdAt', 'DESC']],
        limit: 1,
        separate: true,
      },
    ],
    order: [['createdAt', 'DESC']],
  });
  res.json({ success: true, members: profiles });
});

// GET /api/membership/subscription-status/:ref
exports.checkSubscriptionStatus = catchAsync(async (req, res) => {
  const sub = await UserMembership.findOne({
    where: { payment_ref: req.params.ref },
    include: [
      { model: MembershipPlan, as: 'plan' },
      { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
    ],
  });
  if (!sub)
    return res
      .status(404)
      .json({ success: false, message: 'Subscription not found' });

  // Attach profile for receipt
  const profile = await UserProfile.findOne({
    where: { userId: req.user.id },
  });

  const buildResponse = (s) => ({
    success: true,
    status: 'active',
    subscription: { ...s.toJSON(), profile: profile || null },
  });

  if (sub.status === 'active') return res.json(buildResponse(sub));

  // Poll PhonePe for latest status
  const merchantOrderId = sub.payment_ref;
  const statusResponse = await getPhonePe().getOrderStatus(merchantOrderId);

  if (statusResponse.state === 'COMPLETED') {
    const endDate = calcEndDate(
      sub.plan.duration_unit,
      sub.plan.duration_value
    );
    await sub.update({
      status: 'active',
      end_date: endDate,
    });
    const updated = await UserMembership.findByPk(sub.id, {
      include: [
        { model: MembershipPlan, as: 'plan' },
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
      ],
    });
    return res.json(buildResponse(updated));
  }

  if (statusResponse.state === 'FAILED') {
    await sub.update({ status: 'cancelled' });
    return res.json({ success: false, status: 'failed' });
  }

  res.json({ success: false, status: 'pending' });
});

// GET /api/membership/payment-history
exports.getPaymentHistory = catchAsync(async (req, res) => {
  const subs = await UserMembership.findAll({
    where: { userId: req.user.id },
    include: [{ model: MembershipPlan, as: 'plan' }],
    order: [['createdAt', 'DESC']],
  });
  res.json({ success: true, history: subs });
});

// GET /api/membership/admin/members/:id/payment-history
exports.adminGetMemberPaymentHistory = catchAsync(async (req, res) => {
  const subs = await UserMembership.findAll({
    where: { userId: req.params.userId },
    include: [{ model: MembershipPlan, as: 'plan' }],
    order: [['createdAt', 'DESC']],
  });
  res.json({ success: true, history: subs });
});

// PUT /api/membership/admin/members/:userId/edit
exports.adminEditMember = catchAsync(async (req, res) => {
  const profile = await UserProfile.findOne({
    where: { userId: req.params.userId },
  });
  if (!profile)
    return res
      .status(404)
      .json({ success: false, message: 'Member not found' });
  const { phone, date_of_birth } = req.body;
  await profile.update({ phone, date_of_birth });
  res.json({ success: true, profile });
});

// DELETE /api/membership/admin/members/:userId/soft
exports.adminSoftDeleteMember = catchAsync(async (req, res) => {
  const user = await User.findByPk(req.params.userId);
  if (!user)
    return res.status(404).json({ success: false, message: 'User not found' });
  await user.update({ isActive: false });
  res.json({ success: true, message: 'Member disabled (soft deleted)' });
});

// DELETE /api/membership/admin/members/:userId/hard
exports.adminHardDeleteMember = catchAsync(async (req, res) => {
  const user = await User.findByPk(req.params.userId);
  if (!user)
    return res.status(404).json({ success: false, message: 'User not found' });
  await user.destroy({ force: true });
  res.json({ success: true, message: 'Member permanently deleted' });
});

// POST /api/membership/admin/offline
exports.adminAddOfflineMember = catchAsync(async (req, res) => {
  const { name, email, password, phone, planId } = req.body;

  if (!name || !email || !password || !phone || !planId)
    return res
      .status(400)
      .json({ success: false, message: 'All required fields must be filled' });

  const plan = await MembershipPlan.findByPk(planId);
  if (!plan || !plan.is_active)
    return res.status(404).json({ success: false, message: 'Plan not found' });

  // Check if email already exists
  const existing = await User.findOne({ where: { email } });
  if (existing)
    return res
      .status(400)
      .json({ success: false, message: 'Email already registered' });

  // Create user
  const user = await User.create({
    name,
    email,
    password,
    role: 'user',
    isActive: true,
  });

  // Create profile
  const profile = await UserProfile.create({
    userId: user.id,
    phone,
  });

  // Create active subscription
  const startDate = new Date().toISOString().split('T')[0];
  const endDate = calcEndDate(plan.duration_unit, plan.duration_value);
  const receiptNumber = genReceipt();

  const sub = await UserMembership.create({
    userId: user.id,
    planId: plan.id,
    status: 'active',
    start_date: startDate,
    end_date: endDate,
    payment_ref: `OFFLINE-${receiptNumber}`,
  });

  res.status(201).json({ success: true, user, profile, subscription: sub });
});

// GET /api/membership/admin/stats
exports.adminGetStats = catchAsync(async (req, res) => {
  const [totalMembers, activeMembers] = await Promise.all([
    UserProfile.count(),
    UserMembership.count({ where: { status: 'active' } }),
  ]);
  res.json({
    success: true,
    stats: {
      totalMembers,
      activeMembers,
    },
  });
});
