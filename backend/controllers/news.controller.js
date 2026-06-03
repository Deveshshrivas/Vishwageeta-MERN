const { Op } = require("sequelize");
const { News } = require("../database/models");
const catchAsync = require("../utils/catchAsync");
const deleteUpload = require("../utils/deleteUpload");
const { getPagination } = require("../utils/pagination");

// GET /api/news
exports.getAll = catchAsync(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const search = req.query.search?.trim();
  const { published, category } = req.query;

  const where = {};
  if (published !== undefined) where.published = published === "true";
  if (category) where.category = category;
  if (search) {
    where[Op.or] = [
      { title: { [Op.like]: `%${search}%` } },
      { author: { [Op.like]: `%${search}%` } },
      { category: { [Op.like]: `%${search}%` } },
    ];
  }

  const { count, rows } = await News.findAndCountAll({
    where,
    order: [["createdAt", "DESC"]],
    limit,
    offset,
  });

  res.json({ items: rows, total: count });
});

// GET /api/news/:id
exports.getById = catchAsync(async (req, res) => {
  const item = await News.findByPk(req.params.id);
  if (!item)
    return res.status(404).json({ success: false, message: "News not found" });
  res.json({ success: true, item });
});

// POST /api/news
exports.create = catchAsync(async (req, res) => {
  const data = { ...req.body };
  if (req.file) data.image = req.file.relativePath;
  const item = await News.create(data);
  res.status(201).json({ success: true, news: item });
});

// PUT /api/news/:id
exports.updateById = catchAsync(async (req, res) => {
  const item = await News.findByPk(req.params.id);
  if (!item)
    return res.status(404).json({ success: false, message: "News not found" });
  const data = { ...req.body };
  if (req.file) {
    deleteUpload(item.image);
    data.image = req.file.relativePath;
  }
  await item.update(data);
  res.json({ success: true, news: item });
});

// DELETE /api/news/:id
exports.deleteById = catchAsync(async (req, res) => {
  const item = await News.findByPk(req.params.id);
  if (!item)
    return res.status(404).json({ success: false, message: "News not found" });
  deleteUpload(item.image);
  await item.destroy();
  res.json({ success: true, message: "News deleted" });
});
