## Conflict Detection Report

### BLOCKERS (0)

### WARNINGS (0)

### INFO (3)

[INFO] Per-doc precedence override on SPEC.md
  Found: `docs/specs/SPEC.md` classification sets `precedence: 0` (lowest integer = highest precedence); `docs/specs/ACCEPTANCE.md` (SPEC) and `docs/specs/PLAN.md` (DOC) use the default ordering ADR > SPEC > PRD > DOC.
  source: .planning/ingest-manifest.yaml; .planning/intel/classifications/SPEC-758c895c.json; .planning/intel/classifications/ACCEPTANCE-b15e7238.json; .planning/intel/classifications/PLAN-9bd990f6.json
  Note: No contradictory statements were found across the three ingested documents, so no precedence resolution was required.

[INFO] AC-010 refined by REQ-CR01
  Found: `docs/specs/SPEC.md` §2.5 declares `REQ-CR01` as a supplementary constraint on `REQ-030`, `REQ-033`, and existing `AC-010` (editing updates text only; click "Compare" to parse/validate/compare; preserve last valid result and show `Last valid result (current input is invalid)`); `docs/specs/ACCEPTANCE.md` §2.1.1 encodes this as `AC-CR01-1`~`AC-CR01-4` and states AC-010 remains valid.
  source: docs/specs/SPEC.md (§2.5); docs/specs/ACCEPTANCE.md (§2.1.1, §3)
  Note: Treated as an explicit refinement by the source documents, not an unresolved conflict. No auto-resolution applied.

[INFO] Cross-referenced docs outside the ingest set
  Found: classifications list `cross_refs` to `docs/specs/BRIEF.md`, `docs/specs/fixtures/INDEX.md`, `docs/specs/fixtures/`, `CONTRIBUTING.md`, and `docs/specs/sources/requirement-note.md`, none of which are in the classification set.
  source: .planning/intel/classifications/SPEC-758c895c.json; .planning/intel/classifications/ACCEPTANCE-b15e7238.json; .planning/intel/classifications/PLAN-9bd990f6.json; docs/specs/SPEC.md (§5)
  Note: `docs/specs/SPEC.md` §5 explicitly states `docs/specs/BRIEF.md` is not an ingest input for this round. The internal cross-ref graph among ingested docs (PLAN → ACCEPTANCE → SPEC, PLAN → SPEC) is acyclic.

