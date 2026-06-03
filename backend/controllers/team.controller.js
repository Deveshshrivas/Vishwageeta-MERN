const { Op } = require("sequelize");
const { TeamMember, GeoState, GeoRegion } = require("../database/models");
const catchAsync = require("../utils/catchAsync");
const { getPagination } = require("../utils/pagination");

const GEO_INCLUDE = {
  model: GeoState,
  as: "geoState",
  attributes: ["id", "name", "slug"],
  include: [
    { model: GeoRegion, as: "region", attributes: ["id", "name", "slug"] },
  ],
};

// GET /api/team
exports.getAll = catchAsync(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const search = req.query.search?.trim();
  const { state_id } = req.query;

  const where = {};
  if (state_id) where.state_id = state_id;
  if (search) {
    where[Op.or] = [
      { contactPerson: { [Op.like]: `%${search}%` } },
      { centre: { [Op.like]: `%${search}%` } },
      { mobile: { [Op.like]: `%${search}%` } },
    ];
  }

  const { count, rows } = await TeamMember.findAndCountAll({
    where,
    include: [GEO_INCLUDE],
    order: [
      ["sortOrder", "ASC"],
      ["id", "ASC"],
    ],
    limit,
    offset,
  });

  res.json({ items: rows, total: count });
});

// POST /api/team
exports.create = catchAsync(async (req, res) => {
  const member = await TeamMember.create(req.body);
  const full = await TeamMember.findByPk(member.id, { include: [GEO_INCLUDE] });
  res.status(201).json({ success: true, member: full });
});

// PUT /api/team/:id
exports.updateById = catchAsync(async (req, res) => {
  const member = await TeamMember.findByPk(req.params.id);
  if (!member)
    return res
      .status(404)
      .json({ success: false, message: "Member not found" });
  await member.update(req.body);
  const full = await TeamMember.findByPk(member.id, { include: [GEO_INCLUDE] });
  res.json({ success: true, member: full });
});

// DELETE /api/team/:id
exports.deleteById = catchAsync(async (req, res) => {
  const member = await TeamMember.findByPk(req.params.id);
  if (!member)
    return res
      .status(404)
      .json({ success: false, message: "Member not found" });
  await member.destroy();
  res.json({ success: true, message: "Deleted" });
});
