# Carousel quality benchmark

`npm run bench:carousel` runs one synthetic prompt through the configured local AI endpoint and saves its normalized plan, usage receipt, structural findings, and an SVG contact sheet under `reports/carousel-quality/runs/`.

Use `--case ceramics-text`, `--case tutoring-story`, or `--case florist-picture` to select another prompt. `--all` runs all four prompts sequentially. Set `--url` when Vite is running on a non-default port. The benchmark never retries a failed or timed-out request; a timeout may have been processed upstream, so its usage is recorded as unknown when no receipt arrives.

The benchmark checks schema parsing, card and scene counts, repeated scene descriptions, layout and background variety, text overflow, and factual warnings. These checks help find regressions; they do not prove that a design is customer-ready or stops the scroll. Inspect the saved contact sheet and copy before promoting any result to the curated examples.

`2026-12-23-renderer-variety-fixture.md` records a deterministic renderer-only comparison of three directions. It is a visual regression fixture, not a live AI generation or customer-approved sample.
