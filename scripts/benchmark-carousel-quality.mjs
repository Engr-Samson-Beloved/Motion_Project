import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";

const require = createRequire(import.meta.url);
require("sucrase/register");
const React = require("react");
globalThis.React = React;
const { renderToStaticMarkup } = require("react-dom/server");
const {
  creativeDirectionsSystem,
  creativeDirectionStyle,
  carouselCardBackground,
  enrichedCarouselSystem,
  enrichPlan,
  factualWarnings,
  inferBrandPalette,
  inferCarouselStyle,
  styleBlock,
} = require("../web/lib/carousel-design.ts");
const { CarouselCard, cardLayout } = require("../web/carousel/Card.tsx");
const { pictureLayout } = require("../web/carousel/PictureCard.tsx");
const { carouselPrompt, parseCarousel } = require("../web/lib/carousel.ts");
const { NEUTRAL } = require("../web/lib/brand.ts");
import { measureSceneDiversity } from "./carousel-quality-metrics.mjs";

const cases = [
  {
    id: "coffee-picture",
    count: 5,
    mode: "picture",
    brief: "I run a small coffee roaster. Make a 5-card picture-led carousel about the first coffee of a busy morning. No photos or brand assets. Keep claims grounded and end with an invitation to explore the blend.",
  },
  {
    id: "ceramics-text",
    count: 5,
    mode: "text",
    brief: "Create a 5-card text-led story for a ceramics brand: clay becomes a blue bowl, then finds a place at dinner. No claims or made-up details.",
  },
  {
    id: "tutoring-story",
    count: 3,
    mode: "story",
    brief: "Create a 3-card story for a neighbourhood tutoring service: a student feels stuck, asks a better question, and finds a next step. No guaranteed results.",
  },
  {
    id: "florist-picture",
    count: 3,
    mode: "picture",
    brief: "Make a quiet 3-card picture-led carousel for a florist: one bud, a flower opening, then a small bunch in a simple vase. No prices or claims.",
  },
  {
    id: "bicycle-story",
    count: 3,
    mode: "story",
    brief: "Create a 3-card story for a bicycle workshop: a commuter arrives with a bike, looks over its chain with a mechanic, then sets off along a quiet street. No repair, safety, or performance claims.",
  },
];

const option = (name, fallback) => {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
};
const help = process.argv.includes("--help") || process.argv.includes("-h");
if (help) {
  console.log(
    "Usage: npm run bench:carousel -- [--case coffee-picture|ceramics-text|tutoring-story|florist-picture|bicycle-story] [--effort good|better|best] [--timeout-ms milliseconds] [--all] [--url http://127.0.0.1:5173]",
  );
  console.log("Runs one synthetic prompt by default. It never retries a timed-out request.");
  process.exit(0);
}

const baseUrl = (option("--url", process.env.CAROUSEL_BENCHMARK_URL || "http://127.0.0.1:5173")).replace(/\/$/, "");
const selectedId = option("--case", "coffee-picture");
const effort = option("--effort", "good");
if (!["good", "better", "best"].includes(effort)) {
  console.error(`Unknown effort: ${effort}. Choose good, better, or best.`);
  process.exit(2);
}
const defaultTimeoutMs = { good: 110_000, better: 210_000, best: 210_000 }[effort];
const timeoutMs = Number(option("--timeout-ms", String(defaultTimeoutMs)));
if (!Number.isFinite(timeoutMs) || timeoutMs < 5_000 || timeoutMs > 240_000) {
  console.error("Benchmark timeout must be between 5000 and 240000 milliseconds.");
  process.exit(2);
}
const selectedCases = process.argv.includes("--all")
  ? cases
  : cases.filter((item) => item.id === selectedId);
if (!selectedCases.length) {
  console.error(`Unknown case: ${selectedId}`);
  process.exit(2);
}

const readEvents = async (body) => {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let output = "";
  let usage = null;
  let finishReason = null;
  let doneMarkerReceived = false;
  let error = "";
  let errorCode = "";
  let streamInterruption = "";
  const consume = (line) => {
    if (!line.startsWith("data: ")) return;
    const data = line.slice(6).trim();
    if (!data) return;
    if (data === "[DONE]") {
      doneMarkerReceived = true;
      return;
    }
    try {
      const event = JSON.parse(data);
      if (event.error) {
        error = String(event.error.message || "Provider stream returned an error.");
        errorCode = String(event.error.code || "");
      }
      output += event.choices?.[0]?.delta?.content || "";
      if (event.choices?.[0]?.finish_reason)
        finishReason = event.choices[0].finish_reason;
      if (event.usage) usage = event.usage;
    } catch {
      // Ignore malformed provider-specific events while keeping the stream readable.
    }
  };
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";
      for (const line of lines) consume(line);
    }
  } catch (caught) {
    streamInterruption = String(caught?.message || "The response stream ended unexpectedly.");
  }
  if (buffer.trim()) consume(buffer);
  return {
    output,
    usage,
    error,
    errorCode,
    streamInterruption,
    complete: doneMarkerReceived && finishReason === "stop" && !error,
  };
};
const uniqueSceneCount = (direction) => {
  const scenes = direction.scenes.map((scene) =>
    scene.visualDescription.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(),
  );
  return new Set(scenes).size;
};
const safeName = (value) => value.replace(/[^a-z0-9-]+/gi, "-").replace(/^-+|-+$/g, "").toLowerCase();

let configuration;
try {
  const response = await fetch(`${baseUrl}/api/ai`, { signal: AbortSignal.timeout(5000) });
  configuration = response.ok ? await response.json() : { available: false };
} catch {
  console.error(`Cannot reach ${baseUrl}/api/ai. Start the local app first.`);
  process.exit(1);
}
if (!configuration.available) {
  console.error("Included AI is not configured. No generation request was sent.");
  process.exit(1);
}

const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
const outputDirectory = `reports/carousel-quality/runs/${timestamp}`;
await mkdir(outputDirectory, { recursive: true });
let failures = 0;

for (const item of selectedCases) {
  const paletteBase = {
    ...NEUTRAL,
    ground: "#f4ecdc",
    ink: "#382e26",
    muted: "#75695b",
    accent: "#b68449",
    line: "#ded3c2",
  };
  const style = inferCarouselStyle(item.brief, item.mode);
  const brand = inferBrandPalette(item.brief, paletteBase);
  const system = `${enrichedCarouselSystem}\n${creativeDirectionsSystem}`;
  const prompt = carouselPrompt(item.brief, item.count, item.mode, style, brand);
  const context = `\nShared visual style: ${styleBlock(style, brand)}\nInspiration analysis: none supplied\nAssets: []. Give adjacent cards different layouts; use an asymmetric editorial composition somewhere in the set. Format: portrait.`;
  const startedAt = Date.now();
  console.log(`Requesting ${item.id} once at ${effort} effort…`);
  let report = {
    id: item.id,
    date: new Date().toISOString(),
    provider: configuration.provider,
    configuredDefaultModel: configuration.model,
    effort,
    clientTimeoutMs: timeoutMs,
    brief: item.brief,
    requestedCardCount: item.count,
    requestedMode: item.mode,
    requestedStyle: style,
    serverTimeoutMs: null,
    requestId: null,
    usage: null,
    automaticRetryAttempted: false,
  };
  try {
    const response = await fetch(`${baseUrl}/api/ai`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        system,
        prompt: prompt + context,
        task: "planning",
        maxTokens: item.count === 5 ? 4400 : 3200,
        effort,
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    report.httpStatus = response.status;
    report.responseHeadersMs = Date.now() - startedAt;
    report.serverTimeoutMs = Number(response.headers.get("x-ai-timeout-ms")) || null;
    report.requestId = response.headers.get("x-ai-request-id") || null;
    report.model = response.headers.get("x-ai-model") || null;
    report.fallbackProvider = response.headers.get("x-ai-fallback") || null;
    report.fallbackModel = response.headers.get("x-ai-fallback-model") || null;
    if (!response.ok || !response.body) {
      const error = await response.json().catch(() => ({}));
      report.completedOutputReceived = false;
      report.usageReceiptReceived = false;
      report.providerProcessingStatus = response.status >= 500 ? "unknown" : "failed";
      report.error = String(error.error?.message || `HTTP ${response.status}`).slice(0, 300);
      failures += 1;
    } else {
      const result = await readEvents(response.body);
      report.usage = result.usage;
      report.model = result.usage?.model || report.model;
      report.usageReceiptReceived = Boolean(result.usage);
      report.completedOutputReceived = result.complete && Boolean(result.output.trim());
      report.providerProcessingStatus = report.completedOutputReceived ? "completed" : "unknown";
      if (result.output.trim()) {
        const outputPath = `${outputDirectory}/${safeName(item.id)}-${result.complete ? "response" : "partial"}.txt`;
        await writeFile(outputPath, result.output);
        if (result.complete) {
          report.rawOutputPath = outputPath;
          report.rawCharacters = result.output.length;
        } else {
          report.partialOutputPath = outputPath;
          report.partialCharacters = result.output.length;
        }
      }
      if (result.error) {
        const error = new Error(result.error);
        error.code = result.errorCode;
        throw error;
      }
      if (result.streamInterruption)
        throw new Error(`The response stream was interrupted: ${result.streamInterruption}`);
      if (!result.complete) throw new Error("The provider stream closed without a complete stop marker.");
      if (!result.output.trim()) throw new Error("No complete response body was returned.");
      const plan = enrichPlan(parseCarousel(result.output, item.count, item.mode, style, "portrait"), item.brief, item.mode, []);
      const planPath = `${outputDirectory}/${item.id}.json`;
      await writeFile(planPath, JSON.stringify(plan, null, 2));
      report.schemaValidation = "passed";
      report.cardCount = plan.cards.length;
      report.directionCount = plan.creativeDirections?.length || 0;
      report.directionSceneCounts = plan.creativeDirections?.map((direction) => direction.scenes.length) || [];
      report.directionFindings = plan.creativeDirections?.map((direction) => {
        const selected = { ...plan, selectedDirectionId: direction.id };
        const directionStyle = creativeDirectionStyle(style, direction.visualApproach, item.brief);
        const backgrounds = plan.cards.map((_, index) =>
          carouselCardBackground(brand, directionStyle, index, direction.visualApproach, `${plan.brandName}|${plan.title}|${plan.motif}|${plan.cards.map((card) => card.headline).join("|")}`),
        );
        const layouts = plan.cards.map((_, index) => {
          const styledPlan = { ...selected, style: directionStyle };
          return item.mode === "picture" || item.mode === "information"
            ? pictureLayout(styledPlan, index).variant
            : cardLayout(styledPlan, index).layout;
        });
        const overflowCards = plan.cards.flatMap((_, index) =>
          cardLayout({ ...selected, style: directionStyle }, index).overflow
            ? [index + 1]
            : [],
        );
        return {
          name: direction.name,
          approach: direction.visualApproach,
          style: directionStyle,
          uniqueSceneDescriptions: uniqueSceneCount(direction),
          sceneDiversity: measureSceneDiversity(
            direction.scenes.map((scene) => scene.visualDescription),
          ),
          distinctLayouts: new Set(layouts).size,
          distinctBackgrounds: new Set(backgrounds).size,
          overflowCards,
        };
      }) || [];
      report.factualWarnings = factualWarnings(plan, item.brief);
      const svgWidth = 1080;
      const scale = 0.16;
      const cardWidth = 1080 * scale;
      const cardHeight = 1350 * scale;
      const rowHeight = cardHeight + 36;
      const fragments = [`<rect width="${svgWidth}" height="${rowHeight * plan.creativeDirections.length + 12}" fill="#e8e3da"/>`];
      plan.creativeDirections?.forEach((direction, row) => {
        const directionStyle = creativeDirectionStyle(style, direction.visualApproach, item.brief);
        const directionPlan = { ...plan, style: directionStyle, selectedDirectionId: direction.id };
        fragments.push(`<text x="20" y="${row * rowHeight + 18}" font-family="Arial,sans-serif" font-size="13" fill="#18241e">${direction.name} · ${direction.visualApproach} · ${directionStyle}</text>`);
        directionPlan.cards.forEach((_, index) => {
          const markup = renderToStaticMarkup(React.createElement(CarouselCard, { plan: directionPlan, brand, index, media: [] }));
          const x = 20 + index * (cardWidth + 14);
          fragments.push(`<g transform="translate(${x} ${row * rowHeight + 25}) scale(${scale})">${markup}</g>`);
        });
      });
      const previewPath = `${outputDirectory}/${item.id}-preview.svg`;
      const previewHeight = rowHeight * (plan.creativeDirections?.length || 0) + 12;
      await writeFile(previewPath, `<svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${previewHeight}" viewBox="0 0 ${svgWidth} ${previewHeight}">${fragments.join("")}</svg>`);
      report.planPath = planPath;
      report.previewPath = previewPath;
      report.validation = "passed";
    }
    report.elapsedMs = Date.now() - startedAt;
  } catch (error) {
    report.elapsedMs = Date.now() - startedAt;
    report.validation = "failed";
    report.providerProcessingStatus = report.completedOutputReceived
      ? "completed"
      : report.httpStatus === undefined || report.httpStatus >= 500 || report.httpStatus === 200
        ? "unknown"
        : "failed";
    const message = String(error?.message || "Unknown generation error");
    report.serverTimedOut = error?.code === "upstream_timeout";
    report.clientTimedOut =
      !report.serverTimedOut &&
      (error?.name === "TimeoutError" || /aborted due to timeout/i.test(message)) &&
      report.elapsedMs >= timeoutMs - 2_000;
    report.error = report.serverTimedOut
      ? message.slice(0, 300)
      : report.clientTimedOut
      ? `Benchmark client timed out after ${timeoutMs} ms before receiving a complete stream. Partial output, if any, is saved separately; provider usage remains unknown when no receipt was returned.`
      : message.slice(0, 300);
    failures += 1;
  }
  const reportPath = `${outputDirectory}/${safeName(item.id)}-report.json`;
  await writeFile(reportPath, JSON.stringify(report, null, 2));
  console.log(`${item.id}: ${report.validation || `HTTP ${report.httpStatus}; usage ${report.usageReceiptReceived ? "reported" : "not reported"}`}; report ${reportPath}`);
}

console.log(`Benchmark complete. Reports are in ${outputDirectory}. No request was retried automatically.`);
if (failures) process.exitCode = 1;
