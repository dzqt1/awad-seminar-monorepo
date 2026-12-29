import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { performance } from 'node:perf_hooks';

const RUNS = 5;
const RESULTS_DIR = path.resolve('results');
const targetArg = process.argv[2] || 'packages/ui/src/index.ts';
const TARGET_FILE = path.resolve(targetArg);

const WORKSPACE_DIRS = [
  'packages/core',
  'packages/utils',
  'packages/ui',
  'apps/web',
  'apps/admin',
];

fs.mkdirSync(RESULTS_DIR, { recursive: true });

function cleanDist() {
  for (const dir of WORKSPACE_DIRS) {
    fs.rmSync(path.join(dir, 'dist'), { recursive: true, force: true });
  }
}

function runCommand(command, args, { allowFail = false } = {}) {
  const start = performance.now();
  const result = spawnSync(command, args, {
    encoding: 'utf-8',
    shell: true,
  });
  const durationSec = Number(((performance.now() - start) / 1000).toFixed(3));

  if (!allowFail && result.status !== 0) {
    console.error(`Command failed: ${command} ${args.join(' ')}`);
    console.error(result.stdout);
    console.error(result.stderr);
    process.exit(1);
  }

  return {
    exitCode: result.status,
    durationSec,
    stdout: result.stdout || '',
    stderr: result.stderr || '',
  };
}

function extractCacheSummary(stdout) {
  const match = stdout.match(/Cached:\s+(.+)/);
  return match ? match[1].trim() : 'N/A';
}

function calcStats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 !== 0
      ? sorted[mid]
      : Number(((sorted[mid - 1] + sorted[mid]) / 2).toFixed(3));
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const spread = Number((max - min).toFixed(3));
  return { median, min, max, spread, runs: values };
}

// ==========================================
// PART 1: TIMING BENCHMARK (5 RUNS EACH)
// ==========================================
console.log(`=== PART 1: TIMING BENCHMARK (${RUNS} runs each) ===`);
console.log(`Target file edited before each run: ${targetArg}\n`);

const originalTargetContent = fs.readFileSync(TARGET_FILE, 'utf-8');

// 1.1 Baseline (edit 1 file + full build & test, no cache)
const baselineTimes = [];
try {
  for (let i = 1; i <= RUNS; i++) {
    cleanDist();
    fs.writeFileSync(
      TARGET_FILE,
      `${originalTargetContent}\n// benchmark-baseline-run-${i}-${Date.now()}\n`
    );

    const res = runCommand('npx', ['turbo', 'run', 'build', 'test', '--force']);
    baselineTimes.push(res.durationSec);
    console.log(
      `[Baseline] Run ${i}/${RUNS}: ${res.durationSec}s | ${extractCacheSummary(res.stdout)}`
    );

    fs.writeFileSync(
      path.join(RESULTS_DIR, `baseline-run-${i}.log`),
      [
        `Scenario: Baseline (1 file edited in ${targetArg} + turbo run build test --force)`,
        `Run: ${i}`,
        `Duration (s): ${res.durationSec}`,
        `--- STDOUT ---`,
        res.stdout,
        `--- STDERR ---`,
        res.stderr,
      ].join('\n')
    );
  }
} finally {
  fs.writeFileSync(TARGET_FILE, originalTargetContent);
}

// 1.2 Warm-up cache (not counted)
console.log('\n[Warm-up] Populating Turborepo local cache...');
runCommand('npx', ['turbo', 'run', 'build', 'test']);

// 1.3 Change (edit 1 file + run with cache)
const changeTimes = [];
try {
  for (let i = 1; i <= RUNS; i++) {
    fs.writeFileSync(
      TARGET_FILE,
      `${originalTargetContent}\n// benchmark-change-run-${i}-${Date.now()}\n`
    );

    const res = runCommand('npx', ['turbo', 'run', 'build', 'test']);
    changeTimes.push(res.durationSec);
    console.log(
      `[Change]   Run ${i}/${RUNS}: ${res.durationSec}s | ${extractCacheSummary(res.stdout)}`
    );

    fs.writeFileSync(
      path.join(RESULTS_DIR, `change-run-${i}.log`),
      [
        `Scenario: Change (1 file edited in ${targetArg} + turbo run build test with cache)`,
        `Run: ${i}`,
        `Duration (s): ${res.durationSec}`,
        `--- STDOUT ---`,
        res.stdout,
        `--- STDERR ---`,
        res.stderr,
      ].join('\n')
    );
  }
} finally {
  fs.writeFileSync(TARGET_FILE, originalTargetContent);
}

// ==========================================
// PART 2: SEEDED BUGS THAT SLIP THROUGH
// ==========================================
console.log('\n=== PART 2: SEEDED BUG CHECKS (3 Scenarios) ===\n');

const bugScenarios = [
  {
    id: 'bug-1-control-utils',
    description: 'Break compute1 in packages/utils (explicit dep of admin)',
    file: path.resolve('packages/utils/src/mod1.ts'),
    mutate: (content) =>
      content.replace(
        /return `.*?`;/s,
        'return "BROKEN_UTILS";'
      ),
  },
  {
    id: 'bug-2-root-config',
    description: 'Break apiVersion in root config.json (missing globalDependencies)',
    file: path.resolve('config.json'),
    mutate: (content) => content.replace('"v1"', '"broken"'),
  },
  {
    id: 'bug-3-implicit-ui',
    description: 'Break compute1 in packages/ui (implicit relative import in admin)',
    file: path.resolve('packages/ui/src/mod1.ts'),
    mutate: (content) =>
      content.replace(
        /return `.*?`;/s,
        'return "BROKEN_UI";'
      ),
  },
];

// Đảm bảo cache sạch ở trạng thái PASS trước khi cấy bug
runCommand('npx', ['turbo', 'run', 'build', 'test']);

const bugResults = [];

for (const bug of bugScenarios) {
  const original = fs.readFileSync(bug.file, 'utf-8');
  const mutated = bug.mutate(original);

  if (mutated === original) {
    console.error(`[ERROR] Mutation had no effect for ${bug.id}. Check file content.`);
    process.exit(1);
  }

  try {
    fs.writeFileSync(bug.file, mutated);

    // Chạy Change trước (cached + affected filter so với HEAD)
    const changeRes = runCommand(
      'npx',
      ['turbo', 'run', 'build', 'test', '--filter="...[HEAD]"'],
      { allowFail: true }
    );

    // Chạy Baseline (full build + test, no cache)
    const baseRes = runCommand(
      'npx',
      ['turbo', 'run', 'build', 'test', '--force'],
      { allowFail: true }
    );

    const baselineStatus = baseRes.exitCode === 0 ? 'SLIPPED_THROUGH' : 'CAUGHT';
    const changeStatus = changeRes.exitCode === 0 ? 'SLIPPED_THROUGH' : 'CAUGHT';

    console.log(
      `[${bug.id}] Baseline: ${baselineStatus} (exit ${baseRes.exitCode}) | Change: ${changeStatus} (exit ${changeRes.exitCode})`
    );

    bugResults.push({
      id: bug.id,
      description: bug.description,
      baseline: baselineStatus,
      change: changeStatus,
    });

    fs.writeFileSync(
      path.join(RESULTS_DIR, `${bug.id}.log`),
      [
        `Bug ID: ${bug.id}`,
        `Description: ${bug.description}`,
        `\n=== CHANGE (turbo run build test --filter="...[HEAD]") ===`,
        `Exit Code: ${changeRes.exitCode} -> ${changeStatus}`,
        changeRes.stdout,
        changeRes.stderr,
        `\n=== BASELINE (turbo run build test --force) ===`,
        `Exit Code: ${baseRes.exitCode} -> ${baselineStatus}`,
        baseRes.stdout,
        baseRes.stderr,
      ].join('\n')
    );
  } finally {
    // Khôi phục file gốc ngay lập tức
    fs.writeFileSync(bug.file, original);
  }
}

// ==========================================
// PART 3: SUMMARY & OUTPUT
// ==========================================
const baselineStats = calcStats(baselineTimes);
const changeStats = calcStats(changeTimes);
const speedupPct = Number(
  (((baselineStats.median - changeStats.median) / baselineStats.median) * 100).toFixed(1)
);

const baselineSlipped = bugResults.filter((b) => b.baseline === 'SLIPPED_THROUGH').length;
const changeSlipped = bugResults.filter((b) => b.change === 'SLIPPED_THROUGH').length;

const summary = {
  timestamp: new Date().toISOString(),
  nodeVersion: process.version,
  platform: process.platform,
  targetFile: targetArg,
  runsPerScenario: RUNS,
  unit: 'seconds',
  timing: {
    baseline: baselineStats,
    change: changeStats,
    improvementPercent: speedupPct,
  },
  seededBugs: {
    total: bugResults.length,
    baselineSlipped,
    changeSlipped,
    details: bugResults,
  },
};

fs.writeFileSync(
  path.join(RESULTS_DIR, 'summary.json'),
  JSON.stringify(summary, null, 2)
);

console.log('\n=== TIMING SUMMARY (seconds) ===');
console.table({
  Baseline: {
    Median: baselineStats.median,
    Min: baselineStats.min,
    Max: baselineStats.max,
    Spread: baselineStats.spread,
  },
  Change: {
    Median: changeStats.median,
    Min: changeStats.min,
    Max: changeStats.max,
    Spread: changeStats.spread,
  },
});
console.log(`Median improvement: ${speedupPct}%\n`);

console.log('=== SEEDED BUGS SUMMARY ===');
console.table(
  bugResults.map((b) => ({
    Bug: b.id,
    Baseline: b.baseline,
    Change: b.change,
  }))
);
console.log(
  `Slipped through -> Baseline: ${baselineSlipped}/${bugResults.length} | Change: ${changeSlipped}/${bugResults.length}`
);
console.log(`\nAll raw logs and summary.json saved to: ${RESULTS_DIR}`);