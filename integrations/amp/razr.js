export const description = 'Razr 0.2.0: start discovery with “Use Razr for this project: <goal>”.'

export default function register(amp) {
  amp.on('agent.start', ({ message, changesWorkflow }) => {
    if (changesWorkflow || !/^Use Razr for this project:[ \t]+[^\r\n]+$/i.test(message) || !message.slice(message.indexOf(':') + 1).trim()) return
    return { message: { display: true, content: `Razr 0.2.0: begin discovery here, even without Git. You are the lead. With the user, define the outcome, observable requirements, non-goals and delivery scope. Opt-in starts discovery only. Once the user approves the spec, turn it into a practical plan and give it to a separate builder via native Amp delegation. Ask an architect or defensive security specialist only when the problem calls for it.

Freeze one change (commit or immutable snapshot). Give two fresh independent reviewers the same change and approved spec, without the builder's reasoning or each other's findings. Run them in parallel when safe. The technical reviewer probes implementation risks; the requirements reviewer exercises each promised behavior, including ones missing from the tests. Both report inputs, expected and observed results, and gaps. A missing prerequisite makes a check incomplete; a reproducible mismatch is a defect.

The lead returns defects to the builder and verifies affected fixes and dependents on the new snapshot. No routine third full run. Correct routine reversible setup or invocation mistakes within scope, preserve the original result and rerun the affected check. Ask for a decision when intent, risk, cost or delivery authority changes. Open a PR only with authorization and supporting checks. Leave merge to the human. Use ordinary Amp tools; do not start the legacy Razr lifecycle or review the review tooling as part of delivery.` } }
  })
}
