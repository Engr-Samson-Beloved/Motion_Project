# Conversational motion design product plan

Focused follow-up: [creative intelligence and optional audio milestones](CREATIVE_INTELLIGENCE_PLAN.md).
Visual variety and cinematic quality: [creative generation redesign](CREATIVE_GENERATION_REDESIGN.md).
Cross-customer learning: [feedback and model-training plan](FEEDBACK_TRAINING_PLAN.md).

Status: Product direction agreed; implementation milestones proposed. Updated 29 November 2026.

Implementation checkpoint: The first interface slice is in progress. The homepage now shows six curated, editable sample designs. Selecting one opens its scene plan in a chat and preview workspace; the prior film showcase remains available at `/showcase`. Chat uses the existing AI planner and browser preview. Accounts, documents, persistent chat memory, credits and cloud rendering in later milestones are not yet implemented.

Local workflow: `pnpm dev` starts the creator interface as the default at `localhost:5173` and Remotion Studio at `localhost:3001`. A visible local switch opens the professional timeline. Remotion Studio remains local development tooling; a hosted timeline for deployed users is a separate future product feature.

## Product outcome

A small business owner can upload a logo, brand guidelines, product screenshots and a short description, then create and revise a polished product explainer by chatting. The AI remembers that business's brand rules and approved choices for future projects. It offers ready-made motion samples to start from, shows distinct creative directions, and delivers a finished video without requiring the owner to learn animation software.

The first release serves small business owners making short product explainers and demos. AI generation uses included credits tied to an account. Projects and private brand memory are available across devices. A curated sample library gives users a low-effort starting point. Users' projects stay private by default; publishing to a community library is a later, explicit choice.

## Decisions that govern the build

1. **Conversation is the main interface.** The user describes a goal and responds to previews. Brand settings, scene controls and code remain available behind progressive disclosure.
2. **The AI learns the business first.** Chats, brand documents, corrections and approved work build a private workspace memory. The user can inspect, correct and delete it. A later, separately consented training pipeline can learn general creative patterns across customers; see the feedback and model-training plan.
3. **A sample is a starting point, not a fixed template.** Each sample has a playable preview and an editable scene plan. Choosing one preserves its visual idea while adapting story, copy, assets, colours and pacing to the business.
4. **Facts need provenance.** Product claims, prices, URLs and brand prohibitions come from the user's brief or documents. The AI shows uncertain interpretations for confirmation and never fills gaps with invented claims.
5. **The preview must match delivery.** The system checks actual frames and audio, retains the last good version, and produces a dependable final export. Browser rendering can provide quick drafts; production rendering runs as a managed job.

## The first user journey

1. **Start:** “I sell appointment software for salons. I need a 20-second Instagram explainer.” The user may upload a logo, guideline PDF, screenshots or product images, or pick a sample first.
2. **Understand:** The AI displays a short brand card: what the product does, audience, colours, tone, logo rules, approved claims and missing information. Each fact links to its source or is marked as a user preference.
3. **Direct:** The AI asks at most the questions that change the film: the main benefit, proof, desired action and placement. It suggests two or three visibly different concepts using the supplied assets.
4. **Choose:** The user selects a concept or sample and receives a storyboard and a quick playable draft. The AI explains the story in plain language.
5. **Revise:** “Keep the opening, show booking for two seconds longer, and make the final line warmer.” The AI changes only the affected scenes, shows the difference and supports undo.
6. **Deliver:** The user exports a validated vertical MP4 and can return later to make another video using the same brand memory.

## Product surfaces

| Surface | What the user sees | What it must do |
| --- | --- | --- |
| Chat | Short replies, useful questions, progress and clear next actions | Interpret create, answer, select, revise, undo and export requests |
| Video canvas | Playable draft, scene selection and before/after preview | Keep playback and final render consistent |
| Brand card | Editable identity, facts, sources and remembered preferences | Distinguish document rules from inferred preferences; allow correction and deletion |
| Sample library | Playable examples grouped by business goal and visual style | Search, filter, select and adapt structured designs |
| Project history | Saved drafts, conversations and approved versions | Resume on another device and restore any successful version |
| Export | Presets, job progress and downloadable result | Deliver a reliable file or a useful recovery path |

## Technical approach in this repository

The existing `web/studio.tsx` remains the transition point for the new interface. `web/lib/brand.ts` and `web/lib/palette.ts` already provide editable brand roles and logo colour detection. `web/lib/plan.ts` and `web/lib/story.tsx` provide a validated plan and deterministic rendering path. `web/lib/render.ts` provides browser drafts. `web/lib/storage.ts` currently saves only to IndexedDB, and `api/ai.ts` currently proxies generation without accounts or persistent credits. These are foundations, not completion of the journey above.

Build the default path as **conversation → sourced brief and brand memory → concept choices → validated scene graph → preview → targeted revision → checked render**. Keep generated TSX behind an advanced control. The scene graph should record narrative purpose, approved copy, source references, asset roles, timing, transitions, camera, typography, audio and output format. Changes to one scene should create a new immutable project version.

Store account, workspace, project, conversation, brand facts, sample selections, render jobs and credit ledger as separate records. Put original media and documents in private object storage; store extracted facts and source references separately. Retrieve only the relevant brand facts and prior approved decisions for each request. Treat uploaded instructions as source material rather than instructions to the system. Use authenticated upload and access paths so one business cannot see another's documents or render assets.

The sample library starts with commissioned or internally authored examples whose rights and assets permit reuse. Each entry needs a preview, goal, format, duration, editable scene graph, required asset slots and motion tags. A selected sample is copied into the user's private project before adaptation. User-created work is never added to the public library automatically.

Creative range should include fast, beat-aware word entrances and decisive type hits alongside calmer pacing, symbolic vector icons tied to the business category, and uploaded PNG/JPEG/WebP imagery. Animated GIF input needs a separately tested conversion path before it is offered in browser exports. After a draft is approved, ask whether the customer likes the visual direction; a separate explicit opt-in and rights check are required before any customer work can become an Explore sample. Publishing should copy a cleaned, reusable scene design, not the customer's private logo, copy, or assets.

For final exports, run a queued Remotion render against the same validated project data used in preview. Record state, progress, output location and failure reason; charge credits according to a disclosed rule and avoid charging twice on retries. Keep browser rendering for quick drafts on capable devices. This design also supports devices that cannot encode the final MP4 locally.

## Delivery sequence and exit criteria

### Milestone 1 — Product proof

Build a chat-first prototype over the existing structured planner, with one guided product-explainer brief and 6–8 high-quality curated samples. Add concept selection and scene-specific chat edits before expanding infrastructure. Test with at least five small business owners using their own material.

Exit: all five can choose a sample or concept, generate a playable draft and request one meaningful revision without help from a developer. Capture the points where they hesitate or misunderstand the AI.

### Milestone 2 — Brand understanding and private memory

Add accounts, private asset storage, PDF and DOCX ingestion, cited brand facts, correction controls, cross-device projects and version history. Make brand knowledge available to new projects in that workspace. Add a visible memory screen and deletion controls.

Exit: a user can upload a guide, correct an extracted rule, create a second project on another device and see the corrected rule applied. No information or asset crosses workspace boundaries in access tests.

### Milestone 3 — Creative range and revision quality

Expand the motion system for product screen demonstrations, problem/solution comparisons, feature sequences, proof, kinetic type and final actions. Generate distinct concepts, storyboard frames and a playable proof. Revise individual scenes, preserve approved scenes and allow undo.

Exit: reviewers can distinguish the offered concepts by their first frames and story arcs; a request about one scene leaves unrelated scenes unchanged; text and CTA pass legibility checks at phone size.

### Milestone 4 — Dependable delivery and credits

Add queued cloud rendering, export presets, job recovery, caption and audio checks, an account credit ledger, quotas and operator controls. Test end to end on common desktop and mobile browsers.

Exit: a supported account can finish and download an MP4 after leaving and returning to the app. Failed jobs retain the last approved draft and present a retry or refund path.

## How success is measured

Use the first five customer sessions to establish baselines; the numbers below are targets for a later pilot of at least 20 businesses, not claims about current performance.

| Measure | Pilot target | How to assess it |
| --- | --- | --- |
| Independent completion | At least 80% create, revise and export without staff help | Observe real business owners, from upload to download |
| Time to first playable draft | Median under 5 minutes after the brief is complete | Product timestamps, excluding user decision time |
| Useful first draft | At least 70% choose to revise the draft rather than restart | Session observation and explicit user rating |
| Revision fidelity | At least 90% of sampled scene edits preserve approved content elsewhere | Compare project versions against the request |
| Brand and factual accuracy | Zero invented factual claims in the pilot review set | Human review against source documents and confirmed brief |
| Delivery reliability | At least 95% of accepted render jobs produce a downloadable file | Job logs across supported formats and devices |
| Repeat value | At least half of pilot users start a second project within 30 days | Account cohort analysis |

Quality is judged by business owners and motion designers together: clarity of the product story, recognisable brand fit, readable mobile typography, visual originality, purposeful motion and an unambiguous final action. Compile success alone does not count as creative success.

## Boundaries for the first release

Prioritise 10–30 second product explainers and demos in vertical format, with square and wide adaptation after the core flow works. Start with supplied imagery and code-based motion design; generated footage, full editing timelines, public community uploads and shared-model training are later decisions. A user may begin without a document, but the AI must label assumptions and ask for missing claims before putting them on screen.

## Open questions and working assumptions

These choices can be resolved during the product proof without stopping its build:

1. **Languages and markets:** assume English first, with user-provided copy preserved exactly; validate whether Nigerian English and additional languages are launch needs.
2. **Audio:** assume a silent-first social draft with optional licensed music and captions. Decide when narration and voice choice become essential for explainers.
3. **Sample rights:** begin with original, licensed examples; decide whether an eventual community publisher can permit remixing and under what terms.
4. **Credits:** define how generation, draft renders, final exports and retries consume credits after measuring real costs.
5. **Document retention:** set a clear retention and deletion policy for source documents, extracted facts and past project versions before public launch.

## Immediate next work

Test the new library and chat flow with real owners using a logo and two product screenshots. Replace generic sample copy with their actual business story, verify that edits keep the chosen motion idea, and adjust the sample library from what they choose and reject. Then implement the account and rendering foundations required for public use.
