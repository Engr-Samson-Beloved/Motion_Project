require("sucrase/register");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const {
  exampleCarousel,
  mergeCarouselRevision,
  parseCarousel,
  selectCarouselDirection,
} = require("../web/lib/carousel.ts");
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
  const source = exampleCarousel(3, "picture", "studio", "portrait");
  const withDirections = {
    ...source,
    creativeDirections: [
      {
        name: "Quiet product",
        concept: "A close product study leads the story.",
        motif: "One cup moves from steam to stillness.",
        scenes: ["A cup rests on warm paper.", "Leaves open in a glass infuser.", "Hands cradle a finished tea bowl."].map((visualDescription) => ({
          visualDescription,
          imagePrompt: `${visualDescription} with warm paper and soft directional light.`,
        })),
      },
      {
        name: "Window pause",
        concept: "Changing daylight turns the pause into a small ritual.",
        motif: "A window frames the day settling down.",
        scenes: ["A cup sits beside a sunlit window.", "A sheer curtain moves above tea leaves.", "Hands hold a bowl before a quiet garden."].map((visualDescription) => ({
          visualDescription,
          imagePrompt: `${visualDescription} with warm paper and soft directional light.`,
        })),
      },
      {
        name: "Paper journey",
        concept: "A drawn path carries the eye from rush to rest.",
        motif: "One copper line uncoils across a desk.",
        scenes: ["A copper line circles a cup on a desk.", "Leaves unfurl inside a glass vessel.", "An open notebook sits beside held tea."].map((visualDescription) => ({
          visualDescription,
          imagePrompt: `${visualDescription} with warm paper and soft directional light.`,
        })),
      },
    ],
  };
  const directed = parseCarousel(
    JSON.stringify(withDirections),
    3,
    "picture",
    "studio",
    "portrait",
  );
  assert.equal(directed.creativeDirections.length, 3);
  assert.equal(directed.selectedDirectionId, "direction-1");
  assert.deepEqual(
    directed.creativeDirections.map((direction) => direction.visualApproach),
    ["product", "symbolic", "environmental"],
  );
  assert.equal(
    directed.cards[0].visualDescription,
    withDirections.creativeDirections[0].scenes[0].visualDescription,
  );
  const selectedDirection = selectCarouselDirection(directed, "direction-2");
  assert.equal(selectedDirection.selectedDirectionId, "direction-2");
  assert.equal(selectedDirection.cards[0].headline, directed.cards[0].headline);
  assert.equal(
    selectedDirection.cards[0].visualDescription,
    withDirections.creativeDirections[1].scenes[0].visualDescription,
  );
  assert.equal(
    selectedDirection.creativeDirections[1].visualApproach,
    "symbolic",
  );
  const revisionCandidate = JSON.parse(JSON.stringify(withDirections));
  revisionCandidate.cards[1].headline = "Let the day settle.";
  revisionCandidate.creativeDirections[1].scenes[1].visualDescription =
    "Tea leaves open inside a wide copper ripple.";
  const revisionPlan = parseCarousel(
    JSON.stringify(revisionCandidate),
    3,
    "picture",
    "studio",
    "portrait",
  );
  const mergedRevision = mergeCarouselRevision(
    selectedDirection,
    revisionPlan,
    1,
  );
  assert.equal(mergedRevision.selectedDirectionId, "direction-2");
  assert.equal(mergedRevision.cards[1].headline, "Let the day settle.");
  assert.equal(
    mergedRevision.cards[1].visualDescription,
    "Tea leaves open inside a wide copper ripple.",
  );
  assert.equal(
    mergedRevision.creativeDirections[0].scenes[1].visualDescription,
    withDirections.creativeDirections[0].scenes[1].visualDescription,
  );
  const malformedDirections = parseCarousel(
    JSON.stringify({ ...source, creativeDirections: [null, {}, { scenes: [null] }] }),
    3,
    "picture",
    "studio",
    "portrait",
  );
  assert.equal(malformedDirections.creativeDirections, undefined);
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
const directedFive = {
  ...five,
  creativeDirections: withFiveDirectionScenes(five.cards.length),
};
function withFiveDirectionScenes(count) {
  return ["one", "two", "three"].map((name, directionIndex) => ({
    id: `direction-${directionIndex + 1}`,
    name,
    concept: `Concept ${name}`,
    motif: `Motif ${name}`,
    scenes: Array.from({ length: count }, (_, index) => ({
      visualDescription: `${name} scene ${index + 1}`,
      imagePrompt: `${name} prompt ${index + 1}`,
    })),
  }));
}
const three = resizeCarousel(directedFive, 3);
assert.deepEqual(three.cards, [five.cards[0], five.cards[2], five.cards[4]]);
assert.deepEqual(
  three.creativeDirections[0].scenes.map((scene) => scene.visualDescription),
  ["one scene 1", "one scene 3", "one scene 5"],
);
const expanded = resizeCarousel(three, 5);
assert.equal(expanded.cards[0].headline, three.cards[0].headline);
assert.equal(expanded.cards[4].headline, three.cards[2].headline);
assert.equal(expanded.creativeDirections[0].scenes.length, 5);
assert.ok(expanded.creativeDirections[0].scenes[1].visualDescription.startsWith("A transition from"));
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
