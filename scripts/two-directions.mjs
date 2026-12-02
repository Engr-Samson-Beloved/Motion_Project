import { mkdir, readFile, writeFile } from "node:fs/promises";
import { transform } from "sucrase";
import { loadEnv } from "vite";

const env = loadEnv("development", process.cwd(), "FREEMODEL_");
const key = env.FREEMODEL_ACTIVE_API_KEY || env.FREEMODEL_API_KEY;
if (!key) throw new Error("FreeModel key missing");

const source = await readFile("web/lib/plan.ts", "utf8");
const js = transform(source, { transforms: ["typescript"] }).code;
const planner = await import(`data:text/javascript;base64,${Buffer.from(js).toString("base64")}`);
await mkdir("out/two-directions", { recursive: true });

const baseBrief = "Create a 15-second vertical motion design for fictional Nigerian coffee brand Daybreak. Offer: freshly roasted coffee delivered to offices. Opening copy: Wake up your workday. Closing copy: Daybreak. Make mornings count. Use no photos, no invented claims, links, or contact details. Exactly 30 beats at 120 BPM.";
const directions = [
  ["Kinetic", "Design a bold, energetic launch film. Use the kinetic grammar, sharp orange-and-espresso contrast, fast staggered words, decisive slam transitions, oversized type, and a coffee-bean-to-sunrise visual metaphor. It must feel lively and social-first."],
  ["Editorial", "Design a calm, premium editorial film. Use the editorial grammar, a cream-and-deep-brown palette, generous negative space, restrained serif-style composition, slow elegant rises and drifts, and a coffee-ring-at-dawn visual metaphor. It must feel composed and cinematic, not social-first."],
];

const ask = async (prompt) => {
  const response = await fetch("https://freemodel.in/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: env.FREEMODEL_BEST_MODEL || "gpt-6.2-astra",
      max_tokens: 3500,
      response_format: { type: "json_object" },
      messages: [{ role: "system", content: planner.planSystemPrompt }, { role: "user", content: prompt }],
    }),
    signal: AbortSignal.timeout(180000),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || `Request failed (${response.status})`);
  return { text: data.choices?.[0]?.message?.content || "", usage: data.usage };
};

for (const [label, direction] of directions) {
  const start = Date.now();
  const first = await ask(`${baseBrief}\n\n${direction}`);
  let plan;
  try {
    plan = planner.parseMotionPlan(first.text, []);
  } catch (error) {
    const repaired = await ask(`Repair this into the exact required JSON only. Preserve the stated visual direction and all supplied copy. Do not invent facts, assets, links, or contact details.\n\nValidation problem: ${error.message}\n\nCandidate:\n${first.text}`);
    plan = planner.parseMotionPlan(repaired.text, []);
    first.usage = { initial: first.usage, repair: repaired.usage };
  }
  plan = planner.fitPlanToBeats(plan, 30);
  plan.durationInFrames = 450;
  await writeFile(`out/two-directions/${label}.json`, JSON.stringify(plan, null, 2));
  await writeFile(`out/two-directions/${label}-usage.json`, JSON.stringify({ seconds: (Date.now() - start) / 1000, usage: first.usage }, null, 2));
  console.log(`${label} plan ready`);
}
