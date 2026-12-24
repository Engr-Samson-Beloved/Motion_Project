import {MOTION_CRAFT} from "./motion-craft";
/** A small, inspectable contract between creative planning and frame rendering. */
import type {BrandProfile} from "./brand";

export type SceneKind = "type" | "orbit" | "signal" | "image" | "split" | "logo" | "stack" | "product" | "emblem" | "diagram" | "pills" | "metric";
export type BrandMotif = "food" | "beauty" | "commerce" | "software" | "wellness" | "service" | "general";
export type SceneMotion = "rise" | "wipe" | "scale" | "drift" | "stagger" | "slam";
export type FilmGrammar = "editorial" | "kinetic" | "illustrated" | "showcase";
export type SceneLayout = "hero" | "side" | "poster" | "detail";
export type ImageTreatment = "fill"|"contain"|"phone"|"float";
export const SCENE_KINDS: SceneKind[] = ["type","orbit","signal","image","split","logo","stack","product","emblem","diagram","pills","metric"];
export const SCENE_MOTIONS: SceneMotion[] = ["rise","wipe","scale","drift","stagger","slam"];
export const TRANSITIONS = ["cut","wipe","push","iris"] as const;
export const TEXT_TREATMENTS = ["words","mask","editorial","scale"] as const;
export type SceneTransition = typeof TRANSITIONS[number];
export type TextTreatment = typeof TEXT_TREATMENTS[number];
export type ProductSubject = "coffee"|"dish"|"bottle"|"device"|"parcel"|"leaf"|"lamp"|"abstract";
export type MotionScene = {
  transition?: SceneTransition;
  textTreatment?: TextTreatment;
  emphasis?: string;
  items?: string[];
  tone?: "base"|"accent"|"ink";
  camera?: "locked"|"push"|"orbit";
  intensity?: number;
  id: string;
  kind: SceneKind;
  motion: SceneMotion;
  beats: number;
  kicker: string;
  headline: string;
  detail: string;
  asset?: string;
  imageTreatment?: ImageTreatment;
  layout?: SceneLayout;
};
export type MotionPlan = {
  version?: 2;
  subject?: ProductSubject;
  title: string;
  thesis: string;
  format: "vertical" | "square" | "wide";
  motif?: BrandMotif;
  brandName?: string;
  grammar?: FilmGrammar;
  scenes: MotionScene[];
  durationInFrames?: number;
};

const kinds = SCENE_KINDS;
const motifs: BrandMotif[] = ["food", "beauty", "commerce", "software", "wellness", "service", "general"];
const motions: SceneMotion[] = ["rise", "wipe", "scale", "drift", "stagger", "slam"];
const grammars: FilmGrammar[] = ["editorial", "kinetic", "illustrated", "showcase"];
const layouts: SceneLayout[] = ["hero", "side", "poster", "detail"];
const imageTreatments:ImageTreatment[]=["fill","contain","phone","float"];
const textField = (value: unknown, name: string, max: number, required = false) => {
  if (typeof value !== "string" || value.length > max || (required && !value.trim())) throw new Error(`${name} must be ${required ? "nonempty and " : ""}under ${max} characters.`);
  return value.trim();
};

export const parseMotionPlan = (raw: string, assets: string[], expectedSceneCount?: number): MotionPlan => {
  const unfenced = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  let value: unknown;
  try { value = JSON.parse(unfenced); } catch { throw new Error("The model did not return a JSON scene plan. Try generating again."); }
  if (!value || typeof value !== "object") throw new Error("The scene plan must be an object.");
  const item = value as Record<string, unknown>;
  if (!(["vertical", "square", "wide"] as unknown[]).includes(item.format)) throw new Error("Choose vertical, square, or wide format.");
  if (!Array.isArray(item.scenes) || item.scenes.length < 2 || item.scenes.length > 8) throw new Error("A plan needs 2 to 8 scenes.");
  if (expectedSceneCount !== undefined && item.scenes.length !== expectedSceneCount) throw new Error(`This video needs exactly ${expectedSceneCount} scenes to match the requested length.`);
  const ids = new Set<string>();
  const scenes = item.scenes.map((rawScene, index): MotionScene => {
    if (!rawScene || typeof rawScene !== "object") throw new Error(`Scene ${index + 1} is invalid.`);
    const scene = rawScene as Record<string, unknown>;
    const id = textField(scene.id, `Scene ${index + 1} id`, 32, true);
    if (ids.has(id)) throw new Error(`Scene id ${id} is repeated.`);
    ids.add(id);
    if (!kinds.includes(scene.kind as SceneKind)) throw new Error(`Scene ${id} has an unknown visual kind.`);
    if (!motions.includes(scene.motion as SceneMotion)) throw new Error(`Scene ${id} has an unknown motion.`);
    if (!Number.isInteger(scene.beats) || (scene.beats as number) < 2 || (scene.beats as number) > 32) throw new Error(`Scene ${id} needs 2 to 32 beats.`);
    const asset = scene.asset === undefined || scene.asset === "" ? undefined : textField(scene.asset, `Scene ${id} asset`, 120);
    if (asset && !assets.includes(asset)) throw new Error(`Scene ${id} refers to missing asset ${asset}.`);
    if ((scene.kind === "image" || scene.kind === "logo") && !asset) throw new Error(`${scene.kind === "logo" ? "Logo" : "Image"} scene ${id} needs an attached asset.`);
    const headline=textField(scene.headline, `Scene ${id} headline`, 80, true);
    const emphasis=scene.emphasis===undefined?undefined:textField(scene.emphasis,`Scene ${id} emphasis`,80);
    if(emphasis&&!headline.toLowerCase().includes(emphasis.toLowerCase()))throw new Error(`Scene ${id} emphasis must be words from its headline.`);
    if(scene.items!==undefined&&(!Array.isArray(scene.items)||scene.items.length>4||scene.items.some((v:unknown)=>typeof v!=="string"||!v.trim()||v.length>32)))throw new Error(`Scene ${id} needs at most four short labels.`);
    if(scene.intensity!==undefined&&(typeof scene.intensity!=="number"||!Number.isFinite(scene.intensity)||scene.intensity<.35||scene.intensity>1.4))throw new Error(`Scene ${id} motion intensity must be between 0.35 and 1.4.`);
    for(const [field,values] of [["transition",TRANSITIONS],["textTreatment",TEXT_TREATMENTS],["tone",["base","accent","ink"]],["camera",["locked","push","orbit"]]] as const){if(scene[field]!==undefined&&!(values as readonly unknown[]).includes(scene[field]))throw new Error(`Scene ${id} has an unknown ${field}.`);}
    // eslint-disable-next-line @remotion/non-pure-animation -- Serialized transition choice, not a CSS animation.
    return { transition:scene.transition as SceneTransition|undefined,textTreatment:scene.textTreatment as TextTreatment|undefined,emphasis,items:scene.items as string[]|undefined,tone:scene.tone as MotionScene["tone"],camera:scene.camera as MotionScene["camera"],intensity:scene.intensity as number|undefined,id, kind: scene.kind as SceneKind, motion: scene.motion as SceneMotion,
      beats: scene.beats as number, kicker: textField(scene.kicker, `Scene ${id} kicker`, 36),
      headline,
      detail: textField(scene.detail, `Scene ${id} detail`, 130), asset,
      imageTreatment:imageTreatments.includes(scene.imageTreatment as ImageTreatment)?scene.imageTreatment as ImageTreatment:undefined,
      layout: layouts.includes(scene.layout as SceneLayout) ? scene.layout as SceneLayout : undefined };
  });
  if (scenes.reduce((sum, scene) => sum + scene.beats, 0) > 256) throw new Error("The plan is too long; use at most 256 beats.");
  if (new Set(scenes.map((scene) => scene.kind)).size < 2) throw new Error("Use at least two distinct visual arrangements.");
  return {version:item.version===2?2:undefined,subject:["coffee","dish","bottle","device","parcel","leaf","lamp","abstract"].includes(item.subject as string)?item.subject as ProductSubject:undefined, title: textField(item.title, "Title", 80, true), thesis: textField(item.thesis, "Visual thesis", 200, true), format: item.format as MotionPlan["format"], motif: motifs.includes(item.motif as BrandMotif) ? item.motif as BrandMotif : "general", brandName: typeof item.brandName === "string" ? item.brandName.trim().slice(0,60) : undefined, grammar: grammars.includes(item.grammar as FilmGrammar) ? item.grammar as FilmGrammar : undefined, scenes };
};

export const planSystemPrompt = MOTION_CRAFT + `You are a motion design director. Return only a valid JSON object, no prose or markdown. Create a specific visual thesis and a sequence of 2 to 8 scenes. Schema: {"version":2,"subject":"coffee|dish|bottle|device|parcel|leaf|lamp|abstract","title":"short name","thesis":"one visual idea carried through the film","format":"vertical|square|wide","motif":"food|beauty|commerce|software|wellness|service|general","grammar":"editorial|kinetic|illustrated|showcase","brandName":"business name exactly as supplied, otherwise empty","scenes":[{"id":"unique-slug","kind":"type|orbit|signal|image|split|logo|stack|product|emblem|diagram|pills|metric","transition":"cut|wipe|push|iris","textTreatment":"words|mask|editorial|scale","emphasis":"exact phrase within headline","items":["optional supplied short label"],"tone":"base|accent|ink","camera":"locked|push|orbit","intensity":0.8,"motion":"rise|wipe|scale|drift|stagger|slam","layout":"hero|side|poster|detail","beats":4,"kicker":"short label","headline":"short on-screen phrase","detail":"one short support line","asset":"optional exact filename","imageTreatment":"fill|contain|phone|float for image scenes"}]}. Infer one motif from the business, not the sample. Choose a visual grammar from the brand and brief: editorial for restrained cinematic type and negative space, kinetic for energetic launch motion, illustrated for symbolic storytelling when product photos are absent, or showcase for real product imagery. Choose scene layouts to support the story; do not repeat the same layout in adjacent scenes. Calm and trustworthy briefs should not use kinetic. For revisions preserve the chosen grammar unless the customer requests a new overall style. If there are no photos or logo, use product and emblem scenes to create a distinctive illustrated brand world; do not fall back to repeated generic text cards. The product scene is a symbolic category illustration, not an exact depiction of a real item. The emblem scene assembles an original geometric mark; do not call it an official logo. For fast or energetic briefs, use stagger to reveal headline words in rhythm or slam for one decisive impact. Mix those with quieter holds; do not make every scene frantic. Beats are at the selected direction's BPM; total beats should match the requested duration as closely as possible. Use at least three visual arrangements when the scene count allows it, varied scale and pacing, and a final scene that follows the customer's chosen ending look and shows a clear action if the brief has a CTA. A logo reveal requires an actual uploaded logo; otherwise use a brand-name or emblem ending. Treat supplied facts and exact copy as binding. When the customer provides a scene-by-scene brief, preserve its scene order, visual intent and requested timing as closely as the scene schema allows. Proposed copy in a customer-reviewed brief may be used as copy, but never as evidence for new factual claims. Never invent claims, URLs, social handles, phone numbers, ingredients, packaging, or assets. If no destination is supplied, use a general invitation without contact details. When a business destination is supplied, reproduce it exactly in the final scene and keep it readable. Choose image only when an attached filename exists; choose logo only for the exact logo filename. The diagram scene connects up to four supplied labels through a drawn system; pills accumulates up to four supplied phrases; metric makes one headline value tangible without inventing any number. Items must come from the supplied brief or exact approved copy, never invented features. Choose the subject from the actual offer; coffee for coffee, dish for meals, lamp for lighting, bottle for cosmetics, device for software, parcel for delivery/commerce, leaf for wellness, abstract if unknown. Use type as a purposeful hook/turn, not every scene. For a new film choose at least one product or real-image hero and one meaningful diagram, pills, signal or metric scene when appropriate. Reserve the last 2–3 seconds for a readable identity/CTA. Avoid long paragraphs and repeated support lines. Use emphasis to select the operative phrase already in the headline. Use restrained editorial treatment for premium work, masked words for explanation, scale only for short energetic copy. Alternate base/accent/ink fields with readable contrast rather than repeating a diagonal banner. Transitions should connect scenes: wipe for a reveal, iris for a circular motif, push for spatial progression, cut for a decisive semantic change. Do not use one transition everywhere. Keep camera locked for interfaces and readable small text; only use orbit/push for suitable product scenes. Motion intensity 0.35–1.4 controls object travel. Carry one subject-specific visual metaphor across the film instead of making unrelated title cards. For image scenes use phone for app screenshots, contain for text-heavy graphics, float for mockups, fill for suitable photos. Keep important UI and labels readable; use an asset only where it advances the story.`;

export const requestedSeconds = (request: string): number | null => {
  const seconds = /\b(\d+(?:\.\d+)?)\s*(?:-\s*)?(?:seconds?|secs?|s)\b/i.exec(request);
  const minutes = /\b(\d+(?:\.\d+)?)\s*(?:-\s*)?(?:minutes?|mins?)\b/i.exec(request);
  const duration = seconds ? Number(seconds[1]) : minutes ? Number(minutes[1]) * 60 : null;
  return duration !== null && duration >= 2 && duration <= 120 ? duration : null;
};
export const requestedBeats = (request: string, bpm: number): number | null => {
  const seconds=requestedSeconds(request);
  return seconds===null?null:Math.round(seconds*bpm/60);
};

/** Keep generated JSON within a predictable response budget while matching the brief. */
export const recommendedSceneCount = (request: string): number => {
  const numberedScenes = [...request.matchAll(/\b(?:scene|shot)\s*#?\s*(\d+)\b/gi)]
    .map((match) => Number(match[1]))
    .filter((number) => Number.isInteger(number) && number >= 1 && number <= 8);
  if (numberedScenes.length >= 2) return Math.max(...numberedScenes);
  const seconds = requestedSeconds(request);
  if (seconds === null) return 5;
  if (seconds <= 8) return 2;
  if (seconds <= 12) return 3;
  if (seconds <= 18) return 4;
  if (seconds <= 24) return 5;
  if (seconds <= 32) return 6;
  if (seconds <= 48) return 7;
  return 8;
};

/** Join a saved streamed response with a provider's continuation without duplicating its opening. */
export const mergePlanContinuation = (saved: string, next: string): string => {
  if (!saved) return next;
  if (next.trimStart().startsWith(saved.trimStart())) return next;
  // Some models restart with the complete JSON object instead of returning a suffix.
  if (/^\s*\{\s*"(?:version|subject|title|thesis|format|concepts)"\s*:/.test(next)) return next;
  for (let size = Math.min(512, saved.length, next.length); size >= 16; size -= 1) {
    if (saved.endsWith(next.slice(0, size))) return saved + next.slice(size);
  }
  return saved + next;
};

/** Snap explicit durations to the beat grid without changing the scene arc. */
export const fitPlanToBeats = (plan: MotionPlan, target: number | null): MotionPlan => {
  if (target === null) return plan;
  const min = plan.scenes.length * 2;
  const max = plan.scenes.length * 32;
  if (target < min || target > max) throw new Error(`The requested duration needs ${target} beats, outside this ${plan.scenes.length}-scene plan. Add or remove scenes.`);
  const scenes = plan.scenes.map((scene) => ({...scene}));
  let current = scenes.reduce((sum, scene) => sum + scene.beats, 0);
  while (current !== target) {
    const increasing = current < target;
    const candidates = scenes.filter((scene) => increasing ? scene.beats < 32 : scene.beats > 2);
    if (!candidates.length) break;
    const candidate = candidates.reduce((a, b) => increasing ? (a.beats <= b.beats ? a : b) : (a.beats >= b.beats ? a : b));
    candidate.beats += increasing ? 1 : -1;
    current += increasing ? 1 : -1;
  }
  return {...plan, scenes};
};

/** Keep approved scenes byte-for-byte stable when the customer names one scene. */
export const preserveFocusedRevision = (previous: MotionPlan, proposed: MotionPlan, request: string): MotionPlan => {
  if (previous.scenes.length !== proposed.scenes.length) return proposed;
  const number = /\bscene\s*#?\s*(\d+)\b/i.exec(request);
  const named = previous.scenes.findIndex((scene) => request.toLowerCase().includes(scene.id.toLowerCase()) && scene.id.length > 3);
  const index = number ? Number(number[1])-1 : named >= 0 ? named : /\b(opening|first scene|intro)\b/i.test(request) ? 0 : /\b(last scene|final scene|ending|outro)\b/i.test(request) ? previous.scenes.length-1 : -1;
  if (index < 0 || index >= previous.scenes.length) return proposed;
  return {...proposed,grammar:previous.grammar,scenes:proposed.scenes.map((scene,i)=>i===index?{...scene,id:previous.scenes[i].id,beats:requestedSeconds(request)===null?previous.scenes[i].beats:scene.beats}:previous.scenes[i])};
};

/** Give new plans a useful silhouette even when the model repeats a layout. */
export const spreadSceneLayouts = (plan: MotionPlan): MotionPlan => {
  if(!plan.grammar)return plan;
  const preferred: Record<SceneKind,SceneLayout>={type:"poster",orbit:"detail",signal:"detail",image:"hero",split:"side",logo:"hero",stack:"side",product:"hero",emblem:"detail",diagram:"hero",pills:"poster",metric:"detail"};
  const sequence:SceneLayout[]=["hero","side","poster","detail"];
  const scenes:MotionScene[]=[];
  plan.scenes.forEach((scene,index)=>{
    let layout=scene.layout??preferred[scene.kind];
    const before=index?scenes[index-1].layout:undefined;
    if(index && layout===before)layout=preferred[scene.kind]!==before?preferred[scene.kind]:sequence[(sequence.indexOf(before)+1)%sequence.length];
    scenes.push({...scene,layout});
  });
  return {...plan,scenes};
};

export const planPrompt = (request: string, bpm: number, assets: string[], brand: BrandProfile, previous?: MotionPlan, imageBrief = "") => {
  const sceneCount = previous?.scenes.length ?? recommendedSceneCount(request);
  return `${previous ? `Revise this scene plan while preserving its useful decisions. If the customer names a scene or asks for one focused change, keep every unaffected scene exactly as supplied unless the requested change requires a timing adjustment:\n${JSON.stringify(previous)}\n\nRequested change: ` : "Create a scene plan for: "}${request}\n\nFor output reliability, return exactly ${sceneCount} scenes. Keep each kicker to 1–3 words, each headline to 2–6 words, and each detail to one concise sentence of at most 12 words. Omit optional scene properties when they add no value. Return compact JSON only.\n\nBrand: ${(brand.id === "neutral" || brand.id.startsWith("starter-") || brand.name === "Your brand") ? "No brand name supplied; extract the business name and category from the user's request" : brand.name}.${brand.description ? ` What it does: ${brand.description}.` : ""}${brand.audience ? ` Audience: ${brand.audience}.` : ""}${brand.personality ? ` Personality: ${brand.personality}.` : ""}${brand.callToAction ? ` Preferred CTA: ${brand.callToAction}.` : ""}\nTempo: ${bpm} BPM.${requestedBeats(request,bpm) ? ` Total exactly ${requestedBeats(request,bpm)} beats.` : ""} Attached filenames: ${assets.length ? assets.join(", ") : "none"}.${imageBrief ? ` Reviewed uploaded images: ${imageBrief}. Use their actual content and intended scene roles. No need to use every image.` : ""}${brand.logoAsset ? ` The exact logo filename is ${brand.logoAsset}; reserve it for a final logo scene.` : " No logo is available. Build an ownable visual identity from the business category and name. Use a symbolic product scene and geometric emblem instead of pretending you have a real product photo."}`;
};

export const sourceFromPlan = (plan: MotionPlan, beatFrames: number) => {
  const dimensions = plan.format === "wide" ? [1920, 1080] : plan.format === "square" ? [1080, 1080] : [1080, 1920];
  const duration = plan.durationInFrames ?? plan.scenes.reduce((sum, scene) => sum + scene.beats, 0) * beatFrames;
  return `import {StoryFilm} from "@/story";\nexport const config = {width:${dimensions[0]},height:${dimensions[1]},fps:30,durationInFrames:${duration}};\nexport const motionPlan = ${JSON.stringify(plan, null, 2)};\nexport default function Composition(){return <StoryFilm plan={motionPlan}/>;}\n`;
};
