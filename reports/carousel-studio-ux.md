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
- Composition and typography: **8/10** — strong serif headlines, clear hierarchy and varied hero, split and poster layouts; some longer headlines use four lines in the split layout.
- Visual distinction: **8/10** — live tea and bakery examples produced product-led, non-product symbolic, and setting-led sequences with visibly different artwork in both picture and text/story modes.
- Brand handling: **9/10** — no brand name is invented, and explicit warm paper, deep green and copper tokens carry through the slides.
- Export and technical quality: **9/10** — three full-size PNGs and the editable storyboard export together, with no browser errors.
- Scroll-stop impact: **7/10 heuristic** — the opening has a clear product subject and the story has distinct visual rhythms, but only customer feedback can establish whether it stops a real feed scroll.

### Next goals

1. Expand the procedural scene library beyond the tested tea, bakery, desk, window, infuser and hands motifs so more kinds of brands get scene-specific art instead of a generic fallback.
2. Keep a short headline rhythm on narrow layouts; the current renderer fits the copy, but four-line headlines can be tightened for faster scanning.
3. Collect customer approval and rejection on the opening card and selected art direction. Use that feedback to rank future examples and prompt patterns.
4. Use authorized product photography or an available image-generation provider when customers need photo-real product scenes. Procedural illustrations remain deterministic and editable, but they are not photographs.

Short-prompt generation and three art directions are verified for the tested tea and bakery stories. That does not establish consistent quality across brands or modes. The broader claim that results stop real customers from scrolling remains unproven until users evaluate them in their feeds.

## Software-brand generalization and copy trust

On 22 December 2026, a short software-brand brief was run in the local app: “A quiet budgeting app helps new freelancers stay on top of their invoices. Tell a three-card story that ends with a gentle invitation to try it.” The app returned the connected beats “Track invoices without the noise”, “Clear status at a glance” and “Bring calm to your invoice tracking”, plus Product-led, Symbol-led and Setting-led visual directions. The browser reported no page errors. The live preview is `outputs/design-study/llm-software-story-after-guard.png`.

The live output exposed a copy-trust gap: it added an unprovided invoice-status view (“sent, pending, and completed”) and claimed the app was “designed to” organize incoming work. An earlier response to the same brief added a free trial, predictable cash flow and stress-reduction language. The initial guard did not catch the more specific dashboard copy. The prompt now explicitly prohibits invented offers and emotional, productivity or financial outcomes. The local claim checker also flags unsupported offer, benefit, capability and status-list wording; regression coverage uses the exact phrases from both live outputs.

The product-led story art carries a three-beat phone screen sequence: invoice rows, a due-date rhythm, then a completion mark. A rendered comparison is at `outputs/design-study/device-story-progression.png`. Picture-led software uses the separate tablet renderer; it now progresses through the same three beats, with a controlled render at `outputs/design-study/software-picture-progression.png`. The headline-spacing adjustment was inspected in the controlled full-size picture render; the latest live model screenshot predates it. This is a targeted generalization check, not evidence that every software brief will be accurate. The expanded warning rules and the open customer-facing warning panel have regression coverage, but the final rules have not yet been exercised in a fresh live model run.

### Current software-story scorecard

- Narrative continuity: **7/10** — the hook, status and invitation connect, but the last card restates invoice tracking instead of advancing the story.
- Visual direction distinction: **7/10** — product, symbolic and environmental treatments are recognizable; symbolic metaphors remain more generic than the product-led treatment.
- Composition: **7/10** — product sits beside clear editorial copy and the shared progress line links the cards; long headlines take several lines.
- Typography: **6/10** — hierarchy and contrast are clear; word spacing is improved in the controlled render, while a fresh live screenshot is still needed to review the model's real headlines after that change.
- Copy trust: **4/10** — the live model added unsupported product capabilities and outcomes. The new guard should surface these for review, but those exact alerts still need a post-change live confirmation.
- Technical rendering: **9/10** — all cards rendered and downloaded with no browser errors; the renderer is deterministic.

### Remaining validation gaps

1. Run a fresh live picture-led software prompt to confirm generated scene descriptions route through the new tablet sequence.
2. Re-run the software and skincare prompts when another model call is worthwhile, then confirm the expanded live warnings against any unsupported copy.
3. Collect customer approval or rejection before making a scroll-stop claim.

## Live software interface generalization

After the tablet sequence was added, one short prompt was run in the local app: “A freelancer invoice app. Show a clear three-card flow from open invoice to next step.” The model selected Information-led mode. Its first live result invented a dashboard, email delivery, and a send button. The visible fact panel caught the dashboard reference; the guard was then extended to cover the other unsupported feature phrases.

I reran the same prompt after that change. It returned three directions (Product-led, Symbol-led and Setting-led), with the information-led preview “Open your invoice” → “Track current status” → “Manage the next step”. The customer-facing panel caught “dashboard”, “pending”, “sent” and “completed”, and the browser reported no page errors. That run exposed two additional capability/status claims the guard missed: “real-time” and “processing”. The local guard and regression checks now cover both exact phrases, and the reusable copy-trust rule is recorded in `motion-intelligence/knowledge-base/carousel-design-rules.json`. The live screenshot is `outputs/design-study/llm-software-claim-guard-live-confirmation.png`; the latest two rules have not yet been exercised in another model response. This is evidence for the information-led software flow, not the still-open picture-led live check.

## Skincare picture-led generalization check

On 22 December 2026, the local app was run with: “A new skincare serum helps people build an evening ritual. Show a calm, tactile bottle across three connected slides.” It produced “A moment of calm”, “Texture and touch” and “Restorative stillness”, plus Product-led **Tactile Product Focus**, Symbol-led **Evening Stillness Metaphor** and Setting-led **Atmospheric Interior Ritual** directions. The browser reported no page errors. The live screenshot is `outputs/design-study/llm-skincare-picture-final.png`.

The generated directions were distinct, but the first selected product-led export repeated the same bottle pose across its opening and ending cards. The bottle renderer now gives serum scenes a hero halo, a tilted drop with a pipette in the middle, and a bottle on a crescent-lit plinth at the end. The updated full-size controlled render is `outputs/design-study/skincare-scene-progression.png`; it verifies the art grammar without another model request. The live generation also introduced “cooling” and “restorative” cosmetic claims not supplied by the brief. The factual checker now flags those terms for skincare briefs, and regression coverage verifies the open warning panel. The live model has not been called again since those final changes.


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
