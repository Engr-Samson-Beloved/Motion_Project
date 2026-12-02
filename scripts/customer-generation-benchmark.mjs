import {createRequire} from 'node:module';
import {mkdir,writeFile} from 'node:fs/promises';
import {loadEnv} from 'vite';
const require=createRequire(import.meta.url);require('sucrase/register');
const {planSystemPrompt,planPrompt,parseMotionPlan,fitPlanToBeats}=require('../web/lib/plan.ts');
const {directMotionPlan,balanceReadingTime}=require('../web/lib/direct-plan.ts');
const {NEUTRAL}=require('../web/lib/brand.ts');
const env=loadEnv('development',process.cwd(),'');
const cases=[
 ['coffee','Create a 15-second vertical commercial for fictional Daybreak coffee, freshly roasted coffee delivered to offices. Bold and energetic. Copy: Wake up your workday. End: Daybreak. Make mornings count. No photos, logo, statistics or website.'],
 ['beauty','Create a calm premium 15-second square commercial for fictional Stillwater, a facial serum brand. Emphasize a quiet daily skincare ritual. No performance claims or invented ingredients, no photos or logo. End: Stillwater. Make space for your ritual.'],
 ['software','Create a clean 15-second widescreen commercial for fictional Relay, a team planning app. Explain: plan, connect, move together. No screenshots or logo available. Do not invent metrics or UI claims. End: Relay. Bring the next step into focus.']
];
await mkdir('outputs/customer-generation',{recursive:true});
const provider=process.env.BENCHMARK_PROVIDER||env.INCLUDED_AI_PROVIDER||'freemodel';
for(const [id,brief] of cases){
 let r;
 try{
  if(provider==='gemini'){
   r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.GEMINI_MODEL)}:generateContent`,{method:'POST',headers:{'x-goog-api-key':env.GEMINI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({systemInstruction:{parts:[{text:planSystemPrompt}]},contents:[{role:'user',parts:[{text:planPrompt(brief,120,[],NEUTRAL)}]}],generationConfig:{responseMimeType:'application/json',maxOutputTokens:4500}}),signal:AbortSignal.timeout(60000)});
  }else{
   const key=env.FREEMODEL_ACTIVE_API_KEY||env.FREEMODEL_API_KEY;
   if(!key)throw Error('Existing provider key unavailable');
   r=await fetch('https://freemodel.in/v1/chat/completions',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({model:env.FREEMODEL_MODEL,max_tokens:4500,response_format:{type:'json_object'},messages:[{role:'system',content:planSystemPrompt},{role:'user',content:planPrompt(brief,120,[],NEUTRAL)}]}),signal:AbortSignal.timeout(60000)});
  }
 }catch(e){await writeFile(`outputs/customer-generation/${id}-${provider}-failure.json`,JSON.stringify({provider,error:e.cause?.code||e.name}));console.log(id,provider,'transport failure',e.cause?.code||e.name);continue;}
 if(!r.ok){await writeFile(`outputs/customer-generation/${id}-failure.json`,JSON.stringify({status:r.status}));console.log(id,'provider failed',r.status);continue;}
 const data=await r.json(),text=provider==='gemini'?(data.candidates?.[0]?.content?.parts||[]).filter(p=>!p.thought).map(p=>p.text||'').join(''):data.choices?.[0]?.message?.content||'';
 await writeFile(`outputs/customer-generation/${id}-raw.txt`,text);
 try{const plan={...balanceReadingTime(fitPlanToBeats(directMotionPlan(parseMotionPlan(text,[]),brief,NEUTRAL),30),120),durationInFrames:450};await writeFile(`outputs/customer-generation/${id}.json`,JSON.stringify(plan,null,2));await writeFile(`outputs/customer-generation/${id}-provenance.json`,JSON.stringify({brief,provider,model:provider==='gemini'?env.GEMINI_MODEL:env.FREEMODEL_MODEL,usage:data.usage||data.usageMetadata},null,2));console.log(id,'AI plan validated');}
 catch(e){await writeFile(`outputs/customer-generation/${id}-failure.json`,JSON.stringify({validation:String(e)}));console.log(id,'validation failed',String(e));}
}
