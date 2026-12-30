# Foundations

<a id="core1"></a>

## DDD, Clean Architecture

*Always*

**Guarantee** · Business rules live in a "domain" folder as pure code. Database, network and SDKs sit behind interfaces (ports), implemented elsewhere (adapters). Screens and controllers only chain the calls.

**Proof** · The decision is tested without a framework or network. The real wiring is checked when mocks do not prove the contract.

**What can go wrong** · The same rule is copied into three screens and a controller, then drifts. Switching vendors means rewriting everything.

**Example** · "Who can edit an order" is a pure function `canEdit(order, user)`. The screen calls it, and so does the API. The port `IOrderRepository` says what the domain needs, the Postgres adapter provides it.

**Tools** · Hexagonal architecture (ports and adapters). `dependency-cruiser` or `eslint-plugin-boundaries` to stop the domain from importing the framework.

**DDD and Clean Architecture · Domain logic** · Isolate the decision in the domain. Define the required ports and keep external dependencies in adapters. Test the rule without a database or network, then verify each changed adapter against the real service in isolation.

**Test case** · Submit an expired coupon at checkout and through an import. Both paths reject the discount even when the import bypasses the UI.

**Test tools** · Vitest · ESLint

<a id="core2"></a>

## Scenario-driven TDD

*New or fixed behavior*

**Guarantee** · First the scenario in sentences (given, when, then), then a failing test, then the minimum code to make it pass, then the cleanup. A cleanup with no behavior change keeps the existing tests.

**Proof** · The test was seen failing first, for the right reason. No artificial test on a piece of copy or a comma.

**What can go wrong** · The test is written after the fact and validates what the code does, not what it was supposed to do.

**Example** · "Given an empty cart, when I check out, then the order is rejected." The test fails (red), you add the check, it passes (green).

**Tools** · Jest or Vitest for tests. Cucumber or `jest-cucumber` if you want to run the Gherkin files directly.

**Scenario-driven TDD · Behavior change** · Specify the initial state, action and expected outcome. Write a test that fails for the intended reason before fixing the code. Show the initial failure and the same test passing after the fix. Simplify the code and verify the test still passes.

**Test case** · Reproduce the loss of a title’s last character on save. The test should read “Fil” before the fix and “Film” after it.

**Test tools** · Jest · Playwright

<a id="core3"></a>

## SOLID, KISS, YAGNI

*Always*

**Guarantee** · One responsibility per unit, the simplest solution, nothing built for a hypothetical need. A business rule has a single source.

**Proof** · Every abstraction and every dependency has a concrete use in a real consumer.

**What can go wrong** · Layers of abstraction nobody uses, and code nobody dares to touch anymore.

**Example** · The payment port exists from the start, with a single implementation. No "multi-provider" layer or generic options while there is only one provider: you generalize the day the second one arrives.

**SOLID, KISS and YAGNI · New abstraction** · Separate responsibilities that change independently. Limit abstractions to demonstrated needs. Map each abstraction to a current use and test the decision without triggering external effects.

**Test case** · Disable the mail server and generate a receipt. Unnecessary coupling breaks rendering even though the PDF should still be downloadable.

**Test tools** · Vitest · PDF.js

<a id="core4"></a>

## Invariants and authority

*Always*

**Guarantee** · Name the fact that must stay true and the system that has the final say on it: the database, the vendor, the OS. Cache, event and screen are only copies.

**Proof** · Missing, stale or contradictory data: a copy never triggers a critical effect on its own.

**What can go wrong** · The app unlocks a paid feature because the local cache says "subscribed", while the subscription has expired.

**Example** · Invariant: "stock never goes below zero". Authority: the database. The screen shows a copy, and the order re-checks in the database at write time.

**Invariants and authority · Shared invariant** · Name the rule that must always hold. Enforce it in the authoritative system when committing the write. Force two conflicting requests to overlap. Check both responses and read the final state from an independent connection.

**Test case** · Keep a cart open through a price increase. The order waits for confirmation of the new price and no charge goes through at yesterday’s rate.

**Test tools** · Playwright · PostgreSQL

<a id="core5"></a>

## Explicit contracts

*Any external input*

**Guarantee** · Everything that comes from outside (form, API response, webhook, file, local storage) is validated on entry and typed. A failure is never disguised as zero, an empty list or a success. Time and randomness are passed in as parameters so tests can pin them.

**Proof** · Boundary values, expiry, errors. An interface's contract is checked against its real implementation.

**What can go wrong** · The API goes down, the code catches the error and returns `[]`, and the screen shows "No orders" instead of "Could not load".

**Example** · The response goes through a validation schema. You get either valid data or a typed `NetworkError` that the screen handles separately. The function receives `now` as a parameter instead of calling `Date.now()`.

**Tools** · Zod or Valibot to validate and type an input in TypeScript. JSON Schema with Ajv when the schema must be shared across languages. OpenAPI to describe an API. Pact to test that client and server honor the same contract. `class-validator` on the NestJS side.

**Explicit contracts · Optional field** · Define separate semantics for an omitted field, a null value and an empty string. Validate each variant at the boundary. Submit all three variants from the same initial state. Read back each result and confirm rejected inputs leave data unchanged.

**Test case** · Change only the color of a project with an existing description. If the decoder treats omission as deletion, the description disappears instead of staying intact.

**Test tools** · OpenAPI · Supertest

<a id="core6"></a>

## Exact amounts

*As soon as money is involved*

**Guarantee** · Integers in the smallest unit (cents) in the domain. Strings in JSON, because many JSON readers, JavaScript included, turn numbers into floats and lose precision beyond 253. The display is never the source of a calculation.

**Proof** · The sum of the shares strictly equals the total. A guard blocks round trips through floating-point numbers.

**What can go wrong** · `0.1 + 0.2` equals `0.30000000000000004`. A cent disappears or appears in a split.

**Example** · $10 split three ways: 334, 333 and 333 cents. The remainder goes to a share chosen by a fixed rule, and the total adds back up to exactly 1000.

**Tools** · Native `BigInt`, `dinero.js` or `decimal.js`. In the database: an integer or `NUMERIC` column, never `FLOAT`.

**Exact monetary amounts · Money calculation** · Keep the currency and exact amount in minor units. Define how to round and allocate remainders. Test a split with a remainder. Check the exact total and remainder allocation against the agreed rule.

**Test case** · Add three €0.10 items and apply a €0.30 voucher. The balance must be exactly zero and no payment should start.

**Test tools** · Vitest · decimal.js

<a id="core7"></a>

## Time and time zones

*Stored date, deadline, scheduled job*

**Guarantee** · Instants are stored in UTC, the time zone is applied at display. The device clock never decides a deadline or an order.

**Proof** · Midnight, daylight saving change, device clock off by several hours.

**What can go wrong** · An offer "until the 31st" expires at different times depending on the country, or a user sets their phone clock back to extend it.

**Example** · The server compares `expiresAt` (UTC) to its own clock. The app shows the date in the user's time zone.

**Tools** · `timestamptz` on Postgres. Luxon, `date-fns-tz` or the Temporal API. Jest or Vitest fake timers to pin the time in tests.

**Time and time zones · Local recurrence** · Preserve local wall time and the selected time zone. Schedule by calendar and define how to handle missing or repeated times. Simulate both daylight saving transitions. Check local times and occurrence counts against the chosen rule.

**Test case** · Insert a session at 11.30 pm in Montréal on January 31. Grouping by UTC date would move it into February, but the local report must count it in January.

**Test tools** · Temporal · Vitest

<a id="core8"></a>

## The right test level

*Writing a test*

**Guarantee** · A business decision gets a unit test. A boundary (database, SDK, transport) is tested plugged in for real. Few end-to-end journeys, on the critical paths.

**Proof** · The report says what was mocked and what was real.

**What can go wrong** · A thousand green tests on mocks, and the first real SQL query fails in production.

**Example** · Computing a discount: unit test. "The order is actually saved": test with a real database. "I sign up and I buy": a single end-to-end journey.

**Tools** · Jest or Vitest for unit tests. Testcontainers for a real database in tests. Playwright for a web journey, Maestro or Detox for a mobile journey.

**The right test level · Test selection** · Choose the simplest test level that exposes the defect. Cover rules with unit tests, boundaries with integration tests and critical flows end to end. For each risk, identify the assertion that would fail, at which level and why. Name simulated dependencies.

**Test case** · Temporarily change “at least 18” to “over 18”. The domain test must fail on the 18th birthday without launching a browser.

**Test tools** · Vitest · Playwright

<a id="core9"></a>

## Tests against real services

*Test that touches a database, a queue or a cache*

**Guarantee** · The database, queue or cache used in tests are the same software, in the same versions as production, started in fresh containers on every run. Migrations are applied as in production. Each test starts from known data.

**Proof** · The suite runs the same way on a fresh machine and in CI, with nothing installed by hand. Two runs in a row give the same result.

**What can go wrong** · Tests pass on in-memory SQLite, production runs on Postgres. A constraint, a JSON type or a lock behaves differently, and the bug only shows up in production.

**Example** · When the suite starts, a Postgres 16 container boots, gets the migrations, then each test runs inside a transaction rolled back at the end.

**Tools** · Testcontainers, Docker Compose with a test profile, CI service containers (GitHub Actions, GitLab).

**Real services in integration tests · External dependency** · Connect the adapter to the real service in an isolated test environment. Identify any simulated components. Check the observable result through an independent client. For durability claims, read the data after a restart.

**Test case** · Write two reservations with the same reference to a real test database. A fake repository might accept both, but the database must reject the second.

**Test tools** · Testcontainers · PostgreSQL

<a id="core10"></a>

## Flaky test

*Result that varies from one run to the next*

**Guarantee** · It is a defect to diagnose, not a test to rerun. If it has to be quarantined, the quarantine is named, dated and has an owner.

**Proof** · Cause identified, or quarantine visible in the report.

**What can go wrong** · Rerunning until green becomes a habit, and the day the test flags a real ordering problem, nobody believes it.

**Example** · A test fails one time in ten: it depends on the order of two requests. Force that order in the test instead of adding a pause.

**Tools** · Rerun the test a hundred times in a loop to reproduce it. Jest's `--detectOpenHandles` for resources left open.

**Flaky tests · Intermittent failure** · Keep the initial trace and isolate each run’s data. Replace arbitrary waits with explicit signals. Force the failing event order and its reverse. Verify both outcomes after the fix.

**Test case** · Run the discount test after the test that enables a promotion, then reverse the order. The regular price must be identical in both runs.

**Test tools** · Vitest · GitHub Actions
