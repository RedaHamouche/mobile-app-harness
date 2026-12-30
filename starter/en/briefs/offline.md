# Recover offline

Go offline right after submitting. Restart the app, reconnect and verify the outcome on the right account.

Apply each check only when its condition in parentheses holds. Respect repository permissions. Isolate tests that write data.

- Confirm only what happened (Background submission) — Distinguish local persistence, pending delivery and remote confirmation. Disconnect before the reply. Check that the local copy remains visible and success waits for confirmation.

- Resume an offline submission (Unreliable network write) — Persist the operation locally before sending. Reuse its ID on each retry for server-side deduplication. Drop the reply after the write, restart the app and reconnect. Verify one lasting effect and removal of the pending operation.

- Handle lifecycle interruptions (Background transition) — Save edits as the user types. Refresh remote data on return while preserving local changes. Terminate the background process and change unrelated data remotely. Verify both changes after relaunch.

- Session isolation (Account switch) — Scope requests, caches and queued writes to the session. Discard responses from ended sessions. Switch accounts before a pending reply and offline recovery. Verify the new account neither sees nor resends the previous account’s data.

- Optimistic updates (Optimistic updates) — Keep confirmed state and track edits separately. On rejection, remove only the rejected edit and recompute the view. Confirm the second edit before rejecting the first. Verify the second survives a refresh.

- Retry with backoff and jitter (Transient failure) — Retry only replayable operations after transient failures. Increase delays with jitter and cap attempts. Simulate a prolonged outage with a controlled clock. Verify calls spread out and stop at the configured limit.

- Idempotency (Keyed, retryable write) — Persist one key per intent before sending. Check access on every attempt. Bind the key to the account, payload and result in the business transaction. Retry after restart and verify the same result with a single effect. Confirm rejection of the same key with a different payload.

Report what you observed or tested, what was simulated, and what remains unverified.

Examples and tools · [ui3](../rules/ui.md#ui3) · [mobile1](../rules/mobile.md#mobile1) · [mobile2](../rules/mobile.md#mobile2) · [state7](../rules/state.md#state7) · [state8](../rules/state.md#state8) · [network4](../rules/network.md#network4) · [state5](../rules/state.md#state5)
