/** Renders the actual application StoryFilm path. Fixtures are labelled; AI outputs stay separate. */
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {spawn} from 'node:child_process';
import path from 'node:path';
const require=createRequire(import.meta.url);require('sucrase/register');
const {directMotionPlan,balanceReadingTime}=require('../web/lib/direct-plan.ts');
const {NEUTRAL}=require('../web/lib/brand.ts');
await mkdir('outputs/customer-generation',{recursive:true});
const fixtures=[
 ['coffee',{title:'Daybreak',brandName:'Daybreak',thesis:'A cup becomes the start of the workday',format:'vertical',grammar:'kinetic',subject:'coffee',motif:'food',scenes:[
 {id:'hook',kind:'type',headline:'Wake up your workday',emphasis:'Wake up',motion:'stagger',tone:'accent',beats:6},
 {id:'cup',kind:'product',headline:'Freshly roasted coffee',detail:'Delivered to offices.',motion:'scale',tone:'base',beats:9},
 {id:'ritual',kind:'pills',headline:'Make mornings count',items:['Freshly roasted','Delivered to offices'],motion:'stagger',tone:'base',beats:7},
 {id:'brand',kind:'emblem',headline:'Daybreak',detail:'Make mornings count.',motion:'rise',tone:'ink',beats:8}]}],
 ['beauty',{title:'Stillwater',brandName:'Stillwater',thesis:'A quiet ritual expressed as a single sculptural object',format:'square',grammar:'editorial',subject:'bottle',motif:'beauty',scenes:[
 {id:'quiet',kind:'type',headline:'Make space for your ritual',emphasis:'your ritual',motion:'rise',beats:7},
 {id:'bottle',kind:'product',headline:'A quieter kind of skincare',detail:'Stillwater facial serum.',motion:'drift',beats:9},
 {id:'ritual',kind:'pills',headline:'Your daily moment',items:['A quiet ritual','Stillwater'],motion:'stagger',beats:6},
 {id:'identity',kind:'emblem',headline:'Stillwater',detail:'Make space for your ritual.',motion:'scale',beats:8}]}],
 ['software',{title:'Relay',brandName:'Relay',thesis:'Separate actions connect into one clear next step',format:'wide',grammar:'illustrated',subject:'device',motif:'software',scenes:[
 {id:'hook',kind:'type',headline:'Bring the next step into focus',emphasis:'next step',motion:'stagger',beats:7},
 {id:'product',kind:'product',headline:'A place to plan together',detail:'Relay · team planning.',motion:'scale',beats:8},
 {id:'connect',kind:'diagram',headline:'Move together',items:['Plan','Connect','Move together'],motion:'wipe',beats:7},
 {id:'brand',kind:'emblem',headline:'Relay',detail:'Bring the next step into focus.',motion:'rise',tone:'ink',beats:8}]}]
];
const compositions=[];
for(const [id,fixture] of fixtures){
 let plan,origin;
 try{const source=JSON.parse(await readFile(`outputs/customer-generation/${id}.json`));const provenance=JSON.parse(await readFile(`outputs/customer-generation/${id}-provenance.json`));plan=directMotionPlan(source,provenance.brief,NEUTRAL);origin='live AI plan with grounded label filtering';}catch{plan=balanceReadingTime(directMotionPlan({...fixture,scenes:fixture.scenes.map(s=>({kicker:'',detail:'',...s}))},`${fixture.thesis} ${fixture.scenes.map(s=>`${s.headline} ${s.detail||""} ${(s.items||[]).join(" ")}`).join(" ")}`,NEUTRAL),120);origin='manual renderer fixture; no successful live AI response claimed';}
 plan.durationInFrames=450;await writeFile(`outputs/customer-generation/${id}-render-plan.json`,JSON.stringify({origin,plan},null,2));
 compositions.push({id,plan});
}
const root=process.cwd();const source=`import {registerRoot,Composition} from 'remotion';import type {MotionPlan} from ${JSON.stringify(path.join(root,'web/lib/plan'))};import {makeStoryModule} from ${JSON.stringify(path.join(root,'web/lib/story'))};import {NEUTRAL} from ${JSON.stringify(path.join(root,'web/lib/brand'))};import {findDirection} from ${JSON.stringify(path.join(root,'web/lib/direction'))};const cases:{id:string;plan:MotionPlan}[]=${JSON.stringify(compositions)};const {StoryFilm}=makeStoryModule(NEUTRAL,findDirection('feed'),{});registerRoot(()=> <>{cases.map(c=><Composition key={c.id} id={c.id} component={StoryFilm} defaultProps={{plan:c.plan}} width={c.plan.format==='wide'?1920:1080} height={c.plan.format==='vertical'?1920:1080} fps={30} durationInFrames={450}/>)}</>);`;
await writeFile('outputs/customer-generation/preview-entry.tsx',source);
const run=args=>new Promise((resolve,reject)=>{const child=spawn('node_modules/.bin/remotion',args,{stdio:['ignore','pipe','pipe']});let tail='';child.stdout.on('data',x=>tail=(tail+x).slice(-2500));child.stderr.on('data',x=>tail=(tail+x).slice(-2500));child.on('error',reject);child.on('exit',code=>code===0?resolve():reject(Error(tail)));});
for(const {id} of compositions){if(process.argv.length>2&&!process.argv.slice(2).includes(id))continue;console.log(id,'rendering customer compositor');await run(['render','outputs/customer-generation/preview-entry.tsx',id,`outputs/customer-generation/${id}.mp4`,'--scale=.5','--crf=18','--concurrency=2','--log=error']);console.log(id,'rendered');}
