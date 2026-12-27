---
last_mapped_commit: 194b20a68c2fbcf82e72b6ccf013319bc8d1eb54
last_mapped_at: 2026-12-26
---
# Codebase Concerns

**Analysis Date:** 2026-12-26

## Tech Debt

**Duplicated, partially dead graph stack with an unsafe legacy renderer:**
- Issue: `apps/www/src/features/editor/views/GraphView/CustomNode/TextRenderer.tsx` still constructs raw HTML with `dangerouslySetInnerHTML`. The surrounding `CustomNode`, `CustomEdge`, `jsonParser`, and graph utilities were superseded by `packages/jsoncrack-react/src/*`, but the old files remain in the tree. The copies have already diverged: the package parser collects `ParseError`s and has an SSR fallback, while `apps/www/src/features/editor/views/GraphView/lib/jsonParser.ts` and `apps/www/src/features/editor/views/GraphView/lib/utils/calculateNodeSize.ts` do not.
- Files: `apps/www/src/features/editor/views/GraphView/CustomNode/TextRenderer.tsx`, `apps/www/src/features/editor/views/GraphView/CustomNode/index.tsx`, `apps/www/src/features/editor/views/GraphView/CustomNode/ObjectNode.tsx`, `apps/www/src/features/editor/views/GraphView/CustomNode/TextNode.tsx`, `apps/www/src/features/editor/views/GraphView/CustomEdge/index.tsx`, `apps/www/src/features/editor/views/GraphView/lib/jsonParser.ts`, `apps/www/src/features/editor/views/GraphView/lib/utils/calculateNodeSize.ts`, `apps/www/src/features/editor/views/GraphView/lib/utils/getChildrenEdges.ts`, `apps/www/src/features/editor/views/GraphView/lib/utils/getOutgoers.ts`, `packages/jsoncrack-react/src/parser.ts`, `packages/jsoncrack-react/src/components/TextRenderer.tsx`
- Impact: Two parsing/rendering implementations must be kept in sync; future imports can reintroduce DOM-measurement differences, stale parser behavior, or the unsafe HTML sink. `apps/www/src/features/editor/views/TreeView/Value.tsx` still imports the legacy renderer, so it is not fully isolated from the rest of the app.
- Fix approach: Delete the unused legacy graph files and migrate `TreeView/Value.tsx` to the package renderer (or a safe JSX-only local renderer). Keep `packages/jsoncrack-react/src/parser.ts` and `packages/jsoncrack-react/src/diff/*` as the single source of truth.

**Large, mixed-responsibility modules:**
- Issue: Several core modules combine parsing, layout, rendering, and browser side effects in files of 400-700 lines: `packages/jsoncrack-react/src/JSONCrackComponent.tsx` (449 lines), `packages/jsoncrack-react/src/diff/graph.ts` (420), `packages/jsoncrack-react/src/diff/compare.ts` (404), `apps/www/src/features/diff/styles.ts` (714), and `apps/www/src/lib/utils/json2go.js` (421). `JSONCrackComponent.tsx` also owns parsing effects, cache keys, auto-fit timers, viewport APIs, and canvas rendering.
- Files: `packages/jsoncrack-react/src/JSONCrackComponent.tsx`, `packages/jsoncrack-react/src/diff/graph.ts`, `packages/jsoncrack-react/src/diff/compare.ts`, `apps/www/src/features/diff/styles.ts`, `apps/www/src/lib/utils/json2go.js`
- Impact: Changes to one concern can regress unrelated behavior, and these modules are difficult to unit test without a browser or full graph fixture.
- Fix approach: Extract pure parsing/mapping helpers, viewport/layout effects, and cache policy from `JSONCrackComponent.tsx`; split the diff styles by result/input/tree component; add focused tests around extracted pure functions.

**Build and runtime toolchain drift:**
- Issue: `apps/www/next.config.js` sets `transpilePackages: ["jsoncrack"]`, while the workspace package is named `jsoncrack-react` (`packages/jsoncrack-react/package.json`). The same config disables React strict mode and enables public production source maps. The VS Code app uses `react-scripts@5.0.1` and ESLint 8 while the web app and package use Next 16/Vite/ESLint 9. `apps/vscode` also has two build paths: the custom `scripts/build-non-split.js` rewired CRA build and the separate `webpack.config.js`.
- Files: `apps/www/next.config.js`, `packages/jsoncrack-react/package.json`, `apps/vscode/package.json`, `apps/vscode/scripts/build-non-split.js`, `apps/vscode/webpack.config.js`, `package.json`
- Impact: Tooling fixes and lint rules do not apply consistently; config changes silently stop taking effect; strict-mode bugs and production source exposure are hidden.
- Fix approach: Change the transpile target to `jsoncrack-react`, re-enable strict mode, disable or private-upload source maps, and standardize the VS Code build on one maintained toolchain (Vite or a single webpack pipeline).

**Documented Node/pnpm requirements do not match enforcement:**
- Issue: `package.json` requires Node `>=24` and pnpm `10.20.0`, while `CONTRIBUTING.md` says Node 18+ and allows npm/yarn. `apps/www/Dockerfile` pins `pnpm@10.10.0` and `node:24.10.0-alpine`; CI pins Node 24.10.0 and pnpm 10.20.0.
- Files: `package.json`, `CONTRIBUTING.md`, `apps/www/Dockerfile`, `.github/workflows/pull-request.yml`, `.github/workflows/deploy.yml`
- Impact: Contributors following the guide hit `engine-strict=true` failures or lockfile/tool version drift; Docker builds use a different package manager version than CI.
- Fix approach: Align documentation with `engines`/`packageManager`, use the same pnpm version in Docker and CI, and prefer Corepack in the Dockerfile.

**No automated dependency/security update gate:**
- Issue: Neither workflow runs a test script, dependency audit, or security scanning; no Dependabot/Renovate configuration is present under `.github/`. The repository carries older pinned runtime packages such as `jq-web@0.5.1`, `json-schema-faker@0.5.9`, `gofmt.js@0.0.2`, and `react-scripts@5.0.1` across `package.json`/`pnpm-lock.yaml`.
- Files: `.github/workflows/pull-request.yml`, `.github/workflows/deploy.yml`, `package.json`, `apps/www/package.json`, `apps/vscode/package.json`, `packages/jsoncrack-react/package.json`, `pnpm-lock.yaml`
- Impact: Vulnerable or abandoned transitive dependencies can remain unnoticed, especially for the client-side parser/WASM/conversion stack.
- Fix approach: Add `pnpm audit --prod` (with a documented allowlist for accepted findings), enable Dependabot or Renovate, and add a scheduled dependency review job.

**Repository contains large archival artifacts:**
- Issue: `archive/json-diff-ai-sessions/` is about 10 MB and contains 108 tracked files, including compressed session transcripts and a PDF under `docs/homework/`. There is no Git LFS configuration. This is separate from the runnable application and adds clone/review noise.
- Files: `archive/json-diff-ai-sessions/`, `docs/homework/`, `.gitignore`
- Impact: Larger clones, slower searches, and archival material can be mistaken for production code or expose local development details.
- Fix approach: Keep only durable specs/fixtures in the tracked tree; move raw session archives to an external store or Git LFS, and document retention rules.

## Known Bugs

**Search crashes on quotes, brackets, or malformed CSS selector input:**
- Symptoms: `useFocusNode` interpolates the user's debounced search text directly into `document.querySelectorAll("span[data-key*='${debouncedValue}' i]")`. Searching for `O'Brien`, a key containing `]`, or a lone quote produces an invalid selector and an uncaught `DOMException` inside the effect. Pressing Enter while `nodeCount` is zero also computes `(current + 1) % 0`, producing `NaN`.
- Files: `apps/www/src/hooks/useFocusNode.ts:14-43`, `apps/www/src/features/editor/Toolbar/SearchInput.tsx:9-29`
- Trigger: Open the editor, type a search term containing `'` or `]`, wait for the 600 ms debounce; or press Enter with no matches.
- Fix approach: Escape values with `CSS.escape` or avoid CSS selectors entirely by reading `data-key` attributes and filtering with a `Set`/string comparison. Guard `skip` when `nodeCount === 0` and add a regression test for quotes/brackets.

**Clearing the text editor does not update application state:**
- Symptoms: `setContents` spreads `...(contents && { contents })`, so an empty string is treated as “no value” and omitted from the Zustand update. Deleting all text in Monaco leaves the store, graph, export, and session state holding the previous content; the editor and store can diverge.
- Files: `apps/www/src/store/useFile.ts:100-126`, `apps/www/src/features/editor/TextEditor.tsx:82-91`
- Trigger: Select all editor content and delete it, then export or switch views.
- Fix approach: Test `contents !== undefined` instead of truthiness, preserve explicit empty content, and add a store test for the empty-string transition.

**Uppercase or unknown file extensions silently clear the graph:**
- Symptoms: `FullscreenDropzone` casts `name.split(".").pop()` directly to `FileFormat`; `ImportModal` does the same with `substring(lastIndex + 1)`. `.JSON` becomes `"JSON"` rather than `FileFormat.JSON` (`"json"`), and files without a recognized extension can also pass MIME-based drop validation. `contentToJson` has no fallback error for an unknown format and resolves `{}`; the resulting graph is empty and the invalid format may be persisted in `sessionStorage`.
- Files: `apps/www/src/features/editor/FullscreenDropzone.tsx:18-23`, `apps/www/src/features/modals/ImportModal/index.tsx:33-43`, `apps/www/src/store/useFile.ts:142-153`, `apps/www/src/lib/utils/jsonAdapter.ts:4-50`, `apps/www/src/enums/file.enum.ts:1-6`
- Trigger: Drop or import `DATA.JSON` (or a MIME-compatible file with a `.txt`/unknown extension).
- Fix approach: Normalize extensions with `toLowerCase()`, validate against a `FileFormat` allowlist, reject unsupported extensions with a visible error, and make `contentToJson` reject unknown formats instead of returning `{}`.

**Tree view throws when the shared JSON state is empty or invalid:**
- Symptoms: `TreeView` calls `JSON.parse(json)` during render with no guard. `useFile.clear()` sets `useJson` to `""`; if the user is in tree view and a URL fetch, format conversion, or other operation fails, the page throws and can unmount because there is no error boundary.
- Files: `apps/www/src/features/editor/views/TreeView/index.tsx:8-17`, `apps/www/src/store/useJson.ts:22-24`, `apps/www/src/store/useFile.ts:73-76`, `apps/www/src/store/useFile.ts:95-98`, `apps/www/src/store/useFile.ts:137-140`
- Trigger: Switch to Tree mode, trigger a failed import/conversion, or otherwise clear `useJson`.
- Fix approach: Parse inside a safe helper with an empty/error state, and add an application error boundary. Do not clear `useJson` to an unparseable string on transient fetch errors.

**Conversion and type-generation failures are reported as success:**
- Symptoms: `jsonToContent` catches errors, logs the full input payload to the console, and resolves the original JSON, so converter pages can show a green check while displaying unconverted input. `generateType` catches errors and returns `""`, so `TypegenWrapper` sets `contentHasError` to `false` and shows the green check for an empty result.
- Files: `apps/www/src/lib/utils/jsonAdapter.ts:54-103`, `apps/www/src/lib/utils/generateType.ts:4-22`, `apps/www/src/layout/ConverterLayout/ToolPage.tsx:30-44`, `apps/www/src/layout/TypeLayout/TypegenWrapper.tsx:28-41`
- Trigger: Paste malformed CSV/XML/YAML, non-tabular JSON for CSV export, or input rejected by `json_typegen_wasm`.
- Fix approach: Let conversion functions reject with user-safe messages, never log raw user payloads, and render an explicit error state instead of a success icon. Add error-path tests for each converter.

**Async type/schema operations have unhandled rejections and stale-result races:**
- Symptoms: `TypeModal` wraps `transformer(...).then(setType)` and dynamic imports in `try/catch`; promise rejections are not caught by that `try/catch` and can become unhandled rejections. Rapidly changing the selected language can let an older request overwrite a newer result. `json-schema.tsx` awaits `JSONSchemaFaker.resolve` without a `try/catch`. `ToolPage` and `TypegenWrapper` also launch uncancelled async conversions on every keystroke.
- Files: `apps/www/src/features/modals/TypeModal/index.tsx:73-90`, `apps/www/src/pages/tools/json-schema.tsx:39-48`, `apps/www/src/layout/ConverterLayout/ToolPage.tsx:30-44`, `apps/www/src/layout/TypeLayout/TypegenWrapper.tsx:28-41`
- Trigger: Open Generate Types, switch language repeatedly or paste malformed JSON; enter an unsupported JSON Schema in the schema tool; type quickly in a converter.
- Fix approach: Use an async effect with a cancellation flag or request id, catch all promise rejections, show loading/error states, and ignore stale completions.

**Type generator pages emit the wrong canonical URL:**
- Symptoms: All type pages live under `apps/www/src/pages/type/*.tsx`, but `TypegenWrapper` builds `canonical` as `https://jsoncrack.com/converter/${from}-to-${to}`. The canonical points at non-existent converter routes.
- Files: `apps/www/src/layout/TypeLayout/TypegenWrapper.tsx:43-51`, `apps/www/src/pages/type/`
- Trigger: Inspect the `<link rel="canonical">` on `/type/json-to-go` or any `/type/*` page.
- Fix approach: Build the canonical path from `/type/${from}-to-${to}` and add a route-level assertion to the build/SEO test.

**JSON path display does not escape quoted or backslash-containing keys:**
- Symptoms: Both node modals wrap each string segment in double quotes while building a path. A key such as `a"b` or `a\\b` produces an ambiguous/invalid JSONPath string, and the generated path cannot be reused reliably.
- Files: `apps/www/src/features/modals/NodeModal/index.tsx:22-27`, `apps/vscode/src/components/NodeModal.tsx:25-29`
- Trigger: Open the node modal for an object containing a key with `"` or `\`.
- Fix approach: Use a shared JSONPath formatter that escapes `\` and `"` (or uses bracket notation with proper escaping) and test keys containing quotes, backslashes, empty strings, and numeric-looking strings.

**Clipboard export can report success without writing anything:**
- Symptoms: `await navigator.clipboard?.write([...])` is followed by a success toast even when `navigator.clipboard` is unavailable. The optional chain short-circuits to `undefined`, which resolves normally.
- Files: `apps/www/src/features/modals/DownloadModal/index.tsx:92-103`
- Trigger: Use a browser/context without the Clipboard API (for example, insecure context or denied capability), then choose Copy image.
- Fix approach: Explicitly check for `navigator.clipboard?.write` and `ClipboardItem`, fail with an explanatory toast if unavailable, and only show success after the write resolves.

## Security Considerations

**Latent stored-XSS sink in legacy graph renderer:**
- Risk: `apps/www/src/features/editor/views/GraphView/CustomNode/TextRenderer.tsx:15-30` interpolates a URL match directly into an `<a>` string and passes it to `dangerouslySetInnerHTML`. The URL regex ends with `(/.*)?`, which accepts quotes and angle brackets after a slash; a payload such as `https://example.com/"><img src=x onerror=alert(1)>` matches and would be injected as HTML. Current `GraphView` renders `JSONCrack` from `packages/jsoncrack-react` (safe JSX renderer), and `TreeView/Value.tsx` currently wraps values in `JSON.stringify(...)`, which prevents the regex from matching; the sink is therefore a latent rather than currently proven live path.
- Files: `apps/www/src/features/editor/views/GraphView/CustomNode/TextRenderer.tsx:13-31`, `apps/www/src/features/editor/views/GraphView/index.tsx:81-94`, `apps/www/src/features/editor/views/TreeView/Value.tsx:30-41`, `packages/jsoncrack-react/src/components/TextRenderer.tsx:20-37`
- Current mitigation: Live graph rendering uses the package's JSX-based link renderer; no direct untrusted HTML is inserted there.
- Recommendations: Remove the legacy renderer and migrate `TreeView/Value.tsx` to the safe package component. Add a lint rule or review rule banning `dangerouslySetInnerHTML` for user-derived strings.

**Unrestricted client-side URL fetching from query parameters and import input:**
- Risk: `checkEditorSession` treats any URL-like `?json=` value as a URL and immediately calls `fetch`; `ImportModal` accepts an arbitrary URL from a text field. Neither path checks `res.ok`, content type, response size, timeout, or private/loopback destinations. The feature can make a visitor's browser issue requests to attacker-chosen or internal network endpoints, and a large response can freeze or exhaust the tab.
- Files: `apps/www/src/store/useFile.ts:61-65`, `apps/www/src/store/useFile.ts:129-145`, `apps/www/src/pages/editor.tsx:73-75`, `apps/www/src/pages/widget.tsx:45-48`, `apps/www/src/features/modals/ImportModal/index.tsx:18-32`
- Current mitigation: Browser CORS normally prevents reading cross-origin responses, and the product documents `?json=` as a feature (`apps/www/src/pages/docs.tsx:60-72`).
- Recommendations: Restrict schemes to `https`, require explicit user confirmation for untrusted URLs, reject localhost/private hostnames where feasible, check `res.ok` and `Content-Type`, enforce `Content-Length`/streamed byte limits, and use `AbortController` with a timeout. Consider a proxy only if server-side fetching is required.

**Production source maps are publicly emitted:**
- Risk: `productionBrowserSourceMaps: true` publishes full application source maps. The generated `apps/www/out` contains 407 `.map` files totaling roughly 45 MB, exposing source structure, comments, and implementation details to any visitor.
- Files: `apps/www/next.config.js:8-12`, `apps/www/out/_next/static/`
- Current mitigation: None; source maps are served with the static export.
- Recommendations: Set `productionBrowserSourceMaps` to `false` for public deployments, or upload maps to a private error-tracking service and exclude them from the deployed artifact.

**No HTTP security headers on the web deployment path:**
- Risk: `apps/www/nginx.conf` defines only route fallbacks and does not set CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS, or a deliberate `frame-ancestors` policy. `apps/www/next.config.js` also has no header configuration (and static export cannot apply Next runtime headers). The widget needs controlled framing, but the rest of the site should not inherit an unrestricted default.
- Files: `apps/www/nginx.conf:1-17`, `apps/www/next.config.js:8-34`, `apps/www/src/pages/_document.tsx:33-43`
- Current mitigation: None observed in the checked-in server config.
- Recommendations: Add headers at the edge/CDN and/or Nginx. Use a CSP compatible with the app's WASM/worker/CDN needs (ideally self-hosted assets), `X-Content-Type-Options: nosniff`, a strict `Referrer-Policy`, and explicit `frame-ancestors` rules for `/widget` versus the rest of the site.

**Widget message handling trusts all origins and uses wildcard target origin:**
- Risk: `widget.tsx` registers `window.addEventListener("message", ...)` without checking `event.origin` or `event.source`. Any window that can reference the iframe can replace its JSON content and options; the page also calls `window.parent.postMessage(..., "*")`. The docs describe the widget as embeddable, so framing is intentional, but message authority is not bounded.
- Files: `apps/www/src/pages/widget.tsx:45-72`, `apps/www/src/pages/docs.tsx:86-147`
- Current mitigation: The payload is rendered through React/package components, and no credentials are sent by the message handler.
- Recommendations: Verify `event.source === window.parent`, validate message shape/types, and define an allowlist or signed/configured parent origin instead of accepting every origin. Avoid wildcard `postMessage` where a specific target origin can be used.

**Environment files are tracked and `.gitignore` does not ignore `.env*`:**
- Risk: Git tracks `apps/www/.env`, `apps/www/.env.development`, and `apps/vscode/.env`. Their contents were not inspected during this audit. If any file contains a secret or private endpoint, it is permanently present in repository history.
- Files: `apps/www/.env`, `apps/www/.env.development`, `apps/vscode/.env`, `.gitignore`
- Current mitigation: Unknown; no `.env` pattern is present in `.gitignore`.
- Recommendations: Add `.env`, `.env.*`, and appropriate `!.env.example` rules, untrack the files, provide an `.env.example` with non-secret defaults, and rotate credentials if any were committed.

**VS Code webview CSP is weak and the nonce is ineffective:**
- Risk: The webview CSP allows `script-src 'unsafe-eval' 'unsafe-inline'` alongside a nonce; because `'unsafe-inline'` is present, the nonce does not meaningfully restrict injected scripts. The nonce itself is generated with `Math.random` rather than a cryptographic source. The extension renders file content in the webview, so a future rendering regression would have a permissive CSP to exploit.
- Files: `apps/vscode/ext-src/webview.ts:39-61`, `apps/vscode/ext-src/webview.ts:66-73`
- Current mitigation: The webview only loads local bundled assets and React escapes rendered text.
- Recommendations: Remove `'unsafe-inline'` and avoid `'unsafe-eval'` if the production bundle permits; include the nonce in `script-src 'nonce-...'`; generate nonces with `crypto.randomBytes`; keep `default-src` and `connect-src` minimal.

**Monaco is loaded from a third-party CDN with remote schema requests enabled:**
- Risk: `TextEditor` configures Monaco to load from `https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.52.2/min/vs` without an integrity check, while other Monaco consumers use the default `@monaco-editor/react` loader. `enableSchemaRequest: true` lets the language service fetch URLs supplied in user JSON `$schema` fields, creating an unexpected network-request path for pasted content. A compromised CDN or unavailable CDN breaks the editor or can execute script in the page.
- Files: `apps/www/src/features/editor/TextEditor.tsx:8-12`, `apps/www/src/features/editor/TextEditor.tsx:36-52`, `apps/www/src/pages/tools/json-schema.tsx:22-37`, `apps/www/src/layout/ConverterLayout/ToolPage.tsx:4`, `apps/www/src/layout/TypeLayout/TypegenWrapper.tsx:4`, `apps/www/src/features/modals/SchemaModal/index.tsx:4`
- Current mitigation: The CDN URL is version-pinned; no SRI is configured.
- Recommendations: Bundle/self-host Monaco and its workers, remove `enableSchemaRequest` for untrusted input or restrict schema URLs to an explicit allowlist, and add CSP directives for the self-hosted assets.

**User JSON is persisted in `sessionStorage` and logged in error paths:**
- Risk: `useFile.setContents` writes full editor content to `sessionStorage` for inputs under 80,000 characters. `jsonToContent` logs the complete JSON payload to the console on conversion failure. Sensitive pasted data can therefore remain readable by other scripts in the tab or leak into browser logs/support captures.
- Files: `apps/www/src/store/useFile.ts:114-118`, `apps/www/src/lib/utils/jsonAdapter.ts:99-102`
- Current mitigation: Data is not sent to an application server in the normal editor flow, and `sessionStorage` is tab-scoped.
- Recommendations: Avoid logging raw payloads; log only error type/field counts. Make persistence opt-in or clearly disclosed, limit what is stored, and treat the legacy XSS sink as higher priority because any XSS can read `sessionStorage`.

## Performance Bottlenecks

**Full parsing and DOM measurement happen before the node limit is enforced:**
- Problem: `JSONCrackComponent` calls `parseGraph(jsonText)` on the entire input before checking `parsedGraph.nodes.length > maxRenderableNodes`. During `parseGraph`, `calculateNodeSize` creates, appends, measures, and removes a temporary DOM element for each uncached node. The limit therefore protects only canvas rendering, not parsing, memory allocation, or DOM measurement.
- Files: `packages/jsoncrack-react/src/JSONCrackComponent.tsx:228-286`, `packages/jsoncrack-react/src/parser.ts:24-219`, `packages/jsoncrack-react/src/utils/calculateNodeSize.ts:31-82`
- Cause: Traversal and sizing are eager and unconditional; the render-limit check occurs after all work completes.
- Improvement path: Count nodes during traversal and abort early once the limit is crossed; skip DOM measurement after the cutoff; replace per-node DOM measurement with an offscreen canvas or batched measurement pass.

**Diff graph mapping and node sizing run on the main thread after the worker finishes:**
- Problem: The comparison worker only parses/compares and returns the full `DiffModel`. `useDiffComparison` then calls `mapDiffToGraph(outcome.model)` on the main thread, builds every node/edge (including `calculateNodeSize` DOM measurements), and only then checks `nodeCount > maxRenderableNodes`. The 10-second timeout covers worker stages only, not this main-thread expansion.
- Files: `apps/www/src/features/diff/diff.worker.ts:18-44`, `apps/www/src/features/diff/useDiffComparison.ts:64-114`, `apps/www/src/features/diff/runtime.ts:103-108`, `packages/jsoncrack-react/src/diff/graph.ts:167-374`
- Cause: Graph mapping and limit evaluation are outside the worker and have no cancellation/cost budget.
- Improvement path: Compute an estimated model/node/row count in the worker before returning, cap model size and input bytes there, and move graph mapping (or at least counting/sizing) into the worker. Abort mapping as soon as the configured limit is exceeded.

**Node limit counts graph nodes, not rows or model nodes:**
- Problem: `Objects` are collapsed into a single graph node with one row per scalar property (`createObjectNode`), while `DiffTreeView` can recursively render every `model.nodes` entry. A wide object with tens of thousands of scalar keys can produce one graph node (passing `maxRenderableNodes`) but thousands of rows and tree DOM nodes, causing long layout/DOM work and potential freezes.
- Files: `packages/jsoncrack-react/src/diff/graph.ts:296-330`, `packages/jsoncrack-react/src/diff/compare.ts:130-350`, `apps/www/src/features/diff/DiffTreeView.tsx:69-105`, `apps/www/src/features/diff/DiffResult.tsx:96-215`
- Cause: The limit is based on `graph.nodes.length` only; tree rendering is unvirtualized and recursive.
- Improvement path: Count total model nodes and row counts, enforce separate limits for graph nodes/rows and tree nodes, and virtualize/collapse large tree branches.

**Heavy transformations run synchronously on the UI thread with no cancellation:**
- Problem: `jq-web` queries (`useJsonQuery`), `json_typegen_wasm`, `json2go`/`gofmt.js`, JSONPath evaluation, JSON Schema Faker, and CSV/XML/YAML converters all run in the page's main thread. There is no worker, timeout, or cancellation path for these operations.
- Files: `apps/www/src/hooks/useJsonQuery.ts:14-25`, `apps/www/src/lib/utils/generateType.ts:4-21`, `apps/www/src/features/modals/JPathModal/index.tsx:16-26`, `apps/www/src/pages/tools/json-schema.tsx:39-48`, `apps/www/src/lib/utils/jsonAdapter.ts:4-103`
- Cause: Dynamic imports reduce bundle size but do not move CPU work off the main thread.
- Improvement path: Run large transforms in dedicated workers with progress/cancel messages, impose input byte limits, and debounce expensive work; use abortable requests for user-triggered queries.

**Advertised file-size limits are not enforced:**
- Problem: The editor says `(Max file size: 300 KB)` and the FAQ says approximately 300 KB, but the dropzones do not set `maxSize`, the import modal does not check `file.size`, and URL fetches do not cap response size. Only `sessionStorage` persistence checks `contents.length < 80_000`.
- Files: `apps/www/src/features/editor/FullscreenDropzone.tsx:13-56`, `apps/www/src/features/modals/ImportModal/index.tsx:68-84`, `apps/www/src/store/useFile.ts:114-117`, `apps/www/src/data/faq.json:27-29`, `apps/www/src/features/diff/DiffInputPanel.tsx:58-85`
- Cause: UI copy and persistence thresholds are not connected to validation.
- Improvement path: Define explicit byte limits for editor, diff inputs, URL downloads, and converters; enforce them with `Dropzone maxSize`, `File.size`, `Content-Length`, and streamed reads; show deterministic errors before parsing.

## Fragile Areas

**Docker/Nginx static routing is incomplete for exported pages:**
- Files: `apps/www/nginx.conf:1-17`, `apps/www/Dockerfile:1-29`, `README.md:155-169`, `apps/www/package.json`
- Why fragile: `next export` emits extensionless routes as files such as `apps/www/out/diff.html`, `converter/*.html`, `type/*.html`, `tools/json-schema.html`, and `legal/*.html`. Nginx only maps `/editor`, `/widget`, and `/docs`; requests to `/diff`, `/converter/...`, `/type/...`, `/tools/...`, or `/legal/...` are not explicitly resolved to their `.html` files. The Dockerfile's dependency stage copies only `package.json` and `pnpm-lock.yaml` in a pnpm workspace and pins pnpm 10.10.0, so it only works if the compose build context explicitly points at the repository root and still omits the workspace manifests from the dependency stage. The README's documented workflow starts in `apps/www`, whose directory does not contain the root lockfile.
- Safe modification: Before changing Docker/web deployment, run a container smoke test covering `/`, `/editor`, `/diff`, `/widget`, `/docs`, `/converter/json-to-yaml`, `/type/json-to-go`, `/tools/json-schema`, and `/legal/privacy`. Add `try_files $uri $uri.html $uri/ =404` (or explicit locations) and align the Docker build context/workspace copy steps and pnpm version.
- Test coverage: No Docker/Nginx smoke test exists.

**Global DOM queries can target the wrong graph in multi-instance or embedded layouts:**
- Files: `packages/jsoncrack-react/src/JSONCrackComponent.tsx:132-145`, `apps/www/src/features/editor/views/GraphView/stores/useGraph.ts:37-58`, `apps/www/src/features/editor/views/GraphView/index.tsx:41-51`
- Why fragile: `document.querySelector("g[id$='node-1']")`, `document.querySelector(".jsoncrack-canvas")`, and `document.querySelectorAll(...)` are document-global rather than scoped to a component root. Multiple canvases, widget previews, or future split views can make zoom/center/focus operate on another graph.
- Safe modification: Keep a root ref per canvas and query within it; expose graph-scoped imperative methods instead of using global selectors. Add tests with two rendered canvases.
- Test coverage: No component tests cover multiple instances or viewport focus.

**Recursive JSON traversal and diffing have no depth guard:**
- Files: `packages/jsoncrack-react/src/parser.ts:24-213`, `packages/jsoncrack-react/src/diff/compare.ts:130-350`, `apps/www/src/features/diff/DiffTreeView.tsx:69-105`
- Why fragile: Deeply nested JSON can cause call-stack overflows or long recursive render chains. The editor catches parser exceptions at the component boundary, but the tree view and some conversion paths do not consistently guard their parse/traverse steps.
- Safe modification: Add a documented maximum depth, use iterative traversal for graph mapping/counting, and surface a deterministic “input too deeply nested” error before rendering. Test with deeply nested arrays/objects at and above the limit.
- Test coverage: Only moderate-depth fixtures exist; no depth-limit test is present.

**Unvalidated environment limit can disable all rendering:**
- Files: `apps/www/src/constants/graph.ts:6`, `apps/www/src/features/diff/DiffPage.tsx:23`, `apps/www/src/features/editor/views/GraphView/index.tsx:68`
- Why fragile: `SUPPORTED_LIMIT = +(process.env.NEXT_PUBLIC_NODE_LIMIT as string)` coerces an empty string to `0`; `Number.isFinite(0)` is true, so the fallback to 1500 is not used and every graph/diff is treated as over the limit. Other malformed values behave differently between editor and diff consumers.
- Safe modification: Parse the env value once with a positive-integer validator and use a single shared constant/fallback. Add config validation to the build or a small unit test.
- Test coverage: No environment/config validation test.

**No application error boundary:**
- Files: `apps/www/src/pages/_app.tsx:71-120`, `apps/www/src/pages/_error.tsx:1-37`, `apps/www/src/features/editor/views/TreeView/index.tsx:12-27`
- Why fragile: Render and effect exceptions (for example, malformed search selectors or `JSON.parse("")`) propagate to React with no recovery boundary; a single bad input or error can blank the whole page instead of showing a contained error state.
- Safe modification: Wrap route content in an error boundary with a reset action, and ensure editor/diff panels guard their own parsing paths.
- Test coverage: No error-boundary or malformed-input tests.

## Scaling Limits

**Editor graph limit is a post-parse graph-node budget, not an input/memory budget:**
- Current capacity: `maxRenderableNodes` defaults to `1500` (`packages/jsoncrack-react/src/JSONCrackComponent.tsx:80`) and is configurable through `NEXT_PUBLIC_NODE_LIMIT` (`apps/www/src/constants/graph.ts:6`). The parser still traverses and sizes the full JSON before checking the limit.
- Limit: Large inputs can exhaust memory or freeze the tab before the limit is reached; wide objects can contain far more rows than graph nodes while staying under 1500 nodes. The advertised 300 KB/FAQ limit is not enforced.
- Scaling path: Add byte/depth/model-node/row limits, count during traversal, abort early, and use worker-side size estimation before rendering.

**Diff runtime protects only worker stages:**
- Current capacity: Each worker phase (`before`, `after`, `diff`) has a 10-second timeout in `apps/www/src/features/diff/runtime.ts:4-107`; the input strings are structured-cloned to the worker and the full model is structured-cloned back.
- Limit: Inputs just under the timeout can still produce a very large model, and post-worker `mapDiffToGraph`/tree rendering has no timeout or byte cap. Peak memory includes both copies plus graph nodes. There is no per-message payload cap or streaming/chunked comparison.
- Scaling path: Cap input bytes and model nodes in the worker, transfer only a compact result, map/count in a worker, and report memory/size errors before cloning large models.

**Main-thread WASM and conversion libraries scale poorly with large inputs:**
- Current capacity: `jq-web`, `json_typegen_wasm`, `json-2-csv`, `fast-xml-parser`, `js-yaml`, and `JSONSchemaFaker` operate on the UI thread; `useFile` debounces updates but does not cancel work.
- Limit: Large JSON/XML/CSV/YAML files or broad JSONPath expressions block interaction for the duration of the operation; there is no progress UI, timeout, or worker isolation.
- Scaling path: Move CPU-heavy work into workers, cap input size/depth, add cancellation and timeouts, and return concise structured errors.

## Dependencies at Risk

**Legacy CRA/React-scripts toolchain in the VS Code extension:**
- Risk: `apps/vscode/package.json` uses `react-scripts@5.0.1` with ESLint 8 and a `rewire`-based custom build script to disable source maps, code splitting, and a module-scope plugin. This toolchain is far behind the web/package workspaces and depends on internals of `react-scripts`.
- Impact: Node/React upgrades, security patches, and build debugging become difficult; a future `react-scripts` change can break the extension build. The custom React alias in `apps/vscode/scripts/build-non-split.js:23-29` is a workaround for duplicate React resolution in the workspace.
- Migration plan: Move the webview build to Vite or a maintained webpack config shared with `packages/jsoncrack-react`, remove `rewire`, and verify the packaged `.vsix` in CI.

**Runtime CDN dependency for Monaco editor:**
- Risk: `apps/www/src/features/editor/TextEditor.tsx:8-12` loads Monaco from cdnjs; other pages rely on the loader's default CDN. The version is not represented in `pnpm-lock.yaml` as a bundled dependency, and no SRI is used.
- Impact: CDN outage blocks editing/conversion tools; CDN compromise can execute code in the origin; offline/self-hosted deployments fail.
- Migration plan: Add `monaco-editor` as a workspace dependency, bundle workers with Vite/Next, and configure `@monaco-editor/react` to resolve local assets.

**Older runtime parser/converter dependencies lack an audit cadence:**
- Risk: `jq-web@0.5.1`, `json-schema-faker@0.5.9`, `gofmt.js@0.0.2`, `json-2-csv@5.5.10`, `jsonpath-plus@10.3.0`, and `fast-xml-parser@5.3.4` process untrusted input, often in the browser. `jsonpath-plus` includes an expression evaluator; parser/validator dependencies are high-value targets for malformed-input bugs. The workflows do not run an advisory check.
- Impact: A parser DoS or bypass can freeze the tab or produce incorrect output; vulnerable transitive packages may go unnoticed.
- Migration plan: Establish an audit/update cadence, pin patched versions, and add fuzz/property tests for malformed JSON/XML/YAML/CSV/JSONPath inputs.

## Missing Critical Features

**No crash containment or user-facing recovery for editor/diff failures:**
- Problem: There is no React error boundary (`apps/www/src/pages/_app.tsx` renders the app directly), and several parse/effect paths throw. A malformed search selector, empty tree input, or unexpected renderer error blanks the application instead of preserving the user's data with a retry/reset panel.
- Blocks: Safe handling of untrusted/oversized inputs and reliable recovery from browser/WASM failures.

**No enforced input limits or cancellation controls for expensive operations:**
- Problem: The UI advertises limits, but only graph-node count is checked, and only after full parsing. File inputs, URL responses, diff text, jq queries, type generation, schema fuzzing, and JSONPath expressions have no consistent byte/depth limit or cancel button.
- Blocks: Reliable behavior on large or adversarial inputs and predictable memory/CPU usage on low-end devices.

**No test, audit, or deployment-smoke gate in CI:**
- Problem: `.github/workflows/pull-request.yml` runs lint/build only; `.github/workflows/deploy.yml` runs build/deploy only. The single Node test file is not wired into any package script, and the Docker/Nginx path has no smoke test.
- Blocks: Regression protection for the editor, diff worker/runtime, converters, security-sensitive URL/message handling, and server configuration.

## Test Coverage Gaps

**Test runner is not wired into the workspace or CI:**
- What's not tested: The repository has one test file, `packages/jsoncrack-react/test/diff-model.test.mjs`, with 11 `test(...)` cases. It imports `../dist/diff.js` (generated output), but no workspace `package.json` defines a `test` script, `node --test` is not run in `.github/workflows/pull-request.yml`, and `dist` is not committed for consumers.
- Files: `packages/jsoncrack-react/test/diff-model.test.mjs`, `packages/jsoncrack-react/package.json`, `package.json`, `.github/workflows/pull-request.yml`
- Risk: The test suite is easy to skip and can test stale build output after source changes.
- Priority: High

**Diff runtime, worker, reducer, and graph mapping lack tests:**
- What's not tested: `runDiffComparison` timeout/cancel/worker-error behavior, `diff.worker.ts` parse-error/stage transitions, `diffComparisonReducer` stale-result transitions, `mapDiffToGraph`/`filterDiffGraph`/node-limit behavior, and `DiffTreeView` rendering.
- Files: `apps/www/src/features/diff/runtime.ts`, `apps/www/src/features/diff/diff.worker.ts`, `apps/www/src/features/diff/state.ts`, `apps/www/src/features/diff/useDiffComparison.ts`, `packages/jsoncrack-react/src/diff/graph.ts`, `apps/www/src/features/diff/DiffTreeView.tsx`
- Risk: Timeout, cancellation, stale-result, and wide-object regressions can ship without detection; the current suite exercises only the pure compare/visible model.
- Priority: High

**Editor/import/conversion security and error paths lack tests:**
- What's not tested: `useFile.setContents` empty-value behavior, session-storage restore/format validation, URL fetch status/size guards, file extension normalization, `jsonToContent`/`generateType` error propagation, `TextRenderer` URL escaping, and the legacy `dangerouslySetInnerHTML` renderer.
- Files: `apps/www/src/store/useFile.ts`, `apps/www/src/lib/utils/jsonAdapter.ts`, `apps/www/src/lib/utils/generateType.ts`, `apps/www/src/features/modals/ImportModal/index.tsx`, `apps/www/src/features/editor/FullscreenDropzone.tsx`, `apps/www/src/features/editor/views/GraphView/CustomNode/TextRenderer.tsx`, `apps/www/src/features/editor/views/TreeView/Value.tsx`
- Risk: Malicious URLs, XSS regressions, silent data loss, and conversion failures can go unnoticed; these are the highest-impact untested paths.
- Priority: High

**VS Code extension and deployment configuration lack tests:**
- What's not tested: `apps/vscode/ext-src/extension.ts` command/message flows, webview CSP/asset loading, `apps/vscode/ext-src/webview.ts`, `apps/www/nginx.conf` routing, and Docker image build/runtime.
- Files: `apps/vscode/ext-src/extension.ts`, `apps/vscode/ext-src/webview.ts`, `apps/vscode/scripts/build-non-split.js`, `apps/www/Dockerfile`, `apps/www/nginx.conf`
- Risk: Broken extension packaging, unsafe webview settings, or extensionless route 404s can reach deployment without CI feedback.
- Priority: Medium

**Pure UI and store behavior lacks tests:**
- What's not tested: `useFocusNode` selector escaping, `TreeView` empty/invalid JSON handling, `NodeModal` path escaping, `DownloadModal` clipboard fallback, `TypeModal` rejection/race handling, `ToolPage`/`TypegenWrapper` stale conversions, and `pages/tools/json-schema.tsx` error handling.
- Files: `apps/www/src/hooks/useFocusNode.ts`, `apps/www/src/features/editor/views/TreeView/index.tsx`, `apps/www/src/features/modals/NodeModal/index.tsx`, `apps/www/src/features/modals/DownloadModal/index.tsx`, `apps/www/src/features/modals/TypeModal/index.tsx`, `apps/www/src/layout/ConverterLayout/ToolPage.tsx`, `apps/www/src/layout/TypeLayout/TypegenWrapper.tsx`, `apps/www/src/pages/tools/json-schema.tsx`
- Risk: Small input-handling defects can crash or silently corrupt results for everyday JSON keys and malformed input.
- Priority: Medium

---

*Concerns audit: 2026-12-26*
