import {execFileSync} from 'node:child_process';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
await mkdir('outputs/checks',{recursive:true});const results=[];
for(const [id,frame] of [['Reference6579',50],['Reference6580',600]]){
 const hashes=[];
 for(const take of [1,2]){const path=`outputs/checks/${id}-${take}.png`;execFileSync('node_modules/.bin/remotion',['still',id,path,`--frame=${frame}`,'--scale=.5','--log=error'],{stdio:'pipe'});hashes.push(createHash('sha256').update(await readFile(path)).digest('hex'));}
 results.push({id,frame,hashes,identical:hashes[0]===hashes[1]});
}
await writeFile('motion-intelligence/evaluations/determinism.json',JSON.stringify(results,null,2));console.log(results.map(r=>({id:r.id,frame:r.frame,identical:r.identical})));
