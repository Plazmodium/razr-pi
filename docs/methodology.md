# Razr methodology

Razr separates deciding what to deliver, building it, and checking it. Any development environment that can keep these roles and inputs separate can use the method. Amp is the first integration, not a second execution platform owned by Razr.

## Principles

- Agree on observable outcomes before implementation. Discover the requirements, non-goals and delivery scope with the human; get approval of the actual spec, not merely permission to explore.
- Deliver thin vertical slices: each should demonstrate useful behavior end to end. Make the first slice a tracer bullet through the real path, not a stack of disconnected layers. Parallelize only work with satisfied blockers and compatible shared interfaces.
- Use the project's source, tests and configuration as evidence. Keep decisions and open questions where the project normally keeps them. No mandatory spec filename, artifact schema, approval database or workflow state machine is required.
- Check the same frozen inputs independently. A different model in the builder's conversation, or a fork carrying builder history, is not an independent reviewer.
- Report what was observed. Passing tests cover their exercised cases, not all promises. Missing proof is not automatically a bug; a reproducible mismatch with an approved requirement is.
- Preserve human authority over changed intent, spending and external delivery. Merge belongs to the human.

## Roles

### Lead

Own discovery, the approved scope, and a practical plan. Resolve material product choices with the human and look up environmental facts. Hand the separate builder the approved spec, scope/write boundaries, small ordered slices and checks that demonstrate success. Keep the human's decision distinguishable from a proposed spec.

After implementation, freeze a commit or immutable snapshot containing the actual change, including relevant untracked files. Identify the base and candidate and keep unrelated dirty work out of the change. Give both reviewers the same approved spec and frozen change plus neutral prerequisites and check instructions. Do not send builder reasoning, conversation history or the other review report. Arrange fresh review contexts and parallel review when safe; if the environment cannot provide independence, report that limitation instead of simulating it.

Coordinate routine fixes and affected rechecks on an identified new snapshot. Preserve original failures and incomplete checks. Report remaining gaps and obtain delivery authorization before opening a PR. Do not add a routine third full review run or treat two favorable reports as permission to merge.

### Builder

Implement the approved scope without changing its meaning. Read affected code and project guidance; make the smallest working slice and run the relevant checks. Report changed paths, actual commands and outcomes, assumptions and unresolved gaps. Send material scope or risk changes to the lead. The builder's own verification does not substitute for independent review.

### Technical reviewer

Inspect the frozen implementation for correctness, regressions, boundary conditions, maintainability and relevant defensive security risks. Read surrounding code and exercise likely failures; do not just agree with the existing tests. Report actionable defects separately from optional improvements, with the smallest fix and reproduction evidence. Keep your review independent of the builder's reasoning and requirements review.

### Requirements reviewer

Compare the same frozen change with every approved observable requirement and non-goal. Exercise promised behaviors, including those absent from existing tests, and check scope drift. Report each check's inputs, expected result, observed result and gaps. Keep your review independent of the builder's reasoning and technical review.

## Decision guidance

- **Discovery opt-in:** begin discussing the goal, even without Git. It approves neither the spec nor implementation, spending, credentials or publication. Carry explicit scope and delivery permissions forward at handoff; do not infer them from the trigger.
- **Routine reversible mistake:** correct an in-scope setup or invocation error, preserve what failed, and rerun the affected check. A missing executable or credential leaves the check incomplete; it does not establish an implementation defect. Ask before installing, spending or changing credentials.
- **Reproducible defect:** return it to the builder. Identify the fixed snapshot, rerun the failing case and affected dependents, and route the affected changes back to the relevant reviewer(s). If both review areas changed, recheck both on that same new snapshot. Use a broader rerun only when the change or risk warrants it.
- **Intent, risk, cost or authority changes:** ask the human through the lead before proceeding. Consult an architect for a consequential architecture choice, or a defensive security specialist for a concrete security concern, not as routine extra gates.
- **Delivery:** report supporting checks and unresolved limits. Get authorization before push, PR creation or other publication; do not treat permission for one as permission for all. Stop at human review and merge. No automatic deploy or release follows.

These are coordination instructions, not an enforced sandbox. The [Amp hook](../integrations/amp/razr.js) adds guidance; it does not authenticate approvals, orchestrate workers, freeze files or verify reviewer independence.
