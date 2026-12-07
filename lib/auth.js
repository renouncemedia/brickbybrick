const crypto = require('crypto');

const COOKIE_NAME = 'bb_session';
const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;

function safeEqual(a, b) {
  const left = crypto.createHash('sha256').update(String(a)).digest();
  const right = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(left, right);
}

function getCookie(req) {
  const header = req.headers && req.headers.cookie || '';
  const entry = header.split(';').map(part => part.trim()).find(part => part.startsWith(COOKIE_NAME + '='));
  return entry ? decodeURIComponent(entry.slice(COOKIE_NAME.length + 1)) : '';
}

function isAuthenticated(req) {
  const secret = process.env.BB_AUTH_SECRET;
  if (!secret) return false;
  const token = getCookie(req);
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, signature] = parts;
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  if (!safeEqual(signature, expected)) return false;
  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return Number.isFinite(session.exp) && session.exp > Date.now();
  } catch (_) {
    return false;
  }
}

function issueSession(res) {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_TTL_SECONDS * 1000 })).toString('base64url');
  const signature = crypto.createHmac('sha256', process.env.BB_AUTH_SECRET).update(payload).digest('base64url');
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie', COOKIE_NAME + '=' + encodeURIComponent(payload + '.' + signature) +
    '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + SESSION_TTL_SECONDS + secure);
}

module.exports = { isAuthenticated, issueSession, safeEqual };
