const express = require("express");
const router = express.Router();
const { akshayNidhiController: ctrl } = require("../controllers");
const { protect, authorize } = require("../middleware/auth");
const { verifyCaptcha } = require("../controllers/captcha.controller");

// Payment
router.post("/create-order", verifyCaptcha, ctrl.createOrder);
router.post("/verify", ctrl.verifyPayment);
router.get("/status/:ref", ctrl.checkStatus);

// Admin — payments list & management
router.get("/payments/stats", protect, authorize("admin"), ctrl.getStats);
router.get("/payments", protect, authorize("admin"), ctrl.getPayments);
router.delete("/payments/:id", protect, authorize("admin"), ctrl.archivePayment);
router.post("/payments/:id/restore", protect, authorize("admin"), ctrl.restorePayment);

module.exports = router;
