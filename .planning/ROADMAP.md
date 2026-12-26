# Roadmap: JSON Crack JSON Diff

## Overview

The JSON Diff baseline is already implemented in the repository. This roadmap has a single delivery and verification phase: fix the remaining CR-01 invalid-input behavior in the web app, add Node 24 `node:test` coverage for the CR-01 contract, and confirm the existing JSON Diff baseline and `/editor` chain do not regress. All 28 Approved requirements are covered by Phase 1; the 6 Deferred requirements are out of scope.

## Phases

- [ ] **Phase 1: CR-01 Behavior Fixes & Test Coverage** - Fix invalid-input/last-valid-result behavior, add automated tests, and verify baseline regression.

## Phase Details

### Phase 1: CR-01 Behavior Fixes & Test Coverage
**Goal**: Users can edit JSON inputs after a valid comparison without losing the last valid result, see independent per-side parse errors, and recover cleanly on re-compare — verified by automated tests and browser regression.
**Depends on**: Nothing
**Requirements**: REQ-001, REQ-002, REQ-003, REQ-004, REQ-005, REQ-006, REQ-007, REQ-008, REQ-009, REQ-010, REQ-011, REQ-012, REQ-013, REQ-014, REQ-015, REQ-016, REQ-017, REQ-018, REQ-019, REQ-020, REQ-023, REQ-028, REQ-029, REQ-030, REQ-031, REQ-032, REQ-033, REQ-CR01
**Success Criteria** (what must be TRUE):
  1. Editing either JSON input updates text only; parsing, validation, and comparison occur only after the user clicks "Compare".
  2. When a valid comparison result already exists and one or both inputs are invalid on Compare, the previous diff graph and summary are preserved, the result area displays `Last valid result (current input is invalid)`, and each invalid side shows its own parse error (both errors simultaneously when both sides are invalid).
  3. On first compare with invalid input, the result area shows an empty state with the offending side's parse error and no old-result notice; after both inputs are valid and Compare is triggered again, side errors and the old-result notice disappear and results update (including a zero diff count), while timeout or node-limit failures keep existing failure messaging without the old-result notice.
  4. CR-01 `node:test` automated tests pass, and existing `diff-model.test.mjs`, `check-diff.ts`, `pnpm turbo run lint`, and `pnpm turbo run build` pass without regression.
  5. Browser verification passes AC-CR01-1~AC-CR01-4 plus AC-010 and S-01 regression, and existing Diff baseline behaviors (comparison semantics, views/filter, node limit, local computation, zero persistence) remain unchanged.
**Plans**: TBD
**UI hint**: yes

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. CR-01 Behavior Fixes & Test Coverage | 0/TBD | Not started | - |
