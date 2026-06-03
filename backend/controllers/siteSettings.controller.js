const { SiteSettings } = require("../database/models");
const catchAsync = require("../utils/catchAsync");

// Always work with the single row
const getOrCreate = async () => {
  let row = await SiteSettings.findOne();
  if (!row) row = await SiteSettings.create({});
  return row;
};

// GET /api/site-settings (public)
exports.get = catchAsync(async (req, res) => {
  const row = await getOrCreate();
  res.json({ success: true, data: row });
});

// PUT /api/site-settings (admin)
exports.update = catchAsync(async (req, res) => {
  const row = await getOrCreate();
  const allowed = [
    "privacyContent",
    "privacyUpdated",
    "termsContent",
    "termsUpdated",
    "contactPhone",
    "contactPhone2",
    "contactEmail",
    "contactEmail2",
    "contactAddress",
    "contactHours",
    "contactMapUrl",
    "social_facebook",
    "social_twitter",
    "social_instagram",
    "social_youtube",
    "social_linkedin",
  ];
  allowed.forEach((k) => {
    if (req.body[k] !== undefined) row[k] = req.body[k];
  });
  await row.save();
  res.json({ success: true, data: row });
});
