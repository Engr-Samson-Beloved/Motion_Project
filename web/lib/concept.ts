import {MOTION_CRAFT} from "./motion-craft";
import type {BrandProfile} from "./brand";
import type {FilmGrammar,MotionPlan} from "./plan";

export type CreativeConcept = {
  id: string;
  name: string;
  idea: string;
  opening: string;
  sceneArc: string;
  textTreatment: string;
  grammar: FilmGrammar;
};

const grammars: FilmGrammar[] = ["editorial", "kinetic", "illustrated", "showcase"];
const short = (value: unknown, max: number, label: string) => {
  if (typeof value !== "string" || !value.trim() || value.length > Math.max(max, 20000)) throw new Error(`Invalid ${label} in creative directions.`);
  return value.trim();
};

export const parseCreativeConcepts = (raw: string): CreativeConcept[] => {
  let value: unknown;
  try { value = JSON.parse(raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "")); }
  catch { throw new Error("The creative directions could not be read. Try again."); }
  if (!value || typeof value !== "object") throw new Error("The creative directions are incomplete.");
  const items = (value as {concepts?: unknown}).concepts;
  if (!Array.isArray(items) || items.length !== 2) throw new Error("The AI needs to suggest two creative directions.");
  const result = items.map((item, index): CreativeConcept => {
    if (!item || typeof item !== "object") throw new Error("A creative direction is incomplete.");
    const concept = item as Record<string, unknown>;
    if (!grammars.includes(concept.grammar as FilmGrammar)) throw new Error("A creative direction has an unknown visual style.");
    return {id:`concept-${index+1}`,name:short(concept.name,50,"name"),idea:short(concept.idea,180,"idea"),opening:short(concept.opening ?? concept.sceneArc ?? concept.idea,140,"opening"),sceneArc:short(concept.sceneArc,200,"story arc"),textTreatment:short(concept.textTreatment,120,"text treatment"),grammar:concept.grammar as FilmGrammar};
  });
  return result;
};

export const conceptSystemPrompt = MOTION_CRAFT + `You are a motion design creative director. Return only compact JSON, no markdown. Schema: {"concepts":[{"name":"short human-readable name","idea":"one visual thesis","opening":"specific first visual action","sceneArc":"beginning, turn and ending","textTreatment":"how words move","grammar":"editorial|kinetic|illustrated|showcase"},{"name":"...","idea":"...","opening":"...","sceneArc":"...","textTreatment":"...","grammar":"..."}]}. Keep each field to one short sentence: name 2–5 words, idea at most 16 words, opening at most 22 words, sceneArc at most 26 words, and textTreatment at most 18 words. You may additionally include "clarification":{"question":"one short question","reason":"missing-subject|conflicting-instructions","confidence":0.95}, only when the actual subject cannot be understood at all or explicit instructions conflict in a way that prevents a coherent draft. Otherwise omit clarification. Missing duration, palette, mood, audience, CTA, ending, assets or contact details never requires a question: infer visual direction from the business, use procedural graphics, and omit unknown factual claims or destinations. Imperfect wording and short product descriptions are enough. Do not ask questions already answered in the request or brand context. If the request contains additional customer answers, proceed without more questions. Always return two concepts even if you ask a question, using conservative placeholders for unknown business facts. Return exactly two materially different concepts with different grammar values, different opening actions and scene arcs. Editorial means cinematic restraint and negative space; kinetic means fast graphic action for explicitly energetic brands only; illustrated means original symbolic storytelling when no product photo exists; showcase means real uploaded images are the hero. Do not suggest kinetic if the customer asks for calm or trustworthy. Do not suggest showcase without a product image. Preserve supplied brand facts and direction. Do not invent a product claim, actual logo, photo, contact detail or destination. The directions should fit the business rather than looking like a generic ad template.`;

export const conceptPrompt = (request:string,brand:BrandProfile,assets:string[],feel:string,recentStructures:string[]=[],imageBrief="") =>
  `Customer brief: ${request}\nBrand: ${brand.name}. Offer: ${brand.description||"not specified"}. Audience: ${brand.audience||"not specified"}. Personality: ${brand.personality||"not specified"}. Selected feel: ${feel}. Uploaded images: ${assets.length?assets.join(", "):"none"}.${imageBrief?` Reviewed image content and roles: ${imageBrief}. Build concepts around what the images actually show; keep screenshots legible and do not treat mockups as proven products.`:""} Suggest two distinct concepts for this brand. If the brief is calm or trustworthy, choose restrained styles. If no photos exist, use symbolic illustration, type or geometric forms.${recentStructures.length?` Recent non-identifying visual structures on this device: ${recentStructures.join(", ")}. Avoid repeating those structures when the brief allows it.`:""}`;

/** Non-identifying structure for later similarity checks; contains no customer copy. */
export const structuralFingerprint = (concept:CreativeConcept, layouts:string[], motions:string[]) =>
  [concept.grammar,...layouts,...motions].join("|");

export const planFingerprint = (plan:MotionPlan) =>
  [plan.grammar||"legacy",...plan.scenes.map((scene)=>`${scene.layout||"legacy"}:${scene.kind}:${scene.motion}`)].join("|");

/** Clarification is optional and restricted to high-confidence material ambiguity. */
export const parseOptionalClarification=(raw:string):string|null=>{
  try{
    const value=JSON.parse(raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, ""));
    const c=value?.clarification;
    if(!c||!["missing-subject","conflicting-instructions"].includes(c.reason)||typeof c.confidence!=="number"||c.confidence<.85||typeof c.question!=="string"||!c.question.trim()||c.question.length>180)return null;
    return c.question.trim();
  }catch{return null;}
};
