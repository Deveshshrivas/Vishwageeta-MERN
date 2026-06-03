const express = require("express");
const router = express.Router();
const { userController: ctrl } = require("../controllers");
const { protect, adminOnly } = require("../middleware/auth");

const guard = [protect, adminOnly];

router.get("/", ...guard, ctrl.getAll);
router.post("/", ...guard, ctrl.create);
router.put("/:id", ...guard, ctrl.updateById);
router.patch("/:id/toggle-status", ...guard, ctrl.toggleStatus);
router.delete("/:id", ...guard, ctrl.deleteById);

module.exports = router;
