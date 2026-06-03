const express = require("express");
const router = express.Router();
const { workPlanController: ctrl } = require("../controllers");
const { protect, authorize } = require("../middleware/auth");
const { createUploader } = require("../middleware/upload");

const upload = createUploader({
  destPath: "work-plans/{YYYY}",
  allowedExts: "pdf",
  maxSize: 20 * 1024 * 1024,
});

// Admin routes — must come before /:id
router.get("/admin/all", protect, authorize("admin"), ctrl.getAllAdmin);
router.post(
  "/admin",
  protect,
  authorize("admin"),
  upload.single("file"),
  ctrl.create,
);
router.put(
  "/admin/:id",
  protect,
  authorize("admin"),
  upload.single("file"),
  ctrl.updateById,
);
router.delete("/admin/:id", protect, authorize("admin"), ctrl.deleteById);

// Public routes
router.get("/", ctrl.getAll);
router.get("/:id/download", ctrl.downloadFile);

module.exports = router;
