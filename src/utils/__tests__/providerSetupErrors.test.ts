import { test } from 'node:test';
import assert from 'node:assert';
import { describeProviderSetupFailure } from '../providerSetupErrors.ts';

test('a 403 names the signed-in account and says the details are fine', () => {
  const message = describeProviderSetupFailure(403, { error: 'forbidden' }, 'sara@example.com');
  assert.match(message, /^sara@example\.com isn't allowed to create provider accounts yet\./);
  assert.match(message, /Ask a WellAppoint admin/);
  assert.match(message, /Nothing you entered is wrong\./);
  assert.doesNotMatch(message, /forbidden/);
});

test('a 403 without a known email still explains the refusal', () => {
  const message = describeProviderSetupFailure(403, { error: 'forbidden' }, undefined);
  assert.match(message, /^Your account isn't allowed to create provider accounts yet\./);
});

test('a 401 asks the person to sign in again, not the raw token reason', () => {
  const message = describeProviderSetupFailure(401, { error: 'missing bearer token' }, 'sara@example.com');
  assert.equal(message, 'Your WellAppoint sign-in has expired. Sign in again, then press Complete Setup.');
});

test('other failures keep the backend message, details first', () => {
  const body = { error: 'Validation failed', details: [{ field: 'username', message: 'Username is taken' }] };
  assert.equal(describeProviderSetupFailure(400, body, 'sara@example.com'), 'Username is taken');
  assert.equal(describeProviderSetupFailure(500, {}, 'sara@example.com'), 'Request failed (HTTP 500)');
});
