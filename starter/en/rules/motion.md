# Motion

<a id="motion1"></a>

## Confirm in place

*Local state change*

**Guarantee** · Confirm the action at the point of contact. Indicate sync status separately.

**Proof** · Disconnect during submission. Check that the local change stays visible and sync remains pending.

**Example** · Star the third document in airplane mode. Its star lights up on that row and sync remains pending.

**Tools** · Maestro · Xcode

<a id="motion2"></a>

## Keep the same object

*Detail transition*

**Guarantee** · Anchor the transition to the selected item and preserve scroll position.

**Proof** · Reverse the transition halfway through. Check for a return to the same position without jumps or duplicates.

**Example** · Open the twelfth photo and start closing it while it expands. It should return to its thumbnail without scrolling the gallery to the top.

**Tools** · Maestro · QuickTime Player

<a id="motion3"></a>

## Connect two icons

*Dual-purpose control*

**Guarantee** · Keep the target fixed and update its accessible name alongside the icon. Try a brief crossfade.

**Proof** · Tap twice quickly. Verify that the icon and announcement match the next available action.

**Example** · Mute and unmute during the icon transition. The button stays put and the screen reader offers to mute the microphone.

**Tools** · VoiceOver · TalkBack

<a id="motion4"></a>

## Mark a boundary

*Boundary reached*

**Guarantee** · Keep the platform’s native edge behavior. Avoid bounce on precise values.

**Proof** · Push past the limit and release. Check that the committed value stays at the boundary.

**Example** · Drag the timer from 55 to 60 minutes and past its limit. On release, the saved value stays at 60 minutes.

**Tools** · Maestro · XCTest

<a id="motion5"></a>

## Show the origin

*Expandable detail*

**Guarantee** · Expand content from its control. Keep neighboring landmarks stable.

**Proof** · Close halfway through. Verify that focus returns to the control and landmarks retain their starting positions.

**Example** · Expand the fee breakdown, then close it mid-transition. Focus returns to Fees and the total returns to its starting position.

**Tools** · Playwright · Chrome DevTools

<a id="motion6"></a>

## Guide attention

*Busy background*

**Guarantee** · Briefly dim the background during editing. Keep the value, confirm and cancel actions legible.

**Proof** · Test light and dark backgrounds with reduced motion. Verify readability and access to both actions.

**Example** · Edit a title over a bright photo and then a dark one. With reduced motion, the caret and Cancel button remain visible on both backgrounds.

**Tools** · Playwright · Storybook

<a id="motion7"></a>

## Respect repeated input

*Repeated actions*

**Guarantee** · Let each gesture interrupt the previous animation. Wait for an explicit request before sorting.

**Proof** · Perform three actions and reverse the second. Record target positions and check the final state of each action.

**Example** · In a grid, select three files and deselect the second before the animation ends. Only the first and third stay selected.

**Tools** · Maestro · Playwright
