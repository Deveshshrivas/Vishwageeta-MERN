const { Op } = require("sequelize");
const { Donation } = require("../database/models");
const catchAsync = require("../utils/catchAsync");
const { getPagination } = require("../utils/pagination");

// GET /api/donations  — paginated, searchable
exports.getDonations = catchAsync(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const { paymentStatus, startDate, endDate, showDeleted, search } = req.query;

  const where = {};
  if (paymentStatus) where.paymentStatus = paymentStatus;
  if (startDate && endDate) {
    where.createdAt = { [Op.between]: [new Date(startDate), new Date(endDate)] };
  }
  if (search) {
    where[Op.or] = [
      { donorName: { [Op.like]: `%${search}%` } },
      { email:     { [Op.like]: `%${search}%` } },
      { mobile:    { [Op.like]: `%${search}%` } },
      { receiptNumber: { [Op.like]: `%${search}%` } },
    ];
  }

  const options = {
    where,
    order: [["createdAt", "DESC"]],
    limit,
    offset,
  };
  if (showDeleted === "true") {
    options.paranoid = false;
    options.where = { ...options.where, deletedAt: { [Op.ne]: null } };
  }

  const { count, rows } = await Donation.findAndCountAll(options);
  res.json({ items: rows, total: count });
});

// GET /api/donations/:id
exports.getDonation = catchAsync(async (req, res) => {
  const donation = await Donation.findByPk(req.params.id, { paranoid: false });
  if (!donation)
    return res.status(404).json({ success: false, message: "Not found" });
  res.json({ success: true, item: donation });
});

// DELETE /api/donations/:id — soft delete
exports.softDeleteDonation = catchAsync(async (req, res) => {
  const donation = await Donation.findByPk(req.params.id);
  if (!donation)
    return res.status(404).json({ success: false, message: "Not found" });
  await donation.destroy();
  res.json({ success: true, message: "Donation archived" });
});

// POST /api/donations/:id/restore
exports.restoreDonation = catchAsync(async (req, res) => {
  const donation = await Donation.findByPk(req.params.id, { paranoid: false });
  if (!donation)
    return res.status(404).json({ success: false, message: "Not found" });
  await donation.restore();
  res.json({ success: true, message: "Donation restored" });
});

// GET /api/donations/stats
exports.getDonationStats = catchAsync(async (req, res) => {
  const [totalAmount, totalCount, monthlyAmount] = await Promise.all([
    Donation.sum("amount", { where: { paymentStatus: "completed" } }),
    Donation.count({ where: { paymentStatus: "completed" } }),
    Donation.sum("amount", {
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
