const express = require("express");
const router = express.Router();
const { siteSettingsController: ctrl } = require("../controllers");
const { protect, authorize } = require("../middleware/auth");

router.get("/", ctrl.get);
router.put("/", protect, authorize("admin"), ctrl.update);

module.exports = router;
