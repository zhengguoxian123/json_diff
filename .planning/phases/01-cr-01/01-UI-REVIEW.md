# Phase 1 — UI Review

**Audited:** 2026-12-27
**Baseline:** `.planning/phases/01-cr-01/01-UI-SPEC.md` (approved)
**Screenshots:** captured (`ui-review-desktop.png` at 1280×800 and `ui-review-mobile.png` at 360×800, `/diff` with `visual-states-*` fixture)
**Interaction captures:** captured via Playwright MCP (Compare reset, Canvas/Tree, Only changes, 360px overflow/scroll, and delayed-Worker D-16 interactions)

---

## Pillar Scores

| Pillar | Score | Key Finding |
|--------|-------|-------------|
| 1. Copywriting | 3/4 | CR-01 copy matches the contract except the no-model global-error recovery sentence, which differs from UI-SPEC's exact wording. |
| 2. Visuals | 3/4 | Clear hierarchy and responsive stacking; a post-comparison width resize can leave the retained canvas camera off-center until the user selects Fit. |
| 3. Color | 4/4 | Accent, semantic diff palette, status tones, focus ring, and non-color cues follow the contract with no CR-01-introduced color drift. |
| 4. Typography | 3/4 | Weights are limited to 400/700 for CR-01 states, but touched status/error text remains at 13px instead of the declared 14px body token. |
| 5. Spacing | 4/4 | CR-01 changes add only wrapping/min-width rules; declared 4/8/16/24/32 spacing and exempt baseline compact geometry are preserved. |
| 6. Experience Design | 4/4 | All contract states are present and operable, including ARIA error wiring, stale-result retention, disabled running inputs, and D-16 viewport preservation. |

**Overall: 21/24**

---

## Top 3 Priority Fixes

1. **Global error recovery copy mismatch** — Users see `No partial result was produced. Fix the input and compare again.` instead of the declared `Check the inputs and select Compare again.`, weakening copy consistency with UI-SPEC — update the no-model global-error `EmptyText` in `apps/www/src/features/diff/DiffResult.tsx:230` to the exact contract sentence.
2. **Retained canvas can sit off-screen after a viewport resize** — When a comparison is rendered at desktop width and the viewport is narrowed to 360px, D-16 correctly preserves the camera, but the graph remains clipped until the user clicks `Fit`; add a resize-only refit path (separate from result arrival) or document the manual `Fit` recovery — `apps/www/src/features/diff/DiffResult.tsx:96`.
3. **Touched status/error text stays on 13px** — `StatusText`, `FieldError`, and `StaleNotice` use 13px although UI-SPEC declares 14px body text for CR-01-modified copy and states; align those rules to 14px or record an explicit baseline exception — `apps/www/src/features/diff/styles.ts:206`, `apps/www/src/features/diff/styles.ts:230`, `apps/www/src/features/diff/styles.ts:648`.

---

## Detailed Findings

### Pillar 1: Copywriting (3/4)

- **WARNING — global error recovery wording:** `apps/www/src/features/diff/DiffResult.tsx:230` renders `No partial result was produced. Fix the input and compare again.` UI-SPEC's Copywriting Contract requires `Check the inputs and select Compare again.` for a global `Comparison error` with no prior model.
- **Verified — core CR-01 copy is exact:** `Last valid result (current input is invalid)` (`apps/www/src/features/diff/state.ts:4`), `No comparison result` (`state.ts:5`), `Before`/`After input error` with recovery guidance (`apps/www/src/features/diff/DiffInputPanel.tsx:93-95`), `Comparison error` (`DiffResult.tsx:140`, `DiffResult.tsx:224`), `Compare`/`Comparing...` (`DiffPage.tsx:118`), and zero-difference copy (`DiffResult.tsx:188-191`) all match the contract.
- **Verified — file-input copy is exact:** `.json` guard and read-failure messages match the declared strings (`apps/www/src/features/diff/useDiffComparison.ts:37`, `useDiffComparison.ts:57`).
- No generic placeholder labels were found in `apps/www/src/features/diff`.

### Pillar 2: Visuals (3/4)

- **WARNING — post-resize canvas framing:** The 360px screenshot shows the graph clipped after the viewport changed from desktop width; the canvas controls remain usable and `Fit` restores framing. This is consistent with D-16's no-forced-recenter-on-result behavior, but resize-only refitting would improve orientation-change usability (`apps/www/src/features/diff/DiffResult.tsx:96-116`).
- **Verified — hierarchy:** Desktop and 360px screenshots show a clear sequence of header → paired input panels → Compare/status → result title/badge → view/filter toolbar → summary → legend → canvas. The result section is the dominant visual anchor and the Compare button is the only filled accent action.
- **Verified — state presentation:** Running with a prior model keeps the old graph visible without overlay or dimming; the `Comparing` badge and stage text carry state. Invalid-input retention shows the prior summary/graph and exact stale notice in the intended order (`DiffResult.tsx:132-143`).
- **Verified — non-color cues:** Legend items and tree/canvas statuses pair color with `+`, `-`, `~`, `Δ` symbols and text labels (`styles.ts:485-502`, `styles.ts:575-614`).

### Pillar 3: Color (4/4)

- **No CR-01-introduced color drift:** Accent `#004ACC` remains confined to the Compare primary button via Mantine `color="brightBlue"` (`DiffPage.tsx:111`); keyboard focus uses `#3B82F6` (`styles.ts:126`, `styles.ts:180`, `styles.ts:335`, `styles.ts:357`).
- **Semantic palette matches UI-SPEC:** status badge tones (`#EEF2F7`/`#374151`, `#E0F2FE`/`#075985`, `#DCFCE7`/`#166534`, `#FEE2E2`/`#991B1B`) are implemented in `styles.ts:268-287`; error and stale surfaces use the declared red/amber pairs (`styles.ts:201-205`, `styles.ts:643-647`).
- **Baseline exceptions stay baseline:** the green `Only changes` switch track (`#16a34a`) and existing neutral hexes are pre-existing controls outside CR-01's diff-state palette and were not introduced by this phase.
- **Verified — 60/30/10 distribution:** white page/panels dominate, `#F8FAFC`-family surfaces support inputs/toolbars/summary/legend, and accent blue is limited to the primary action and focus treatment.

### Pillar 4: Typography (3/4)

- **WARNING — touched copy size:** `FieldError` (`styles.ts:206`), `StatusText` (`styles.ts:230`), and `StaleNotice` (`styles.ts:648`) use 13px; UI-SPEC declares 14px body text for CR-01-modified copy and states. Readability and line-height remain adequate, so this is a minor contract deviation rather than a flow defect.
- **Verified — heading/label scales:** display heading uses 32px/700 desktop, result heading and empty-state title use 18px-scale bold, labels and badge use 12px/700 (`styles.ts:29-34`, `styles.ts:259-260`, `styles.ts:270-271`, `styles.ts:671-672`).
- **Verified — weights:** CR-01 status/error copy uses only 400 and 700 (`styles.ts:206-214`, `styles.ts:230`, `styles.ts:643-650`); monospaced JSON/tree text uses the declared `ui-monospace` stack (`styles.ts:565-568`).
- **Verified — long text:** error, stale, status, filename, summary, tree, and result-title rules include `overflow-wrap: anywhere` / `word-break: break-word` / ellipsis as applicable, preventing 360px clipping.

### Pillar 5: Spacing (4/4)

- **Verified — CR-01 diff is layout-only:** the phase's `styles.ts` change adds no padding, margin, or gap values; it adds `min-width: 0`, `max-width: 100%`, `flex-wrap: wrap`, and overflow-wrap rules (`styles.ts:197-293`, `styles.ts:639-651`).
- **Verified — page and result rhythm:** page padding is 32px/24px desktop and 20px/16px/24px mobile (`styles.ts:12-16`); result body and panel padding remain on the existing compact baseline (`styles.ts:67`, `styles.ts:300`), which UI-SPEC explicitly exempts.
- **Verified — responsive breakpoints preserved:** 820px input stacking (`styles.ts:57-60`), 768px page/summary adjustments (`styles.ts:14-17`, `styles.ts:414-416`), and 480px tree indentation/badge wrapping (`styles.ts:289-292`, `styles.ts:540-542`).
- **Verified — 360px geometry:** textareas remain 180px high with a 160px minimum (`styles.ts:190-193`), canvas remains 440px high (`styles.ts:625-628`), and no horizontal overflow was observed at 360px.

### Pillar 6: Experience Design (4/4)

- **Verified — state coverage:** 21/21 UI-SPEC state considerations are represented in code and browser checks: idle, loading with/without prior model, populated, partial single-side errors, dual-side errors, overflow, zero/one/many differences, and long text.
- **Verified — independent error accessibility:** each side renders its own `role="alert"` with `before-error`/`after-error` id; each textarea sets `aria-invalid` and `aria-describedby` to its own side (`DiffInputPanel.tsx:42`, `DiffInputPanel.tsx:81-82`, `DiffInputPanel.tsx:91-97`). The stale notice uses `role="status"` (`DiffResult.tsx:133`).
- **Verified — Compare/running behavior:** Compare clears prior errors/notices, resets Canvas + Only changes On synchronously, disables inputs/file pickers/Compare while running, and keeps Canvas/Tree/Only changes/pan/zoom interactive (`DiffPage.tsx:32-44`, `DiffPage.tsx:79`, `DiffPage.tsx:92`, `DiffPage.tsx:114-116`).
- **Verified — D-16 viewport behavior:** `onViewportCreate`, `resetViewportToken`, and `centerOnLayout` implement one-time centering and preserve user pan/zoom when a delayed result arrives (`DiffResult.tsx:81-116`, `DiffPage.tsx:131`).
- **Verified — recovery:** a successful re-compare atomically replaces the model, clears both errors/notices, and handles zero-difference results; limit and timeout failures never show the stale-result notice.

---

## Files Audited

- `.planning/phases/01-cr-01/01-UI-SPEC.md`
- `apps/www/src/features/diff/DiffPage.tsx`
- `apps/www/src/features/diff/DiffInputPanel.tsx`
- `apps/www/src/features/diff/DiffResult.tsx`
- `apps/www/src/features/diff/styles.ts`
- `apps/www/src/features/diff/state.ts`
- `apps/www/src/features/diff/messages.ts`
- `apps/www/src/features/diff/useDiffComparison.ts`
- `apps/www/src/features/diff/DiffSummary.tsx`
- `apps/www/src/features/diff/DiffLegend.tsx`
- `apps/www/src/features/diff/DiffTreeView.tsx`
- `apps/www/src/features/diff/DiffLimitExceeded.tsx`
- `apps/www/src/features/diff/DiffGraphClient.tsx`
