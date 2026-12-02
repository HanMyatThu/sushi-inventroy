import { roundQuantity } from '@sushi/shared';

// Turns what is in a count field into a number: '' means not counted yet (null).
export function parseQuantity(text) {
  const trimmed = String(text ?? '')
    .trim()
    .replace(',', '.');
  if (trimmed === '') return null;
  const value = Number(trimmed);
  return Number.isFinite(value) && value >= 0 ? value : NaN;
}

// One tap on + or −. Never goes below zero; + on an empty field starts at one step.
export function stepQuantity(text, step, direction) {
  const current = parseQuantity(text);
  const base = current === null || Number.isNaN(current) ? 0 : current;
  const next = Math.max(0, roundQuantity(base + step * direction));
  return String(next);
}
