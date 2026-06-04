const crypto = require('crypto');
const svgCaptcha = require('svg-captcha');
const { APP_SECRET, NODE_ENV } = require('../config/env');

const CAPTCHA_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const CAPTCHA_COOKIE = 'captcha_challenge';
const ALGO = 'aes-256-gcm';

const SECRET_KEY = crypto
  .createHash('sha256')
  .update(String(APP_SECRET || 'fallback_dev_secret'))
  .digest();

// ── Encrypt / Decrypt ─────────────────────────────────────────────────────────
function encrypt(payload) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, SECRET_KEY, iv);
  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(payload), 'utf8'),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString('base64url');
}

function decrypt(token) {
  try {
    const buf = Buffer.from(token, 'base64url');
    const iv = buf.subarray(0, 12);
    const tag = buf.subarray(12, 28);
    const ciphertext = buf.subarray(28);
    const decipher = crypto.createDecipheriv(ALGO, SECRET_KEY, iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]);
    return JSON.parse(decrypted.toString('utf8'));
  } catch {
    return null;
  }
}

const cookieOpts = (maxAgeMs) => ({
  httpOnly: true,
  secure: NODE_ENV === 'production',
  sameSite: NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: maxAgeMs,
  path: '/',
});

// ── GET /api/captcha ──────────────────────────────────────────────────────────
exports.generate = (_req, res) => {
  const { data: svg, text } = svgCaptcha.create({
    size: 6,
    noise: 3,
    color: false,
    background: '#f2f2f2',
    charPreset: '123456789', // digits only, no zero
    width: 200,
    height: 30,
    fontSize: 52,
  });

  const token = encrypt({ text, expiresAt: Date.now() + CAPTCHA_EXPIRY_MS });

  res
    .cookie(CAPTCHA_COOKIE, token, cookieOpts(CAPTCHA_EXPIRY_MS))
    .set('X-Captcha-Token', token)
    .type('svg')
    .send(svg);
};

// ── Middleware: verify captcha from req.body.captcha ──────────────────────────
exports.verifyCaptcha = (req, res, next) => {
  if (NODE_ENV === 'development' && process.env.DISABLE_CAPTCHA === 'true') {
    return next();
  }

  const { captcha, captchaToken } = req.body;
  const token = req.cookies?.[CAPTCHA_COOKIE] || captchaToken;

  if (!captcha)
    return res
      .status(400)
      .json({ success: false, message: 'Captcha is required' });

  const payload = decrypt(token);

  if (!payload || Date.now() > payload.expiresAt || !token) {
    res.clearCookie(CAPTCHA_COOKIE, { path: '/' });
    return res
      .status(400)
      .json({ success: false, message: 'Captcha expired, please reload' });
  }

  if (payload.text !== captcha.trim()) {
    return res
      .status(400)
      .json({ success: false, message: 'Incorrect captcha' });
  }

  // Do NOT clear the cookie — let it expire naturally (5 min TTL).
  // This allows the user to retry with the same captcha if login fails
  // due to invalid credentials, without having to reload the captcha.
  next();
};
