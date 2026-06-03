const path = require("path");
const fs = require("fs");
const { Op } = require("sequelize");
const { Book } = require("../database/models");
const { generateToken, verifyToken } = require("../utils/signedUrl");
const catchAsync = require("../utils/catchAsync");
const deleteUpload = require("../utils/deleteUpload");
const { getPagination } = require("../utils/pagination");

// ── Slug helper ───────────────────────────────────────────────────────────────
async function uniqueSlug(title, excludeId = null) {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "");

  let slug = base;
  let i = 1;
  while (true) {
    const where = { slug };
    if (excludeId) where.id = { [Op.ne]: excludeId };
    const exists = await Book.findOne({ where });
    if (!exists) return slug;
    slug = `${base}-${i++}`;
  }
}

// ── Public ────────────────────────────────────────────────────────────────────

// GET /api/books
exports.getAll = catchAsync(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const { search, category } = req.query;

  const where = { status: "published" };
  if (category) where.category = category;
  if (search) {
    where[Op.or] = [
      { title: { [Op.like]: `%${search}%` } },
      { author: { [Op.like]: `%${search}%` } },
      { category: { [Op.like]: `%${search}%` } },
    ];
  }

  const { count, rows } = await Book.findAndCountAll({
    where,
    attributes: [
      "id", "slug", "title", "author", "category",
      "description", "coverImage", "isFree", "sortOrder",
    ],
    order: [
      ["sortOrder", "ASC"],
      ["createdAt", "DESC"],
    ],
    limit,
    offset,
  });

  res.json({ items: rows, total: count });
});

// GET /api/books/:slug
exports.getById = catchAsync(async (req, res) => {
  const book = await Book.findOne({
    where: { slug: req.params.slug, status: "published" },
    attributes: [
      "id", "slug", "title", "author", "category",
      "description", "coverImage", "isFree",
    ],
  });
  if (!book)
    return res.status(404).json({ success: false, message: "Book not found" });
  res.json({ success: true, item: book });
});

// GET /api/books/:slug/pdf-token
exports.requestPdfToken = catchAsync(async (req, res) => {
  const book = await Book.findOne({
    where: { slug: req.params.slug, status: "published" },
  });
  if (!book)
    return res.status(404).json({ success: false, message: "Book not found" });
  const token = generateToken(book.id, 0, 3600);
  res.json({ success: true, token });
});

// GET /api/books/:slug/pdf?token=xxx
exports.getSignedPdf = catchAsync(async (req, res) => {
  const book = await Book.findOne({ where: { slug: req.params.slug } });
  if (!book?.pdfPath)
    return res.status(404).json({ success: false, message: "PDF not found" });

  const { token } = req.query;
  if (!token)
    return res.status(401).json({ success: false, message: "Token required" });

  const { valid, reason } = verifyToken(token, book.id, 0);
  if (!valid)
    return res
      .status(403)
      .json({ success: false, message: `Access denied: ${reason}` });

  const absPath = path.join(__dirname, "../uploads", book.pdfPath);
  if (!fs.existsSync(absPath))
    return res
      .status(404)
      .json({ success: false, message: "PDF file missing" });

  const stat = fs.statSync(absPath);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Length", stat.size);
  res.setHeader(
    "Content-Disposition",
    req.query.download ? "attachment" : "inline",
  );
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
  res.setHeader("X-Content-Type-Options", "nosniff");
  fs.createReadStream(absPath).pipe(res);
});

// ── Admin ─────────────────────────────────────────────────────────────────────

// GET /api/books/admin
exports.getAllAdmin = catchAsync(async (req, res) => {
  const { page, limit, offset } = getPagination(req.query);
  const { search, category } = req.query;

  const where = {};
  if (category) where.category = category;
  if (search) {
    where[Op.or] = [
      { title: { [Op.like]: `%${search}%` } },
      { author: { [Op.like]: `%${search}%` } },
      { category: { [Op.like]: `%${search}%` } },
    ];
  }

  const { count, rows } = await Book.findAndCountAll({
    where,
    order: [
      ["sortOrder", "ASC"],
      ["createdAt", "DESC"],
    ],
    limit,
    offset,
  });

  res.json({ items: rows, total: count });
});

// POST /api/books/admin
exports.create = catchAsync(async (req, res) => {
  if (!req.files?.pdf?.[0])
    return res.status(400).json({ success: false, message: "PDF file required" });

  const { title, author, category, description, sortOrder, isFree, status } = req.body;
  const slug = await uniqueSlug(title);

  // Create record first to get the id
  const book = await Book.create({
    slug, title, author, category, description,
    sortOrder: sortOrder || 0,
    isFree: isFree === "true" || isFree === true,
    status: status || "draft",
    genre: "",
  });

  const bookDir = path.join(__dirname, "../uploads/books", String(book.id));
  fs.mkdirSync(bookDir, { recursive: true });

  // Move PDF from temp → books/{id}/original.pdf
  const tempPdf = path.join(__dirname, "../uploads", req.files.pdf[0].relativePath);
  const finalPdf = path.join(bookDir, "original.pdf");
  fs.renameSync(tempPdf, finalPdf);
  const pdfRelative = `books/${book.id}/original.pdf`;

  // Move cover from temp → books/{id}/cover.{ext}
  let coverRelative = null;
  if (req.files?.cover?.[0]) {
    const tempCover = path.join(__dirname, "../uploads", req.files.cover[0].relativePath);
    const ext = path.extname(req.files.cover[0].originalname).toLowerCase();
    const finalCover = path.join(bookDir, `cover${ext}`);
    fs.renameSync(tempCover, finalCover);
    coverRelative = `books/${book.id}/cover${ext}`;
  }

  await book.update({
    pdfPath: pdfRelative,
    coverImage: coverRelative,
  });

  res.status(201).json({ success: true, item: book });
});

// PUT /api/books/admin/:slug
exports.updateById = catchAsync(async (req, res) => {
  const book = await Book.findOne({ where: { slug: req.params.slug } });
  if (!book)
    return res.status(404).json({ success: false, message: "Book not found" });

  const { title, author, category, description, sortOrder, isFree, status, slug: newSlug } = req.body;

  // Resolve slug
  let resolvedSlug = book.slug;
  if (newSlug && newSlug !== book.slug) {
    const conflict = await Book.findOne({ where: { slug: newSlug, id: { [Op.ne]: book.id } } });
    if (conflict)
      return res.status(400).json({ success: false, message: "Slug already in use" });
    resolvedSlug = newSlug;
  } else if (title && title !== book.title && !newSlug) {
    resolvedSlug = await uniqueSlug(title, book.id);
  }

  const bookDir = path.join(__dirname, "../uploads/books", String(book.id));
  fs.mkdirSync(bookDir, { recursive: true });

  // Handle new cover upload
  let coverRelative = book.coverImage;
  if (req.files?.cover?.[0]) {
    if (book.coverImage) deleteUpload(book.coverImage);
    const tempCover = path.join(__dirname, "../uploads", req.files.cover[0].relativePath);
    const ext = path.extname(req.files.cover[0].originalname).toLowerCase();
    const finalCover = path.join(bookDir, `cover${ext}`);
    fs.renameSync(tempCover, finalCover);
    coverRelative = `books/${book.id}/cover${ext}`;
  }

  // Handle new PDF upload
  let pdfRelative = book.pdfPath;
  if (req.files?.pdf?.[0]) {
    if (book.pdfPath) deleteUpload(book.pdfPath);
    const tempPdf = path.join(__dirname, "../uploads", req.files.pdf[0].relativePath);
    const finalPdf = path.join(bookDir, "original.pdf");
    fs.renameSync(tempPdf, finalPdf);
    pdfRelative = `books/${book.id}/original.pdf`;
  }

  await book.update({
    slug: resolvedSlug, title, author, category, description,
    sortOrder, coverImage: coverRelative, status,
    isFree: isFree === "true" || isFree === true,
    pdfPath: pdfRelative,
  });

  res.json({ success: true, item: book });
});

// PATCH /api/books/admin/:slug/toggle
exports.toggleStatus = catchAsync(async (req, res) => {
  const book = await Book.findOne({ where: { slug: req.params.slug } });
  if (!book)
    return res.status(404).json({ success: false, message: "Book not found" });
  const newStatus = book.status === "published" ? "draft" : "published";
  await book.update({ status: newStatus });
  res.json({ success: true, item: book });
});

// DELETE /api/books/admin/:slug
exports.deleteById = catchAsync(async (req, res) => {
  const book = await Book.findOne({ where: { slug: req.params.slug } });
  if (!book)
    return res.status(404).json({ success: false, message: "Book not found" });

  // Delete entire book folder (pdf + cover + pages all live under books/{id}/)
  const bookDir = path.join(__dirname, "../uploads/books", String(book.id));
  if (fs.existsSync(bookDir)) fs.rmSync(bookDir, { recursive: true, force: true });

  await book.destroy();
  res.json({ success: true, message: "Book deleted" });
});
