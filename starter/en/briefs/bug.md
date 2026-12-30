# Fix a bug

Reproduce the defect, fix its cause and test the nearest fragile case.

Apply each check only when its condition in parentheses holds. Respect repository permissions. Isolate tests that write data.

- Scope the context (At the start of every task) — Start from the changed path. Read the project contract, local instructions and nearest test. Trace consumers when a contract changes. Name the decision that shapes your approach and the test that could prove it wrong.

- Reproduce before fixing (Reported defect) — Reduce the failure to the smallest sequence that fails for the expected reason. Keep the inputs and event order fixed through the repair. Run the same check and report the observed difference before and after.

- Scenario-driven TDD (Behavior change) — Specify the initial state, action and expected outcome. Write a test that fails for the intended reason before fixing the code. Show the initial failure and the same test passing after the fix. Simplify the code and verify the test still passes.

- Keep the patch focused (Local change) — Change the smallest coherent unit. Separate unrelated cleanup, dependency updates and generated files. Account for every changed file through the task or its verification.

- Scale checks to risk (During iteration) — Run the decisive check during an edit. Widen coverage when dependents are at risk. Reserve full validation for the final batch. List commands, timings and gaps. Check that two stages do not launch the same expensive suite.

- Separate evidence from simulation (Every handoff) — Separate observed behavior, simulated dependencies and remaining unknowns. Attach a checkable result to each claim. For each material risk, show an observation on the relevant revision or name the missing check.

Report what you observed or tested, what was simulated, and what remains unverified.

Examples and tools · [agent1](../rules/agent.md#agent1) · [agent5](../rules/agent.md#agent5) · [core2](../rules/core.md#core2) · [agent6](../rules/agent.md#agent6) · [agent8](../rules/agent.md#agent8) · [agent9](../rules/agent.md#agent9)
