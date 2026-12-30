# State & concurrency

<a id="state1"></a>

## State machine

*Multi-step flow*

**Guarantee** · List the states, the events, the allowed transitions, their conditions and their effects. No combination of booleans. A final state is never reopened: correcting it is a new operation.

**Proof** · Events repeated, out of order, after the final state. Interruption then resume at every step.

**What can go wrong** · With `isPaid`, `isShipped` and `isCancelled`, an order ends up both cancelled and shipped.

**Example** · A single `status` field: draft, paid, shipped, cancelled. "Ship" is only accepted from "paid". Refunding a shipped order creates a refund, without moving the order backwards.

**Tools** · XState, or more simply a TypeScript union type and a table of allowed transitions.

**Allowed transitions · State transition** · Define allowed transitions on the server. Check current state and deadlines at write time. Test a forbidden transition and a deadline missed before the expiry job runs. Verify rejection without lasting effects.

**Test case** · Cancel a parcel, then deliver a late “ready to ship” message. The parcel remains canceled and no shipping label is created.

**Test tools** · Vitest · Testcontainers

<a id="state2"></a>

## Atomicity

*Writes that belong together*

**Guarantee** · Say which ones succeed or fail together, and put them in a transaction. The default isolation (READ COMMITTED on Postgres) does not protect a multi-row rule that no constraint expresses. A transaction cannot wrap an external service.

**Proof** · Failure between two writes: no forbidden intermediate state. Tested on the real database.

**What can go wrong** · The account is debited, the server crashes, the order is never created.

**Example** · Debit the balance and create the order in the same transaction. The confirmation email goes out afterwards, separately.

**Tools** · SQL transactions, constraints (`UNIQUE`, `CHECK`, foreign keys), Postgres isolation levels.

**Atomic writes · Dependent writes** · Group inseparable writes in one transaction. Wait for commit before reporting success. Force a failure between writes. Verify from another connection that the initial state remains intact.

**Test case** · Force the last order line to fail on insert. A fresh read must find the full cart and no partial order.

**Test tools** · PostgreSQL · Testcontainers

<a id="state3"></a>

## TOCTOU

*Check then act*

**Guarantee** · TOCTOU stands for "time of check to time of use": between the check and the action, someone else may have changed the state. Condition and effect must fit in a single indivisible operation: a conditional write, a database constraint, or a lock.

**Proof** · Two actors pass the check at the same time, only one effect succeeds.

**What can go wrong** · Two people take the last seat: both reads see "1 left", both bookings go through.

**Example** · `UPDATE seats SET remaining = remaining - 1 WHERE id = ? AND remaining > 0`, then check whether a row was modified. The check and the write are one.

**Tools** · Conditional `UPDATE ... WHERE`, `SELECT ... FOR UPDATE`, unique constraint.

**Check at the point of use · Conflicting writes** · Include the business condition in the atomic write. Check the affected row count before confirming. Pause the first transaction before commit and start a conflicting write. Verify exactly one succeeds and the invariant holds.

**Test case** · Pause publishing after the permission check, then revoke the editor role. On resume the article must remain a draft.

**Test tools** · PostgreSQL · Supertest

<a id="state4"></a>

## Optimistic locking (CAS)

*Two people edit the same thing*

**Guarantee** · CAS stands for "compare and swap": the write only goes through if the version in the database is still the one you read. Otherwise you re-read, then merge or ask the user.

**Proof** · Two edits started from the same version: no silent overwrite, the loser's draft is recoverable.

**What can go wrong** · Two people edit the same record. The last one to save wipes out the other's work without anyone knowing.

**Example** · Each record carries a `version` number. `UPDATE ... WHERE id = ? AND version = 7`: zero rows modified means someone else got there first.

**Tools** · A version column and an explicit `UPDATE ... WHERE version = ?`: TypeORM's `@VersionColumn` bumps the version but does not guard the write on its own. In HTTP, the `ETag` and `If-Match` headers.

**Compare and swap · Versioned update** · Compare the supplied version with the current one and increment it in the same conditional write. Submit two edits from the same version. Verify a conflict protects the first change and the version advances only once.

**Test case** · Open a document in two tabs. Rename it in one and save the stale copy in the other. The new title survives and the second tab reports a conflict.

**Test tools** · Playwright · Supertest

<a id="state5"></a>

## Idempotency

*Anything that can be replayed*

**Guarantee** · Replaying the same request does not produce a second effect. The client generates a unique key per intent and stores it before sending, so it survives a restart. The server records it with a unique constraint in the same transaction as the effect. Same key with different content: rejected.

**Proof** · Simultaneous double send, lost response, crash after the effect, retry the next day: a single effect.

**What can go wrong** · The network drops after the tap on "Pay". The app retries and the customer is charged twice.

**Example** · The app creates an `idempotencyKey` when the payment screen opens and sends it with every attempt. The server returns the result already recorded for that key.

**Tools** · `Idempotency-Key` header, modeled on the Stripe API, and a unique constraint in the database.

**Idempotency · Keyed, retryable write** · Persist one key per intent before sending. Check access on every attempt. Bind the key to the account, payload and result in the business transaction. Retry after restart and verify the same result with a single effect. Confirm rejection of the same key with a different payload.

**Test case** · Send the same ticket creation request twice, then deliberately create another ticket with the same title. Expect exactly two tickets in total.

**Test tools** · Supertest · PostgreSQL

<a id="state6"></a>

## Lease and fencing token

*Scheduled jobs, several servers*

**Guarantee** · A lease is a lock with a limited duration, so that a single instance does the work. Since it can expire in the middle of the work, each lease acquisition gets an increasing number, and the resource rejects writes carrying an older number (fencing). A Redis `SET NX EX` lock alone does not give this guarantee.

**Proof** · A freezes, its lease expires, B takes over, A wakes up: A can neither overwrite nor commit B's work.

**What can go wrong** · Two servers run the same nightly job and each sends the invoice to the customer.

**Example** · Server A gets lease number 12 and freezes. B gets 13 and writes. When A resumes and writes with 12, the database rejects it because 12 is lower than 13.

**Tools** · A generation counter stored with the resource, checked by every write. Postgres advisory locks (`pg_advisory_lock`) and Redlock on Redis give exclusion, not that token. BullMQ for repeating jobs.

**Leases and fencing tokens · Lease handoff** · Issue an increasing fencing token on each lease acquisition. Have storage reject stale tokens on every write. Pause the first holder until its successor writes. Verify all late writes from the first holder are rejected.

**Test case** · Block an old ranking job just before publication. After another worker takes over and publishes, release the old job. The newer ranking must remain visible.

**Test tools** · PostgreSQL · Testcontainers

<a id="state7"></a>

## Session isolation

*Asynchronous work on the client*

**Guarantee** · Every in-flight request is tied to the account that started it. Its response is ignored if the account has changed in the meantime: in-memory state, cache, device storage and navigation are all left untouched.

**Proof** · A starts a request, logs out, B logs in, A's request completes: nothing from A shows up for B.

**What can go wrong** · On a shared phone, the previous account's data shows for a second in the next account.

**Example** · A session counter goes up on every login or logout. When a response arrives, compare its number to the current counter before writing anything.

**Tools** · `AbortController` to cancel in-flight requests. TanStack Query's `queryClient.clear()` on logout.

**Session isolation · Account switch** · Scope requests, caches and queued writes to the session. Discard responses from ended sessions. Switch accounts before a pending reply and offline recovery. Verify the new account neither sees nor resends the previous account’s data.

**Test case** · Queue a comment offline under account A. Switch to B and reconnect. No comment from A may be posted as B.

**Test tools** · Maestro · WireMock

<a id="state8"></a>

## Mutation convergence

*Optimistic UI*

**Guarantee** · Separate what the server has confirmed from what is still pending. A failure rolls back only its own change, not the whole screen.

**Proof** · Interleaved successes and failures, event received during a write, reconnection.

**What can go wrong** · The user ticks two boxes quickly. The first request fails, the app restores the previous state, and the second box, which was saved, gets unticked.

**Example** · Keep the confirmed list and, separately, the list of pending actions. The screen shows the first plus the second. A failure removes a single pending action.

**Tools** · TanStack Query optimistic mutations (`onMutate`, `onError`, `onSettled`).

**Optimistic updates · Optimistic updates** · Keep confirmed state and track edits separately. On rejection, remove only the rejected edit and recompute the view. Confirm the second edit before rejecting the first. Verify the second survives a refresh.

**Test case** · Add a cart item and change the shipping method before the reply arrives. An out-of-stock rejection removes the item and preserves the shipping choice.

**Test tools** · Playwright · MSW
