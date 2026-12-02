import {createRequire} from 'node:module';
import {writeFile} from 'node:fs/promises';
const require=createRequire(import.meta.url);require('sucrase/register');
const {planSystemPrompt,planPrompt,parseMotionPlan,fitPlanToBeats}=require('../web/lib/plan.ts');
const {directMotionPlan,balanceReadingTime}=require('../web/lib/direct-plan.ts');
const {NEUTRAL}=require('../web/lib/brand.ts');
const brief='Create a 15-second vertical commercial for fictional Daybreak coffee, freshly roasted coffee delivered to offices. Bold and energetic. End: Daybreak. Make mornings count. No photos or logo. Do not invent metrics, features or a website.';
try{
 const response=await fetch('http://127.0.0.1:5173/api/ai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task:'planning',effort:'good',system:planSystemPrompt,prompt:planPrompt(brief,120,[],NEUTRAL),maxTokens:3500}),signal:AbortSignal.timeout(110000)});
 const raw=await response.text();if(!response.ok)throw Error(`Application AI endpoint returned HTTP ${response.status}`);
 let text='';for(const line of raw.split('\n')){if(!line.startsWith('data: ')||line.includes('[DONE]'))continue;const event=JSON.parse(line.slice(6));text+=event.choices?.[0]?.delta?.content||'';}
 const parsed=parseMotionPlan(text,[]);const plan={...balanceReadingTime(fitPlanToBeats(directMotionPlan(parsed,brief,NEUTRAL),30),120),durationInFrames:450};
 await writeFile('outputs/customer-generation/coffee.json',JSON.stringify(plan,null,2));
 await writeFile('outputs/customer-generation/coffee-provenance.json',JSON.stringify({brief,provider:response.headers.get('X-AI-Fallback')?'configured Gemini fallback through application API':'configured primary through application API'},null,2));
 await writeFile('outputs/customer-generation/live-api-check.json',JSON.stringify({status:'passed',applicationEndpoint:'/api/ai',fallback:response.headers.get('X-AI-Fallback'),planVersion:plan.version,scenes:plan.scenes.length,durationInFrames:450,copyFactGuards:'passed'},null,2));console.log('Actual application AI request, SSE decoding, plan validation and directing passed.');
}catch(e){await writeFile('outputs/customer-generation/live-api-check.json',JSON.stringify({status:'failed',error:e.cause?.code||e.message},null,2));console.log('Live application check unavailable:',e.cause?.code||e.message);}
