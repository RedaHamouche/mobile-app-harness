# Edit a label

Check the label in context with the longest translation. Keep the action unchanged.

Apply each check only when its condition in parentheses holds. Respect repository permissions. Isolate tests that write data.

- Localize whole messages (Localized variables) — Translate the complete sentence with placeholders. Use the active locale for plurals and formatting. Test boundary values in each supported locale. Check the forms for zero, one and many where applicable.

- Have the agent inspect the result (Visible change) — Open the changed screen and inspect the result. Record the gesture if a still image misses the issue. Attach the screenshot or recording. Identify the state, the detail you inspected and the limits of the test.

- Test between breakpoints (Responsive layout) — Resize continuously with enlarged text and long labels. Test both sides of every breakpoint. Verify that actions stay legible and reachable without horizontal scrolling.

Report what you observed or tested, what was simulated, and what remains unverified.

Examples and tools · [ui6](../rules/ui.md#ui6) · [front3](../rules/front.md#front3) · [front6](../rules/front.md#front6)
