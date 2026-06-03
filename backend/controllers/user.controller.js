const { Op } = require('sequelize');
const { User } = require('../database/models');
const catchAsync = require('../utils/catchAsync');
const { getPagination } = require('../utils/pagination');

// GET /api/users/admin  — excludes the requesting admin's own record
exports.getAll = catchAsync(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const { search, role } = req.query;

  const where = { id: { [Op.ne]: req.user.id } }; // never return self
  if (role) where.role = role;
  if (search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { email: { [Op.like]: `%${search}%` } },
    ];
  }

  const { count, rows } = await User.findAndCountAll({
    where,
    attributes: { exclude: ['password'] },
    order: [['createdAt', 'DESC']],
    limit,
    offset,
  });

  res.json({ items: rows, total: count });
});

// POST /api/users/admin
exports.create = catchAsync(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password)
    return res
      .status(400)
      .json({
        success: false,
        message: 'Name, email and password are required',
      });

  if (await User.findOne({ where: { email } }))
    return res
      .status(400)
      .json({ success: false, message: 'Email already in use' });

  const user = await User.create({
    name,
    email,
    password,
    role: role || 'user',
  });
  res.status(201).json({
    success: true,
    item: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
    },
  });
});

// PUT /api/users/admin/:id  — name, role only; email & password are immutable here
exports.updateById = catchAsync(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user)
    return res.status(404).json({ success: false, message: 'User not found' });
  if (user.id === req.user.id)
    return res
      .status(403)
      .json({
        success: false,
        message: 'Use your profile page to edit your own account',
      });

  const { name, role } = req.body;
  const updates = {};
  if (name) updates.name = name;
  if (role) updates.role = role;

  await user.update(updates);
  res.json({
    success: true,
    item: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
    },
  });
});

// PATCH /api/users/admin/:id/toggle-status
exports.toggleStatus = catchAsync(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user)
    return res.status(404).json({ success: false, message: 'User not found' });
  if (user.id === req.user.id)
    return res
      .status(400)
      .json({ success: false, message: 'Cannot disable your own account' });

  await user.update({ isActive: !user.isActive });
  res.json({
    success: true,
    item: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
    },
  });
});

// DELETE /api/users/admin/:id
exports.deleteById = catchAsync(async (req, res) => {
  if (parseInt(req.params.id) === req.user.id)
    return res
      .status(400)
      .json({ success: false, message: 'Cannot delete your own account' });

  const user = await User.findByPk(req.params.id);
  if (!user)
    return res.status(404).json({ success: false, message: 'User not found' });

  await user.destroy();
  res.json({ success: true, message: 'User deleted' });
});
