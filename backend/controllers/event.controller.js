const { Op } = require("sequelize");
const { Event, GeoState, GeoRegion } = require("../database/models");
const catchAsync = require("../utils/catchAsync");
const deleteUpload = require("../utils/deleteUpload");
const { getPagination } = require("../utils/pagination");

const GEO_INCLUDE = {
  model: GeoState,
  as: "geoState",
  attributes: ["id", "name"],
  include: [{ model: GeoRegion, as: "region", attributes: ["id", "name"] }],
};

// GET /api/events
exports.getAll = catchAsync(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const search = req.query.search?.trim();
  const { state_id } = req.query;

  const where = {};
  if (state_id) where.state_id = state_id;
  if (search) {
    where[Op.or] = [
      { title: { [Op.like]: `%${search}%` } },
      { location: { [Op.like]: `%${search}%` } },
    ];
  }

  const { count, rows } = await Event.findAndCountAll({
    where,
    include: [GEO_INCLUDE],
    order: [["date", "DESC"]],
    limit,
    offset,
  });

  res.json({ items: rows, total: count });
});

// GET /api/events/:id
exports.getById = catchAsync(async (req, res) => {
  const event = await Event.findByPk(req.params.id, { include: [GEO_INCLUDE] });
  if (!event)
    return res.status(404).json({ success: false, message: "Event not found" });
  res.json({ success: true, item: event });
});

// POST /api/events
exports.create = catchAsync(async (req, res) => {
  const data = { ...req.body };
  if (req.file) data.image = req.file.relativePath;
  const event = await Event.create(data);
  const full = await Event.findByPk(event.id, { include: [GEO_INCLUDE] });
  res.status(201).json({ success: true, event: full });
});

// PUT /api/events/:id
exports.updateById = catchAsync(async (req, res) => {
  const event = await Event.findByPk(req.params.id);
  if (!event)
    return res.status(404).json({ success: false, message: "Event not found" });
  const data = { ...req.body };
  if (req.file) {
    deleteUpload(event.image);
    data.image = req.file.relativePath;
  }
  await event.update(data);
  const full = await Event.findByPk(event.id, { include: [GEO_INCLUDE] });
  res.json({ success: true, event: full });
});

// DELETE /api/events/:id
exports.deleteById = catchAsync(async (req, res) => {
  const event = await Event.findByPk(req.params.id);
  if (!event)
    return res.status(404).json({ success: false, message: "Event not found" });
  deleteUpload(event.image);
  await event.destroy();
  res.json({ success: true, message: "Event deleted" });
});
