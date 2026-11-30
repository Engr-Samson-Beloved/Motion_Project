import {spreadSceneLayouts,type MotionPlan, type SceneLayout, type SceneMotion} from "./plan";

const layouts: SceneLayout[]=["hero","side","poster","detail"];
const motions: SceneMotion[]=["rise","wipe","scale","drift","stagger","slam"];

/** A visual critique can alter choreography, never customer copy or assets. */
export const applyVisualReview = (plan:MotionPlan, raw:string):MotionPlan => {
  let value:unknown;
  try {value=JSON.parse(raw.trim().replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/, ""));}
  catch {throw new Error("The visual review could not be read.");}
  if(!value||typeof value!=="object"||!Array.isArray((value as {scenes?:unknown}).scenes))throw new Error("The visual review is incomplete.");
  const revisions=(value as {scenes:unknown[]}).scenes;
  if(revisions.length!==plan.scenes.length)throw new Error("The visual review changed the number of scenes.");
  const scenes=plan.scenes.map((scene,index)=>{
    const rawScene=revisions[index];
    if(!rawScene||typeof rawScene!=="object")throw new Error("The visual review contains an invalid scene.");
    const item=rawScene as Record<string,unknown>;
    if(item.id!==scene.id||!layouts.includes(item.layout as SceneLayout)||!motions.includes(item.motion as SceneMotion))throw new Error("The visual review contains an unsupported scene change.");
    return {...scene,layout:item.layout as SceneLayout,motion:item.motion as SceneMotion};
  });
  return spreadSceneLayouts({...plan,scenes});
};

export const visualReviewPrompt=(plan:MotionPlan)=>`Review the attached frames of the customer's current motion video. Return only JSON: {"scenes":[{"id":"exact existing id","layout":"hero|side|poster|detail","motion":"rise|wipe|scale|drift|stagger|slam"}]}. Return exactly one entry for each existing scene, in the same order. You may alter only layout and motion to improve composition, pacing, readability, and variation. Keep the selected overall style, all words, facts, assets, timing, and scene kinds unchanged. Avoid adjacent scenes with the same layout. Do not make calm or trustworthy work frantic. Current plan: ${JSON.stringify(plan)}`;
