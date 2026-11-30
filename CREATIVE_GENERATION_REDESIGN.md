# Creative generation redesign

Status: first implementation slice is local; full redesign and rollout gates remain open. Updated 30 November 2026.

## Current implementation progress

The first working slice is local: in development, new videos now offer two AI-proposed creative directions before building a draft. The selected direction controls one of four distinct render grammars, with per-scene layout choices. A visual-review button can inspect four rendered frames and revise layout and motion without changing customer copy or assets. Focused requests naming one scene preserve the other scene data. Direction choices recover after refresh, and local drafts carry a non-identifying structure fingerprint. Older drafts retain their original renderer. See [CREATIVE_PILOT.md](CREATIVE_PILOT.md) for the 30-brief evaluation set. Developer tools can switch between the new and previous creation flows. Production builds keep the previous flow by default until `VITE_CREATIVE_V2=true` is set at build time.

This slice passes build and type/lint checks but has not passed the 30-brief visual pilot. The direction cards are illustrative graphic previews, not rendered video clips. The scene graph is still limited to the current scene kinds, and similarity avoidance only sees drafts saved in this browser. Automatic visual critique, cross-customer diversity measurement, account storage, and a managed rendering queue remain to be built before the full rollout gate can be claimed.

This plan addresses the repeated grid, card, typography, motion, and logo treatment seen across different customers' generated videos. It extends [PRODUCT_PLAN.md](PRODUCT_PLAN.md) and [CREATIVE_INTELLIGENCE_PLAN.md](CREATIVE_INTELLIGENCE_PLAN.md).

## Product promise and boundary

Given a business name, short description, and optional brand assets, the creator proposes a motion concept that expresses that business's offer and feeling. A calm beauty brand can receive a restrained film; an energetic food launch can receive kinetic scenes. Text, cards, logo treatment, camera, pacing, and scene transitions must follow the concept. The result must remain factual, legible, editable, and faithful to approved brand rules.

Do not promise that every output is unprecedented or indistinguishable from a human designer. Judge success by useful variety, brand fit, craft, and customers' ability to revise it. Do not treat random colors or effects as originality.

## Why the current output repeats

The default path in `web/studio.tsx` asks Gemini for the small JSON schema in `web/lib/plan.ts`. It chooses among nine scene kinds and six motions. `web/lib/story.tsx` then draws all of them inside one composition grammar: the same background grid and glow, art area, headline area, label, progress line, and footer. The `product` scene uses one illustration per business category. Different plans therefore converge visually. Advanced code generation exists, but is hidden behind Developer tools and is not the normal customer path. The current planned path has no automatic review of rendered frames or comparison with prior customer outputs.

## Target generation loop

1. **Understand the brand.** Build a confirmed brief from the user's words, brand kit, documents, images, goal, audience, format, duration, and prohibited claims. Mark inferred creative preferences separately from factual claims. If the brief is thin, ask only questions that change the visual direction.
2. **Propose concepts.** Gemini returns two or three genuinely different creative concepts, each with a one-sentence visual thesis, opening action, scene arc, text treatment, color use, logo behavior, asset needs, and reason it fits the brand. Show quick visual previews and let the customer choose or ask for alternatives.
3. **Build a storyboard.** Turn the chosen concept into typed scenes with exact duration, copy, visual elements, animation, transition, and ending. Keep the business's exact claims and contact details. The storyboard is editable without touching source code.
4. **Render and inspect.** Render representative frames and a short preview. Check text bounds, contrast, pacing, missing assets, brand consistency, unsupported claims, and visual repetition. A model may critique the images, but deterministic checks enforce the factual and technical constraints. Repair only weak scenes, with a capped number of attempts.
5. **Revise and remember.** A chat edit targets the requested scenes; other approved scenes remain stable. Save every successful draft and its creative decisions. Store brand-specific approvals privately. Use anonymized structural fingerprints to avoid repeats without sharing another customer's assets or copy.

## Scene engine: what must change

Replace the single `StoryFilm` layout with a flexible, validated scene graph. The graph should describe *what* is present and *how* it behaves, not React source supplied by the model. It needs at least:

- Layout primitives: full-bleed image, asymmetric editorial composition, split view, type-only frame, product stage, diagram, collage, layered cards, and negative space.
- Text systems: word and character reveals, tracked display type, masked type, handwriting-like paths where appropriate, restrained subtitles, kinetic callouts, and long readable holds.
- Visual elements: customer images and logos, geometric forms, icons, illustrated product symbols, crops, masks, depth layers, shadows, and optional generated assets. A no-asset business still receives a subject-specific idea rather than a generic card.
- Motion: camera and object movement, connected transitions, rhythm changes, reveal choreography, and per-scene energy. Energetic requests may move quickly; calm or trustworthy requests should not inherit that pace.
- Logo rules: use the real uploaded logo as supplied or an approved transparent copy. A generated emblem must be labeled as a concept, not the official logo. Never distort or restyle a real logo without approval.

Start with four **structurally distinct** grammars: cinematic editorial, kinetic launch, illustrated story, and product showcase. These are compositional tools, not rigid customer-facing templates. Each grammar must support multiple layouts and vary its opening, text choreography, transition logic, and ending. The same brand can choose a different concept without losing its identity.

Keep the model's output behind a schema validator. The renderer must reject missing assets, invalid durations, unsupported layers, unreadable text bounds, and invented destinations before preview. Preserve the existing deterministic Remotion render path so preview and MP4 use the same scene data.

## Originality without copying customers

Compute a private fingerprint from non-identifying properties: grammar, layout sequence, scene kinds, type choreography, opening action, transition rhythm, and end treatment. Compare it with recent generated drafts. If a proposal is too close to several recent outputs, ask for another concept before full rendering. Never put another customer's copy, images, logo, or documents into a new customer's prompt. Use only original or licensed reference material for any shared motion library.

Originality is a quality gate, not a random seed. A repeated visual can be acceptable when a customer explicitly chose a sample to remake; the brand adaptation must still be visible.

## Milestones and acceptance gates

| Milestone | Build | Evidence required before moving on |
| --- | --- | --- |
| 0. Baseline | Save 30 current outputs across at least six business categories, including no-asset briefs. Have business owners and motion designers score similarity, brand fit, readability, and perceived craft. | A documented baseline and examples of repeated compositions. |
| 1. Concepts | Add a concept schema and two or three direction cards with visual previews. Preserve selected sample intent and confirmed brand facts. | In blind review, at least 80% of concept sets contain options distinguishable by opening, composition, and scene arc rather than color alone. |
| 2. Engine | Add the four scene grammars and the flexible typed scene graph. Remove the universal grid, label, and progress-line treatment from the default path. | Across the baseline briefs, no single layout sequence dominates; at least 90% of videos pass basic mobile text and contrast checks. |
| 3. Review loop | Render stills, run deterministic validation, and add one capped AI visual critique and repair pass. Keep the last valid draft. | At least 80% of sampled first drafts are rated brand-specific and usable by reviewers; zero unsupported factual claims or invented contact details in the sample. |
| 4. Revisions and diversity | Target scene edits, keep approved scenes, add private fingerprints and feedback. | A requested single-scene edit leaves other scenes unchanged unless timing requires it; a customer can recover the previous version. Reviewers can distinguish three fresh outputs for the same brief. |
| 5. Rollout | Run old and new paths behind a feature flag, measure latency, failure rate, token and render costs, and export quality. | New path beats baseline quality without unacceptable failure or cost. Roll back safely if it does not. |

These thresholds are pilot gates, not promises about every generation. Collect scores from real business owners and motion designers rather than relying only on model self-rating.

## Cost and reliability controls

Concept generation, visual critique, and repair each add model calls. Log provider-reported token usage and successful renders per draft; cap concept retries and critique passes. Use small stills for review, not full-resolution video sent back to Gemini. Make the chosen concept and likely credit cost visible before a paid full render. Browser previews can remain fast; a later managed render queue is still required for dependable production exports.

## Repo implementation order

1. Add `web/lib/concept.ts` for validated concept proposals and a non-identifying fingerprint. Extend `web/studio.tsx` to show concept choices before full generation.
2. Add `web/lib/scene-graph.ts` for typed layers, timing, transitions, and factual/asset validation. Migrate sample plans and keep imports of older drafts working.
3. Split `web/lib/story.tsx` into reusable render primitives and four composition grammars. A new grammar must produce a materially different silhouette before adding decorative variants.
4. Reuse `web/lib/stills.ts` to make concept thumbnails and run frame checks. Add a capped visual critique call, preserving the last valid draft on failure.
5. Extend `web/lib/storage.ts` for concept choice, scene graph, draft lineage, feedback, and fingerprints; keep this local until account storage exists.
6. Run the pilot set, tune the gates, then default new drafts to the new engine. Keep the existing renderer as a fallback for saved drafts.

## Open decisions

- Which image assets, if any, should the product generate for a customer with no uploads? This requires separate quality, cost, and rights tests; the scene engine must work without it.
- How many concepts are affordable at the intended pay-as-you-go price? Start with two quick options and measure selection and cost before raising the number.
- How much of the full AI-authored code mode should be available to customers? Do not expose arbitrary generated source to the normal flow until security, reliability, and recovery checks are strong enough.
