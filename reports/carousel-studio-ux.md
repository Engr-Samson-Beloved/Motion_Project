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
5. Generate one editable storyboard, then show three distinctly art-directed previews across the opening, middle and ending cards.
6. Let a customer choose a look and download immediately. Keep uploads, output sizes and brand controls available under optional settings.
7. Keep text editable, preserve per-card refinement, save drafts locally and retain resumable AI checkpoints.

## Updated customer flow

1. Choose **Carousels & brand pictures**, enter a product or topic, and optionally refine the prompt.
2. In Brand Studio, create a storyboard directly or ask for three grounded topic angles. Selecting a topic adds it to the prompt.
3. Choose one of three full-storyboard previews: tactile studio, cut-paper collage or graphic linework.
4. Download the full carousel or a single brand picture. Manual slide editing and image uploads remain available when needed.

The fictional bakery sample now gives carousel customers a different product and visual story from the coffee motion-video sample. It uses no extra model request.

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
- Brand Studio, topic suggestions, three style previews and direct downloads: `web/carousel/Studio.tsx`
- Automatic content-mode inference: `web/lib/carousel-design.ts`
- Distinct bakery sample: `web/lib/carousel.ts`
- Prompt-first layout and direction previews: `web/carousel/carousel.css`

TypeScript compilation passed after the flow update. The repository's ESLint configuration does not lint CSS files.
