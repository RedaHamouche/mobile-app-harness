# Handle concurrent writes

Use the project’s database engine in isolation. Force two writes to overlap in a known order. Inspect the stored result after both replies.

Apply each check only when its condition in parentheses holds. Respect repository permissions. Isolate tests that write data.

- Invariants and authority (Shared invariant) — Name the rule that must always hold. Enforce it in the authoritative system when committing the write. Force two conflicting requests to overlap. Check both responses and read the final state from an independent connection.

- Real services in integration tests (External dependency) — Connect the adapter to the real service in an isolated test environment. Identify any simulated components. Check the observable result through an independent client. For durability claims, read the data after a restart.

- Atomic writes (Dependent writes) — Group inseparable writes in one transaction. Wait for commit before reporting success. Force a failure between writes. Verify from another connection that the initial state remains intact.

- Check at the point of use (Conflicting writes) — Include the business condition in the atomic write. Check the affected row count before confirming. Pause the first transaction before commit and start a conflicting write. Verify exactly one succeeds and the invariant holds.

- Compare and swap (Versioned update) — Compare the supplied version with the current one and increment it in the same conditional write. Submit two edits from the same version. Verify a conflict protects the first change and the version advances only once.

- HTTP preconditions (Conditional HTTP update) — Send a strong validator in If-Match. Check it at write time. Submit an edit with a stale validator after a concurrent write. Verify a 412 response, intact stored data and a recoverable draft.

- Idempotency (Keyed, retryable write) — Persist one key per intent before sending. Check access on every attempt. Bind the key to the account, payload and result in the business transaction. Retry after restart and verify the same result with a single effect. Confirm rejection of the same key with a different payload.

- Lost reply (Unconfirmed write) — After a timeout, keep the write pending. Follow the contract to query status or retry with the same key. Never retry automatically without a replay guarantee. Drop the reply after commit. Verify no duplicate effect and keep any unresolved outcome visible.

Report what you observed or tested, what was simulated, and what remains unverified.

Examples and tools · [core4](../rules/core.md#core4) · [core9](../rules/core.md#core9) · [state2](../rules/state.md#state2) · [state3](../rules/state.md#state3) · [state4](../rules/state.md#state4) · [api3](../rules/api.md#api3) · [state5](../rules/state.md#state5) · [network3](../rules/network.md#network3)
