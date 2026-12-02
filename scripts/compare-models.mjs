import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {transform} from 'sucrase';
import {loadEnv} from 'vite';
const env=loadEnv('development',process.cwd(),'FREEMODEL_');
const key=env.FREEMODEL_ACTIVE_API_KEY||env.FREEMODEL_API_KEY;
if(!key)throw new Error('FreeModel key missing');
const source=await readFile('web/lib/plan.ts','utf8');
const js=transform(source,{transforms:['typescript']}).code;
const planner=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
await mkdir('out/model-comparison',{recursive:true});
const brief='Create a 15-second vertical motion design for fictional Nigerian coffee brand Daybreak. Offer: freshly roasted coffee delivered to offices. Feel: warm, confident, energetic. Use expressive typography and symbolic coffee-inspired shapes, no photos. Opening: Wake up your workday. Ending: Daybreak. Make mornings count. No invented claims or contact details. Use exactly 30 total beats at 120 BPM.';
for(const [label,model] of [['Good','deepseek-v4.1-flash-1017'],['Better','grok-4.7'],['Best','gpt-6.2-astra']]){
 const start=Date.now();
 try{
 const response=await fetch('https://freemodel.in/v1/chat/completions',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({model,max_tokens:3500,messages:[{role:'system',content:planner.planSystemPrompt},{role:'user',content:brief}]}),signal:AbortSignal.timeout(180000)});
 const data=await response.json();if(!response.ok)throw new Error(data.error?.message||String(response.status));
 const plan=planner.fitPlanToBeats(planner.parseMotionPlan(data.choices?.[0]?.message?.content||'',[]),30);plan.durationInFrames=450;
 await writeFile(`out/model-comparison/${label}.json`,JSON.stringify(plan,null,2));
 await writeFile(`out/model-comparison/${label}-usage.json`,JSON.stringify({model,seconds:(Date.now()-start)/1000,usage:data.usage},null,2));
 console.log(label+' plan ready');
 }catch(error){console.log(label+' failed: '+error.message);}
}
