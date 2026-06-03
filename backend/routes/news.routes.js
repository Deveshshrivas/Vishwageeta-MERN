const express = require("express");
const router = express.Router();
const { newsController: ctrl } = require("../controllers");
const { protect, authorize } = require("../middleware/auth");
const { createUploader } = require("../middleware/upload");

const upload = createUploader({
  destPath: "news/{YYYY}/{MM}",
  allowedExts: "jpg|jpeg|png|webp",
});

router.get("/", ctrl.getAll);
router.get("/:id", ctrl.getById);
router.post(
  "/",
  protect,
  authorize("admin"),
  upload.single("image"),
  ctrl.create,
);
router.put(
  "/:id",
  protect,
  authorize("admin"),
  upload.single("image"),
  ctrl.updateById,
);
router.delete("/:id", protect, authorize("admin"), ctrl.deleteById);

module.exports = router;
