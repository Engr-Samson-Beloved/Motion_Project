require("sucrase/register");
const fs = require("node:fs");
const path = require("node:path");
const React = require("react");
globalThis.React = React;
const { renderToStaticMarkup } = require("react-dom/server");
const { CarouselCard } = require("../web/carousel/Card.tsx");
const { enrichPlan } = require("../web/lib/carousel-design.ts");

const [inputPath, outputPath, ...briefArgs] = process.argv.slice(2);
if (!inputPath || !outputPath) {
  process.stderr.write(
    "Usage: node scripts/replay-carousel.cjs storyboard.json output-directory [brief]\n",
  );
  process.exit(2);
}

const input = JSON.parse(fs.readFileSync(inputPath, "utf8"));
if (!input.plan || !Array.isArray(input.plan.cards) || !input.brand) {
  throw new Error("Expected an exported storyboard with plan and brand fields.");
}
const brief = briefArgs.join(" ");
const plan = enrichPlan(input.plan, brief, input.plan.mode, input.media || []);
const outputDirectory = path.resolve(outputPath);
fs.mkdirSync(outputDirectory, { recursive: true });

for (let index = 0; index < plan.cards.length; index++) {
  const rendered = renderToStaticMarkup(
    React.createElement(CarouselCard, {
      plan,
      brand: input.brand,
      media: input.media || [],
      index,
    }),
  );
  const svg = rendered.replace(
    /<svg\b([^>]*?)\bviewBox="0 0 ([0-9.]+) ([0-9.]+)"/,
    (_match, attrs, width, height) =>
      `<svg${attrs}viewBox="0 0 ${width} ${height}" width="${width}" height="${height}"`,
  );
  const baseName = `card-${String(index + 1).padStart(2, "0")}`;
  const svgPath = path.join(outputDirectory, `${baseName}.svg`);
  fs.writeFileSync(svgPath, svg);
  process.stdout.write(`${svgPath}\n`);
}

process.stdout.write(
  `Replayed ${plan.cards.length} editable SVG cards without a model request.\n`,
);
