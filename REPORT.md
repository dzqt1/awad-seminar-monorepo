**Github repository:** https://github.com/dzqt1/awad-seminar-monorepo/

# Question:

In a 5-workspace TypeScript monorepo, how much does enabling Turborepo's build cache and affected-package filtering (`--filter`)[^3] reduce total build and test execution time (**seconds**, median and spread over 5 runs) compared to running full, uncached builds and tests (`--force`)[^2], and how many **seeded bugs (out of 3)** slip through under the default configuration?

# Tool Research: Turborepo

**Research checked:** December 30, 2026<br>
**Primary sources:** Official Turborepo documentation, GitHub repository and npm package information.

**1. Overview**

**Turborepo** is a high-performance build system designed to manage and optimize tasks in code repositories, particularly monorepos.[^1]

It helps development teams coordinate tasks across multiple applications and packages, manage dependencies between tasks, and avoid unnecessary repeated work through caching.

- Project: Turborepo
- Maintainer: Vercel
- Package name: turbo
- License: MIT
- GitHub repository: [vercel/turborepo](https://github.com/vercel/turborepo)
- Official website: [turborepo.dev](https://turborepo.dev)

**2. Version and project status**

We identified **2.11.18** as the newest package version (we use 2.11.17 in the demo)[^1].

Package turbo Version identified 2.11.18 License MIT Maintainer Vercel Repository [vercel/turborepo](https://github.com/vercel/turborepo) Research check date December 30, 2026

**3. Main features**
- Task orchestration Coordinates tasks and their dependencies across packages.
- Local caching Reuses previous task results instead of executing identical work again.[^2]
- Remote caching Shares cached results between developers and CI environments.[^2]
- Parallel execution Runs independent tasks concurrently.
- Task filtering Executes tasks for selected packages or affected parts of a repository.
- Dependency graph Understands relationships between packages and tasks.<br>
Configuration Uses `turbo.json` to define task behavior, dependencies, inputs and outputs.[^10]

*3.1 Task orchestration*

Turborepo coordinates tasks across packages in a monorepo. Task dependencies can be declared so that prerequisite tasks run before dependent tasks.

*3.2 Local caching*

Turborepo can cache task results locally. When a task's inputs have not changed, it can reuse the cached result rather than execute the task again.[^2]

*3.3 Remote caching*

Remote caching allows cached task outputs to be shared across machines, such as between developers and continuous integration (CI) environments.[^2]

*3.4 Parallel execution*

Tasks that do not depend on one another can run concurrently, helping reduce the time required to complete a task pipeline.

*3.5 Task filtering*

Turborepo provides filtering options so a developer can run tasks for selected packages instead of running every task in the repository.[^3]

*3.6 Dependency graph*

Turborepo uses the relationships between packages and task definitions to determine the appropriate execution order.[^9]

*3.7 Configuration*

The `turbo.json` file defines task behavior, including dependencies, outputs, caching and persistent tasks.[^10]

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
| **Local command** (`npm run measure`) | `npx turbo run build test --force`[^2] | `npx turbo run build test` (after cache warm-up) |
| **CI command** (GitHub Actions PR) | `npx turbo run build test --force`[^2] | `npx turbo run build test --filter="...[origin/main]"`[^3] (with `.turbo/cache` restored) |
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

Adopt Turborepo for JS/TS monorepos **only if paired with strict configuration guardrails**: declare all shared root files in `globalDependencies`, keep Strict Environment Mode enabled[^4], and ban cross-workspace relative imports in linting. With these fixes applied, seeded bug slippage drops back to **0/3** while preserving the build-time speedup.

**When NOT to use Turborepo:**
* **Small repositories (1–2 packages) or fast builds (< 2–3 seconds):** Turborepo's startup, hashing, and cache-restoration overhead outweighs any time saved.
* **High-churn core architectures:** If most pull requests modify a shared root package (like `@repo/core`), cache hit rates stay near 0%, providing no net benefit.
* **Non-JS/TS polyglot monorepos:** Projects relying heavily on native/compiled ecosystems (C++, Rust, Java) without `package.json` dependency graphs are better served by tools like Bazel or Buck2.

### Limits of This Measurement

* **Synthetic workload:** Our 5-workspace TypeScript monorepo (50 generated modules per workspace) is smaller and more uniform than production enterprise monorepos with hundreds of packages, bundlers, and integration tests.
* **Local vs. Remote Cache:** Local runs (`npm run measure`) exclude network latency from uploading/downloading cache artifacts; real CI speedups depend on artifact size and runner network bandwidth.
* **CI runner variance:** GitHub Actions `ubuntu-latest` runners share underlying cloud hardware, which introduces higher run-to-run timing spread than dedicated self-hosted runners.

# Sources

All tool versions, CLI flags, and configuration APIs referenced in this report were verified directly from official documentation and release notes:

[^1] **Turborepo v2.x** — `tasks` schema in `turbo.json`, `dependsOn` (`^build`), `outputs`, `globalDependencies`, and `packageManager` requirement:
  * Turborepo Introduction: https://turborepo.dev/docs (Accessed: 2026-12-27)
  * Turborepo Releases: https://github.com/vercel/turborepo/releases (Accessed: 2026-12-30)
  * Turborepo Release (v2.11.17) https://github.com/vercel/turborepo/releases?page=2#release-v2.11.17 (Accessed: 2026-12-29)

[^2] **Turborepo Caching & `--force` flag:**
   * Caching Docs: https://turborepo.dev/docs/crafting-your-repository/caching (Accessed: 2026-12-29)
   * Remote Caching Docs: https://turborepo.dev/docs/core-concepts/remote-caching (Accessed: 2026-12-30)
   * `turbo run` CLI Reference (`--force`): https://turborepo.dev/docs/reference/run (Accessed: 2026-12-29)

[^3] **Turborepo Filtering (`--filter="...[ref]"`):**
   * Filtering Packages Docs: https://turborepo.dev/docs/crafting-your-repository/running-tasks#using-filters (Accessed: 2026-12-29)

[^4] **Turborepo Strict Environment Mode (`--env-mode=strict` / `loose`, `env`):**
   * Using Environment Variables: https://turborepo.dev/docs/crafting-your-repository/using-environment-variables#environment-modes (Accessed: 2026-12-30)

[^5] **Node.js (v24.11.0) & built-in Test Runner (`node:test`):**
   * Node.js Test Runner Docs: https://nodejs.org/docs/latest-v24.x/api/test.html (Accessed: 2026-12-28)

[^6] **npm Workspaces (npm v11.6.1):**
   * npm Workspaces Docs: https://docs.npmjs.com/cli/v11/using-npm/workspaces (Accessed: 2026-12-28)

[^7] **TypeScript (v5.7.3):**
   * TypeScript Releases: https://github.com/microsoft/TypeScript/releases/tag/v5.7.3 (Accessed: 2026-12-28)

[^8] **GitHub Actions (`actions/checkout@v4` with `fetch-depth: 0`, `actions/cache@v4`):**
   * `actions/checkout`: https://github.com/actions/checkout (Accessed: 2026-12-29)
   * `actions/cache`: https://github.com/actions/cache (Accessed: 2026-12-29)
  
[^9] **Turborepo Packages & Tasks Graph:**
   * https://turborepo.dev/docs/core-concepts/package-and-task-graph (Accessed: 2026-12-30)

[^10] **Turborepo Configuration:**
   * https://turborepo.dev/docs/reference/configuration (Accessed: 2026-12-29)