const { randomUUID } = require("crypto");
const { Op } = require("sequelize");
const { AkshayNidhiPayment } = require("../database/models");
const catchAsync = require("../utils/catchAsync");
const { getPhonePe } = require("../config/phonepe");
const { StandardCheckoutPayRequest } = require("@phonepe-pg/pg-sdk-node");
const { getPagination } = require("../utils/pagination");

function getClientBaseUrl(req) {
  const origin = req.headers.origin || req.headers.referer?.replace(/\/+$/, "");
  if (!origin) throw new Error("Cannot determine client URL: no Origin header in request");
  return origin;
}

function genReceipt() {
  const d = new Date();
  const yy = d.getFullYear().toString().slice(-2);
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `AN${yy}${mm}${Date.now().toString().slice(-6)}`;
}

// POST /api/akshay-nidhi/create-order
exports.createOrder = catchAsync(async (req, res) => {
  const { donorName, mobile, panNumber, amount } = req.body;

  if (!amount || Number(amount) < 100)
    return res.status(400).json({ success: false, message: "Minimum amount is ₹100" });

  const receiptNumber = genReceipt();
  const merchantOrderId = `AN-${receiptNumber}-${randomUUID().slice(0, 8)}`;

  const payment = await AkshayNidhiPayment.create({
    receiptNumber,
    donorName,
    mobile,
    panNumber: panNumber || null,
    amount: Number(amount),
    merchantOrderId,
    paymentStatus: "pending",
  });

  const redirectUrl = `${getClientBaseUrl(req)}/akshay-nidhi/callback?ref=${payment.receiptNumber}`;
  const request = StandardCheckoutPayRequest.builder()
    .merchantOrderId(merchantOrderId)
    .amount(Math.round(Number(amount) * 100))
    .redirectUrl(redirectUrl)
    .build();

  const response = await getPhonePe().pay(request);

  res.json({ success: true, redirectUrl: response.redirectUrl });
});

// POST /api/akshay-nidhi/verify
exports.verifyPayment = catchAsync(async (req, res) => {
  const { ref } = req.body;

  const payment = await AkshayNidhiPayment.findOne({ where: { receiptNumber: ref } });
  if (!payment)
    return res.status(404).json({ success: false, message: "Record not found" });

  if (payment.paymentStatus === "completed")
    return res.json({ success: true, payment, message: "Already completed" });

  const statusResponse = await getPhonePe().getOrderStatus(payment.merchantOrderId);

  if (statusResponse.state === "COMPLETED") {
    const txnId = statusResponse.paymentDetails?.[0]?.transactionId || statusResponse.orderId;
    await payment.update({ transactionId: txnId, paymentStatus: "completed" });
    return res.json({ success: true, payment, message: "Payment verified successfully" });
  }

  if (statusResponse.state === "FAILED") {
    await payment.update({ paymentStatus: "failed" });
    return res.status(400).json({ success: false, message: "Payment failed" });
  }

  res.status(202).json({ success: false, message: "Payment pending", state: statusResponse.state });
});

// GET /api/akshay-nidhi/status/:ref
exports.checkStatus = catchAsync(async (req, res) => {
  const payment = await AkshayNidhiPayment.findOne({ where: { receiptNumber: req.params.ref } });
  if (!payment)
    return res.status(404).json({ success: false, message: "Record not found" });

  if (payment.paymentStatus === "completed")
    return res.json({ success: true, status: "completed", donation: payment });

  const statusResponse = await getPhonePe().getOrderStatus(payment.merchantOrderId);

  if (statusResponse.state === "COMPLETED") {
    const txnId = statusResponse.paymentDetails?.[0]?.transactionId || statusResponse.orderId;
    await payment.update({ transactionId: txnId, paymentStatus: "completed" });
    return res.json({ success: true, status: "completed", donation: payment });
  }

  if (statusResponse.state === "FAILED") {
    await payment.update({ paymentStatus: "failed" });
    return res.json({ success: false, status: "failed" });
  }

  res.json({ success: false, status: "pending" });
});

// GET /api/akshay-nidhi/payments — admin list, paginated + searchable
exports.getPayments = catchAsync(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const { status, showDeleted, search } = req.query;

  const where = {};
  if (status) where.paymentStatus = status;
  if (search) {
    where[Op.or] = [
      { donorName:     { [Op.like]: `%${search}%` } },
      { mobile:        { [Op.like]: `%${search}%` } },
      { receiptNumber: { [Op.like]: `%${search}%` } },
    ];
  }

  const options = { where, order: [["createdAt", "DESC"]], limit, offset };
  if (showDeleted === "true") {
    options.paranoid = false;
    options.where = { ...options.where, deletedAt: { [Op.ne]: null } };
  }

  const { count, rows } = await AkshayNidhiPayment.findAndCountAll(options);
  res.json({ items: rows, total: count });
});

// GET /api/akshay-nidhi/payments/stats
exports.getStats = catchAsync(async (req, res) => {
  const [totalAmount, totalCount, monthlyAmount] = await Promise.all([
    AkshayNidhiPayment.sum("amount", { where: { paymentStatus: "completed" } }),
    AkshayNidhiPayment.count({ where: { paymentStatus: "completed" } }),
    AkshayNidhiPayment.sum("amount", {
      where: {
        paymentStatus: "completed",
        createdAt: { [Op.gte]: new Date(new Date().setDate(1)) },
      },
    }),
  ]);
  res.json({
    success: true,
    stats: {
      totalAmount: totalAmount || 0,
      totalCount,
      monthlyAmount: monthlyAmount || 0,
    },
  });
});

// DELETE /api/akshay-nidhi/payments/:id — soft delete
exports.archivePayment = catchAsync(async (req, res) => {
  const payment = await AkshayNidhiPayment.findByPk(req.params.id);
  if (!payment)
    return res.status(404).json({ success: false, message: "Not found" });
  await payment.destroy();
  res.json({ success: true, message: "Archived" });
});

// POST /api/akshay-nidhi/payments/:id/restore
exports.restorePayment = catchAsync(async (req, res) => {
  const payment = await AkshayNidhiPayment.findByPk(req.params.id, { paranoid: false });
  if (!payment)
    return res.status(404).json({ success: false, message: "Not found" });
  await payment.restore();
  res.json({ success: true, message: "Restored" });
});
