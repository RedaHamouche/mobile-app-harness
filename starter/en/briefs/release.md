# Ship a release

Identify the tested build, critical path, failure signal and recovery. Publication requires authorization.

Apply each check only when its condition in parentheses holds. Respect repository permissions. Isolate tests that write data.

- Independent review (Cross-cutting or sensitive change) — Review the diff against the scenario and constraints. Form your own assessment before comparing it with the author’s. Tie each finding to a file, line and reproducible case. Name any paths left unchecked.

- Tie evidence to a revision (Before shipping) — Check the identity of the tested revision, built artifact and release candidate. Invalidate the result if the inputs changed. Attach the revision, artifact identifier and skipped checks. Confirm that the inputs stayed stable.

- Promotion from staging (Production release candidate) — Test the production candidate in staging. Separate environment settings and respect release permissions. Compare the immutable IDs of the tested artifact and the release candidate. Block promotion on any mismatch.

- Rollback rehearsal (Schema change) — Keep the schema compatible with both versions. Rehearse rollback before removing old fields. On an isolated copy, write with the new version and roll back the application. Verify the read and a subsequent write.

- Post-deployment smoke test (After deployment) — Check the served version and a critical path with a dedicated test account. Avoid external side effects. Confirm the expected result at the deployed address. Locate the intended revision in the trace for that path.

- Observability (Multi-stage processing) — Propagate an opaque correlation ID. Connect errors, timings and attempts without logging payloads. Trigger a controlled failure in isolation. Use the ID to locate the failing step and count attempts.

- Support older clients (Older installed apps) — Retain fields needed by supported versions. Provide an update path for expired clients. Complete the flow on the oldest supported client. Check that an expired client offers an update without looping.

- Plan for issues after store release (Native app rollout) — Plan a staged rollout and a remote switch for builds already installed. Disable the feature on an installed test candidate. Verify that the existing flow works without reinstalling.

Report what you observed or tested, what was simulated, and what remains unverified.

Examples and tools · [ops1](../rules/ops.md#ops1) · [agent12](../rules/agent.md#agent12) · [ops2](../rules/ops.md#ops2) · [ops7](../rules/ops.md#ops7) · [ops8](../rules/ops.md#ops8) · [ops9](../rules/ops.md#ops9) · [mobile3](../rules/mobile.md#mobile3) · [mobile5](../rules/mobile.md#mobile5)
