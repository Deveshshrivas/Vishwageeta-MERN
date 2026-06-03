const express = require("express");
const router = express.Router();
const { geoController: ctrl } = require("../controllers");

router.get("/regions", ctrl.getRegions);
router.get("/states", ctrl.getStatesByRegion);

module.exports = router;
