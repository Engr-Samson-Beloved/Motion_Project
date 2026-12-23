# Carousel studio: usability gaps and updated flow

## Gaps found

- The first editor view asked customers to pick slide count, content mode, look, output size, font, brand and colours before they had seen a design.
- Product, logo and inspiration uploads looked like part of the required setup even though they are optional.
- The three style previews appeared before a storyboard and showed only its opening slide, so customers could not compare how a full carousel would hold together.
- Export required a separate approval click, followed by two download buttons with similar jobs.
- The prompt could create a storyboard, but customers had no direct way to ask for grounded topic ideas.
- The quick example in the main carousel editor still used the coffee example from motion video.

## Design goals

1. Let customers start with a product, brand or topic in one plain-language prompt.
2. Make prompt refinement optional and preserve the customer's supplied facts.
3. Offer optional topic ideation for customers who need a starting angle.
4. Infer storytelling, information-led or text-led treatment from the brief. Use picture-led treatment when the intent is not clear.
5. Generate one editable storyboard, then show three distinct art-direction previews across the opening, middle and ending cards.
6. Let a customer choose a look and download immediately. Keep uploads, output sizes and brand controls available under optional settings.
7. Keep text editable, preserve per-card refinement, save drafts locally and retain resumable AI checkpoints.

## Updated customer flow

1. Choose **Carousels & brand pictures**, enter a product or topic, and optionally refine the prompt.
2. In Brand Studio, create a storyboard directly or ask for three grounded topic angles. Selecting a topic adds it to the prompt.
3. Choose one of three model-created art directions: product-led, symbolic or setting-led.
4. Download the full carousel or a single brand picture. Manual slide editing and image uploads remain available when needed.

The fictional bakery sample now gives carousel customers a different product and visual story from the coffee motion-video sample. It uses no extra model request.

## Live verification and quality gate

Verified in the local browser on 22 December 2026 with a short prompt: “A small tea brand reminds busy people to rest before the day is done.” The generator returned a three-card story, kept the brand name empty, and produced three concise beats: pause before the day closes, steep slowly, then claim a quiet moment. The rendered artwork now follows those visual beats with a cup and journal, a glass tea infuser with leaves, and hands holding a tea bowl. The three available directions (tactile studio, cut-paper collage and graphic linework) apply distinct treatments to the full story.

A second live prompt specified a crowded desk, a cup and an open window, plus warm paper, deep green and copper. It produced those scenes in order, preserved the palette and ended with an explicit invitation to pause. A prompt containing “Do not invent facts, prices or links” remained picture-led; the negated word “prices” no longer misclassifies the storyboard as information-led.

Both generated packages were downloaded from the customer-facing flow and inspected. Each ZIP contained three PNG slides and an editable `storyboard.json`. Browser runs reported no page errors. Verification previews and packages are in `outputs/design-study/` and are local inspection artifacts, not source files.

## LLM creative directions: live verification

On 22 December 2026, I ran the updated prompt once in the local app with a short tea brief. The model returned three directions: **Tactile Product Focus**, **Abstract Calm Metaphor**, and **Atmospheric Window Light**. The app labelled them Product-led, Symbol-led, and Setting-led and displayed all three across the same three-card story. The symbolic preview moved from a ripple to a line to a sprout without repeating the tea cup; the product option showed the tea ritual; the setting-led option used a wider environmental frame. The initial product direction remained selected. The browser reported no page errors.

This live run exposed a real weakness before the latest change: the earlier model response named three different ideas, but two previews still drew the same desk/product objects. The renderer now has three explicit illustration grammars, and the generated direction carries its scene plan through selection and export data. A controlled nine-card comparison also verified that the renderer can show distinct sequences without another model request. The live app screenshot is `outputs/design-study/llm-creative-directions-final.png`.

The live generation action took roughly 90 seconds. Selecting a direction does not require another AI call. Parser, direction-selection, malformed-response, and 3-to-5/5-to-3 scene-resizing checks pass. A short prompt is still enough to produce a connected story and three art directions, although customers may wait over a minute when the text model is under load.

I also ran a short bakery prompt through storytelling mode. The LLM created a three-card arc (“Before the doors open” → “Morning warmth” → “A slice to share”) and the directions **Product Hero**, **The Morning Ritual**, and **Bakery Atmosphere**. The text renderer displayed the same copy with product, symbol, and environmental artwork. That first run exposed an off-subject cup and an unsupported “simple ingredients” statement; I added product-aware scene handling, a visible fact check, and a more explicit no-claims instruction. A subsequent live run kept the loaf through the CTA, returned no factual-warning items, and reported no browser errors. Its inspected preview is `outputs/design-study/llm-story-directions-verified.png`.

### Observed scorecard

These scores are a design review of the inspected samples, not an audience study or a claim about actual scroll-through rates.

- Story connection: **8/10** — the short prompt gained an opening, development and closing invitation without requiring scene-by-scene instructions.
- Prompt and scene fidelity: **8/10** — named scene order and colours are preserved; a repeated-cup mapping found during the first check was corrected to use the card's main visual description.
- Composition and typography: **8/10** — strong serif headlines, clear hierarchy and varied hero, split and poster layouts; the text fit now targets three lines, though not every longer copy combination has been checked.
- Visual distinction: **8/10** — live tea and bakery examples produced product-led, non-product symbolic, and setting-led sequences with visibly different artwork in both picture and text/story modes.
- Brand handling: **9/10** — no brand name is invented, and explicit warm paper, deep green and copper tokens carry through the slides.
- Export and technical quality: **9/10** — three full-size PNGs and the editable storyboard export together, with no browser errors.
- Scroll-stop impact: **Not scored** — the opening has a clear product subject and the story has distinct visual rhythms, but only customer feedback can establish whether it stops a real feed scroll.

### Next goals

1. Expand the procedural scene library beyond the tested tea, bakery, desk, window, infuser and hands motifs so more kinds of brands get scene-specific art instead of a generic fallback.
2. Keep a short headline rhythm on narrow layouts; the current renderer fits the copy, but four-line headlines can be tightened for faster scanning.
3. Collect customer approval and rejection on the opening card and selected art direction. Use that feedback to rank future examples and prompt patterns.
4. Use authorized product photography or an available image-generation provider when customers need photo-real product scenes. Procedural illustrations remain deterministic and editable, but they are not photographs.

Short-prompt generation and three art directions are verified for the tested tea and bakery stories. That does not establish consistent quality across brands or modes. The broader claim that results stop real customers from scrolling remains unproven until users evaluate them in their feeds.

## Software-brand generalization and copy trust

On 22 December 2026, a short software-brand brief was run in the local app: “A quiet budgeting app helps new freelancers stay on top of their invoices. Tell a three-card story that ends with a gentle invitation to try it.” The app returned the connected beats “Track invoices without the noise”, “Clear status at a glance” and “Bring calm to your invoice tracking”, plus Product-led, Symbol-led and Setting-led visual directions. The browser reported no page errors. The live preview is `outputs/design-study/llm-software-story-after-guard.png`.

The live output exposed a copy-trust gap: it added an unprovided invoice-status view (“sent, pending, and completed”) and claimed the app was “designed to” organize incoming work. An earlier response to the same brief added a free trial, predictable cash flow and stress-reduction language. The initial guard did not catch the more specific dashboard copy. The prompt now explicitly prohibits invented offers and emotional, productivity or financial outcomes. The local claim checker also flags unsupported offer, benefit, capability and status-list wording; regression coverage uses the exact phrases from both live outputs.

The product-led story art carries a three-beat phone screen sequence: invoice rows, a due-date rhythm, then a completion mark. A rendered comparison is at `outputs/design-study/device-story-progression.png`. Picture-led software uses the separate tablet renderer; it now progresses through the same three beats, with a controlled render at `outputs/design-study/software-picture-progression.png` and an inspected live screenshot at `outputs/design-study/live-software-picture-led-after-fix.png`. This is a targeted generalization check, not evidence that every software brief will be accurate. The expanded warning rules are tested against actual model-produced copy in the customer-facing panel; they still need a fresh model response to show whether the prompt avoids those claims in the first place.

### Current software-story scorecard

- Narrative continuity: **7/10** — the hook, status and invitation connect, but the last card restates invoice tracking instead of advancing the story.
- Visual direction distinction: **7/10** — product, symbolic and environmental treatments are recognizable; symbolic metaphors remain more generic than the product-led treatment.
- Composition: **7/10** — product sits beside clear editorial copy and the shared progress line links the cards; long headlines take several lines.
- Typography: **7/10** — the live invoice headlines are legible and the latest text fitting is present in the rendered output; longer display headlines still take several lines.
- Copy trust: **6/10** — the post-change live result surfaced five unsupported phrases in the customer-facing review panel. It still permits export and asks the customer to verify rather than safely rewriting the claims.
- Technical rendering: **9/10** — all cards rendered and downloaded with no browser errors; the renderer is deterministic.

### Remaining validation gaps

1. The live picture-led software prompt and export now confirm the tablet sequence; inspect more software categories because this only covers invoice workflows.
2. Re-run skincare after the final claim-rule changes when another model call is worthwhile.
3. Broaden the procedural illustration library and check category selection for businesses outside its current subjects.
4. Collect customer approval or rejection before making a scroll-stop claim.

## Live software interface generalization

After the tablet sequence was added, one short prompt was run in the local app: “A freelancer invoice app. Show a clear three-card flow from open invoice to next step.” The model selected Information-led mode. Its first live result invented a dashboard, email delivery, and a send button. The visible fact panel caught the dashboard reference; the guard was then extended to cover the other unsupported feature phrases.

I reran the same prompt after that change. It returned three directions (Product-led, Symbol-led and Setting-led), with the information-led preview “Open your invoice” → “Track current status” → “Manage the next step”. The customer-facing panel caught “dashboard”, “pending”, “sent” and “completed”, and the browser reported no page errors. That run exposed two additional capability/status claims the guard missed: “real-time” and “processing”. The local guard and regression checks now cover both exact phrases, and the reusable copy-trust rule is recorded in `motion-intelligence/knowledge-base/carousel-design-rules.json`. The live screenshot is `outputs/design-study/llm-software-claim-guard-live-confirmation.png`; the latest two rules have not yet been exercised in another model response. This is evidence for the information-led software flow, not the still-open picture-led live check.

## Skincare picture-led generalization check

On 22 December 2026, the local app was run with: “A new skincare serum helps people build an evening ritual. Show a calm, tactile bottle across three connected slides.” It produced “A moment of calm”, “Texture and touch” and “Restorative stillness”, plus Product-led **Tactile Product Focus**, Symbol-led **Evening Stillness Metaphor** and Setting-led **Atmospheric Interior Ritual** directions. The browser reported no page errors. The live screenshot is `outputs/design-study/llm-skincare-picture-final.png`.

The generated directions were distinct, but the first selected product-led export repeated the same bottle pose across its opening and ending cards. The bottle renderer now gives serum scenes a hero halo, a tilted drop with a pipette in the middle, and a bottle on a crescent-lit plinth at the end. The updated full-size controlled render is `outputs/design-study/skincare-scene-progression.png`; it verifies the art grammar without another model request. The live generation also introduced “cooling” and “restorative” cosmetic claims not supplied by the brief. The factual checker now flags those terms for skincare briefs, and regression coverage verifies the open warning panel. The live model has not been called again since those final changes.

## Picture-led software and text-led ceramics verification

Two short customer prompts were run through the configured text model earlier in this work. The invoice prompt produced a picture-led three-card flow, “Draft your invoice” → “Track your progress” → “Hand off with calm”, and three directions: Product Hero Studio, Geometric Growth Abstract, and Atmospheric Workspace Study. A real export contained three PNG slides and editable storyboard JSON. The selected product illustration now progresses from a phone-shaped invoice form to a status timeline and a completed handoff mark. The customer-facing review panel surfaced five unverified phrases from that model response: “professional”, “with ease”, “sent”, “simple”, and “streamlined”. This makes the risk visible, but the customer still needs to revise or verify the copy before export.

The ceramics prompt requested a text-only three-card story about a neighborhood studio opening. Its original generated plan incorrectly classified the subject as bread. I seeded that saved generated plan into an isolated browser session and restored it through the actual app; the subject is now pottery, the same three headlines remain in order, and the saved result updates without another text-model request. The only intercepted API request was the brand-image availability check; no `/api/ai` generation call occurred. I inspected the full-size three-slide export and all three were included with `storyboard.json`. The new renderer shows a formed clay vessel, a cobalt spiral, and a studio doorway across the symbolic sequence; product previews show clay, glazed ware and tools; the setting direction shows shelves and a studio window. The text mode kept the opening headline to three lines.

The subject safeguard now maps a clear subject from the prompt and rejects unsupported model categories. It also replaces an exact stale subject label in the plan and direction motifs, so the pottery blueprint no longer says “bread”. The procedural subject set now includes dishes and lighting from the existing product illustrator, plus dedicated flower and apparel grammars with different product, symbol and setting visuals. Regression checks verify subject inference, all three approaches and all three scene positions across 13 product families (117 static renders); flower and apparel product sequences are also checked for three distinct stages. I visually inspected the controlled matrix after refining it: the flower setting now leaves open space around the bouquet, the lighting symbol closes on a lamp silhouette, and dining symbolism uses a plate and flatware. The matrix is `outputs/design-study/expanded-subjects-static-matrix.png`. The flower category now has one live model example; apparel, dishes and lighting still have controlled-render evidence only. Unlisted categories fall back to an abstract treatment while keeping the model's scene descriptions. Text/story slides with no supplied brand name also use the composition title instead of repeating “A story in motion”.

## Carousel landing-mode verification

The landing page previously changed its headline and prompt placeholder when customers selected carousel mode, but still showed video templates and a film showcase below. Carousel mode now has a separate library with three autoplaying, connected story previews: a bakery, a florist and a lighting studio. The looks use different palettes and artwork; each **Start here** action opens Brand Studio with that example prompt and three-card story mode already selected. The previews pause when offscreen, when the page is hidden, and for customers who prefer reduced motion.

The local browser check on 22 December 2026 verified all three sample titles, carousel prompt copy, automatic advance to card 02/03, the prefilled Brand Studio prompt, no browser errors and no AI generation request. A sizing issue found in the first screenshot was fixed before the final capture. The inspected screen is `outputs/design-study/carousel-app-carousel-mode-live.png`. This confirms the landing flow and controlled preview rendering; it does not count as a live model output or customer approval.

## One live floral story generation

One configured text-generation request completed with HTTP 200 for: “A small florist designs bouquets for quiet everyday moments. Make a connected three-card story from one flower to a finished bouquet, ending with a simple invitation.” It returned **It Begins with a Single Stem** → **Gathered with Purpose** → **Bring Nature Indoors Today**, and three directions: **Single Stem to Studio Bouquet**, **Ribbons of Botanical Form**, and **Sunlit Florist Workspace**. The browser reported no page errors. This was one text-only request; no generated product images were requested. The inspected preview is `outputs/design-study/live-flower-carousel-first-iteration.png`.

The live copy ended with “Visit our shop”, which the customer had not supplied. The generation prompt now prohibits an assumed public location, and `enrichPlan` converts unsupported shop-visit wording into a neutral collection invitation. A regression check verifies the corrected wording and preserves an explicitly supplied invitation. The screenshot above predates that rewrite; I did not spend another model request to regenerate it.

| Category | Score | Evidence and remaining gap |
| --- | ---: | --- |
| Connected story | 8/10 | Clear stem → bouquet → invitation progression; final card could be less generic. |
| Subject fidelity | 9/10 | Flower artwork stays on subject and advances from one stem to a bouquet. |
| Direction distinction | 8/10 | Product, botanical symbol and florist setting are named and visibly different; the symbol direction can use richer bespoke art. |
| Composition | 7/10 | Strong editable type and readable hierarchy, but the artwork remains small beside the copy. |
| Typography | 8/10 | Short headlines and consistent spacing read well in the three-card preview. |
| Copy trust | 5/10 before rewrite | The raw output inferred a physical shop. The targeted rewrite is regression-tested but has not been exercised in a second live response. |
| Export quality | Not scored | The generated preview was inspected; this run did not download an export. |
| Scroll-stop impact | Not scored | Requires customer feedback in a feed. |

### Latest sample scorecards

Scores describe the inspected artifacts and code behaviour, not audience results.

| Category | Invoice picture-led | Ceramics text-led | Evidence and remaining gap |
| --- | ---: | ---: | --- |
| Connected story | 8/10 | 8/10 | Both use a clear opening, development and close; the invoice invitation still makes an unsupported quality claim. |
| Composition | 8/10 | 7/10 | Invoice scenes use strong subject scale and varied layouts; ceramics text leaves generous room but its illustrations remain modest line art. |
| Typography | 8/10 | 7/10 | Invoice headlines are clear; ceramics uses three-line hooks, though longer copy can still feel plain. |
| Visual distinction | 8/10 | 7/10 | Three named invoice directions and three pottery art grammars render differently; the symbolic pottery sequence remains deliberately abstract. |
| Subject fidelity | 9/10 | 9/10 after restore | Invoice is drawn as a screen-based tool; ceramics corrects the saved bread classification. New category art is covered by controlled renders, but still needs live prompt evidence. |
| Copy trust | 6/10 | 8/10 | Invoice warnings are visible but not automatically resolved; the ceramics copy has no flagged phrase in this sample. |
| Export and rendering | 9/10 | 9/10 | Each export has three PNGs plus storyboard JSON, with no browser exceptions. |
| Scroll-stop impact | Not scored | Not scored | Requires actual customer feedback in a feed; preview inspection cannot establish it. |

The invoice screenshot is `outputs/design-study/live-software-picture-led-after-fix.png`. Its export is `outputs/design-study/live-software-export/Freelance-Invoicing-Flow.zip`. The restored ceramics screenshot is `outputs/design-study/live-text-led-ceramics-after-subject-fix.png`; the final export is `outputs/design-study/live-text-led-pottery-export.zip`, with extracted frames under `outputs/design-study/live-text-led-pottery-export/`.

This is stronger evidence than a component-only render check, but it does not establish consistent quality for every short prompt or brand category. Human approval/rejection records remain empty until customers review and rate the work.


## Quality rules retained from the references

- Give each carousel a product-specific opening idea and a clear final action.
- Keep one visual motif and brand identity across slides while varying composition, crop and subject action.
- Give the product or illustration meaningful space; do not rely on generic centered title cards or repeated slogans.
- Preserve exact supplied copy and facts. Topic suggestions may propose themes but cannot invent prices, ingredients, awards, results, links or contact details.
- Keep inspiration images separate from product assets and preserve editable text over artwork.

## Runtime constraint

The active Gemini image endpoint previously reported zero image-generation quota. The three built-in previews therefore use the project's procedural product illustrations and design treatments; customers can also use uploaded product images. Photo-realistic generated product imagery still requires image quota from the configured provider. Storyboard and topic generation use the existing configured text provider and its resumable local checkpoints.

## Implementation locations

- Landing prompt: `web/app.tsx`
- Brand Studio, topic suggestions, three model-created art directions and direct downloads: `web/carousel/Studio.tsx`
- Automatic content-mode inference: `web/lib/carousel-design.ts`
- Product, symbolic and environmental illustration grammars: `web/carousel/PictureCard.tsx`
- Direction-aware text/story layouts and product-specific desk art: `web/carousel/Card.tsx`
- Distinct bakery sample: `web/lib/carousel.ts`
- Prompt-first layout and direction previews: `web/carousel/carousel.css`

TypeScript compilation passed after the flow update. The repository's ESLint configuration does not lint CSS files.

## Saved picture-led ceramics replay after visual and copy fixes

On 23 December 2026, I replayed the already-exported cobalt-bowl storyboard from `outputs/design-study/live-picture-led-ceramics-export.zip` through the current React card components. This used the saved plan and made no model request. The original live output had three useful story beats, but its first clay drawing looked like a small mound, the second card repeated a full vessel instead of the requested glaze detail, the final artwork showed several unrelated vessel-like objects, and the description invented current availability and a firing step. The warning checker also treated the word “completed” as a transactional status.

I revised the product illustration to show an open bowl on a wheel, a magnified cobalt glaze surface, and a single finished bowl. Nested artwork now uses a crop that fills each card's artwork area. The copy guard removes unsupported availability and pottery-making details while keeping “finished” and “completed” as ordinary narrative descriptions. A regression test covers the exact prompt, the scene sequence, the close-up art, availability removal, process removal, and explicitly supplied process wording.

The current component output was saved as editable SVG cards in `outputs/design-study/picture-led-ceramics-fixed-replay/` and rasterized with macOS Quick Look for visual inspection. Replays can be repeated with `node scripts/replay-carousel.cjs <storyboard.json> <output-directory> "<brief>"`; the script uses the saved plan and makes no model request. These are controlled component replays, not browser exports; Quick Look's square thumbnails do not match the portrait export dimensions exactly. The original PNG ZIP predates these changes and is retained as the initial live sample. No updated model generation was used to claim a new live result.

| Category | Score | Evidence and remaining gap |
| --- | ---: | --- |
| Connected story | 8/10 | Clay form → glaze detail → finished bowl reads as a clear sequence. The final line is a neutral invitation rather than a specific action tied to a named brand. |
| Subject and scene fidelity | 8/10 | The controlled replay now shows a bowl, surface detail and the same finished bowl. Browser export needs a fresh inspection, and this is only one live subject. |
| Composition | 7/10 | The artwork fills its field and the split middle card has a deliberate close crop. It remains procedural vector art, not the tactile product photography suggested by the source image prompt. |
| Typography | 8/10 | Large serif headlines and separate editable copy retain a clear hierarchy; this replay does not test every brand font or long description. |
| Copy trust | 8/10 | Unsupported “available now” and “before firing” copy is removed; the false warning on “completed” is gone. Other unsupported claims and prompts still need broader live coverage. |
| Export and browser rendering | Not scored | React SVG output was inspected through Quick Look, not the app's browser PNG export. |
| Scroll-stop impact | Not scored | Customer feedback in a real feed is still needed. |

The development app is available at `http://127.0.0.1:5173/carousel`. At the time of this replay, browser export and the latest text/story layouts were still open checks; the dated final verification below supersedes that status.

## Final five-card browser verification — 23 December 2026

I ran the local customer-facing Brand Studio with the built-in fictional bakery brief through three five-card modes: picture-led, text-led and connected story. The same bakery subject develops across each set. In the picture-led export, the artwork advances from a hero loaf to crust detail, shared slices, a cut loaf with knife and a plated overhead close. The text and story exports preserve the same five-part arc. The three previews are visibly different in typography, layout and artwork treatment: Tactile studio, Cut-paper collage and Graphic linework.

I downloaded and inspected each customer-facing ZIP. Each contains five full-size slide PNGs plus editable `storyboard.json`. The browser workspace and exported slides were visually reviewed; the runs reported no page exceptions or warning panel. These checks used the offline built-in example plan. They did not call the storyboard model; only the configured brand-image availability check appeared in the browser network log, so this verification spent no model tokens. This adds real browser export evidence for the current components, but it is not a fresh AI-generated result for an arbitrary customer prompt.

The browser review also showed that the horizontally scrollable slide row exposed only part of a five-card set at the captured desktop width. The workspace now tells customers to swipe or scroll through all slides and select a slide to edit. The card size remains readable, and the complete set remains available in the scrollable row.

| Category | Score | Evidence and remaining gap |
| --- | ---: | --- |
| Story connection | 8/10 | Opening, detail, shared moment and invitation read in sequence; a generic built-in sample cannot establish that every short prompt gets an equally strong arc. |
| Subject progression | 8/10 | Five visibly different bread treatments appear in picture-led output, including a close detail and an overhead ending; the art remains procedural vector illustration. |
| Composition | 8/10 | Large artwork, split and full-image layouts, and a restrained palette make a coherent set; it lacks photographic texture and audience-specific judgement. |
| Typography | 8/10 | Clear headline hierarchy and readable two-line hooks on the checked sample; longer customer copy and more fonts still need broader browser coverage. |
| Style distinction | 8/10 | All three options change type and illustration grammar as well as colour; customer taste has not yet confirmed which options feel meaningfully different. |
| Copy and export trust | 9/10 | This sample displayed no fact warning; all three ZIPs contained five PNGs and storyboard JSON. This does not prove all generated claims are safe. |
| Scroll-stop impact | Not scored | Requires customer feedback in a feed; preview quality cannot establish it. |

The latest picture-led browser capture and slides are in `outputs/design-study/browser-picture-final-v2/`; the text-led and connected-story captures are in `outputs/design-study/browser-text-final/` and `outputs/design-study/browser-story-final/`. The core gates passed after the final edits: `npm run build`, `npm run check:carousel`, `npm run lint`, and `git diff --check`. The build still reports its existing large-chunk and Remotion `use client` notices; the carousel checker reports the existing JSX-transform advisory.

The original unresolved browser-export check is now closed for these built-in examples. Still unproven: consistent quality from fresh AI generations across unrelated customer subjects, realistic image generation while the configured image quota is unavailable, and whether customers find the designs compelling enough to stop scrolling. No human approval or rejection has been recorded yet.

## Repeated-image screenshot and prompt refinement — 23 December 2026

The customer screenshot showed the opening, middle and ending of a nutrition carousel reusing the same food illustration in each of three directions. The shared wording across the three directions is intentional, but the repeated artwork was not. Two causes were fixed: one uploaded product image could be assigned to every card, and the dish illustrator reused its opening or middle stage at later scene positions.

Product and generated images are now assigned once per carousel. If a customer uploads one hero image, the remaining cards use their topic-specific illustration instead of copying that image. Nutrition and balanced-eating briefs now resolve to the dish subject. The food illustrator has five distinct moments for product, symbolic and environmental directions, and a three-card set selects opening, middle and ending stages with different silhouettes and compositions.

The refined prompt engine now receives the selected card count and mode. It keeps supplied facts and requested scenes in order, asks for a specific visual beat on every card, varies the subject/action/crop/setting, and gives story, text, picture and information modes different guidance. It fills optional creative gaps without requiring the customer to provide a complete storyboard. A draft ID and current prompt are saved before the first storyboard exists; prompt history is stored locally and with the draft. **Restore previous prompt** returns to earlier wording before regeneration.

The old wording that had already been overwritten by the earlier Refine Prompt action could not be recovered. This change preserves prompts from future refinements onward. I did not make a fresh model request for this check, so it used no AI-generation tokens. The screenshot-based controlled render at `outputs/design-study/live-ai-carousel/screenshot-food-preview.png` was inspected after the illustration fix: all nine opening/middle/ending scenes differ across the three directions and stay on the nutrition subject. It is a controlled fixture, not evidence from a new AI response.

| Category | Score | Evidence and remaining gap |
| --- | ---: | --- |
| Subject match | 9/10 | All three directions depict food, nutrition or meal-related imagery. Other unlisted business types still need their own subject-specific illustration coverage. |
| Scene variety | 8/10 | Opening, middle and ending are distinct in all three directions; the environmental direction uses small inset settings, so scale and visual weight could improve. |
| Prompt recovery | 9/10 | Current wording and prior wording are stored under the draft ID before generation and can be restored without another model call; the browser reload cycle still needs a customer-side check. |
| Composition and typography | 7/10 | Copy hierarchy remains clear in the controlled preview, but the art is modest in scale compared with the empty paper area. |
| Scroll-stop impact | Not scored | Only customer feedback in a real feed can establish whether the carousel earns attention. |

`npm run check:carousel`, `npm run lint`, `npm run build`, and `git diff --check` pass. The checker includes one-image de-duplication, nutrition subject inference, mode-specific refinement guidance, prompt-history behaviour, and distinct food scenes for each visual direction. The build still prints the existing large-chunk and Remotion `use client` notices.
