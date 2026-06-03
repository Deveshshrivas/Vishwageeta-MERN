const express = require("express");
const router = express.Router();
const { donationPaymentController: ctrl } = require("../controllers");
const { verifyCaptcha } = require("../controllers/captcha.controller");

router.post("/create-order", verifyCaptcha, ctrl.createOrder);
router.post("/verify", ctrl.verifyPayment);
router.get("/status/:ref", ctrl.checkStatus);

module.exports = router;
