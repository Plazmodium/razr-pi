# Vertical slices and tracer bullets

Plan thin, complete, end-to-end behaviors under the [portable methodology](methodology.md). A slice crosses every layer needed for its outcome and can be demonstrated once its prerequisites are available. Do not divide delivery into database, backend, frontend and a final integration issue.

Cross relevant layers, not invented ones: a CLI may traverse input → domain logic → persistence → output; a web feature may traverse browser → API → storage → visible result. A library can exercise its public API without acquiring a UI or database. The first tracer bullet establishes the thinnest useful real integration path; later slices extend it. Thin does not mean bypassing authorization, correctness or data integrity.

## Planning procedure

1. Read the feature intent, repository evidence, domain vocabulary and architecture decisions. Explore with the human before formalizing.
2. Identify the smallest observable behavior that exercises the important integration boundary or risk. Prefer that as the first slice, not scaffolding without an observable outcome.
3. Draft each slice with an outcome, scope/non-goals, relevant layers, acceptance scenarios, explicit blockers and end-to-end proof. The [optional template](../templates/vertical-slice.md) can help.
4. Keep each assignment executable from a bounded fresh context. Split oversized slices by narrower behavior, not by technical layer.
5. Check the breakdown for dropped requirements, hidden integration work and duplicated ownership. Include required error, permission and boundary scenarios alongside the happy path.
6. Present delivered behavior, blockers and proof for each slice. Refine granularity with the human; agreement on decomposition is not approval of an unreviewed exact spec.
7. Publish issues only when authorized, with real dependency identifiers. Use the project's existing tracker and notes rather than a competing local queue.
8. Build and verify the first tracer bullet through its full path. Execute later slices only when their prerequisites and shared interfaces are ready.

The approved spec owns outcomes, boundaries and proof obligations. The lead owns the practical plan and verifies blockers before dispatch. Existing project notes can hold decisions and results; no lifecycle engine, dependency schema or approval database is required. An issue, if used, is a delivery/review reference, not an execution authority. Internal steps may be layer-specific, but the enclosing slice is not complete until its integrated outcome works.

## End-to-end proof

Each slice names:

- Entry point and actor or calling system.
- Controlled prerequisites, fixtures, environment and cleanup.
- Action/scenario and observable expected result.
- Real integration boundaries crossed, including persistence/read-back when relevant.
- Required failure/authorization behavior and regression checks.
- Reproducible command or repeatable demonstration procedure.
- Actual output/report, tested candidate identity and limitations.

Prefer automated end-to-end checks backed by focused tests for diagnosis. A manual demonstration may supplement proof, not silently replace an agreed automated acceptance test. Mocked unit tests alone do not prove the real integration path. For an unavailable service, name the substituted boundary and residual risk; leave real-provider verification outstanding when the spec requires it. Passing tests do not prove deployment.

The technical reviewer checks the real path, integration and regressions. The requirements reviewer checks coverage and whether the evidence proves the promised increment. Preserve fresh independent contexts and the same frozen candidate. Recheck affected slices on the final integrated candidate rather than adding together branch-level PASS reports.

## Parallel ownership

Assign a separate builder an outcome such as “save one project and display it after reload,” not merely “do the backend.” Parallel work requires satisfied blockers, approved scope and resolved shared-interface decisions.

Before dispatch:

- Make schema/API ownership and compatibility explicit.
- Check overlapping migrations, shared configuration, fixtures and generated files.
- Give builders isolated worktrees when available and bounded write ownership.
- Serialize shared changes or establish a compatible prerequisite first.
- Identify each builder's baseline/candidate and integration order.
- Recheck dependencies and candidate identity after upstream changes.

If slice B needs slice A, B is independently verifiable on A's integrated baseline, not independent of A. A mocked anticipated API does not remove the blocker. Separate processes or worktrees do not resolve integration conflicts.

## Example: project management

Avoid deliverables called “create schema,” “build CRUD API,” “build all UI” and “integrate/tests.”

| Slice | Observable increment | Blocked by | Proof |
|---|---|---|---|
| Create one named project | Submit a name and see the persisted project after reload | Existing identity/access prerequisites, if required | Submit through the entry point; read back real test storage; reload and assert result |
| Rename a project | Change its name and see the persisted replacement | Create-project slice | Rename, reload and assert the new name and required validation/access behavior |
| Archive a project | Archive it and observe the agreed visibility behavior | Create-project slice | Archive, reload list/detail and assert visibility and access rules |

Rename and archive are parallel candidates only after create-project dependencies and shared-interface review. They are not automatically conflict-free. Required invalid-name and unauthorized scenarios belong in the relevant slice, not a future “hardening” issue.

## Refactoring

Prefer small behavior-preserving preparation with explicit regression proof over a generic foundation phase. Label enabling work honestly rather than pretending it delivers new user behavior.

For wide changes, expand → migrate compatible call sites in bounded batches → contract. Each increment should remain verifiable and green. If batches cannot stand alone, an integration-branch fallback requires human approval; label interim tasks as non-independent and do not claim each delivers an independently usable increment.

## Source and adaptation

Adapted from the earlier vertical-slice planning document in this repository, based on the supplied [DeepWiki explanation](https://deepwiki.com/mattpocock/skills/3.2-breaking-prds-into-vertical-slices) and [to-tickets skill at 6acc160e](https://github.com/mattpocock/skills/blob/6acc160e/skills/engineering/to-tickets/SKILL.md). Upstream principles include complete paths, demoable increments, context-sized tickets, explicit blockers, human refinement and expand–contract refactors. Candidate evidence, role boundaries, conditional parallel ownership and handling of non-green intermediate work are Razr adaptations, not claims of upstream enforcement.
