const { HomeContent } = require("../database/models");
const catchAsync = require("../utils/catchAsync");

// GET /api/home — all sections
exports.getAll = catchAsync(async (req, res) => {
  const sections = await HomeContent.findAll();
  const data = {};
  sections.forEach((s) => {
    data[s.section] = s.content;
  });
  res.status(200).json({ success: true, data });
});

// GET /api/home/:section — single section
exports.getSection = catchAsync(async (req, res) => {
  const record = await HomeContent.findOne({
    where: { section: req.params.section },
  });
  if (!record)
    return res
      .status(404)
      .json({ success: false, message: "Section not found" });
  res.status(200).json({ success: true, data: record.content });
});

// PUT /api/home/:section — upsert a section (admin)
exports.updateSection = catchAsync(async (req, res) => {
  const { section } = req.params;
  const content = req.body;

  const [record, created] = await HomeContent.findOrCreate({
    where: { section },
    defaults: { content },
  });

  if (!created) {
    await record.update({ content });
    await record.reload();
  }

  res.status(200).json({ success: true, created, data: record.content });
});

// POST /api/home/upload — upload image (admin)
exports.uploadImage = catchAsync(async (req, res) => {
  if (!req.file)
    return res
      .status(400)
      .json({ success: false, message: "No file uploaded" });
  res.status(200).json({ success: true, url: req.file.relativePath });
});
