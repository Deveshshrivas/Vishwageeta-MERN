const multer = require("multer");
const path = require("path");
const fs = require("fs");
const mime = require("mime-types");
const multerConfig = require("../config/multer");

// Fixed base upload directory — if changed, update static middleware in server.js
const BASE_PATH = path.join(__dirname, "../uploads");

/**
 * Resolve folder template tokens to actual date values.
 * Supported tokens: {YYYY}, {YY}, {MM}, {DD}
 *
 * @param {string} destPath - e.g. 'events/{YYYY}/{MM}/{DD}'
 * @returns {string} - e.g. 'events/2026/04/01'
 */
function resolveFolder(destPath) {
  const now = new Date();
  const YYYY = now.getFullYear().toString();
  const YY = YYYY.slice(-2);
  const MM = String(now.getMonth() + 1).padStart(2, "0");
  const DD = String(now.getDate()).padStart(2, "0");

  return destPath
    .replace(/\{YYYY\}/g, YYYY)
    .replace(/\{YY\}/g, YY)
    .replace(/\{MM\}/g, MM)
    .replace(/\{DD\}/g, DD);
}

/**
 * Build a multer file filter from a pipe-separated extension string,
 * or a field→extensions map for per-field validation.
 *
 * @param {string|Object} allowedExts
 *   - string: 'jpg|jpeg|png|webp' — applies to all fields
 *   - object: { pdf: 'pdf', cover: 'jpg|jpeg|png|webp' } — per-field rules
 * @returns {Function} multer fileFilter
 */
function buildFileFilter(allowedExts) {
  // Per-field map
  if (typeof allowedExts === "object" && allowedExts !== null) {
    const filters = {};
    for (const [field, exts] of Object.entries(allowedExts)) {
      filters[field] = buildFileFilter(exts); // recurse for each field
    }
    return (req, file, cb) => {
      const fieldFilter = filters[file.fieldname];
      if (!fieldFilter) return cb(null, true); // unknown field — let multer handle
      fieldFilter(req, file, cb);
    };
  }

  // Single extension string
  const extRegex = new RegExp(`^(${allowedExts})$`, "i");
  const allowedMimes = allowedExts
    .split("|")
    .map((ext) => mime.lookup(ext.trim()))
    .filter(Boolean);

  return (req, file, cb) => {
    const ext = path.extname(file.originalname).replace(".", "").toLowerCase();
    const extOk = extRegex.test(ext);
    const mimeOk =
      allowedMimes.length === 0 || allowedMimes.includes(file.mimetype);

    if (extOk && mimeOk) return cb(null, true);
    cb(new Error(`Invalid file type. Allowed: ${allowedExts}`));
  };
}

/**
 * Create a configured multer uploader.
 *
 * @param {object} options
 * @param {string|object} [options.destPath]    - Destination subfolder (string), or field→path map.
 *                                               Supports {YYYY}/{YY}/{MM}/{DD} tokens.
 * @param {string|object} [options.allowedExts] - Pipe-separated extensions (string), or field→exts map.
 * @param {number}        [options.maxSize]     - Max file size in bytes. Default: 5MB
 */
function createUploader({ destPath, allowedExts, maxSize } = {}) {
  const resolvedAllowedExts = allowedExts || multerConfig.defaultAllowedExts;
  const resolvedMaxSize = maxSize || multerConfig.defaultMaxSize;
  const resolvedDestPath = destPath || multerConfig.tempFolder;

  const isFieldMap = typeof resolvedDestPath === "object";

  const storage = multer.diskStorage({
    destination(_req, file, cb) {
      const fieldDest = isFieldMap
        ? (resolvedDestPath[file.fieldname] || multerConfig.tempFolder)
        : resolvedDestPath;
      const resolvedFolder = resolveFolder(fieldDest);
      const finalPath = path.join(BASE_PATH, resolvedFolder);
      fs.mkdirSync(finalPath, { recursive: true });
      file._resolvedFolder = resolvedFolder;
      cb(null, finalPath);
    },
    filename(_req, file, cb) {
      const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname).toLowerCase();
      const fname = `${file.fieldname}-${unique}${ext}`;
      file.relativePath = file._resolvedFolder
        ? `${file._resolvedFolder}/${fname}`
        : fname;
      cb(null, fname);
    },
  });

  return multer({
    storage,
    limits: { fileSize: resolvedMaxSize },
    fileFilter: buildFileFilter(resolvedAllowedExts),
  });
}

module.exports = { createUploader };
