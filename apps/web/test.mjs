import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

test('web checks FEATURE_FLAG env', () => {
  const flag = process.env.FEATURE_FLAG || 'ok';
  assert.equal(flag, 'ok', 'FEATURE_FLAG must be ok');
});

test('web checks root config.json', () => {
  const configPath = path.resolve('../../config.json');
  const config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
  assert.equal(config.apiVersion, 'v1', 'apiVersion must be v1');
});