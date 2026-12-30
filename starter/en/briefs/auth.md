# Check authorization

Use two test accounts. A denial must leave business data unchanged. Check any required audit records separately.

Apply each check only when its condition in parentheses holds. Respect repository permissions. Isolate tests that write data.

- Per-route access checks (Protected HTTP route) — Validate the session, parameters and target permissions on the server. Deny the request if verification fails. Test without a session and then with an unauthorized account. Confirm both denials without leaking or modifying business data.

- Server-side authorization (Access by ID) — Check on the server that the account may perform this action on the target resource. Test two accounts with different permissions. Confirm that only the authorized account gets the requested result.

- Least privilege (Service account permissions) — Restrict each service identity to the operations and resources it needs. Run an intended operation and an out-of-scope operation in isolation. Verify that only the first succeeds.

- Revoke a session (Sign-out with session renewal) — Revoke the selected session’s renewal rights on the server. Honor the stated scope of sign-out. After sign-out, confirm that renewal fails for every revoked session and still works for unaffected sessions.

- Audit trail (Sensitive administrative action) — Record the actor, target, action, time and outcome. Restrict read and write access to the audit log. Locate an accepted action and a denied attempt. Check the records for leaked tokens or private content.

- Session isolation (Account switch) — Scope requests, caches and queued writes to the session. Discard responses from ended sessions. Switch accounts before a pending reply and offline recovery. Verify the new account neither sees nor resends the previous account’s data.

Report what you observed or tested, what was simulated, and what remains unverified.

Examples and tools · [http1](../rules/http.md#http1) · [privacy1](../rules/privacy.md#privacy1) · [privacy2](../rules/privacy.md#privacy2) · [privacy5](../rules/privacy.md#privacy5) · [privacy12](../rules/privacy.md#privacy12) · [state7](../rules/state.md#state7)
