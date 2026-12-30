# Design a screen

Name the focal point and intended action. Once the direction is agreed, inspect the result on a small screen.

Apply each check only when its condition in parentheses holds. Respect repository permissions. Isolate tests that write data.

- Approve the mockup before coding (New or redesigned screen) — Prototype the main task with realistic content and a difficult case. Confirm the direction before coding. Link the approved version. Check that the longest label fits its allocated space.

- Start with the design system (New control) — Look for a suitable shared variant before building a custom control. Across the available themes, verify that the control follows shared styles and remains legible.

- Jakob’s law (Familiar action) — Use the platform’s familiar gesture and cues for this action. Check the gesture against a native example. In a usability test, observe the first attempt without giving hints.

- Hick–Hyman law (Choices before action) — Make the common choice directly available. Reveal less frequent options on demand. Walk through the common task, then find a rare option. Note unnecessary steps and hidden choices.

- Make each state distinct (Remote content) — Separate loading, content, empty and error states. Provide a retry. Delay the request, force a failure and retry. Verify that only an empty success shows the empty state.

- Nielsen’s heuristics (Redesign or unclear outcome) — Show status, use familiar language and offer a way out. Review all ten heuristics for a redesign. Simulate an error. Check that the screen explains what was saved and how to resume without losing other work.

- Compare matching states (Visual baseline update) — Fix data, time, fonts and viewport. Review each difference before replacing the baseline. Offset one element in a controlled run. Check that the visual diff isolates that shift.

- Get an independent review (Redesign or new gesture) — Give the task and prototype to a first-time reviewer. Keep the intended path to yourself. Record the first action and any hesitation. After the fix, repeat with a new reviewer.

Report what you observed or tested, what was simulated, and what remains unverified.

Examples and tools · [front8](../rules/front.md#front8) · [ui1](../rules/ui.md#ui1) · [ux1](../rules/ux.md#ux1) · [ux3](../rules/ux.md#ux3) · [ui2](../rules/ui.md#ui2) · [ux5](../rules/ux.md#ux5) · [front4](../rules/front.md#front4) · [front10](../rules/front.md#front10)
