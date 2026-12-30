# Usability

<a id="ux1"></a>

## Jakob’s law

*Familiar action*

**Guarantee** · Use the platform’s familiar gesture and cues for this action.

**Proof** · Check the gesture against a native example. In a usability test, observe the first attempt without giving hints.

**Example** · Ask someone to favorite a document without a hint. Observe whether they try the star first and whether a second tap removes the favorite.

**Tools** · Figma · Lookback

<a id="ux2"></a>

## Fitts’s law

*Adjacent touch targets*

**Guarantee** · Keep the frequent action within thumb reach. Enlarge its target without overlapping neighboring controls.

**Proof** · Tap target edges one-handed on a phone. Record any unintended activations.

**Example** · Tap the edge of the download arrow beside Trash. The file should download without opening a deletion prompt.

**Tools** · Maestro · Accessibility Inspector

<a id="ux3"></a>

## Hick–Hyman law

*Choices before action*

**Guarantee** · Make the common choice directly available. Reveal less frequent options on demand.

**Proof** · Walk through the common task, then find a rare option. Note unnecessary steps and hidden choices.

**Example** · Ask someone to export a PDF and then change the paper size. The common export stays direct and paper size remains discoverable in options.

**Tools** · Figma · Lookback

<a id="ux4"></a>

## Doherty threshold

*Repeated taps during latency*

**Guarantee** · Respond on contact and use 400 ms as a feedback reference for discrete actions. Track the finger continuously during a gesture.

**Proof** · Slow the network. Time the first visible response and server confirmation separately.

**Example** · Delay project creation by two seconds. A Creating indicator should appear on the first tap and prevent a second submission.

**Tools** · Chrome DevTools · Playwright

<a id="ux5"></a>

## Nielsen’s heuristics

*Redesign or unclear outcome*

**Guarantee** · Show status, use familiar language and offer a way out. Review all ten heuristics for a redesign.

**Proof** · Simulate an error. Check that the screen explains what was saved and how to resume without losing other work.

**Example** · Interrupt an import after 8 of 10 files. The user should be able to identify the eight successes and retry just the two failures.

**Tools** · Playwright · Lookback
