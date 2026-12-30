# Tune a gesture

Record the gesture, reverse it, then repeat it. Check moving and fixed elements, then try reduced motion.

Apply each check only when its condition in parentheses holds. Respect repository permissions. Isolate tests that write data.

- Fitts’s law (Adjacent touch targets) — Keep the frequent action within thumb reach. Enlarge its target without overlapping neighboring controls. Tap target edges one-handed on a phone. Record any unintended activations.

- Doherty threshold (Repeated taps during latency) — Respond on contact and use 400 ms as a feedback reference for discrete actions. Track the finger continuously during a gesture. Slow the network. Time the first visible response and server confirmation separately.

- Confirm in place (Local state change) — Confirm the action at the point of contact. Indicate sync status separately. Disconnect during submission. Check that the local change stays visible and sync remains pending.

- Respect repeated input (Repeated actions) — Let each gesture interrupt the previous animation. Wait for an explicit request before sorting. Perform three actions and reverse the second. Record target positions and check the final state of each action.

- Offer an accessible alternative (Drag adjustment) — Expose the name, value and actions to screen readers. Support keyboard control. Change the value without dragging. Verify that the new value is announced and focus stays on the control.

- Test on physical hardware (Mobile gesture, keyboard or sensor) — Exercise the release candidate on a low-end supported physical device. Complete the flow one-handed with the relevant native controls. Record device model, OS version and test limits.

Report what you observed or tested, what was simulated, and what remains unverified.

Examples and tools · [ux2](../rules/ux.md#ux2) · [ux4](../rules/ux.md#ux4) · [motion1](../rules/motion.md#motion1) · [motion7](../rules/motion.md#motion7) · [ui5](../rules/ui.md#ui5) · [mobile6](../rules/mobile.md#mobile6)
