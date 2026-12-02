import {loadEnv} from 'vite';
import {writeFile} from 'node:fs/promises';
const env=loadEnv('development',process.cwd(),'');
try {
 const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models',{headers:{'x-goog-api-key':env.GEMINI_API_KEY},signal:AbortSignal.timeout(30000)});
 const data=await r.json();
 const safe={status:r.status,configuredModel:env.GEMINI_MODEL,models:(data.models||[]).map(m=>({name:m.name,methods:m.supportedGenerationMethods})),error:data.error?{code:data.error.code,status:data.error.status}:undefined};
 await writeFile('motion-intelligence/analysis/models.json',JSON.stringify(safe,null,2));console.log(JSON.stringify(safe));
} catch(e){console.log('Model discovery transport failure:',e.cause?.code||e.name);}
