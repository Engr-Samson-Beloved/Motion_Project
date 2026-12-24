require("sucrase/register");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const React = require("react");
globalThis.React = React;
const { renderToStaticMarkup } = require("react-dom/server");
const directionTestBrand = require("../web/lib/brand.ts").NEUTRAL;
const {
  exampleCarousel,
  mergeCarouselRevision,
  parseCarousel,
  selectCarouselDirection,
  carouselModeLabel,
  parseCarouselArtwork,
  parseCarouselFigures,
  parseCarouselPalette,
  sceneNeedsFigures,
} = require("../web/lib/carousel.ts");
const { CarouselDirectionArtwork, PictureCard, pictureLayout } = require("../web/carousel/PictureCard.tsx");
const { FactCheckNotice } = require("../web/carousel/FactCheckNotice.tsx");
const {
  CarouselCard,
  cardLayout,
  wrapCardText,
} = require("../web/carousel/Card.tsx");
const { zipFiles } = require("../web/carousel/export.ts");
(async () => {
  const artwork = [["M80 90 L240 90 L240 250 Z", "accent", "ink", 4], ["M300 300 Q400 200 500 300", "none", "ink", 8]];
  assert.deepEqual(parseCarouselArtwork(artwork), artwork);
  assert.equal(parseCarouselArtwork([["M0 0<script>", "ink"], artwork[1]]), undefined);
  assert.equal(parseCarouselArtwork([["M0 0 L99999 0", "ink"], artwork[1]]), undefined);
  assert.equal(parseCarouselArtwork([["M0 0 L20 20", "url(example)"], artwork[1]]), undefined);
  assert.deepEqual(parseCarouselPalette({ ground: "#F2E5DC", ink: "#263238", accent: "#B64A38" }), { ground: "#F2E5DC", ink: "#263238", accent: "#B64A38" });
  assert.equal(parseCarouselPalette({ ground: "#ffffff", ink: "#eeeeee", accent: "#f8f8f8" }), undefined);
  const figures = [{ x: 300, y: 180, scale: 1.1, pose: "pointing", facing: "left", clothing: "accent" }];
  assert.deepEqual(parseCarouselFigures(figures), figures);
  assert.equal(parseCarouselFigures([{ ...figures[0], pose: "unsafe" }]).length, 0);
  assert.equal(sceneNeedsFigures("A student points at a diagram."), true);
  assert.equal(sceneNeedsFigures("A question tile beside a notebook."), false);
  const artworkMarkup = renderToStaticMarkup(React.createElement(CarouselDirectionArtwork, {
    subject: "abstract", scene: "A drawing", sceneIndex: 0, approach: "product", motif: "line",
    ink: "#112233", paper: "#ffffff", accent: "#dd5500", artwork, figures,
  }));
  assert.match(artworkMarkup, /M80 90 L240 90 L240 250 Z/);
  assert.match(artworkMarkup, /Q39 8 63 9/);
  const { measureSceneDiversity } = await import("./carousel-quality-metrics.mjs");
  const carouselStudioSource = fs.readFileSync("web/carousel/Studio.tsx", "utf8");
  const fullPlanRequest = carouselStudioSource.slice(
    carouselStudioSource.indexOf("const generate ="),
    carouselStudioSource.indexOf("let response = cached"),
  );
  assert.match(
    fullPlanRequest,
    /effort:\s*"best"/,
    "Full carousel storyboards should use the configured higher-quality model tier.",
  );
  assert.equal(
    measureSceneDiversity([
      "A bowl rests on a blue table beside green leaves.",
      "A bowl rests on a blue table beside fresh leaves.",
    ]).possibleNearDuplicatePairs.length,
    1,
    "The quality signal should flag near-duplicate scenes despite small wording changes.",
  );
  assert.equal(
    measureSceneDiversity([
      "A bicycle leans beside a brick wall.",
      "Hands lift a tulip toward a sunlit window.",
      "Pages fold into a map on a wooden desk.",
    ]).possibleNearDuplicatePairs.length,
    0,
    "Distinct scene subjects and settings should not be flagged as duplicates.",
  );
  for (const count of [3, 5])
    for (const mode of ["text", "story"])
      for (const style of ["editorial", "bold", "minimal"])
      for (const format of ["portrait", "square", "wide"]) {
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
  const wrappedFixture = exampleCarousel(3, "story", "editorial", "portrait");
  const unwrappedFixture = parseCarousel(
    JSON.stringify([wrappedFixture]),
    3,
    "story",
    "editorial",
    "portrait",
  );
  assert.deepEqual(
    unwrappedFixture.cards.map((card) => card.headline),
    wrappedFixture.cards.map((card) => card.headline),
  );
  const alternativeStoryboards = ["product", "symbolic", "environmental"].map(
    (approach, directionIndex) => ({
      ...wrappedFixture,
      title: `Direction ${directionIndex + 1}`,
      cards: wrappedFixture.cards.map((card, cardIndex) => ({
        ...card,
        visualDescription: `${approach} scene ${cardIndex + 1}`,
        imagePrompt: `${approach} image ${cardIndex + 1}.`,
      })),
    }),
  );
  const normalizedAlternatives = parseCarousel(
    JSON.stringify(alternativeStoryboards),
    3,
    "story",
    "editorial",
    "portrait",
  );
  assert.deepEqual(
    normalizedAlternatives.creativeDirections?.map((direction) => direction.visualApproach),
    ["product", "symbolic", "environmental"],
  );
  assert.deepEqual(
    normalizedAlternatives.creativeDirections?.map((direction) => direction.scenes.length),
    [3, 3, 3],
  );
  assert.equal(normalizedAlternatives.cards[0].headline, wrappedFixture.cards[0].headline);
  const repeatedApproachPlan = {
    ...normalizedAlternatives,
    creativeDirections: normalizedAlternatives.creativeDirections.map((direction) => ({
      ...direction,
      visualApproach: "product",
    })),
  };
  const distinctApproachPlan = parseCarousel(
    JSON.stringify(repeatedApproachPlan),
    3,
    "story",
    "editorial",
    "portrait",
  );
  assert.deepEqual(
    distinctApproachPlan.creativeDirections.map((direction) => direction.visualApproach),
    ["product", "symbolic", "environmental"],
    "Repeated model labels must not collapse all three choices into one treatment.",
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
  const imageMapped = {
    ...directed,
    cards: directed.cards.map((card, i) => i === 0 ? { ...card, assetId: "generated-product-1" } : card),
    creativeDirections: directed.creativeDirections.map((direction, i) => ({
      ...direction,
      scenes: direction.scenes.map((scene, j) => j === 0 ? { ...scene, generatedAssetId: `generated-${i + 1}-1` } : scene),
    })),
  };
  assert.equal(selectCarouselDirection(imageMapped, "direction-2").cards[0].assetId, "generated-2-1");
  assert.equal(selectCarouselDirection(imageMapped, "direction-3").cards[0].assetId, "generated-3-1");
  const storyWithImage = { ...exampleCarousel(3, "story", "editorial", "portrait"), cards: exampleCarousel(3, "story", "editorial", "portrait").cards.map((c, i) => i ? c : { ...c, assetId: "generated-story" }) };
  const storyImageMarkup = renderToStaticMarkup(React.createElement(CarouselCard, {
    plan: storyWithImage,
    brand: directionTestBrand,
    index: 0,
    media: [{ id: "generated-story", name: "Student", dataUrl: "data:image/png;base64,iVBORw0KGgo=", type: "image/png", kind: "generated", note: "synthetic" }],
  }));
  assert.match(storyImageMarkup, /data:image\/png;base64,iVBORw0KGgo=/);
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
  const textDirections = ["product", "symbolic", "environmental"].map(
    (visualApproach, directionIndex) => ({
      id: `text-direction-${directionIndex + 1}`,
      name: `Direction ${directionIndex + 1}`,
      concept: `A distinct visual concept ${directionIndex + 1}.`,
      motif: "A copper line carries the day into rest.",
      visualApproach,
      scenes: source.cards.map((card, index) => ({
        visualDescription:
          [
            "A small teacup sits beside a journal.",
            "Copper lines unfold around a quiet pause.",
            "A wide window opens onto a garden.",
          ][(index + directionIndex) % 3],
        imagePrompt: `Scene ${index + 1} for ${visualApproach}.`,
      })),
    }),
  );
  const storySource = exampleCarousel(3, "story", "editorial", "portrait");
  const textPlan = {
    ...exampleCarousel(3, "story", "editorial", "portrait"),
    brandName: "",
    title: "Ceramics Studio Opening",
    subject: "tea",
    creativeDirections: textDirections,
    selectedDirectionId: textDirections[0].id,
    cards: storySource.cards.map((card, index) => ({
      ...card,
      visualDescription: textDirections[0].scenes[index].visualDescription,
      imagePrompt: textDirections[0].scenes[index].imagePrompt,
    })),
  };
  const textDirectionRenders = textDirections.map((direction) =>
    renderToStaticMarkup(
      React.createElement(CarouselCard, {
        plan: { ...textPlan, selectedDirectionId: direction.id },
        brand: directionTestBrand,
        index: 0,
        media: [],
      }),
    ),
  );
  assert.equal(new Set(textDirectionRenders).size, 3);
  assert.ok(textDirectionRenders.every((markup) => !markup.includes("Swipe")));
  assert.ok(textDirectionRenders.every((markup) => !markup.includes("A story in motion")));
  assert.ok(textDirectionRenders.every((markup) => markup.includes("Ceramics Studio Opening")));
  for (let index = 0; index < textPlan.cards.length; index++)
    assert.equal(cardLayout(textPlan, index).overflow, false);
  const textModePlan = { ...textPlan, mode: "text" };
  const textModeMarkup = renderToStaticMarkup(
    React.createElement(CarouselCard, {
      plan: textModePlan,
      brand: directionTestBrand,
      index: 0,
      media: [],
    }),
  );
  const textModeDescriptionLines = cardLayout(textModePlan, 0).descriptions;
  assert.ok(textModeDescriptionLines.length > 0);
  assert.ok(
    textModeDescriptionLines.every((line) =>
      textModeMarkup.includes(line.replace(/&/g, "&amp;")),
    ),
  );
  const breadArtwork = renderToStaticMarkup(
    React.createElement(CarouselDirectionArtwork, {
      subject: "bread",
      scene: "A cup sits at the bakery table beside the loaf.",
      sceneIndex: 2,
      approach: "product",
      motif: "A loaf moves into a shared moment.",
      accent: "#b87546",
      paper: "#f4ecdc",
      ink: "#173b32",
    }),
  );
  assert.match(breadArtwork, /M62 382/);
  assert.doesNotMatch(breadArtwork, /M152 252H424/);
  const teaDeskArtwork = renderToStaticMarkup(
    React.createElement(CarouselDirectionArtwork, {
      subject: "tea",
      scene: "A teacup and journal rest on a crowded desk.",
      sceneIndex: 0,
      approach: "product",
      motif: "A cup pauses beside a notebook.",
      accent: "#b87546",
      paper: "#f4ecdc",
      ink: "#173b32",
    }),
  );
  assert.match(teaDeskArtwork, /M248 277H424/);
  let visualFamilies = 0;
  const productSubjects = [
    "coffee",
    "tea",
    "bread",
    "pottery",
    "dish",
    "bottle",
    "device",
    "lamp",
    "leaf",
    "flower",
    "apparel",
    "parcel",
    "bicycle",
    "abstract",
  ];
  const visualApproaches = ["product", "symbolic", "environmental"];
  for (const subject of productSubjects)
    for (const approach of visualApproaches)
      for (const sceneIndex of [0, 1, 2]) {
        const markup = renderToStaticMarkup(
          React.createElement(CarouselDirectionArtwork, {
            subject,
            scene: `A ${subject} rests by a window as a copper line moves across the room.`,
            sceneIndex,
            approach,
            motif: "A slow line opens into morning light.",
            accent: "#b87546",
            paper: "#f4ecdc",
            ink: "#173b32",
          }),
        );
        assert.ok(markup.startsWith("<svg"));
        assert.doesNotMatch(markup, /NaN|undefined|Infinity/);
        visualFamilies++;
      }
  for (const subject of ["flower", "apparel", "bicycle"]) {
    const stages = [0, 1, 2].map((sceneIndex) =>
      renderToStaticMarkup(
        React.createElement(CarouselDirectionArtwork, {
          subject,
          scene: `A ${subject} progresses through three stages.`,
          sceneIndex,
          approach: "product",
          motif: "A clear progression through the set.",
          accent: "#b87546",
          paper: "#f4ecdc",
          ink: "#173b32",
        }),
      ),
    );
    assert.equal(new Set(stages).size, 3, `${subject} product scenes should progress visually.`);
  }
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
    `Carousel: 36 count/mode/style/format combinations, ${visualFamilies} subject/approach renders, safe editable SVG paths, figure parsing/rendering, contrast-valid palettes, direction-specific image assignments, five-stage bread/flower/device/pottery/bicycle, three sample boards across three directions with no text overflow, distinct product/symbolic/environmental surfaces, varied opening/middle/ending layouts, differentiated type treatments, higher-effort full-storyboard routing, effort-based provider deadlines, split-headline fitting, single and alternative-storyboard JSON normalization, serum progression, fact-check panel, safe layout and ZIP fixture passed.`,
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

const { resizeCarousel } = require("../web/lib/carousel.ts");
const five = exampleCarousel(5, "story", "editorial", "portrait");
assert.doesNotMatch(five.cards[3].description, /\beasy\b/i);
const directedFive = {
  ...five,
  creativeDirections: withFiveDirectionScenes(five.cards.length),
};
const fivePotteryTitles = [
  "Formed from Clay",
  "The Cobalt Glaze",
  "The Finished Bowl",
  "Tools Shape the Next Piece",
  "A Bowl for the Table",
];
const fivePotteryStory = {
  ...directedFive,
  subject: "pottery",
  title: "Cobalt Bowl Five Card Check",
  selectedDirectionId: directedFive.creativeDirections[0].id,
  cards: directedFive.cards.map((card, index) => ({
    ...card,
    eyebrow: ["New Release", "Material Detail", "Studio Collection", "Studio Collection", "Studio Collection"][index],
    headline: fivePotteryTitles[index],
    description: [
      "A new studio bowl shaped in raw clay.",
      "A close look at the blue glaze surface and texture.",
      "Explore the completed cobalt-glazed bowl.",
      "A worktable gathers the small details around the bowl.",
      "Let one cobalt form hold the final frame.",
    ][index],
  })),
};
for (let index = 0; index < fivePotteryStory.cards.length; index++) {
  const layout = cardLayout(fivePotteryStory, index);
  assert.ok(layout.lines.length <= 2, `${fivePotteryTitles[index]} should scan in at most two headline lines.`);
  assert.equal(layout.overflow, false);
  const markup = renderToStaticMarkup(
    React.createElement(CarouselCard, {
      plan: fivePotteryStory,
      brand: directionTestBrand,
      index,
      media: [],
    }),
  );
  assert.match(markup, /scale\(0\.\d+\)/);
  assert.match(markup, new RegExp(`data-carousel-layout="${layout.layout}"`));
  if (index === 3)
    assert.doesNotMatch(markup, /M68 172V421M68 172H255V421/);
}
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
const narrowTextPlan = {
  ...exampleCarousel(3, "text", "editorial", "portrait"),
  cards: exampleCarousel(3, "text", "editorial", "portrait").cards.map(
    (card, index) =>
      index === 0 ? { ...card, headline: "A new studio is taking shape" } : card,
  ),
  creativeDirections: withFiveDirectionScenes(3),
};
const narrowTextLayout = cardLayout(narrowTextPlan, 0);
assert.equal(narrowTextLayout.lines.length, 2);
assert.ok(narrowTextLayout.size < 92);
assert.equal(narrowTextLayout.overflow, false);
const splitPicturePlan = {
  ...exampleCarousel(5, "picture", "studio", "portrait"),
  creativeDirections: withFiveDirectionScenes(5),
  cards: exampleCarousel(5, "picture", "studio", "portrait").cards.map(
    (card, index) =>
      index === 1
        ? {
            ...card,
            layout: "split",
            headline: "Stems gather and find their rhythm.",
            description: "Different shapes and textures meet.",
          }
        : card,
  ),
};
const splitPictureLayout = cardLayout(splitPicturePlan, 1);
assert.equal(splitPictureLayout.lines.length, 3);
assert.ok(splitPictureLayout.size <= 58);
assert.equal(splitPictureLayout.overflow, false);
const stylePreviewPlan = {
  ...exampleCarousel(5, "story", "studio", "portrait"),
  subject: "bread",
  cards: exampleCarousel(5, "story", "studio", "portrait").cards.map(
    (card, index) => ({
      ...card,
      visualDescription: [
        "A loaf opens on a warm bakery table.",
        "A close look at the crackled crust.",
        "The loaf is shared at the table.",
        "Bread waits beside a butter knife.",
        "A final slice rests on a plate.",
      ][index],
    }),
  ),
};
const stylePreviewMarkups = ["studio", "collage", "blueprint"].map((style) =>
  renderToStaticMarkup(
    React.createElement(CarouselCard, {
      plan: { ...stylePreviewPlan, style },
      brand: {
        ...directionTestBrand,
        ground: "#244a83",
        ink: "#f5ecd9",
        accent: "#e6ad58",
      },
      index: 0,
      media: [],
    }),
  ),
);
assert.equal(new Set(stylePreviewMarkups).size, 3);
assert.match(stylePreviewMarkups[0], /data-carousel-style="studio"/);
assert.match(stylePreviewMarkups[0], /Arial, Helvetica, sans-serif/);
assert.match(stylePreviewMarkups[1], /data-carousel-style="collage"/);
assert.match(stylePreviewMarkups[1], /font-weight="800"/);
assert.match(stylePreviewMarkups[2], /data-carousel-style="blueprint"/);
assert.match(stylePreviewMarkups[2], /story-blueprint-0-grid/);
assert.match(stylePreviewMarkups[2], /Courier New, monospace/);
const pictureStyleMarkups = ["editorial", "bold", "minimal", "studio", "collage", "blueprint"].map((style) =>
  renderToStaticMarkup(
    React.createElement(CarouselCard, {
      plan: { ...stylePreviewPlan, mode: "picture", style },
      brand: { ...directionTestBrand, ground: "#efe2ce", ink: "#34251f", accent: "#ad6840" },
      index: 0,
      media: [],
    }),
  ),
);
assert.match(pictureStyleMarkups[0], /Georgia, serif/);
assert.match(pictureStyleMarkups[1], /Arial Black, Impact, sans-serif/);
assert.match(pictureStyleMarkups[2], /Arial, Helvetica, sans-serif/);
assert.match(pictureStyleMarkups[3], /Avenir Next, Arial, sans-serif/);
assert.match(pictureStyleMarkups[5], /Courier New, monospace/);

const {
  enrichPlan,
  storyboardSignature,
  factualWarnings,
  imageSizes,
  inferCarouselMode,
  inferBrandPalette,
  inferCarouselStyle,
  creativeDirectionStyle,
  carouselCardBackground,
  carouselDirectionLayout,
  inferIllustrationScene,
  inferSubject,
  subjectMatchesBrief,
  carouselPromptRefinementSystem,
  rememberCarouselPrompt,
  normalizeCarouselPromptRefinement,
} = require("../web/lib/carousel-design.ts");
const { NEUTRAL } = require("../web/lib/brand.ts");
const { freemodelTimeoutForEffort } = require("../api/ai.ts");
const { inkOn, contrastRatio } = require("../web/carousel/PictureCard.tsx");
const restoredPromptHistory = rememberCarouselPrompt([], "  Original customer note  ");
assert.deepEqual(restoredPromptHistory, ["Original customer note"]);
assert.equal(
  rememberCarouselPrompt(restoredPromptHistory, "Original customer note"),
  restoredPromptHistory,
);
assert.deepEqual(
  rememberCarouselPrompt(restoredPromptHistory, "Next version", 1),
  ["Next version"],
);
for (const [mode, count, required] of [
  ["picture", 3, "distinct subject, action, crop or setting detail"],
  ["story", 5, "meaningful change or discovery in the middle"],
  ["text", 3, "distinct typographic composition"],
  ["information", 5, "distinct step, comparison or information group"],
]) {
  const system = carouselPromptRefinementSystem(count, mode);
  assert.ok(system.includes(`${count}-card ${mode}-led carousel`));
  assert.ok(system.includes(required));
  assert.ok(system.includes("must not reuse one illustration"));
  assert.ok(system.includes("do not default to cream paper"));
  assert.ok(system.includes("at least two clearly different surface treatments"));
  assert.ok(system.includes("do not ask questions"));
  assert.ok(system.includes("at most 150 words"));
}
assert.ok(carouselPromptRefinementSystem(1, "picture").includes("standalone brand picture"));
const jsonRefinementResponse = JSON.stringify({
  idea: "A bicycle workshop welcomes first-time commuters.",
  purpose: "Keep the story useful and welcoming.",
  story_arc: "Arrival, learning, then the first ride.",
  scene_beats: [
    "1. A rider arrives at the workshop doorway with a bicycle.",
    "2. A mechanic points to the chain and tire.",
    "3. Hands check a brake lever in close-up.",
  ],
  visual_direction: "Warm workshop palette, soft morning light and changing crops.",
  ending: "A calm first ride begins.",
});
const normalizedRefinement = normalizeCarouselPromptRefinement(jsonRefinementResponse);
assert.ok(normalizedRefinement.startsWith("Idea: A bicycle workshop"));
assert.ok(normalizedRefinement.includes("Card-by-card scenes:\n• 1. A rider arrives"));
assert.ok(normalizedRefinement.includes("Visual direction: Warm workshop palette"));
assert.ok(!normalizedRefinement.trim().startsWith("{"));
assert.equal(
  normalizeCarouselPromptRefinement("A plain text prompt stays readable."),
  "A plain text prompt stays readable.",
);
assert.equal(carouselModeLabel("picture"), "Picture-led story");
assert.equal(carouselModeLabel("story"), "Connected story");
assert.equal(carouselModeLabel("information"), "Information-led");
assert.equal(carouselModeLabel("text"), "Text-led");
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
const potteryBrief =
  "A neighborhood ceramics studio is opening. Create a three-card carousel about the new pottery studio.";
assert.equal(inferSubject(potteryBrief), "pottery");
assert.equal(subjectMatchesBrief("bread", potteryBrief), false);
const commonBriefs = [
  ["A neighborhood florist introduces spring bouquets.", "flower"],
  ["An independent fashion label presents its new garments.", "apparel"],
  ["A sculptural table lamp warms a reading corner.", "lamp"],
  ["A neighborhood bistro shares a dinner menu.", "dish"],
  ["A nutrition brand explains whole foods and a balanced plate.", "dish"],
  ["A bicycle repair workshop welcomes first-time commuters.", "bicycle"],
];
for (const [brief, expected] of commonBriefs) {
  assert.equal(inferSubject(brief), expected);
  assert.equal(subjectMatchesBrief(expected, brief), true);
}
const oneFoodPhoto = enrichPlan(
  exampleCarousel(5, "picture", "studio", "portrait"),
  "A nutrition brand explains whole foods and a balanced plate.",
  "picture",
  [
    {
      id: "single-food-photo",
      name: "One food photo",
      dataUrl: "data:image/png;base64,AA==",
      kind: "product",
      type: "image/png",
    },
  ],
);
assert.deepEqual(
  oneFoodPhoto.cards.map((card) => card.assetId),
  ["single-food-photo", undefined, undefined, undefined, undefined],
);
const bicycleSubjectFix = enrichPlan(
  {
    ...exampleCarousel(5, "story", "studio", "portrait"),
    subject: "abstract",
  },
  "A bicycle repair workshop welcomes first-time commuters.",
  "story",
  [],
);
assert.equal(bicycleSubjectFix.subject, "bicycle");
for (const approach of ["product", "symbolic", "environmental"]) {
  const bicycleArtwork = [0, 1, 2, 3, 4].map((sceneIndex) =>
    renderToStaticMarkup(
      React.createElement(CarouselDirectionArtwork, {
        subject: "bicycle",
        scene: [
          "A bicycle waits at the workshop doorway.",
          "A mechanic inspects the bicycle drivetrain.",
          "A hand tightens a bolt on the bicycle handlebars.",
          "A commuter rides a bicycle along a quiet street.",
          "A bicycle rests beside an office rack.",
        ][sceneIndex],
        sceneIndex,
        approach,
        motif: "One turning wheel carries the story from workshop to street.",
        accent: "#b87546",
        paper: "#f4ecdc",
        ink: "#173b32",
      }),
    ),
  );
  assert.equal(new Set(bicycleArtwork).size, 5, `${approach} bicycle scenes must each have distinct artwork.`);
}
const foodScenes = [
  "Whole greens and roots sit together on a ceramic plate.",
  "Ingredients gather into a balanced meal.",
  "Three portions share one plate.",
  "A colourful bowl waits on the counter.",
  "A finished meal sits at a shared table.",
];
for (const approach of ["product", "symbolic", "environmental"]) {
  const foodArtwork = foodScenes.map((scene, sceneIndex) =>
    renderToStaticMarkup(
      React.createElement(CarouselDirectionArtwork, {
        subject: "dish",
        scene,
        sceneIndex,
        approach,
        motif: "A balanced table grows from whole foods.",
        accent: "#b87546",
        paper: "#f4ecdc",
        ink: "#173b32",
      }),
    ),
  );
  assert.equal(new Set(foodArtwork).size, 5, `${approach} food artwork must change for each card.`);
  assert.equal(
    new Set([foodArtwork[0], foodArtwork[2], foodArtwork[4]]).size,
    3,
    `${approach} opening, middle and ending previews must be visibly distinct.`,
  );
}
const wrongPotteryPlan = {
  ...exampleCarousel(3, "text", "editorial", "portrait"),
  subject: "bread",
  motif: "bread",
  creativeDirections: ["product", "symbolic", "environmental"].map(
    (visualApproach) => ({
      id: visualApproach,
      name: visualApproach,
      concept: "One opening idea in a new treatment.",
      motif: "bread",
      visualApproach,
      scenes: exampleCarousel(3, "text", "editorial", "portrait").cards.map(
        (card) => ({
          visualDescription: card.visualDescription || "Clay takes shape on a wheel.",
          imagePrompt: card.imagePrompt || "A pottery studio scene.",
        }),
      ),
    }),
  ),
};
const correctedPotteryPlan = enrichPlan(
  wrongPotteryPlan,
  potteryBrief,
  "text",
  [],
);
assert.equal(correctedPotteryPlan.motif, "A clay coil opens into a studio arch.");
assert.ok(
  correctedPotteryPlan.creativeDirections.every(
    (direction) => direction.motif === correctedPotteryPlan.motif,
  ),
);
assert.equal(
  enrichPlan(
    { ...exampleCarousel(3, "picture", "studio", "portrait"), subject: "bread" },
    potteryBrief,
    "picture",
    [],
  ).subject,
  "pottery",
  "A clear ceramics brief should correct a conflicting model subject.",
);
const invoiceBrief =
  "An invoice app for freelance illustrators. Show a calm handoff.";
const misclassifiedInvoicePlan = enrichPlan(
  { ...exampleCarousel(3, "picture", "studio", "portrait"), subject: "parcel" },
  invoiceBrief,
  "picture",
  [],
);
assert.equal(misclassifiedInvoicePlan.subject, "device");
assert.equal(
  enrichPlan(
    { ...exampleCarousel(3, "picture", "studio", "portrait"), subject: "bread" },
    "A small brand with a poetic campaign",
    "picture",
    [],
  ).subject,
  "abstract",
  "Do not keep a concrete model subject when the brief gives no supporting cue.",
);
assert.equal(
  enrichPlan(
    { ...exampleCarousel(3, "picture", "studio", "portrait"), subject: "parcel" },
    "A new online clothing shop wants a concise brand introduction.",
    "picture",
    [],
  ).subject,
  "apparel",
  "An online clothing shop should use the product category rather than a parcel illustration.",
);
assert.equal(
  inferCarouselMode("Make a carousel. Do not invent facts, prices or links."),
  "picture",
);
assert.equal(
  inferCarouselMode("Share our price list and opening dates."),
  "information",
);
assert.equal(
  inferCarouselMode("Create a three-card storytelling carousel for a florist."),
  "story",
);
assert.equal(
  inferCarouselMode(
    "Storytelling carousel for a planning app. Follow an idea to a shared next step.",
  ),
  "story",
);
assert.equal(
  inferCarouselMode("Make a text-led carousel for a pottery studio."),
  "text",
);
assert.equal(
  inferCarouselMode("Create a picture-led carousel about a serum bottle."),
  "picture",
);
assert.equal(
  inferCarouselMode(
    "A small ceramics studio introduces a cobalt-glazed bowl. Show the clay form, the glaze detail, and the finished bowl in three distinct picture-led cards.",
  ),
  "picture",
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
assert.equal(inferCarouselStyle("A florist introduces a spring bouquet.", "picture"), "collage");
assert.equal(inferCarouselStyle("A bicycle guide for first-time commuters.", "story"), "blueprint");
assert.equal(inferCarouselStyle("A quiet evening lamp campaign.", "picture"), "minimal");
assert.equal(inferCarouselStyle("A pottery bowl story.", "story"), "studio");
assert.equal(
  new Set([
    inferCarouselStyle("A florist introduces a spring bouquet.", "picture"),
    inferCarouselStyle("A florist builds a winter centerpiece.", "picture"),
    inferCarouselStyle("A florist tells a story about arranging wild blooms.", "picture"),
  ]).size,
  3,
  "Different briefs in one niche should not all inherit the same default style.",
);
assert.ok(
  ["editorial", "bold", "minimal", "collage"].includes(
    inferCarouselStyle("Text-led: A florist introduces a spring bouquet.", "text"),
  ),
);
const directionStyles = ["product", "symbolic", "environmental"].map((approach) =>
  creativeDirectionStyle("editorial", approach, "A nutrition educator shares a balanced plate."),
);
assert.deepEqual(directionStyles, ["editorial", "collage", "minimal"]);
assert.equal(
  creativeDirectionStyle("blueprint", "environmental", "Use a blueprint style with technical line art."),
  "blueprint",
);
const conceptFixture = {
  ...exampleCarousel(5, "picture", "editorial", "portrait"),
  subject: "dish",
  creativeDirections: ["product", "symbolic", "environmental"].map((approach) => ({
    id: approach,
    name: `${approach} direction`,
    concept: `A distinct ${approach} composition.`,
    motif: `${approach} motif progression`,
    visualApproach: approach,
    scenes: exampleCarousel(5, "picture", "editorial", "portrait").cards.map((_, index) => ({
      visualDescription: `${approach} scene ${index + 1} with topic-relevant forms.`,
      imagePrompt: `A distinct ${approach} scene, clear subject, considered light and crop.`,
    })),
  })),
};
const renderedConceptOpenings = ["product", "symbolic", "environmental"].map((approach) => {
  const style = creativeDirectionStyle("editorial", approach, "A nutrition educator shares a balanced plate.");
  const plan = { ...selectCarouselDirection(conceptFixture, approach), style };
  const markup = renderToStaticMarkup(
    React.createElement(PictureCard, { plan, brand: inferredPalette, index: 0, media: [] }),
  );
  return {
    style: markup.match(/data-carousel-style="([^"]+)"/)?.[1],
    layout: markup.match(/data-carousel-layout="([^"]+)"/)?.[1],
    surface: markup.match(/data-carousel-surface="([^"]+)"/)?.[1],
  };
});
for (const property of ["style", "layout", "surface"])
  assert.equal(
    new Set(renderedConceptOpenings.map((item) => item[property])).size,
    3,
    `Rendered concepts should have three distinct ${property} treatments.`,
  );
assert.deepEqual(
  ["good", "better", "best"].map((effort) => freemodelTimeoutForEffort(effort)),
  [90_000, 180_000, 180_000],
);
assert.equal(freemodelTimeoutForEffort("good", "45000"), 45_000);
assert.equal(freemodelTimeoutForEffort("best", "999999"), 180_000);
const directionLayoutSequences = ["product", "symbolic", "environmental"].map((approach) => {
  const plan = {
    ...exampleCarousel(5, "picture", "editorial", "portrait"),
    creativeDirections: [{ id: approach, visualApproach: approach }],
    selectedDirectionId: approach,
  };
  return [0, 1, 2, 3, 4].map((index) =>
    carouselDirectionLayout(plan, index, "hero"),
  );
});
for (const sequence of directionLayoutSequences) {
  assert.equal(new Set(sequence).size, 4, "Five picture-led cards should use four layout forms.");
  assert.equal(new Set([sequence[0], sequence[2], sequence[4]]).size, 3, "Opening, middle and ending previews need distinct layouts.");
  assert.notEqual(sequence[0], sequence.at(-1), "The opening and closing picture-led layouts should resolve differently.");
  assert.ok(sequence.every((layout, index) => !index || layout !== sequence[index - 1]), "Adjacent picture-led layouts should change.");
}
assert.notDeepEqual(directionLayoutSequences[0], directionLayoutSequences[1]);
assert.notDeepEqual(directionLayoutSequences[1], directionLayoutSequences[2]);
for (const approach of ["product", "symbolic", "environmental"]) {
  const plan = {
    ...exampleCarousel(5, "story", "editorial", "portrait"),
    creativeDirections: [{ id: approach, visualApproach: approach }],
    selectedDirectionId: approach,
  };
  const sequence = plan.cards.map((_, index) => carouselDirectionLayout(plan, index, "hero"));
  assert.equal(new Set(sequence).size, 5, `${approach} story mode should use five different layouts.`);
}
const sharedSurfaceSeed = "A cobalt bowl|Earth, in a quiet curve.|A cobalt line grows into a vessel";
const surfaceRhythms = ["product", "symbolic", "environmental"].map((approach) =>
  [0, 1, 2, 3, 4].map((index) =>
    carouselCardBackground(inferredPalette, "editorial", index, approach, sharedSurfaceSeed),
  ),
);
assert.ok(
  surfaceRhythms.every((rhythm) => new Set(rhythm.slice(0, 3)).size === 3),
  "The opening three cards should use visibly distinct palette surfaces.",
);
assert.equal(
  new Set(
    surfaceRhythms.map((rhythm) => rhythm.join("/")),
  ).size,
  3,
  "Each visual approach must have its own background rhythm.",
);
for (const style of ["editorial", "bold", "minimal", "studio", "collage", "blueprint"])
  for (const approach of ["product", "symbolic", "environmental"]) {
    const openingSurfaces = [0, 1, 2].map((index) =>
      carouselCardBackground(inferredPalette, style, index, approach, sharedSurfaceSeed),
    );
    assert.equal(
      new Set(openingSurfaces).size,
      3,
      `${style} ${approach} should give the opening three cards distinct surfaces.`,
    );
    for (const surface of openingSurfaces)
      assert.ok(
        contrastRatio(inkOn(surface), surface) >= 4.5,
        `${style} ${approach} must retain readable text on ${surface}.`,
      );
    assert.equal(
      new Set(
        [0, 1, 2, 3, 4].map((index) =>
          carouselCardBackground(inferredPalette, style, index, approach, sharedSurfaceSeed),
        ),
      ).size,
      5,
      `${style} ${approach} should give a five-card set five distinct surfaces.`,
    );
  }
for (const style of ["editorial", "bold", "minimal", "studio", "collage", "blueprint"]) {
  const conceptSurfaces = ["product", "symbolic", "environmental"].map((approach) =>
    carouselCardBackground(inferredPalette, style, 0, approach, sharedSurfaceSeed),
  );
  assert.equal(new Set(conceptSurfaces).size, 3, `${style} concepts should start on different surface families.`);
}
for (const subject of ["flower", "apparel", "lamp", "pottery"]) {
  const sceneRenders = [0, 1, 2, 3, 4].map((sceneIndex) =>
    renderToStaticMarkup(
      React.createElement(CarouselDirectionArtwork, {
        subject,
        scene: `Stage ${sceneIndex + 1}: ${sceneIndex % 2 ? "window-side work table" : "quiet display setting"}.`,
        sceneIndex,
        approach: "environmental",
        motif: "A distinct sequence of setting details",
        accent: inferredPalette.accent,
        paper: inferredPalette.ground,
        ink: inferredPalette.ink,
      }),
    ),
  );
  assert.equal(new Set(sceneRenders).size, 5, `${subject} environmental settings should change across five cards.`);
  assert.deepEqual(
    sceneRenders.map((markup) => Number(markup.match(/data-environment-stage="(\d+)"/)?.[1])),
    [0, 1, 2, 3, 4],
    `${subject} environmental stages should be traceable in rendered SVG.`,
  );
}
const subjectPalettes = ["A coffee roaster.", "A florist.", "A planning app.", "A nutrition educator."]
  .map((brief) => inferBrandPalette(brief, { ...NEUTRAL, id: "carousel-ember", name: "", ground: "#f4ecdc", ink: "#382e26", accent: "#b68449" }))
  .map(({ ground, accent }) => `${ground}:${accent}`);
assert.equal(new Set(subjectPalettes).size, subjectPalettes.length);
const unlistedServicePalettes = [
  "A kitchen renovation studio opening a cramped family space.",
  "A bookkeeping studio preparing customers for tax season.",
  "A tutoring service helping students find their next step.",
].map((brief) => inferBrandPalette(brief, {
  ...NEUTRAL, id: "carousel-ember", name: "", ground: "#f4ecdc", ink: "#382e26", accent: "#b68449",
}));
assert.equal(new Set(unlistedServicePalettes.map(({ ground, ink, accent }) => `${ground}:${ink}:${accent}`)).size, unlistedServicePalettes.length,
  "Unlisted services should receive distinct, repeatable topic palettes instead of the same cream and copper default.");
for (const { ground, ink, accent } of unlistedServicePalettes)
  assert.deepEqual(parseCarouselPalette({ ground, ink, accent }), { ground, ink, accent },
    "Every inferred palette should retain accessible type contrast and a distinct accent.");
assert.equal(
  inferBrandPalette("A florist.", { ...NEUTRAL, id: "custom-brand", name: "My Brand", ground: "#123456" }).ground,
  "#123456",
);
assert.ok(
  new Set([0, 1, 2, 3, 4].map((index) => carouselCardBackground(inferredPalette, "editorial", index))).size > 1,
);
const carouselPromptSamples = require("../web/lib/carousel-samples.ts").carouselPromptSamples;
assert.equal(carouselPromptSamples.length, 5);
assert.deepEqual(
  carouselPromptSamples.map(({ cards, mode }) => `${cards}:${mode}`),
  ["5:picture", "5:text", "5:story", "5:story", "3:information"],
);
assert.equal(new Set(carouselPromptSamples.map((sample) => sample.style)).size, 4);
assert.ok(carouselPromptSamples.every((sample) => sample.prompt.length > 80));
const carouselExamples = require("../web/lib/carousel-examples.ts").carouselExamples;
assert.equal(carouselExamples.length, 3);
for (const example of carouselExamples) {
  assert.equal(example.plan.cards.length, 5, `${example.title} should have five cards.`);
  assert.equal(example.plan.creativeDirections.length, 3);
  const layoutSequences = example.plan.creativeDirections.map((direction) => {
    assert.equal(direction.scenes.length, 5);
    const plan = { ...example.plan, selectedDirectionId: direction.id };
    const layouts = plan.cards.map((_, index) => {
      const layout = cardLayout(plan, index);
      assert.equal(layout.overflow, false, `${example.title} ${direction.name} card ${index + 1} must fit.`);
      const markup = renderToStaticMarkup(
        React.createElement(CarouselCard, { plan, brand: example.brand, index, media: [] }),
      );
      assert.match(markup, /data-carousel-card="true"/);
      if (example.id === "loop-planning" && index === 2)
        assert.equal(markup.split("03 / 05").length - 1, 1, "A progress eyebrow should not duplicate the slide counter.");
      return markup.match(/data-carousel-layout="([^"]+)"/)?.[1];
    });
      const previewBackgrounds = [0, 2, 4].map((index) => {
        const markup = renderToStaticMarkup(
          React.createElement(CarouselCard, { plan, brand: example.brand, index, media: [] }),
        );
        return markup.match(/data-carousel-surface="([^"]+)"/)?.[1];
      });
      assert.equal(
        new Set(previewBackgrounds).size,
        3,
        `${example.title} ${direction.name} should vary the three preview surfaces.`,
      );
    return layouts.join("/");
  });
  assert.equal(new Set(layoutSequences).size, 3, `${example.title} directions should use different layouts.`);
}
const repeatedLayoutPlan = {
  ...exampleCarousel(5, "story", "editorial", "portrait"),
  cards: exampleCarousel(5, "story", "editorial", "portrait").cards.map((card) => ({
    ...card,
    layout: "hero",
  })),
};
const variedLayoutPlan = enrichPlan(repeatedLayoutPlan, "A planning app for small teams.", "story", []);
assert.equal(new Set(variedLayoutPlan.cards.map((card) => card.layout)).size, 5);
const variedLayoutMarkup = variedLayoutPlan.cards.map((_, index) =>
  renderToStaticMarkup(
    React.createElement(CarouselCard, {
      plan: variedLayoutPlan,
      brand: inferredPalette,
      index,
      media: [],
    }),
  ),
);
assert.deepEqual(
  variedLayoutMarkup.map((markup) => markup.match(/data-carousel-layout="([^"]+)"/)?.[1]),
  variedLayoutPlan.cards.map((card) => card.layout),
);
assert.equal(new Set(variedLayoutMarkup).size, 5);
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
assert.ok(
  factualWarnings(
    { ...p, cards: [{ ...p.cards[0], description: "Made with simple ingredients." }] },
    "A neighbourhood bakery story",
  ).some((warning) => warning.includes("simple ingredients")),
);
assert.equal(
  factualWarnings(
    { ...p, cards: [{ ...p.cards[0], description: "Made with simple ingredients." }] },
    "Our simple ingredients make this loaf special",
  ).length,
  0,
);
const ungroundedShopInvitation = {
  ...p,
  cards: [
    { ...p.cards[0], description: "Visit our shop to select your everyday bouquet." },
  ],
};
const floristBrief = "A small florist designs bouquets for quiet everyday moments.";
assert.ok(
  factualWarnings(ungroundedShopInvitation, floristBrief).some((warning) =>
    warning.includes("Visit our shop"),
  ),
);
const safeShopInvitation = enrichPlan(
  ungroundedShopInvitation,
  floristBrief,
  "story",
  [],
);
assert.equal(
  safeShopInvitation.cards[0].description,
  "",
);
assert.equal(factualWarnings(safeShopInvitation, floristBrief).length, 0);
const shopInvitationWithSafeLead = enrichPlan(
  {
    ...ungroundedShopInvitation,
    cards: [{
      ...ungroundedShopInvitation.cards[0],
      description: "A bouquet for a quiet morning. Visit our shop to select your everyday bouquet.",
    }],
  },
  floristBrief,
  "story",
  [],
);
assert.equal(
  shopInvitationWithSafeLead.cards[0].description,
  "A bouquet for a quiet morning.",
  "Removing an unsupported physical invitation should preserve safe copy in the same carousel.",
);
assert.equal(
  enrichPlan(
    ungroundedShopInvitation,
    "Visit our shop to choose from the florist's bouquet collection.",
    "story",
    [],
  ).cards[0].description,
  "Visit our shop to select your everyday bouquet.",
);
const repeatedGeneratedCopy = enrichPlan(
  {
    ...p,
    cards: [
      { ...p.cards[0], description: "A bloom opens toward the morning light." },
      { ...p.cards[1], description: "A bloom opens toward the morning light." },
      { ...p.cards[2], description: "A stem settles into a clear glass vase." },
    ],
  },
  floristBrief,
  "picture",
  [],
);
assert.equal(repeatedGeneratedCopy.cards[0].description, "A bloom opens toward the morning light.");
assert.equal(repeatedGeneratedCopy.cards[1].description, "");
assert.equal(repeatedGeneratedCopy.cards[2].description, "A stem settles into a clear glass vase.");
const requestedRepeatedCopy = enrichPlan(
  {
    ...p,
    cards: [
      { ...p.cards[0], description: "Keep this refrain." },
      { ...p.cards[1], description: "Keep this refrain." },
      { ...p.cards[2], description: "A stem settles into a clear glass vase." },
    ],
  },
  `${floristBrief} Use the exact refrain “Keep this refrain.” on every card.`,
  "picture",
  [],
);
assert.equal(requestedRepeatedCopy.cards[0].description, "Keep this refrain.");
assert.equal(requestedRepeatedCopy.cards[1].description, "Keep this refrain.");
const potteryAvailabilityBrief = "A small ceramics studio introduces a cobalt-glazed bowl.";
const ungroundedPotteryAvailability = {
  ...p,
  subject: "pottery",
  cards: [
    {
      ...p.cards[0],
      headline: "The Finished Bowl",
      description: "Explore the completed cobalt-glazed bowl, available now from the studio.",
    },
  ],
};
assert.ok(
  factualWarnings(ungroundedPotteryAvailability, potteryAvailabilityBrief).some((warning) =>
    warning.includes("available now"),
  ),
);
const safePotteryAvailability = enrichPlan(
  ungroundedPotteryAvailability,
  potteryAvailabilityBrief,
  "picture",
  [],
);
assert.equal(
  safePotteryAvailability.cards[0].description,
  "Explore the completed cobalt-glazed bowl.",
);
assert.equal(
  enrichPlan(
    {
      ...ungroundedPotteryAvailability,
      cards: [{ ...ungroundedPotteryAvailability.cards[0], description: "Available now." }],
    },
    potteryAvailabilityBrief,
    "picture",
    [],
  ).cards[0].description,
  "",
  "Removing unsupported availability should not replace it with generic collection copy.",
);
assert.equal(factualWarnings(safePotteryAvailability, potteryAvailabilityBrief).length, 0);
assert.equal(
  factualWarnings(
    { ...ungroundedPotteryAvailability, cards: [{ ...ungroundedPotteryAvailability.cards[0], description: "A completed bowl rests on the table." }] },
    potteryAvailabilityBrief,
  ).length,
  0,
);
const ungroundedPotteryMethod = {
  ...ungroundedPotteryAvailability,
  cards: [
    {
      ...ungroundedPotteryAvailability.cards[0],
      description: "A new studio bowl takes shape in clay before firing.",
    },
  ],
};
assert.ok(
  factualWarnings(ungroundedPotteryMethod, potteryAvailabilityBrief).some((warning) =>
    warning.includes("before firing"),
  ),
);
const ungroundedKilnClaim = {
  ...ungroundedPotteryMethod,
  cards: [
    {
      ...ungroundedPotteryMethod.cards[0],
      headline: "The Kiln",
      description: "The vessel emerges transformed through the heat of the kiln.",
      visualDescription: "Hands shape the bowl on a rotating wheel.",
      imagePrompt: "A cobalt-glazed bowl with pigment marks on a warm kiln shelf.",
    },
  ],
  creativeDirections: [
    {
      id: "pottery-process-check",
      name: "Product study",
      concept: "A bowl moves from clay to table.",
      motif: "the bowl",
      visualApproach: "product",
      scenes: [
        {
          visualDescription: "Hands shape a bowl on a potter's wheel.",
          imagePrompt: "A kiln shelf holds a cobalt bowl with glaze and pigment.",
        },
      ],
    },
  ],
};
assert.ok(
  factualWarnings(ungroundedKilnClaim, potteryAvailabilityBrief).some((warning) =>
    warning.toLowerCase().includes("kiln"),
  ),
);
const safeKilnClaim = enrichPlan(
  ungroundedKilnClaim,
  "A small ceramics studio introduces a cobalt bowl.",
  "picture",
  [],
);
assert.equal(safeKilnClaim.cards[0].headline, "The Form");
assert.equal(safeKilnClaim.cards[0].description, "The bowl's final form comes into view.");
assert.equal(
  safeKilnClaim.cards[0].visualDescription,
  "A cobalt bowl resting on a simple cream tabletop.",
);
assert.doesNotMatch(safeKilnClaim.cards[0].visualDescription, /kiln|wheel/i);
assert.doesNotMatch(safeKilnClaim.cards[0].imagePrompt, /kiln|glaze|pigment/i);
assert.doesNotMatch(safeKilnClaim.creativeDirections[0].scenes[0].visualDescription, /kiln|wheel/i);
assert.doesNotMatch(safeKilnClaim.creativeDirections[0].scenes[0].imagePrompt, /kiln|glaze|pigment/i);
assert.equal(factualWarnings(safeKilnClaim, "A small ceramics studio introduces a cobalt bowl.").length, 0);
const explicitlyRequestedKiln = enrichPlan(
  ungroundedKilnClaim,
  "A small ceramics studio introduces a cobalt bowl. Show it entering the kiln.",
  "picture",
  [],
);
assert.equal(explicitlyRequestedKiln.cards[0].headline, "The Kiln");
assert.match(explicitlyRequestedKiln.cards[0].description, /kiln/i);
const safePotteryMethod = enrichPlan(
  ungroundedPotteryMethod,
  potteryAvailabilityBrief,
  "picture",
  [],
);
assert.equal(
  safePotteryMethod.cards[0].description,
  "A new studio bowl takes shape in clay.",
);
assert.equal(factualWarnings(safePotteryMethod, potteryAvailabilityBrief).length, 0);
assert.equal(
  enrichPlan(
    ungroundedPotteryMethod,
    `${potteryAvailabilityBrief} Show the bowl before firing.`,
    "picture",
    [],
  ).cards[0].description,
  "A new studio bowl takes shape in clay before firing.",
);
assert.equal(
  enrichPlan(
    ungroundedPotteryAvailability,
    "The cobalt bowl is available now from the studio.",
    "picture",
    [],
  ).cards[0].description,
  "Explore the completed cobalt-glazed bowl, available now from the studio.",
);
const ungroundedSoftwareStory = {
  ...p,
  cards: [
    {
      ...p.cards[0],
      headline: "Know exactly what is due",
      description:
        "Designed to show sent, pending, and completed invoices together in one calm space. Clear visual timelines keep cash flow predictable without the stress. Tap the send button to dispatch the invoice via email directly from the app. View real-time progress from sent to processing. Create professional documents at your desk with ease. Experience a simple, streamlined conclusion to your project. Start with a free trial today.",
    },
  ],
};
const softwareWarnings = factualWarnings(
  ungroundedSoftwareStory,
  "A quiet budgeting app helps new freelancers stay on top of their invoices.",
);
for (const claim of ["exactly", "timelines", "cash flow", "predictable", "without the stress", "free trial", "designed to", "pending", "completed", "one calm space", "send button", "via email", "directly from the app", "real-time", "processing", "professional", "with ease", "simple", "streamlined"])
  assert.ok(
    softwareWarnings.some((warning) => warning.toLowerCase().includes(claim)),
    `Expected an unsupported ${claim} claim to be flagged`,
  );
const factNotice = renderToStaticMarkup(
  React.createElement(FactCheckNotice, { checks: softwareWarnings }),
);
assert.match(factNotice, /<details open/);
assert.match(factNotice, /Check these details/);
assert.match(factNotice, /free trial/);
assert.match(factNotice, /pending/);
assert.match(factNotice, /real-time/);
assert.match(factNotice, /processing/);
assert.match(factNotice, /professional/);
assert.match(factNotice, /with ease/);
assert.match(factNotice, /streamlined/);
assert.equal(
  renderToStaticMarkup(React.createElement(FactCheckNotice, { checks: [] })),
  "",
);
assert.equal(
  factualWarnings(
    ungroundedSoftwareStory,
    "A quiet budgeting app is designed to show sent, pending, and completed invoices together in one calm space, offers a free trial with visual timelines and predictable cash flow, without the stress. It has a send button, sends invoice via email directly from the app. Know exactly what is due. View real-time progress from sent to processing. Create professional documents at the desk with ease and offer a simple, streamlined conclusion.",
  ).length,
  0,
);
const deviceStoryRenders = Array.from({ length: 5 }, (_, sceneIndex) =>
  renderToStaticMarkup(
    React.createElement(CarouselDirectionArtwork, {
      subject: "device",
      scene: [
        "One idea waits inside a quiet screen.",
        "Three thoughts connect along a path.",
        "The connected thoughts settle into a clear sequence.",
        "A shared planning map joins the pieces.",
        "One next action is highlighted for the team.",
      ][sceneIndex],
      sceneIndex,
      approach: "product",
      motif: "A line moves from backlog to next step.",
      accent: "#b87546",
      paper: "#f4ecdc",
      ink: "#173b32",
    }),
  ),
);
assert.equal(new Set(deviceStoryRenders).size, 5);
const potteryHero = renderToStaticMarkup(
  React.createElement(CarouselDirectionArtwork, {
    subject: "pottery",
    scene: "A finished cobalt ceramic bowl isolated on paper.",
    sceneIndex: 2,
    approach: "product",
    motif: "One bowl moves from raw clay to finished glaze.",
    accent: "#3e6f9a",
    paper: "#f4ecdc",
    ink: "#382e26",
  }),
);
assert.ok(potteryHero.includes("M118 284Q300 420 482 284L448 432Q300 510 152 432Z"));
assert.ok(!potteryHero.includes("M160 320Q172 282 185 320"));
const potteryForm = renderToStaticMarkup(
  React.createElement(CarouselDirectionArtwork, {
    subject: "pottery",
    scene: "Freshly formed clay on a pottery wheel.",
    sceneIndex: 0,
    approach: "product",
    motif: "The same bowl changes from clay to cobalt glaze.",
    accent: "#3e6f9a",
    paper: "#f4ecdc",
    ink: "#382e26",
  }),
);
assert.ok(potteryForm.includes("M118 300Q128 386 169 432Q300 486 431 432Q472 386 482 300Z"));
assert.ok(potteryForm.includes("ellipse cx=\"300\" cy=\"300\" rx=\"182\" ry=\"50\""));
const potteryGlazeDetail = renderToStaticMarkup(
  React.createElement(CarouselDirectionArtwork, {
    subject: "pottery",
    scene: "Macro close-up of cobalt glaze texture on the ceramic rim.",
    sceneIndex: 1,
    approach: "product",
    motif: "The same bowl changes from clay to cobalt glaze.",
    accent: "#3e6f9a",
    paper: "#f4ecdc",
    ink: "#382e26",
  }),
);
assert.ok(potteryGlazeDetail.includes("M-70 274Q300 144 670 274"));
assert.ok(!potteryGlazeDetail.includes("M164 205H436"));
const fivePotteryScenes = [
  "Fresh clay opens on the wheel.",
  "Macro close-up of the cobalt glaze at the rim.",
  "One finished cobalt bowl takes focus.",
  "A bowl and glaze brushes rest on the worktable.",
  "An overhead view settles on the finished bowl at the worktable.",
].map((scene, sceneIndex) =>
  renderToStaticMarkup(
    React.createElement(CarouselDirectionArtwork, {
      subject: "pottery",
      scene,
      sceneIndex,
      approach: "product",
      motif: "One bowl moves from raw clay to finished glaze.",
      accent: "#3e6f9a",
      paper: "#f4ecdc",
      ink: "#382e26",
    }),
  ),
);
assert.equal(new Set(fivePotteryScenes).size, 5);
const fiveFlowerScenes = [
  "One unopened coral bud rests on a single stem.",
  "A single flower opens its petals in warm light.",
  "Two flower stems gather with leaves.",
  "A complete bouquet rises from simple wrapping.",
  "A hand offers one selected bloom forward.",
].map((scene, sceneIndex) =>
  renderToStaticMarkup(
    React.createElement(CarouselDirectionArtwork, {
      subject: "flower",
      scene,
      sceneIndex,
      approach: "product",
      motif: "One stem becomes a bouquet, then a chosen flower is offered.",
      accent: "#c56583",
      paper: "#f4ecdc",
      ink: "#173b32",
    }),
  ),
);
assert.equal(new Set(fiveFlowerScenes).size, 5);
const fiveBreadScenes = Array.from({ length: 5 }, (_, sceneIndex) =>
  renderToStaticMarkup(
    React.createElement(CarouselDirectionArtwork, {
      subject: "bread",
      scene: [
        "A golden loaf anchors the opening.",
        "A macro study of the crackled crust.",
        "Three slices gather for sharing.",
        "Bread rests with a butter knife on the table.",
        "An overhead loaf holds the closing frame.",
      ][sceneIndex],
      sceneIndex,
      approach: "product",
      motif: "One loaf moves from the oven to the table.",
      accent: "#b87546",
      paper: "#f4ecdc",
      ink: "#382e26",
    }),
  ),
);
assert.equal(new Set(fiveBreadScenes).size, 5);
const breadPicturePlan = {
  ...exampleCarousel(5, "picture", "studio", "portrait"),
  subject: "bread",
};
const breadPictureRenders = breadPicturePlan.cards.map((_, index) =>
  renderToStaticMarkup(
    React.createElement(PictureCard, {
      plan: breadPicturePlan,
      brand: directionTestBrand,
      index,
      media: [],
    }),
  ),
);
assert.equal(new Set(breadPictureRenders).size, 5);
const potteryOnWorktable = renderToStaticMarkup(
  React.createElement(CarouselDirectionArtwork, {
    subject: "pottery",
    scene: "A completed cobalt bowl on a wooden worktable.",
    sceneIndex: 2,
    approach: "product",
    motif: "A finished bowl carries one cobalt glaze band.",
    accent: "#3e6f9a",
    paper: "#f4ecdc",
    ink: "#382e26",
  }),
);
assert.ok(potteryOnWorktable.includes("M128 296Q300 420 472 296L438 422Q300 502 162 422Z"));
const bottleStoryRenders = [0, 1, 2].map((sceneIndex) =>
  renderToStaticMarkup(
    React.createElement(CarouselDirectionArtwork, {
      subject: "bottle",
      scene: [
        "A serum bottle starts a quiet evening ritual.",
        "Cooling serum meets skin as a drop falls.",
        "A serum bottle rests in the evening stillness.",
      ][sceneIndex],
      sceneIndex,
      approach: "product",
      motif: "A skincare serum moves from a first touch to a restful finish.",
      accent: "#b87546",
      paper: "#f4ecdc",
      ink: "#173b32",
    }),
  ),
);
assert.equal(new Set(bottleStoryRenders).size, 3);
assert.ok(bottleStoryRenders.every((markup) => markup.includes('y="90"')));
const serumPicturePlan = {
  ...exampleCarousel(3, "picture", "studio", "portrait"),
  title: "Evening Ritual Serum Campaign",
  subject: "bottle",
  cards: [
    { headline: "A moment of calm", description: "Begin your evening by setting the scene for restoration.", visualDescription: "A serum bottle in a warm pool of evening light.", eyebrow: "", icon: "none", role: "introduction" },
    { headline: "Texture and touch", description: "Slow down as the cooling serum meets your skin.", visualDescription: "A close serum drop falls toward a soft surface.", eyebrow: "", icon: "none", role: "process" },
    { headline: "Restorative stillness", description: "Prepare for the evening ahead with this simple act.", visualDescription: "A serum bottle rests as evening light settles.", eyebrow: "", icon: "none", role: "resolution" },
  ],
};
const serumPictureRenders = serumPicturePlan.cards.map((_, index) =>
  renderToStaticMarkup(
    React.createElement(PictureCard, {
      plan: serumPicturePlan,
      brand: { ...directionTestBrand, ground: "#f4ecdc", ink: "#382e26", accent: "#b87546" },
      index,
      media: [],
    }),
  ),
);
assert.ok(serumPictureRenders[0].includes('stroke-dasharray="3 14"'));
assert.ok(serumPictureRenders[1].includes("M410 190C410 220 385 233"));
assert.ok(serumPictureRenders[2].includes("M435 115A44 44"));
const devicePicturePlan = {
  ...exampleCarousel(3, "picture", "studio", "portrait"),
  title: "Freelance Invoicing App",
  subject: "device",
  cards: [
    { headline: "Bring the open invoices into view", description: "See the work that needs attention.", visualDescription: "An invoice screen with a short queue.", eyebrow: "", icon: "none", role: "hook" },
    { headline: "Give every due date a place", description: "Move through the sequence one invoice at a time.", visualDescription: "A clear timeline for due dates.", eyebrow: "", icon: "none", role: "body" },
    { headline: "Choose the next small step", description: "Explore a calmer way to organize your work.", visualDescription: "A completed invoice sequence.", eyebrow: "", icon: "none", role: "invitation" },
  ],
};
const productDeviceMarkup = renderToStaticMarkup(
  React.createElement(CarouselDirectionArtwork, {
    subject: misclassifiedInvoicePlan.subject,
    scene: "A fountain pen touching an invoice on a warm desk.",
    sceneIndex: 0,
    approach: "product",
    motif: "paper",
    accent: "#b87546",
    paper: "#f4ecdc",
    ink: "#173b32",
  }),
);
assert.match(productDeviceMarkup, /width="220" height="340"/);
const workflowSymbolMarkup = renderToStaticMarkup(
  React.createElement(CarouselDirectionArtwork, {
    subject: "device",
    scene: "A copper sphere rolls across a cream plane.",
    sceneIndex: 0,
    approach: "symbolic",
    motif: "abstract",
    accent: "#b87546",
    paper: "#f4ecdc",
    ink: "#173b32",
  }),
);
assert.match(workflowSymbolMarkup, /M74 452C95 452 78 374 132 374/);
const devicePictureRenders = devicePicturePlan.cards.map((_, index) =>
  renderToStaticMarkup(
    React.createElement(PictureCard, {
      plan: devicePicturePlan,
      brand: { ...directionTestBrand, ground: "#f4ecdc", ink: "#382e26", accent: "#b87546" },
      index,
      media: [],
    }),
  ),
);
assert.equal(pictureLayout(devicePicturePlan, 1).overflow, false);
assert.equal(pictureLayout(devicePicturePlan, 1).size, 72);
assert.ok(devicePictureRenders[0].includes("M230 195H425M230 270H425"));
assert.ok(devicePictureRenders[1].includes("M238 280H430"));
assert.ok(devicePictureRenders[2].includes("M262 270L283 291L321 245"));
const floristDirectionPlan = {
  ...exampleCarousel(5, "picture", "collage", "portrait"),
  subject: "flower",
  cards: exampleCarousel(5, "picture", "collage", "portrait").cards.map((card) => ({
    ...card,
    visualDescription: "A simple flower stem on paper.",
  })),
  creativeDirections: ["product", "symbolic", "environmental"].map((visualApproach) => ({
    id: visualApproach,
    name: visualApproach,
    concept: "A different visual story.",
    motif: "paper curves",
    visualApproach,
    scenes: Array.from({ length: 5 }, (_, index) => ({
      visualDescription: index === 1 ? "Two paper curves meet in open space." : "A paper oval floats beside a small circle.",
      imagePrompt: "Paper shapes on a calm background.",
    })),
  })),
  selectedDirectionId: "symbolic",
};
const selectedSymbolicPicture = renderToStaticMarkup(
  React.createElement(PictureCard, {
    plan: floristDirectionPlan,
    brand: { ...directionTestBrand, ground: "#f4ecdc", ink: "#382e26", accent: "#b87546" },
    index: 1,
    media: [],
  }),
);
assert.match(selectedSymbolicPicture, /data-carousel-layout="split"/);
assert.match(selectedSymbolicPicture, /ellipse cx="125"|path d="M125 385/);
assert.ok(selectedSymbolicPicture.includes('fill="#b87546"'));
const unsupportedSerumClaims = factualWarnings(
  { ...p, subject: "bottle", cards: [{ ...p.cards[0], headline: "Restorative stillness", description: "A cooling serum meets skin." }] },
  "A new skincare serum helps people build an evening ritual.",
);
assert.ok(unsupportedSerumClaims.some((warning) => warning.includes("cooling")));
assert.ok(unsupportedSerumClaims.some((warning) => warning.includes("Restorative")));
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
