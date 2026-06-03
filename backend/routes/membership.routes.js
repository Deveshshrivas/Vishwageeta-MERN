const express = require("express");
const router = express.Router();
const { memberController: ctrl } = require("../controllers");
const { protect, adminOnly } = require("../middleware/auth");
const { createUploader } = require("../middleware/upload");

const upload = createUploader({
  destPath: "members/{YYYY}/{MM}",
  allowedExts: "jpg|jpeg|png|webp",
});

// Public
router.get("/plans", ctrl.getPlans);

// Member (authenticated)
router.get("/profile", protect, ctrl.getProfile);
router.post("/profile", protect, upload.single("photo"), ctrl.saveProfile);
router.get("/my-subscription", protect, ctrl.getMySubscription);
router.get("/payment-history", protect, ctrl.getPaymentHistory);
router.post("/create-order", protect, ctrl.createOrder);
router.post("/verify-payment", protect, ctrl.verifyPayment);
router.get("/subscription-status/:ref", protect, ctrl.checkSubscriptionStatus);

// Admin
router.get("/admin/plans", protect, adminOnly, ctrl.adminGetPlans);
router.post("/admin/plans", protect, adminOnly, ctrl.adminCreatePlan);
router.put("/admin/plans/:id", protect, adminOnly, ctrl.adminUpdatePlan);
router.delete("/admin/plans/:id", protect, adminOnly, ctrl.adminDeletePlan);
router.get("/admin/members", protect, adminOnly, ctrl.adminGetMembers);
router.get("/admin/stats", protect, adminOnly, ctrl.adminGetStats);
router.post("/admin/offline", protect, adminOnly, ctrl.adminAddOfflineMember);
router.get(
  "/admin/members/:userId/payment-history",
  protect,
  adminOnly,
  ctrl.adminGetMemberPaymentHistory,
);
router.put(
  "/admin/members/:userId/edit",
  protect,
  adminOnly,
  ctrl.adminEditMember,
);
router.delete(
  "/admin/members/:userId/soft",
  protect,
  adminOnly,
  ctrl.adminSoftDeleteMember,
);
router.delete(
  "/admin/members/:userId/hard",
  protect,
  adminOnly,
  ctrl.adminHardDeleteMember,
);

module.exports = router;
