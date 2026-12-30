# Turborepo Build Cache Demo

## Prerequisites

- Node.js >= 20.x[^5]
- npm >= 10.x[^6]

## Steps to Reproduce

1. Clone this repository:
    ```bash
    git clone https://github.com/dzqt1/awad-seminar.git
    cd turborepo-benchmark
    ```

2. Install dependencies
    ```bash
    npm install
    ```

3. Run seed (if necessary)
    ```bash
    npm run seed
    ```
    **Seeded dependency graph:**
    - `@repo/core` → `@repo/utils` & `@repo/ui` → `@repo/web`
    - `@repo/core` → `@repo/utils` → `@repo/admin`

4. Clean old result (if necessary)
    ```bash
    npm run clean --all
    ```

5. Run measure
    ```bash
    npm run measure
    ```
    **Default measure run:** change the package `ui`<br>
    To test the changes on a different file, add the path to the target file as a parameter.<br>
    Example:
    ```bash
    npm run measure -- apps/web/src/index.ts
    ```
