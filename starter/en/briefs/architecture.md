# Refactor the domain

Capture observable behavior before moving the business rule. Compare the results afterward.

Apply each check only when its condition in parentheses holds. Respect repository permissions. Isolate tests that write data.

- DDD and Clean Architecture (Domain logic) — Isolate the decision in the domain. Define the required ports and keep external dependencies in adapters. Test the rule without a database or network, then verify each changed adapter against the real service in isolation.

- SOLID, KISS and YAGNI (New abstraction) — Separate responsibilities that change independently. Limit abstractions to demonstrated needs. Map each abstraction to a current use and test the decision without triggering external effects.

- The right test level (Test selection) — Choose the simplest test level that exposes the defect. Cover rules with unit tests, boundaries with integration tests and critical flows end to end. For each risk, identify the assertion that would fail, at which level and why. Name simulated dependencies.

- Keep the patch focused (Local change) — Change the smallest coherent unit. Separate unrelated cleanup, dependency updates and generated files. Account for every changed file through the task or its verification.

Report what you observed or tested, what was simulated, and what remains unverified.

Examples and tools · [core1](../rules/core.md#core1) · [core3](../rules/core.md#core3) · [core8](../rules/core.md#core8) · [agent6](../rules/agent.md#agent6)
