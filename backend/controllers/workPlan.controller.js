const path = require("path");
const { Op } = require("sequelize");
const { WorkPlan } = require("../database/models");
const catchAsync = require("../utils/catchAsync");
const deleteUpload = require("../utils/deleteUpload");
const { getPagination } = require("../utils/pagination");

// GET /api/work-plans  (public — published only, paginated + search)
exports.getAll = catchAsync(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const search = req.query.search?.trim();

  const where = { published: true };
  if (search) {
    where[Op.or] = [
      { title: { [Op.like]: `%${search}%` } },
      { year: { [Op.like]: `%${search}%` } },
    ];
  }

  const { count, rows } = await WorkPlan.findAndCountAll({
    where,
    order: [
      ["year", "DESC"],
      ["createdAt", "DESC"],
    ],
    limit,
    offset,
  });

  res.json({ items: rows, total: count });
});

// GET /api/work-plans/admin/all  (admin — all, paginated + search)
exports.getAllAdmin = catchAsync(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const search = req.query.search?.trim();

  const where = {};
  if (search) {
    where[Op.or] = [
      { title: { [Op.like]: `%${search}%` } },
      { year: { [Op.like]: `%${search}%` } },
    ];
  }

  const { count, rows } = await WorkPlan.findAndCountAll({
    where,
    order: [
      ["year", "DESC"],
      ["createdAt", "DESC"],
    ],
    limit,
    offset,
  });

  res.json({ items: rows, total: count });
});

// POST /api/work-plans/admin
exports.create = catchAsync(async (req, res) => {
  const { title, year, description, published } = req.body;
  if (!title || !year)
    return res
      .status(400)
      .json({ success: false, message: "Title and year are required" });

  const data = {
    title,
    year,
    description,
    published: published === "true" || published === true,
  };
  if (req.file) {
    data.filePath = req.file.relativePath;
    data.fileName = req.file.originalname;
    data.fileType = req.file.mimetype;
  }

  const plan = await WorkPlan.create(data);
  res.status(201).json({ success: true, workPlan: plan });
});

// PUT /api/work-plans/admin/:id
exports.updateById = catchAsync(async (req, res) => {
  const plan = await WorkPlan.findByPk(req.params.id);
  if (!plan)
    return res
      .status(404)
      .json({ success: false, message: "Work plan not found" });

  const { title, year, description, published } = req.body;
  const data = {
    title: title ?? plan.title,
    year: year ?? plan.year,
    description: description ?? plan.description,
    published:
      published !== undefined
        ? published === "true" || published === true
        : plan.published,
  };

  if (req.file) {
    deleteUpload(plan.filePath);
    data.filePath = req.file.relativePath;
    data.fileName = req.file.originalname;
    data.fileType = req.file.mimetype;
  }

  await plan.update(data);
  res.json({ success: true, workPlan: plan });
});

// DELETE /api/work-plans/admin/:id
exports.deleteById = catchAsync(async (req, res) => {
  const plan = await WorkPlan.findByPk(req.params.id);
  if (!plan)
    return res
      .status(404)
      .json({ success: false, message: "Work plan not found" });
  deleteUpload(plan.filePath);
  await plan.destroy();
  res.json({ success: true, message: "Work plan deleted" });
});

// GET /api/work-plans/:id/download
exports.downloadFile = catchAsync(async (req, res) => {
  const plan = await WorkPlan.findByPk(req.params.id);
  if (!plan || !plan.filePath)
    return res.status(404).json({ success: false, message: "File not found" });
  const absPath = path.join(__dirname, "../uploads", plan.filePath);
  res.download(absPath, plan.fileName || "work-plan");
});
