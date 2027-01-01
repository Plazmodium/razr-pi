![A sleeping pug in the cozy Razr coding workshop](assets/razr-banner.png)

# Razr

Razr is a portable software development methodology: agree on the outcome, give a separate builder a practical plan, check one frozen change with two independent reviewers, and leave merge to the human. It is guidance for people and agents, not a lifecycle engine or mechanical approval system.

Use it when an agent-assisted change needs clear scope, evidence that the promised behavior works, and review that does not simply inherit the builder's assumptions. The method is usable without the plugin in any environment that can keep these roles and their inputs separate.

## Start with a concrete goal

For the Amp integration, you need an installed Amp CLI and a reviewed checkout of this source. Follow the explicit project-local [setup instructions](integrations/amp/README.md#setup--instructions-not-actions-performed-by-this-change) in your intended project folder. Checking out this repository does not activate the hook: the distributable is `integrations/amp/razr.js`, not an auto-loaded `.amp/plugins/` file here.

Start a fresh Amp session in that folder and type this single line:

```text
Use Razr for this project: add --json output to the status CLI
```

Replace the goal with your own. The prompt must begin with `Use Razr for this project:`, followed by a space or tab and a nonblank goal, with no leading prose or line breaks; matching is case-insensitive. No Git repository is needed to begin discovery. See the [exact trigger and limitations](integrations/amp/README.md#exact-trigger-and-limitations) for edge cases and canned-workflow suppression.

1. **Discover with the lead.** The lead asks what consumers need and proposes observable requirements. For this example: `status --json` emits one JSON object with `status` and `version`, no progress text on stdout, and the existing exit status; plain `status` stays unchanged. Network access, new dependencies and publishing are out of scope.
2. **Approve the actual spec.** Confirm or revise those requirements before implementation. The trigger only opts into discovery; it is not spec approval or permission to spend, use credentials or publish.
3. **Build separately.** The lead hands the approved spec and a small ordered plan to a separate builder. The builder implements the real CLI path, checks JSON output, failure exit behavior and plain-output compatibility, and reports commands actually run and their results.
4. **Review independently.** The lead freezes one commit or immutable snapshot of the actual change. Two fresh reviewers receive the same change and approved spec, without builder reasoning, builder conversation history or each other's findings. The technical reviewer probes correctness and regressions; the requirements reviewer exercises every promised behavior, including cases missing from tests.
5. **Fix, recheck and hand back.** The lead returns defects to the builder and coordinates affected checks and reviewer rechecks on an identified new snapshot. The lead reports evidence and gaps; push, PR creation and other publication need explicit authorization. The human owns merge. Nothing automatically deploys or releases.

This is an illustrative walkthrough, not a claimed execution. The [worked example](docs/worked-example.md) expands it with failure handling and separately labeled local checks and maintainer-supplied experience.

## What Amp does — and what is guidance

Amp supplies the host agent, ordinary tools and native delegation. The optional plugin registers an `agent.start` hook: on a matching prompt, Amp appends its returned, visible discovery guidance. The lead, builder and reviewers then do the work using ordinary Amp capabilities; the plugin does not orchestrate them.

The hook creates no workers, state, approval records or PRs. It does not freeze files, verify reviewer independence, authenticate consent or enforce a permissions sandbox. The text trigger is not a direct-human provenance guard. Following the method remains a responsibility of the people and agents using it.

- [Principles, roles and decision boundaries](docs/methodology.md) — the portable method, independent of runtime and file format.
- [Vertical slices and proof](docs/vertical-slices.md) — planning useful increments, with an optional [slice template](templates/vertical-slice.md).
- [Amp integration](integrations/amp/README.md) — setup, supported behavior and verification limits.
- [Repository instructions](AGENTS.md) — the active development route for this checkout.

## Verify locally

With Node 22.23.2 (the tested version), from this checkout:

```sh
node --test integrations/amp/razr.test.mjs tests/project.test.mjs
```

The focused tests need no packages, credentials, models or reference files from the maintainer's home directory. They exercise the hook and safe setup recipe, local document links, the banner and the cleaned project boundary. See the [integration guide](integrations/amp/README.md#verification) for supported Amp CLI checks and their limits. Tests do not prove that a model follows guidance or that independent reviews happened.
