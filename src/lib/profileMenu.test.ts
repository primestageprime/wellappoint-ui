import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HOUSE_ITEM, SETTINGS_ITEM, profileItems, showsMenu } from './profileMenu.ts';

test('a provider with the app look gets Settings only', () => {
  assert.deepEqual(profileItems('sokka', false).map((i) => i.id), [SETTINGS_ITEM]);
});

test('a picked theme adds the way back to the app colors', () => {
  assert.deepEqual(profileItems('sokka', true).map((i) => i.id), [SETTINGS_ITEM, HOUSE_ITEM]);
});

test('a client with no provider page has no Settings', () => {
  assert.deepEqual(profileItems(null, false), []);
});

test('the menu stays off signed-out pages and the printed QR page', () => {
  assert.equal(showsMenu(false, '/app/admin/sokka'), false);
  assert.equal(showsMenu(true, '/app/admin/sokka/print-qr'), false);
  assert.equal(showsMenu(true, '/app/admin/sokka'), true);
});
