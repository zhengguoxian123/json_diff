# Requirements: JSON Crack JSON Diff

**Defined:** 2026-12-26
**Core Value:** Users can compare two JSON documents entirely in the browser and always see a trustworthy merged diff — including when they edit into invalid JSON after a valid comparison.

## v1 Requirements

Requirements for the current release. Each maps to roadmap Phase 1.

### Input & Comparison

- [ ] **REQ-001**: User can provide both a Before and an After JSON document in the same diff run and view the comparison result of both. (AC-001)
- [ ] **REQ-002**: Both Before and After input areas support pasting JSON text and selecting a local JSON file. (AC-002)
- [ ] **REQ-003**: Diff accepts JSON input only; YAML, XML, CSV, and other formats are not accepted as diff input. (AC-002)
- [ ] **REQ-004**: Comparison uses JSON semantic values and types; structural formatting whitespace, indentation, and newlines are not differences, while whitespace inside string values is preserved. (AC-004)
- [ ] **REQ-005**: Object key order is ignored at every nesting depth; reordering object keys alone is not a difference, and objects are compared by key and corresponding semantic value. (AC-005)
- [ ] **REQ-006**: Compare strictly by JSON type among object, array, string, number, boolean, and null; type changes are reported as differences (for example number `1` vs string `"1"` are not equal). (AC-006)
- [ ] **REQ-007**: Numeric literals compare by JavaScript numeric semantics; different representations of the same numeric value are equal and not reported (for example `1` and `1.0`). (AC-007)
- [ ] **REQ-008**: Arrays compare item by item by index starting at 0; nested objects and fields use the same rules; inserting an element shifts later indexes and may show changes at the same indexes, with no element realignment. (AC-008)

### Display & Focus

- [ ] **REQ-009**: Results default to a single merged diff graph on the canvas with differences highlighted; tree view is optional and non-default; added, removed, modified, and type-changed items all appear in results; the original JSON is not modified. (AC-009, AC-011, AC-012, AC-013)
- [ ] **REQ-010**: Fields or nodes present in Before but absent in After remain visible with their old values (not only After content), in both the diff canvas and tree view. (AC-006, AC-009, AC-012, AC-013)
- [ ] **REQ-011**: Diff defaults to a merged single diff graph on the canvas, with tree view optional and non-default; neither view modifies the original JSON. (AC-011)
- [ ] **REQ-012**: Provide a toggleable "only show changes" switch, default on; it applies to both the diff canvas and tree view and cannot bypass the diff canvas node limit. (AC-015, AC-016, AC-017, AC-018)
- [ ] **REQ-013**: When "only show changes" is on, both views show only diff items and the necessary parent nodes on the path from the root to each diff item, hiding unchanged content while keeping structural context readable; when off, both views show the full content including unchanged items. (AC-015, AC-016, AC-017, AC-018)
- [ ] **REQ-014**: For data in the thousand-to-thousands-of-lines range, users can focus on changes via the toggle to reduce the cost of locating differences; it applies to both views and cannot bypass the node limit (REQ-015). (AC-016, AC-017, AC-018)
- [ ] **REQ-023**: The diff canvas shows a merged single diff graph: added is green with the new value; removed is red with dashed styling and the old value; modified is yellow showing "old → new"; type change is orange marking old and new types while showing old and new values; related edges follow state and cross-state edges default to the child node state; a legend is provided; the diff canvas is not clickable. Specific color values are not mandated. (AC-012, AC-014)

### Performance, Privacy & Reuse

- [ ] **REQ-015**: The single JSON canvas keeps its existing node limit and over-limit behavior. The diff canvas uses the same limit counted over all nodes in the merged diff graph, not Before and After summed. A diff-only over-limit fails outright: neither the diff canvas nor the tree view is shown, and the single JSON canvas is unaffected. The over-limit UI reuses the existing implementation and keeps the external upgrade link. (AC-017, AC-018, AC-024)
- [ ] **REQ-016**: If a single JSON parse does not complete within 10 seconds, fail directly and show a parse-timeout message. (AC-019)
- [ ] **REQ-017**: If diff computation exceeds 10 seconds, fail directly and show a too-long message, with no partial results. (AC-020)
- [ ] **REQ-018**: Diff computation runs entirely locally in the browser and is not delegated to a server. (AC-021)
- [ ] **REQ-019**: Before and After JSON content is never written to analytics events and is never uploaded to a server by the diff feature. (AC-021)
- [ ] **REQ-020**: The pure diff algorithm and data model are extracted into an independent, reusable TypeScript shared module with no web-specific interaction dependency; the web app handles user interaction and display while preserving reuse capability. (AC-023)

### Layout, View Interaction & Parsing Boundaries

- [ ] **REQ-028**: The two input areas are side by side; the default view is the merged single diff graph on the canvas, with tree view optional and non-default; neither view modifies the original JSON. Tree view uses the same color and old/new value rules as the diff canvas: added green with new value, removed red with old value, modified yellow with old and new values, type change orange with old/new values and old/new types. Specific color values are not mandated. (AC-011, AC-013)
- [ ] **REQ-029**: Tree view provides no click, hover, popup, copy, or locate interactions; the diff canvas provides no click, hover, popup, copy, or locate interactions. Diff canvas interaction restrictions apply only to the diff canvas and do not affect the single JSON canvas. (AC-014, AC-024)
- [ ] **REQ-030**: Diff supports standard JSON only: no comments or trailing commas; duplicate object keys use the last occurrence; syntax errors make input invalid; on parse failure, no diff runs and a parse error is shown. (AC-003, AC-010)
- [ ] **REQ-031**: Scalar equality follows JavaScript `===` semantics with no string normalization, no case or internal-whitespace ignoring, and no Unicode special handling; huge integers, `-0`, and high-precision numbers follow native JavaScript behavior; no comparison-rule toggle is provided. (AC-007)
- [ ] **REQ-032**: Diff adds no persistence: Before/After input content, diff results, "only show changes" toggle state, and diff canvas/tree view selection are not written to browser local or session storage; after refresh these are lost and view selection resets to the default diff canvas. (AC-022)
- [ ] **REQ-033**: The diff flow provides no interrupt, partial results, or retry; parse errors are shown directly; reaching 10 seconds for parse or exceeding 10 seconds for diff fails directly. (AC-010, AC-019, AC-020)

### Change Request CR-01

- [ ] **REQ-CR01**: Editing an input updates text only; parsing, validation, and comparison run only after clicking "Compare". With an existing valid result and current invalid input, the result area must display `Last valid result (current input is invalid)` and keep the previous valid diff graph and original summary; each input side reports its own parse error, with both errors shown simultaneously when both sides are invalid. After both sides are valid and re-compared, remove the old-result notice and both side errors and update to the new comparison result (including a zero diff count). On first-compare error, show an empty state and the offending side's error with no old-result notice. Diff timeout or node-limit keeps existing failure behavior and messaging without the old-result notice. (AC-CR01-1, AC-CR01-2, AC-CR01-3, AC-CR01-4)

## v2 Requirements

Deferred to a future release. Tracked but not in the current roadmap.

### Deferred Rules

- **REQ-021**: Pure field-order change detection and reporting are not implemented this round.
- **REQ-022**: Element alignment (including by `id` or business key) and move detection are not implemented this round.
- **REQ-024**: URL fetching as Diff input is not supported this round.
- **REQ-025**: Conversion of YAML, XML, CSV, and other formats into JSON Diff is not included this round.
- **REQ-026**: VS Code extension integration is not delivered or accepted this round.
- **REQ-027**: Strict offline enforcement and restrictions on non-Diff external resources or browser storage are not required this round, beyond the Diff privacy and persistence constraints.

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| VS Code extension integration | Deferred (REQ-026); web app only this round |
| YAML/XML/CSV conversion | Deferred (REQ-025) |
| URL fetching as Diff input | Deferred (REQ-024) |
| Field-order-only change detection | Deferred (REQ-021) |
| Element alignment / move detection | Deferred (REQ-022) |
| Strict offline enforcement / broader privacy audit | Deferred (REQ-027) |
| Re-planning the greenfield JSON Diff build | Baseline already implemented; Phase 1 is delivery/verification for CR-01 plus tests and regression |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| REQ-001 | Phase 1 | Pending |
| REQ-002 | Phase 1 | Pending |
| REQ-003 | Phase 1 | Pending |
| REQ-004 | Phase 1 | Pending |
| REQ-005 | Phase 1 | Pending |
| REQ-006 | Phase 1 | Pending |
| REQ-007 | Phase 1 | Pending |
| REQ-008 | Phase 1 | Pending |
| REQ-009 | Phase 1 | Pending |
| REQ-010 | Phase 1 | Pending |
| REQ-011 | Phase 1 | Pending |
| REQ-012 | Phase 1 | Pending |
| REQ-013 | Phase 1 | Pending |
| REQ-014 | Phase 1 | Pending |
| REQ-015 | Phase 1 | Pending |
| REQ-016 | Phase 1 | Pending |
| REQ-017 | Phase 1 | Pending |
| REQ-018 | Phase 1 | Pending |
| REQ-019 | Phase 1 | Pending |
| REQ-020 | Phase 1 | Pending |
| REQ-023 | Phase 1 | Pending |
| REQ-028 | Phase 1 | Pending |
| REQ-029 | Phase 1 | Pending |
| REQ-030 | Phase 1 | Pending |
| REQ-031 | Phase 1 | Pending |
| REQ-032 | Phase 1 | Pending |
| REQ-033 | Phase 1 | Pending |
| REQ-CR01 | Phase 1 | Pending |

**Coverage:**
- v1 requirements: 28 total
- Mapped to phases: 28
- Unmapped: 0 ✓
- Deferred (v2) requirements: 6 (not mapped to the current roadmap)

---
*Requirements defined: 2026-12-26*
*Last updated: 2026-12-26 after roadmap creation (Phase 1 coverage)*
