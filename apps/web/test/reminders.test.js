import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nameList, reminders } from '../src/lib/reminders.js';

const now = new Date(2026, 11, 13, 21, 0);
const base = { now, localDay: '2026-12-13', lastCount: new Date(2026, 11, 12, 9).toISOString() };

test('lists names, then how many more', () => {
  assert.equal(nameList(['Salmon', 'Tuna']), 'Salmon, Tuna');
  assert.equal(nameList(['A', 'B', 'C', 'D', 'E']), 'A, B, C and 2 more');
  assert.equal(nameList(['Salmon', 'Salmon']), 'Salmon');
});

test('puts fish to use today before low stock', () => {
  const list = reminders({
    ...base,
    expiring: [
      { name: 'Salmon', bucket: 'today' },
      { name: 'Tuna', bucket: 'expired' },
      { name: 'Ebi', bucket: 'week' },
    ],
    shopping: [{ items: [{ name: 'Nori' }] }],
  });
  assert.deepEqual(
    list.map((r) => r.id),
    ['expired', 'use-today', 'low'],
  );
  assert.match(list[1].text, /Use today: Salmon\./);
  assert.match(list[2].text, /1 item is below the minimum: Nori/);
});

test('asks for a count when there is none or it is old', () => {
  assert.equal(reminders({ ...base, lastCount: null })[0].id, 'count');
  const old = new Date(2026, 11, 3, 9).toISOString();
  assert.match(reminders({ ...base, lastCount: old })[0].text, /10 days ago/);
  assert.deepEqual(reminders(base), []);
});

test('reminds about sales after closing time, only with a menu', () => {
  assert.equal(reminders({ ...base, hasMenu: true })[0].id, 'sales');
  assert.deepEqual(reminders({ ...base, hasMenu: true, salesDays: [{ soldOn: '2026-12-13' }] }), []);
  assert.deepEqual(reminders({ ...base, hasMenu: true, now: new Date(2026, 11, 13, 15) }), []);
  assert.deepEqual(reminders({ ...base, hasMenu: false }), []);
});
