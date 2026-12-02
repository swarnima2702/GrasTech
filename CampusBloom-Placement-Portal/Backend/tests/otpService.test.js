import test from 'node:test';
import assert from 'node:assert/strict';
import { generateOtp, hashOtp, compareOtp, isOtpExpired } from '../services/otpService.js';

test('generateOtp creates a six digit code', () => {
  for (let i = 0; i < 20; i++) {
    assert.match(generateOtp(), /^\d{6}$/);
  }
});

test('hashOtp hides the OTP and compareOtp matches it', async () => {
  const hashed = await hashOtp('482913');
  assert.notEqual(hashed, '482913');
  assert.equal(await compareOtp('482913', hashed), true);
  assert.equal(await compareOtp('111111', hashed), false);
});

test('isOtpExpired works for past and future times', () => {
  assert.equal(isOtpExpired(new Date(Date.now() - 1000)), true);
  assert.equal(isOtpExpired(new Date(Date.now() + 60_000)), false);
});
