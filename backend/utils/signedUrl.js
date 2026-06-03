const crypto = require('crypto');

const SECRET = process.env.SIGNED_URL_SECRET || process.env.JWT_SECRET || 'book-page-secret';
const DEFAULT_EXPIRY = 60; // seconds

/**
 * Generate a signed token for a book page
 * @param {number} bookId
 * @param {number} pageNum
 * @param {number} expirySeconds
 * @returns {string} token
 */
function generateToken(bookId, pageNum, expirySeconds = DEFAULT_EXPIRY) {
  const expires = Math.floor(Date.now() / 1000) + expirySeconds;
  const payload = `${bookId}:${pageNum}:${expires}`;
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
  // base64url encode the full token
  return Buffer.from(`${payload}:${sig}`).toString('base64url');
}

/**
 * Verify a signed token
 * @param {string} token
 * @param {number} bookId
 * @param {number} pageNum
 * @returns {{ valid: boolean, reason?: string }}
 */
function verifyToken(token, bookId, pageNum) {
  try {
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const parts = decoded.split(':');
    if (parts.length !== 4) return { valid: false, reason: 'malformed' };

    const [tBookId, tPageNum, tExpires, tSig] = parts;
    const now = Math.floor(Date.now() / 1000);

    if (parseInt(tExpires) < now) return { valid: false, reason: 'expired' };
    if (parseInt(tBookId) !== bookId) return { valid: false, reason: 'book_mismatch' };
    if (parseInt(tPageNum) !== pageNum) return { valid: false, reason: 'page_mismatch' };

    const payload = `${tBookId}:${tPageNum}:${tExpires}`;
    const expectedSig = crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
    if (!crypto.timingSafeEqual(Buffer.from(tSig, 'hex'), Buffer.from(expectedSig, 'hex'))) {
      return { valid: false, reason: 'invalid_signature' };
    }

    return { valid: true };
  } catch {
    return { valid: false, reason: 'error' };
  }
}

module.exports = { generateToken, verifyToken };
