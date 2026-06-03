const { Op } = require('sequelize');
const { UserAddress } = require('../database/models');
const catchAsync = require('../utils/catchAsync');

// GET /api/addresses — list current user's addresses
exports.getMyAddresses = catchAsync(async (req, res) => {
  const addresses = await UserAddress.findAll({
    where: { userId: req.user.id },
    order: [['createdAt', 'DESC']],
  });
  res.json({ success: true, addresses });
});

// POST /api/addresses — create a new address
exports.createAddress = catchAsync(async (req, res) => {
  const { address_line1, address_line2, city, state, pincode, country, is_billing_default } = req.body;

  if (!address_line1)
    return res.status(400).json({ success: false, message: 'Address line 1 is required' });

  // If this is set as default, unset other defaults first
  if (is_billing_default) {
    await UserAddress.update(
      { is_billing_default: false },
      { where: { userId: req.user.id, is_billing_default: true } }
    );
  }

  const address = await UserAddress.create({
    userId: req.user.id,
    address_line1,
    address_line2: address_line2 || null,
    city: city || null,
    state: state || null,
    pincode: pincode || null,
    country: country || 'India',
    is_billing_default: is_billing_default || false,
  });

  res.status(201).json({ success: true, address });
});

// PUT /api/addresses/:id — update an address
exports.updateAddress = catchAsync(async (req, res) => {
  const address = await UserAddress.findOne({
    where: { id: req.params.id, userId: req.user.id },
  });

  if (!address)
    return res.status(404).json({ success: false, message: 'Address not found' });

  const { address_line1, address_line2, city, state, pincode, country, is_billing_default } = req.body;

  // If this is set as default, unset other defaults first
  if (is_billing_default) {
    await UserAddress.update(
      { is_billing_default: false },
      { where: { userId: req.user.id, is_billing_default: true, id: { [Op.ne]: address.id } } }
    );
  }

  const updates = {};
  if (address_line1 !== undefined) updates.address_line1 = address_line1;
  if (address_line2 !== undefined) updates.address_line2 = address_line2;
  if (city !== undefined) updates.city = city;
  if (state !== undefined) updates.state = state;
  if (pincode !== undefined) updates.pincode = pincode;
  if (country !== undefined) updates.country = country;
  if (is_billing_default !== undefined) updates.is_billing_default = is_billing_default;

  await address.update(updates);
  res.json({ success: true, address });
});

// DELETE /api/addresses/:id — delete an address
exports.deleteAddress = catchAsync(async (req, res) => {
  const address = await UserAddress.findOne({
    where: { id: req.params.id, userId: req.user.id },
  });

  if (!address)
    return res.status(404).json({ success: false, message: 'Address not found' });

  await address.destroy();
  res.json({ success: true, message: 'Address deleted' });
});