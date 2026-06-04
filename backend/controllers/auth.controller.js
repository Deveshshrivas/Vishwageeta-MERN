const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const { User, UserProfile } = require('../database/models');
const { sendMail } = require('../utils/mailer');
const { setToken, verify, setOtp } = require('../utils/otpStore');
const resetPasswordEmail = require('../emails/resetPasswordEmail');
const otpEmail = require('../emails/otpEmail');
const catchAsync = require('../utils/catchAsync');
const {
  JWT_SECRET,
  JWT_EXPIRE,
  NODE_ENV,
  CLIENT_URL,
} = require('../config/env');

const generateToken = (id) =>
  jwt.sign({ id }, JWT_SECRET, { expiresIn: JWT_EXPIRE });

const sendTokenCookie = (res, token) => {
  const isProd = NODE_ENV === 'production';
  res.cookie('token', token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

// POST /api/auth/login  — works for any role, captcha required
exports.login = catchAsync(async (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password)
    return res
      .status(400)
      .json({ success: false, message: 'Please provide email and password' });

  if (!role)
    return res
      .status(400)
      .json({ success: false, message: 'Please provide role' });

  const user = await User.findOne({ where: { email } });
  if (!user || !(await user.comparePassword(password)))
    return res
      .status(401)
      .json({ success: false, message: 'Invalid credentials' });

  if (user.isActive === false)
    return res.status(403).json({
      success: false,
      message: 'Your account has been disabled. Contact admin.',
    });

  if (user.role !== role)
    return res
      .status(401)
      .json({ success: false, message: 'Invalid credentials' });

  const token = generateToken(user.id);
  sendTokenCookie(res, token);
  res.json({
    success: true,
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

// POST /api/auth/logout  — shared for all roles
exports.logout = (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: NODE_ENV === 'production' ? 'none' : 'lax',
    secure: NODE_ENV === 'production',
  });
  res.json({ success: true, message: 'Logged out' });
};

// POST /api/auth/forgot-password  — shared for all roles
exports.forgotPassword = catchAsync(async (req, res) => {
  const { email } = req.body;
  // Always return the same message to prevent email enumeration
  const genericMsg = {
    success: true,
    message: 'If that email exists, a reset link has been sent.',
  };

  const user = await User.findOne({ where: { email } });
  if (!user) return res.json(genericMsg);

  const token = crypto.randomBytes(32).toString('hex');
  setToken(email, 'reset_password', token);

  const resetUrl = `${CLIENT_URL}/reset-password?token=${encodeURIComponent(
    token
  )}&email=${encodeURIComponent(email)}`;
  const { subject, html } = resetPasswordEmail(user.name, resetUrl);
  await sendMail(email, subject, html);

  res.json(genericMsg);
});

// POST /api/auth/reset-password  — shared for all roles
exports.resetPassword = catchAsync(async (req, res) => {
  const { email, token, newPassword } = req.body;
  if (!email || !token || !newPassword)
    return res
      .status(400)
      .json({ success: false, message: 'All fields are required' });

  const result = verify(email, token, 'reset_password');
  if (!result.ok)
    return res.status(400).json({ success: false, message: result.reason });

  const user = await User.findOne({ where: { email } });
  if (!user)
    return res.status(404).json({ success: false, message: 'User not found' });

  await user.update({ password: newPassword });
  res.json({
    success: true,
    message: 'Password reset successfully. You can now log in.',
  });
});

// GET /api/auth/me  — shared, requires auth
exports.getMe = catchAsync(async (req, res) => {
  const user = await User.findByPk(req.user.id, {
    attributes: { exclude: ['password'] },
    include: [{ model: UserProfile, as: 'userProfile' }],
  });
  res.json({ success: true, user });
});

// PUT /api/auth/profile/name  — shared, requires auth
exports.updateName = catchAsync(async (req, res) => {
  const { name } = req.body;
  if (!name?.trim())
    return res
      .status(400)
      .json({ success: false, message: 'Name is required' });

  const user = await User.findByPk(req.user.id);
  await user.update({ name: name.trim() });
  res.json({
    success: true,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

// PUT /api/auth/profile/phone  — updates user_profiles
exports.updatePhone = catchAsync(async (req, res) => {
  const { phone } = req.body;
  const [profile] = await UserProfile.findOrCreate({
    where: { userId: req.user.id },
    defaults: { userId: req.user.id },
  });
  await profile.update({ phone: phone?.trim() || null });
  res.json({ success: true, profile });
});

// PUT /api/auth/profile/photo  — updates user_profiles, multipart
exports.updatePhoto = catchAsync(async (req, res) => {
  if (!req.file)
    return res
      .status(400)
      .json({ success: false, message: 'Photo file required' });

  const [profile] = await UserProfile.findOrCreate({
    where: { userId: req.user.id },
    defaults: { userId: req.user.id },
  });

  // Delete old photo file if exists
  if (profile.photo_url) {
    const absOld = path.join(__dirname, '../uploads', profile.photo_url);
    if (fs.existsSync(absOld)) fs.unlinkSync(absOld);
  }

  await profile.update({ photo_url: req.file.relativePath });
  res.json({ success: true, profile });
});

// PUT /api/auth/profile/password  — shared, requires auth
exports.changePassword = catchAsync(async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword)
    return res
      .status(400)
      .json({ success: false, message: 'All fields are required' });
  if (newPassword.length < 6)
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters',
    });

  const user = await User.findByPk(req.user.id);
  const match = await user.comparePassword(oldPassword);
  if (!match)
    return res
      .status(400)
      .json({ success: false, message: 'Current password is incorrect' });

  await user.update({ password: newPassword });
  res.json({ success: true, message: 'Password changed successfully' });
});

// POST /api/auth/profile/email/send-otp — send OTP to new email for verification
exports.sendEmailChangeOtp = catchAsync(async (req, res) => {
  const { newEmail } = req.body;
  if (!newEmail)
    return res
      .status(400)
      .json({ success: false, message: 'New email is required' });

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(newEmail))
    return res
      .status(400)
      .json({ success: false, message: 'Invalid email address' });

  const existing = await User.findOne({ where: { email: newEmail } });
  if (existing)
    return res
      .status(400)
      .json({ success: false, message: 'Email already in use' });

  const result = setOtp(newEmail, 'email_change_otp');
  if (result.blocked)
    return res.status(429).json({
      success: false,
      message: `Please wait ${result.remaining} seconds before requesting a new OTP.`,
      remaining: result.remaining,
    });

  const { subject, html } = otpEmail(
    req.user.name,
    result.code,
    'email_change_otp'
  );
  await sendMail(newEmail, subject, html);
  res.json({ success: true, message: 'OTP sent to new email address' });
});

// POST /api/auth/profile/email/verify-otp — verify OTP and update email
exports.verifyEmailChangeOtp = catchAsync(async (req, res) => {
  const { newEmail, otp } = req.body;
  if (!newEmail || !otp)
    return res
      .status(400)
      .json({ success: false, message: 'Email and OTP are required' });

  const result = verify(newEmail, otp, 'email_change_otp');
  if (!result.ok)
    return res.status(400).json({ success: false, message: result.reason });

  const existing = await User.findOne({ where: { email: newEmail } });
  if (existing)
    return res
      .status(400)
      .json({ success: false, message: 'Email already in use' });

  const user = await User.findByPk(req.user.id);
  await user.update({ email: newEmail });
  res.json({
    success: true,
    message: 'Email updated successfully. Please log in again.',
  });
});

// PUT /api/auth/profile/dob  — updates user_profiles date_of_birth
exports.updateDob = catchAsync(async (req, res) => {
  const { date_of_birth } = req.body;
  if (!date_of_birth)
    return res
      .status(400)
      .json({ success: false, message: 'Date of birth is required' });

  const [profile] = await UserProfile.findOrCreate({
    where: { userId: req.user.id },
    defaults: { userId: req.user.id },
  });
  await profile.update({ date_of_birth });
  res.json({ success: true, profile });
});

exports.sendRegistrationOtp = catchAsync(async (req, res) => {
  const { email, name } = req.body;
  if (!email)
    return res
      .status(400)
      .json({ success: false, message: 'Email is required' });

  if (await User.findOne({ where: { email } }))
    return res
      .status(400)
      .json({ success: false, message: 'Email already registered' });

  const result = setOtp(email, 'register_otp');
  if (result.blocked)
    return res.status(429).json({
      success: false,
      message: `Please wait ${result.remaining} seconds before requesting a new OTP.`,
      remaining: result.remaining,
    });

  const { subject, html } = otpEmail(
    name || 'user',
    result.code,
    'register_otp'
  );
  await sendMail(email, subject, html);
  res.json({ success: true, message: 'OTP sent to your email' });
});

// POST /api/auth/register/verify-otp  — step 2: verify OTP and create user account
exports.verifyRegistrationOtp = catchAsync(async (req, res) => {
  const { name, email, password, otp } = req.body;
  if (!name || !email || !password || !otp)
    return res
      .status(400)
      .json({ success: false, message: 'All fields are required' });

  const result = verify(email, otp, 'register_otp');
  if (!result.ok)
    return res.status(400).json({ success: false, message: result.reason });

  if (await User.findOne({ where: { email } }))
    return res
      .status(400)
      .json({ success: false, message: 'Email already registered' });

  await User.create({
    name,
    email,
    password,
    role: 'user',
  });
  res
    .status(201)
    .json({ success: true, message: 'Account created. Please log in.' });
});
