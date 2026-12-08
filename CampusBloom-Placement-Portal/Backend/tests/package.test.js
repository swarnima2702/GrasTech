import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePackageLpa } from '../utils/package.js';

test('parsePackageLpa reads whole and decimal packages', () => {
  assert.equal(parsePackageLpa('25 LPA'), 25);
  assert.equal(parsePackageLpa('6.5 LPA'), 6.5);
});

test('parsePackageLpa ignores extra text', () => {
  assert.equal(parsePackageLpa('8 LPA (PPO)'), 8);
  assert.equal(parsePackageLpa('CTC: 12 LPA'), 12);
});

test('parsePackageLpa returns 0 when there is no number', () => {
  assert.equal(parsePackageLpa('Negotiable'), 0);
  assert.equal(parsePackageLpa(undefined), 0);
});
