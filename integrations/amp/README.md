# Razr for Amp

This directory distributes the tested Mac 0.2.0 single-file plugin as [razr.js](razr.js). It registers only `agent.start`. On a matching prompt Amp appends its returned, visible methodology text; the lead, separate builder and two independent reviewers perform the work with ordinary Amp tools. The plugin does not launch models, create workers, write files, store approvals, register publishing tools or run a lifecycle.

The [portable methodology](../../docs/methodology.md) explains the roles and decision boundaries. No Git repository, Pi installation, Python core, project pin or server is needed for discovery. There is no second execution platform or required artifact format.

## Setup — instructions, not actions performed by this change

Review the source and choose the intended project folder. This repository deliberately does **not** put the plugin in `.amp/plugins/`, so checking out the source does not activate it. For explicit project-local setup, run the following from the target project folder, replacing `/path/to/razr` with the reviewed checkout path:

```sh
test ! -L .amp &&
  test ! -L .amp/plugins &&
  test ! -L .amp/plugins/razr.js &&
  test ! -e .amp/plugins/razr.js &&
  mkdir -p .amp/plugins &&
  cp "/path/to/razr/integrations/amp/razr.js" .amp/plugins/razr.js
```

The recipe refuses symlinks at `.amp`, `.amp/plugins` and the destination (including a dangling destination), and refuses an existing plugin rather than overwriting it. Inspect refused paths before proceeding. These checks assume the paths are not concurrently changed; this is not a race-proof installer. Check user-local and shared plugins too: avoid duplicate Razr copies or conflicting old entry points. Do not use an installer for another harness. No global installation or active-session loading was performed in this change.

Start a fresh Amp session in that folder and type `Use Razr for this project: <goal>`, replacing `<goal>` with a nonempty single line. Expect a visible message beginning `Razr 0.2.0: begin discovery here, even without Git.` and discovery led by the agent. An ordinary prompt should not add that message. This is a suggested interactive check, not a claimed model run. Existing conversations retain their earlier instructions; replacing or removing a plugin cannot retract them.

Opt-in concerns this conversation, not future sessions or enrollment of the project. The plugin is stateless: ordinary later prompts add no new guidance, and another matching prompt adds it again. Conversation context, not stored enrollment, carries the method forward.

## Exact trigger and limitations

- The prompt must start with `Use Razr for this project:` (case-insensitive), followed by at least one space or tab and a nonblank goal. Leading prose, leading whitespace, missing separator whitespace, empty goals and any CR/LF characters do not match. Inherited 0.2.0 behavior accepts U+2028/U+2029 inside a nonblank goal; the trigger does not reject every Unicode line separator.
- A truthy `changesWorkflow` suppresses the hook, including Amp's `ship` and `push_branch` canned workflows.
- Matching is text-only. The event's message text and `changesWorkflow` are not a direct-human provenance or authentication guard. A quoted or programmatically supplied matching event is not authenticated human consent. The hook does not inspect author identity, parent-thread identity or approval history.
- The trigger starts discovery only. Spec approval, spending, credentials, push, PR publication and merge authority remain separate human decisions. Guidance is not mechanical enforcement, a permissions sandbox or proof of execution or independence.

## Verification

Run from the repository root with Node 22.23.2 (tested). No dependency installation is needed:

```sh
node --test integrations/amp/razr.test.mjs
```

The ten Node built-in tests cover the exported registration API and captured hook plus the actual setup recipe read from this guide. Hook checks cover visible guidance, case/tab and Unicode-separator variants, discovery in an empty non-Git directory without context access or local writes, ordinary/empty/CR/LF negatives, Ship/Push suppression, repeated calls without enrollment, and the absence of other registration API use. Five disposable setup cases verify exact-byte clean installation, existing-plugin preservation/refusal, and refusal of a dangling destination or symlinked control directories without external writes. They require `/bin/sh` and ordinary `mkdir`/`cp`, but no dependencies, Amp, home-directory reference files, credentials or models. They are not a security sandbox for arbitrary plugin code.

With an installed Amp CLI, inspect its supported API and execute this file in the isolated CLI command, not the active session:

```sh
amp plugins show-docs
amp plugins exec integrations/amp/razr.js agent.start --data '{"message":"Use Razr for this project: a small CLI"}'
amp plugins exec integrations/amp/razr.js agent.start --data '{"message":"Fix this bug"}'
```

Historical observation from the initial portable port, not a new cleanup check: these commands ran using Amp `0.0.1798358444-gba1ebc` (2026-12-27). Its docs support `amp.on`, `AgentStartEvent.message`, `changesWorkflow`, and the returned `message: { content, display }`. Both `exec` calls exited 0 with no printed output; that is CLI acceptance, **not** observed UI guidance or a model following it. Observable return values are established by the Node tests. No active-session reload, model evaluation or independent review was performed in those checks.

For the complete portable project checks, run `node --test integrations/amp/razr.test.mjs tests/project.test.mjs`. The additional tests check local Markdown links/fragments, exact banner identity and dimensions, the concrete README trigger and absence of retired/discoverable resources. Report commands actually run against the current candidate separately from the historical observations above.

## Local reference provenance

The source was read from the actual Mac files `~/.local/share/razr-amp/0.2.0/{razr.js,README.md}`, not fetched remotely. The distributed `razr.js` is byte-identical to that reference and the installed `~/.config/amp/plugins/razr.js`, SHA256 `2be96e80c1a4549d3b3ac73300c437eed2a89a6afc059b8c8352d16d84f9ce16`. The reference README SHA256 is `3ff957671d6e283735f1bb61a19dce588693552460af49782aa6f13090087c01`. Those external files remain unchanged.

There is no source/text behavior change from 0.2.0. This guide replaces Mac-specific setup assumptions with explicit project-local instructions and makes the text-trigger limitation explicit. Reference parity was a local validation, not a portable test prerequisite. The [worked example](../../docs/worked-example.md) distinguishes tested hook behavior from illustrative delivery and maintainer-supplied experience.
