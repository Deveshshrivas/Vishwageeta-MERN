const { Op } = require("sequelize");
const { Gallery } = require("../database/models");
const catchAsync = require("../utils/catchAsync");
const deleteUpload = require("../utils/deleteUpload");
const { getPagination } = require("../utils/pagination");

// GET /api/gallery
exports.getAll = catchAsync(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const search = req.query.search?.trim();

  const where = search ? { title: { [Op.like]: `%${search}%` } } : {};

  const { count, rows } = await Gallery.findAndCountAll({
    where,
    order: [["createdAt", "DESC"]],
    limit,
    offset,
  });

  res.status(200).json({ items: rows, total: count });
});

// GET /api/gallery/:id
exports.getById = catchAsync(async (req, res) => {
  const image = await Gallery.findByPk(req.params.id);
  if (!image)
    return res.status(404).json({ success: false, message: "Image not found" });
  res.status(200).json({ success: true, item: image });
});

// POST /api/gallery
exports.create = catchAsync(async (req, res) => {
  if (!req.file)
    return res
      .status(400)
      .json({ success: false, message: "Please upload an image" });
  const image = await Gallery.create({
    ...req.body,
    imageUrl: req.file.relativePath,
  });
  res.status(201).json({ success: true, image });
});

// PUT /api/gallery/:id
exports.updateById = catchAsync(async (req, res) => {
  const image = await Gallery.findByPk(req.params.id);
  if (!image)
    return res.status(404).json({ success: false, message: "Image not found" });
  const updateData = { ...req.body };
  if (req.file) {
    deleteUpload(image.imageUrl);
    updateData.imageUrl = req.file.relativePath;
  }
  await image.update(updateData);
  res.status(200).json({ success: true, image });
});

// DELETE /api/gallery/:id
exports.deleteById = catchAsync(async (req, res) => {
  const image = await Gallery.findByPk(req.params.id);
  if (!image)
    return res.status(404).json({ success: false, message: "Image not found" });
  deleteUpload(image.imageUrl);
  await image.destroy();
  res.status(200).json({ success: true, message: "Image deleted" });
});
