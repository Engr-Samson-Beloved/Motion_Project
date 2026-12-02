import type { BrandProfile } from "./brand";
import {
  spreadSceneLayouts,
  type MotionPlan,
  type ProductSubject,
  type TextTreatment,
} from "./plan";
/** Version only new films; saved legacy plans are rendered exactly as before. */
export const directMotionPlan = (
  plan: MotionPlan,
  brief: string,
  brand: BrandProfile,
): MotionPlan => {
  const text = `${brief} ${brand.description || ""}`.toLowerCase();
  const supplied =
    `${brief} ${brand.name} ${brand.description || ""} ${brand.audience || ""} ${brand.callToAction || ""}`.toLowerCase();
  const allowedWords = new Set(supplied.match(/[a-z0-9]+/g) || []);
  const allowedNumbers = new Set(
    supplied.match(/\d+(?:[.,]\d+)?(?:%|x|\+)?/g) || [],
  );
  for (const scene of plan.scenes) {
    const figures =
      `${scene.headline} ${scene.detail}`
        .toLowerCase()
        .match(/\d+(?:[.,]\d+)?(?:%|x|\+)?/g) || [];
    if (figures.some((value) => !allowedNumbers.has(value)))
      throw new Error(
        `Scene ${scene.id} introduced a number that was not supplied. Remove unsupported numbers and keep the customer's facts.`,
      );
  }
  const inferred: ProductSubject = /coffee|espresso|roast|café|cafe/.test(text)
    ? "coffee"
    : /lamp|lighting|solar light/.test(text)
      ? "lamp"
      : /meal|food|restaurant|bakery|catering/.test(text)
        ? "dish"
        : /skin|beauty|serum|cosmetic|perfume/.test(text)
          ? "bottle"
          : /software|app\b|saas|platform|dashboard/.test(text)
            ? "device"
            : /delivery|parcel|logistics|shop|store/.test(text)
              ? "parcel"
              : /wellness|organic|health|garden/.test(text)
                ? "leaf"
                : "abstract";
  const calm =
    plan.grammar === "editorial" ||
    /\b(calm|restrained|quiet|trustworthy)\b/.test(text);
  const suppliedLabels = (
    brief.match(
      /(?:explain|features?|steps?|labels?)\s*:\s*([^.!?\n]+)/i,
    )?.[1] || ""
  )
    .split(/[,;|]/)
    .map((label) => label.trim())
    .filter((label) => label && label.length <= 32)
    .slice(0, 4);
  const scenes = plan.scenes.map((scene, i) => {
    const last = i === plan.scenes.length - 1;
    const treatment: TextTreatment =
      scene.textTreatment ||
      (calm
        ? "editorial"
        : scene.motion === "slam"
          ? "scale"
          : i % 2
            ? "mask"
            : "words");
    return {
      ...scene,
      // Use verified labels or an explicit list from the brief; never guessed product capabilities.
      items: (() => {
        const grounded = scene.items?.filter((label) =>
          (label.toLowerCase().match(/[a-z0-9]+/g) || []).every((word) =>
            allowedWords.has(word),
          ),
        );
        return grounded?.length
          ? grounded
          : ["diagram", "pills"].includes(scene.kind) && suppliedLabels.length
            ? suppliedLabels
            : grounded;
      })(),
      // eslint-disable-next-line @remotion/non-pure-animation -- Serialized scene data; rendering uses frame interpolation.
      transition:
        scene.transition ||
        (i === 0
          ? "cut"
          : calm
            ? "wipe"
            : i % 3 === 1
              ? "iris"
              : i % 3 === 2
                ? "push"
                : "cut"),
      textTreatment: treatment,
      tone:
        scene.tone ||
        (calm ? "base" : last ? "ink" : i % 3 === 1 ? "accent" : "base"),
      camera:
        scene.camera ||
        (["image", "logo", "diagram", "metric", "pills"].includes(scene.kind)
          ? "locked"
          : calm
            ? "push"
            : "locked"),
      intensity: scene.intensity ?? (calm ? 0.5 : 0.85),
    } as MotionPlan["scenes"][number];
  });
  return spreadSceneLayouts({
    ...plan,
    version: 2,
    subject: plan.subject || inferred,
    scenes,
  });
};
/** Reallocate an existing duration budget; never extend the requested film. */
export const balanceReadingTime = (
  plan: MotionPlan,
  bpm: number,
): MotionPlan => {
  if (plan.version !== 2) return plan;
  const total = plan.scenes.reduce((n, s) => n + s.beats, 0),
    seconds = (total * 60) / bpm;
  const scenes = plan.scenes.map((s) => ({ ...s }));
  const needs = scenes.map((s, i) =>
    Math.min(
      32,
      Math.max(
        2,
        Math.ceil(
          ((0.45 +
            s.headline.split(/\s+/).length / 3.8 +
            (s.detail ? s.detail.split(/\s+/).length / 6 : 0) +
            (i === scenes.length - 1 && seconds >= 8 ? 0.65 : 0)) *
            bpm) /
            60,
        ),
      ),
    ),
  );
  // Give the closing identity time to be read when the film has enough room.
  if (seconds >= 8)
    needs[needs.length - 1] = Math.max(
      needs[needs.length - 1],
      Math.ceil((2 * bpm) / 60),
    );
  for (let i = 0; i < scenes.length; i++) {
    while (scenes[i].beats < needs[i]) {
      const donor = scenes
        .map((s, j) => ({ j, spare: s.beats - Math.max(2, needs[j]) }))
        .filter((x) => x.j !== i && x.spare > 0)
        .sort((a, b) => b.spare - a.spare)[0];
      if (!donor) break;
      scenes[donor.j].beats--;
      scenes[i].beats++;
    }
  }
  return { ...plan, scenes };
};
