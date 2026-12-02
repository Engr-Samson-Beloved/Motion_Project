# Motion system inspection

The project has an established React 19 / Remotion 4.0.545 registry shared by CLI and Vite gallery, with authored SkoolConnect films, a browser authoring sandbox, server AI proxy, concept/planning stages, asset review, and visual review. Existing functionality is retained; reference work is added as separate compositions and tooling.

## Generation constraints found

- `web/lib/plan.ts` constrains generation to nine scene kinds, six motions and four layouts. It cannot represent continuous object trajectories, nested masks, morph correspondence, lens settings, or materials.
- `web/lib/visual-review.ts` can only change layout and motion enums. It cannot repair typography geometry, curves, timing, lighting, assets or depth. Still-only review misses motion failures.
- `scripts/analyze-ref.js` samples 64px images, estimates a global palette and difference peaks. Its default FFmpeg path is Windows-specific. A cut-grid tempo fit is not an audio beat measurement.
- Brand/direction prompts enforce fixed timing and typography. Useful for consistency, but reference reconstruction needs scene-specific art direction rather than universal beat snapping.
- Browser module allow-list omits Three.js/R3F. Installed dependencies alone do not make those available to generated code.
- No persistent approved-reference retrieval precedes generation, and no immutable measured evidence / estimated parameter distinction exists.

## Available capabilities

FFmpeg and FFprobe are available via Homebrew. A dedicated `.venv-motion` installs free NumPy, Pillow, OpenCV and PySceneDetect without changing application dependencies. Tesseract is absent; readable text is reviewed through dense frame sheets and optional Gemini. Existing Gemini and FreeModel keys are configured; values are never written to reports. Gemini model discovery succeeded and confirms the configured `gemini-3.5-flash` is accessible. Model inventory is saved without credentials. No additional service subscription is introduced.

## Evidence and scope

Six source files were found (not five); user confirmed all six. Originals remain unchanged and are never used as reconstructed composition backgrounds. Full source audio is analysed separately; reconstruction sound uses original synthesis to avoid redistributing unverified music/voice rights. Third-party logos, photos and product screenshots are substituted with documented original procedural geometry.
