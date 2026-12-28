import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adminNotice, referrerFrom } from '../accountView.ts';

test('no notice without a status, or in good standing', () => {
  assert.equal(adminNotice(null), null);
  assert.equal(adminNotice({ locked: false }), null);
  for (const state of ['Trial', 'Comped month', 'Current']) {
    assert.equal(adminNotice({ locked: false, status: { state, balanceCents: 0 } }), null);
  }
});

test('Behind and Locked say what is owed', () => {
  const behind = adminNotice({ locked: false, status: { state: 'Behind', balanceCents: 4000 } });
  assert.equal(behind?.kind, 'behind');
  assert.match(behind!.detail, /\$40\.00/);
  const locked = adminNotice({ locked: true, status: { state: 'Locked', balanceCents: 8000 } });
  assert.equal(locked?.kind, 'locked');
});

test('referrer comes from ?ref= and must look like a username', () => {
  assert.equal(referrerFrom('?ref=maxi'), 'maxi');
  assert.equal(referrerFrom('?ref=%3Cscript%3E'), null);
  assert.equal(referrerFrom(''), null);
});
