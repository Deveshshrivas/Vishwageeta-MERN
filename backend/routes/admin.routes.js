const express = require("express");
const router = express.Router();
const { adminController: ctrl } = require("../controllers");
const { protect, adminOnly } = require("../middleware/auth");

const guard = [protect, adminOnly];

router.get("/stats", ...guard, ctrl.getStats);

module.exports = router;
