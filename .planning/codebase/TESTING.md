---
last_mapped_commit: 194b20a68c2fbcf82e72b6ccf013319bc8d1eb54
last_mapped_at: 2026-12-26
---
<!-- refreshed: 2026-12-26 -->
# Testing Patterns

**Analysis Date:** 2026-12-26

## Test Framework

**Runner:**
- Node.js built-in test runner (`node:test`) with ESM `.mjs` test files. The repository requires Node `>=24` (`package.json:31-35`), and the diff work explicitly standardizes on Node 24's built-in runner without adding a test framework (`docs/specs/TASKS.md:8`, `docs/specs/PLAN.md:140-151`).
- No Jest, Vitest, Mocha, Cypress, Playwright Test, Testing Library, or coverage package is declared in the root or workspace manifests (`package.json`, `apps/www/package.json`, `apps/vscode/package.json`, `packages/jsoncrack-react/package.json`).
- Primary automated suite: `packages/jsoncrack-react/test/diff-model.test.mjs` (11 synchronous top-level `test()` cases).
- Supplemental assertion harness: `packages/jsoncrack-react/scripts/check-diff.ts` (841 lines, 13 `check()` groups, written in Node-native erasable TypeScript).

**Assertion Library:**
- Node's built-in `node:assert/strict` in both `packages/jsoncrack-react/test/diff-model.test.mjs:1` and `packages/jsoncrack-react/scripts/check-diff.ts:1`.
- Commonly used assertions are `assert.equal`, `assert.deepEqual`, `assert.ok`, `assert.notEqual`, `assert.match`, and `assert.doesNotMatch`.
- No snapshot library, custom matcher library, `assert.throws`, or `assert.rejects` pattern is currently used.

**Run Commands:**
```bash
# Build first: tests import generated dist/diff.js, not TypeScript source.
pnpm --filter jsoncrack-react build

# Run the primary pure diff-model suite.
node --test packages/jsoncrack-react/test/diff-model.test.mjs

# Run the standalone graph, export, and build-artifact assertion harness.
node packages/jsoncrack-react/scripts/check-diff.ts

# Run static validation used by the workspace.
pnpm --filter jsoncrack-react lint
pnpm turbo run lint
pnpm turbo run build
```

- There is no `test` or `test:*` script in `package.json`, `packages/jsoncrack-react/package.json`, `apps/www/package.json`, or `apps/vscode/package.json`.
- `turbo.json` defines no `test` task.
- `.github/workflows/pull-request.yml:52-56` runs only `pnpm turbo run lint` and `pnpm turbo run build`; it does not run `node --test` or `packages/jsoncrack-react/scripts/check-diff.ts`.
- `packages/jsoncrack-react/dist/` is ignored build output (`packages/jsoncrack-react/.gitignore`); always build before running either diff test harness on a fresh checkout.

## Test File Organization

**Location:**
- Dedicated Node tests live in `packages/jsoncrack-react/test/`.
- Standalone assertion scripts live in `packages/jsoncrack-react/scripts/`.
- No committed tests exist under `apps/www/` or `apps/vscode/`. No co-located `*.test.*` or `*.spec.*` files exist outside `packages/jsoncrack-react/test/`.
- Shared immutable test fixtures live in `docs/specs/fixtures/` and are indexed by `docs/specs/fixtures/INDEX.md`.
- Manual browser acceptance criteria live in `docs/specs/ACCEPTANCE.md`; browser verification scope and commands live in `docs/specs/PLAN.md:162-175` and `docs/specs/TASKS.md:221-250`.
- Playwright MCP screenshots, logs, and page snapshots under `.playwright-mcp/` are local artifacts, ignored by `.playwright-mcp/.gitignore`, and not part of the committed test suite.

**Naming:**
- Node test files use `<feature>.test.mjs` — `packages/jsoncrack-react/test/diff-model.test.mjs`.
- Standalone assertion scripts use `check-<feature>.ts` — `packages/jsoncrack-react/scripts/check-diff.ts`.
- Test names are lowercase, behavior-oriented sentences naming the fixture and expected result, for example `"same, whitespace-only, and key-order-only inputs produce zero differences"` and `"type-null fixture reports typeChanged /id and removed /optional preserving null"`.
- Fixture names use `<scenario>-before.json` / `<scenario>-after.json`, or single-purpose names such as `same.json`, `invalid-comment.json`, and `unsupported.yaml`.

**Structure:**
```text
packages/jsoncrack-react/
├── src/diff/                  # pure diff implementation under test
├── test/
│   └── diff-model.test.mjs    # node:test suite for comparison model
└── scripts/
    └── check-diff.ts          # standalone harness for graph/artifacts/limits
docs/specs/
├── fixtures/                  # immutable JSON/YAML/XML/CSV test data
│   ├── INDEX.md               # fixture purpose and AC mapping
│   └── *-before.json / *-after.json
├── ACCEPTANCE.md              # AC-001 through AC-024 browser/manual checks
├── TASKS.md                   # per-task validation commands
└── PLAN.md                    # test layers and browser verification scope
```

## Test Structure

**Suite Organization:**

The primary suite imports the built package entry and declares flat `test()` callbacks:

```js
// packages/jsoncrack-react/test/diff-model.test.mjs:1-29
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  compareJsonText,
  compareJsonValues,
  findDiffNode,
  getVisibleDiffPaths,
  parseStrictJson,
} from "../dist/diff.js";

const fixturesDir = fileURLToPath(new URL("../../../docs/specs/fixtures/", import.meta.url));

function readFixture(name) {
  return readFileSync(`${fixturesDir}${name}`, "utf8");
}

function diffFixtures(beforeName, afterName) {
  const result = compareJsonText(readFixture(beforeName), readFixture(afterName));
  assert.equal(result.ok, true, `${beforeName} vs ${afterName} should parse and compare`);
  return result;
}

function requireNode(model, path) {
  const node = findDiffNode(model, path);
  assert.ok(node, `expected model node at ${path}`);
  return node;
}
```

`packages/jsoncrack-react/scripts/check-diff.ts` uses a minimal custom harness instead of `node:test`:

```ts
// packages/jsoncrack-react/scripts/check-diff.ts:20-26
let passedChecks = 0;

function check(name, action) {
  action();
  passedChecks += 1;
  console.log(`PASS ${name}`);
}
```

**Patterns:**
- Tests use flat `test("...", () => { ... })` callbacks; there are no `describe`, `suite`, `beforeEach`, or `afterEach` hooks.
- Each test first asserts `assert.deepEqual(model.summary, { ... })` with explicit counts, then verifies selected nodes through `requireNode(model, path)`.
- Fixture matrices use loops inside one test, for example comparing `same.json` against `["same.json", "whitespace-after.json", "key-order-after.json"]` in `packages/jsoncrack-react/test/diff-model.test.mjs:31-54`.
- Unordered path sets are sorted before `assert.deepEqual`, as in the visible-path assertions at `packages/jsoncrack-react/test/diff-model.test.mjs:111-115`.
- Guard helpers use `assert.ok` before dereferencing; assertions on fixture-derived nodes include path-specific failure messages where useful.
- `packages/jsoncrack-react/scripts/check-diff.ts` runs top-level groups sequentially. Any failed `assert` aborts the script; passing groups print `PASS <group>`, and completion prints `All 13 check-diff groups passed.`
- Expected values are written explicitly from `docs/specs/fixtures/INDEX.md` and `docs/specs/ACCEPTANCE.md`; never generate expected results by calling the implementation under test.
- `packages/jsoncrack-react/scripts/check-diff.ts:94-137` also verifies build output: `packages/jsoncrack-react/dist/diff.js`, `packages/jsoncrack-react/dist/index.js`, declaration files, package exports, and absence of React/UI imports from the diff sub-entry.

## Mocking

**Framework:**
- No mocking framework or mocking utility is used.

**Patterns:**
- Committed tests call real exported functions from the built `../dist/diff.js` artifact against real files from `docs/specs/fixtures/`.
- There are no mocks, stubs, spies, fake timers, or module-replacement patterns in `packages/jsoncrack-react/test/diff-model.test.mjs` or `packages/jsoncrack-react/scripts/check-diff.ts`.
- `apps/www/src/features/diff/runtime.ts:13-22` exposes dependency-injection options (`createWorker`, `timers`, `timeoutMs`) for deterministic runtime tests, but no automated test currently exercises them.

**What to Mock:**
- For future runtime and timeout tests, inject a fake `DiffWorkerLike` through `createWorker` and a fake `DiffTimerApi` through `timers` in `runDiffComparison` (`apps/www/src/features/diff/runtime.ts:17-22`). Assert worker termination, stage timeouts, cancellation, and ignoring late messages.
- For reducer tests, build `DiffComparisonAction` objects directly and call `diffComparisonReducer` from `apps/www/src/features/diff/state.ts`; no mocking is needed.
- For hook/UI tests, mock only the browser boundary (`Worker`, `File.text()`, timers) while keeping reducer and diff-model logic real.

**What NOT to Mock:**
- Do not mock `compareJsonText`, `compareJsonValues`, `parseStrictJson`, `mapDiffToGraph`, `getVisibleDiffPaths`, or `isNodeLimitExceeded` in pure logic tests. Exercise the built package against immutable fixtures.
- Do not use real wall-clock sleeps to test the 10,000 ms timeout in `apps/www/src/features/diff/runtime.ts`. Use injected timers so 9,999 ms and 10,000 ms boundaries are deterministic, as required by `docs/specs/ACCEPTANCE.md:12`.
- Do not bypass the build artifact in `check-diff.ts`; its contract checks intentionally import `../dist/diff.js` and inspect generated files.

## Fixtures and Factories

**Test Data:**
- Fixtures are immutable repository files under `docs/specs/fixtures/`, shared by automated tests and manual browser acceptance. `docs/specs/fixtures/INDEX.md` is the source of truth for purpose and AC mapping.
- Fixture groups cover same/whitespace/key-order inputs, nested changes, whole-container add/remove, array index and array-object behavior, type changes and `null`, scalar equality, duplicate keys, invalid JSON, unsupported YAML/XML/CSV, node-limit under/over cases (1999/2001 nodes), visual and edge states, privacy sentinels, and valid baselines.
- `packages/jsoncrack-react/test/diff-model.test.mjs` reads fixtures synchronously through `readFixture`; `packages/jsoncrack-react/scripts/check-diff.ts` uses the same relative fixture directory and helper shape.
- Small scalar and type cases use inline object literals passed directly to `compareJsonValues` (`packages/jsoncrack-react/test/diff-model.test.mjs:419-449`).
- Boundary checks construct arrays inline with `Array.from` where a fixture is not needed (`packages/jsoncrack-react/scripts/check-diff.ts:743-790`).
- There are no factories or fixture builders. Tests never modify fixture files, and `packages/jsoncrack-react/test/diff-model.test.mjs:451-463` explicitly asserts that comparison does not mutate parsed values.
- JSON paths use slash-prefixed JSON Pointer notation: root is `/`, and tests address nodes such as `/user/age`, `/0`, and `/removedObject/items/1`. Segment escaping uses `~0` for `~` and `~1` for `/`.

**Location:**
- Shared fixture directory: `docs/specs/fixtures/`.
- Fixture index: `docs/specs/fixtures/INDEX.md`.
- Fixture path resolution: `fileURLToPath(new URL("../../../docs/specs/fixtures/", import.meta.url))` in `packages/jsoncrack-react/test/diff-model.test.mjs:13` and `packages/jsoncrack-react/scripts/check-diff.ts:18`.

## Coverage

**Requirements:**
- No coverage threshold or report configuration is enforced.
- No `c8`, `nyc`, `istanbul`, or other coverage dependency is declared. `coverage/` is ignored in `.gitignore` and `packages/jsoncrack-react/.gitignore`, but no repository script currently generates coverage output.
- Automated coverage currently targets the pure diff package:
  - `packages/jsoncrack-react/test/diff-model.test.mjs` covers strict parsing, duplicate keys, invalid/unsupported inputs, whitespace/key-order equivalence, nested and whole-container changes, array-by-index behavior, strict types and `null`, scalar equality, derived flags and counts, visible-path filtering, input immutability, and large node-limit models.
  - `packages/jsoncrack-react/scripts/check-diff.ts` covers package exports, the React-free `dist/diff.js` build boundary, graph node/edge mapping, added/removed subtree preservation, visual and edge states, node widths, the 2000-node limit boundary, and filter-cannot-bypass-limit behavior.
- Automated coverage gaps:
  - `apps/www/src/features/diff/runtime.ts` worker lifecycle, timeout stages, cancellation, and late-result handling.
  - `apps/www/src/features/diff/state.ts` reducer transitions and last-valid-result retention.
  - `apps/www/src/features/diff/useDiffComparison.ts`, `apps/www/src/features/diff/diff.worker.ts`, and React UI components in `apps/www/` and `packages/jsoncrack-react/`.
  - `apps/vscode/` extension and webview behavior.
  - Browser E2E flows.

**View Coverage:**
- Not configured. There is no repository coverage command; adding coverage requires an explicit workspace script and CI step.

## Test Types

**Unit Tests:**
- Pure diff-model tests live in `packages/jsoncrack-react/test/diff-model.test.mjs` and run with `node --test`.
- They cover strict parsing and comparison semantics implemented in `packages/jsoncrack-react/src/diff/parser.ts`, `packages/jsoncrack-react/src/diff/compare.ts`, and `packages/jsoncrack-react/src/diff/visible.ts`.
- Unit tests import `../dist/diff.js`, so they validate the built ESM artifact rather than TypeScript source directly.

**Integration Tests:**
- No app-level integration test suite exists.
- `packages/jsoncrack-react/scripts/check-diff.ts` is an in-process integration/contract harness over the built package. It validates the `./diff` sub-entry, package exports, graph mapping, node limits, and artifact isolation from React/UI dependencies.
- It must run after `pnpm --filter jsoncrack-react build` and is not wired into CI.

**E2E Tests:**
- No automated E2E framework or committed E2E suite exists: there is no Playwright config, direct `@playwright/test` dependency in any workspace manifest, Cypress config, or `e2e/` directory.
- Browser acceptance is manual or Playwright MCP-driven, defined by `docs/specs/ACCEPTANCE.md` and `docs/specs/PLAN.md:162-175`. Start the app with `pnpm dev:www`, verify `/diff` and `/editor` at `1280x800` and 360px widths using `docs/specs/fixtures/`, and record evidence as required by `CONTRIBUTING.md:63-91`.
- `docs_prompt/playwright_mcp_test_prompt.md` is only an MCP connectivity prompt, not an application test.
- `.playwright-mcp/` contains ignored local browser-session evidence and is not CI-enforced.

## Common Patterns

**Async Testing:**
- Current committed tests are fully synchronous; neither `packages/jsoncrack-react/test/diff-model.test.mjs` nor `packages/jsoncrack-react/scripts/check-diff.ts` uses `async`, promises, or fake timers.
- For new runtime tests, use the injection seam already present in `apps/www/src/features/diff/runtime.ts:13-22`, injecting a fake worker and a test-local fake clock implementing `DiffTimerApi` (`setTimeout`/`clearTimeout`), rather than real workers or wall-clock time:

```ts
const fakeClock = createTestClock(); // Test-local controller implementing DiffTimerApi.
const run = runDiffComparison(beforeText, afterText, {
  createWorker: () => fakeWorker,
  timers: fakeClock,
  timeoutMs: 10_000,
});

fakeClock.advanceTo(9_999);
// Assert the promise is still pending.
fakeClock.advanceTo(10_000);
// Assert the resolved DiffRuntimeOutcome is a timeout for the active stage.
assert.deepEqual(await run.promise, {
  kind: "timeout",
  stage: "before",
  message: "Before JSON parsing timed out after 10 seconds.",
});
```

**Error Testing:**
- Parse and comparison failures are tested as returned discriminated unions, not thrown exceptions:

```js
// packages/jsoncrack-react/test/diff-model.test.mjs
const parsed = parseStrictJson(readFixture(fixtureName));
assert.equal(parsed.ok, false, `${fixtureName} must fail strict JSON parsing`);
assert.equal(typeof parsed.error, "string");
assert.ok(parsed.error.length > 0);

const beforeError = compareJsonText(
  readFixture("invalid-comment.json"),
  readFixture("valid-after.json")
);
assert.equal(beforeError.ok, false);
assert.equal(beforeError.side, "before");
assert.equal("model" in beforeError, false);
```

- Error tests assert three properties: failure flag (`ok: false`), failure side when applicable (`side: "before"` / `"after"`), and absence of partial output (`"model" in result === false`).
- Unsupported formats (`unsupported.yaml`, `unsupported.xml`, `unsupported.csv`) and non-standard JSON (comments, trailing commas) are tested through `parseStrictJson` and `compareJsonText` in both `packages/jsoncrack-react/test/diff-model.test.mjs:374-417` and `packages/jsoncrack-react/scripts/check-diff.ts:792-840`.
- When adding runtime error tests, assert the corresponding `DiffRuntimeOutcome` variant (`parse-error`, `timeout`, `diff-error`, or `cancelled`) and verify no result model is exposed on failure.

---

*Testing analysis: 2026-12-26*
