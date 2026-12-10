import { Router } from 'express';
import { isValidPin, validateStaff } from '@sushi/shared';
import { SESSION_DAYS } from '../store/sqliteSessions.js';
import { COOKIE, sessionCookie, sessionToken } from '../auth.js';

const MAX_TRIES = 5;
const LOCK_MS = 5 * 60 * 1000;

// Sign in by picking your name and typing your PIN.
export function authRouter({ staff, sessions, activity }) {
  const router = Router();
  // Wrong PINs per account. Five in a row locks that account for five
  // minutes, which makes guessing 10,000 PINs take weeks.
  const failures = new Map();

  function signIn(req, res, person) {
    activity.log({ staff: person, type: 'staff', action: 'signed-in', summary: `${person.name} signed in` });
    const { token, expiresAt } = sessions.create(person.id);
    res.setHeader('Set-Cookie', sessionCookie(req, token, SESSION_DAYS * 86400));
    return res.json({ staff: person, token, expiresAt });
  }

  // Who can sign in, for the name picker. `setup` is true before the first account.
  router.get('/staff', (_req, res) => {
    const people = staff.list().filter((p) => p.active);
    res.json({ setup: people.length === 0, staff: people.map(({ id, name, role }) => ({ id, name, role })) });
  });

  router.get('/me', (req, res) => {
    const id = sessions.staffIdFor(sessionToken(req));
    const person = id ? staff.get(id) : null;
    if (!person) return res.status(401).json({ error: 'Not signed in', setup: !staff.hasAny() });
    return res.json({ staff: person });
  });

  // First run only: the person setting up becomes the owner.
  router.post('/setup', (req, res) => {
    if (staff.hasAny()) return res.status(409).json({ error: 'Already set up. Sign in instead.' });
    const { value, errors } = validateStaff({ ...req.body, role: 'owner' });
    if (!value) return res.status(400).json({ error: 'Invalid owner account', fields: errors });
    return signIn(req, res, staff.create(value));
  });

  router.post('/login', (req, res) => {
    const { staffId, pin } = req.body ?? {};
    const person = typeof staffId === 'string' ? staff.get(staffId) : null;
    if (!person || !person.active) return res.status(400).json({ error: 'Pick your name first.' });
    const record = failures.get(person.id);
    if (record?.lockedUntil > Date.now()) {
      return res.status(429).json({ error: 'Too many wrong PINs. Try again in a few minutes.' });
    }
    if (!isValidPin(pin) || !staff.verify(person.id, pin)) {
      const count = (record?.lockedUntil ? 0 : (record?.count ?? 0)) + 1;
      failures.set(person.id, count >= MAX_TRIES ? { count: 0, lockedUntil: Date.now() + LOCK_MS } : { count });
      return res.status(401).json({ error: 'Wrong PIN.', fields: { pin: 'Wrong PIN.' } });
    }
    failures.delete(person.id);
    return signIn(req, res, person);
  });

  router.post('/logout', (req, res) => {
    const token = sessionToken(req);
    if (token) sessions.remove(token);
    res.setHeader('Set-Cookie', `${COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
    res.status(204).end();
  });

  return router;
}
