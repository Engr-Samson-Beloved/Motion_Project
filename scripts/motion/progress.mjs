import {readFile,readdir,writeFile,stat} from 'node:fs/promises';
const exists=async p=>Boolean(await stat(p).catch(()=>null));
const rows=[];
for(const id of ['6577','6578','6579','6580','6581','6582']){
 const dir=`motion-intelligence/analysis/IMG_${id}`;let render={};try{render=JSON.parse(await readFile(`motion-intelligence/evaluations/Reference${id}-render.json`));}catch{}
 rows.push({id:`IMG_${id}`,evidence:await exists(`${dir}/metadata.json`),blueprint:await exists(`motion-intelligence/blueprints/IMG_${id}.json`),modelReview:await exists(`${dir}/gemini.json`),ocr:await exists(`${dir}/ocr.json`),render:render.status||'pending',renderScale:render.scale,comparison:await exists(`outputs/comparisons/IMG_${id}/side-by-side.mp4`),evaluation:await exists(`motion-intelligence/evaluations/IMG_${id}-quality.json`),humanApproval:'pending'});
}
await writeFile('motion-intelligence/progress.json',JSON.stringify({updated:new Date().toISOString(),references:rows},null,2));console.table(rows);
