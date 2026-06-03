const { Op } = require("sequelize");
const { ExecutiveMember } = require("../database/models");
const catchAsync = require("../utils/catchAsync");
const deleteUpload = require("../utils/deleteUpload");
const { getPagination } = require("../utils/pagination");

// GET /api/executive-members  (public — active only, paginated + search)
exports.getAll = catchAsync(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const search = req.query.search?.trim();

  const where = { isActive: true };
  if (search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { role: { [Op.like]: `%${search}%` } },
      { category: { [Op.like]: `%${search}%` } },
      { location: { [Op.like]: `%${search}%` } },
    ];
  }

  const { count, rows } = await ExecutiveMember.findAndCountAll({
    where,
    order: [
      ["sortOrder", "ASC"],
      ["id", "ASC"],
    ],
    limit,
    offset,
  });

  res.json({ items: rows, total: count });
});

// GET /api/executive-members/all  (admin — includes inactive)
exports.getAllAdmin = catchAsync(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const search = req.query.search?.trim();

  const where = {};
  if (search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { role: { [Op.like]: `%${search}%` } },
      { category: { [Op.like]: `%${search}%` } },
    ];
  }

  const { count, rows } = await ExecutiveMember.findAndCountAll({
    where,
    order: [
      ["sortOrder", "ASC"],
      ["id", "ASC"],
    ],
    limit,
    offset,
  });

  res.json({ items: rows, total: count });
});

// POST /api/executive-members
exports.create = catchAsync(async (req, res) => {
  const data = { ...req.body };
  if (req.file) data.image = req.file.relativePath;
  const member = await ExecutiveMember.create(data);
  res.status(201).json({ success: true, member });
});

// PUT /api/executive-members/:id
exports.updateById = catchAsync(async (req, res) => {
  const member = await ExecutiveMember.findByPk(req.params.id);
  if (!member)
    return res.status(404).json({ success: false, message: "Not found" });
  const data = { ...req.body };
  if (req.file) {
    deleteUpload(member.image);
    data.image = req.file.relativePath;
  }
  await member.update(data);
  res.json({ success: true, member });
});

// DELETE /api/executive-members/:id
exports.deleteById = catchAsync(async (req, res) => {
  const member = await ExecutiveMember.findByPk(req.params.id);
  if (!member)
    return res.status(404).json({ success: false, message: "Not found" });
  deleteUpload(member.image);
  await member.destroy();
  res.json({ success: true, message: "Deleted" });
});
