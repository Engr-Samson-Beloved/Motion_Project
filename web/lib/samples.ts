import type {MotionPlan} from "./plan";
import type {DirectionId} from "./direction";

export type VideoSample = {
  id: string;
  title: string;
  goal: string;
  mood: string;
  description: string;
  direction: DirectionId;
  plan: MotionPlan;
};

export const VIDEO_SAMPLES: readonly VideoSample[] = [
  {id:"problem-solution",title:"From problem to possibility",goal:"Explain a product",mood:"Clear and confident",description:"Show the everyday frustration, then reveal a simpler way.",direction:"product",plan:{title:"From problem to possibility",thesis:"A scattered day resolves into one clear path",format:"vertical",scenes:[
    {id:"problem",kind:"split",motion:"drift",beats:7,kicker:"THE PROBLEM",headline:"Too many steps.",detail:"The old way asks too much."},
    {id:"turn",kind:"signal",motion:"wipe",beats:7,kicker:"THE TURN",headline:"One better way.",detail:"Everything begins to connect."},
    {id:"solution",kind:"stack",motion:"scale",beats:8,kicker:"THE SOLUTION",headline:"Make room for easy.",detail:"Your product brings the pieces together."},
    {id:"action",kind:"type",motion:"rise",beats:8,kicker:"YOUR NEXT STEP",headline:"Get started today.",detail:"A clear ending your audience can act on."}
  ]}},
  {id:"feature-tour",title:"A product in three moments",goal:"Show features",mood:"Precise and modern",description:"A fast, readable tour of what the product helps people do.",direction:"product",plan:{title:"A product in three moments",thesis:"Three actions, one simpler experience",format:"vertical",scenes:[
    {id:"opening",kind:"type",motion:"wipe",beats:6,kicker:"INTRODUCING",headline:"Meet a simpler way.",detail:"Put the main benefit first."},
    {id:"first",kind:"stack",motion:"rise",beats:8,kicker:"01 / DISCOVER",headline:"Find what matters.",detail:"Show the first useful action."},
    {id:"second",kind:"split",motion:"drift",beats:8,kicker:"02 / DO",headline:"Move with confidence.",detail:"Show the second useful action."},
    {id:"third",kind:"signal",motion:"wipe",beats:8,kicker:"03 / GROW",headline:"See what changes.",detail:"End with a concrete outcome."}
  ]}},
  {id:"before-after",title:"The before and after",goal:"Show a transformation",mood:"Bold and direct",description:"Make the contrast obvious before explaining how it happens.",direction:"feed",plan:{title:"The before and after",thesis:"From friction to flow",format:"vertical",scenes:[
    {id:"before",kind:"split",motion:"drift",beats:8,kicker:"BEFORE",headline:"The hard way.",detail:"Name the problem your audience knows."},
    {id:"shift",kind:"orbit",motion:"scale",beats:7,kicker:"THEN",headline:"Something changes.",detail:"Introduce the new approach."},
    {id:"after",kind:"stack",motion:"rise",beats:8,kicker:"AFTER",headline:"The easier way.",detail:"Show the real result."},
    {id:"next",kind:"type",motion:"wipe",beats:7,kicker:"YOUR TURN",headline:"Try it for yourself.",detail:"Give viewers one next step."}
  ]}},
  {id:"one-big-idea",title:"One big idea",goal:"Introduce a brand",mood:"Cinematic and calm",description:"Build anticipation around a single memorable promise.",direction:"documentary",plan:{title:"One big idea",thesis:"One idea grows into a whole new world",format:"vertical",scenes:[
    {id:"seed",kind:"orbit",motion:"scale",beats:7,kicker:"IT STARTS HERE",headline:"A different idea.",detail:"Make the promise tangible."},
    {id:"expand",kind:"signal",motion:"drift",beats:8,kicker:"THE POSSIBILITIES",headline:"More becomes possible.",detail:"Reveal the world around it."},
    {id:"proof",kind:"stack",motion:"rise",beats:8,kicker:"WHY IT MATTERS",headline:"Built around you.",detail:"Connect the promise to people."},
    {id:"close",kind:"type",motion:"wipe",beats:7,kicker:"THE INVITATION",headline:"Come see what is next.",detail:"Hold the last message."}
  ]}},
  {id:"launch",title:"The launch announcement",goal:"Launch something",mood:"Energetic and bright",description:"A sharp hook, an escalating reveal, and a clear invitation.",direction:"feed",plan:{title:"The launch announcement",thesis:"Small signals build to one big reveal",format:"vertical",scenes:[
    {id:"hook",kind:"type",motion:"slam",beats:5,kicker:"SOMETHING NEW",headline:"It starts now.",detail:"Catch attention immediately."},
    {id:"build",kind:"signal",motion:"wipe",beats:7,kicker:"THE BUILD",headline:"Made for what is next.",detail:"Give the idea momentum."},
    {id:"reveal",kind:"stack",motion:"stagger",beats:9,kicker:"THE REVEAL",headline:"Meet the new way.",detail:"Show what has arrived."},
    {id:"action",kind:"orbit",motion:"scale",beats:9,kicker:"JOIN IN",headline:"Explore it today.",detail:"Make the next action unmistakable."}
  ]}},
  {id:"trust",title:"Why people choose us",goal:"Build trust",mood:"Warm and assured",description:"Lead with a human need, explain the approach, then invite action.",direction:"documentary",plan:{title:"Why people choose us",thesis:"A human need finds a dependable answer",format:"vertical",scenes:[
    {id:"need",kind:"type",motion:"rise",beats:8,kicker:"WHAT MATTERS",headline:"The little things matter.",detail:"Begin with the audience."},
    {id:"approach",kind:"split",motion:"drift",beats:8,kicker:"OUR APPROACH",headline:"Care in every step.",detail:"Show the way you work."},
    {id:"result",kind:"signal",motion:"wipe",beats:7,kicker:"THE DIFFERENCE",headline:"Feel the difference.",detail:"Use a real, supported benefit."},
    {id:"invite",kind:"stack",motion:"scale",beats:7,kicker:"GET TO KNOW US",headline:"Let's begin.",detail:"End with one clear invitation."}
  ]}},
];

export const findVideoSample = (id: string | null) => VIDEO_SAMPLES.find((sample) => sample.id === id);
