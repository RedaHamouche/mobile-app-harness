---
name: harness-api
description: Change an API contract, permissions or concurrent writes. Skip client-only wording changes.
---

# Verify the contract

Read `.agent-harness/workflow.md` from the root if needed. Choose the main risk in `.agent-harness/briefs/`. For review alone, stay read-only and propose the test without running it.

- `write.md` for a mutation. Compare the response and persisted effects after a lost reply. For a read endpoint, check the contract, permissions, query cost and any relevant read risks the router identified.
- `auth.md` for permissions. Compare two accounts against the same target. Inspect business data and audit records separately.
- `concurrency.md` for a race. Control the order of two writes and query the result through an independent connection.

Isolate tests that write data. If the target engine is unavailable, separate locally tested behavior from outstanding integration checks. Report the observable result and the test that demonstrates it.
