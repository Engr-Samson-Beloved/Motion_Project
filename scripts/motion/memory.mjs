/** Local approval-aware retrieval. Human decisions are append-only events. */
import {readFile,writeFile,readdir,appendFile} from 'node:fs/promises';
const dir='motion-intelligence/knowledge-base';
const read=async(p,fallback)=>{try{return JSON.parse(await readFile(p,'utf8'));}catch{return fallback;}};
const feedback=async()=>{try{return (await readFile(`${dir}/feedback.jsonl`,'utf8')).trim().split('\n').filter(Boolean).map(JSON.parse);}catch{return [];}};
const command=process.argv[2]||'index';
if(command==='index'){
 const records=[];
 for(const file of (await readdir('motion-intelligence/blueprints')).filter(f=>f.endsWith('.json'))){const b=await read(`motion-intelligence/blueprints/${file}`,null);if(!b?.id)continue;records.push({id:b.id,kind:b.kind==='original'?'original':'reference',sha256:b.metadata?.sha256||null,title:b.creativeDirection||`${b.brand?.name} original commercial`,tags:[...new Set(b.scenes.map(s=>s.kind||s.visual))],blueprint:`motion-intelligence/blueprints/${file}`,source:b.kind==='original'?'src/generated-compositions/LumaCommercial.tsx':'src/reference-compositions/References.tsx',approvalStatus:'pending'});}
 const events=await feedback();for(const r of records){const event=events.filter(e=>e.id===r.id).at(-1);if(event)r.approvalStatus=event.decision;}
 await writeFile(`${dir}/index.json`,JSON.stringify({schemaVersion:1,records},null,2));const approved=[];
 for(const r of records.filter(r=>r.approvalStatus==='approved')){const b=await read(r.blueprint,null);approved.push({id:r.id,title:r.title,tags:r.tags,source:r.source,techniques:b.scenes.map(s=>(s.description||s.visual)+'; '+(s.implementationTechniques||[s.implementation]).join(', ')).join(' ').slice(0,4000)});}
 const browserPath='web/lib/reference-memory.ts';const browser=await readFile(browserPath,'utf8');await writeFile(browserPath,browser.replace(/export const APPROVED_MOTION_EXAMPLES:readonly MotionMemoryCard\[\]=[\s\S]*?;\nexport const referenceMemoryPrompt/,`export const APPROVED_MOTION_EXAMPLES:readonly MotionMemoryCard[]=${JSON.stringify(approved)};\nexport const referenceMemoryPrompt`));
 console.log('Indexed',records.length,'references. Human approvals:',approved.length);
}else if(command==='feedback'){
 const [id,decision,reviewer,...reason]=process.argv.slice(3);if(!id||!['approved','rejected','revision-requested'].includes(decision)||!reviewer||!reason.length)throw new Error('Usage: feedback ID approved|rejected|revision-requested REVIEWER REASON');
 const index=await read(`${dir}/index.json`,{records:[]});if(!index.records.some(r=>r.id===id))throw new Error('Unknown reference');
 await appendFile(`${dir}/feedback.jsonl`,JSON.stringify({id,decision,reviewer,reason:reason.join(' '),at:new Date().toISOString()})+'\n');console.log('Recorded human feedback; rerun index to publish retrieval set.');
}else if(command==='retrieve'){
 const query=process.argv.slice(3).join(' ').toLowerCase();const index=await read(`${dir}/index.json`,{records:[]});const words=query.match(/[a-z0-9]+/g)||[];
 const results=index.records.filter(r=>r.approvalStatus==='approved').map(r=>({...r,score:words.reduce((n,w)=>n+(`${r.title} ${r.tags.join(' ')}`.toLowerCase().includes(w)?1:0),0)})).filter(r=>r.score>0).sort((a,b)=>b.score-a.score).slice(0,4);
 console.log(JSON.stringify({query,approvalFilter:'approved-only',results,note:results.length?'Use associated blueprint and editable source before generating.':'No approved relevant examples. Do not silently promote pending reconstructions.'},null,2));
}else throw new Error('Unknown command');
