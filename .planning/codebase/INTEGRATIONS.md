---
last_mapped_commit: 194b20a68c2fbcf82e72b6ccf013319bc8d1eb54
last_mapped_at: 2026-12-26
---
# External Integrations

**Analysis Date:** 2026-12-26

## APIs & External Services

**GitHub REST API (build-time):**
- GitHub repository metadata for the landing-page star count
  - SDK/Client: native `fetch` in `apps/www/src/pages/index.tsx`
  - Endpoint: `https://api.github.com/repos/AykutSarac/jsoncrack.com`
  - Auth: unauthenticated; no token configured
  - Trigger: Next.js `getStaticProps` during static generation/build; failures return `stars: 0`

**User-supplied remote JSON URLs (browser runtime):**
- Fetches JSON from an arbitrary URL supplied by the user
  - SDK/Client: native `fetch` and `res.json()` in `apps/www/src/store/useFile.ts` and `apps/www/src/features/modals/ImportModal/index.tsx`
  - Auth: none
  - Triggers: `/editor?json=<url>`, `/widget?json=<url>` via `checkEditorSession` (`apps/www/src/pages/editor.tsx`, `apps/www/src/pages/widget.tsx`), or the Import modal URL field
  - Constraint: requests run from the browser and depend on target-server CORS; the response is treated as JSON

**Google Analytics:**
- Pageview and custom interaction analytics for the web app
  - SDK/Client: `nextjs-google-analytics` `^2.3.7`
  - Initialization: conditional `<GoogleAnalytics trackPageViews />` in `apps/www/src/pages/_app.tsx` when `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set
  - Custom events: `event`/`gaEvent` calls across `apps/www/src/store/useFile.ts`, `apps/www/src/hooks/useFocusNode.ts`, and editor/modal components for actions such as import, fetch URL, save, generate type, JSONPath, and download
  - Auth: public measurement ID supplied at build time; deployment workflow reads `vars.NEXT_PUBLIC_GA_MEASUREMENT_ID` (`.github/workflows/deploy.yml`)

**CDN and content embeds:**
- Monaco Editor runtime assets - browser loads Monaco `0.52.2` from cdnjs using `loader.config` in `apps/www/src/features/editor/TextEditor.tsx`
  - Endpoint: `https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.52.2/min/vs`
  - Auth: none
- CodePen - documentation page embeds external CodePen examples in iframes (`apps/www/src/pages/docs.tsx`)
  - Auth: none
- Outbound navigation links reference GitHub, VS Code Marketplace, ToDiagram, and X from `apps/www/src/`, `apps/vscode/src/App.tsx`, and `README.md`; these are links rather than runtime API integrations

## Data Storage

**Databases:**
- None; no database client, ORM, migrations, or server API routes are present
- The web app is a static export (`apps/www/next.config.js`) and all JSON processing remains client-side

**File Storage:**
- Local browser processing only for uploaded files; `@mantine/dropzone` reads files through `file.text()` and no upload endpoint exists (`apps/www/src/features/modals/ImportModal/index.tsx`, `apps/www/src/features/editor/FullscreenDropzone.tsx`)
- Downloads are generated in the browser with `html-to-image` (`apps/www/src/features/modals/DownloadModal/index.tsx`)
- Static web assets are stored in `apps/www/public/` and emitted to `apps/www/out/` for deployment
- VS Code extension reads the active editor document through the VS Code API and bundled asset files from the extension directory (`apps/vscode/ext-src/extension.ts`, `apps/vscode/ext-src/webview.ts`)

**Caching:**
- No server-side or CDN cache service integration is configured
- Browser storage only:
  - `sessionStorage` keys `content` and `format` for the editor session (`apps/www/src/store/useFile.ts`)
  - `sessionStorage` key `jsoncrack_banner_dismissed` for banner dismissal (`apps/www/src/features/Banner.tsx`)
  - `localStorage` key `editor-color-scheme` for path-aware theme persistence (`apps/www/src/pages/_app.tsx`, `apps/www/src/lib/utils/mantineColorScheme.ts`)

## Authentication & Identity

**Auth Provider:**
- None; the application has no login, account system, OAuth provider, API key flow, or user database
- GitHub API traffic is unauthenticated
- The VS Code extension operates locally in the editor host and makes no authenticated network requests

## Monitoring & Observability

**Error Tracking:**
- Not detected; no Sentry, Datadog, Rollbar, New Relic, or similar SDK is declared

**Logs:**
- Browser console output only, including `console.warn` in `apps/www/src/store/useFile.ts` and `console.error` paths in `apps/www/src/hooks/useJsonQuery.ts` and `apps/www/src/pages/widget.tsx`
- Build and CI logs are produced by GitHub Actions workflows (`.github/workflows/`)
- Analytics is limited to Google Analytics pageviews and custom events described above

## CI/CD & Deployment

**Hosting:**
- Primary web hosting: GitHub Pages with custom domain `jsoncrack.com` (`apps/www/public/CNAME`, `.github/workflows/deploy.yml`)
- Static export artifact: `apps/www/out/`; deployment uses `actions/upload-pages-artifact@v4` and `actions/deploy-pages@v4`
- Self-hosted container option: `apps/www/Dockerfile` builds with Node.js `24.10.0-alpine` and serves `apps/www/out` with `nginxinc/nginx-unprivileged:stable` on port `8080`; `apps/www/nginx.conf` provides fallbacks for `/editor`, `/widget`, and `/docs`; `apps/www/docker-compose.yml` is present for local container orchestration
- Distribution references: VS Code Marketplace for the extension and npm for `jsoncrack-react`; no automated publish workflow is present

**CI Pipeline:**
- Pull request workflow: `.github/workflows/pull-request.yml`
  - Runs on `pull_request` targeting `main`
  - Uses Node.js `24.10.0` and pnpm `10.20.0`
  - Caches pnpm store, `.turbo`, and `apps/www/.next/cache`
  - Runs `pnpm install --frozen-lockfile`, `pnpm turbo run lint`, and `pnpm turbo run build`
- Deployment workflow: `.github/workflows/deploy.yml`
  - Runs on pushes to `main` and manual dispatch
  - Builds with `pnpm run build:www` and passes `NEXT_PUBLIC_GA_MEASUREMENT_ID`
  - Uploads `apps/www/out` to GitHub Pages
- No automated test step is configured in either workflow

## Environment Configuration

**Required env vars:**
- `NEXT_PUBLIC_NODE_LIMIT` - web graph node limit (`apps/www/src/constants/graph.ts`)
- `NEXT_PUBLIC_DISABLE_EXTERNAL_MODE` - optionally disables the external-mode dialog and banner (`apps/www/src/pages/editor.tsx`, `apps/www/src/features/editor/ExternalMode.tsx`, `apps/www/src/features/Banner.tsx`)
- `NEXT_PUBLIC_GA_MEASUREMENT_ID` - enables Google Analytics when build-time value is present (`apps/www/src/pages/_app.tsx`); injected in deployment from GitHub Actions repository variable `vars.NEXT_PUBLIC_GA_MEASUREMENT_ID`
- `ANALYZE` - optional build flag enabling `@next/bundle-analyzer` (`apps/www/next.config.js`)
- No environment variables are referenced by VS Code extension source (`apps/vscode/src/`, `apps/vscode/ext-src/`), although `apps/vscode/.env` exists

**Secrets location:**
- Application code requires no server-side secrets or credential-bearing service clients
- GitHub Actions repository variable stores the public Google Analytics measurement ID for deployment (`.github/workflows/deploy.yml`)
- Environment files present: `apps/www/.env`, `apps/www/.env.development`, and `apps/vscode/.env`; values are not documented here
- Package-manager configuration `.npmrc` and directory `.aws/` are present; values and contents are not documented here

## Webhooks & Callbacks

**Incoming:**
- HTTP webhooks: None; there is no backend server or API route handler
- Embedded widget callback: `/widget` listens for `window` `message` events carrying `{ json, options: { theme, direction } }` (`apps/www/src/pages/widget.tsx`)
- VS Code local bridge: extension host sends `{ json }` into the webview and receives `"ready"` from the webview (`apps/vscode/ext-src/extension.ts`, `apps/vscode/src/App.tsx`)

**Outgoing:**
- HTTP webhooks: None
- Embedded widget callback: `/widget` posts its frame element `id` to `window.parent` on load (`apps/www/src/pages/widget.tsx`)
- VS Code local bridge: webview sends `"ready"` through `acquireVsCodeApi().postMessage`; extension host pushes selected/active document content through `panel.webview.postMessage` (`apps/vscode/src/App.tsx`, `apps/vscode/ext-src/extension.ts`)
- The VS Code webview CSP restricts `connect-src` to the webview source and `blob:` URLs (`apps/vscode/ext-src/webview.ts`), matching the extension's offline design
- Outbound network traffic consists of the build-time GitHub API request, runtime remote JSON fetches initiated by users, Google Analytics, and Monaco CDN assets; none are webhook callbacks

---

*Integration audit: 2026-12-26*
