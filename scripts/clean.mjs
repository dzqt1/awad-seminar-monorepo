import fs from 'node:fs';
import path from 'node:path';

const isDeepClean = process.argv.includes('--all');

const workspaceDirs = [
  'packages/core',
  'packages/utils',
  'packages/ui',
  'apps/web',
  'apps/admin',
];

const targets = [
  '.turbo',
  'results',
  ...workspaceDirs.flatMap((dir) => [
    path.join(dir, 'dist'),
    path.join(dir, '.turbo'),
  ]),
];

if (isDeepClean) {
  targets.push(
    'node_modules',
    'package-lock.json',
    ...workspaceDirs.map((dir) => path.join(dir, 'node_modules'))
  );
}

console.log(isDeepClean ? '=== Deep Cleaning Repo ===' : '=== Cleaning Build, Cache & Results ===');

for (const target of targets) {
  const fullPath = path.resolve(target);
  if (fs.existsSync(fullPath)) {
    fs.rmSync(fullPath, { recursive: true, force: true });
    console.log(`Removed: ${target}`);
  }
}

console.log('Done! Ready for a fresh run.');