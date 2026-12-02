# Motion Design Intelligence — technical report

Update: the customer-facing generation flow has since been upgraded. See [customer generation upgrade](customer-generation-upgrade.md) for the current versioned renderer, new scenes, controls and validation. The findings below describe the reference-reconstruction stage.

Six reference studies and one original 15-second commercial were implemented and rendered. They are editable reconstructions with documented substitutions, not recovered source projects or client-approved masters. Three correction passes followed the initial previews. The strongest remaining gap is exact choreography and material/type fidelity, particularly in mixed-media and dimensional scenes. Original narration and music are not reproduced.

## Deliverables

- Six timestamped reference analyses and six evidence-linked JSON blueprints.
- Six independent registered Remotion compositions, plus `LumaCommercial`.
- Full-resolution H.264/AAC renders at 30fps. Five references are 720×1280; IMG_6579 retains 718×1280. Native frame counts: 912, 510, 648, 921, 402 and 263. Luma has exactly 450 video frames (15 seconds); AAC container padding can add milliseconds to the reported container duration.
- Side-by-side videos, timestamped frame pairs, paginated contact sheets and 15fps transition bursts.
- Per-reference quality reports across all nine requested categories, static diagnostics and full-rate flow comparisons.
- A reusable toolkit, approval-aware memory index, empty append-only human feedback log, and future pgvector schema.
- Instructions for adding references, resuming analysis/renders, and retrieving approved examples.

See [deliverable index](motion-deliverables.md), [workflow documentation](../motion-intelligence/README.md), and [quality scorecard](../motion-intelligence/evaluations/scorecard.md).

## Existing system preserved

The shared composition registry still serves the CLI and existing gallery. Existing films and authoring modes remain present. New films use lazy registry entries. Existing server-side keys and provider selection were not changed or exposed. Existing application runtime dependencies were not replaced. Targeted lint, TypeScript and production build passed; the production build emits large-chunk and Remotion directive warnings.

The inspection found that planned generation is limited by fixed scene/motion/layout enums, still-based visual review, and no prior persistent approved-example retrieval. This work adds reference memory to the existing concept, plan, code and refinement prompts and exposes the 2D toolkit to the browser sandbox. It does not pretend to turn the current planned-mode schema into an arbitrary multilayer 3D authoring engine. The richer compositions remain authored code.

## Evidence pipeline

`analyze.py` probes video/audio metadata, hashes inputs, measures every decoded frame at 180×320 using Farneback optical flow, saves a minimum five frames per second at 540px width, and retains native frames above explicit motion/difference thresholds. It runs PySceneDetect ContentDetector, stores unlabelled edge-region tracks, measures audio energy/transient candidates and generates timestamped half-second sheets without truncating the tail.

Offline Apple Vision OCR succeeded after moving recognition outside the sandbox. The two rapid typography films were OCR-sampled at five fps; other clips at one fps. OCR revealed missing words and incorrect cadence estimates, which were corrected. OCR confidence does not establish exact source typography or semantic object identity.

PySceneDetect cuts remain candidates: large zooms, wipes and type polarity changes can trigger content changes inside a scene. Region tracks are nearest-centre edge regions and can split, merge or exchange identity. They are not a claim of robust semantic object tracking. The final scene timelines are manually directed from evidence, not blindly adopted from a detector.

## Multimodal model use and blockers

The existing configured Gemini model was verified through successful model discovery. A complete compressed video with audio, explicit 5fps model sampling and local timestamp sheets produced a successful detailed analysis of IMG_6577. The remaining five inputs repeatedly returned HTTP 503. An advertised Gemini 2.5 Flash fallback returned 404; one attempt also had a transport failure. Codes and the successful response are preserved. One retry authorization review timed out; a later retry was allowed but still returned service errors.

No successful multimodal **quality-scoring** request is claimed. The quality reports are explicit agent judgments from actual rendered frame/transition inspection, supported by computer-vision diagnostics. Failed provider calls do not become fabricated transcripts or scores. Local processing completed independently.

## Reconstruction choices

| Reference | Programmable technique | Main limitation |
|---|---|---|
| IMG_6577 | Macro SVG clock, silhouettes/viewfinder, review cards, progress ring, leader-line hexagons, accumulated pills and drawn ellipse | Some camera directions and internal timing still differ |
| IMG_6578 | Elastic UI states, exchange/chart paths, procedural tessellated fold, chat/reactions and Three.js document | Source photo texture continuity and detailed confirmation morph are not recovered |
| IMG_6579 | Procedural lit Three.js book, target, repeated clocks and stylised brain; SVG people and original social UI | Model detail, exact trajectories, material finish and original screenshot differ |
| IMG_6580 | Diagram/typography scenes, metallic SVG signs/conveyor, radial network, original transparent generated cutouts | Other photo portraits are replaced by vector substitutes; exact font/transition art direction differs |
| IMG_6581 | Kinetic word hierarchy, polarity cuts, typewriter finish and deterministic grain | Nonlinear source word deformation is simplified |
| IMG_6582 | Cursor, stacked hierarchy, fluid yellow boundary, attention grid and dense word cuts | Exact font metrics, lit boundary and sub-frame beat timing differ |

Original reference footage never appears in the reconstructed films. The comparison videos intentionally include it on the left. Creator logos and handles are replaced with a study endcard; this differs from the source and does not imply original authorship. The source music/voiceover was analysed but not distributed. Original synthesized sound beds and accents are used instead, so reference audio-synchronization scores are low.

Two original raster cutouts were generated using the built-in image_gen tool via the imagegen skill: [thoughtful hoodie](../public/motion-intelligence/assets/thoughtful-hoodie.png) and [sculptural brain/hands](../public/motion-intelligence/assets/sculptural-brain.png). Alpha channels were verified. Exact prompts, tool provenance and final asset paths are recorded in [asset provenance](../motion-intelligence/knowledge-base/asset-provenance.json). They replace specific static photographic layers while animation remains editable. The original Luma commercial uses no uploaded or generated photographic assets.

## Correction and review

Cycle 0 established real rendered baselines. The first correction resized/repositioned the blue 3D objects, rebuilt the green clock hand, increased typographic hierarchy, improved repeated clock framing and corrected OCR-derived word ordering. The second introduced original cutouts and corrected mixed-media placement. The third shortened rapid word reveals and extended the folding-strip hold after dense bursts revealed premature disappearance.

Earlier previews are retained in `outputs/iterations/cycle-0`, `cycle-1` and `cycle-2`. Final comparisons include every scene landmark plus regular half-second samples. Transition bursts show sixteen closely spaced source/reconstruction pairs. Static metrics include blurred MAE, edge density, luminance and foreground IoU. Full-rate flow signatures quantify cadence differences across the complete films. These do not measure design excellence, and some metrics improve while others worsen after an aesthetically useful substitution.

Repeated PNG renders of the same 3D and photographic-cutout frames were byte-identical on this host. This supports deterministic frame evaluation for those tested scenes; it is not a guarantee of identical GPU pixels across all operating systems. FFprobe verifies dimensions, frame rate, video frame counts and audio streams. Human approval remains pending.

## Generalization

Luma is a fictional solar desk-light brand with an original circular L emblem and yellow/ink/paper palette. The 15-second commercial combines semantic kinetic type, editorial contrast, a growing solar motif, a procedural shaded lamp, drawn emphasis and a readable final invitation. It uses the reference vocabulary in a new product story rather than embedding reference frames or recycling source branding. Its original synthesized 120BPM sound bed has designed accents at scene changes.

This demonstrates one directed original outcome. It does not establish that unconstrained future one-shot generation will reliably match professional standards. The generator still needs a richer scene graph, temporal critique and accumulated human-approved examples.

## Memory and future improvements

The local index contains six references plus the original commercial. No human decisions are fabricated. Retrieval is approved-only, uses local lexical relevance initially, and exports approved cards into browser prompts. The pgvector SQL is preparatory, with a placeholder embedding dimension, RLS enabled and no permissive policies. No Supabase database, embedding service or remote store was created.

Recommended next work, in order:

1. Review and approve/reject individual examples. Curate successful intervals separately from failed intervals; avoid promoting an entire uneven film as one perfect template.
2. Replace the planned-mode enums with a validated scene graph for nested transforms, masks, materials, paths and camera tracks, preserving existing plans through a versioned adapter.
3. Build semantic object/text tracking and fit curves from dense measurements. Use PTS-aware video decoding for variable-frame-rate references and normalize orientation metadata.
4. Recover authorized font metrics and consistent cutout/model assets. Refine measured trajectory and easing per transition instead of relying on shared camera displacement.
5. Add licensed narration/music, word alignment and beat analysis. Evaluate synchronization against actual audio, not inferred cut grids.
6. Add model-based temporal review when the provider is reliable, keeping raw evidence, request status and uncertainty. Benchmark its scores against human judgments.
7. Select an embedding model/dimension, add tenant ownership/RLS, then migrate approved snippets and technique records to Supabase/pgvector. Retain local operation as an offline fallback.

The current result is a working, resumable reference-driven foundation with reviewable rendered studies. The reports deliberately stop short of declaring every reconstruction professionally finished.
