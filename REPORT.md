**Github repository:** https://github.com/dzqt1/awad-seminar-monorepo/

# Question:

In a 5-workspace TypeScript monorepo, how much does enabling Turborepo's build cache and affected-package filtering (`--filter`) reduce total build and test execution time (**seconds**, median and spread over 5 runs) compared to running full, uncached builds and tests (`--force`), and how many **seeded bugs (out of 3)** slip through under the default configuration?

# Setup & What held fixed:

To isolate the effect of Turborepo's caching and affected filtering, the following variables were held constant across all runs:
* **Hardware & environment:** Same local machine (CPU, RAM, OS) for `npm run measure`, and the same `ubuntu-latest` runner tier for parallel GitHub Actions jobs.
* **Toolchain versions:** Identical Node.js, npm, TypeScript, and Turborepo versions locked via `package.json` and `package-lock.json`.
* **Codebase & workload:** The exact same 5-workspace repository (50 generated TypeScript modules per workspace, identical `tsconfig.json` and `node --test` suites).
* **Simulated changes & seeded bugs:** Identical single-file edits for timing runs and the exact same 3 seeded bug scenarios (control bug in `@repo/utils`, root `config.json`, implicit relative import from `@repo/ui`, and `FEATURE_FLAG` environment variable).
* **Measurement protocol:** 5 repeated runs per scenario, reporting the median and spread (min–max) from raw logs saved under `results/`.

# Baseline vs. Change

Both configurations use the same task runner (`turbo`) to execute `build` and `test` across the 5-workspace TypeScript monorepo (`@repo/core` → `@repo/utils` & `@repo/ui` → `@repo/web`, and `@repo/core` → `@repo/utils` → `@repo/admin`). They differ in **one thing only**: whether Turborepo's incremental execution (build cache and affected-package filtering) is enabled.

| Dimension | Baseline (Full, Uncached) | Change (Cached & Affected) |
| :--- | :--- | :--- |
| **Local command** (`npm run measure`) | `npx turbo run build test --force` | `npx turbo run build test` (after cache warm-up) |
| **CI command** (GitHub Actions PR) | `npx turbo run build test --force` | `npx turbo run build test --filter="...[origin/main]"` (with `.turbo/cache` restored) |
| **Execution scope** | Rebuilds and retests all 5 workspaces on every run | Reuses cached outputs for unchanged workspaces and runs only affected workspaces |
| **Primary metrics** | Total execution time (seconds, median & spread over 5 runs); seeded bugs slipped through (out of 3) | Total execution time (seconds, median & spread over 5 runs); seeded bugs slipped through (out of 3) |

# Result:

The following results are measured by changing `packages/ui/scr/index.ts`

**`npm run measure` result (seconds):**
| (index) | Median | Min | Max | Spread |
| --- | --- | --- | --- | --- |
| Baseline | 6.276 | 6.149 | 6.578 | 0.429 |
| Change | 4.593 | 4.412 | 4.903 | 0.491 |

**CI run result (seconds):**
| (index) | Median | Min | Max | Spread |
| --- | --- | --- | --- | --- |
| Baseline | 16 | 14 | 19 | 5 |
| Change | 14 | 12 | 17 | 5 |
*Relevant PR:* https://github.com/dzqt1/awad-seminar-monorepo/pull/2

**Seeded bug testing:**
| (index) | Bug count | Caught | Slipped through |
| --- | --- | --- | --- |
| Baseline | 3 | 3 | 0 |
| Change | 3 | 1 | 2 |

# Findings & Recommendation:

### Key Findings

* **Execution time:** When editing a non-root package (`apps/ui`), enabling Turborepo's build cache and affected filtering reduced median execution time from **6.276 s** (spread: **0.429 s**) to **4.593 s** (spread: **0.491 s**), a **26.8%%** reduction, with **3/5** workspaces served from cache (test task cache excluded). Conversely, editing the root package (`packages/core`) invalidated the entire dependency graph (**0/5** cached), yielding **6.474 s**—slightly slower than the baseline due to hashing and cache-write overhead (the results of this run are in `test/core-change-measure` branch).
* **Seeded bugs that slipped through:** The uncached baseline caught all **3/3** seeded bugs (**0** slipped through). Under Turborepo's default configuration, **2/3** bugs slipped through (CI reported green):
  * **Bug 1 (Control — `@repo/utils`):** Caught, because `@repo/admin` explicitly declares `@repo/utils` in `package.json`.<br>
  *Relevant PR:* https://github.com/dzqt1/awad-seminar-monorepo/pull/5
  * **Bug 2 (Root `config.json`):** Slipped through, because `config.json` sits outside all workspaces and was omitted from `globalDependencies` in `turbo.json`.<br>
  *Relevant PR:* https://github.com/dzqt1/awad-seminar-monorepo/pull/6
  * **Bug 3 (Implicit relative import from `@repo/ui`):** Slipped through, because `@repo/admin` imported `../../packages/ui/dist/index.js` without declaring `@repo/ui` in `package.json`, hiding the edge from `--filter`.<br>
  *Relevant PR:* https://github.com/dzqt1/awad-seminar-monorepo/pull/9

### Costs & Trade-offs

* **Configuration & maintenance complexity:** Teams must strictly maintain `turbo.json` (`outputs`, `inputs`, `globalDependencies`, `env`) and enforce workspace boundaries (e.g., via ESLint `no-restricted-imports`) to prevent false-positive CI passes.
* **Disk & overhead:** Local caching consumes disk space in `.turbo/cache` and adds minor hashing/archiving latency on cache misses.
* **Money & network latency (Remote Cache):** Sharing caches across CI runners requires either a paid remote caching service (e.g., Vercel Remote Cache) or self-hosting storage, introducing network upload/download latency.

### Recommendation

Adopt Turborepo for JS/TS monorepos **only if paired with strict configuration guardrails**: declare all shared root files in `globalDependencies`, keep Strict Environment Mode enabled, and ban cross-workspace relative imports in linting. With these fixes applied, seeded bug slippage drops back to **0/3** while preserving the build-time speedup.

**When NOT to use Turborepo:**
* **Small repositories (1–2 packages) or fast builds (< 2–3 seconds):** Turborepo's startup, hashing, and cache-restoration overhead outweighs any time saved.
* **High-churn core architectures:** If most pull requests modify a shared root package (like `@repo/core`), cache hit rates stay near 0%, providing no net benefit.
* **Non-JS/TS polyglot monorepos:** Projects relying heavily on native/compiled ecosystems (C++, Rust, Java) without `package.json` dependency graphs are better served by tools like Bazel or Buck2.

### Limits of This Measurement

* **Synthetic workload:** Our 5-workspace TypeScript monorepo (50 generated modules per workspace) is smaller and more uniform than production enterprise monorepos with hundreds of packages, bundlers, and integration tests.
* **Local vs. Remote Cache:** Local runs (`npm run measure`) exclude network latency from uploading/downloading cache artifacts; real CI speedups depend on artifact size and runner network bandwidth.
* **CI runner variance:** GitHub Actions `ubuntu-latest` runners share underlying cloud hardware, which introduces higher run-to-run timing spread than dedicated self-hosted runners.