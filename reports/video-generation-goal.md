# Video generation goal

## Objective

Build a reference-led commercial video workflow that turns a short customer brief into a polished, editable 15-second brand film. It should use newer language and video models for creative exploration and footage while keeping story structure, typography, timing, transitions, and finishing controllable in Remotion.

The carousel studio remains the active customer-validation goal. This is the next video objective, recorded here so the two tracks can be followed without treating the carousel work as finished.

## Target customer flow

1. The customer types a product, service, or campaign idea in plain language. Missing details are inferred conservatively; questions appear only when a missing fact blocks a safe or useful direction.
2. The AI proposes three visually distinct creative directions with different subjects, settings, shot grammar, colour treatment, and pacing. The directions must differ in scene design, not only in palette.
3. The selected direction becomes a timestamped shot plan with editable copy, optional voiceover, sound cues, generated footage requirements, and explicit brand-safe facts.
4. The customer can replace a generated shot, refine the brief without losing earlier work, and render a finished video with editable Remotion layers.

## Model strategy

- Use the configured FreeModel chat route for structured briefs and shot plans. Current local configuration uses `deepseek-v4.1-flash-1017` for normal planning and `claude-haiku-5.5` for copy refinement. The app's higher-effort choices map to Grok 4.7 and GPT-6.2 Astra unless server configuration overrides those defaults.
- Use the FreeModel video endpoint for generated footage only after the customer chooses a direction and sees the model and expected cost. Veo 3.1 supports an eight-second clip with sound and a starting-image reference; Veo 3.1 Lite makes an eight-second text-only clip; Grok Imagine Video makes a six-second text-only clip.
- Build the final 15 seconds from planned shots and native Remotion scenes. Generated clips can contribute product or atmosphere footage; they do not replace editable text, logos, transitions, final timing, or the complete composition.
- Keep generation requests resumable and idempotent where possible. Save concept, shot-plan, and completed-clip checkpoints separately so an interrupted step does not regenerate completed paid media.

## Acceptance criteria

- A short prompt yields three ideas that differ in scene content, framing, light, motion, and visual grammar.
- The selected idea yields an ordered shot plan whose copy, product details, and claims stay within supplied customer facts.
- The workflow creates a complete 15-second commercial in both portrait and landscape formats, with voiceover or sound handled when requested.
- Customers can revise copy, timing, and scene choices without restarting the whole project.
- Each completed clip has a model receipt, request ID, cost record, status, and recoverable local asset.
- A local render is inspected at representative timestamps and after every correction pass. Scores and comparisons use real rendered evidence; no success claim relies on a prompt or plan alone.
- The customer reviews the output before the goal is marked achieved.

## Cost and verification boundary

FreeModel documents the video models as per-video charges, separate from chat-token usage. Its current documentation lists Veo 3.1 at $0.26, Veo 3.1 Lite at $0.09, and Grok Imagine Video at $0.085 per finished clip. Check the live model endpoint and account balance before implementation because availability and rates can change. No paid video-generation request should be sent until the customer approves the model and estimated spend.

## Current status

The existing Remotion planner now handles cutoffs in both visual-direction and scene-plan generation. It asks for concise creative-direction JSON with field-length guidance, uses a 3,200-token output budget for the two directions, and uses a duration-based scene count with a 6,000-token budget for the plan. If a streaming response is cut off, it saves the partial JSON and makes one bounded continuation request with a compact continuation instruction. If that also stops early, the next customer action continues from the saved text instead of restarting. No additional provider call is made after a normal successful response.

A single local smoke request using `deepseek-v4.1-flash-1017` returned and validated the expected four-scene plan for a 15-second fictional brand brief. The request finished normally without fallback and used 6,214 reported tokens including reasoning. See `provider-smoke-2026-12-24.json`. Automated checks cover continuation merging for both concepts and plans. A real provider cutoff has not yet been forced in a live run. This does not verify a rendered MP4, model-generated footage, or customer approval.

The next video stage should inspect and connect the video-generation endpoint, model discovery, cost preview, job polling, resumable clip storage, and a small end-to-end commercial. No paid video-clip request was made. The existing carousel goal remains open pending customer validation.

## References

- [FreeModel video generation API](https://freemodel.in/docs/video-generation)
- [FreeModel model list and capabilities](https://freemodel.in/docs/models)
