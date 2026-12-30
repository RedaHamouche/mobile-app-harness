# Network & recovery

<a id="network1"></a>

## Signal, then re-read (pull over push)

*Push notification, webhook, WebSocket*

**Guarantee** · A signal says "something changed", it does not carry the truth. You then re-read the state from the system of record, and a catch-up read recovers lost signals. A webhook is authenticated by its signature before any processing.

**Proof** · Signal missing, received twice, received late, reconnection after an outage: the state ends up correct, with a bounded number of requests.

**What can go wrong** · The "payment succeeded" webhook gets lost. The order stays "pending" forever.

**Example** · On receiving the webhook, re-read the payment from the provider. On app open and on reconnection, re-read the pending orders.

**Tools** · Webhook signature verification (Stripe, Svix). TanStack Query refetch on focus and on reconnect.

**Refresh after a notification · Remote notification** · Refetch through the active session on notification and on return to the foreground. Delay a notification, then simulate a missing one. Verify both recovery paths retrieve current state.

**Test case** · Open an old departure alert after receiving a cancellation notice. The app must fetch the trip again and show the cancellation despite the order of notifications.

**Test tools** · Maestro · WireMock

<a id="network2"></a>

## Outbox, inbox

*Write to the database and notify another system*

**Guarantee** · The message to send is written to a table (outbox) in the same transaction as the change. A separate process sends it afterwards. This is the transactional outbox. The message can arrive twice and out of order: the recipient records what it has already processed (inbox). A message that keeps failing is set aside and reported.

**Proof** · Crash before and after the write, then after the send: nothing lost, no business duplicate.

**What can go wrong** · The order is saved, the server crashes before notifying the warehouse, and nothing is ever shipped.

**Example** · A transaction inserts the order and an "order created" row into `outbox`. A worker reads that table, sends, then marks the row as delivered.

**Tools** · An `outbox` table and a worker. BullMQ for the queue. Debezium to read the table without custom code. A dead letter queue for failed messages.

**Transactional outbox and inbox · Asynchronous event** · Store the outgoing event in the business transaction. On receipt, deduplicate its ID in the transaction that applies its effect. Stop the relay after delivery and before acknowledgment. Verify redelivery leaves exactly one durable effect.

**Test case** · Stop the process immediately after it saves an invoice. On restart the relay must recover the event and the ledger must contain just one posting.

**Test tools** · PostgreSQL · RabbitMQ

<a id="network3"></a>

## Timeout, unknown outcome

*Any remote call*

**Guarantee** · Every call has a maximum duration. A timeout does not mean nothing happened on the other side: keep the operation id and re-read its state before any retry.

**Proof** · Effect applied but response lost: the operation is marked "to verify", then resumed without a duplicate.

**What can go wrong** · The payment provider does not answer within ten seconds. The app shows "failed", the user tries again, and both payments go through.

**Example** · Three possible outcomes: succeeded, declined, unknown. For "unknown", query the provider with the operation id before offering a retry.

**Tools** · `AbortSignal.timeout()` with `fetch`, the axios `timeout` option.

**Lost reply · Unconfirmed write** · After a timeout, keep the write pending. Follow the contract to query status or retry with the same key. Never retry automatically without a replay guarantee. Drop the reply after commit. Verify no duplicate effect and keep any unresolved outcome visible.

**Test case** · Delay a booking reply beyond the client timeout. The booking stays pending until server confirmation and only one seat is occupied.

**Test tools** · Toxiproxy · Testcontainers

<a id="network4"></a>

## Retry, backoff, jitter

*Transient error*

**Guarantee** · Tell apart transient errors, permanent errors, conflicts and unknown outcomes. Retry only when it is safe, with a growing delay (backoff) and some randomness (jitter) so that clients do not all retry at once. A single layer of the code decides the number of attempts.

**Proof** · Long outage, burst, cancellation: bounded number of calls.

**What can go wrong** · Three layers each make three attempts: up to 27 calls for one click. The struggling service is finished off by its own clients.

**Example** · Wait 1 s, then 2 s, then 4 s, each delay adjusted by a bit of randomness, and give up after three retries or ten seconds in total.

**Tools** · `p-retry`, `axios-retry`, the TanStack Query `retry` option. The provider's `Retry-After` header.

**Retry with backoff and jitter · Transient failure** · Retry only replayable operations after transient failures. Increase delays with jitter and cap attempts. Simulate a prolonged outage with a controlled clock. Verify calls spread out and stop at the configured limit.

**Test case** · Have a test service return two 503 errors followed by a 400. Check the delays between the three calls and verify there is no fourth attempt.

**Test tools** · WireMock · Vitest

<a id="network5"></a>

## Circuit breaker

*Dependency down*

**Guarantee** · After a certain number of failures, stop calling the service for a while (open circuit), then let a few trial calls through to see if it is back. The fallback never confirms a critical result.

**Proof** · The three states (closed, open, half-open), a relapse, a recovery without a flood of calls.

**What can go wrong** · A third-party service takes thirty seconds to fail. Every request waits for it and the whole application slows down.

**Example** · After five failures in a row on the exchange rate service, answer "unavailable" right away for thirty seconds, then test one call.

**Tools** · `opossum` or `cockatiel` in Node.

**Circuit breaker · Failing dependency** · Suspend calls at the failure threshold. Allow a probe after the cooldown before restoring traffic. Verify zero calls during cooldown. Force a failed probe followed by a successful one and check that suspension extends then ends.

**Test case** · Take the recommendation service offline. Once the circuit opens, product pages must load without waiting for the provider timeout.

**Test tools** · WireMock · OpenTelemetry

<a id="network6"></a>

## Bulkheads

*Shared resource*

**Guarantee** · Give each use its own quota of connections, queue slots or workers, so that one saturated use does not starve the others. This does not require splitting into microservices.

**Proof** · One dependency saturated: the other flows are still served.

**What can go wrong** · The report export takes every database connection. Nobody can log in anymore.

**Example** · Ten connections reserved for exports, forty for the rest. One export too many waits its turn without touching the others.

**Tools** · Separate connection pools, `p-limit`, distinct BullMQ queues per use.

**Resource bulkheads · Shared resources** · Set separate concurrency limits for background and interactive work. Reserve capacity for priority actions. Saturate background capacity in isolation. Verify priority calls still meet their deadline.

**Test case** · Hold all running thumbnail jobs. A password reset request must still enter its own queue and finish within the agreed time limit.

**Test tools** · BullMQ · OpenTelemetry

<a id="network7"></a>

## Backpressure

*Overload*

**Guarantee** · When work arrives faster than it gets processed, the queue has a maximum size and a maximum age. Decide in advance what to do with the excess: reject, delay, merge, or drop what is stale. A durable obligation is never dropped.

**Proof** · Burst beyond capacity: bounded memory, nobody waits forever.

**What can go wrong** · The queue grows without limit, memory blows up, and everything is lost at once on restart.

**Example** · Beyond 1000 pending jobs, the API answers 503 with `Retry-After: 30` (or 429 if this client's own quota is exceeded). Five pending "new message" notifications are merged into one.

**Tools** · BullMQ `concurrency` and `limiter` options, `p-queue`, HTTP 503 or 429 responses with `Retry-After`.

**Backpressure · Queue saturation** · Bound the queue and slow producers at capacity. Tell clients when to retry. Exceed capacity in a test environment. Measure peak queue size and verify retry guidance on each rejection.

**Test case** · Pause the consumer of a 20-slot queue and submit 25 jobs. The first 20 enter the queue and the remaining 5 receive an explicit temporary rejection.

**Test tools** · BullMQ · Vitest

<a id="network8"></a>

## Compensation

*Operation across several systems*

**Guarantee** · You cannot undo in one go an operation that touches several systems. Record progress step by step, and "cancel" is a new operation (a refund), which can also fail and has its own fallback.

**Proof** · Failure at each step, restart in the middle, compensation rejected.

**What can go wrong** · The payment is captured, the hotel booking fails, and nobody refunds.

**Example** · Steps: pay, book, confirm. If "book" fails, start "refund" and track its state to the end.

**Tools** · The saga pattern. Temporal to orchestrate durable steps without writing it yourself.

**Compensating actions · Partial distributed failure** · Track each effect by ID. On definitive rejection, schedule a retryable compensation for that effect. Interrupt processing after compensation and restart it. Verify only the intended effect was reversed, exactly once.

**Test case** · Reserve two rooms separately and cancel the first reservation twice after payment fails. Exactly one room becomes available and the second remains booked.

**Test tools** · WireMock · PostgreSQL
