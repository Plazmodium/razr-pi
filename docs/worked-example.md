# Worked example: a small CLI change

## Illustrative expectations — not an execution record

This example shows how the [roles](methodology.md) cooperate. No approval, model run, review, PR or merge in this scenario is claimed to have happened.

1. A human starts a fresh Amp conversation with the reviewed plugin installed: `Use Razr for this project: add --json output to the status CLI`. The hook adds discovery guidance. The lead asks which fields and exit behavior consumers need rather than starting implementation.
2. The lead proposes a spec: `status --json` emits one JSON object with `status` and `version`, no progress text on stdout, and the existing exit status. Plain `status` stays unchanged. Non-goals: network access, new dependencies and publishing. The human must approve that concrete scope before build; typing the discovery trigger alone does not approve it.
3. After approval, the lead gives a separate builder that spec and a practical plan: first trace the real argument-to-output path with a successful JSON invocation and assertion of parsed fields; then cover failure exit behavior and plain-output compatibility. The builder implements and records the commands actually run and their observed outputs. No architecture or security consultation is needed unless a concrete design or defensive security question appears.
4. The lead freezes the actual change and approved spec under a single identified commit or immutable snapshot, including relevant untracked files and excluding unrelated dirty work. Both reviewers receive that same input plus neutral setup instructions in fresh contexts, not a fork of the builder conversation, builder reasoning or the other report. The technical reviewer probes argument parsing and regressions; the requirements reviewer runs successful, failing and plain invocations against the promised outputs, including any cases the builder's tests omitted.
5. Suppose the requirements reviewer observes progress text before the JSON object: that is a reproducible mismatch, so the lead returns it to the builder. Suppose the technical reviewer cannot find the CLI executable because the documented local build step was omitted: preserve the incomplete result, perform the reversible in-scope build and rerun that check. Do not label the missing executable a product bug or claim it passed. Installing a dependency or using a paid service would require separate permission.
6. The builder fixes the stdout defect. The lead identifies the new snapshot and coordinates the failing JSON check, plain-output regression and affected dependent/reviewer rechecks against it. There is no routine third full run; broaden verification if the changed code warrants it. Changed product intent goes back to the human, not into a silent fix.
7. The lead summarizes observed checks and remaining gaps. A push or PR needs delivery authorization; neither discovery opt-in nor favorable reviews grant it. The human reviews the final PR and owns merge. No deployment follows automatically.

The spec and observations can live in existing issue notes, project docs or a handoff message. The example does not require a new artifact format or approval database.

## Historical local checks from the initial portable port

The following observations are retained from the source port, not checks newly run for the tree cleanup. To check the current candidate, run `node --test integrations/amp/razr.test.mjs tests/project.test.mjs` from the repository root and report that run separately.

The builder ran `node --test integrations/amp/razr.test.mjs` with Node 22.23.2: five tests passed after correcting an erroneous test expectation that a trailing newline would match. The plugin itself was not changed to accommodate the test. The positive test invokes the exported hook from an empty non-Git directory and observes a visible guidance return value without local file writes. Negative cases observe `undefined`, including ordinary prompts and canned Ship/Push workflows.

During the setup-guidance repair, `node --test --test-name-pattern='documented setup' integrations/amp/razr.test.mjs` first ran against the original recipe: clean setup and existing-plugin refusal passed, but all three symlink cases failed by writing outside the disposable project. Dangling-destination and linked-plugins cases created external `razr.js`; linked-`.amp` created external `plugins/razr.js`. After adding explicit symlink refusals, the same targeted command passed all five setup cases, and `node --test integrations/amp/razr.test.mjs` passed the expanded ten-test suite. Changing the source fixture to `source checkout` then reproduced a clean-setup failure (exit 1); quoting the complete source operand restored five targeted passes and ten suite passes. This preserves the initial five-test result as history, not as the current suite count. All setup fixtures were disposable and removed; no active plugin was installed.

The builder also ran the `amp plugins show-docs` and two `amp plugins exec` commands documented in the [integration guide](../integrations/amp/README.md#verification). The CLI accepted the file and exited 0 but printed no result, so this is not proof of a visible UI message or model behavior. No plugin installation, active-session loading, model evaluation, independent reviews or delivery action was part of those checks.

## Maintainer-supplied experience — not plugin end-to-end proof

Gabor reviewed and merged SQRL-005 PR #6 using direct Amp reviews. This is a maintainer-supplied fact, not a remote verification performed here. It was **not** plugin-driven end-to-end execution. It does not establish that the hook launched reviews, authenticated approval or automated delivery.
