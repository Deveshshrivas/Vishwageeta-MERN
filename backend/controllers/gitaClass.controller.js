const { Op } = require("sequelize");
const { GitaClass } = require("../database/models");
const catchAsync = require("../utils/catchAsync");
const deleteUpload = require("../utils/deleteUpload");
const { getPagination } = require("../utils/pagination");

// GET /api/gita-classes
exports.getClasses = catchAsync(async (req, res) => {
  const where = {};
  if (req.query.active === "true") where.isActive = true;
  if (req.query.mode) where.mode = req.query.mode;
  if (req.query.category) where.category = req.query.category;
  if (req.query.search?.trim()) {
    where[Op.or] = [
      { title: { [Op.like]: `%${req.query.search.trim()}%` } },
      { category: { [Op.like]: `%${req.query.search.trim()}%` } },
      { instructor: { [Op.like]: `%${req.query.search.trim()}%` } },
    ];
  }

  // Support pagination when page/limit params are present
  if (req.query.page || req.query.limit) {
    const { limit, offset } = getPagination(req.query);
    const { count, rows } = await GitaClass.findAndCountAll({
      where,
      order: [["createdAt", "DESC"]],
      limit,
      offset,
    });
    return res.json({ classes: rows, count });
  }

  // Legacy: return all (used by public page)
  const classes = await GitaClass.findAll({
    where,
    order: [["createdAt", "DESC"]],
  });
  res.json({ success: true, count: classes.length, classes });
});

// GET /api/gita-classes/:id
exports.getClass = catchAsync(async (req, res) => {
  const item = await GitaClass.findByPk(req.params.id);
  if (!item)
    return res.status(404).json({ success: false, message: "Not found" });
  res.json({ success: true, gitaClass: item });
});

// POST /api/gita-classes
exports.createClass = catchAsync(async (req, res) => {
  const data = { ...req.body };
  if (req.file) data.image = req.file.relativePath;
  if (data.isFree !== undefined)
    data.isFree = data.isFree === "true" || data.isFree === true;
  if (data.isActive !== undefined)
    data.isActive = data.isActive === "true" || data.isActive === true;
  const item = await GitaClass.create(data);
  res.status(201).json({ success: true, gitaClass: item });
});

// PUT /api/gita-classes/:id
exports.updateClass = catchAsync(async (req, res) => {
  const item = await GitaClass.findByPk(req.params.id);
  if (!item)
    return res.status(404).json({ success: false, message: "Not found" });
  const data = { ...req.body };
  if (req.file) {
    deleteUpload(item.image);
    data.image = req.file.relativePath;
  }
  if (data.isFree !== undefined)
    data.isFree = data.isFree === "true" || data.isFree === true;
  if (data.isActive !== undefined)
    data.isActive = data.isActive === "true" || data.isActive === true;
  await item.update(data);
  res.json({ success: true, gitaClass: item });
});

// DELETE /api/gita-classes/:id
exports.deleteClass = catchAsync(async (req, res) => {
  const item = await GitaClass.findByPk(req.params.id);
  if (!item)
    return res.status(404).json({ success: false, message: "Not found" });
  await item.destroy();
  res.json({ success: true, message: "Deleted" });
});
