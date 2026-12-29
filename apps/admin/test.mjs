import test from 'node:test';
import assert from 'node:assert/strict';
import { compute1 } from '@repo/utils';

test('admin checks @repo/utils', () => {
  const out = compute1({ id: 1, name: 'ok', tags: ['a'], meta: {} });
  assert.equal(out, '1-ok-a');
});