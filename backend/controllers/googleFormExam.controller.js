const { Op } = require("sequelize");
const { GoogleFormExam } = require("../database/models");
const catchAsync = require("../utils/catchAsync");
const { getPagination } = require("../utils/pagination");

// ── Admin ────────────────────────────────────────────────────────────────────

// GET /api/google-form-exams/admin — paginated, searchable, filterable
exports.adminGetAll = catchAsync(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const { search, status, sort } = req.query;

  const where = {};
  if (search?.trim()) {
    where.title = { [Op.like]: `%${search.trim()}%` };
  }
  if (status && status !== "all") {
    where.status = status;
  }

  const order = sort === "asc" ? [["createdAt", "ASC"]] : [["createdAt", "DESC"]];

  const { count, rows } = await GoogleFormExam.findAndCountAll({
    where,
    order,
    limit,
    offset,
  });

  res.json({ items: rows, total: count });
});

// GET /api/google-form-exams/admin/:id
exports.adminGetById = catchAsync(async (req, res) => {
  const exam = await GoogleFormExam.findByPk(req.params.id);
  if (!exam)
    return res.status(404).json({ success: false, message: "Exam not found" });
  res.json({ success: true, exam });
});

// POST /api/google-form-exams/admin
exports.adminCreate = catchAsync(async (req, res) => {
  const { title, description, google_form_url, status } = req.body;

  if (!title?.trim())
    return res
      .status(400)
      .json({ success: false, message: "Title is required" });

  if (!google_form_url?.trim())
    return res
      .status(400)
      .json({ success: false, message: "Google Form URL is required" });

  // Check for duplicate URL
  const existing = await GoogleFormExam.findOne({
    where: { google_form_url: google_form_url.trim() },
  });
  if (existing)
    return res
      .status(400)
      .json({ success: false, message: "This Google Form URL already exists" });

  const exam = await GoogleFormExam.create({
    title: title.trim(),
    description: description?.trim() || null,
    google_form_url: google_form_url.trim(),
    status: status === "published" ? "published" : "draft",
  });

  res.status(201).json({ success: true, exam });
});

// PUT /api/google-form-exams/admin/:id
exports.adminUpdate = catchAsync(async (req, res) => {
  const exam = await GoogleFormExam.findByPk(req.params.id);
  if (!exam)
    return res.status(404).json({ success: false, message: "Exam not found" });

  const { title, description, google_form_url, status } = req.body;

  if (title !== undefined && !title?.trim())
    return res
      .status(400)
      .json({ success: false, message: "Title is required" });

  if (google_form_url !== undefined) {
    if (!google_form_url?.trim())
      return res
        .status(400)
        .json({ success: false, message: "Google Form URL is required" });

    // Check duplicate (exclude current)
    const dup = await GoogleFormExam.findOne({
      where: { google_form_url: google_form_url.trim(), id: { [Op.ne]: exam.id } },
    });
    if (dup)
      return res
        .status(400)
        .json({ success: false, message: "This Google Form URL already exists" });
  }

  const updates = {};
  if (title !== undefined) updates.title = title.trim();
  if (description !== undefined) updates.description = description?.trim() || null;
  if (google_form_url !== undefined) updates.google_form_url = google_form_url.trim();
  if (status !== undefined) updates.status = status === "published" ? "published" : "draft";

  await exam.update(updates);
  res.json({ success: true, exam });
});

// DELETE /api/google-form-exams/admin/:id
exports.adminDelete = catchAsync(async (req, res) => {
  const exam = await GoogleFormExam.findByPk(req.params.id);
  if (!exam)
    return res.status(404).json({ success: false, message: "Exam not found" });
  await exam.destroy();
  res.json({ success: true, message: "Exam deleted" });
});

// POST /api/google-form-exams/admin/bulk-delete
exports.adminBulkDelete = catchAsync(async (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0)
    return res
      .status(400)
      .json({ success: false, message: "No IDs provided" });

  await GoogleFormExam.destroy({ where: { id: ids } });
  res.json({ success: true, message: `${ids.length} exam(s) deleted` });
});

// PATCH /api/google-form-exams/admin/bulk-status
exports.adminBulkStatus = catchAsync(async (req, res) => {
  const { ids, status } = req.body;
  if (!Array.isArray(ids) || ids.length === 0)
    return res
      .status(400)
      .json({ success: false, message: "No IDs provided" });
  if (!["draft", "published"].includes(status))
    return res.status(400).json({ success: false, message: "Invalid status" });

  await GoogleFormExam.update(
    { status },
    { where: { id: ids } },
  );
  res.json({ success: true, message: `${ids.length} exam(s) updated` });
});

// ── Public ───────────────────────────────────────────────────────────────────

// GET /api/google-form-exams — only published
exports.getPublished = catchAsync(async (req, res) => {
  const exams = await GoogleFormExam.findAll({
    where: { status: "published" },
    order: [["createdAt", "DESC"]],
  });
  res.json({ success: true, exams });
});