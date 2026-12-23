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

## Verification

- `npm run check:carousel` passed, including rendered direction checks for three distinct styles, layouts, and opening backgrounds.
- `npm run lint` passed.
- `npm run build` passed.
- The local carousel page returned HTTP 200. Its configured FreeModel status endpoint reports the provider and model as available; this is a configuration check, not proof of generation availability.
- No model generation was sent during this iteration. The latest recorded live request is documented in `runs/2026-12-23T11-45-08-431Z/florist-picture-report.json`; it returned HTTP 502 without a usage receipt, so provider-side processing or usage is unknown.

## Limits and next check

This fixture proves renderer variety, not that generated copy or visuals are customer-ready. It has no customer approval score. The next quality check is one customer-side generation with a short prompt, followed by review of all three concepts and their connected slide sequence.

See `fixtures/visual-variety-fixture.png` for the rendered comparison and the SVG beside it for an editable copy.
