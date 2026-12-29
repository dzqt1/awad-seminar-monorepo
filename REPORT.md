**Github repository:** https://github.com/dzqt1/awad-seminar-monorepo/

# Question:

In a 5-workspace TypeScript monorepo, how much does enabling Turborepo's build cache and affected-package filtering (`--filter`) reduce total build and test execution time (**seconds**, median and spread over 5 runs) compared to running full, uncached builds and tests (`--force`), and how many **seeded bugs (out of 4)** slip through under the default configuration?

# Setup & What held fixed:

To isolate the effect of Turborepo's caching and affected filtering, the following variables were held constant across all runs:
* **Hardware & environment:** Same local machine (CPU, RAM, OS) for `npm run measure`, and the same `ubuntu-latest` runner tier for parallel GitHub Actions jobs.
* **Toolchain versions:** Identical Node.js, npm, TypeScript, and Turborepo versions locked via `package.json` and `package-lock.json`.
* **Codebase & workload:** The exact same 5-workspace repository (50 generated TypeScript modules per workspace, identical `tsconfig.json` and `node --test` suites).
* **Simulated changes & seeded bugs:** Identical single-file edits for timing runs and the exact same 4 seeded bug scenarios (control bug in `@repo/utils`, root `config.json`, implicit relative import from `@repo/ui`, and `FEATURE_FLAG` environment variable).
* **Measurement protocol:** 5 repeated runs per scenario, reporting the median and spread (min–max) from raw logs saved under `results/`.

# Baseline vs. Change

Both configurations use the same task runner (`turbo`) to execute `build` and `test` across the 5-workspace TypeScript monorepo (`@repo/core` → `@repo/utils` & `@repo/ui` → `@repo/web`, and `@repo/core` → `@repo/utils` → `@repo/admin`). They differ in **one thing only**: whether Turborepo's incremental execution (build cache and affected-package filtering) is enabled.

| Dimension | Baseline (Full, Uncached) | Change (Cached & Affected) |
| :--- | :--- | :--- |
| **Local command** (`npm run measure`) | `npx turbo run build test --force` | `npx turbo run build test` (after cache warm-up) |
| **CI command** (GitHub Actions PR) | `npx turbo run build test --force` | `npx turbo run build test --filter="...[origin/main]"` (with `.turbo/cache` restored) |
| **Execution scope** | Rebuilds and retests all 5 workspaces on every run | Reuses cached outputs for unchanged workspaces and runs only affected workspaces |
| **Primary metrics** | Total execution time (seconds, median & spread over 5 runs); seeded bugs slipped through (out of 4) | Total execution time (seconds, median & spread over 5 runs); seeded bugs slipped through (out of 4) |

# Result:

The following results are measured by changing `packages/ui/scr/index.ts`

**`npm run measure` result (seconds):**
| (index) | Median | Min | Max | Spread |
| --- | --- | --- | --- | --- |
| Baseline | 5.713 | 5.33 | 5.74 | 0.41 |
| Change | 3.837 | 3.773 | 4.014 | 0.241 |

**CI run result (seconds):**
| (index) | Median | Min | Max | Spread |
| --- | --- | --- | --- | --- |
| Baseline | 16 | 14 | 19 | 5 |
| Change | 14 | 12 | 17 | 5 |

<!-- Comment to trigger CI -->