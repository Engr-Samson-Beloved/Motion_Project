require('sucrase/register');
require.extensions['.css']=()=>{};
const assert=require('node:assert/strict');
const {parseMotionPlan,fitPlanToBeats,preserveFocusedRevision,sourceFromPlan}=require('../web/lib/plan.ts');
const {directMotionPlan,balanceReadingTime}=require('../web/lib/direct-plan.ts');
const {applyVisualReview,reviewFrameSamples}=require('../web/lib/visual-review.ts');
const {NEUTRAL}=require('../web/lib/brand.ts');
const {compileComposition}=require('../web/lib/compile.ts');
const {findDirection}=require('../web/lib/direction.ts');
const raw={version:2,title:'Morning light',thesis:'A sunrise becomes the daily ritual',format:'vertical',grammar:'editorial',brandName:'Daybreak',scenes:[
{id:'hook',kind:'type',motion:'stagger',beats:8,kicker:'',headline:'Make room for a brighter morning',detail:'',emphasis:'brighter morning'},
{id:'product',kind:'product',motion:'scale',beats:8,kicker:'',headline:'Coffee for your workday',detail:''},
{id:'choices',kind:'pills',motion:'stagger',beats:6,kicker:'',headline:'A better daily ritual',detail:'',items:['Coffee','Your workday']},
{id:'ending',kind:'emblem',motion:'rise',beats:2,kicker:'',headline:'Make mornings count',detail:''}]};
const parsed=parseMotionPlan(JSON.stringify(raw),[]);const directed=directMotionPlan(parsed,'Premium calm coffee brand',NEUTRAL);assert.equal(directed.subject,'coffee');assert.equal(directed.version,2);
const fitted=balanceReadingTime(fitPlanToBeats(directed,30),120);assert.equal(fitted.scenes.reduce((n,s)=>n+s.beats,0),30);assert.ok(fitted.scenes.at(-1).beats>=4);
const compiled=compileComposition(sourceFromPlan({...fitted,durationInFrames:450},15),NEUTRAL,findDirection('feed'));assert.ok(compiled.ok,compiled.message);
const legacy=parseMotionPlan(JSON.stringify({...raw,version:undefined}),[]);assert.equal(legacy.version,undefined);
for(const value of [{intensity:NaN},{intensity:4},{items:['x'.repeat(33)]},{transition:'fade-to-nothing'},{emphasis:'invented claim'}])assert.throws(()=>parseMotionPlan(JSON.stringify({...raw,scenes:[{...raw.scenes[0],...value},...raw.scenes.slice(1)]}),[]));
const revised=applyVisualReview(fitted,JSON.stringify({scenes:fitted.scenes.map(s=>({id:s.id,layout:s.layout,motion:s.motion,transition:'iris',textTreatment:'mask',tone:'ink',camera:'locked',intensity:.7,headline:'DO NOT CHANGE COPY',beats:99}))}));
assert.deepEqual(revised.scenes.map(s=>[s.headline,s.detail,s.beats,s.items,s.asset]),fitted.scenes.map(s=>[s.headline,s.detail,s.beats,s.items,s.asset]));assert.equal(revised.scenes[0].transition,'iris');
assert.throws(()=>applyVisualReview(fitted,JSON.stringify({scenes:fitted.scenes.map(s=>({...s,intensity:Infinity}))})));
const samples=reviewFrameSamples(fitted,450);assert.ok(samples.length<=6);assert.ok(samples.at(-1)>350);assert.ok(samples.every(f=>f>=0&&f<450));
const longer={...raw,scenes:Array.from({length:8},(_,i)=>({...raw.scenes[i%4],id:`s${i}`}))};assert.ok(reviewFrameSamples(longer,900).at(-1)>800);
const changed={...fitted,scenes:fitted.scenes.map(s=>({...s,headline:'changed'}))};const focused=preserveFocusedRevision(fitted,changed,'Only change scene 2');assert.deepEqual(focused.scenes[0],fitted.scenes[0]);assert.equal(focused.scenes[1].headline,'changed');
console.log('Directed generation: schema, legacy compatibility, duration budget, protected copy/assets, review coverage and sandbox compilation passed.');

assert.throws(()=>directMotionPlan({...parsed,scenes:[{...parsed.scenes[0],headline:"Save 95%"},...parsed.scenes.slice(1)]},"Coffee for offices",NEUTRAL),/number that was not supplied/);
const grounded=directMotionPlan({...parsed,scenes:[{...parsed.scenes[0],items:["Coffee","Async updates"]},...parsed.scenes.slice(1)]},"Coffee for offices",NEUTRAL);assert.deepEqual(grounded.scenes[0].items,["Coffee"]);

const {sceneLayoutBoxes}=require('../web/lib/directed/layout.ts');
for(const [w,h] of [[1080,1920],[1080,1080],[1920,1080]])for(const layout of ['hero','side','poster','detail']){
 const {text:a,art:b}=sceneLayoutBoxes(w,h,layout);
 assert.ok(a.x+a.w<=1&&a.y+a.h<=1&&b.x+b.w<=1&&b.y+b.h<=1,'layout inside frame');
 assert.ok(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y,`${w}x${h} ${layout} subjects must not collide with copy`);
}

const labelled=directMotionPlan({...parsed,scenes:[{...parsed.scenes[0],kind:'diagram',items:['Live handoffs']},...parsed.scenes.slice(1)]},'Explain: Plan, Connect, Move together.',NEUTRAL);assert.deepEqual(labelled.scenes[0].items,['Plan','Connect','Move together']);

const {parseOptionalClarification}=require('../web/lib/concept.ts');
assert.equal(parseOptionalClarification('{}'),null);
assert.equal(parseOptionalClarification(JSON.stringify({clarification:{question:'What colour?',reason:'missing-palette',confidence:1}})),null);
assert.equal(parseOptionalClarification(JSON.stringify({clarification:{question:'What do you offer?',reason:'missing-subject',confidence:.6}})),null);
assert.equal(parseOptionalClarification(JSON.stringify({clarification:{question:'What do you offer?',reason:'missing-subject',confidence:.95}})),'What do you offer?');
const {parseCreativeConcepts}=require('../web/lib/concept.ts');
const directionFixture={name:'Morning',idea:'A cup becomes a sunrise',opening:'A detailed opening action '.repeat(15),sceneArc:'Cup, steam, brand',textTreatment:'Masked editorial words',grammar:'editorial'};
assert.equal(parseCreativeConcepts(JSON.stringify({concepts:[directionFixture,{...directionFixture,name:'Ritual',grammar:'illustrated'}]}))[0].opening,directionFixture.opening.trim());
assert.equal(parseCreativeConcepts(JSON.stringify({concepts:[{...directionFixture,opening:undefined},{...directionFixture,grammar:'illustrated'}]}))[0].opening,directionFixture.sceneArc);
