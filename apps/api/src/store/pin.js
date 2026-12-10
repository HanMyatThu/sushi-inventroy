import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

// A 4-digit PIN has only 10,000 values, so the hash alone does not protect
// it; the login route also limits wrong tries. The salt stops one table of
// hashes from matching every database.
export function hashPin(pin) {
  const salt = randomBytes(16);
  const hash = scryptSync(pin, salt, 32);
  return `scrypt:${salt.toString('hex')}:${hash.toString('hex')}`;
}

export function checkPin(pin, stored) {
  const [scheme, salt, hash] = String(stored).split(':');
  if (scheme !== 'scrypt' || !salt || !hash) return false;
  const expected = Buffer.from(hash, 'hex');
  const actual = scryptSync(String(pin), Buffer.from(salt, 'hex'), expected.length);
  return timingSafeEqual(actual, expected);
}
