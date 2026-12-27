---
last_mapped_commit: 194b20a68c2fbcf82e72b6ccf013319bc8d1eb54
last_mapped_at: 2026-12-26
---
# Technology Stack

**Analysis Date:** 2026-12-26

## Languages

**Primary:**
- TypeScript 5.9.3 in the web app and shared library; 5.6.3 in the VS Code extension (`apps/www/package.json`, `apps/vscode/package.json`, `packages/jsoncrack-react/package.json`)
- JavaScript/Node for configuration and build scripts (`apps/www/next.config.js`, `apps/www/next-sitemap.config.js`, `apps/vscode/webpack.config.js`, `apps/vscode/scripts/build-non-split.js`)
- CSS through styled-components 6.3.8 in the web app, CSS Modules in the shared React package, and global stylesheets (`apps/www/src/constants/globalStyle.ts`, `packages/jsoncrack-react/src/JSONCrackStyles.module.css`)

**Secondary:**
- JSON, YAML, and XML for data fixtures, content, and CI configuration (`docs/specs/fixtures/`, `apps/www/src/data/`, `.github/workflows/`)

## Runtime

**Environment:**
- Node.js `>=24` for workspace tooling and builds (`package.json` engines)
- Node.js `24.10.0` in GitHub Actions and the Docker build (`/.github/workflows/pull-request.yml`, `/.github/workflows/deploy.yml`, `apps/www/Dockerfile`)
- Browser runtime for the statically exported Next.js web app; production does not run a Node.js server
- VS Code Extension Host `^1.86.0` for the extension (`apps/vscode/package.json`)

**Package Manager:**
- pnpm `10.20.0` (`package.json` `packageManager`, CI workflows)
- Workspace definition: `pnpm-workspace.yaml` (`apps/*`, `packages/*`)
- Lockfile: `pnpm-lock.yaml` present, lockfile version `9.0`
- Docker build uses `pnpm@10.10.0`, while the root manifest and CI use `pnpm@10.20.0` (`apps/www/Dockerfile`)

## Frameworks

**Core:**
- Next.js `16.1.6` with the Pages Router and static export (`apps/www/package.json`, `apps/www/next.config.js`, `apps/www/src/pages/`)
- React `19.2.4` and React DOM `19.2.4` across the web app, VS Code webview, and shared package; `jsoncrack-react` declares peer support for React `>=18`
- TypeScript `5.9.3` / `5.6.3` for strict type checking and declaration generation
- Mantine `8.3.14` in the web app and Mantine `7.16.2` in the VS Code webview for UI components
- Reaflow `5.4.1` and `react-zoomable-ui` `^0.11.0` for graph layout, SVG nodes/edges, pan, and zoom
- Zustand `^5.0.11` for client-side state stores (`apps/www/src/store/`, `apps/www/src/features/editor/views/GraphView/stores/`)
- styled-components `6.3.8` for web-app styling (`apps/www/src/pages/_app.tsx`, `apps/www/src/constants/theme.ts`)

**Testing:**
- Node.js built-in `node:test` with `node:assert/strict` in `packages/jsoncrack-react/test/diff-model.test.mjs`
- Tests import the built `packages/jsoncrack-react/dist/diff.js` and fixtures from `docs/specs/fixtures/`
- No Jest, Vitest, Playwright, or Cypress configuration or test script is present in workspace manifests

**Build/Dev:**
- Turborepo `^2.8.8` for task orchestration (`turbo.json`, `package.json`)
- Vite `^6.0.0` for the `jsoncrack-react` ESM library build (`packages/jsoncrack-react/vite.config.ts`)
- Webpack `^5.95.0` and `ts-loader` are configured for extension-host bundling in `apps/vscode/webpack.config.js` (`compile`, `watch`, and `package` scripts); the production `build` script uses `react-scripts` `^5.0.1` through `apps/vscode/scripts/build-non-split.js` for the webview and `tsc` for the extension host (`apps/vscode/package.json`, `apps/vscode/tsconfig.extension.json`)
- ESLint `^9.39.2` flat configs for the web app and shared package; ESLint `^8.20.0` legacy config for the VS Code extension
- Prettier `^3.8.1` in the web app/shared package and `^3.3.3` in the extension, with `@trivago/prettier-plugin-sort-imports`
- `@next/bundle-analyzer` `16.1.6` for optional bundle reports (`ANALYZE=true`)
- `next-sitemap` `^4.2.3` as the web app `postbuild` step (`apps/www/next-sitemap.config.js`)
- `nodemon` and `vsce` for VS Code extension development and packaging (`apps/vscode/package.json`)

## Key Dependencies

**Critical:**
- `jsonc-parser` `3.3.1` - tolerant JSON parsing and AST traversal for the graph and diff features (`apps/www/src/features/editor/views/GraphView/lib/jsonParser.ts`, `packages/jsoncrack-react/src/parser.ts`)
- `reaflow` `5.4.1` and `react-zoomable-ui` `^0.11.0` - graph rendering and viewport interaction (`packages/jsoncrack-react/src/`, `apps/www/src/features/editor/views/GraphView/`)
- `jq-web` `0.5.1` and `json_typegen_wasm` `0.7.0` - local WASM-backed jq queries and type generation (`apps/www/src/hooks/useJsonQuery.ts`, `apps/www/src/lib/utils/generateType.ts`)
- `js-yaml` `4.1.1`, `fast-xml-parser` `5.3.4`, `json-2-csv` `5.5.10`, and `jsonpath-plus` `10.3.0` - local format conversion and JSONPath queries (`apps/www/src/lib/utils/jsonAdapter.ts`, `apps/www/src/features/modals/JPathModal/index.tsx`)
- `json-schema-faker` `0.5.9` and `gofmt.js` `0.0.2` - schema mock generation and Go formatting (`apps/www/src/pages/tools/json-schema.tsx`, `apps/www/src/lib/utils/generateType.ts`)
- `@monaco-editor/react` `^4.7.0` and `shiki` `^3.22.0` - code editor and syntax highlighting (`apps/www/src/features/editor/TextEditor.tsx`, `apps/www/src/pages/_app.tsx`)
- `html-to-image` `1.11.11` - browser-side PNG/JPEG/SVG export (`apps/www/src/features/modals/DownloadModal/index.tsx`)
- `nextjs-google-analytics` `^2.3.7`, `next-seo` `^7.1.0`, and `next-sitemap` `^4.2.3` - analytics, metadata, and sitemap generation
- `allotment` `^1.20.5` and `react-json-tree` `^0.20.0` - editor split panes and tree view (`apps/www/src/pages/editor.tsx`, `apps/www/src/features/editor/views/TreeView/`)

**Infrastructure:**
- `pnpm` workspaces and `turbo` coordinate `apps/www`, `apps/vscode`, and `packages/jsoncrack-react`
- `next` static export produces `apps/www/out` for GitHub Pages and Docker/nginx hosting
- `nginxinc/nginx-unprivileged:stable` serves the static build in the container image (`apps/www/Dockerfile`, `apps/www/nginx.conf`)
- No database, ORM, backend server, or serverless runtime dependency is declared

## Configuration

**Environment:**
- Web environment files present: `apps/www/.env`, `apps/www/.env.development`
- Extension environment file present: `apps/vscode/.env`; no runtime environment variables are referenced in `apps/vscode/src/` or `apps/vscode/ext-src/`
- Source-referenced web variables:
  - `NEXT_PUBLIC_NODE_LIMIT` - graph node limit read in `apps/www/src/constants/graph.ts`
  - `NEXT_PUBLIC_DISABLE_EXTERNAL_MODE` - controls the external-mode dialog and top banner (`apps/www/src/pages/editor.tsx`, `apps/www/src/features/editor/ExternalMode.tsx`, `apps/www/src/features/Banner.tsx`)
  - `NEXT_PUBLIC_GA_MEASUREMENT_ID` - enables Google Analytics page tracking when present (`apps/www/src/pages/_app.tsx`)
- Build-only variable:
  - `ANALYZE` - enables `@next/bundle-analyzer` in `apps/www/next.config.js`
- Deployment workflow supplies `NEXT_PUBLIC_GA_MEASUREMENT_ID` from GitHub Actions repository variable `vars.NEXT_PUBLIC_GA_MEASUREMENT_ID` (`.github/workflows/deploy.yml`)

**Build:**
- `apps/www/next.config.js`: static export, webpack WASM support, browser source maps, styled-components compiler support, and browser `fs` shim via `apps/www/shims/empty.ts`
- `apps/www/next-sitemap.config.js`: site URL `https://jsoncrack.com`, excludes `/widget`, generates sitemap in `postbuild`
- `apps/vscode/tsconfig.json`, `apps/vscode/tsconfig.extension.json`, and `apps/vscode/webpack.config.js`: separate webview and extension-host TypeScript targets
- `packages/jsoncrack-react/vite.config.ts`: builds ESM entries `index` and `diff`, externalizes React/Reaflow/zoom/parser dependencies, and emits CSS with `index.css`
- `turbo.json`: defines `build`, `dev`, `start`, `lint`, `lint:fix`, `analyze`, `clean`, and `watch-build`
- `package.json` pnpm overrides pin `react`, `react-dom`, `@types/react`, `@types/react-dom`, `html-to-image`, and `jq-web`

## Platform Requirements

**Development:**
- Node.js `>=24` and pnpm `>=10` (`package.json`, `README.md`)
- Run web app with `pnpm dev:www`; run extension watch build with `pnpm dev:vscode` (`package.json`)
- Turborepo runs workspace tasks from the repository root (`package.json`, `turbo.json`)

**Production:**
- Web app: static output `apps/www/out` deployed to GitHub Pages with custom domain `jsoncrack.com` (`apps/www/public/CNAME`, `.github/workflows/deploy.yml`)
- Web app container alternative: multi-stage Docker image served by unprivileged nginx on port `8080` (`apps/www/Dockerfile`, `apps/www/nginx.conf`, `apps/www/docker-compose.yml`)
- VS Code extension: packaged extension targeting VS Code `^1.86.0`, distributed through the VS Code Marketplace reference in `README.md`
- Shared package: `jsoncrack-react` published as an ESM package with generated TypeScript declarations (`packages/jsoncrack-react/package.json`, `packages/jsoncrack-react/tsconfig.build.json`)

---

*Stack analysis: 2026-12-26*
