import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isValidPin, validateStaff } from '../src/index.js';

test('accepts a name, a role and a 4-digit PIN', () => {
  assert.deepEqual(validateStaff({ name: ' Noi ', role: 'staff', pin: '0427' }).value, {
    name: 'Noi',
    role: 'staff',
    pin: '0427',
  });
});

test('defaults to staff and checks the PIN', () => {
  assert.equal(validateStaff({ name: 'Noi', pin: '1234' }).value.role, 'staff');
  assert.ok(validateStaff({ name: 'Noi', pin: '123' }).errors.pin);
  assert.ok(validateStaff({ name: 'Noi', pin: '12a4' }).errors.pin);
  assert.ok(validateStaff({ name: '', pin: '1234', role: 'boss' }).errors.role);
});

test('an edit can leave the PIN as it was', () => {
  assert.deepEqual(validateStaff({ name: 'Noi', role: 'owner' }, { pinRequired: false }).value, {
    name: 'Noi',
    role: 'owner',
  });
  assert.equal(isValidPin('0000'), true);
  assert.equal(isValidPin(1234), false);
});
