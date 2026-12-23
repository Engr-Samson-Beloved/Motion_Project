# Carousel quality benchmark

`npm run bench:carousel` runs one synthetic prompt through the configured local AI endpoint and saves its normalized plan, usage receipt, structural findings, and an SVG contact sheet under `reports/carousel-quality/runs/`.

Use `--case ceramics-text`, `--case tutoring-story`, `--case florist-picture`, or `--case bicycle-story` to select another prompt. `--all` runs all five prompts sequentially. Set `--url` when Vite is running on a non-default port. The benchmark never retries a failed or timed-out request; 5xx and connection failures are marked as provider processing unknown when no receipt arrives.

The benchmark checks schema parsing, card and scene counts, exact and near-duplicate scene descriptions, layout and background variety, text overflow, and factual warnings. Near-duplicate detection uses lexical overlap as a review signal; it cannot judge whether two illustrations look alike or whether the story is compelling. These checks help find regressions; they do not prove that a design is customer-ready or stops the scroll. Inspect the saved contact sheet and copy before promoting any result to the curated examples.

`2026-12-23-renderer-variety-fixture.md` records a deterministic renderer-only comparison of three directions. It is a visual regression fixture, not a live AI generation or customer-approved sample.
