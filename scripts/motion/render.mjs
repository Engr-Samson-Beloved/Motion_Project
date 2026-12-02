/** Serial resumable render driver. Source hash prevents stale cache hits. */
import {spawn,execFileSync} from 'node:child_process';
import {mkdir,readFile,writeFile,stat,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const force=process.argv.includes('--force'),scale=process.argv.includes('--preview')?.5:1;
const selected=process.argv.filter(x=>/^Reference\d+$|^LumaCommercial$/.test(x));
const ids=selected.length?selected:['Reference6577','Reference6578','Reference6579','Reference6580','Reference6581','Reference6582','LumaCommercial'];
await mkdir('outputs/reconstructions',{recursive:true});await mkdir('outputs/generalization',{recursive:true});
const hash=createHash('sha256');
const digest=async dir=>{for(const entry of (await readdir(dir,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){const p=`${dir}/${entry.name}`;if(entry.isDirectory())await digest(p);else{hash.update(p);hash.update(await readFile(p));}}};
for(const dir of ['src/motion-components','src/reference-compositions','src/generated-compositions','public/motion-intelligence'])await digest(dir);
hash.update(await readFile('src/registry.ts'));hash.update(String(scale));const fingerprint=hash.digest('hex');
const run=(cmd,args)=>new Promise((resolve,reject)=>{const p=spawn(cmd,args,{stdio:['ignore','pipe','pipe']});let tail='';p.stdout.on('data',b=>{tail=(tail+b).slice(-3000)});p.stderr.on('data',b=>{tail=(tail+b).slice(-3000)});p.on('error',reject);p.on('exit',code=>code===0?resolve():reject(new Error(tail)));});
for(const id of ids){
 const path=`outputs/${id==='LumaCommercial'?'generalization':'reconstructions'}/${id}.mp4`;const state=`motion-intelligence/evaluations/${id}-render.json`;
 let prior;try{prior=JSON.parse(await readFile(state));}catch{}
 if(!force&&prior?.status==='rendered'&&prior.fingerprint===fingerprint&&(await stat(path).catch(()=>null))?.size>1000){console.log(id,'cached');continue;}
 const started=new Date().toISOString();await writeFile(state,JSON.stringify({id,status:'rendering',started,path,fingerprint},null,2));console.log(id,'rendering');
 try{
  await run('node_modules/.bin/remotion',['render',id,path,`--scale=${scale}`,'--crf=18','--concurrency=2','--log=error']);
  const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',path]));const video=probe.streams.find(s=>s.codec_type==='video');
  await writeFile(state,JSON.stringify({id,status:'rendered',started,completed:new Date().toISOString(),path,fingerprint,scale,width:video.width,height:video.height,frames:Number(video.nb_frames),duration:Number(probe.format.duration),quality:scale===1?'full-resolution render':'review preview'},null,2));console.log(id,'rendered');
 }catch(e){await writeFile(state,JSON.stringify({id,status:'failed',started,fingerprint,error:String(e).slice(-3000)},null,2));console.log(id,'FAILED',String(e).slice(-1000));}
}
