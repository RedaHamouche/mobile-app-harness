# Agent Harness

**“Software is solved.”** Ask two agents to build an API for booking the last seat on a train. Each can return a working reservation endpoint, a green test suite and a persuasive explanation. Now ask them to show what happens when two requests arrive together and one reply goes missing.

A harness gives a coding agent project decisions, a way to select checks and a standard for evidence. This guide follows one change from the first read to release.

[Interactive guide](https://redahamouche.github.io/mobile-app-harness/) · [Français](guide.fr.md) · [Sources](sources.md)

## 1. [Installation](https://redahamouche.github.io/mobile-app-harness/#start)

Open your project in Claude Code or Codex and paste the [setup prompt](README.md). The agent follows the [setup instructions](SETUP.md) and maps tasks to your actual paths and commands. The [14 briefs and 128 rules](starter/en/README.md) remain available in `.agent-harness/`. Each agent gets the same four skills. The agent can combine a task, file path and risk in one offline lookup.

In a fresh session, ask for a read-only review of an existing path. Verify the instructions loaded, the check selected and the evidence required. For a contrasting task, ask for a label change that mentions an API. The agent should select the copy brief and leave the contract alone. During authorized edits, record durable choices and their scope in [preferences](starter/en/preferences.md).

## 2. [Layers](https://redahamouche.github.io/mobile-app-harness/#layers)

Keep shared instructions small. Place each rule where the agent will need it.

| Layer | What the agent needs | Reservation example |
|---|---|---|
| Project | Scope, permissions and validation command | Work in an isolated test environment |
| Domain | Vocabulary and rules | One seat has at most one active booking per trip |
| Application | Steps and failure handling | Check access, reserve, return a receipt |
| Infrastructure | Guarantees provided by real services | A database constraint rejects duplicate bookings |
| Delivery | Release checks and recovery | Confirm the deployed revision and watch conflict rates |

Read the closest test and the decision that explains it. Follow callers when a contract changes. If agents work in parallel, assign distinct files and give one agent responsibility for the shared contract.

## 3. [The loop](https://redahamouche.github.io/mobile-app-harness/#loop)

1. **Inspect.** Read the working tree and staged changes. Preserve unrelated edits. A review stays read-only.
2. **Specify.** Given seat 12 is free, when two travelers request it, exactly one receives a booking. The other gets a documented conflict.
3. **Reproduce.** On a disposable database, pause the first writer after its insert and before commit. Start a second connection. Observe its attempt, then release the first. Capture the initial failure.
4. **Implement.** Keep the booking rule in the domain. Give the storage adapter an atomic operation that can report a conflict. Translate the result at the HTTP boundary.
5. **Retest.** Keep the same event order. Read the final state through a fresh connection. Repeat with the first transaction rolled back. The second traveler can now book.
6. **Review.** Explain every changed file. Run the relevant consumer tests and the complete project check on the final revision. Record gaps.

## 4. [Principles](https://redahamouche.github.io/mobile-app-harness/#principles)

Choose one of the 14 [task briefs](https://redahamouche.github.io/mobile-app-harness/#brief) for 3 to 8 checks. The router can suggest any of the [128 rules](starter/en/README.md) when the path or risk warrants a closer look.

Suppose the booking service must notify another system after saving a reservation. Run `node .agent-harness/route.cjs write --risk "transactional outbox"` in the installed project. Read [`network2`](starter/en/rules/network.md#network2) and ask what happens if the process stops after the commit but before sending the notification.

| Trigger | Brief | Question |
|---|---|---|
| Business rule moves | `architecture` | Can the domain decide without a web framework? |
| Two writers share data | `concurrency` | Which stored fact settles the race? |
| An API response changes | `write` | Can the oldest supported client still decode it? |
| A column is replaced | `migration` | Can both releases write during rollout? |

For a refactor, capture the current behavior before moving code. For a bug, use test-driven development (TDD). Watch the test fail for the reported reason, make it pass, then simplify the code.

## 5. [Proof](https://redahamouche.github.io/mobile-app-harness/#proof)

A booking can succeed even when the caller times out. Test that uncertainty separately from contention.

- **Lost reply.** On an API that guarantees keyed retries, commit the booking, discard the reply and retry with the same operation key. Expect the same receipt, one booking and one confirmation event.
- **Changed intent.** Reuse the key for a different seat. Expect rejection. Both seats keep their previous state.
- **Revoked access.** Remove the caller’s permission before replay. Verify the service withholds the receipt.
- **Local exercise.** Run `python3 example/replay.py` for five [SQLite tests](example/replay.py). They model sequential retries in memory. HTTP, concurrent transactions and your production database engine need separate evidence.

For each result, record the revision, command, observed outcome, simulated dependencies and anything untested.

## 6. [Mechanisms](https://redahamouche.github.io/mobile-app-harness/#mechanisms)

Turn repeat failures into checks that explain what broke. For example, give each write route a scenario ID. At validation time, match IDs against integration tests that passed in this run. Feed the guard a missing ID, a skipped test and a valid case. Only the last should pass. Review the assertions to confirm they count actual effects.

Keep file checks quick. Run a focused test during edits. Reuse the final suite report for traceability and build the release package once per candidate. Measure time to the first useful failure, total validation time and rework across comparable changes.

## 7. [Toolbox](https://redahamouche.github.io/mobile-app-harness/#toolbox)

| Need | Example tool | Evidence to keep |
|---|---|---|
| Isolate a patch | Git | Final diff and revision |
| Control concurrency | Testcontainers and a database client | Transaction order and final rows |
| Check compatibility | Contract tests | Old client reading a new response |
| Trace slow bookings | OpenTelemetry | Sample size, p95 latency and errors at equal load |

Before an authorized rollout, rehearse recovery on an isolated copy. Verify the running package identifier, exercise a booking and compare errors with the baseline. Agree on a rollback threshold before release.

## 8. [Glossary](https://redahamouche.github.io/mobile-app-harness/#glossary)

- **Invariant** — A rule every committed state must satisfy.
- **Idempotency** — Repeating the same operation preserves its intended effect.
- **Interleaving** — The order in which steps from concurrent operations occur.
- **Guard** — An automated check that rejects a specific violation.
- **Artifact** — The exact package built from a revision and selected for delivery.
