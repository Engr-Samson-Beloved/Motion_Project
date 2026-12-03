# Text and storytelling carousel addon

The landing page offers Motion video or Text carousel. Carousel customers choose three or five cards and either Text-led or Storytelling. The existing video studio and MotionPlan schema remain intact.

## Customer workflow

1. Choose Text carousel on the landing page, enter a business brief and select card count/mode. “Refine into cards” produces an editable card outline; starting directly does not require refinement or a questionnaire.
2. Review the generated storyboard. Editorial, Bold type and Quiet minimal styles are applied locally. Square output is 1080 × 1080; portrait is 1080 × 1350.
3. Edit headlines, supporting descriptions, small labels and SVG icons. Reorder cards or undo edits. Expanding a three-card story inserts two empty cards for the customer to complete; reducing a five-card story preserves the opening, middle and ending. Undo restores previous content.
4. A targeted AI revision replaces only the selected card; the client preserves every other card, brand, style and title. Changing style, colours, format, order or wording manually uses no AI tokens.
5. Download one PNG or a ZIP containing numbered PNGs plus the editable plan and brand JSON. Incomplete/overflowing copy blocks image export until corrected.
6. Drafts save in IndexedDB and reopen from My Projects. The URL records the draft ID for refresh recovery. Storage failure is reported instead of claiming work is saved.

## Implementation

- [Carousel schema and generation instructions](../web/lib/carousel.ts): a separate CarouselPlan with headline, description, icon, narrative role, motif and shared format/style.
- [SVG card renderer](../web/carousel/Card.tsx): deterministic React/SVG, procedural line icons, text wrapping, responsive type sizing and foreground selection based on background luminance. The artwork contains no remote assets.
- [Carousel studio](../web/carousel/Studio.tsx): existing Included AI transport and credentials on the server, shared saved brand profiles, stage checkpoints and IndexedDB persistence.
- [Export](../web/carousel/export.ts): local SVG-to-canvas PNG encoding and a store-only ZIP writer with CRC32; no paid service or new dependency.
- [Remotion demonstration](../src/generated-compositions/CarouselStory.tsx): the same SVG renderer registered as CarouselStory; five static card poses at 90-frame intervals. Still example: `npx remotion still CarouselStory outputs/carousel-card.png --frame=180`.

Completed generation responses and one optional schema repair are checkpointed with exact prompt hashes using the existing seven-day local checkpoint store. Identical retries reuse those outputs. Changed briefs or selected-card revision instructions create new requests. A provider request interrupted before completion still cannot resume halfway through its generation. Checkpoints are device/browser specific and depend on browser storage availability.

## Validation

- `npm run check:carousel`: 24 combinations across count, mode, style and format; count preservation; empty/long copy checks; schema rejection and a ZIP test fixture.
- The ZIP fixture is independently readable with Python zipfile and passes CRC integrity checks.
- A real five-card storytelling generation through the customer UI succeeded. Its PNG and ZIP exports were inspected; the downloaded archive contains five 1080 × 1350 PNGs and storyboard JSON, with all archive entries passing CRC checks.
- Manual wording changes, card reordering, square/bold settings and page reload recovery were verified in the browser. The saved carousel appeared under My Projects alongside an existing video draft.
- A Remotion still of CarouselStory rendered successfully at 1080 × 1350 and was visually inspected, verifying the shared card renderer outside the editor.
- Three-card text mode, expansion with preserved copy, incomplete-card export blocking and undo were verified in the browser.
- Existing directed-video and AI fallback regression suites are retained.

Local evidence is under `outputs/carousel-tests/` and remains ignored by Git. The live example is explicitly a fictional Ember coffee brief, not customer approval or a claim of general model quality.

## Limits and next improvements

The first version is typography and procedural SVG icons, without photographic card layouts or logo uploads inside this editor. Saved brand colours are shared; style typography deliberately uses portable Arial/Georgia so preview and standalone PNG exports do not depend on remote fonts. Text wrapping uses conservative glyph estimates; visually review unusual scripts and very long words. Long copy is flagged rather than silently dropping it from exports. Brand names and small labels have visible space limits. Numeric and qualitative business claims still require customer review; prompt constraints cannot guarantee model factual accuracy. There is no server sync or cross-device recovery yet. Optional future work includes custom SVG icons, font embedding, uploaded logos, multilingual line breaking and converting the carousel into an animated film.
