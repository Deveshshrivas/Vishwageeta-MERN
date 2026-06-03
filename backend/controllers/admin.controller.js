const { Event, Gallery, TeamMember, Donation } = require("../database/models");
const catchAsync = require("../utils/catchAsync");

// GET /api/admin/stats
exports.getStats = catchAsync(async (req, res) => {
  const [events, images, teamMembers, totalDonations, donationCount] =
    await Promise.all([
      Event.count(),
      Gallery.count(),
      TeamMember.count(),
      Donation.sum("amount", { where: { paymentStatus: "completed" } }),
      Donation.count({ where: { paymentStatus: "completed" } }),
    ]);
  res.json({
    success: true,
    stats: {
      events,
      images,
      teamMembers,
      totalDonations: totalDonations || 0,
      donationCount: donationCount || 0,
    },
  });
});
