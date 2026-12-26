---
last_mapped_commit: 194b20a68c2fbcf82e72b6ccf013319bc8d1eb54
last_mapped_at: 2026-12-26
---
# Coding Conventions

**Analysis Date:** 2026-12-26

## Project Skills & Sources of Truth

- No project-specific coding-convention skills are defined. `.codex/skills/` contains GSD workflow skills only; they do not add repository code rules.
- `CONTRIBUTING.md` defers style to the Google TypeScript Style Guide and requires `pnpm dev` / `pnpm lint` verification plus focused changes.
- Mechanical style is enforced by `apps/www/eslint.config.mjs` + `apps/www/.prettierrc`, `packages/jsoncrack-react/eslint.config.mjs` + `packages/jsoncrack-react/.prettierrc`, and `apps/vscode/.eslintrc.json` + `apps/vscode/.prettierrc`.
- New diff work is specification-driven: `docs/specs/SPEC.md`, `docs/specs/ACCEPTANCE.md`, `docs/specs/PLAN.md`, and `docs/specs/TASKS.md` define required behavior and boundaries.

## Naming Patterns

**Files:**
- React components: PascalCase `.tsx` — `apps/www/src/features/diff/DiffPage.tsx`, `apps/www/src/features/diff/DiffInputPanel.tsx`, `apps/vscode/src/components/NodeModal.tsx`, `packages/jsoncrack-react/src/components/DiffGraph.tsx`.
- Component/feature directories: PascalCase for UI units (`apps/www/src/features/editor/views/GraphView/`, `apps/www/src/features/modals/DownloadModal/`, `apps/www/src/layout/PageLayout/`); lowercase for feature/pipeline folders (`apps/www/src/features/diff/`, `apps/www/src/store/`, `packages/jsoncrack-react/src/diff/`).
- Hooks and Zustand stores: camelCase `useX.ts` — `apps/www/src/hooks/useJsonQuery.ts`, `apps/www/src/features/diff/useDiffComparison.ts`, `apps/www/src/store/useFile.ts`, `apps/www/src/features/editor/views/GraphView/stores/useGraph.ts`.
- Utilities/helpers: camelCase `.ts` — `apps/www/src/lib/utils/jsonAdapter.ts`, `apps/www/src/lib/utils/generateType.ts`, `packages/jsoncrack-react/src/diff/compare.ts`, `packages/jsoncrack-react/src/components/nodeStyles.ts`.
- Enums in the web app: camelCase file plus `.enum.ts` suffix — `apps/www/src/enums/file.enum.ts`, `apps/www/src/enums/viewMode.enum.ts`.
- Constants/theme: camelCase files under `constants/` — `apps/www/src/constants/graph.ts`, `apps/www/src/constants/theme.ts`, `apps/www/src/constants/globalStyle.ts`.
- Styled-components: either colocated with the component or in `styles.ts` / `styles.tsx` — `apps/www/src/features/diff/styles.ts`, `apps/www/src/features/editor/Toolbar/styles.ts`, `apps/www/src/features/editor/views/GraphView/CustomNode/styles.tsx`.
- Shared canvas CSS modules: PascalCase `*.module.css` — `packages/jsoncrack-react/src/JSONCrackStyles.module.css`, `packages/jsoncrack-react/src/components/Node.module.css`.
- Tests and check scripts: `*.test.mjs` under `test/`, and `check-*.ts` under `scripts/` — `packages/jsoncrack-react/test/diff-model.test.mjs`, `packages/jsoncrack-react/scripts/check-diff.ts`.

**Functions:**
- camelCase throughout. Event handlers use `handleX` when owned locally and `onX` for callback props — `handleSubmit` in `apps/www/src/features/diff/DiffPage.tsx`, `handleNodeClick` in `apps/www/src/features/editor/views/GraphView/index.tsx`, `onNodeClick` in `packages/jsoncrack-react/src/JSONCrackComponent.tsx`.
- Pure reusable logic in `packages/jsoncrack-react/src/diff/` uses `export function` declarations — `parseStrictJson` in `packages/jsoncrack-react/src/diff/parser.ts`, `compareJsonValues` in `packages/jsoncrack-react/src/diff/compare.ts`, `mapDiffToGraph` in `packages/jsoncrack-react/src/diff/graph.ts`.
- Components, hooks, and local helpers predominantly use arrow functions assigned to `const` — `export const DiffPage = () =>`, `export const useDiffComparison = (...) =>`, `const getStageLabel = (...) =>`.
- React state setters use `setX` (`setText`, `setViewMode`); store action names are verbs (`setContents`, `setJson`, `toggleDarkMode`, `fetchUrl`).

**Variables:**
- camelCase for local variables and state.
- UPPER_SNAKE_CASE for module-level constants and immutable tables — `DIFF_STAGE_TIMEOUT_MS` in `apps/www/src/features/diff/runtime.ts`, `DIRECT_DIFF_STATUSES` / `DIFF_STATUS_META` in `apps/www/src/features/diff/palette.ts`, `SUPPORTED_LIMIT` in `apps/www/src/constants/graph.ts`, `NODE_DIMENSIONS` in `apps/www/src/constants/graph.ts`, `BANNER_LIST` in `apps/www/src/features/Banner.tsx`.
- Booleans read as predicates: `isRunning`, `isDerived`, `hasChanges`, `hasDiffDescendant`, `showControls`, `onlyChanges`, `disabled`, `darkmodeEnabled`.
- React refs end in `Ref`: `activeRunRef`, `runIdRef`, `fileReadIdRef` in `apps/www/src/features/diff/useDiffComparison.ts`; `lastParsedInputRef`, `callbacksRef` in `packages/jsoncrack-react/src/JSONCrackComponent.tsx`.
- Styled-components transient props use a `$` prefix so they are not forwarded to the DOM: `$active`, `$disabled`, `$checked`, `$tone`, `$widget`, `$bg` — `apps/www/src/features/diff/styles.ts`, `apps/www/src/features/editor/views/GraphView/index.tsx`.

**Types:**
- PascalCase `interface` for props, component state, options objects, and public shapes — `DiffInputPanelProps` in `apps/www/src/features/diff/DiffInputPanel.tsx`, `DiffComparisonState` in `apps/www/src/features/diff/types.ts`, `JSONCrackProps` / `JSONCrackRef` in `packages/jsoncrack-react/src/JSONCrackComponent.tsx`, `SmartColorSchemeManagerOptions` in `apps/www/src/lib/utils/mantineColorScheme.ts`.
- PascalCase `type` for unions, aliases, mapped types, and function-derived shapes — `DiffSide`, `DiffStage`, `DiffError`, `DiffComparisonAction` in `apps/www/src/features/diff/types.ts`; `JsonValue`, `DiffStatus`, `JsonValueType` in `packages/jsoncrack-react/src/diff/types.ts`; `ModalName` in `apps/www/src/features/modals/modalTypes.ts`.
- Component prop interfaces use the `Props` suffix (`GraphProps`, `DiffResultProps`, `NodeModalProps`, `ToolPageProps`); do not use Hungarian `I` prefixes.
- Tag discriminated unions with a literal field (`kind`, `type`, or `ok`) and narrow with early returns — `DiffRuntimeOutcome` in `apps/www/src/features/diff/runtime.ts`, `StrictJsonParseResult` in `packages/jsoncrack-react/src/diff/types.ts`, `DiffComparisonAction` in `apps/www/src/features/diff/state.ts`.
- In new code prefer `unknown` plus narrowing over `any`. `@typescript-eslint/no-explicit-any` is disabled in all three lint configs, so legacy `any` spots remain (`apps/www/src/store/useFile.ts`, `apps/www/src/features/editor/TextEditor.tsx`, `apps/vscode/ext-src/extension.ts`), but they should not be copied into new modules.
- The shared diff sub-entry avoids TypeScript `enum`; use string-literal unions (`DiffStatus`, `JsonValueType`) and `as const` objects so the pure code remains erasable/native-runnable and React-free. Enums remain in `apps/www/src/enums/` and local modal code (`apps/www/src/features/modals/DownloadModal/index.tsx`).

## Code Style

**Formatting:**
- Prettier v3 is configured in every workspace with matching core settings: `printWidth: 100`, `singleQuote: false` (double quotes), `semi: true`, `trailingComma: "es5"`, `arrowParens: "avoid"`.
- Import sorting is provided by `@trivago/prettier-plugin-sort-imports` through `.prettierrc` in all three packages. `apps/www/.prettierrc` and `apps/vscode/.prettierrc` order: React, Next.js, `@mantine/core`, other `@mantine`, `styled`, third-party/workspace modules, `^src/(.*)$`, then relative imports. `packages/jsoncrack-react/.prettierrc` orders: React, third-party, relative.
- `apps/www/.prettierignore` ignores `.github`, `.next`, `node_modules/`, `out`, `public`, `*-lock.json`, `tsconfig.json`; `apps/vscode/.prettierignore` additionally ignores `build` and `jsoncrack`. There is no `.editorconfig`.
- TypeScript configs enable `strict: true` and `forceConsistentCasingInFileNames: true` in all packages (`apps/www/tsconfig.json`, `apps/vscode/tsconfig.json`, `apps/vscode/tsconfig.extension.json`, `packages/jsoncrack-react/tsconfig.build.json`). `apps/www` and `apps/vscode` additionally set `noImplicitAny: false` and `allowJs: true`; `packages/jsoncrack-react` keeps strict implicit typing.
- `apps/www` and `packages/jsoncrack-react` use `jsx: "react-jsx"`; `apps/vscode` uses classic `jsx: "preserve"` for its React webview and `commonjs` for the extension host (`apps/vscode/tsconfig.extension.json`).

**Linting:**
- `apps/www` and `packages/jsoncrack-react` run ESLint 9 flat config (`eslint.config.mjs`); `apps/www/.eslintrc.json` is a legacy duplicate. `apps/vscode` runs ESLint 8 with `.eslintrc.json`.
- Enforced rules shared across configs:
  - `@typescript-eslint/consistent-type-imports: "error"` — use `import type { X }` or inline `type X` for type-only imports.
  - `unused-imports/no-unused-imports: "error"` — no unused imports.
  - `prettier/prettier: "error"` — formatting is a lint failure, not advisory.
  - `quotes: ["error", "double", { "avoidEscape": true }]`, `semi: ["error", "always"]`, `prefer-const: "error"`, `linebreak-style: ["error", "unix"]`.
  - `no-empty: "error"`, `no-multiple-empty-lines: "error"`, `no-irregular-whitespace: "error"`, `space-in-parens: "error"`.
  - `space-before-function-paren` is configured as `{ anonymous: "always", named: "never", asyncArrow: "always" }`.
  - `@typescript-eslint/no-explicit-any: "off"` (allowed by lint, but avoid in new code).
- `apps/www` adds Next.js core web vitals with `@next/next/no-img-element: "off"`, and ignores `src/enums` plus `next.config.js` in ESLint. Do not rely on ESLint to catch issues in `apps/www/src/enums/`.
- `packages/jsoncrack-react` ignores `dist`, `scripts`, and `node_modules` in ESLint; `packages/jsoncrack-react/scripts/check-diff.ts` is not covered by package lint and must therefore be written carefully in Node-native erasable TypeScript.
- `apps/vscode` ignores `build`, `public`, `scripts`, `node_modules`, and `webpack.config.js` in ESLint.
- Lint commands validate types, lint, and formatting together:
  - `pnpm --filter www lint` runs `tsc --project tsconfig.json && eslint src && prettier --check src`.
  - `pnpm --filter jsoncrack-react lint` runs `tsc -p tsconfig.build.json --noEmit && eslint src && prettier --check src`.
  - `pnpm --filter vscode lint` runs `eslint src ext-src && prettier --check src ext-src`.
  - Root `pnpm lint` runs `turbo run lint` (which depends on `^build` in `turbo.json`).

## Import Organization

**Order:**
1. React (`react`, `react/*`) and Next.js (`next/*`) where applicable.
2. UI framework packages (`@mantine/core`, `@mantine/*`) and `styled-components` in `apps/www` / `apps/vscode`.
3. Third-party and workspace packages (`zustand`, `reaflow`, `jsoncrack-react`, `react-hot-toast`, etc.).
4. Internal absolute-style group (`^src/(.*)$`, configured but currently unused).
5. Relative imports (`../`, `./`), with type-only imports inline or separate as `import type`.

Prettier's import-sort plugin enforces this order at lint time; do not hand-order imports differently. Prefer type-only imports (`import type { DiffModel } from "jsoncrack-react"`, `import { type FileFormat, formats } from "../../enums/file.enum"`).

**Path Aliases:**
- No TypeScript `paths` aliases are configured in `apps/www/tsconfig.json`, `apps/vscode/tsconfig.json`, or `packages/jsoncrack-react/tsconfig.build.json`. All internal imports use relative paths (`../../store/useFile`, `./styles`). The `^src/(.*)$` entry in the Prettier configs is dormant unless an alias is later added.
- Cross-package imports use workspace package names: `jsoncrack-react` for the public component/types and `jsoncrack-react/diff` for the React-free diff sub-entry (`apps/www/src/features/diff/diff.worker.ts`, `apps/www/src/features/editor/views/GraphView/index.tsx`). Import `jsoncrack-react/style.css` once at the app entry (`apps/www/src/pages/_app.tsx`, `apps/vscode/src/index.tsx`).
- Heavy or browser-only modules are dynamically imported: `await import("jsonc-parser")`, `await import("js-yaml")`, `await import("fast-xml-parser")`, `await import("json-2-csv")` in `apps/www/src/lib/utils/jsonAdapter.ts`; `await import("jq-web")` in `apps/www/src/hooks/useJsonQuery.ts`; `next/dynamic(..., { ssr: false })` for `TextEditor`, `LiveEditor`, `ModalController`, `GraphView`, and `DiffGraphClient`.

## Component, Styling, and State Patterns

- Most React components import the default `React` namespace and call hooks as `React.useState`, `React.useCallback`, `React.useEffect` — see `apps/www/src/features/diff/DiffPage.tsx`, `apps/www/src/features/diff/DiffResult.tsx`, `apps/www/src/features/editor/views/GraphView/index.tsx`. A few older files destructure named hooks (`apps/www/src/features/editor/TextEditor.tsx`, `apps/www/src/features/Banner.tsx`); keep one style within a file.
- Type props with a local `interface ...Props` and destructure them with defaults in the parameter list (`{ open = false, ... }` style). Do not introduce new `React.FC` components; the only current `React.FC` is `apps/vscode/src/App.tsx`. Return types are inferred.
- Use `React.memo` for graph nodes/edges and canvas wrappers; provide custom equality when row/edge arrays are compared (`packages/jsoncrack-react/src/components/ObjectNode.tsx`, `TextNode.tsx`, `DiffGraph.tsx`; `apps/www/src/features/editor/views/GraphView/CustomNode/index.tsx`). Wrap callbacks passed to memoized children in `React.useCallback` (`handleNodeClick` in `apps/www/src/features/editor/views/GraphView/index.tsx`).
- Use `React.forwardRef` plus `React.useImperativeHandle` for imperative canvas APIs (`packages/jsoncrack-react/src/JSONCrackComponent.tsx`), and mirror the ref type in a public interface (`JSONCrackRef`).
- `apps/www` styles with `styled-components` and Mantine components. Theme tokens come from `apps/www/src/constants/theme.ts` and `${({ theme }) => theme.X}` expressions; styling-only props use the `$` transient prefix. Large feature style files live in `styles.ts` (`apps/www/src/features/diff/styles.ts`).
- `packages/jsoncrack-react` styles with CSS Modules (`*.module.css`) plus CSS custom properties set on the canvas wrapper (`--node-fill`, `--node-stroke`, etc. in `packages/jsoncrack-react/src/JSONCrackComponent.tsx`), and derives colors/labels in `packages/jsoncrack-react/src/components/nodeStyles.ts`. Keep the shared canvas package independent of `styled-components` and app-specific theme modules.
- Global app state uses Zustand stores with selector subscriptions and actions colocated in the store: `apps/www/src/store/useJson.ts`, `useFile.ts`, `useConfig.ts` (`persist` middleware), `useModal.ts` (`createWithEqualityFn`), and colocated `apps/www/src/features/editor/views/GraphView/stores/useGraph.ts`. Read `useX(state => state.field)` in components; call `useJson.getState()` / `useJson.setState()` for cross-store or non-React updates (see `apps/www/src/store/useFile.ts`).
- Complex transient UI state uses `React.useReducer` with a pure reducer in its own module — `apps/www/src/features/diff/state.ts` (`diffComparisonReducer`) wired by `apps/www/src/features/diff/useDiffComparison.ts`. Async race protection uses monotonic id refs and cancellation refs (`runIdRef`, `fileReadIdRef`, `activeRunRef`) rather than shared booleans.
- Modals are Mantine `Modal` wrappers extending `ModalProps`, named exports in `apps/www/src/features/modals/*/index.tsx`, registered through `apps/www/src/features/modals/index.ts`, and opened/closed via `useModal` + `apps/www/src/features/modals/modalTypes.ts` / `ModalController.tsx`. Keep the barrel export names as the modal registry keys.
- Heavy graph/diff computations run in a Web Worker (`apps/www/src/features/diff/diff.worker.ts`) and communicate over typed request/response unions (`apps/www/src/features/diff/types.ts`). The worker must parse strictly and return typed error results, not throw across the boundary.
- Add stable `data-testid` and semantic state attributes (`data-status`, `data-stage`, `data-diff-path`, `data-diff-status`, `data-diff-derived`) to new UI that is covered by browser acceptance. Diff UI consistently pairs these with ARIA (`role="alert"`, `role="status"`, `aria-live="polite"`, `aria-pressed`, `aria-checked`, `aria-label`) — see `apps/www/src/features/diff/DiffPage.tsx`, `DiffResult.tsx`, `DiffInputPanel.tsx`, `DiffTreeView.tsx`. Use kebab-case test ids (`compare-button`, `diff-view-canvas`, `tree-node-${path}`).
- User-facing analytics use `gaEvent` from `nextjs-google-analytics` with snake_case event names (`set_content`, `search_graph`, `toggle_fullscreen`, `run_json_path`, `apply_json_schema`, `clipboard_img`, `download_img`). Never include JSON payloads or sentinel values in analytics or network requests (the diff feature is explicitly tested for this in `docs/specs/ACCEPTANCE.md`).

## Error Handling

**Patterns:**
- Pure diff logic returns typed discriminated results instead of throwing: `StrictJsonParseResult` (`{ ok: true, value } | { ok: false, error }`) in `packages/jsoncrack-react/src/diff/parser.ts`, `DiffJsonTextResult` (`{ ok: true, before, after, model } | { ok: false, side, error }`) in `packages/jsoncrack-react/src/diff/compare.ts`, and `DiffRuntimeOutcome` (`result`, `parse-error`, `timeout`, `diff-error`, `cancelled`) in `apps/www/src/features/diff/runtime.ts`. Follow this result-union style for new pure modules.
- Runtime and worker boundaries convert exceptions into typed outcomes: `runDiffComparison` wraps worker creation and `postMessage` in `try/catch` and returns `diff-error` outcomes; `diff.worker.ts` catches comparison failures and posts `{ type: "diff-error", message }`; `useDiffComparison` dispatches typed reducer actions and never leaves a rejected promise unhandled. `runDiffComparison` also enforces a per-stage timeout (`DIFF_STAGE_TIMEOUT_MS = 10_000`) and settles exactly once.
- In UI actions, catch errors and present user-facing feedback with `react-hot-toast` (`toast.error`, `toast.success`, `toast.loading` with a stable id and `toast.dismiss(id)` in `finally`) — see `apps/www/src/features/modals/DownloadModal/index.tsx`, `apps/www/src/features/modals/SchemaModal/index.tsx`, `apps/www/src/store/useFile.ts`, `apps/www/src/hooks/useJsonQuery.ts`.
- For form/validation errors, render inline messages with accessible roles rather than toasts; diff errors are categorized in `DiffError` (`file`, `parse`, `timeout`, `diff`) and extracted by `getSideErrorMessage` / `getGlobalErrorMessage` in `apps/www/src/features/diff/state.ts`. Keep previous valid results visible and label them as stale when a later comparison fails (`apps/www/src/features/diff/DiffResult.tsx`).
- Narrow caught values before reading `.message`: `error instanceof Error ? error.message : "fallback"` (`packages/jsoncrack-react/src/diff/parser.ts`, `apps/www/src/features/diff/diff.worker.ts`, `apps/www/src/features/diff/runtime.ts`). Use bare `catch {` when the error is intentionally ignored (`apps/www/src/lib/utils/helpers.ts`, `apps/www/src/features/diff/useDiffComparison.ts`).
- Never throw across React event handlers, effects, or worker message handlers. Provide safe fallbacks (`{}` for empty/invalid parse, `""` for failed conversion in `apps/www/src/lib/utils/jsonAdapter.ts`, `0` stars in `apps/www/src/pages/index.tsx`) and clear loading/disabled state in `finally` or the catch path.
- Preserve the last valid state when an async request is superseded or cancelled: increment run/read ids, cancel the active worker on unmount or restart, and ignore stale completions (`apps/www/src/features/diff/useDiffComparison.ts`, `apps/www/src/features/diff/runtime.ts`).
- User-facing error copy is sentence case with a period, states the failing side/stage when relevant, and gives a recovery action (`"Only .json files are supported. Choose a local JSON file."`, `"Before JSON parsing timed out after 10 seconds."`). Keep copy centralized in modules such as `apps/www/src/features/diff/messages.ts` and `apps/www/src/features/diff/runtime.ts`.
- Legacy adapters `contentToJson` / `jsonToContent` (`apps/www/src/lib/utils/jsonAdapter.ts`) reject with a string or resolve the original input on conversion failure; do not extend that pattern to new modules — use typed result objects or `Error` instances.

## Logging

**Framework:** Browser `console` APIs plus `react-hot-toast` for user-visible notifications; no structured logger, error tracker, or Sentry configuration is present.

**Patterns:**
- Use `console.error` for unexpected failures and `console.warn` for recoverable degradation in app code (`apps/www/src/lib/utils/generateType.ts`, `apps/www/src/lib/utils/jsonAdapter.ts`, `apps/www/src/hooks/useJsonQuery.ts`, `apps/www/src/lib/utils/mantineColorScheme.ts`).
- Do not use `console.log` in application source; `console.log` appears only in Node check scripts (`packages/jsoncrack-react/scripts/check-diff.ts` prints `PASS ...` lines).
- Avoid logging raw user JSON payloads in new code. Note that the legacy `apps/www/src/lib/utils/jsonAdapter.ts` logs the raw `json` string in its catch block on conversion failure; do not copy that pattern into new code.
- User-visible results/errors belong in toast or inline UI, not console-only. Analytics uses `gaEvent` with snake_case event names and non-sensitive metadata only.

## Comments

**When to Comment:**
- Comments are sparse and explain why or non-obvious edge cases, not what the code does. Examples: edge-case remarks in `apps/www/src/features/editor/views/GraphView/lib/jsonParser.ts` and `apps/www/src/features/editor/views/GraphView/lib/utils/calculateNodeSize.ts`, theme persistence notes in `apps/www/src/lib/utils/mantineColorScheme.ts`, animation timing notes in `apps/www/src/features/Banner.tsx`.
- There are no `TODO`, `FIXME`, `HACK`, or `XXX` markers in `apps/` or `packages/` source. Do not add them without an owner/issue; use the issue tracker instead.
- Suppress lint rules only narrowly with an explanatory `// eslint-disable-next-line ...` comment where required — e.g., `deactivate()` in `apps/vscode/ext-src/extension.ts`.

**JSDoc/TSDoc:**
- JSDoc is used selectively for exported APIs and non-obvious options: `apps/www/src/lib/utils/mantineColorScheme.ts` documents `SmartColorSchemeManagerOptions` fields and `smartColorSchemeManager` behavior; `apps/vscode/ext-src/extension.ts` documents `createWebviewForContent`.
- Prefer TypeScript types and descriptive names over JSDoc for ordinary components/helpers. No mandatory JSDoc coverage is enforced by lint.

## Function Design

**Size:**
- Keep pure helpers small and single-purpose; large feature files are split by responsibility (`packages/jsoncrack-react/src/diff/compare.ts` for comparison, `graph.ts` for graph mapping/filtering, `visible.ts` for visibility, `state.ts` for reducer transitions). Style-only files can be large (`apps/www/src/features/diff/styles.ts`).

**Parameters:**
- Prefer an options object with defaults for multi-option APIs (`DiffRuntimeOptions = {}` in `apps/www/src/features/diff/runtime.ts`, `JSONCrackProps` defaults in `packages/jsoncrack-react/src/JSONCrackComponent.tsx`). Use `??` / destructuring defaults rather than truthiness fallbacks for values that may be `0` or `false` (`options.timeoutMs ?? DIFF_STAGE_TIMEOUT_MS`).
- Component callbacks are typed in the props interface (`onChange: (value: string) => void`); event handlers receive the React event and immediately extract `event.currentTarget` where needed (`apps/www/src/features/diff/DiffInputPanel.tsx`).

**Return Values:**
- Pure diff functions return explicit typed results; helpers that can miss return `T | undefined` or `null` consistently and callers narrow early (`findDiffNode` in `packages/jsoncrack-react/src/diff/visible.ts`, `getSideErrorMessage` in `apps/www/src/features/diff/state.ts`).
- Hooks return either an object of named actions/state (`useDiffComparison`, `useJsonQuery`) or a `const` tuple (`useFocusNode` returns `[value, setValue, skip, nodeCount, selectedNode] as const` in `apps/www/src/hooks/useFocusNode.ts`).
- Components return JSX with early returns for loading/empty/error states (`apps/www/src/features/diff/DiffResult.tsx`, `apps/www/src/features/editor/LiveEditor.tsx`).

## Module Design

**Exports:**
- Use named exports for reusable components, hooks, utilities, constants, and types (`export const DiffPage`, `export function compareJsonValues`, `export interface JSONCrackProps`).
- Use default exports for Next.js pages (`apps/www/src/pages/editor.tsx`, `apps/www/src/pages/diff.tsx`, `apps/www/src/pages/index.tsx`), Zustand stores (`apps/www/src/store/useFile.ts`, `useJson.ts`, `useConfig.ts`), and selected hooks/entry components (`apps/www/src/hooks/useJsonQuery.ts`, `apps/vscode/src/App.tsx`). `useModal` and `useFocusNode` are named exports; follow the existing local export style when editing a file.
- Re-export public surface from barrel files rather than deep imports across packages:
  - `packages/jsoncrack-react/src/index.ts` exports components, parser, diff functions, and all public types.
  - `packages/jsoncrack-react/src/diff/index.ts` is the pure diff barrel; `packages/jsoncrack-react/package.json` exposes it as `jsoncrack-react/diff` alongside `./style.css`.
  - `apps/www/src/features/diff/index.ts` exports `DiffPage`; `apps/www/src/pages/diff.tsx` is a one-line wrapper.
  - `apps/www/src/features/modals/index.ts` is the modal registry consumed by `modalTypes.ts` and `ModalController.tsx`.

**Barrel Files:**
- Barrel files are limited to package/feature boundaries (`src/index.ts`, `features/diff/index.ts`, `features/modals/index.ts`); avoid barrels inside small internal folders. Keep `packages/jsoncrack-react/src/diff/index.ts` free of React/UI imports and verify the built `dist/diff.js` has no React/UI imports with `packages/jsoncrack-react/scripts/check-diff.ts`.
- Pure shared logic belongs in `packages/jsoncrack-react/src/diff/` (no React, no web-app stores, no DOM). App orchestration, workers, and UI state belong in `apps/www/src/features/diff/`. Shared canvas rendering belongs in `packages/jsoncrack-react/src/components/`; app-specific graph/tree views belong in `apps/www/src/features/editor/views/`.

---

*Convention analysis: 2026-12-26*
