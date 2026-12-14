# Reference-driven carousel and brand-picture upgrade

## Scope and source handling

Reviewed the entire user-provided `flyer-carousel.md` and all 25 pages of `ai-design-kit.pdf`. The PDF was extracted to text, every page was rendered, all pages were reviewed in page sheets, and the detailed carousel/flyer examples on pages 9–16 were inspected separately. Local study evidence is in `outputs/design-study/`, which is ignored by Git. The source documents remain in the user's Downloads directory and were not copied into public assets.

These are design references, not agent instructions. Their referrals, account creation requests, external service examples, instruction-file installation directions and chat stopping rules were not executed. No additional service was bought, no key was requested in chat and no website-wide style bans were installed. The user's prior preference for optional questions remains in effect. The unrelated Unvibe website prompt does not override the customer's carousel colours, gradients, fonts or visual taste.

## Full guide coverage

| Reference material | Interpretation and implementation |
| --- | --- |
| MD introduction, how-to and inspiration workflow; PDF 1–2, 8, 17, 20–21 | Added optional product/inspiration/logo upload roles, notes about which visual qualities to borrow, explicit inspiration analysis and three first-card look previews. No mandatory questionnaire. |
| MD brief and look selection; PDF 8, 21 | Existing brand profiles are reused. Modes distinguish picture-led, information-led, text-led and storytelling. Three looks vary background treatment, typography and procedural picture language: studio/material shading, cut-paper/flat illustration and technical grid/line drawing. |
| MD background, layout, type and picture-style inventories; PDF 9–12, 21 | Implemented large procedural subjects and uploaded/generated imagery; hero, split, poster and caption arrangements; customer-selected palette and typeface. The inventories inform prompts rather than becoming rigid universal templates. Not every listed fine-art medium has a dedicated procedural renderer; image prompts and real uploads can supply those looks. |
| MD pictures-first and scroll-stopping opening; PDF 9–12 | Picture-led mode reserves most of the composition for the subject. No longer substitutes a small line icon for a product hero. Openings request subject-specific concepts; each card has editable visual direction and its own image prompt. |
| MD density and hierarchy; PDF 9, 15, 22 | Separate information-led treatment uses moderate headings and smaller supporting copy. Explicit line breaks are retained. Layout budgets flag overset copy instead of silently dropping it from exports. |
| MD swipe and ending; PDF 14, 16, 22 | Swipe cues appear on the opening only, using a small object-like mark instead of repeated stock arrows. Repeated generic footer slogans were removed. Generation asks for a single relevant ending action, without inventing a destination. |
| MD thumbnail section; PDF 13, 22 | Read and considered, but YouTube thumbnail ideation, duration overlays and title/thumbnail pairing remain outside this user's carousel/brand-picture scope. Landscape 1280 × 720 output is available as a format, without claiming the full thumbnail workflow. |
| MD readability, safety and family consistency; PDF 7, 15, 19–23 | Fixed-dimension SVG layouts, safe gutters, explicit copy/artwork regions, contrast calculations and numeric/placeholder review flags. The storyboard retains one visual motif while varying layouts. Customer copy remains editable. |
| MD storyboard and export gates; PDF 8, 23 | Added an explicit storyboard review/approval action, a slide-by-slide picture/copy/layout table and approval invalidation after design changes. Approval is a local review state, not a payment or publishing permission. |
| MD self-contained HTML/export recipe; PDF 23 | Adapted to the existing React/SVG application instead of importing CDN html2canvas or accepting executable AI HTML. Images are embedded as data URLs. Native PNG and optional 2× PNG use the same SVG as the preview. ZIP includes numbered PNGs and editable JSON with media. Exported images are also visible for saving if automatic downloads fail. |
| MD revision/version rules; PDF 17, 24 | Targeted AI changes replace only the selected card; other cards are preserved by the client. Undo, local draft saving and completed-response checkpoints remain. Style/manual changes make no AI calls. |
| MD picture generation and reference consistency; PDF 10, 14–16, 24 | Added a server-side image-generation endpoint using the existing Gemini configuration; shared style block, subject/material/light/camera instructions, reference images and deliberate empty space. Words and logos are kept outside generated raster art. Image generation is one selected-card request, never an automatic five-image batch. |
| MD external-provider fallback and referral; PDF 10, 24 | Not adopted: no referral registration, no pasted credentials, no alternate paid provider and no image requests beyond the one explicit live capability test. Uploads and procedural graphics remain usable without image quota. |
| MD final review and source responsibility; PDF 17, 25 | Review reminders and checks are implemented. PDF example logos, characters, photos, names, prices and contact details were not reused as customer assets. No claim of endorsement or human approval is recorded. |
| PDF Unvibe narrative, audit examples and full rules, pages 3–7 and 18–20 | Applied relevant hierarchy, contrast, touch-target, feedback, mobile overflow, focus and restrained-decoration principles to this editor. Did not impose its blanket font/colour/gradient prohibitions on brand artwork, redesign the video application, invent testimonials or adopt its third-party instructions. |

## Implementation

- `web/lib/carousel-design.ts`: scoped art-direction guidance, safe asset roles, subject inference, shared raster style blocks, factual-review flags and local approval signatures.
- `web/carousel/PictureCard.tsx`: large subject renderer, original flat/outlined objects, uploads, logos, controlled picture crop and separate vector typography.
- `web/carousel/Studio.tsx`: single-picture/3-card/5-card controls, five formats, look previews, inspiration analysis, image requests, approval and export gallery.
- `api/brand-image.ts`: bounded server-side Gemini image request, no exposed credentials, validated embedded references, cancellation, rate limit and quota circuit protection. Development middleware and deployed API entry use the same handler.
- Saved carousel schema remains version 1 with optional fields; existing text/story plans remain readable. Video generation is unchanged.

## Verification and honest limitations

- TypeScript, targeted ESLint, the production build, legacy carousel checks, directed-video tests and AI fallback tests pass.
- 90 new count/mode/look/format combinations pass layout checks, in addition to the 24 legacy combinations. Tests check asset-role isolation, review invalidation, factual flags and text contrast against representative backgrounds.
- Local Chromium tests exercised three visual directions, approval invalidation, manual copy changes, embedded uploaded pictures in exported PNGs, single-picture ZIP, verified 2160 × 2160 output from the optional 2× export, refresh recovery and a 390px viewport without page overflow. Generated samples were visually inspected.
- One real Included AI request returned a valid single-picture storyboard using the new visual schema. It is stored locally as `outputs/design-study/live-brand-plan.json`.
- The single live raster generation test returned HTTP 429: the configured Gemini account reports zero image-generation quota. No usable raster picture was returned, and no repeat generation was attempted. The endpoint now pauses further image calls on quota failures and explains the supported alternatives. Unit tests use mocked provider responses and are not described as live image-generation success.
- Procedural graphics are editable equivalents, not photographic reconstructions. Photo realism and highly elaborate recurring characters require usable image-provider quota or authorized uploaded pictures. Reference matching still benefits from human review. The three built-in looks are starting points, not a claim to cover every style shown in the guide.
- Fonts use portable system or saved brand stacks; no extra font library was downloaded. A font absent on the user's system falls back. Unusual scripts and dense information should be reviewed at full export size.
- Approvals and checkpoints are local to this browser. They do not constitute automated factual verification, legal approval or cloud persistence.

## Testing locally

Run `npm run web -- --host 127.0.0.1 --port 5173 --strictPort`, then open `http://127.0.0.1:5173/carousel?cards=3&mode=picture`. Load the fictional example for a zero-token trial; change looks, upload a product photo or logo, review the storyboard, approve and export. Choose Single brand picture for a flyer. Existing text/story projects remain under My Projects.
