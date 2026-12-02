import type {AssetRole,UserAsset} from "./assets";

const roles:AssetRole[]=["product","screenshot","mockup","lifestyle","graphic"];
export const assetReviewPrompt=(assets:UserAsset[],brandName:string)=>`Look at the ${assets.length} attached images in exactly this order: ${assets.map((asset,index)=>`${index+1}. ${asset.name}`).join("; ")}. Brand: ${brandName}. Return only JSON: {"images":[{"name":"exact filename","role":"product|screenshot|mockup|lifestyle|graphic","subject":"short factual description","useHint":"short motion-scene suggestion"}]}. Classify by visible content, not filename. A screenshot must keep all important UI legible; a mockup includes a product or design in a staged device/package/context. Do not infer unverified product claims, rewrite visible text, or assume a mockup is the actual product. If uncertain, choose the broadest accurate role. Give a useful visual suggestion for how each could appear in a brand video.`;

export const parseAssetReview=(raw:string,assets:UserAsset[]):UserAsset[]=>{
  const data=JSON.parse(raw.trim().replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/, "")) as {images?:unknown};
  if(!Array.isArray(data.images))throw new Error("AI could not identify the uploaded images. You can set their types yourself.");
  const suggestions=new Map<string,{role:AssetRole;subject:string;useHint:string}>();
  for(const entry of data.images){
    if(!entry||typeof entry!=="object")continue;
    const row=entry as Record<string,unknown>;
    if(typeof row.name!=="string"||!roles.includes(row.role as AssetRole))continue;
    suggestions.set(row.name,{role:row.role as AssetRole,subject:typeof row.subject==="string"?row.subject.slice(0,120):"",useHint:typeof row.useHint==="string"?row.useHint.slice(0,160):""});
  }
  return assets.map((asset)=>suggestions.has(asset.name)?{...asset,...suggestions.get(asset.name),reviewed:true}:asset);
};

export const assetBrief=(assets:UserAsset[],logo?:string)=>assets.filter((asset)=>asset.name!==logo).map((asset)=>`${asset.name}: ${asset.role||"unclassified"}${asset.subject?` — ${asset.subject}`:""}${asset.useHint?` (suggested use: ${asset.useHint})`:""}`).join("; ");
