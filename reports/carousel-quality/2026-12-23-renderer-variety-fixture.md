# Carousel renderer variety fixture

## Scope

This fixture checks whether one five-card picture-led storyboard can render as three visibly different concepts while keeping the same customer copy. It uses a fixed nutrition example and the production `PictureCard` renderer; it does not call an AI provider.

The contact sheet shows cards 1, 3, and 5 for product-led, symbolic, and environmental directions. The scene descriptions and copy are fixture data, not a live customer generation.

## Observed result

- Product-led uses a light, grounded surface family and editorial serif type.
- Symbolic uses an accent-led surface family, cut-paper composition, and heavy display type.
- Environmental uses an ink-tinted surface family, a setting-led composition, and sans-serif type.
- The opening, middle, and ending samples use different layouts in all three directions.
- The six picture styles now have distinct typography and visible style treatments; repeated surface and layout combinations are covered by `check:carousel`.
- If the model repeats one visual approach label three times, parsing now assigns the unused symbolic and environmental treatments so the concepts cannot collapse into one renderer path.
- Symbol-led food stories now move through distinct organic forms, a balance beam, a segmented plate, rising steps, and a closing rhythm instead of reusing one spoke-wheel symbol.
- Surface families use stronger light, accent, and ink-tinted contrasts. The automated check verifies three distinct preview backgrounds and at least 4.5:1 text contrast.

## Verification

- `npm run check:carousel` passed, including rendered direction checks for three distinct styles, layouts, and opening backgrounds.
- The current `npm run check:carousel` passes after the follow-up changes, including distinct surfaces, layout sequences, normalized approaches, and text contrast.
- The existing local servers at ports 5173 and 5177 both returned HTTP 200 for `/carousel`; the page is open at `http://localhost:5173/carousel`.
- No live model request was sent during this follow-up, avoiding another request while the latest recorded request in `runs/2026-12-23T12-31-14-374Z/bicycle-story-report.json` remains an HTTP 502 with no usage receipt. Provider-side processing and usage are unknown.

## Limits and next check

This fixture proves renderer variety, not that generated copy or visuals are customer-ready. It has no customer approval score. The next quality check is one customer-side generation with a short prompt, followed by review of all three concepts and their connected slide sequence.

See `fixtures/visual-variety-fixture.png` for the rendered comparison and the SVG beside it for an editable copy.
