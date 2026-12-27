# Synthesis Summary

Entry point for downstream planning (`gsd-roadmapper`). Synthesized from per-doc classification JSON files in `.planning/intel/classifications/` and the classified source documents.

## Ingested documents

- Total classified docs: 3
- By type: SPEC 2, DOC 1, PRD 0, ADR 0, UNKNOWN 0
- By confidence: high 3, low 0
- Sources:
  - `docs/specs/SPEC.md` — SPEC (precedence override 0)
  - `docs/specs/ACCEPTANCE.md` — SPEC (default precedence)
  - `docs/specs/PLAN.md` — DOC (default precedence)

## Cross-reference cycle detection

- Internal edges among classified docs: `PLAN → SPEC`, `PLAN → ACCEPTANCE`, `ACCEPTANCE → SPEC`
- Cycles detected: 0 (acyclic; max traversal depth 3, within 50 cap)
- External cross-refs (not in ingest set): `docs/specs/BRIEF.md`, `docs/specs/fixtures/INDEX.md`, `docs/specs/fixtures/`, `CONTRIBUTING.md`, `docs/specs/sources/requirement-note.md`

## Decisions

- Decisions locked: 0
- ADR documents ingested: 0
- File: `.planning/intel/decisions.md`

## Requirements

- Requirements extracted: 34 total (28 Approved, 6 Deferred)
- Approved IDs: REQ-001~REQ-020, REQ-023, REQ-028~REQ-033, REQ-CR01 (28)
- Deferred IDs: REQ-021, REQ-022, REQ-024, REQ-025, REQ-026, REQ-027 (6)
- Acceptance mappings sourced from `docs/specs/ACCEPTANCE.md` (AC-001~AC-024 and AC-CR01-1~AC-CR01-4)
- File: `.planning/intel/requirements.md`

## Constraints

- Constraints extracted: 11 total
- Type breakdown: schema 3, protocol 3, nfr 4, api-contract 1
- Sources: `docs/specs/SPEC.md`, `docs/specs/ACCEPTANCE.md`
- File: `.planning/intel/constraints.md`

## Context

- Context topics: 8
- Source: `docs/specs/PLAN.md`
- File: `.planning/intel/context.md`

## Conflicts

- Blockers: 0
- Competing variants (WARNING): 0
- Auto-resolved (INFO): 0
- Informational entries: 3
- Detail report: `.planning/INGEST-CONFLICTS.md`

## Status

STATUS: READY — no blockers and no competing variants; safe to route.

## Intel files

- `.planning/intel/decisions.md`
- `.planning/intel/requirements.md`
- `.planning/intel/constraints.md`
- `.planning/intel/context.md`
- `.planning/INGEST-CONFLICTS.md`
