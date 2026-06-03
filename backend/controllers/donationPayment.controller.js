const { randomUUID } = require('crypto');
const { Donation } = require('../database/models');
const catchAsync = require('../utils/catchAsync');
const { getPhonePe } = require('../config/phonepe');
const { StandardCheckoutPayRequest } = require('@phonepe-pg/pg-sdk-node');

// Use the request Origin header — CORS middleware already validates it
function getClientBaseUrl(req) {
  const origin = req.headers.origin || req.headers.referer?.replace(/\/+$/, '');
  if (!origin)
    throw new Error('Cannot determine client URL: no Origin header in request');
  return origin;
}

function genReceipt() {
  const d = new Date();
  const yy = d.getFullYear().toString().slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `VGP${yy}${mm}${Date.now().toString().slice(-6)}`;
}

// POST /api/payment/create-order
exports.createOrder = catchAsync(async (req, res) => {
  const {
    donorName,
    email,
    mobile,
    panNumber,
    pincode,
    state,
    city,
    address,
    amount,
  } = req.body;

  if (!amount || Number(amount) < 100)
    return res
      .status(400)
      .json({ success: false, message: 'Minimum donation amount is ₹100' });

  const receiptNumber = genReceipt();
  const merchantOrderId = `DON-${receiptNumber}-${randomUUID().slice(0, 8)}`;

  // Save pending donation first to get DB id
  const donation = await Donation.create({
    receiptNumber,
    donorName,
    email,
    mobile,
    panNumber: panNumber || null,
    pincode,
    state,
    city,
    address,
    amount: Number(amount),
    merchantOrderId,
    paymentStatus: 'pending',
  });

  const redirectUrl = `${getClientBaseUrl(req)}/donate/callback?ref=${
    donation.receiptNumber
  }`;

  const request = StandardCheckoutPayRequest.builder()
    .merchantOrderId(merchantOrderId)
    .amount(Math.round(Number(amount) * 100)) // paise
    .redirectUrl(redirectUrl)
    .build();

  const response = await getPhonePe().pay(request);

  res.json({
    success: true,
    donationId: donation.id,
    redirectUrl: response.redirectUrl,
  });
});

// POST /api/payment/verify  — called after PhonePe redirects back
exports.verifyPayment = catchAsync(async (req, res) => {
  const { donationId } = req.body;

  const donation = await Donation.findByPk(donationId);
  if (!donation)
    return res
      .status(404)
      .json({ success: false, message: 'Donation not found' });

  // Check order status with PhonePe
  const merchantOrderId = donation.merchantOrderId;
  const statusResponse = await getPhonePe().getOrderStatus(merchantOrderId);

  if (statusResponse.state === 'COMPLETED') {
    const paymentDetail = statusResponse.paymentDetails?.[0];
    await donation.update({
      transactionId: paymentDetail?.transactionId || statusResponse.orderId,
      paymentStatus: 'completed',
    });
    return res.json({
      success: true,
      donation,
      message: 'Payment verified successfully',
    });
  }

  if (statusResponse.state === 'FAILED') {
    await donation.update({ paymentStatus: 'failed' });
    return res.status(400).json({ success: false, message: 'Payment failed' });
  }

  // PENDING — not yet completed
  res.status(202).json({
    success: false,
    message: 'Payment pending',
    state: statusResponse.state,
  });
});

// GET /api/payment/status/:donationId — frontend polls this after redirect
exports.checkStatus = catchAsync(async (req, res) => {
  const donation = await Donation.findOne({
    where: { receiptNumber: req.params.ref },
  });
  if (!donation)
    return res
      .status(404)
      .json({ success: false, message: 'Donation not found' });

  if (donation.paymentStatus === 'completed')
    return res.json({ success: true, status: 'completed', donation });

  // Poll PhonePe
  const merchantOrderId = donation.merchantOrderId;
  const statusResponse = await getPhonePe().getOrderStatus(merchantOrderId);

  if (statusResponse.state === 'COMPLETED') {
    const paymentDetail = statusResponse.paymentDetails?.[0];
    await donation.update({
      transactionId: paymentDetail?.transactionId || statusResponse.orderId,
      paymentStatus: 'completed',
    });
    return res.json({ success: true, status: 'completed', donation });
  }

  if (statusResponse.state === 'FAILED') {
    await donation.update({ paymentStatus: 'failed' });
    return res.json({ success: false, status: 'failed' });
  }

  res.json({ success: false, status: 'pending' });
});
