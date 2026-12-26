---
last_mapped_commit: 194b20a68c2fbcf82e72b6ccf013319bc8d1eb54
last_mapped_at: 2026-12-26
---
<!-- refreshed: 2026-12-26 -->
# Codebase Structure

**Analysis Date:** 2026-12-26

## Directory Layout

```text
jsoncrack.com/                         # pnpm + Turborepo monorepo
├── apps/
│   ├── www/                           # Next.js 16 static web app (jsoncrack.com)
│   │   ├── src/
│   │   │   ├── assets/fonts/          # Bundled font files
│   │   │   ├── constants/             # Theme, SEO, global styles, graph limits
│   │   │   ├── data/                  # Bundled JSON (example, faq, privacy, terms)
│   │   │   ├── enums/                 # FileFormat, TypeLanguage, ViewMode enums
│   │   │   ├── features/              # Feature slices (editor, diff, modals, Banner)
│   │   │   ├── hooks/                 # useFocusNode, useJsonQuery
│   │   │   ├── layout/                # PageLayout, Landing, ConverterLayout, TypeLayout
│   │   │   ├── lib/utils/             # Format adapters, typegen, search, helpers
│   │   │   ├── pages/                 # Next.js Pages Router routes
│   │   │   ├── store/                 # Zustand stores
│   │   │   └── types/                 # styled-components typings
│   │   ├── public/                    # Static assets, CNAME, robots.txt, sitemap
│   │   ├── shims/empty.ts             # Browser shim for Node `fs`
│   │   ├── out/                       # Static export output (generated)
│   │   └── .next/                     # Next build cache/output (generated)
│   └── vscode/                        # VS Code extension
│       ├── ext-src/                   # Extension host (Node) code
│       ├── src/                       # Webview React app
│       ├── scripts/build-non-split.js # React-scripts single-bundle build
│       ├── public/                    # Webview HTML/template assets
│       ├── assets/                    # Extension icons
│       └── build/                     # Compiled extension + webview (generated)
├── packages/
│   └── jsoncrack-react/               # Shared React canvas + diff engine
│       ├── src/
│       │   ├── components/            # Canvas nodes/edges/controls/DiffGraph
│       │   ├── diff/                  # Pure diff engine (compare, parser, graph)
│       │   ├── utils/                 # calculateNodeSize
│       │   ├── index.ts               # Main package entry
│       │   ├── JSONCrackComponent.tsx # JSONCrack component
│       │   ├── parser.ts              # parseGraph
│       │   ├── theme.ts               # Canvas theme tokens
│       │   └── types.ts               # Shared graph types
│       ├── test/                      # Node built-in test for diff model
│       ├── scripts/check-diff.ts      # Extended diff fixture checks
│       └── dist/                      # Built package output (generated)
├── docs/
│   ├── specs/                         # Five-layer spec (BRIEF/SPEC/ACCEPTANCE/PLAN/TASKS)
│   │   ├── sources/                   # Requirement note snapshot
│   │   └── fixtures/                  # Diff JSON fixtures (36 files)
│   └── homework/                      # Acceptance notes PDF
├── docs_prompt/                       # Workflow / task prompt documents
├── archive/json-diff-ai-sessions/     # Read-only archive of AI session artifacts
├── .github/workflows/                 # PR verify + GitHub Pages deploy
├── .planning/codebase/                # Generated codebase maps (this directory)
├── .codex/                            # GSD skills/tooling (including .codex/skills)
├── package.json                       # Monorepo scripts + pnpm overrides
├── pnpm-workspace.yaml                # Workspace globs: apps/*, packages/*
├── turbo.json                         # Task graph (build, dev, lint, analyze, ...)
└── pnpm-lock.yaml                     # Lockfile
```

## Directory Purposes

**`apps/www`:**
- Purpose: The primary Next.js web application (landing, editor, diff, converters, type tools, widget embed).
- Contains: Pages Router routes, feature components, Zustand stores, static assets, build/config.
- Key files: `apps/www/src/pages/editor.tsx`, `apps/www/src/pages/diff.tsx`, `apps/www/src/pages/widget.tsx`, `apps/www/next.config.js`, `apps/www/tsconfig.json`.

**`apps/www/src/pages`:**
- Purpose: URL routes and page-level composition only (thin wrappers for tools).
- Contains: `_app.tsx`, `_document.tsx`, `index.tsx`, `editor.tsx`, `diff.tsx`, `widget.tsx`, `docs.tsx`, `404.tsx`, `_error.tsx`, `converter/*.tsx` (12 conversion routes), `type/*.tsx` (16 typegen routes), `tools/json-schema.tsx`, `legal/{privacy,terms}.tsx`.
- Key files: `apps/www/src/pages/_app.tsx`, `apps/www/src/pages/editor.tsx`.

**`apps/www/src/features`:**
- Purpose: Feature-oriented UI and logic slices.
- Contains:
  - `editor/` — `TextEditor.tsx`, `LiveEditor.tsx`, `BottomBar.tsx`, `ExternalMode.tsx`, `FullscreenDropzone.tsx`, `Toolbar/*`, `views/GraphView/*`, `views/TreeView/*`.
  - `diff/` — page/components/state/runtime/worker: `DiffPage.tsx`, `DiffInputPanel.tsx`, `DiffResult.tsx`, `DiffSummary.tsx`, `DiffTreeView.tsx`, `DiffGraphClient.tsx`, `DiffLegend.tsx`, `DiffLimitExceeded.tsx`, `state.ts`, `runtime.ts`, `diff.worker.ts`, `types.ts`, `messages.ts`, `palette.ts`, `styles.ts`, `useDiffComparison.ts`.
  - `modals/` — `ModalController.tsx`, `modalTypes.ts`, `index.ts`, and one folder per modal (`DownloadModal`, `ImportModal`, `JPathModal`, `JQModal`, `NodeModal`, `SchemaModal`, `TypeModal`).
  - `Banner.tsx`.
- Key files: `apps/www/src/features/editor/views/GraphView/index.tsx`, `apps/www/src/features/diff/DiffPage.tsx`.

**`apps/www/src/layout`:**
- Purpose: Shared page chrome and reusable full-page templates.
- Contains: `PageLayout/` (`Navbar`, `Footer`, `index.tsx`), `Landing/` (hero/sections/features/FAQ), `ConverterLayout/` (`ToolPage`, `PageLinks`, `options`), `TypeLayout/` (`TypegenWrapper`, `PageLinks`), `JSONCrackBrandLogo.tsx`.
- Key files: `apps/www/src/layout/ConverterLayout/ToolPage.tsx`, `apps/www/src/layout/TypeLayout/TypegenWrapper.tsx`.

**`apps/www/src/store`:**
- Purpose: Global client state.
- Contains: `useFile.ts`, `useJson.ts`, `useConfig.ts`, `useModal.ts`.
- Key files: `apps/www/src/store/useFile.ts`.

**`apps/www/src/lib/utils`:**
- Purpose: Pure helpers and format/type adapters.
- Contains: `jsonAdapter.ts`, `generateType.ts`, `json2go.js`, `search.ts`, `helpers.ts`, `mantineColorScheme.ts`.
- Key files: `apps/www/src/lib/utils/jsonAdapter.ts`.

**`apps/www/src/hooks`:**
- Purpose: Reusable React hooks.
- Contains: `useFocusNode.ts`, `useJsonQuery.ts`.

**`apps/www/src/constants` and `enums`:**
- Purpose: Shared static values and enums.
- Contains: `constants/{theme,seo,globalStyle,graph}.ts`, `enums/{file.enum,viewMode.enum}.ts`.

**`apps/vscode`:**
- Purpose: VS Code extension shell embedding the shared canvas in a webview.
- Contains: `ext-src/{extension,webview}.ts` (host), `src/{index,App}.tsx` + `src/components/NodeModal.tsx` (webview UI), `scripts/build-non-split.js`, `assets/`, `build/`.
- Key files: `apps/vscode/ext-src/extension.ts`, `apps/vscode/ext-src/webview.ts`, `apps/vscode/src/App.tsx`.

**`packages/jsoncrack-react`:**
- Purpose: Reusable, publishable React package for JSON graph canvas + diff engine.
- Contains: `src/JSONCrackComponent.tsx`, `src/parser.ts`, `src/components/*`, `src/diff/*`, `src/utils/calculateNodeSize.ts`, `src/theme.ts`, `src/types.ts`, `test/diff-model.test.mjs`, `scripts/check-diff.ts`.
- Key files: `packages/jsoncrack-react/src/index.ts`, `packages/jsoncrack-react/src/diff/index.ts`, `packages/jsoncrack-react/vite.config.ts`, `packages/jsoncrack-react/package.json`.

**`docs`:**
- Purpose: Feature specifications and fixed test fixtures for the JSON diff feature.
- Contains: `docs/specs/{BRIEF,SPEC,ACCEPTANCE,PLAN,TASKS}.md`, `docs/specs/sources/requirement-note.md`, `docs/specs/fixtures/*.json` (36 fixtures + `INDEX.md`), `docs/homework/` acceptance PDF.
- Key files: `docs/specs/fixtures/INDEX.md`.

**`docs_prompt`:**
- Purpose: Recorded workflow/task prompt documents used to drive the JSON diff work.
- Contains: Numbered prompt files (`4_1_1_...` through `5_4_1_...`, `AntV_mcp_prompt.md`, `feishu_cli_*.md`, `playwright_mcp_test_prompt.md`).

**`archive/json-diff-ai-sessions`:**
- Purpose: Read-only archive of AI session logs, spec snapshots, prompts, and verification evidence for the diff project.
- Contains: `README.md`, `COMMITS.md`, `INDEX.md`, `sessions/`, `specs/`, `prompts/`, `evidence/diff-runtime-check.mjs`, `VERIFICATION.md`.
- Key files: `archive/json-diff-ai-sessions/README.md`.

## Key File Locations

**Entry Points:**
- `apps/www/src/pages/_app.tsx`: Global providers (Mantine, styled-components, Shiki, SEO, GA, Toaster).
- `apps/www/src/pages/_document.tsx`: SSR style collection (styled-components + Mantine `ColorSchemeScript`).
- `apps/www/src/pages/index.tsx`: Landing page (static prop fetch of GitHub stars).
- `apps/www/src/pages/editor.tsx`: Main editor workbench route.
- `apps/www/src/pages/diff.tsx`: JSON Diff route (re-exports `DiffPage`).
- `apps/www/src/pages/widget.tsx`: Embeddable widget route.
- `apps/vscode/ext-src/extension.ts`: VS Code extension `activate` + commands.
- `apps/vscode/src/index.tsx`: Webview React mount point.
- `packages/jsoncrack-react/src/index.ts`: Package main export surface.
- `packages/jsoncrack-react/src/diff/index.ts`: Diff engine subpath export.

**Configuration:**
- `package.json`: Root scripts (`dev`, `build`, `lint`, `analyze`, `clean`) + pnpm overrides.
- `pnpm-workspace.yaml`: Workspace globs (`apps/*`, `packages/*`).
- `turbo.json`: Build/dev/lint/analyze task graph and outputs.
- `apps/www/next.config.js`: Static export, webpack/WASM config, `transpilePackages`.
- `apps/www/tsconfig.json`: TypeScript config (`paths` not configured).
- `apps/www/next-sitemap.config.js`: Sitemap config (excludes `/widget`).
- `apps/www/eslint.config.mjs`: ESLint flat config.
- `packages/jsoncrack-react/vite.config.ts`: Library build (two entries, externals, CSS filename).
- `packages/jsoncrack-react/tsconfig.build.json`: Declaration build config.
- `apps/vscode/webpack.config.js`: Extension host bundling to `build/extension.js`.
- `apps/vscode/tsconfig.json` / `tsconfig.extension.json`: Webview vs extension TS configs.
- `.github/workflows/pull-request.yml`: CI lint + build.
- `.github/workflows/deploy.yml`: GitHub Pages build + deploy.
- `apps/www/Dockerfile` + `apps/www/nginx.conf`: Containerized static serving alternative.

**Core Logic:**
- `apps/www/src/store/useFile.ts`: File content loading, format conversion, debounced parse dispatch.
- `apps/www/src/store/useJson.ts`: Normalized JSON string state.
- `apps/www/src/features/editor/views/GraphView/stores/useGraph.ts`: Viewport/direction/fullscreen/selection state.
- `apps/www/src/features/editor/views/GraphView/index.tsx`: Bridges app state to package `JSONCrack`.
- `apps/www/src/features/diff/useDiffComparison.ts`, `runtime.ts`, `state.ts`, `diff.worker.ts`: Diff orchestration.
- `packages/jsoncrack-react/src/JSONCrackComponent.tsx`: Canvas renderer and imperative API.
- `packages/jsoncrack-react/src/parser.ts`: AST → graph parser.
- `packages/jsoncrack-react/src/diff/compare.ts`: Semantic diff model builder.
- `packages/jsoncrack-react/src/diff/graph.ts`: Diff model → renderable graph mapping/filtering.
- `apps/www/src/lib/utils/jsonAdapter.ts`: JSON/YAML/XML/CSV conversions.
- `apps/www/src/lib/utils/generateType.ts`: TypeScript/Go/Kotlin/Rust/JSON Schema generation.

**Testing:**
- `packages/jsoncrack-react/test/diff-model.test.mjs`: `node:test` suite against `dist/diff.js` using `docs/specs/fixtures/`.
- `packages/jsoncrack-react/scripts/check-diff.ts`: Extended fixture-based assertions.
- `docs/specs/fixtures/`: Shared fixture corpus (read by both test and check script).
- Note: no test script is declared in any `package.json`; tests are run manually with `node --test` after building the package.

## Naming Conventions

**Files:**
- React components: PascalCase (`TextEditor.tsx`, `DiffPage.tsx`, `ToolPage.tsx`, `PageLayout/index.tsx`).
- Hooks and Zustand stores: camelCase with `use` prefix (`useFile.ts`, `useGraph.ts`, `useDiffComparison.ts`).
- Pure utilities: camelCase (`jsonAdapter.ts`, `generateType.ts`, `search.ts`) or lowercase for vendored JS (`json2go.js`).
- Next.js routes: kebab-case (`json-to-yaml.tsx`, `json-to-typescript.tsx`, `json-schema.tsx`).
- Feature folders: lowercase singular or by domain (`editor`, `diff`, `modals`); modal subfolders are PascalCase (`DownloadModal/`).
- Styles: `styles.ts`, `styles.tsx`, or `*.module.css` co-located with the component.

**Directories:**
- `pages/` uses `converter/`, `type/`, `tools/`, `legal/` route segments.
- `views/` holds alternate canvas/tree renderers (`GraphView/`, `TreeView/`).
- `stores/` (plural) used for feature-local Zustand stores under `GraphView/stores/`; top-level is `store/` (singular).

**Exports / Symbols:**
- Components: named exports for shared components (`export const GraphView`, `export const ToolPage`), default exports for pages and route components.
- Enums: PascalCase enum names + PascalCase members (`FileFormat.JSON`, `TypeLanguage.TypeScript`, `ViewMode.Graph`).
- Modal names: PascalCase string union derived from barrel exports + `"Modal"` suffix (`NodeModal`, `JQModal`).
- Types/interfaces: PascalCase with descriptive suffix (`NodeData`, `EdgeData`, `GraphData`, `DiffModel`, `DiffComparisonState`).
- Event/action names: kebab-case strings in reducers/workers (`"text-changed"`, `"file-loaded"`, `"diff-error"`).

## Where to Add New Code

**New Feature:**
- Primary code: create `apps/www/src/features/<feature>/` with `index.ts` barrel (follow `features/diff/` as reference).
- Route: add a page in `apps/www/src/pages/<route>.tsx` that renders the feature component.
- Shared state: add a store in `apps/www/src/store/use<Name>.ts` if state is cross-feature; keep ephemeral UI state local.
- Tests: pure logic belongs in `packages/jsoncrack-react/src/` with tests in `packages/jsoncrack-react/test/` (and fixtures in `docs/specs/fixtures/` if fixture-driven).

**New Component/Module (reusable canvas/diff):**
- Implementation: `packages/jsoncrack-react/src/components/` (UI) or `packages/jsoncrack-react/src/diff/` (pure engine).
- Export: add to `packages/jsoncrack-react/src/index.ts` (or `src/diff/index.ts` for diff-only APIs).
- Styling: CSS module co-located (`Name.module.css`) + shared tokens in `src/theme.ts` / `src/components/nodeStyles.ts`.

**New Tool Page (converter/type):**
- Converter route: add `apps/www/src/pages/converter/<from>-to-<to>.tsx` rendering `ToolPage` with `FileFormat` values; mirror in `apps/www/src/pages/converter/` links (`PageLinks`) and sitemap if needed.
- Typegen route: add `apps/www/src/pages/type/<from>-to-<lang>.tsx` rendering `TypegenWrapper`; add language to `TypeLang`/`typeOptions` in `apps/www/src/enums/file.enum.ts`.

**New Modal:**
- Implementation: add `apps/www/src/features/modals/<Name>Modal/index.tsx` (default export component honoring `ModalProps`) and export it from `apps/www/src/features/modals/index.ts`; `ModalController`/`modalTypes.ts` pick it up automatically.

**Utilities:**
- Shared helpers: `apps/www/src/lib/utils/`.
- Package-internal helpers: `packages/jsoncrack-react/src/utils/`.
- Graph/diff pure logic should live in `packages/jsoncrack-react` so web and extension share it.

**VS Code Webview Feature:**
- Webview UI: `apps/vscode/src/` (components in `apps/vscode/src/components/`).
- Extension host behavior: `apps/vscode/ext-src/`; register new commands in `apps/vscode/package.json` `contributes.commands` and `extension.ts`.

## Special Directories

**`.planning/codebase/`:**
- Purpose: GSD codebase map documents (this file and siblings).
- Generated: Yes (by `gsd-map-codebase`).
- Committed: Yes (intended for planner/executor consumption).

**`apps/www/out/` and `apps/www/.next/`:**
- Purpose: Next.js static export output and build cache.
- Generated: Yes.
- Committed: No (build artifacts; see `.gitignore`).

**`packages/jsoncrack-react/dist/`:**
- Purpose: Built package JS/CSS/declarations consumed by `apps/www` and `apps/vscode`.
- Generated: Yes (`vite build && tsc -p tsconfig.build.json`).
- Committed: No (generated).

**`apps/vscode/build/`:**
- Purpose: Compiled extension host (`ext-src` → `extension.js`) and single-bundle webview assets.
- Generated: Yes (`pnpm build` in `apps/vscode`).
- Committed: No.

**`archive/json-diff-ai-sessions/`:**
- Purpose: Read-only historical archive of AI sessions, specs, prompts, and verification evidence.
- Generated: Yes (snapshot).
- Committed: Yes — treat as immutable evidence; do not edit for feature work.

**`docs/specs/` and `docs_prompt/`:**
- Purpose: Feature specifications, fixed fixtures, and driving prompts for the JSON diff work.
- Generated: No (authored docs).
- Committed: Yes; `docs/specs/fixtures/` is shared test input for the diff engine.

**`.codex/`:**
- Purpose: GSD skill definitions and local tooling (includes `.codex/skills/*` and `.codex/gsd-core/`).
- Generated: No.
- Committed: Yes (workspace configuration).

**`.turbo/` and `node_modules/`:**
- Purpose: Turborepo cache and installed dependencies.
- Generated: Yes.
- Committed: No.

---

*Structure analysis: 2026-12-26*
