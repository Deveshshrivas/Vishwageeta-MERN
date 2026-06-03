const express = require("express");
const router = express.Router();
const { homeController: ctrl } = require("../controllers");
const { protect, adminOnly } = require("../middleware/auth");
const { createUploader } = require("../middleware/upload");

const upload = createUploader({
  destPath: "home/{YYYY}/{MM}",
  allowedExts: "jpg|jpeg|png|webp",
});

// Image upload — must be BEFORE /:section wildcard routes
router.post(
  "/upload/image",
  protect,
  adminOnly,
  upload.single("image"),
  ctrl.uploadImage,
);

// Public reads
router.get("/", ctrl.getAll);
router.get("/:section", ctrl.getSection);

// Admin upsert
router.put("/:section", protect, adminOnly, ctrl.updateSection);

module.exports = router;
