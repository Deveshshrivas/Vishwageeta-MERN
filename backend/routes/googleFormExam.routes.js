const express = require("express");
const router = express.Router();
const { googleFormExamController: ctrl } = require("../controllers");
const { protect, adminOnly } = require("../middleware/auth");

// ── Admin routes ─────────────────────────────────────────────────────────────
router.get("/admin", protect, adminOnly, ctrl.adminGetAll);
router.get("/admin/:id", protect, adminOnly, ctrl.adminGetById);
router.post("/admin", protect, adminOnly, ctrl.adminCreate);
router.put("/admin/:id", protect, adminOnly, ctrl.adminUpdate);
router.delete("/admin/:id", protect, adminOnly, ctrl.adminDelete);
router.post("/admin/bulk-delete", protect, adminOnly, ctrl.adminBulkDelete);
router.patch("/admin/bulk-status", protect, adminOnly, ctrl.adminBulkStatus);

// ── Public routes ────────────────────────────────────────────────────────────
router.get("/", ctrl.getPublished);

module.exports = router;