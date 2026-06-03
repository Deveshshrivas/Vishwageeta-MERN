const express = require("express");
const router = express.Router();
const { gitaClassController: ctrl } = require("../controllers");
const { protect, authorize } = require("../middleware/auth");
const { createUploader } = require("../middleware/upload");

const upload = createUploader({
  destPath: "gita-classes/{YYYY}/{MM}",
  allowedExts: "jpg|jpeg|png|webp",
});

router.get("/", ctrl.getClasses);
router.get("/:id", ctrl.getClass);
router.post(
  "/",
  protect,
  authorize("admin"),
  upload.single("image"),
  ctrl.createClass,
);
router.put(
  "/:id",
  protect,
  authorize("admin"),
  upload.single("image"),
  ctrl.updateClass,
);
router.delete("/:id", protect, authorize("admin"), ctrl.deleteClass);

module.exports = router;
