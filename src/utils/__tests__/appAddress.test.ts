import { test } from 'node:test';
import assert from 'node:assert';
import { showsMarketing, toAppAddress } from '../appAddress.ts';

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

test('the front page is marketing for signed-out visitors', () => {
  assert.equal(showsMarketing('/', '', []), true);
  assert.equal(showsMarketing('/', '?utm_source=card', ['theme']), true);
});

test('someone signed in goes to the app', () => {
  assert.equal(showsMarketing('/', '', ['@@auth0spajs@@::client::default::openid']), false);
});

test('a return from the sign-in screen goes to the app', () => {
  assert.equal(showsMarketing('/', '?code=abc&state=xyz', []), false);
  assert.equal(showsMarketing('/', '?error=access_denied&state=xyz', []), false);
});

test('only the front page is marketing', () => {
  for (const path of ['/sara', '/app', '/app/sara', '/manage/abc', '/terms']) {
    assert.equal(showsMarketing(path, '', []), false);
  }
});
