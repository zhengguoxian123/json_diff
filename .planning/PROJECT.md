# JSON Crack JSON Diff

## What This Is

JSON Crack JSON Diff is a browser-local JSON comparison capability in the JSON Crack web app (`apps/www`). Users provide Before and After JSON documents by paste or local file, then inspect an accurate merged diff graph (with an optional tree view) that highlights added, removed, modified, and type-changed values. This round delivers the CR-01 invalid-input behavior on top of the already-implemented JSON Diff baseline, plus automated tests and regression verification.

## Core Value

Users can compare two JSON documents entirely in the browser and always see a trustworthy merged diff — including when they edit into invalid JSON after a valid comparison.

## Requirements

### Validated

- ✓ Existing JSON Diff baseline implemented in the repo: input and comparison rules, merged diff graph, tree view, change-only filter, node limit, 10s timeout, local computation, privacy, and shared TypeScript module (REQ-001~REQ-020, REQ-023, REQ-028~REQ-033) — regression-verified in Phase 1.

### Active

- [ ] **REQ-CR01**: Editing inputs updates text only; Compare triggers parse/validate/compare; invalid input after a valid result keeps the last valid diff graph and summary with `Last valid result (current input is invalid)`; each side reports its own parse error (both simultaneously when both invalid); recovery removes the old-result notice and side errors and updates results; first-compare error shows an empty state with no old-result notice; timeout or node-limit keeps existing failure behavior without the old-result notice.
- [ ] **CR-01 automated tests**: Node 24 `node:test`/`node:assert` coverage for preserve-old-result, dual-side errors, and prompt show/hide conditions.
- [ ] **Regression verification**: Existing `diff-model.test.mjs`, `check-diff.ts`, `pnpm turbo run lint`, and `pnpm turbo run build` do not regress; browser verification passes AC-CR01-1~AC-CR01-4 plus AC-010 and S-01 regression.

### Out of Scope

- VS Code extension integration — deferred (REQ-026); this round targets the web app only.
- YAML/XML/CSV conversion into JSON Diff — deferred (REQ-025).
- URL fetching as Diff input — deferred (REQ-024).
- Pure field-order change detection — deferred (REQ-021).
- Element alignment or move detection — deferred (REQ-022).
- Strict offline enforcement or broader non-Diff privacy/storage restrictions — deferred (REQ-027).
- Re-planning the greenfield JSON Diff build — the baseline already exists; Phase 1 is the delivery/verification phase for CR-01 plus tests and regression.

## Context

- **Developer-facing success metric:** CR-01's `node:test` automated tests pass; existing `diff-model.test.mjs`, `check-diff.ts`, `pnpm turbo run lint`, and `pnpm turbo run build` do not regress; browser verification passes AC-CR01-1~AC-CR01-4 plus AC-010/S-01 regression.
- **Target runtime:** JSON Crack web app (`apps/www`, Next.js static export, browser-local computation). Automated tests use Node.js 24+ built-in `node:test`/`node:assert` with no third-party dependencies. The VS Code extension is out of scope this round.
- **Existing baseline:** The JSON Diff feature is already implemented (see `.planning/codebase/` and `docs/specs/PLAN.md` §8.2). Pure diff model and graph mapping live in `packages/jsoncrack-react/src/diff/`, with the `/diff` page in `apps/www`; the existing `/editor` chain is explicitly unchanged.
- **Known CR-01 implementation gaps (PLAN §8.2):** the worker returns early on a Before parse error (only reports Before); the state model stores a single `DiffError`; the old-result prompt is generic and appears whenever an old model plus any error exist; `text-changed` returns to success and hides the prompt.
- **Verification entry points:** Node 24 `node --test` for CR-01 tests plus existing `packages/jsoncrack-react/test/diff-model.test.mjs`; `packages/jsoncrack-react/scripts/check-diff.ts`; `pnpm turbo run lint`; `pnpm turbo run build`; browser checks at `/diff` per `docs/specs/ACCEPTANCE.md`.
- **Source documents:** `docs/specs/SPEC.md`, `docs/specs/ACCEPTANCE.md`, `docs/specs/PLAN.md` (read-only). 0 ADRs were ingested; no ADR-locked decisions exist.

## Constraints

- **Tech stack:** JSON Crack web app (`apps/www`, Next.js static export) and shared TypeScript module (`packages/jsoncrack-react`); diff computation is browser-local. — Required by REQ-018/REQ-020 and the target runtime.
- **Test framework:** Node.js 24+ built-in `node:test`/`node:assert` with no third-party dependencies. — The repo has no automated test framework; `docs/specs/PLAN.md` §6 specifies built-in Node testing.
- **Scope this round:** Exactly one roadmap phase (Phase 1) focused on CR-01 behavior fixes, test supplementation, and regression verification; no greenfield re-plan and no extra phases. — User roadmap constraint.
- **Read-only boundaries:** Do not modify `docs/specs/` or `.planning/codebase/`; avoid changing the existing `/editor` chain. — `docs/specs/PLAN.md` §5 and user instruction.
- **Node limit:** Existing limit applies to the merged diff graph total (dev 2000 via `apps/www/.env.development`, prod 800, fallback 1500); over-limit reuses existing `NotSupported` UI and external upgrade link. — REQ-015, `docs/specs/ACCEPTANCE.md` §1.1.
- **Timeouts:** 10 seconds per JSON parse and 10 seconds for diff computation; fail directly with existing behavior, no partial results. Tests use an injectable clock. — REQ-016, REQ-017, REQ-033, `docs/specs/ACCEPTANCE.md` §1.
- **Privacy and persistence:** Diff computation stays local; Before/After JSON content is never sent to analytics or uploaded; no browser storage for diff inputs, results, toggle, or view selection. — REQ-019, REQ-032.

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Build an independent pure diff model and map it onto existing `GraphData` (approach B) | Keeps comparison rules UI-independent and reusable (REQ-020) and enables fixture-based verification. | — Pending |
| Reuse the existing `NotSupported` over-limit UI and external upgrade link, counting merged diff graph nodes | Satisfies REQ-015 with minimal change and preserves single-JSON canvas behavior. | — Pending |
| Use Node 24 `node:test`/`node:assert` for automated tests | The repo has no test framework; the built-in runner adds no third-party dependencies. | — Pending |
| Deliver this round as exactly one phase (CR-01 fixes + tests + regression) | The JSON Diff baseline is already implemented; avoids re-planning the greenfield build and keeps scope surgical. | — Pending |
| Keep diff state in memory only (no browser storage) | Required by REQ-032 and reduces JSON leakage surface (REQ-019). | — Pending |

---
*Last updated: 2026-12-26 after new-project ingest*
