# Reference-derived motion vocabulary

These are observed techniques and implementation notes, not human-approved examples. Approval lives in `feedback.jsonl`; no approval has been invented.

| Technique | Reference evidence | Reusable implementation | Controls |
|---|---|---|---|
| Semantic type hierarchy | 6581 0–3.1s; 6582 0–1.3s | KineticType plus nested At geometry | text, size, weight, tracking, local frame, stagger, reveal mode |
| Short blurred camera displacement | 6577 clock/audience/review changes | CameraMove | local frame, duration, distance, direction |
| Drawn emphasis | 6577 23–25s marker; 6580 hype curve | DrawPath | SVG path, progress, width, colour |
| Accumulating pills | 6577 14–21s | Pill | text, dimensions, fill, delay, frame |
| Radial connection diagram | 6580 15–16s | OrbitNetwork | radius, centre, count, colour, frame |
| Original replacement portraits | 6580 social/cutout scenes | Portrait | centre, radius, deterministic variant |
| Dimensional metaphor | 6579 book/target/clock/brain | Objects3D | object kind, frame; editable procedural meshes |
| Polarity cuts | 6581 and 6582 | scene timeline + FrameStage | ground, foreground, per-word cut time |
| Material cues without photography | 6578 document; 6580 metallic signs | procedural standard materials / SVG gradients | material colours and explicit geometry |

## Principles

1. Design the held composition before the transition. Empty space is part of the composition.
2. Typography has semantic hierarchy: a connective word and the operative verb need different scales.
3. A reference's movement can involve the whole frame, an object, a mask and a texture independently. One preset cannot encode all four.
4. Preserve continuity when one object explains the next. A gallery folding into confirmation needs deformation, not merely a cut.
5. Use spring overshoot for elastic UI, controlled curves for camera moves, and linear progress for counters or timed strokes.
6. Measure durations from source frames; do not infer musical beats from scene cuts alone.
7. Mark asset substitutions and estimate uncertainty. Similarity to a photo-based reference will remain limited by vector substitutes.
8. Evaluate an active interval and its settled hold. A still can hide clipped transitions or a one-frame flash.

## Failed approaches recorded in this run

- A giant centred 3D book/target obscured the copy; the reference uses smaller off-axis objects. Reduced scale and moved below/right of type.
- A single centred clock lost the reference's repeated edge framing. Replaced with multiple edge clocks.
- Initial word timings guessed from one-second sheets missed `story`, `motion` and rapid word ordering. Offline 5fps OCR supplied denser evidence; timelines revised.
- A short green clock hand did not preserve macro scale. Rebuilt hand and dial geometry from a detailed timestamped frame.
- Initial typography was too small and weakly hierarchical. Increased operative word scale and separated the helper word.
- Sparse default model sampling is insufficient. Local 5fps extraction and full-frame optical flow remain mandatory.
- Gemini returned 503 repeatedly for five inputs despite successful model discovery and first-video analysis. Fallback 2.5 Flash advertised by the inventory returned 404. Neither outcome is evidence about visual quality.

## Approval workflow

`node scripts/motion/memory.mjs feedback IMG_6577 approved Reviewer "reason"`

Only a human decision should be entered. Then run `npm run motion:memory`. Approved examples are indexed for local retrieval and exported into the browser's concept, planning and code prompts. Pending/rejected examples never enter that prompt set. The generation UI retains its existing planning/code modes; arbitrary 3D authored source remains a CLI workflow.
