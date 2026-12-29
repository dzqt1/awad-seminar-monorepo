import test from 'node:test';
import assert from 'node:assert/strict';
import { compute1 } from '@repo/utils';
import { compute1 as uiCompute1 } from '../../packages/ui/dist/index.js';

test('admin checks @repo/utils (explicit dep)', () => {
  const out = compute1({ id: 1, name: 'ok', tags: ['a'], meta: {} });
  assert.equal(out, '1-ok-a');
});

test('admin checks @repo/ui (implicit relative import)', () => {
  const out = uiCompute1({ id: 2, name: 'ui', tags: ['b'], meta: {} });
  assert.equal(out, '2-ui-b');
});