const express = require("express");
const router = express.Router();
const { donationController: ctrl } = require("../controllers");
const { protect, adminOnly } = require("../middleware/auth");

router.get("/stats", protect, adminOnly, ctrl.getDonationStats);

router
  .route("/")
  .get(protect, adminOnly, ctrl.getDonations);

router
  .route("/:id")
  .get(protect, adminOnly, ctrl.getDonation)
  .delete(protect, adminOnly, ctrl.softDeleteDonation);

router.post("/:id/restore", protect, adminOnly, ctrl.restoreDonation);

module.exports = router;
