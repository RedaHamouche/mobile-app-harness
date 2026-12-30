# Visual quality

<a id="front1"></a>

## Single source of tokens

*Color, spacing, type, radius, motion*

**Guarantee** · Design values live in one file. Mobile code, web code and mockups are generated from it. Nobody edits a generated value by hand.

**Proof** · Changing a value in the source changes it everywhere after generation. A guard fails if a generated file differs from the source.

**What can go wrong** · The site's blue and the app's blue drift apart. Six months later the brand has three blues.

**Example** · `tokens.json` holds `color.accent`. One command produces `tokens.ts` for the app and `_tokens.scss` for the site.

**Tools** · Style Dictionary. Tokens Studio for the Figma link. The format from the W3C Design Tokens Community Group.

**One source for design tokens · Shared theme** · Name tokens by role. Generate platform formats from one source. Change one token and regenerate outputs. Check its consumers on each platform without editing screens.

**Test case** · Increase the input radius in the shared source. After generation, web and native inputs change together and buttons stay the same.

**Test tools** · Style Dictionary · Git

<a id="front2"></a>

## No hard-coded values

*Any style file*

**Guarantee** · A color, spacing or size written outside the tokens fails the lint. Exceptions are named with their reason, and their count can only go down.

**Proof** · A faulty file planted on purpose is rejected, a compliant file passes.

**What can go wrong** · "Respect the design system" stays a wish. Every screen adds its own gray and its own 13 px, and nothing lines up anymore.

**Example** · `color: '#6b7280'` is rejected, `color: tokens.textMuted` passes.

**Tools** · `stylelint-declaration-strict-value` for SCSS. `react-native/no-color-literals` and `no-inline-styles` from `eslint-plugin-react-native`.

**Catch hardcoded styles · New style value** · Keep raw values in theme tokens. Lint components for hardcoded styles. Try a raw color and its token in the same component. Verify that lint rejects the first and accepts the second.

**Test case** · Set a fixture component’s color to #123456. The check must flag that line and accept the theme token.

**Test tools** · Stylelint · ESLint

<a id="front3"></a>

## The agent sees its output

*Any interface change made by an agent*

**Guarantee** · The agent opens the screen it just changed, takes a screenshot and looks at it before saying it is done. A type check or green tests do not replace that look.

**Proof** · The screenshot is attached to the report. If it could not look, it says so.

**What can go wrong** · The agent ships a screen that compiles, with clipped text and a button off the edge, and does not know it.

**Example** · After changing the pricing page, the agent loads it in an automated browser, captures it at 390 px and 1280 px, and fixes the overflow it sees.

**Tools** · Playwright MCP or Chrome DevTools MCP for the web. iOS Simulator and Maestro for mobile. A hook after writing an interface file that reminds the agent to take the screenshot.

**Have the agent inspect the result · Visible change** · Open the changed screen and inspect the result. Record the gesture if a still image misses the issue. Attach the screenshot or recording. Identify the state, the detail you inspected and the limits of the test.

**Test case** · Open the export dialog with 50 files selected. The screenshot should show the full count and an unobstructed confirmation button.

**Test tools** · Playwright · Maestro

<a id="front4"></a>

## Screenshot comparison

*Shared component or key screen changed*

**Guarantee** · Every component and key screen is captured in its variants: light, dark, small screen, long text, longest language. Any difference from the previous version must be approved.

**Proof** · A shift of a few pixels introduced on purpose is flagged.

**What can go wrong** · You change a shared component's margin for one screen. Twelve other screens move and nobody sees it before release.

**Example** · Changing the `Card` component shows 14 changed screenshots. You approve 13, and the fourteenth reveals a title that now wraps.

**Tools** · Chromatic on Storybook, Playwright's `toHaveScreenshot`, Loki. Maestro screenshots for mobile.

**Compare matching states · Visual baseline update** · Fix data, time, fonts and viewport. Review each difference before replacing the baseline. Offset one element in a controlled run. Check that the visual diff isolates that shift.

**Test case** · Compare the same calendar with February 29 selected. A missing border should be the only difference, with today’s marker staying put.

**Test tools** · Playwright Clock · Pixelmatch

<a id="front5"></a>

## Complete catalog

*New design system component*

**Guarantee** · Every shared component has a demo page showing its variants and states. The catalog is where you look before creating anything.

**Proof** · A guard fails if an exported component has no demo. Components that are never used are listed.

**What can go wrong** · Someone rebuilds a button because they did not know it existed. The design system fills up with duplicates.

**Example** · `Button.stories.tsx` shows the primary, secondary, disabled and loading variants, and one with a long label.

**Tools** · Storybook and its autodocs. `knip` to find dead components and exports.

**Keep the component catalog complete · New component or state** · Document every variant in the catalog, including rare state combinations. Compare exports with examples. Omit one example in a test and verify that the check names the missing entry.

**Test case** · Add an Expired invitation badge and omit its story. The check flags the missing variant even though Accepted has a story.

**Test tools** · Storybook · Vitest

<a id="front6"></a>

## Verified responsive

*Any page or screen*

**Guarantee** · The layout is fluid between reference widths set once for the project. Components adapt to the space they are given, not to the screen size. Nothing overflows or overlaps.

**Proof** · Each key page is captured at the reference widths. The page never scrolls sideways.

**What can go wrong** · The page is perfect on the developer's screen and broken at 360 px, the width of many phones.

**Example** · Three widths run on every batch: 360, 768 and 1280 px. Heading size follows `clamp(1.6rem, 1.2rem + 1.5vw, 2.4rem)`, which also grows with zoom.

**Tools** · Playwright projects per width, Storybook's viewport addon, CSS container queries, `clamp()`.

**Test between breakpoints · Responsive layout** · Resize continuously with enlarged text and long labels. Test both sides of every breakpoint. Verify that actions stay legible and reachable without horizontal scrolling.

**Test case** · Resize from 768 to 767px with enlarged text. “Download attachments” should remain fully visible when the sidebar collapses.

**Test tools** · Playwright · Chrome DevTools

<a id="front7"></a>

## Performance budgets

*Public page, heavy screen, new dependency*

**Guarantee** · Bundle size, display time and smoothness have a numeric cap. Going over it fails the check instead of being discovered by users.

**Proof** · A heavy dependency added on purpose fails the check.

**What can go wrong** · Each addition weighs "only" 20 KB. A year later the page takes six seconds to show and nobody knows since when.

**Example** · Budget: 170 KB of JavaScript on the home page, and main content shown in under 2.5 s on a mid-range phone.

**Tools** · Lighthouse CI and its assertions (resource sizes, metrics), `size-limit`, Reassure for render regressions in React Native.

**Set a performance budget · New dependency** · Set initial JavaScript budgets per web route and a cold start limit on a reference mobile device. Simulate a budget overrun. Check that the report names the measurement, limit and affected route or device.

**Test case** · Load the PDF editor on the home page in a test branch. If initial bytes exceed the budget, the report should identify the added file.

**Test tools** · Size Limit · Rollup Visualizer

<a id="front8"></a>

## Mockup before code

*New design or redesign*

**Guarantee** · A new screen goes through an approved mockup before it is coded. A targeted fix is judged directly in its screen. The mockup uses existing components and tokens.

**Proof** · The shipped screen is compared to the approved mockup, with gaps listed.

**What can go wrong** · You find out at the end of development that the layout does not work, and everything has to be redone.

**Example** · Two variants of a badge are mocked up on screenshots of the current screen. One is chosen, then coded.

**Tools** · Figma and its MCP server so the agent can read the mockup. A static HTML mockup is often enough.

**Approve the mockup before coding · New or redesigned screen** · Prototype the main task with realistic content and a difficult case. Confirm the direction before coding. Link the approved version. Check that the longest label fits its allocated space.

**Test case** · Show the import prototype with 98 successes and 2 failures. Before coding, confirm that users can retry just the two failures.

**Test tools** · Figma · Penpot

<a id="front9"></a>

## Reference screens

*Judging the quality of a screen*

**Guarantee** · A few screens approved by the product owner set the quality bar. A new screen is compared to those images, not only to written criteria.

**Proof** · The review names the reference screen used and the gaps found.

**What can go wrong** · "Nice" and "polished" mean something different to each reviewer, human or agent. Quality depends on who reviews.

**Example** · A `references/` folder keeps six screenshots: list, detail, form, empty state, modal sheet, settings.

**Tools** · A versioned image folder with provenance. Mobbin, Apple's interface guidelines and Material Design for outside benchmarks.

**Choose reference screens · Existing flow variant** · Choose an approved screen and identify the cues to preserve, including action hierarchy. Compare the screens side by side. Check primary action prominence and explain any differences.

**Test case** · Compare invitation cancellation with the approved deletion flow. The destructive button keeps its position and warning level.

**Test tools** · Figma · Storybook

<a id="front10"></a>

## Fresh-eyes critique

*New or redesigned screen*

**Guarantee** · The screen is critiqued by someone who did not build it, human or agent, with the same grid every time: hierarchy, spacing rhythm, alignment, density, touch targets, states.

**Proof** · The critique names the gaps, the reference and the fix. No overall score.

**What can go wrong** · Whoever built the screen no longer sees its flaws: they already know where to look and what each element means.

**Example** · A second agent gets the screenshots and the grid, without the code. It flags two heading styles and a 12 px margin where everything else uses 16.

**Tools** · An agent profile dedicated to critique. Nielsen's usability heuristics as the basis for the grid.

**Get an independent review · Redesign or new gesture** · Give the task and prototype to a first-time reviewer. Keep the intended path to yourself. Record the first action and any hesitation. After the fix, repeat with a new reviewer.

**Test case** · Ask someone to find an archived project. If they start in Trash, revise the label and observe a new participant’s route.

**Test tools** · Figma · Lookback
