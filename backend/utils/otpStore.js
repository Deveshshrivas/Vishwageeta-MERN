/**
 * In-memory OTP / token store with TTL + cooldown.
 */
const store = new Map();
const cooldownStore = new Map(); // tracks last-sent time per key
const OTP_TTL = 10 * 60 * 1000;   // 10 min
const TOKEN_TTL = 15 * 60 * 1000; // 15 min
const OTP_COOLDOWN = 30 * 1000;   // 30 sec

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

/** Store a 6-digit OTP. Returns { otp, cooldownMs } — cooldownMs>0 means blocked. */
function setOtp(email, purpose, meta = {}) {
  const cooldownKey = `${purpose}:${email}`;
  const lastSent = cooldownStore.get(cooldownKey) || 0;
  const remaining = OTP_COOLDOWN - (Date.now() - lastSent);
  if (remaining > 0) return { blocked: true, remaining: Math.ceil(remaining / 1000) };

  const code = generateOtp();
  store.set(cooldownKey, { code, purpose, expiresAt: Date.now() + OTP_TTL, meta });
  cooldownStore.set(cooldownKey, Date.now());
  return { blocked: false, code };
}

/** Store an arbitrary token (e.g. reset link). Returns the token. */
function setToken(email, purpose, token, meta = {}) {
  store.set(`${purpose}:${email}`, { code: token, purpose, expiresAt: Date.now() + TOKEN_TTL, meta });
  return token;
}

/** Verify a code/token. Returns { ok, meta } or { ok: false, reason }. */
function verify(email, code, purpose) {
  const key = `${purpose}:${email}`;
  const entry = store.get(key);
  if (!entry) return { ok: false, reason: 'No OTP found. Please request a new one.' };
  if (Date.now() > entry.expiresAt) { store.delete(key); return { ok: false, reason: 'OTP has expired.' }; }
  if (entry.code !== String(code)) return { ok: false, reason: 'Incorrect OTP.' };
  store.delete(key);
  return { ok: true, meta: entry.meta };
}

function clear(email, purpose) { store.delete(`${purpose}:${email}`); }

module.exports = { setToken, setOtp, verify, clear };
