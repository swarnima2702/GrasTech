import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createAuthToken,
  verifyAuthToken,
  sanitizeUser,
  validateEmail,
  validatePassword,
  normalizeEmail,
} from '../services/authService.js';

test('validateEmail accepts good emails and rejects bad ones', () => {
  assert.equal(validateEmail('riya@college.edu.in'), true);
  assert.equal(validateEmail('riya@college'), false);
  assert.equal(validateEmail('not-an-email'), false);
});

test('validatePassword enforces the password rules', () => {
  assert.equal(validatePassword('Bloom@123'), true);
  assert.equal(validatePassword('bloom@123'), false); // no uppercase
  assert.equal(validatePassword('Bloom1234'), false); // no special character
  assert.equal(validatePassword('Bl@1'), false); // too short
});

test('normalizeEmail trims and lowercases', () => {
  assert.equal(normalizeEmail('  Riya@Mail.COM '), 'riya@mail.com');
});

test('sanitizeUser removes the password', () => {
  const user = sanitizeUser({ _id: 'abc', name: 'Riya', password: 'secret', __v: 0 });
  assert.equal(user.password, undefined);
  assert.equal(user.__v, undefined);
  assert.equal(user.id, 'abc');
  assert.equal(user.name, 'Riya');
});

test('createAuthToken creates a token that can be verified', () => {
  const token = createAuthToken({ _id: '123', email: 'riya@mail.com', role: 'student' });
  const decoded = verifyAuthToken(token);
  assert.equal(decoded.id, '123');
  assert.equal(decoded.role, 'student');
});
