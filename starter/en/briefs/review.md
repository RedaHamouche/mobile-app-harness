# Review a patch

Rank reproducible findings by impact. Include file and line, then identify missing checks.

Stay read-only. Assess existing evidence for the relevant cases. Propose missing tests without editing files or data.

- Scope the context (At the start of every task) — Start from the changed path. Read the project contract, local instructions and nearest test. Trace consumers when a contract changes. Name the decision that shapes your approach and the test that could prove it wrong.

- Bound the agent’s authority (Before an external action) — Distinguish reading, local editing and publishing. Check the authorized target and scope before a lasting action. Report the action actually taken, its target and any pending steps.

- Independent review (Cross-cutting or sensitive change) — Review the diff against the scenario and constraints. Form your own assessment before comparing it with the author’s. Tie each finding to a file, line and reproducible case. Name any paths left unchecked.

- Separate evidence from simulation (Every handoff) — Separate observed behavior, simulated dependencies and remaining unknowns. Attach a checkable result to each claim. For each material risk, show an observation on the relevant revision or name the missing check.

Report what you observed or tested, what was simulated, and what remains unverified.

Examples and tools · [agent1](../rules/agent.md#agent1) · [agent4](../rules/agent.md#agent4) · [ops1](../rules/ops.md#ops1) · [agent9](../rules/agent.md#agent9)
