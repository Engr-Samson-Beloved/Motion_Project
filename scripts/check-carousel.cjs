require("sucrase/register");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { exampleCarousel, parseCarousel } = require("../web/lib/carousel.ts");
const { cardLayout, wrapCardText } = require("../web/carousel/Card.tsx");
const { zipFiles } = require("../web/carousel/export.ts");
(async () => {
  for (const count of [3, 5])
    for (const mode of ["text", "story"])
      for (const style of ["editorial", "bold", "minimal"])
        for (const format of ["portrait", "square"]) {
          const plan = exampleCarousel(count, mode, style, format);
          assert.equal(plan.cards.length, count);
          const parsed = parseCarousel(
            JSON.stringify(plan),
            count,
            mode,
            style,
            format,
          );
          assert.equal(
            parsed.cards.at(-1).headline,
            plan.cards.at(-1).headline,
          );
          for (let i = 0; i < count; i++) {
            const l = cardLayout(plan, i);
            assert.equal(
              l.overflow,
              false,
              JSON.stringify({ count, mode, style, format, i, l }),
            );
            assert.ok(l.size >= 48);
          }
        }
  assert.throws(() =>
    parseCarousel('{"cards":[]}', 3, "story", "editorial", "portrait"),
  );
  assert.ok(wrapCardText("W".repeat(300), 850, 90).length > 1);
  const long = exampleCarousel(3, "story", "editorial", "square");
  long.cards[0].description = "A long description ".repeat(100);
  assert.equal(cardLayout(long, 0).overflow, true);
  const zip = zipFiles([
    {
      name: "card-01.txt",
      bytes: new TextEncoder().encode("carousel export verified"),
    },
  ]);
  fs.mkdirSync("outputs/carousel-tests", { recursive: true });
  fs.writeFileSync(
    "outputs/carousel-tests/test.zip",
    Buffer.from(await zip.arrayBuffer()),
  );
  console.log(
    "Carousel: 24 count/mode/style/format combinations, safe text layout, malformed output and ZIP fixture passed.",
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

const { resizeCarousel } = require("../web/lib/carousel.ts");
const five = exampleCarousel(5, "story", "editorial", "portrait");
const three = resizeCarousel(five, 3);
assert.deepEqual(three.cards, [five.cards[0], five.cards[2], five.cards[4]]);
const expanded = resizeCarousel(three, 5);
assert.equal(expanded.cards[0].headline, three.cards[0].headline);
assert.equal(expanded.cards[4].headline, three.cards[2].headline);
assert.equal(cardLayout(expanded, 1).overflow, true);

const {
  enrichPlan,
  storyboardSignature,
  factualWarnings,
  imageSizes,
  inferCarouselMode,
  inferBrandPalette,
  inferIllustrationScene,
} = require("../web/lib/carousel-design.ts");
const { NEUTRAL } = require("../web/lib/brand.ts");
const { inkOn, contrastRatio } = require("../web/carousel/PictureCard.tsx");
let designs = 0;
for (const count of [1, 3, 5])
  for (const mode of ["picture", "information"])
    for (const style of ["studio", "collage", "blueprint"])
      for (const format of Object.keys(imageSizes)) {
        const p = enrichPlan(
          exampleCarousel(count, mode, style, format),
          "coffee",
          mode,
          [],
        );
        assert.equal(p.cards.length, count);
        for (let i = 0; i < count; i++)
          assert.equal(
            cardLayout(p, i).overflow,
            false,
            JSON.stringify({ count, mode, style, format, i }),
          );
        designs++;
      }
const p = enrichPlan(
  exampleCarousel(3, "picture", "studio", "portrait"),
  "A bakery",
  "picture",
  [
    {
      id: "ref",
      name: "Reference",
      dataUrl: "data:image/png;base64,AA==",
      kind: "inspiration",
      note: "Colours only",
      type: "image/png",
    },
  ],
);
assert.equal(p.subject, "bread");
assert.equal(
  inferCarouselMode("Make a carousel. Do not invent facts, prices or links."),
  "picture",
);
assert.equal(
  inferCarouselMode("Share our price list and opening dates."),
  "information",
);
assert.equal(
  inferIllustrationScene("A teacup beside a closed journal", "tea"),
  "cup",
);
assert.equal(
  inferIllustrationScene("Tea leaves unfurl in a glass vessel", "tea"),
  "infusion",
);
assert.equal(
  inferIllustrationScene("Hands cradle an earthen tea bowl", "tea"),
  "hands",
);
assert.equal(
  inferIllustrationScene("A sheer curtain at an open window", "tea"),
  "window",
);
assert.equal(
  inferIllustrationScene("A crowded desk with stationery", "tea"),
  "desk",
);
const inferredPalette = inferBrandPalette(
  "Warm paper, deep green and copper.",
  { ...NEUTRAL, name: "" },
);
assert.deepEqual(
  [inferredPalette.ground, inferredPalette.ink, inferredPalette.accent],
  ["#f4ecdc", "#173b32", "#b87546"],
);
assert.ok(
  p.cards.every((c) => !c.assetId),
  "Inspiration must never become final product imagery.",
);
const signature = storyboardSignature(p, NEUTRAL, []);
assert.notEqual(
  signature,
  storyboardSignature(
    {
      ...p,
      cards: p.cards.map((c, i) => (i ? c : { ...c, headline: "Changed" })),
    },
    NEUTRAL,
    [],
  ),
);
assert.equal(signature, storyboardSignature(p, NEUTRAL, []));
assert.ok(
  factualWarnings(
    { ...p, cards: [{ ...p.cards[0], headline: "Save 90% today" }] },
    "No discount supplied",
  ).length,
);
for (const background of [
  "#b68449",
  "#ffcc00",
  "#dfe9ef",
  "#111111",
  "#f4ecdc",
  "#808080",
])
  assert.ok(contrastRatio(inkOn(background), background) >= 4.5, background);
console.log(
  `Brand design: ${designs} count/mode/look/format combinations, prompt inference, scene mapping, inspiration isolation, review invalidation, factual flags and contrast checks passed.`,
);
