---
name: harness-debug
description: Reproduce and fix a reported software defect. Keep diagnosis-only requests read-only.
---

# Isolate the cause

From the project root, read `.agent-harness/workflow.md` and `.agent-harness/briefs/bug.md` if needed. For diagnosis alone, stop at findings and the proposed test.

1. Reduce the report to an input, event order and observable difference. Find the first boundary where actual state diverges from the expected state.
2. For a fix, make a focused test fail at that boundary. A broken fixture does not reproduce the bug. For intermittent failures, control event order using rule `core10` from the router.
3. Fix the cause, replay the same inputs and exercise the nearest case that must stay unchanged. Report the command, before/after result and simulated dependencies.
