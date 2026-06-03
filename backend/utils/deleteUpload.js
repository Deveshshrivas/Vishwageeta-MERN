const fs = require("fs");
const path = require("path");

// Fixed base path — must match middleware/upload.js
const BASE_PATH = path.join(__dirname, "../uploads");

/**
 * Delete an uploaded file from disk using its stored relative path.
 * Silently ignores missing files — safe to call on update even if no old file exists.
 *
 * @param {string|null} relativePath - stored DB value e.g. 'events/2026/04/image-123.jpg'
 *
 * @example
 * deleteUpload(event.image);  // deletes uploads/events/2026/04/image-123.jpg
 */
function deleteUpload(relativePath) {
  if (!relativePath) return;
  const absPath = path.join(BASE_PATH, relativePath);
  if (fs.existsSync(absPath)) fs.unlinkSync(absPath);
}

module.exports = deleteUpload;
