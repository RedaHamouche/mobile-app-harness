# API design

<a id="api1"></a>

## Latency budget

*API latency at risk*

**Guarantee** · Define the request path, traffic volume and latency target. Separate network, queue and database time.

**Proof** · Compare median, p95, error rate and throughput before and after under identical load and data. Report sample size.

**Example** · In 100 test searches, slow 10 responses past the budget. The median may stay flat, but the 95th percentile must reveal the breach.

**Tools** · k6 · OpenTelemetry

<a id="api2"></a>

## Actionable errors

*API error*

**Guarantee** · Document a stable error type independent of translated text. Keep internal details out of the response.

**Proof** · Switch languages and verify the same recovery action. Test an unknown error type and verify fallback behavior.

**Example** · Return the same quota error with a translated message, then with no message. The client must offer to free up space in both cases.

**Tools** · MSW · Playwright

<a id="api3"></a>

## HTTP preconditions

*Conditional HTTP update*

**Guarantee** · Send a strong validator in If-Match. Check it at write time.

**Proof** · Submit an edit with a stale validator after a concurrent write. Verify a 412 response, intact stored data and a recoverable draft.

**Example** · Read a rate, edit it elsewhere, then try deleting it with its old ETag. Expect a 412 response and verify that the updated rate still exists.

**Tools** · curl · Supertest

<a id="api4"></a>

## Oldest client contract

*Contract change*

**Guarantee** · Keep a request and decoder from the oldest supported client. Introduce new representations before retiring old ones.

**Proof** · Replay the old request and decode the current response with the old client. Also check an unknown status and a missing optional field.

**Example** · Add a “paused” subscription status. The old client must still open the list and avoid presenting the unknown status as active.

**Tools** · Pact · Vitest
