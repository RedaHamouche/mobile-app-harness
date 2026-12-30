# Change a web route

Check the first response, the interactive page and a direct return via a shared link.

Apply each check only when its condition in parentheses holds. Respect repository permissions. Isolate tests that write data.

- Choose rendering per route (New web route) — Choose rendering by audience and freshness. Prebuild stable public content and render personalized views on demand. Read prebuilt content without JavaScript. Compare two test sessions to verify isolation of personalized views.

- Keep hydration consistent (HTML hydration) — Share initial render data between server and browser. Defer local adjustments until after hydration. Simulate different locale settings. Check that the browser retains nodes without warnings and then adapts the content.

- Match HTTP caching to content (HTTP caching) — Use no-store for confidential responses. Reserve long caching for fingerprinted assets. Test two sessions through one cache. Verify private response isolation and reuse of unchanged assets.

- Keep shareable state in the URL (Shareable navigation state) — Encode shareable choices in the URL. Add a history entry when the user applies a change. Open the link in a new tab, change a selection and go back. Verify that the original selection returns.

- Compare matching states (Visual baseline update) — Fix data, time, fonts and viewport. Review each difference before replacing the baseline. Offset one element in a controlled run. Check that the visual diff isolates that shift.

- Test between breakpoints (Responsive layout) — Resize continuously with enlarged text and long labels. Test both sides of every breakpoint. Verify that actions stay legible and reachable without horizontal scrolling.

Report what you observed or tested, what was simulated, and what remains unverified.

Examples and tools · [web1](../rules/web.md#web1) · [web2](../rules/web.md#web2) · [web4](../rules/web.md#web4) · [web6](../rules/web.md#web6) · [front4](../rules/front.md#front4) · [front6](../rules/front.md#front6)
