require("sucrase/register");
require.extensions[".css"] = () => {};
const assert = require("node:assert/strict");
const {parseMotionPlan, fitPlanToBeats, mergePlanContinuation, recommendedSceneCount, requestedBeats, sourceFromPlan} = require("../web/lib/plan.ts");
const {parseCreativeConcepts} = require("../web/lib/concept.ts");
const {compileComposition} = require("../web/lib/compile.ts");
const {NEUTRAL} = require("../web/lib/brand.ts");
const {findDirection} = require("../web/lib/direction.ts");

const input = JSON.stringify({title:"Launch",thesis:"One signal becoming a network",format:"vertical",scenes:[
  {id:"hook",kind:"type",motion:"rise",beats:4,kicker:"Start",headline:"A better way",detail:"Find your people."},
  {id:"connect",kind:"signal",motion:"wipe",beats:6,kicker:"Connect",headline:"Move together",detail:"A clear next step."},
]});
const parsed = parseMotionPlan(input, []);
assert.equal(parsed.scenes.length, 2);
assert.equal(recommendedSceneCount("Create a 15-second brand video for a pottery studio"), 4);
assert.equal(recommendedSceneCount("Make a short video for my coffee shop"), 5);
assert.equal(recommendedSceneCount("Scene 1: the product. Scene 2: a customer. Scene 3: the invitation."), 3);
assert.equal(mergePlanContinuation('{"title":"Launch","scenes":[', '{"id":"hook"}]}'), '{"title":"Launch","scenes":[{"id":"hook"}]}');
assert.equal(mergePlanContinuation('{"title":"Old","scenes":', '{"title":"New","scenes":[]}'), '{"title":"New","scenes":[]}');
assert.equal(mergePlanContinuation('{"concepts":[{"name":"Partial"', '{"concepts":[{"name":"Complete"}]}'), '{"concepts":[{"name":"Complete"}]}');
assert.equal(parseCreativeConcepts(JSON.stringify({concepts:[
  {name:"Quiet Ritual",idea:"A copper line reveals the product in warm shadow.",opening:"A copper line traces a cup rim.",sceneArc:"A line forms the cup, becomes steam, then resolves into the brand name.",textTreatment:"Words settle along the moving line.",grammar:"illustrated"},
  {name:"Morning Type",idea:"Large editorial words create a calm visual rhythm.",opening:"A single word arrives with a slow ink spread.",sceneArc:"A promise expands into a quiet invitation and brand sign-off.",textTreatment:"Words scale in with generous pauses.",grammar:"editorial"},
]})).length,2);
assert.equal(requestedBeats("a 10-second vertical reel", 120), 20);
const fitted = fitPlanToBeats(parsed, 20);
assert.equal(fitted.scenes.reduce((sum, scene) => sum + scene.beats, 0), 20);
assert.match(sourceFromPlan(fitted, 15), /durationInFrames:300/);
const compiled = compileComposition(sourceFromPlan(fitted, 15), NEUTRAL, findDirection("feed"));
assert.equal(compiled.ok, true, compiled.ok ? "" : compiled.message);
assert.throws(() => parseMotionPlan(input.replace('"kind":"signal"','"kind":"image"'), []), /attached asset/);
assert.throws(() => parseMotionPlan(input.replace('"id":"connect"','"id":"hook"'), []), /repeated/);
assert.throws(() => parseMotionPlan(input, [], 3), /exactly 3 scenes/);
console.log("check-plan: validation, timing, and source generation passed.");
