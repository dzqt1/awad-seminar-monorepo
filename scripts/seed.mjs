import fs from 'node:fs';
import path from 'node:path';

const workspaces = [
  { dir: 'packages/core', name: '@repo/core', deps: [] },
  { dir: 'packages/utils', name: '@repo/utils', deps: ['@repo/core'] },
  { dir: 'packages/ui', name: '@repo/ui', deps: ['@repo/core'] },
  { dir: 'apps/web', name: '@repo/web', deps: ['@repo/ui', '@repo/utils'] },
  { dir: 'apps/admin', name: '@repo/admin', deps: ['@repo/utils', '@repo/core'] },
];

const FILES_PER_PKG = 50;
for (const ws of workspaces) {
  const srcDir = path.join(ws.dir, 'src');
  fs.mkdirSync(srcDir, { recursive: true });

  // 1. Tạo package.json cho workspace
  const dependencies = {};
  for (const dep of ws.deps) dependencies[dep] = '*';

  fs.writeFileSync(
    path.join(ws.dir, 'package.json'),
    JSON.stringify(
      {
        name: ws.name,
        version: '1.0.0',
        main: './dist/index.js',
        types: './dist/index.d.ts',
        scripts: { build: 'tsc' },
        dependencies,
      },
      null,
      2
    )
  );

  // 2. Tạo tsconfig.json
  fs.writeFileSync(
    path.join(ws.dir, 'tsconfig.json'),
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2020',
          module: 'CommonJS',
          declaration: true,
          outDir: './dist',
          rootDir: './src',
          strict: true,
          skipLibCheck: true,
        },
        include: ['src/**/*'],
      },
      null,
      2
    )
  );

  // 3. Sinh các file TypeScript giả lập
  const exportsList = [];
  for (let i = 1; i <= FILES_PER_PKG; i++) {
    const fileContent = `
export interface Item${i} {
  id: number;
  name: string;
  tags: string[];
  meta: Record<string, string | number>;
}
export function compute${i}(input: Item${i}): string {
  return \`\${input.id}-\${input.name}-\${input.tags.join(',')}\`;
}
`;
    fs.writeFileSync(path.join(srcDir, `mod${i}.ts`), fileContent.trim());
    exportsList.push(`export * from './mod${i}';`);
  }

  fs.writeFileSync(
    path.join(srcDir, 'index.ts'),
    `// Entry point for ${ws.name}\n${exportsList.join('\n')}\n`
  );
}

console.log('Seeded 5 workspaces successfully!');