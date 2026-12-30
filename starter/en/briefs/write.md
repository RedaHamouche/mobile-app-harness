# Change an API

Check the contract and access rights. For a retryable write, drop the reply and count stored effects after recovery.

Apply each check only when its condition in parentheses holds. Respect repository permissions. Isolate tests that write data.

- Per-route access checks (Protected HTTP route) — Validate the session, parameters and target permissions on the server. Deny the request if verification fails. Test without a session and then with an unauthorized account. Confirm both denials without leaking or modifying business data.

- Explicit contracts (Optional field) — Define separate semantics for an omitted field, a null value and an empty string. Validate each variant at the boundary. Submit all three variants from the same initial state. Read back each result and confirm rejected inputs leave data unchanged.

- Atomic writes (Dependent writes) — Group inseparable writes in one transaction. Wait for commit before reporting success. Force a failure between writes. Verify from another connection that the initial state remains intact.

- Idempotency (Keyed, retryable write) — Persist one key per intent before sending. Check access on every attempt. Bind the key to the account, payload and result in the business transaction. Retry after restart and verify the same result with a single effect. Confirm rejection of the same key with a different payload.

- Lost reply (Unconfirmed write) — After a timeout, keep the write pending. Follow the contract to query status or retry with the same key. Never retry automatically without a replay guarantee. Drop the reply after commit. Verify no duplicate effect and keep any unresolved outcome visible.

- Latency budget (API latency at risk) — Define the request path, traffic volume and latency target. Separate network, queue and database time. Compare median, p95, error rate and throughput before and after under identical load and data. Report sample size.

- Actionable errors (API error) — Document a stable error type independent of translated text. Keep internal details out of the response. Switch languages and verify the same recovery action. Test an unknown error type and verify fallback behavior.

- Oldest client contract (Contract change) — Keep a request and decoder from the oldest supported client. Introduce new representations before retiring old ones. Replay the old request and decode the current response with the old client. Also check an unknown status and a missing optional field.

Report what you observed or tested, what was simulated, and what remains unverified.

Examples and tools · [http1](../rules/http.md#http1) · [core5](../rules/core.md#core5) · [state2](../rules/state.md#state2) · [state5](../rules/state.md#state5) · [network3](../rules/network.md#network3) · [api1](../rules/api.md#api1) · [api2](../rules/api.md#api2) · [api4](../rules/api.md#api4)
