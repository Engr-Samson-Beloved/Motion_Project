import {
  spreadSceneLayouts,
  TRANSITIONS,
  TEXT_TREATMENTS,
  type MotionPlan,
  type SceneLayout,
  type SceneMotion,
} from "./plan";
const layouts: SceneLayout[] = ["hero", "side", "poster", "detail"];
const motions: SceneMotion[] = [
  "rise",
  "wipe",
  "scale",
  "drift",
  "stagger",
  "slam",
];
/** Review may change presentation, never the client's words, assets, scene kinds or duration. */
export const applyVisualReview = (
  plan: MotionPlan,
  raw: string,
): MotionPlan => {
  let value: unknown;
  try {
    value = JSON.parse(
      raw
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, ""),
    );
  } catch {
    throw Error("The visual review could not be read.");
  }
  if (
    !value ||
    typeof value !== "object" ||
    !Array.isArray((value as { scenes?: unknown }).scenes)
  )
    throw Error("The visual review is incomplete.");
  const revisions = (value as { scenes: unknown[] }).scenes;
  if (revisions.length !== plan.scenes.length)
    throw Error("The visual review changed the number of scenes.");
  const scenes = plan.scenes.map((scene, index) => {
    const item = revisions[index] as Record<string, unknown> | null;
    if (
      !item ||
      item.id !== scene.id ||
      !layouts.includes(item.layout as SceneLayout) ||
      !motions.includes(item.motion as SceneMotion)
    )
      throw Error("The visual review contains an unsupported scene change.");
    const result = {
      ...scene,
      layout: item.layout as SceneLayout,
      motion: item.motion as SceneMotion,
    };
    if (plan.version === 2) {
      if (item.transition !== undefined) {
        if (
          !TRANSITIONS.includes(item.transition as (typeof TRANSITIONS)[number])
        )
          throw Error("Unknown reviewed transition.");
        result.transition = item.transition as (typeof TRANSITIONS)[number];
      }
      if (item.textTreatment !== undefined) {
        if (
          !TEXT_TREATMENTS.includes(
            item.textTreatment as (typeof TEXT_TREATMENTS)[number],
          )
        )
          throw Error("Unknown reviewed type treatment.");
        result.textTreatment =
          item.textTreatment as (typeof TEXT_TREATMENTS)[number];
      }
      if (item.tone !== undefined) {
        if (!["base", "accent", "ink"].includes(item.tone as string))
          throw Error("Unknown reviewed colour treatment.");
        result.tone = item.tone as typeof scene.tone;
      }
      if (item.camera !== undefined) {
        if (!["locked", "push", "orbit"].includes(item.camera as string))
          throw Error("Unknown reviewed camera.");
        result.camera = item.camera as typeof scene.camera;
      }
      if (item.intensity !== undefined) {
        if (
          typeof item.intensity !== "number" ||
          !Number.isFinite(item.intensity) ||
          item.intensity < 0.35 ||
          item.intensity > 1.4
        )
          throw Error("Invalid reviewed motion intensity.");
        result.intensity = item.intensity;
      }
    }
    return result;
  });
  return spreadSceneLayouts({ ...plan, scenes });
};
/** Include scene holds, opening action and ending; never omit the closing half as slice(0,4) did. */
export const reviewFrameSamples = (
  plan: MotionPlan,
  duration: number,
): number[] => {
  const total = plan.scenes.reduce((sum, s) => sum + s.beats, 0);
  let beats = 0;
  const holds = plan.scenes.map((s) => {
    const frame = Math.round(((beats + s.beats * 0.52) / total) * duration);
    beats += s.beats;
    return Math.max(0, Math.min(duration - 1, frame));
  });
  if (holds.length <= 4) {
    const transition =
      Math.round((plan.scenes[0].beats / total) * duration) + 4;
    return [
      ...new Set([
        Math.min(10, duration - 1),
        ...holds,
        Math.min(duration - 1, transition),
      ]),
    ]
      .sort((a, b) => a - b)
      .slice(0, 6);
  }
  const indexes = [
    0,
    Math.round((holds.length - 1) * 0.25),
    Math.round((holds.length - 1) * 0.5),
    Math.round((holds.length - 1) * 0.75),
    holds.length - 1,
  ];
  return [
    ...new Set([Math.min(10, duration - 1), ...indexes.map((i) => holds[i])]),
  ].sort((a, b) => a - b);
};
export const visualReviewPrompt = (plan: MotionPlan, frames: number[] = []) =>
  `Review actual rendered frames at ${frames.map((f) => (f / 30).toFixed(2) + "s").join(", ")}. Return only JSON {"scenes":[{"id":"exact id","layout":"hero|side|poster|detail","motion":"rise|wipe|scale|drift|stagger|slam"${plan.version === 2 ? ',"transition":"cut|wipe|push|iris","textTreatment":"words|mask|editorial|scale","tone":"base|accent|ink","camera":"locked|push|orbit","intensity":0.8' : ""}}]}. One entry per existing scene in order. Inspect legibility, text/subject overlap, palette contrast, weak hierarchy, repetition, focal scale and ending readability. Preserve all words, supplied facts, assets, kinds, labels and scene duration. Change presentation only when the pixels justify it. Keep calm work restrained and UI cameras locked. Still frames cannot prove animation smoothness; do not claim to have watched the full video. Current plan: ${JSON.stringify(plan)}`;
