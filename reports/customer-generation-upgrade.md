# Customer generation upgrade

The default customer-facing Directed scenes flow now uses a richer renderer for newly generated films. This changes the actual app pipeline rather than adding another separately authored demo.

## What changed

- Versioned plan contract: new films use version 2. Existing saved plans without that version continue through the previous renderer. New starter templates also use the upgraded path.
- Richer scene vocabulary: supplied-label diagrams, accumulating phrases and meaningful metrics join product, image, type, identity and network scenes.
- Category-specific procedural subjects: coffee cup, meal, cosmetics bottle, software device, parcel, leaf, lamp and abstract sculpture. These are illustrative stand-ins, not claims to reproduce a customer's exact product.
- Type direction: masked text, staggered words, editorial emphasis and controlled scale. Automatic type sizing accounts for format, actual text, available space and supporting copy. Premium unbranded work uses sentence case; energetic work can use capitals.
- Connected transitions: wipe, slide, iris and clean cut. Previous scenes remain underneath a reveal, avoiding a universal fade through an empty frame.
- Contrast-safe brand colour fields and category palettes when no kit exists. Explicit customer brand edits remain authoritative.
- Readable timing: new films can reallocate their existing beat budget to longer copy and the final identity, without extending the requested duration.
- Stronger prompts for concept, planning and advanced-code generation, using the observed reference-design principles.
- Optional visual review samples scene-aware frames across the whole film, including the ending. It can adjust composition, type treatment, transition, colour field, camera and intensity while preserving copy, assets, labels, scene kind and timing.
- Customer controls expose scene change, type treatment and colour field in Edit individual scenes.
- Starter personalization is treated as a new customer film; template placeholder copy is explicitly excluded as a source of customer facts.
- Factual safeguards remove optional feature labels whose words were not supplied in the brief/brand context, and can use an explicit label list from the brief instead. Unsupported numbers enter the one-repair path. This is a useful guard, not a complete semantic fact checker: customer review of claims remains necessary.

## Provider availability

The selected primary provider remains configured as before. For the default included-AI effort, a primary transport failure or exhausted transient-error fallbacks can use the **already configured** Gemini key. The initial default-primary attempt is bounded at 35 seconds, and the fallback at 45 seconds. Higher-effort choices are preserved and are not silently switched to this fallback. Authentication errors do not trigger fallback, and cancellation prevents fallback requests. Actual model usage is reported through the existing usage event. Optional Gemini thought parts are excluded from customer output, and structured requests use JSON mode.

No new service subscription or model-weight training was introduced. This is application, prompt and rendering improvement.

## Validation

- TypeScript, targeted ESLint, existing plan checks, new directed-plan tests and production build.
- New tests cover schema controls, exact duration budgeting, legacy compatibility, unsupported numbers/labels, focused revisions, review coverage, preservation of copy/assets and sandbox compilation.
- API tests cover transient transport fallback, JSON output, thought filtering, preservation of higher-effort choices, credential errors and cancellation.
- Three actual compositor previews were rendered in vertical, square and wide formats. Their JSON provenance distinguishes manual renderer fixtures from live AI plans.
- A fresh software plan was successfully produced by the configured Gemini model. It is rendered through the same StoryFilm path as the customer app, with unsupported feature labels filtered by the directing step. Primary-provider and some fallback benchmark requests timed out; those failures are retained rather than reported as successes.
- A full live request through the local application API timed out; complete live provider reliability is **not** claimed. The successful direct-model software plan and local/UI tests are separate evidence.
- The local editor was inspected in the browser. Changing a scene transition and type treatment updated the preview successfully.
- Production build retains the existing large-chunk and Remotion directive warnings.

Preview artifacts: [vertical coffee](../outputs/customer-generation/coffee.mp4), [square skincare](../outputs/customer-generation/beauty.mp4), [widescreen software](../outputs/customer-generation/software.mp4). See the adjacent `*-render-plan.json` for each preview's provenance. The skincare preview is a renderer fixture, not a claimed live AI generation.

## Testing from the customer side

Open [the local app](http://127.0.0.1:5173/), create a new video or personalize one of the updated starter templates, and use the normal Directed scenes flow. Existing saved videos intentionally retain their previous renderer. Use a specific business brief with a clear offer and exact ending, then compare the initial draft, a focused edit and the visual-review result.

Suggested checks:

1. A coffee ad without assets: confirm the illustrated cup, strong type, varied scenes and readable business ending.
2. A calm skincare film: confirm restraint, sentence-case editorial type and no invented ingredients or performance claims.
3. A software film: confirm meaningful supplied labels, a legible diagram, no fabricated statistics and a steady presentation.
4. An uploaded screenshot or logo: confirm the real asset remains intact and readable.
5. Change one scene: confirm other scenes, copy, duration and brand facts stay stable.

Run `npm run check:directed` and `node scripts/check-ai-fallback.mjs` for the focused regression checks. `node scripts/customer-preview.mjs` renders the current customer compositor against the benchmark plans/fixtures. `node scripts/customer-generation-benchmark.mjs` makes optional live provider requests using existing environment configuration; it is not required to build or run the app.

The final renderer also reserves disjoint artwork/copy boxes for every vertical, square and widescreen layout; regression checks prevent those regions from colliding. Supporting-copy height is included in the headline budget. This improves resilience to long customer copy but is not a substitute for reviewing every generated layout.

The landing library now shows a short title, a muted autoplay preview and a “Start here” action. Visible previews play automatically and pause off screen; reduced-motion preferences are respected. Six starter looks use distinct palettes, typography, subjects and scene arrangements. Selecting a starter carries its palette into the studio while preserving an existing customer brand. The simplified library was inspected in the local browser.
