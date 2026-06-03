const { Op } = require("sequelize");
const { Video } = require("../database/models");
const catchAsync = require("../utils/catchAsync");
const deleteUpload = require("../utils/deleteUpload");
const { getPagination } = require("../utils/pagination");

// GET /api/videos
exports.getAll = catchAsync(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const search = req.query.search?.trim();

  const where = search ? { title: { [Op.like]: `%${search}%` } } : {};

  const { count, rows } = await Video.findAndCountAll({
    where,
    order: [["createdAt", "DESC"]],
    limit,
    offset,
  });

  res.json({ items: rows, total: count });
});

// GET /api/videos/:id
exports.getById = catchAsync(async (req, res) => {
  const video = await Video.findByPk(req.params.id);
  if (!video)
    return res.status(404).json({ success: false, message: "Not found" });
  res.json({ success: true, item: video });
});

// POST /api/videos
exports.create = catchAsync(async (req, res) => {
  const data = { ...req.body };
  if (req.file) data.thumbnail = req.file.relativePath;
  const video = await Video.create(data);
  res.status(201).json({ success: true, video });
});

// PUT /api/videos/:id
exports.updateById = catchAsync(async (req, res) => {
  const video = await Video.findByPk(req.params.id);
  if (!video)
    return res.status(404).json({ success: false, message: "Not found" });
  const data = { ...req.body };
  if (req.file) {
    deleteUpload(video.thumbnail);
    data.thumbnail = req.file.relativePath;
  }
  await video.update(data);
  res.json({ success: true, video });
});

// DELETE /api/videos/:id
exports.deleteById = catchAsync(async (req, res) => {
  const video = await Video.findByPk(req.params.id);
  if (!video)
    return res.status(404).json({ success: false, message: "Not found" });
  deleteUpload(video.thumbnail);
  await video.destroy();
  res.json({ success: true, message: "Deleted" });
});
