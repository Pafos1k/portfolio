# Leporello source provenance

Source: user-provided `leporello-reference.zip`, published-site capture of https://leporello.framer.website/.

Original runtime module: `9x-0vPU2yXu67SQo-CxhmVY3VoLkJmZ5ZqV8dR5P1LE.CsXn-gZM.mjs`
SHA-256: `71781e7f9fda23a33ccf041adee8d352bc39479d9a656e1a6d9143a7db45816f`

`leporello-engine.js` extracts original function B. Its folding geometry, transforms, canvas shading, spring hover integration, scroll mapping, responsive sizing, opening/closing timings and reduced-motion path are retained. `leporello-original.css` extracts original `be` styles, sheet overlay styles, and captured Familjen Grotesk fonts. React markup follows original function V.

Integration adaptations:
- Export the imperative engine and resolve original browser aliases directly.
- Do not attach the original document-wide navigation interception: portfolio navigation remains independent.
- Namespace the contact hash as projects-contact.
- The portfolio opts into `flowThrough`: release the original scroll lock after the unchanged 560ms fold + 820ms back-cover turn; reopen with the original 620ms + 680ms sequence when scrolling back across its original closing threshold. Escape/backdrop-click reopening retains the reference reading-position reset. Fast offscreen jumps reconcile state without playing animations over other sections. The standalone behavior remains available without this option.
- The Experience link scrolls to the separate final viewport; it no longer reopens the book on the way out.
- Initialize on approach to Projects rather than while Hero is on screen; retain original 250ms + 1800ms introduction. Reserve its original calculated runway before initialization to avoid document-height shifts.
- Use overflow:clip on the containing main (same clipping without an intervening scroll container), allowing original native sticky positioning.
- Replace demo panels with portfolio data. Omit template-specific notes/about/legal panels and analytics.

No new folding timeline or physics implementation was written.

## Book integration and reference presentation (2026-10-27)

The original cover DOM and styles are restored with Vlad Hoila's name, role and approved introduction, followed by exactly eight project panels (desktop/mobile pairs for EagleRide, MechaFlow, MechaEagles and Meetra). Original 440×600 page dimensions, responsive scaling, connected hinges, hover springs and per-page scroll distances remain unchanged. No engine or original CSS changes were needed for this refinement.

The ZIP's Cheap hours artwork (`NUhGQhTFCQLT2swGV5Jf9f1R10g`) was inspected directly: two upright dark phone frames with generous surrounding padding and shadows. Project previews now use padded desktop frames and paired phone frames inside the unchanged original plate dimensions. Three additional real mobile captures provide the second views; no generated UI is used. Meetra still needs its actual URL or assets, and its two pre-existing pending panels remain explicitly incomplete rather than inventing screenshots.

The extra sticky Projects backdrop element is removed. The existing fullscreen-clouds.webp image is reused on the containing main, with a transparent Projects stage. Hero and About retain their own unchanged backgrounds. A negative viewport margin reclaims the empty tail after About's pinned scene; Projects stays hidden until its top reaches the viewport so the book cannot paint over About. Only then does the original engine introduction start. Reduced motion retains normal document flow. Experience remains a separate clipped viewport.

Validation: build and 14 browser tests pass. All eight work panels were traversed forward and backward at 1440×800, 1536×1024 and 390×844, including closing/reopening and fast jumps to Experience. Badge drag, MP3 playback/pause, project destination navigation, stable reserved height and reduced-motion mode were also checked. The source folding implementation itself was left unchanged.

## Scroll-linked scene envelope (2026-10-27)

The portfolio-only `sceneScroll` option replaces the on-load introduction with a reversible scroll-linked envelope: 0.6 viewport for the original opening geometry plus foreground fade/settling, then 0.2 viewport of hold. Original per-page scroll distances (0.8 desktop / 0.85 mobile viewport), hinge geometry, hover springs and closing/reopening animations are unchanged. Internal page navigation accounts for the lead-in. The foreground fades out during the actual final viewport transition into Experience, rather than adding an empty exit spacer. Reduced motion bypasses the envelope.

One presentation wrapper holds the original perspective context so opacity does not flatten the accordion pages. The existing main cloud background stays fixed; only the foreground wrapper transforms. The outgoing About paint is hidden only after its existing pin has ended, preventing that released cloud layer and its pseudo-elements from scrolling across Projects. No image assets, badge logic, or About animation timings are changed.

## Single background ownership (2026-10-27)

Removed About's section background and both cloud transition pseudo-elements, Experience's separate mountain background, and the projects-active visibility workaround. All three sections now reveal the same existing fixed main background. No assets or folding logic changed. Browser checks at 1440×800 and 1536×1024 compared identical cloud pixels at 14 forward/reverse positions across About, Projects, and Experience; the separate landscape no longer creates a horizontal boundary. The mountain source asset remains in the repository.

## Background architecture recovery (2026-10-27)

Git/reflog contains the older Framer migration, not a committed version of the current cloud scene. `/tmp/leporello-before-eight/HeroHeading.tsx` preserves the original cloud-continuation mountain element; `/tmp/before-shared-cloud-fix/homepage.css` preserves the original full-screen cloud image and both alpha-image transition rules. Earlier `/tmp/cloud-fullscreen-baseline.*` snapshots predate the full-screen cloud scene and were not used as a full-page rollback.

Regression sources were the fixed main background, cloud-bridge background/pseudo overrides, and independently painted Experience background. Removed those integrations. Restored the cloud and feather image declarations on one viewport-sized surface in a shared About/Projects scene. Native sticky containment extends that surface through Projects without background-attachment:fixed, background animation, or duplicate clouds. Foreground content is separate from the surface; its original badge pin and book timelines are unchanged. On exit, the surface's bottom edge stays aligned with the restored cloud-continuation mountain's top. Experience keeps its viewport size and title. This is a selective recovery of original artwork/transition rules with a new shared container required to span Projects, not a claim that a complete historical version of the current page was recovered.

Chrome captures were inspected at Hero/About, About/Projects, and the mountain reveal at 1440×800 and 1536×1024. Additional forward/reverse checks at those sizes and 390×844 verify stationary cloud coordinates during both scenes and connected cloud/mountain edges on exit. Build and 15 regression tests pass.

## Connected Notes and glass materials
Restored original function V's `lp-notes` markup (header, three metadata/title/summary rows, footer) and existing original CSS. Adapted rows use verified portfolio facts, not fictional dated articles. Notes is the tenth connected panel, after the eight project panels. The original engine automatically accounts for the extra page; fold speeds and integration timing constants are unchanged. `projects-glass.css` applies the About tint, blur and gold gradient to leaf pseudo-elements, preserving the panel's 3D transform context and original shading. No backgrounds or other sections changed.

## Folded, scroll-controlled arrival
Compared the live reference in Chrome and the ZIP’s original function B. Retained its 87-degree initial fold, hinge solver, perspective, per-page runway and closing/reopening sequences. Removed the portfolio foreground fade/vertical translation; the stage now enters in normal document flow without the old negative viewport overlap with About. After a 0.15-viewport hold, scroll drives the original opening parameter over the remaining 0.65-viewport lead-in. No automatic opening runs in this mode. The Projects cue reuses Hero CSS selectors and arrow markup; the selected-work label is removed.

## Reference reading pose and shorter entrance (2026-10-30)
The requested visible starting state is the reference’s settled q=0, open=1 accordion, not its transient open=0 startup compression. Use the unchanged original cover angles (46° desktop / 38° mobile), responsive th0 calculation and perspective from that pose immediately. Reduced the portfolio lead-in from 0.8 to 0.15 viewport; original per-page runway and closing behavior remain unchanged. Updated pre-initialization height reservation by the same amount. Compared Chrome screenshots at 1440×900 with the live reference and checked forward/reverse traversal on desktop and mobile.
