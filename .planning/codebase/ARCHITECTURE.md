---
last_mapped_commit: 194b20a68c2fbcf82e72b6ccf013319bc8d1eb54
last_mapped_at: 2026-12-26
---
<!-- refreshed: 2026-12-26 -->
# Architecture

**Analysis Date:** 2026-12-26

## System Overview

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│                            Consumer Shells                                    │
├───────────────────────────────────┬──────────────────────────────────────────┤
│  www — Next.js 16 static site     │  vscode — VS Code extension               │
│  `apps/www/src`                   │  `apps/vscode/ext-src` (host)             │
│  Pages Router, `output: "export"` │  `apps/vscode/src` (webview React UI)     │
├───────────────────────────────────┴──────────────────────────────────────────┤
│                    Shared React canvas package                                │
│  `packages/jsoncrack-react/src`                                               │
│  JSONCrack, DiffGraph, parseGraph, compareJsonValues, diff graph mapping      │
│  External deps: reaflow (ELK layout), react-zoomable-ui, jsonc-parser          │
└───────────────────────────────────┬──────────────────────────────────────────┘
         │                          │                         │
         ▼                          ▼                         ▼
  Zustand stores              DOM/Web Worker            Monaco / converters
  `apps/www/src/store`        `features/diff/diff.worker` `lib/utils/jsonAdapter`
  `useFile`, `useJson`        browser-only compute       YAML/XML/CSV/JSON
  `useConfig`, `useModal`                                json_typegen / jq-web
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Next.js app shell | Routing, SEO, page layout, providers (Mantine, styled-components, Shiki, GA) | `apps/www/src/pages/_app.tsx`, `apps/www/src/pages/_document.tsx` |
| Editor page | 2-pane workbench (Monaco input + graph/tree output), toolbar, modals, dropzone | `apps/www/src/pages/editor.tsx` |
| Editor feature | Text editor, live view switcher, toolbar menus, bottom bar, node option overlays | `apps/www/src/features/editor/` |
| Graph/Tree views | Wraps shared `JSONCrack` canvas; alternate `react-json-tree` view | `apps/www/src/features/editor/views/GraphView/index.tsx`, `apps/www/src/features/editor/views/TreeView/index.tsx` |
| Diff feature | Before/After inputs, worker-based strict JSON comparison, summary, canvas/tree result | `apps/www/src/features/diff/` |
| Modals | Import/Export, JQ, JSONPath, JSON Schema, type generation, node inspection | `apps/www/src/features/modals/` |
| Converter tools | Static pages for JSON/YAML/XML/CSV conversion using Monaco side-by-side | `apps/www/src/layout/ConverterLayout/ToolPage.tsx`, `apps/www/src/pages/converter/` |
| Type generator tools | Static pages generating TS/Go/Kotlin/Rust/JSON Schema from inputs | `apps/www/src/layout/TypeLayout/TypegenWrapper.tsx`, `apps/www/src/pages/type/` |
| Global state | Zustand stores for file contents/format, parsed JSON, UI config, modal visibility | `apps/www/src/store/` |
| Shared canvas library | JSON parser → node/edge graph, ELK layout, zoom/pan, diff rendering model | `packages/jsoncrack-react/src/` |
| VS Code extension host | Registers commands, creates webview panel, streams editor/selection text | `apps/vscode/ext-src/extension.ts`, `apps/vscode/ext-src/webview.ts` |
| VS Code webview UI | React app rendering `JSONCrack` inside the extension webview | `apps/vscode/src/App.tsx`, `apps/vscode/src/index.tsx` |

## Pattern Overview

**Overall:** Monorepo with a static-export Next.js web app, a VS Code webview extension, and a shared React rendering library, all doing client-side-only data processing.

**Key Characteristics:**
- pnpm workspaces + Turborepo orchestration (`pnpm-workspace.yaml`, `turbo.json`).
- No backend, no API routes; `apps/www/next.config.js` sets `output: "export"` and produces a static `out/` bundle.
- Feature-sliced web frontend: `pages/` → `layout/` + `features/` → `store/` + `lib/`.
- Shared graph canvas extracted into `packages/jsoncrack-react` and consumed by both `apps/www` and `apps/vscode` via `workspace:*`.
- One Zustand store per concern with plain selector subscriptions; large compute (diff) runs in a Web Worker.
- Heavy client dependencies (Monaco, Shiki, jq-web WASM, json_typegen WASM, reaflow) are loaded via dynamic imports or client-only (`ssr: false`).

## Layers

**Routing / Pages Layer:**
- Purpose: URL entry points and page composition.
- Location: `apps/www/src/pages/` (Pages Router).
- Contains: `_app.tsx`, `_document.tsx`, `index.tsx`, `editor.tsx`, `widget.tsx`, `diff.tsx`, `docs.tsx`, `404.tsx`, `_error.tsx`, `converter/*.tsx`, `type/*.tsx`, `tools/json-schema.tsx`, `legal/*.tsx`.
- Depends on: `layout/`, `features/`, `constants/`.
- Used by: Next.js static export; `widget.tsx` is embeddable via iframe + `postMessage`.

**Layout / Shell Layer:**
- Purpose: Shared page chrome, marketing sections, converter/type page templates.
- Location: `apps/www/src/layout/` (`PageLayout/`, `Landing/`, `ConverterLayout/`, `TypeLayout/`, `JSONCrackBrandLogo.tsx`).
- Contains: `Navbar`, `Footer`, hero/section components, `ToolPage`, `TypegenWrapper`, `PageLinks`.
- Depends on: `lib/utils/jsonAdapter.ts`, `lib/utils/generateType.ts`, `constants/`.
- Used by: `pages/*`.

**Feature Layer:**
- Purpose: Interactive product surfaces (editor, diff, modals).
- Location: `apps/www/src/features/editor/`, `apps/www/src/features/diff/`, `apps/www/src/features/modals/`, `apps/www/src/features/Banner.tsx`.
- Contains: Editors (`TextEditor`, `LiveEditor`), toolbar menus, views (`GraphView`, `TreeView`), diff state machine/worker/result components, modal components and `ModalController`.
- Depends on: `store/`, `hooks/`, `lib/utils/`, `jsoncrack-react` package.
- Used by: `pages/editor.tsx`, `pages/widget.tsx`, `pages/diff.tsx`, `pages/tools/json-schema.tsx`.

**State Layer:**
- Purpose: Cross-component shared state.
- Location: `apps/www/src/store/`.
- Contains: `useFile.ts` (contents, format, error, session/URL loading, debounced parse dispatch), `useJson.ts` (parsed JSON text), `useConfig.ts` (persisted UI toggles), `useModal.ts` (modal visibility map), plus feature-local `features/editor/views/GraphView/stores/useGraph.ts` (viewport, direction, fullscreen, selected node).
- Depends on: Zustand (`zustand`, `zustand/middleware`, `zustand/traditional`), `lib/utils/jsonAdapter.ts`, `enums/file.enum.ts`.
- Used by: editor, tree/graph views, modals, diff summary/worker wiring.

**Shared Library Layer:**
- Purpose: Reusable JSON graph parsing, diff engine, and React canvas.
- Location: `packages/jsoncrack-react/src/`.
- Contains: `JSONCrackComponent.tsx` (`JSONCrack`), `parser.ts` (`parseGraph`), `components/` (`CustomNode`, `ObjectNode`, `TextNode`, `TextRenderer`, `CustomEdge`, `Controls`, `DiffGraph`), `diff/` (`compare`, `parser`, `graph`, `visible`, `types`), `theme.ts`, `types.ts`.
- Depends on: `reaflow`, `react-zoomable-ui`, `jsonc-parser` (peer: `react`, `react-dom`).
- Used by: `apps/www` editor, widget, diff pages; `apps/vscode` webview.

**Utility / Adapter Layer:**
- Purpose: Format conversion, type generation, search/highlight, color scheme, helpers.
- Location: `apps/www/src/lib/utils/`.
- Contains: `jsonAdapter.ts` (`contentToJson`, `jsonToContent`), `generateType.ts`, `json2go.js`, `search.ts`, `helpers.ts` (`isIframe`), `mantineColorScheme.ts`.
- Depends on: dynamic imports of `jsonc-parser`, `js-yaml`, `fast-xml-parser`, `json-2-csv`, `json_typegen_wasm`, `gofmt.js`, `jq-web`.
- Used by: `useFile.ts`, `LiveEditor`/`TreeView`/toolbar, converter/type pages, modals.

**Extension Boundary Layer:**
- Purpose: VS Code host ↔ webview bridge.
- Location: `apps/vscode/ext-src/` (host, compiled with webpack to `build/extension.js`) and `apps/vscode/src/` (webview React app bundled by `scripts/build-non-split.js` via react-scripts).
- Contains: `activate` command registration, `createWebviewPanel` (reads `build/asset-manifest.json`, CSP/nonce), webview `App.tsx` posting `"ready"` and listening for `{ json }`.
- Depends on: `vscode` API, `jsoncrack-react`, React/Mantine.
- Used by: VS Code extension host.

## Data Flow

### Editor Request Path (input → graph)

1. Page mounts and reads URL/session state (`EditorPage` calls `checkEditorSession` in `apps/www/src/pages/editor.tsx`; runner uses `useFile.checkEditorSession` at `apps/www/src/store/useFile.ts:142`). `?json=<url>` fetches remote JSON; otherwise loads `sessionStorage` content or bundled `apps/www/src/data/example.json`.
2. Monaco calls `setContents({ contents, skipUpdate: true })` on every edit (`apps/www/src/features/editor/TextEditor.tsx:90`).
3. `useFile.setContents` (`apps/www/src/store/useFile.ts:100`) parses the text with `contentToJson` using the active `FileFormat`, persists to `sessionStorage` when small and not embedded, then debounces `useJson.setJson` by 400 ms (`debouncedUpdateJson`, `apps/www/src/store/useFile.ts:67`).
4. `useJson` holds the normalized JSON string; `GraphView` subscribes to it and passes `json={json}` to `JSONCrack` (`apps/www/src/features/editor/views/GraphView/index.tsx:81`).
5. `JSONCrack` (`packages/jsoncrack-react/src/JSONCrackComponent.tsx:68`) memoizes by input/max nodes, calls `parseGraph` (`packages/jsoncrack-react/src/parser.ts:9`) to traverse `jsonc-parser`'s AST into `{ nodes, edges }`, then renders `reaflow` `Canvas` inside `react-zoomable-ui` `Space`.
6. Node click bubbles through `onNodeClick` → `useGraph.setSelectedNode` + `useModal.setVisible("NodeModal", true)`; modal inspects `NodeData`. Search uses DOM queries in `apps/www/src/lib/utils/search.ts` + `useGraph.viewPort` camera.

### Live View Switching (graph vs tree)

- `LiveEditor` (`apps/www/src/features/editor/LiveEditor.tsx`) reads `viewMode` from `sessionStorage` (`@mantine/hooks` `useSessionStorage`) and renders `GraphView` or `TreeView`.
- `TreeView` (`apps/www/src/features/editor/views/TreeView/index.tsx`) renders `react-json-tree` directly from `useJson.json`; `Value` reuses `GraphView/CustomNode/TextRenderer` for link/color formatting.

### Diff Request Path (worker)

1. `DiffPage` (`apps/www/src/features/diff/DiffPage.tsx:24`) drives a `useReducer` state machine via `useDiffComparison` (`apps/www/src/features/diff/useDiffComparison.ts`).
2. `compare()` launches `runDiffComparison` (`apps/www/src/features/diff/runtime.ts:56`), which spawns `new Worker(new URL("./diff.worker.ts", import.meta.url))` (`runtime.ts:41`) and arms a per-stage timeout (default 10 s).
3. The worker (`apps/www/src/features/diff/diff.worker.ts:11`) calls `parseStrictJson` on before/after text, then `compareJsonValues` from `jsoncrack-react/diff` (`packages/jsoncrack-react/src/diff/compare.ts:373`), posting `stage` / `parse-error` / `result` / `diff-error` messages.
4. Runtime maps outcomes to reducer actions; on success `useDiffComparison` maps `DiffModel` to a graph via `mapDiffToGraph` and enforces `SUPPORTED_LIMIT` before dispatching `succeeded`.
5. `DiffResult` renders `DiffSummary`, `DiffGraphClient` (dynamic, `ssr: false`, wrapping `DiffGraph` from the package) or `DiffTreeView`.

### Converter / Typegen Pages

1. Each static page is a thin wrapper passing `from`/`to` enums into a shared template, e.g. `apps/www/src/pages/converter/json-to-yaml.tsx` → `ToolPage`.
2. `ToolPage` (`apps/www/src/layout/ConverterLayout/ToolPage.tsx:19`) and `TypegenWrapper` react to Monaco input changes, call `contentToJson` then `jsonToContent`/`generateType` (`apps/www/src/lib/utils/jsonAdapter.ts`, `apps/www/src/lib/utils/generateType.ts:4`), and render read-only output.

### Widget Embedding

- `apps/www/src/pages/widget.tsx` reads `?json=` or receives `postMessage({ json, options: { theme, direction } })` from a parent frame, writes into `useFile`/`useJson`, and renders `GraphView isWidget` (no OptionsMenu/ExternalMode).

### VS Code Extension

1. `activate` (`apps/vscode/ext-src/extension.ts:12`) registers three commands (`start`, `start.specific`, `start.selected`).
2. `createWebviewPanel` (`apps/vscode/ext-src/webview.ts:5`) reads `build/asset-manifest.json`, injects the single-bundle script/style with CSP + nonce into the HTML, and posts `{ json }` on `"ready"` and on document/selection change.
3. Webview `App.tsx` (`apps/vscode/src/App.tsx`) acquires the VS Code API, posts `"ready"`, receives `{ json }`, and renders `<JSONCrack>` plus `NodeModal`.

**State Management:**
- Zustand stores for shared web state (`apps/www/src/store`), feature-local Zustand store `useGraph` (`apps/www/src/features/editor/views/GraphView/stores/useGraph.ts`), persisted `config` via `zustand/middleware` `persist`.
- Diff uses a pure `useReducer` state machine (`apps/www/src/features/diff/state.ts`) plus refs for run cancellation/staleness.
- Session continuity through `sessionStorage` (`content`, `format`, `viewMode`); prompts before unload via `beforeunload`.

## Key Abstractions

**`JSONCrack` component:**
- Purpose: Imperative-ready canvas that accepts `json` or prebuilt `graph`, enforces `maxRenderableNodes`, exposes zoom/center/focus methods via ref.
- Examples: `packages/jsoncrack-react/src/JSONCrackComponent.tsx`.
- Pattern: Controlled React component + `forwardRef`/`useImperativeHandle`, memoized parse caches (`lastParsedInputRef`, `lastGraphRef`), external `reaflow` layout.

**`DiffModel` / diff engine:**
- Purpose: Semantic JSON diff as a path-indexed node tree with summary counts and derived/ancestor status.
- Examples: `packages/jsoncrack-react/src/diff/compare.ts`, `packages/jsoncrack-react/src/diff/parser.ts` (`parseStrictJson`), `packages/jsoncrack-react/src/diff/graph.ts` (`mapDiffToGraph`, `filterDiffGraph`, `getVisibleDiffGraph`), `packages/jsoncrack-react/src/diff/visible.ts`.
- Pattern: Pure functions over immutable `JsonValue`; exposed as separate `jsoncrack-react/diff` entry point (`packages/jsoncrack-react/vite.config.ts`).

**`parseGraph` AST → GraphData:**
- Purpose: Convert JSON text into positioned node/edge descriptors for rendering.
- Examples: `packages/jsoncrack-react/src/parser.ts`, `packages/jsoncrack-react/src/utils/calculateNodeSize.ts`.
- Pattern: Recursive traversal over `jsonc-parser` `parseTree`, array/object collapsing, deterministic incremental IDs.

**Format adapters:**
- Purpose: Uniform `contentToJson` / `jsonToContent` over JSON, YAML, XML, CSV.
- Examples: `apps/www/src/lib/utils/jsonAdapter.ts`.
- Pattern: Async dynamic imports to keep bundle chunks small; errors reject/resolve with fallbacks.

**Type generation:**
- Purpose: Generate TypeScript/Go/Kotlin/Rust/JSON Schema from parsed input.
- Examples: `apps/www/src/lib/utils/generateType.ts`, `apps/www/src/lib/utils/json2go.js`.
- Pattern: Normalize input to JSON, then dispatch to `json_typegen_wasm` or local `json2go` + `gofmt.js`.

**Modal registry:**
- Purpose: Declarative modal set driven by store map.
- Examples: `apps/www/src/features/modals/index.ts`, `apps/www/src/features/modals/modalTypes.ts`, `apps/www/src/features/modals/ModalController.tsx`.
- Pattern: Barrel exports define valid modal names; `useModal` holds boolean flags.

## Entry Points

**Next.js web app:**
- Location: `apps/www/src/pages/_app.tsx` (providers), `apps/www/src/pages/index.tsx` (landing), `apps/www/src/pages/editor.tsx` (main workbench), `apps/www/src/pages/diff.tsx` (diff), `apps/www/src/pages/widget.tsx` (embed).
- Triggers: Static export build (`pnpm build:www`) / `next dev --webpack`.
- Responsibilities: Bootstrap theme/SEO/analytics, route to feature pages.

**VS Code extension:**
- Location: `apps/vscode/ext-src/extension.ts` (`activate`), compiled to `apps/vscode/build/extension.js` and declared in `apps/vscode/package.json` (`main`, `contributes.commands`).
- Triggers: Command palette / editor title / context menu commands.
- Responsibilities: Create webview beside editor, push JSON/selection, keep in sync with edits.

**Shared library package:**
- Location: `packages/jsoncrack-react/src/index.ts` (main), `packages/jsoncrack-react/src/diff/index.ts` (diff subpath), built by `packages/jsoncrack-react/vite.config.ts`.
- Triggers: Imported as `jsoncrack-react` / `jsoncrack-react/diff` / `jsoncrack-react/style.css`.
- Responsibilities: Public API for canvas, parser, and diff engine.

## Architectural Constraints

- **Static export / no server:** `apps/www/next.config.js` uses `output: "export"`; no `pages/api`. All processing is browser-side; `index.tsx` only server-time fetch is `getStaticProps` hitting GitHub API (`apps/www/src/pages/index.tsx:32`). WASM (`jq-web`, `json_typegen_wasm`) requires custom webpack config (`asyncWebAssembly`, `fs` shim `apps/www/shims/empty.ts`).
- **Single React instance for VS Code bundle:** `apps/vscode/scripts/build-non-split.js` disables code splitting and forces workspace React resolution to avoid hook mismatches.
- **Client-only heavy modules:** `TextEditor`, `LiveEditor`, `ModalController`, `ExternalMode`, `GraphView`, `DiffGraph` are loaded with `next/dynamic` (`ssr: false`) where browser APIs/Monaco are needed.
- **Graph node cap:** `maxRenderableNodes` defaults to 1500; `SUPPORTED_LIMIT` derives from `NEXT_PUBLIC_NODE_LIMIT` (`apps/www/src/constants/graph.ts`). Both canvas and diff enforce it.
- **Global/singleton state:** module-level Zustand stores in `apps/www/src/store/*` and `useGraph.ts`; `objectJsonCache` WeakMap in `JSONCrackComponent.tsx`; `shikiAdapter`/`theme` created at module load in `apps/www/src/pages/_app.tsx`.
- **DOM coupling:** Zoom/search/fullscreen and drag behavior reach into DOM classes (`.jsoncrack-canvas`, `g[id$='node-1']`, `foreignObject.searched`) in `useGraph.ts`, `search.ts`, `GraphView/index.tsx`.
- **Monorepo build graph:** `turbo.json` `build` depends on `^build`, so `packages/jsoncrack-react` must build (`dist/`) before `apps/www`/`apps/vscode` typecheck and bundle. `apps/www/next.config.js` sets `transpilePackages: ["jsoncrack"]` (note: does not match package name `jsoncrack-react`).
- **No shared API contract layer:** web and extension talk to the library directly; types are imported from `jsoncrack-react`.
- **Embedding contract:** widget page uses `window.parent.postMessage` and iframe `id`; `ExternalMode` uses `NEXT_PUBLIC_DISABLE_EXTERNAL_MODE` to disable host-allowlist nag.

## Anti-Patterns

### Legacy duplicate canvas implementation in `apps/www`

**What happens:** `apps/www/src/features/editor/views/GraphView/CustomNode/index.tsx`, `ObjectNode.tsx`, `TextNode.tsx`, `CustomEdge/index.tsx`, `GraphView/lib/jsonParser.ts`, and `lib/utils/{calculateNodeSize,getChildrenEdges,getOutgoers}.ts` still exist but are no longer imported by the editor — rendering was moved to `packages/jsoncrack-react`. Only `GraphView/CustomNode/TextRenderer.tsx` remains in use (imported by `apps/www/src/features/editor/views/TreeView/Value.tsx`).
**Why it's wrong:** Two diverging parsers/node renderers create confusion about the source of truth and risk edits landing in dead code.
**Do this instead:** Import graph parsing/rendering from `jsoncrack-react`; if `TextRenderer` is still needed by `TreeView`, move/re-export it from a live location and delete the legacy `GraphView/lib`, `CustomNode` (except shared pieces), and `CustomEdge` directories.

### Registering the wrong package name in `transpilePackages`

**What happens:** `apps/www/next.config.js` sets `transpilePackages: ["jsoncrack"]`, while the workspace package is named `jsoncrack-react` (`packages/jsoncrack-react/package.json`).
**Why it's wrong:** The intended transpilation config does not apply to the actual package; it relies on published `dist/` instead.
**Do this instead:** Reference `jsoncrack-react` in `transpilePackages` if source transpilation is required, or keep the built `dist/` contract and remove the stale entry.

### Reaching into DOM for viewport state

**What happens:** `useGraph.ts`, `search.ts`, and `GraphView/index.tsx` query global DOM selectors/classes rather than using refs or component APIs.
**Why it's wrong:** Couples view logic to `reaflow`/`react-zoomable-ui` markup and breaks on structure changes or multiple canvases.
**Do this instead:** Use `JSONCrackRef` (`centerView`, `focusFirstNode`, zoom methods) and explicit callbacks/refs exposed by `packages/jsoncrack-react/src/JSONCrackComponent.tsx`.

### Two parallel JSON parsing entry points

**What happens:** `apps/www/src/store/useFile.ts` calls `contentToJson` (format-aware) while the graph package re-parses JSON text with `parseGraph` (`jsonc-parser`).
**Why it's wrong:** Work is duplicated on each edit (parse once for normalization, again for graph), and parse error semantics differ (`contentToJson` throws/clears; `parseGraph` returns partial nodes + errors).
**Do this instead:** Pass parsed data or the shared parse result through the state layer where possible, and surface `parseGraph` errors consistently.

## Error Handling

**Strategy:** Client-side try/catch with user-facing toasts/error state; parsing clears or annotates instead of crashing.

**Patterns:**
- Editor parse errors caught in `useFile.setContents` (`apps/www/src/store/useFile.ts:100`), set into `error` state from `jsonc-parser` snippets or message, and shown in `BottomBar`.
- Format conversions reject with a message string (`apps/www/src/lib/utils/jsonAdapter.ts`); converter pages render an error icon on rejection (`ToolPage.tsx`).
- Diff runtime returns discriminated outcome unions (`result` / `parse-error` / `timeout` / `diff-error` / `cancelled`) and enforces per-stage timeouts (`apps/www/src/features/diff/runtime.ts`); reducer maps them to typed `DiffError`.
- Graph limit exceeded is a first-class state (`aboveSupportedLimit`) with `renderNodeLimitExceeded`/`NotSupported`.
- Remote URL fetch failure toasts "Failed to fetch document from URL!" and clears content (`useFile.fetchUrl`).
- Error boundary pages: `apps/www/src/pages/404.tsx`, `apps/www/src/pages/_error.tsx`.

## Cross-Cutting Concerns

**Logging:** `console.error`/`console.warn`/`console.log` only; no structured logger. Analytics events via `nextjs-google-analytics` (`gaEvent`) gated by `NEXT_PUBLIC_GA_MEASUREMENT_ID`.

**Validation:** `jsonc-parser` for JSON/JSONC (with optional JSON Schema diagnostics via Monaco `jsonDefaults`), `js-yaml`/`fast-xml-parser`/`json-2-csv` for other formats, `parseStrictJson` for diff inputs (strict JSON only). Node/edge caps guard rendering.

**Authentication:** None. Static site and local-only VS Code extension; no accounts, no server session.

**Theming:** Mantine theme + custom `brightBlue` palette in `apps/www/src/pages/_app.tsx`; `styled-components` light/dark themes in `apps/www/src/constants/theme.ts`; diff canvas theme tokens in `packages/jsoncrack-react/src/theme.ts` and `packages/jsoncrack-react/src/components/nodeStyles.ts`.

**Internationalization / SEO:** English only; per-page `generateNextSeo` from `apps/www/src/constants/seo.ts`; sitemap via `apps/www/next-sitemap.config.js` (excludes `/widget`).

**Build & CI:** `pnpm turbo run lint` + `build` on PRs (`.github/workflows/pull-request.yml`); static `apps/www/out` deployed to GitHub Pages (`.github/workflows/deploy.yml`); Docker/nginx alternative in `apps/www/Dockerfile`, `apps/www/nginx.conf`.

---

*Architecture analysis: 2026-12-26*
