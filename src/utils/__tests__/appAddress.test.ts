import { test } from 'node:test';
import assert from 'node:assert';
import { toAppAddress } from '../appAddress.ts';

test('addresses already handed out move under /app', () => {
  assert.equal(toAppAddress('/sara'), '/app/sara');
  assert.equal(toAppAddress('/sara/book'), '/app/sara/book');
  assert.equal(toAppAddress('/manage/abc.def'), '/app/manage/abc.def');
  assert.equal(toAppAddress('/admin/oauth-callback'), '/app/admin/oauth-callback');
  assert.equal(toAppAddress('/'), '/app');
});

test('app addresses stay where they are', () => {
  for (const path of ['/app', '/app/', '/app/sara']) {
    assert.equal(toAppAddress(path), path);
  }
});

test('a username that merely starts with "app" is still a username', () => {
  assert.equal(toAppAddress('/apple'), '/app/apple');
});
