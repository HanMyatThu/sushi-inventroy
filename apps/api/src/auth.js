export const COOKIE = 'sushi_session';

function readCookie(header, name) {
  for (const part of String(header ?? '').split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return decodeURIComponent(rest.join('='));
  }
  return null;
}

// The session token from the cookie (browser) or an Authorization: Bearer
// header (the desktop app, which loads the UI from a file and cannot share
// cookies with the API).
export function sessionToken(req) {
  const auth = req.get('authorization') ?? '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  return readCookie(req.get('cookie'), COOKIE);
}

export function sessionCookie(req, token, maxAgeSeconds) {
  const secure = req.secure ? '; Secure' : '';
  return `${COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAgeSeconds}${secure}`;
}

// Puts the signed-in person on req.staff. Until the first account exists the
// app is open, so a new install can be set up; after that every API call
// except health and sign-in needs a session.
export function authenticate({ staff, sessions }) {
  return (req, res, next) => {
    const id = sessions.staffIdFor(sessionToken(req));
    req.staff = id ? staff.get(id) : null;
    if (req.staff || !staff.hasAny()) return next();
    return res.status(401).json({ error: 'Sign in first' });
  };
}

// Owner-only actions: managing staff, menu prices and deleting anything.
// Staff can still count, receive deliveries, log waste and sales, and edit
// ingredients. In open mode (no accounts yet) there is no one to check.
export function requireOwner(req, res, next) {
  if (!req.staff || req.staff.role === 'owner') return next();
  return res.status(403).json({ error: 'Only the owner can do this.' });
}

export function ownerDeletesOnly(req, res, next) {
  return req.method === 'DELETE' ? requireOwner(req, res, next) : next();
}
