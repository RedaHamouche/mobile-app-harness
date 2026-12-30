# Migrate a database

Use an isolated, disposable copy. Verify version coexistence and recovery. Do not migrate shared environments.

Apply each check only when its condition in parentheses holds. Respect repository permissions. Isolate tests that write data.

- Expand and contract (Overlapping releases) — Expand the schema, backfill data and switch reads. Keep the old contract while supported versions depend on it. Alternate writes from both versions on the same data. Read each change back through both versions.

- Online migration (Migration under load) — Bound lock waits. Migrate in small batches and checkpoint each committed batch. Interrupt the backfill under load in isolation. Check write latency and verify no duplicate or missing records after resuming.

- Verified recovery (Backup verification) — Restore a backup in isolation. Measure recovery time and the gap from the last expected write. Read recent records and their dependencies through the restored system. Compare integrity and recovery measurements with the targets.

- Reproducible fixtures (Stateful tests) — Generate isolated synthetic data per test. Freeze the clock and prepare values on both sides of the boundary. Run two suites in parallel. Verify each sees only its own data and produces the same boundary results.

- Rollback rehearsal (Schema change) — Keep the schema compatible with both versions. Rehearse rollback before removing old fields. On an isolated copy, write with the new version and roll back the application. Verify the read and a subsequent write.

Report what you observed or tested, what was simulated, and what remains unverified.

Examples and tools · [data4](../rules/data.md#data4) · [data5](../rules/data.md#data5) · [data6](../rules/data.md#data6) · [data7](../rules/data.md#data7) · [ops7](../rules/ops.md#ops7)
