const express = require("express");
const router = express.Router();
const { bookController: ctrl } = require("../controllers");
const { protect, adminOnly } = require("../middleware/auth");
const { createUploader } = require("../middleware/upload");

const uploadBookFiles = createUploader({
  destPath: "books/temp",
  allowedExts: {
    pdf: "pdf",
    cover: "jpg|jpeg|png|webp",
  },
  maxSize: 50 * 1024 * 1024,
}).fields([
  { name: "pdf", maxCount: 1 },
  { name: "cover", maxCount: 1 },
]);

// Admin routes — declared before /:slug to avoid param capture
router.get("/admin", protect, adminOnly, ctrl.getAllAdmin);
router.post("/admin", protect, adminOnly, uploadBookFiles, ctrl.create);
router.put(
  "/admin/:slug",
  protect,
  adminOnly,
  uploadBookFiles,
  ctrl.updateById,
);
router.patch("/admin/:slug/toggle", protect, adminOnly, ctrl.toggleStatus);
router.delete("/admin/:slug", protect, adminOnly, ctrl.deleteById);

// Public routes
router.get("/", ctrl.getAll);
router.get("/:slug", ctrl.getById);
router.get("/:slug/pdf-token", ctrl.requestPdfToken);
router.get("/:slug/pdf", ctrl.getSignedPdf);

module.exports = router;
