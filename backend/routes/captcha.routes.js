const express = require("express");
const router = express.Router();
const { captchaController } = require("../controllers");

router.get("/", captchaController.generate);

module.exports = router;
