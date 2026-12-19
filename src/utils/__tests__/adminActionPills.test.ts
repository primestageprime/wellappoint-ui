import { test } from 'node:test';
import assert from 'node:assert';
import { adminActionPills } from '../adminActionPills.ts';

test('admin button row ends with Settings linking to the settings route', () => {
  const pills = adminActionPills('peter.stradinger');
  const last = pills[pills.length - 1];
  assert.equal(last.label, 'Settings');
  assert.equal(last.href, '/admin/peter.stradinger/settings');
  assert.equal(last.primary, undefined);
});
