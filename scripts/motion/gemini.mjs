/** Optional multimodal analysis using configured Gemini. Saves raw provenance; never logs keys. */
import {loadEnv} from 'vite';
import {readFile,writeFile,readdir,mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
const env=loadEnv('development',process.cwd(),'');
const model=process.env.MOTION_ANALYSIS_MODEL||env.GEMINI_MODEL||'gemini-3.5-flash';
const selected=process.argv.slice(2);
for(const name of (await readdir('samples')).filter(x=>/\.mp4$/i.test(x)&&(!selected.length||selected.includes(x.replace(/\.mp4$/i,'')))).sort()){
 const id=name.replace(/\.mp4$/i,'');const dir=`motion-intelligence/analysis/${id}`;await mkdir(dir,{recursive:true});
 try{await readFile(`${dir}/gemini.json`);console.log(id,'cached');continue;}catch{}
 try{
 const video=`${dir}/analysis-video.mp4`;
 execFileSync('ffmpeg',['-v','error','-y','-i',`samples/${name}`,'-vf','scale=360:-2,fps=15','-c:v','libx264','-crf','27','-c:a','aac','-b:a','64k',video]);
 let measurements='';try{measurements=await readFile(`${dir}/metadata.json`,'utf8');}catch{}
 const prompt=`Act as a senior motion designer and video analyst. Analyse this complete reference including audio. Additional timestamped contact sheets capture half-second intervals; local CV separately extracts 5fps and native frames around high motion. Return ONLY JSON with title, creativeDirection, designTokens (palette, typography, spacing, lighting), observedTechniques, whatMakesItWork, audio (voiceover transcript with approximate times, music, sfx, sync events), scenes array covering the FULL duration without gaps. Each scene: start,end,description, exact readable text, layers array with id,kind,geometry,normalizedBounds,zIndex,material, animation description and approximate position/scale/rotation keyframes in seconds, easing estimate, transition, camera, implementation,confidence. Include assetRequirements, substitutions recommended using original procedural SVG or 3D, limitations. Distinguish observed pixels from inferred easing/physics. Do not invent source fonts/assets or exact keyframes. Include outro/endcard. Measurements: ${measurements}`;
 const parts=[{text:prompt},{inlineData:{mimeType:'video/mp4',data:(await readFile(video)).toString('base64')},videoMetadata:{fps:5}}];
 for(const sheet of (await readdir(dir)).filter(x=>/^sheet-/.test(x)).sort())parts.push({inlineData:{mimeType:'image/jpeg',data:(await readFile(`${dir}/${sheet}`)).toString('base64')}});
 const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,{method:'POST',headers:{'x-goog-api-key':env.GEMINI_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({contents:[{role:'user',parts}],generationConfig:{responseMimeType:'application/json',maxOutputTokens:24000}}),signal:AbortSignal.timeout(240000)});
 const data=await r.json();
 if(!r.ok){await writeFile(`${dir}/gemini-error.json`,JSON.stringify({status:r.status,code:data.error?.code,statusText:data.error?.status}));console.log(id,'API failed',r.status);continue;}
 const text=(data.candidates?.[0]?.content?.parts||[]).filter(p=>p.text&&!p.thought).map(p=>p.text).join('');
 await writeFile(`${dir}/gemini-raw.txt`,text);
 const parsed=JSON.parse(text.replace(/^```json\s*/,'').replace(/\s*```$/,''));
 await writeFile(`${dir}/gemini.json`,JSON.stringify({provider:'gemini',model,input:'15fps compressed complete video with 5fps requested model sampling plus timestamp sheets',usage:data.usageMetadata,analysis:parsed},null,2));console.log(id,'analysed');
 }catch(e){console.log(id,'failed',e.cause?.code||e.name);await writeFile(`${dir}/gemini-error.json`,JSON.stringify({error:e.cause?.code||e.name}));}
}
