const express = require("express");
const router = express.Router();
const { teamController: ctrl } = require("../controllers");
const { protect, authorize } = require("../middleware/auth");

router.get("/", ctrl.getAll);
router.post("/", protect, authorize("admin"), ctrl.create);
router.put("/:id", protect, authorize("admin"), ctrl.updateById);
router.delete("/:id", protect, authorize("admin"), ctrl.deleteById);

module.exports = router;
