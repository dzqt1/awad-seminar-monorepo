## 2026-12-29 — Build Turborepo Monorepo Benchmark & Measurement Scripts

**Tool:** Gemini

**Asked for:** Scaffold a 5-workspace TypeScript monorepo, a seed script (`scripts/seed.mjs`), an automated measurement script (`scripts/measure.mjs`) for 5-run Baseline vs. Change benchmarks, a cleanup script (`scripts/clean.mjs`).

**Kept:**
- The base monorepo structure and `turbo.json` using the Turborepo v2 `tasks` schema.
- `scripts/seed.mjs` to generate 50 TypeScript modules per workspace for a stable compilation workload.
- `scripts/measure.mjs` structure using Node's `performance.now()` and `spawnSync`, saving raw stdout/stderr logs to `results/` and calculating median and spread.
- `scripts/clean.mjs` (`clean` and `clean:all`) for resetting build outputs, `.turbo` cache, and `results/`.

**Changed:**
- **Fixed missing `packageManager` field in root `package.json` (AI error caught during execution):** The AI-generated `package.json` omitted the `packageManager` field. When we ran `npm run measure`, Turborepo v2 failed with `Could not resolve workspace: Missing devEngines.packageManager or legacy packageManager field in package.json`. We checked our local `npm -v` and added `"packageManager": "npm@<version>"` to `package.json` to resolve it.
- Parameterized `TARGET_FILE` via CLI argument (`process.argv[2]`) so we could test editing a any package instead of a hard-coded one.
- Modified the workspace dependency graph in `scripts/seed.mjs` to `@repo/core` → `@repo/utils` & `@repo/ui` → `@repo/web`, and `@repo/core` → `@repo/utils` → `@repo/admin`, so we could observe selective cache invalidation and verify which downstream packages are affected when editing an intermediate node (e.g., `@repo/ui` or `@repo/utils`).

**Rejected:**

## 2026-12-29 — Design and Automate Seeded Bug Scenarios (Local & CI)

**Tool:** Gemini

**Asked for:** Design and test the "seeded bugs that slip through" metric locally and on GitHub Actions CI, and an updated `scripts/measure.mjs` that automates both timing and bug checks.

**Kept:**
- Using Node.js's built-in test runner (`node --test`) in `apps/web/test.mjs` and `apps/admin/test.mjs` to avoid adding external test framework dependencies.
- Three seeded bug scenarios: Bug 1 (control bug in `@repo/utils`), Bug 2 (mutating root `config.json` omitted from `globalDependencies`), and Bug 3 (mutating `@repo/ui` imported via an undeclared relative path in `@repo/admin`).
- Automating the bug checks in `scripts/measure.mjs` by comparing `turbo run build test --filter="...[HEAD]"` against `turbo run build test --force`, restoring mutated files in `finally` blocks, and saving raw logs to `results/bug-*.log`.

**Changed:**

**Rejected:**
- **Scenario 4 (`FEATURE_FLAG` environment variable bug) — AI error caught during execution:** The AI proposed a 4th bug where setting `FEATURE_FLAG=broken` would fail Baseline (`--force`) while slipping through Change via a cache hit. When we ran it, Baseline also passed because Turborepo v2 enables Strict Environment Mode by default and strips undeclared environment variables even under `--force`. Instead of adding `--env-mode=loose` just to force the bug to happen, we rejected Scenario 4 and noted Turborepo v2's default Strict Environment Mode in `REPORT.md`.