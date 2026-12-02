import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {transform} from 'sucrase';
let count=0;
for(const file of (await readdir('motion-intelligence/blueprints')).filter(x=>x.endsWith('.json'))){
 const b=JSON.parse(await readFile(`motion-intelligence/blueprints/${file}`));if(!b.metadata)continue;
 assert.equal(b.scenes[0].start,0);let previous=0;
 for(const s of b.scenes){assert.ok(Math.abs(s.start-previous)<1/30,`${b.id} has a gap at ${previous}`);assert.ok(s.end>s.start);assert.ok(s.layers.length>=3);assert.ok(s.evidence.frameRange[1]>=s.evidence.frameRange[0]);previous=s.end;}
 assert.ok(Math.abs(previous-b.metadata.duration)<1/30);assert.equal(b.approvalStatus,'pending-human-review');count++;
 const id=`Reference${b.id.slice(-4)}`;const path=`outputs/reconstructions/${id}.mp4`;
 if(await stat(path).catch(()=>null)){
  const p=JSON.parse(execFileSync('ffprobe',['-v','error','-show_format','-show_streams','-of','json',path]));const v=p.streams.find(s=>s.codec_type==='video');assert.equal(v.avg_frame_rate,'30/1');assert.ok(Math.abs(+p.format.duration-b.metadata.duration)<.12);assert.ok(p.streams.some(s=>s.codec_type==='audio'));
 }
}
assert.equal(count,6);
const source=transform(await readFile('web/lib/reference-memory.ts','utf8'),{transforms:['typescript']}).code;const memory=await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`);
assert.equal(memory.referenceMemoryPrompt('nonexistent-query-789'), '');
console.log('Validated six continuous blueprints, available render metadata, and empty unmatched retrieval.');
