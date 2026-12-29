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

// Xóa thư mục dist của các workspace để đảm bảo sạch trước khi đo
function cleanDist() {
  for (const dir of WORKSPACE_DIRS) {
    fs.rmSync(path.join(dir, 'dist'), { recursive: true, force: true });
  }
}

// Chạy lệnh shell và đo thời gian (giây)
function runCommand(command, args) {
  const start = performance.now();
  const result = spawnSync(command, args, {
    encoding: 'utf-8',
    shell: true, // Tương thích Windows (npx.cmd) & macOS/Linux
  });
  const durationSec = (performance.now() - start) / 1000;

  if (result.status !== 0) {
    console.error(`Command failed: ${command} ${args.join(' ')}`);
    console.error(result.stderr);
    process.exit(1);
  }

  return {
    durationSec: Number(durationSec.toFixed(3)),
    stdout: result.stdout || '',
    stderr: result.stderr || '',
  };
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

console.log(`=== Starting Benchmark (${RUNS} runs each) ===\n`);

// 1. ĐO BASELINE (turbo run build --force)
const baselineTimes = [];
for (let i = 1; i <= RUNS; i++) {
  cleanDist();
  console.log(`[Baseline] Run ${i}/${RUNS}...`);
  const res = runCommand('npx', ['turbo', 'run', 'build', '--force']);
  baselineTimes.push(res.durationSec);

  const logContent = [
    `Scenario: Baseline (turbo run build --force)`,
    `Run: ${i}`,
    `Duration (s): ${res.durationSec}`,
    `--- STDOUT ---`,
    res.stdout,
    `--- STDERR ---`,
    res.stderr,
  ].join('\n');

  fs.writeFileSync(path.join(RESULTS_DIR, `baseline-run-${i}.log`), logContent);
}

// 2. WARM-UP CACHE (không tính vào kết quả)
console.log('\n[Warm-up] Populating Turborepo local cache...');
runCommand('npx', ['turbo', 'run', 'build']);

// 3. ĐO CHANGE (sửa 1 file ở apps/web, chạy turbo run build có cache)
const originalContent = fs.readFileSync(TARGET_FILE, 'utf-8');
const changeTimes = [];

try {
  for (let i = 1; i <= RUNS; i++) {
    // Giả lập thay đổi nội dung file ở packages/utils
    fs.writeFileSync(
      TARGET_FILE,
      `${originalContent}\n// benchmark-change-run-${i}-${Date.now()}\n`
    );

    console.log(`[Change] Run ${i}/${RUNS}...`);
    const res = runCommand('npx', ['turbo', 'run', 'build']);
    changeTimes.push(res.durationSec);

    const logContent = [
      `Scenario: Change (1 file edited in packages/utils + turbo run build with cache)`,
      `Run: ${i}`,
      `Duration (s): ${res.durationSec}`,
      `--- STDOUT ---`,
      res.stdout,
      `--- STDERR ---`,
      res.stderr,
    ].join('\n');

    fs.writeFileSync(path.join(RESULTS_DIR, `change-run-${i}.log`), logContent);
  }
} finally {
  // Luôn khôi phục file gốc để repo không bị bẩn (dirty git)
  fs.writeFileSync(TARGET_FILE, originalContent);
}

// 4. TỔNG HỢP KẾT QUẢ
const baselineStats = calcStats(baselineTimes);
const changeStats = calcStats(changeTimes);
const speedupPct = Number(
  (((baselineStats.median - changeStats.median) / baselineStats.median) * 100).toFixed(1)
);

const summary = {
  timestamp: new Date().toISOString(),
  nodeVersion: process.version,
  platform: process.platform,
  runsPerScenario: RUNS,
  unit: 'seconds',
  baseline: baselineStats,
  change: changeStats,
  improvementPercent: speedupPct,
};

fs.writeFileSync(
  path.join(RESULTS_DIR, 'summary.json'),
  JSON.stringify(summary, null, 2)
);

console.log('\n=== BENCHMARK SUMMARY (seconds) ===');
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
console.log(`Median improvement: ${speedupPct}%`);
console.log(`Raw logs and summary saved to: ${RESULTS_DIR}`);