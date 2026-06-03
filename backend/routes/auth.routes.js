const express = require("express");
const router = express.Router();
const { authController: ctrl, captchaController } = require("../controllers");
const { protect } = require("../middleware/auth");
const { createUploader } = require("../middleware/upload");

const verifyCaptcha = captchaController.verifyCaptcha;
const uploadPhoto = createUploader({
  destPath: "avatars",
  allowedExts: "jpg|jpeg|png|webp",
  maxSize: 2 * 1024 * 1024, // 2MB
}).single("photo");

// Public — shared for all roles
router.post("/login", verifyCaptcha, ctrl.login);
router.post("/logout", ctrl.logout);
router.post("/forgot-password", ctrl.forgotPassword);
router.post("/reset-password", ctrl.resetPassword);

// User registration (OTP flow)
router.post("/register/send-otp", verifyCaptcha, ctrl.sendRegistrationOtp);
router.post("/register/verify-otp", ctrl.verifyRegistrationOtp);

// Protected — shared for all roles
router.get("/me", protect, ctrl.getMe);
router.put("/profile/name", protect, ctrl.updateName);
router.put("/profile/phone", protect, ctrl.updatePhone);
router.put("/profile/dob", protect, ctrl.updateDob);
router.put("/profile/password", protect, ctrl.changePassword);
router.put("/profile/photo", protect, uploadPhoto, ctrl.updatePhoto);

// Email change via OTP
router.post("/profile/email/send-otp", protect, ctrl.sendEmailChangeOtp);
router.post("/profile/email/verify-otp", protect, ctrl.verifyEmailChangeOtp);

module.exports = router;
