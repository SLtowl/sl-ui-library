# Glass component acceptance

The actual review website is .local/product-release-prep at4321. A new batch is not ready merely because its separate lab works. Integrate it locally and verify the actual category card, collection cover, Open code and exports before asking the owner to review.

For every new component:

- Compare against approved components in its category. Match card/stage dimensions; Playback uses the same340px Sliders stage. Collection artwork follows existing Product/Matte miniature composition, not generic labels.
- Test Chrome and Firefox at320/800/1440, normal and reduced motion. Include hover, focus, press, disabled, selected, expanded and rapid reversal states; all glyphs must remain visible on pastel, night and a custom background.
- Palette controls always sit at the upper right. Reserve enough space for an expanded popup without hiding its trigger, palette, local result or status. No unwanted preview scrollbars; do not simply hide unreachable content.
- Open code must show a continuous scene filling its left pane. The preview has no separate scroll area; the code pane retains scrolling. On short/mobile screens the dialog itself may scroll to keep all content and Close reachable.
- Test text selection against the site's gray selection style, literal Unicode input, keyboard and Escape/return focus, reset/remount/destroy and scoped listener/timer cancellation. Shared presentation is tools/glass-presentation.mjs; do not duplicate competing rules per family.
- Exercise the component's meaningful local state changes, repeated/fast input, intermediate animation frames and result bounds. FLIP reordering snapshots visual positions, cancels old motion, completes the entire DOM reorder, then measures final positions before starting new motion.
- Check all five actual source formats, Copy and ZIP. ZIP files must match displayed source and include real controller/CSS/fonts/notices. Compile and actually mount both React and Next client wrappers in a React browser fixture; a client fixture does not mean a complete Next SSR app was booted.
- Run the real site/article journey and confirm existing Product/Matte, shared header and routes. Check every intended article locale. Demo feedback is not backend success.
- Record actual evidence, tested scopes and remaining limits. Build/check and dedicated browser checks must finish before a later explicitly authorized preview/release. Never claim every possible bug is absent. Do not publish unreviewed batches without the owner's explicit requested preview/release scope.

Reusable entry points: tools/glass-more/check-release.mjs, check-covers.mjs and check-standalone.mjs. Browser dependencies are already available under site-local/.local; no personal plugin/dependency installation is required. Keep private QA, Vercel session/share secrets and deployment snapshots out of the public directory and Git.

Disabled-state regression: hover a genuinely disabled control as well as an enabled one. Its glyph must stay visible and contrast with its surface; checking that an SVG exists or checking enabled hover alone is insufficient. Include the actual card, Open code and exported controller.

Owner Overlay review,29 November2026: these Glass samples must not gain an enclosing tinted workspace rectangle or Tour frame/outline. Details stays centred. Undo must match Archive draft glass material, typography and geometry. Command/document native scrollbar chrome stays hidden while content remains reachable by scrolling and keyboard. Keep keyboard focus indicators; removing decorative frames is not a reason to remove focus accessibility.

When claiming an action is animated, verify its visible committed-result transition, not only the overlay opacity or synchronous state value. Results must not ghost through a translucent outgoing input. Local data/callbacks commit immediately; purely visual sequencing must not pretend a server operation occurred. Test pending result cancellation on quick reopen/reset/destroy and reduced-motion preference changes. Native Tab loops exclude tabindex−1 options. For scrolling, wait for actual movement rather than reading scrollTop before the native key action is applied.

Owner continuous-return correction: Close/X/Cancel/Escape and committed actions must never leave only the background visible. Crossfade the outgoing panel and returning launch surface concurrently. Do not clip/hide the launch button until a panel onfinish callback and then start a second entrance. Sequence unfiltered text to avoid doubled lettering while retaining at least one visible glass surface. Sample actual intermediate frames for all ten Close and commit paths, fast reversals and both directions; a final-state or entrance-only check misses this defect.

### Connected Glass containers

Use one persistent material surface and interpolate actual bounds and radius when a button becomes its window. Start hidden contents at zero opacity. Reveal them as the bounds expand. Reverse from current geometry on interruption, restore focus, handle resize and reduced motion and test actual intermediate frames. The connected project, details, collection, archive, commands and document previews return the glass to the correct trigger or local result. The popover, tooltip, quick rename and tour use the continuous-return rule.
