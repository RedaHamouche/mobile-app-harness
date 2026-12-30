# Interface

<a id="ui1"></a>

## Design system first

*Any visual change*

**Guarantee** · Reuse components, interactions and named values (color, spacing, typography) before creating new ones. The "No hard-coded values" lint stops anyone from bypassing them. A generic style imported from elsewhere does not take precedence.

**Proof** · Actual rendering compared to a reference screen that already uses the component.

**What can go wrong** · Twelve shades of gray and seven button sizes. Every screen looks like it comes from a different app.

**Example** · `color.textMuted` instead of `#6b7280`. The existing `Button` component instead of a button rebuilt in the screen.

**Tools** · Storybook to see components in isolation and search before creating.

**Start with the design system · New control** · Look for a suitable shared variant before building a custom control. Across the available themes, verify that the control follows shared styles and remains legible.

**Test case** · Switch the theme’s primary button to square corners. Export should follow the change even in the confirmation dialog.

**Test tools** · Storybook · Playwright

<a id="ui2"></a>

## Complete states

*Any screen or component*

**Guarantee** · Every screen has its empty, loading, error and disabled states, and holds up in light and dark, with long or enlarged text, keyboard open. Screen widths are covered by "Verified responsive".

**Proof** · Each of these cases was displayed and looked at.

**What can go wrong** · The screen is perfect with three items. With zero it is blank, with a long name it overflows.

**Example** · Order list: skeleton while loading, "No orders yet, create the first one", "Could not load, try again".

**Tools** · One Storybook story per state, compared from one version to the next (see "Screenshot comparison").

**Make each state distinct · Remote content** · Separate loading, content, empty and error states. Provide a retry. Delay the request, force a failure and retry. Verify that only an empty success shows the empty state.

**Test case** · Make the backups request fail. The screen offers a retry without prompting anyone to create their first backup.

**Test tools** · MSW · Playwright

<a id="ui3"></a>

## Honest feedback

*Any feedback to the user*

**Guarantee** · Tell apart draft, in progress, confirmed, declined and to verify. An error says what is blocked and what to do. Only promise undo while it actually exists.

**Proof** · Lost response, conflict, late confirmation: the text and the suggested action stay consistent.

**What can go wrong** · The app shows "Payment successful" as soon as the button is tapped, then the server declines.

**Example** · "Sending" until the server responds. "Could not save: connection lost. Your changes are kept, try again."

**Confirm only what happened · Background submission** · Distinguish local persistence, pending delivery and remote confirmation. Disconnect before the reply. Check that the local copy remains visible and success waits for confirmation.

**Test case** · Hold the server response after uploading a report. The progress bar reaches 100% while the report still awaits confirmation.

**Test tools** · Playwright · MSW

<a id="ui4"></a>

## Forms

*Any input*

**Guarantee** · The server validates and is the authority, the client only adds convenience. Input is kept after an error, the error is attached to its field, double submission is neutralized.

**Proof** · Direct API call bypassing the form, double click, server error, whole flow with the keyboard only.

**What can go wrong** · A server error clears the whole form. The user retypes everything, or gives up.

**Example** · Button disabled while submitting, "Invalid address" message under the relevant field, values still in place after the error.

**Tools** · React Hook Form with a Zod schema, the same schema used by client and server.

**Keep form input on error · Form validation** · Prevent duplicate submissions. Keep entered values after rejection and link each error to its field. Submit twice in quick succession and simulate a server rejection. Verify one request and intact field values.

**Test case** · Book a slot that just became unavailable. The form offers another time and preserves the room and duration.

**Test tools** · Testing Library · MSW

<a id="ui5"></a>

## Accessibility

*Any interaction*

**Guarantee** · Correct elements or roles, labels, focus order, contrast, target size, enlarged text, reduced motion. Focus is trapped inside a modal dialog and then returned when it closes. Every hidden gesture has a visible alternative.

**Proof** · Full journey with the keyboard and the screen reader on the real platform, browser or device. An automated audit only finds part of the defects.

**What can go wrong** · A button made of an icon with no label: the screen reader announces "button", and the user does not know what it does.

**Example** · Trash icon with the label "Delete order". Swipe to delete is backed by a menu entry.

**Tools** · `axe-core` and `eslint-plugin-jsx-a11y` for what can be detected. VoiceOver and TalkBack for the rest.

**Offer an accessible alternative · Drag adjustment** · Expose the name, value and actions to screen readers. Support keyboard control. Change the value without dragging. Verify that the new value is announced and focus stays on the control.

**Test case** · Skip ten seconds on the video timeline using the keyboard. The slider retains focus and the screen reader announces the new position.

**Test tools** · VoiceOver · NVDA

<a id="ui6"></a>

## Internationalization

*Any visible string*

**Guarantee** · No hard-coded text in the code. Plurals, dates, numbers and currencies are formatted according to the language. All the languages of the surface are kept up to date together.

**Proof** · Render in the language with the longest strings. A guard fails on a missing translation key.

**What can go wrong** · "1 messages" in English, a truncated button in German, a US date read backwards by a European.

**Example** · `t('messages', {count})` with its plural forms, and `Intl.NumberFormat` for amounts.

**Tools** · i18next, FormatJS, `next-intl`. The language's `Intl` API for dates, numbers and plurals.

**Localize whole messages · Localized variables** · Translate the complete sentence with placeholders. Use the active locale for plurals and formatting. Test boundary values in each supported locale. Check the forms for zero, one and many where applicable.

**Test case** · Switch the quote from French to US English. “1 250,50 €” becomes “€1,250.50” and the currency stays in euros.

**Test tools** · Intl.NumberFormat · Vitest

<a id="ui7"></a>

## Runtime performance

*List, gesture, animation, subscription*

**Guarantee** · Bound the requests, the subscriptions and the work done during a gesture. Clean up effects and timers when the screen goes away. Optimize a measured cost, not as a precaution.

**Proof** · Release build (not the development one) on a low-end device, cold start, list of a thousand items, interrupted gesture, screen left in the middle of loading: duration and memory measured.

**What can go wrong** · Scrolling stutters on a mid-range phone, and the app heats up because a subscription is never closed.

**Example** · Virtualized list that only renders the visible rows. The `useEffect` cleanup function closes the subscription.

**Tools** · FlashList for long lists in React Native. The React DevTools Profiler to measure before touching anything.

**Keep typing responsive · Search while typing** · Render keystrokes immediately. Defer expensive filtering and ignore stale responses. Return responses out of order during rapid typing. Verify responsive input and results for the latest query.

**Test case** · Type “port” and then “portal”. Return the results for “port” last and verify that the results still match “portal”.

**Test tools** · Playwright · MSW
