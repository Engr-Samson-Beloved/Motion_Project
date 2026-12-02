# Motion design intelligence

This is a local evidence, authoring and review workflow for the existing Remotion project. Six independent reference studies and one original fifteen-second commercial are registered without removing existing compositions.

## Open the work

- `npm run pro` opens the existing Studio. Select `Reference6577` through `Reference6582`, or `LumaCommercial`.
- Full-resolution videos: `outputs/reconstructions/` and `outputs/generalization/`.
- Source vs reconstruction videos, timestamped pair frames and sheets: `outputs/comparisons/IMG_*/`.
- Initial and first-correction previews: `outputs/iterations/cycle-0/` and `cycle-1/`.
- Evidence/analyses: `analysis/IMG_*/`; structured specifications: `blueprints/`.
- Review reports, numerical metrics, native-rate motion signatures and render checkpoints: `evaluations/`.
- Persistent memory and future database migration: `knowledge-base/`.

The full original videos are never embedded in the reconstructed compositions. Side-by-side comparison videos intentionally include the original on the left. Avoid distributing those originals or comparisons without the source owner's permission.

## Local setup

FFmpeg and FFprobe must be on PATH. Use Python 3.12+ and the project's existing Node environment.

```sh
python3 -m venv .venv-motion
.venv-motion/bin/pip install -r scripts/motion/requirements.txt
```

The host-tested package versions are in `scripts/motion/requirements.lock.txt`; that lock reflects this macOS/Python host rather than a universal platform lock. No application runtime dependencies were added.

Optional offline macOS OCR:

```sh
swiftc -module-cache-path /private/tmp/motion-swift-cache scripts/motion/ocr.swift -o scripts/motion/ocr
node scripts/motion/ocr-all.mjs
```

Apple Vision may require a normal host process outside a restrictive sandbox. The Swift source is portable across supported macOS hosts, not Linux. On other platforms add Tesseract or another OCR engine, keeping timestamp and normalized box semantics. No credentials are needed for local analysis or OCR.

## Add and analyse another reference

1. Place an authorized `.mp4` file in `samples/`. This macOS workspace reports the physical directory as `Samples/`; its filesystem is case-insensitive. On a case-sensitive system use the actual source directory consistently.
2. Run `npm run motion:analyze`. Or analyse one file: `.venv-motion/bin/python scripts/motion/analyze.py samples/NAME.mp4`.
3. Inspect metadata, native motion curves, candidate cuts, audio onset candidates, all paginated half-second sheets, and extracted frames. At least five frames per second are saved; every native frame is measured. High motion saves native frames. Candidate cuts are not automatically accepted scene boundaries.
4. Increase extraction explicitly for a complex interval if the generic high-motion heuristic misses it. Example:

```sh
ffmpeg -ss 2.3 -t 1.2 -i samples/NAME.mp4 -vf fps=30 motion-intelligence/extracted-frames/NAME/burst-%04d.png
```

5. Add a manually reviewed timeline to `src/reference-compositions/timelines.ts`, using seconds and covering the entire duration without gaps. The current blueprint builder processes those reviewed timelines; it does **not** invent a reconstruction automatically for every newly dropped file.
6. Add scene geometry and per-object animation to a new composition, or extend the relevant reference scene implementation. Add its registry entry in `src/registry.ts`.
7. Extend `enrich.mjs` with measured design notes and editable reconstruction geometry. Run `npm run motion:blueprints`. Values labelled “reconstruction” are authoring parameters, not claims about the original source project.
8. Generate original sound with `.venv-motion/bin/python scripts/motion/sound.py`, or use audio with documented rights. This run does not copy the reference music or narration.
9. Render, compare, inspect and correct. Current batch scripts enumerate the six known references; extend their ID list for the new composition. Retain iteration outputs and do not promote a study to approved automatically.

## Optional Gemini video analysis

Existing `.env.local` keys remain server-side and are never printed or copied into blueprints. The optional script reads the existing `GEMINI_API_KEY` and `GEMINI_MODEL` using Vite's environment loader:

```sh
node scripts/motion/models.mjs
node scripts/motion/gemini.mjs IMG_6577
```

This sends a complete 15fps, 360px-wide video copy including audio, requests 5fps video sampling, and includes timestamped dense sheets. Local 5fps/native-rate evidence remains independent of the model. The first model analysis succeeded; the other five repeatedly returned 503. An advertised fallback returned 404. Error codes and successful model provenance are retained. Do not treat a configured key or a model inventory entry as proof that a particular inference request succeeded.

Gemini's official video-understanding API supports per-video sampling metadata; implementation references: [Google video understanding](https://ai.google.dev/gemini-api/docs/video-understanding) and [official SDK types](https://github.com/googleapis/js-genai/blob/main/src/types.ts). The video API's sparse sampling is complemented here by local analysis.

## Render and resume

```sh
npm run motion:render
node scripts/motion/render.mjs Reference6579
node scripts/motion/render.mjs --preview Reference6579
node scripts/motion/render.mjs --force Reference6579
npm run motion:compare
.venv-motion/bin/python scripts/motion/bursts.py
.venv-motion/bin/python scripts/motion/temporal.py
npm run motion:validate
node scripts/motion/progress.mjs
```

Full-resolution is the default. `--preview` renders half-size review outputs. Rendering writes per-composition checkpoints with source/asset fingerprints; completed matching outputs are skipped. Failed compositions can be rerun independently. Output paths are overwritten only for the selected composition; archive a review cycle before rerendering. On macOS, Chromium needs host process permissions that may be unavailable inside a sandbox. Render failure is written explicitly, never converted into a successful evaluation.

Analysis checkpoints use input SHA256. `--force` recomputes evidence; remove an old extracted-frame directory before forcing if the extraction settings change, to avoid retaining superseded samples. Input timestamps are derived from decoded frame indices at the source frame rate. This implementation targets the supplied constant-30fps clips. Variable-frame-rate and rotation-tagged inputs need PTS-based extraction and orientation normalization before reliable correspondence.

## Evaluate honestly

Static comparison reports include blurred colour error, edge density, luminance and foreground overlap. Temporal reports compare full-rate optical-flow signatures. These are diagnostics, not an aesthetic score or a substitute for object tracking and human review. Backgrounds dominate some metrics. Asset substitutions, different typefaces and creator-endcard substitutions can legitimately reduce similarity.

Review the reconstruction at playback speed, the held compositions, and the 15fps transition burst sheets. Explain category scores in the quality reports. Human approval remains separate from an agent's visual assessment. Source narration and music synchronization are deliberately not reproduced, and score accordingly.

## Persist and retrieve approved techniques

```sh
npm run motion:memory
node scripts/motion/memory.mjs retrieve "kinetic typography yellow"
node scripts/motion/memory.mjs feedback IMG_6582 approved Reviewer "Reason after review"
npm run motion:memory
```

The feedback command records a **human** decision; it is not part of automatic generation. The append-only feedback log is empty initially. The memory index includes pending references and the original commercial; local retrieval and exported browser prompt cards include only approved matches. Future concept, plan, code and refinement prompts retrieve relevant approved cards. An empty approved set produces no reference prompt, rather than silently promoting pending work.

`web/lib/compile.ts` exposes the observed reusable 2D toolkit as `@/reference-motion`. `Objects3D` stays in the authored CLI workflow; merely installing Three.js does not expose it to untrusted generated browser code. New customer films now use a version 2 Directed scenes renderer with category illustrations, diagrams, supplied-label phrases, metrics, type treatments and connected transitions. Saved legacy plans preserve their prior rendering. See reports/customer-generation-upgrade.md. Arbitrary choreography and full 3D authoring still use code mode/authored compositions.

`knowledge-base/schema.sql` prepares JSONB records, feedback and an embedding column for future Supabase/pgvector. Choose the embedding model/dimension, add tenant ownership and appropriate RLS policies, then migrate deliberately. No database or remote embedding service is configured or modified in this run.

## Repository contents

Raw samples, extracted frames, model responses, CV tracks, render outputs/checkpoints, generated progress and private feedback logs stay local and are ignored by Git. Reviewed analyses, compact source metadata, blueprints, quality reviews, reusable code and required playback assets are versioned. Re-run analysis against your local authorized sources before rebuilding blueprints; run `npm run motion:memory` to create the local memory index.
