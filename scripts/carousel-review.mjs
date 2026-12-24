import { createRequire } from "node:module";
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
require("sucrase/register");
const React = require("react");
globalThis.React = React;
const { renderToStaticMarkup } = require("react-dom/server");
const { CarouselCard } = require("../web/carousel/Card.tsx");
const { creativeDirectionStyle, inferBrandPalette, imageSizes } = require("../web/lib/carousel-design.ts");
const { NEUTRAL } = require("../web/lib/brand.ts");
export const benchmarkBrand = (brief) => inferBrandPalette(brief, {
  ...NEUTRAL, id: "carousel-ember", name: "", ground: "#f4ecdc", ink: "#382e26", muted: "#75695b", accent: "#b68449", line: "#ded3c2",
});

/** Embed each card at its actual dimensions so nested SVG viewports cannot crop the last column. */
export function carouselReviewSvg(plan, brand, brief) {
  const [cardWidth, cardHeight] = imageSizes[plan.format];
  const scale = 0.19, gap = 14, margin = 20, titleHeight = 29;
  const rowHeight = cardHeight * scale + titleHeight + 20;
  const width = Math.ceil(margin * 2 + plan.cards.length * cardWidth * scale + (plan.cards.length - 1) * gap);
  const side = Math.max(width, Math.ceil(rowHeight * (plan.creativeDirections?.length || 0)));
  const left = (side - width) / 2;
  const fragments = [`<rect width="${side}" height="${side}" fill="#e8e3da"/>`];
  plan.creativeDirections?.forEach((direction, row) => {
    const style = creativeDirectionStyle(plan.style, direction.visualApproach, brief);
    const safeName = direction.name.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    fragments.push(`<text x="${left + margin}" y="${row * rowHeight + 18}" font-family="Arial,sans-serif" font-size="13" fill="#18241e">${safeName} · ${direction.visualApproach} · ${style}</text>`);
    const selected = { ...plan, style, selectedDirectionId: direction.id };
    plan.cards.forEach((_, index) => {
      const markup = renderToStaticMarkup(React.createElement(CarouselCard, { plan: selected, brand, index, media: [] }), { identifierPrefix: `review-${row}-${index}-` })
        .replace(/^<svg\b([^>]*)>/, (_, attrs) => `<svg width="${cardWidth}" height="${cardHeight}"${attrs.replace(/\sstyle="[^"]*"/, "")}>`);
      const x = left + margin + index * (cardWidth * scale + gap);
      fragments.push(`<g transform="translate(${x} ${row * rowHeight + titleHeight}) scale(${scale})">${markup}</g>`);
    });
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}" viewBox="0 0 ${side} ${side}">${fragments.join("")}</svg>`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [reportPath, outputPath] = process.argv.slice(2);
  if (!reportPath || !outputPath) throw new Error("Usage: node scripts/carousel-review.mjs report.json output.svg");
  const report = JSON.parse(await readFile(reportPath, "utf8"));
  const savedPlan = JSON.parse(await readFile(report.planPath, "utf8"));
  const brand = benchmarkBrand(report.brief);
  const plan = { ...savedPlan, palette: { ground: brand.ground, ink: brand.ink, accent: brand.accent } };
  await writeFile(outputPath, carouselReviewSvg(plan, brand, report.brief));
}
