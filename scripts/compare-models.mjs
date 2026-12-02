import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {transform} from 'sucrase';
import {loadEnv} from 'vite';
const env=loadEnv('development',process.cwd(),'FREEMODEL_');
const key=env.FREEMODEL_ACTIVE_API_KEY||env.FREEMODEL_API_KEY;
if(!key)throw new Error('FreeModel key missing');
const timeoutMs=Number(process.env.COMPARISON_TIMEOUT_MS||180000);
const source=await readFile('web/lib/plan.ts','utf8');
const js=transform(source,{transforms:['typescript']}).code;
const planner=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
await mkdir('out/model-comparison',{recursive:true});
const brief='Create a 15-second vertical motion design for fictional Nigerian coffee brand Daybreak. Offer: freshly roasted coffee delivered to offices. Feel: warm, confident, energetic. Use expressive typography and symbolic coffee-inspired shapes, no photos. Opening: Wake up your workday. Ending: Daybreak. Make mornings count. No invented claims or contact details. Use exactly 30 total beats at 120 BPM.';
const tiers=[
 ['Good',['deepseek-v4.1-flash-1017','gpt-6-luna']],
 ['Better',['grok-4.7','grok-4.6']],
 ['Best',['gpt-6.2-astra']],
];
const requestedTiers=new Set(process.argv.slice(2).map((value)=>value.toLowerCase()));
const activeTiers=requestedTiers.size?tiers.filter(([label])=>requestedTiers.has(label.toLowerCase())):tiers;
if(!activeTiers.length)throw new Error("Choose Good, Better, or Best.");
const ask=async(model,prompt)=>{
 const response=await fetch('https://freemodel.in/v1/chat/completions',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({model,max_tokens:3500,stream:false,response_format:{type:'json_object'},messages:[{role:'system',content:planner.planSystemPrompt},{role:'user',content:prompt}]}),signal:AbortSignal.timeout(timeoutMs)});
 const data=await response.json();
 if(!response.ok)throw new Error(data.error?.message||String(response.status));
 return {text:data.choices?.[0]?.message?.content||'',usage:data.usage};
};
for(const [label,models] of activeTiers){
 const start=Date.now();
 try{
 let model=models[0],first;
 for(const candidate of models){try{model=candidate;first=await ask(model,brief);break;}catch(error){if(candidate===models.at(-1))throw error;console.log(label+' primary unavailable; using fallback.');}}
 let plan;
 try { plan=planner.parseMotionPlan(first.text,[]); }
 catch(validationError){
   const repaired=await ask(model,`Repair the candidate scene plan below into the exact JSON schema required by the system. Return JSON only. Keep the supplied facts and wording; do not add claims, links, assets, or business details. Fix only schema, length, scene, and timing problems.\n\nValidation problem: ${validationError.message}\n\nCandidate plan:\n${first.text}`);
   first.usage={initial:first.usage,repair:repaired.usage};
   plan=planner.parseMotionPlan(repaired.text,[]);
 }
 plan=planner.fitPlanToBeats(plan,30);plan.durationInFrames=450;
 await writeFile(`out/model-comparison/${label}.json`,JSON.stringify(plan,null,2));
 await writeFile(`out/model-comparison/${label}-usage.json`,JSON.stringify({model,seconds:(Date.now()-start)/1000,usage:first.usage},null,2));
 console.log(label+' plan ready');
 }catch(error){console.log(label+' failed: '+error.message);}
}
