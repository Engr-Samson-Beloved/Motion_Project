import { NEUTRAL, type BrandProfile } from "./brand";
import type { CarouselMode, CarouselPlan, CarouselStyle } from "./carousel";

type DirectionSeed = {
  name: string;
  concept: string;
  motif: string;
  visualApproach: "product" | "symbolic" | "environmental";
  scenes: [string, string, string, string, string];
};

type ExampleSeed = {
  id: string;
  title: string;
  label: string;
  prompt: string;
  mode: CarouselMode;
  style: CarouselStyle;
  subject: NonNullable<CarouselPlan["subject"]>;
  motif: string;
  brand: Pick<BrandProfile, "name" | "ground" | "ink" | "muted" | "accent" | "line">;
  headlines: [string, string, string, string, string];
  descriptions: [string, string, string, string, string];
  layouts: [
    NonNullable<CarouselPlan["cards"][number]["layout"]>,
    NonNullable<CarouselPlan["cards"][number]["layout"]>,
    NonNullable<CarouselPlan["cards"][number]["layout"]>,
    NonNullable<CarouselPlan["cards"][number]["layout"]>,
    NonNullable<CarouselPlan["cards"][number]["layout"]>,
  ];
  directions: [DirectionSeed, DirectionSeed, DirectionSeed];
};

export type CarouselExample = {
  id: string;
  title: string;
  label: string;
  prompt: string;
  brand: BrandProfile;
  plan: CarouselPlan;
};

const makeExample = (seed: ExampleSeed): CarouselExample => {
  const brand: BrandProfile = {
    ...NEUTRAL,
    id: `sample-${seed.id}`,
    name: seed.brand.name,
    ground: seed.brand.ground,
    ink: seed.brand.ink,
    muted: seed.brand.muted,
    accent: seed.brand.accent,
    line: seed.brand.line,
  };
  const directions = seed.directions.map((direction, directionIndex) => ({
    id: `sample-${seed.id}-direction-${directionIndex + 1}`,
    name: direction.name,
    concept: direction.concept,
    motif: direction.motif,
    visualApproach: direction.visualApproach,
    scenes: direction.scenes.map((visualDescription) => ({
      visualDescription,
      imagePrompt: `${visualDescription} ${seed.brand.accent} accents, ${seed.brand.ground} ground, clear composition, no lettering.`,
    })),
  }));
  const plan: CarouselPlan = {
    version: 1,
    type: "carousel",
    title: seed.title,
    brandName: seed.brand.name,
    mode: seed.mode,
    style: seed.style,
    format: "portrait",
    subject: seed.subject,
    motif: seed.motif,
    cards: seed.headlines.map((headline, index) => ({
      id: `sample-${seed.id}-card-${index + 1}`,
      headline,
      description: seed.descriptions[index],
      eyebrow: index === 0 ? seed.title : `0${index + 1} / 05`,
      role: index === 0 ? "hook" : index === 4 ? "invitation" : "story",
      layout: seed.layouts[index],
      visualDescription: seed.directions[0].scenes[index],
      imagePrompt: seed.directions[0].scenes[index],
      icon: "none",
    })),
    creativeDirections: directions,
    selectedDirectionId: directions[0].id,
  };
  return {
    id: seed.id,
    title: seed.title,
    label: seed.label,
    prompt: seed.prompt,
    brand,
    plan,
  };
};

/** Finished examples built from the strongest tested carousel briefs. */
export const carouselExamples: CarouselExample[] = [
  makeExample({
    id: "fern-fable",
    title: "A bud to bouquet",
    label: "Picture-led · collage · florist",
    prompt:
      "A florist needs a five-card picture-led carousel: one bud opens, stems gather into a bouquet, then invite people to choose a flower. Use cream, coral and leaf green.",
    mode: "picture",
    style: "collage",
    subject: "flower",
    motif: "One flower grows into a gathered bouquet.",
    brand: {
      name: "",
      ground: "#f3ecdf",
      ink: "#233b31",
      muted: "#627268",
      accent: "#df765f",
      line: "#d9cdbb",
    },
    headlines: [
      "One bud, one beginning.",
      "Petals open to the light.",
      "Stems find their rhythm.",
      "A bouquet gathers its shape.",
      "Choose the bloom that feels like you.",
    ],
    descriptions: [
      "A small start holds a little promise.",
      "One flower changes the whole frame.",
      "Different stems meet in one gesture.",
      "A fuller shape comes into view.",
      "Find a flower to take into your day.",
    ],
    layouts: ["hero", "split", "poster", "caption", "hero"],
    directions: [
      {
        name: "Petal progression",
        concept: "Follow a real bloom from a single bud to a gathered bouquet.",
        motif: "A flower opening",
        visualApproach: "product",
        scenes: [
          "A closed coral bud rests alone on a warm paper field.",
          "One flower opens in a close crop, petals catching a thin rim of light.",
          "Three stems cross at different angles around one open bloom.",
          "A small bouquet rises from a loose bundle of green stems.",
          "One coral flower sits beside the gathered bouquet with room to choose.",
        ],
      },
      {
        name: "Paper bloom",
        concept: "Turn the flower's growth into oversized cut-paper forms and curved marks.",
        motif: "Paper petals joining",
        visualApproach: "symbolic",
        scenes: [
          "A single coral paper oval floats beside one small green dot.",
          "Two curved paper petals turn toward one another across open space.",
          "Three folded shapes meet around a small cream centre.",
          "Layered paper petals gather into a loose bouquet silhouette.",
          "One bright petal rests apart from the finished paper bloom.",
        ],
      },
      {
        name: "Window-side florist",
        concept: "Let the light, work surface and surrounding stems carry the story.",
        motif: "A florist's sunlit table",
        visualApproach: "environmental",
        scenes: [
          "A lone bud lies across a pale counter beneath a tall shop window.",
          "Several stems cast long shadows over a window-side work table.",
          "A loose group of flowers sits among clipped leaves and paper offcuts.",
          "A gathered bouquet stands near a bright window and quiet wall.",
          "A small bucket of flowers rests beside the open counter.",
        ],
      },
    ],
  }),
  makeExample({
    id: "northline-ceramics",
    title: "A cobalt bowl, in five lines",
    label: "Text-led · editorial · ceramics",
    prompt:
      "Write a five-card text-led story for a ceramics brand around one cobalt bowl, from clay-colored earth to a place on the table. Use cobalt, cream and terracotta. Keep the lines concise and avoid claims.",
    mode: "text",
    style: "editorial",
    subject: "pottery",
    motif: "Cobalt gives one quiet bowl a clear place.",
    brand: {
      name: "Northline Ceramics",
      ground: "#f0ece4",
      ink: "#282b30",
      muted: "#686b70",
      accent: "#315ca8",
      line: "#d6d0c6",
    },
    headlines: [
      "Earth, in a quiet curve.",
      "A shape gathers.",
      "Cobalt changes the rhythm.",
      "Light rests inside the rim.",
      "At home on the table.",
    ],
    descriptions: [
      "The first line begins close to the ground.",
      "One measured silhouette holds the eye.",
      "A deep blue mark draws the next pause.",
      "A single rim becomes the whole composition.",
      "The bowl leaves room for what comes next.",
    ],
    layouts: ["hero", "quote", "list", "diagram", "caption"],
    directions: [
      {
        name: "The vessel",
        concept: "Give the bowl a sequence of changing scale, surface and point of view.",
        motif: "A cobalt bowl",
        visualApproach: "product",
        scenes: [
          "A soft clay-colored mound sits low beneath a large quiet headline.",
          "The rim of a simple bowl fills a close, off-centre crop.",
          "A cobalt curve crosses the bowl's open surface in one confident mark.",
          "Light catches the inner curve while the outer silhouette falls away.",
          "One finished bowl rests in a broad field of table linen.",
        ],
      },
      {
        name: "Cobalt line",
        concept: "Build a typographic sequence around a blue line that changes shape.",
        motif: "A line becoming a vessel",
        visualApproach: "symbolic",
        scenes: [
          "A cobalt dot sits at the lower edge of generous cream space.",
          "The dot stretches into one open blue arc below the headline.",
          "The arc bends into an incomplete circle with one deliberate break.",
          "A second terracotta curve answers the blue line from a distance.",
          "The two lines settle into a quiet bowl-shaped mark.",
        ],
      },
      {
        name: "Table and light",
        concept: "Place the bowl in three distinct table scenes with changing daylight.",
        motif: "A bowl in its setting",
        visualApproach: "environmental",
        scenes: [
          "A pale table corner meets a cool blue shadow from the window.",
          "The bowl appears beside a folded cloth in morning side light.",
          "A blue reflection moves across the table beside the bowl's rim.",
          "Long window shadows cross a quiet dining surface and empty chair.",
          "The bowl rests at one place setting with open space around it.",
        ],
      },
    ],
  }),
  makeExample({
    id: "loop-planning",
    title: "From scattered idea to next step",
    label: "Story-led · blueprint · software",
    prompt:
      "Tell a five-card story for a team-planning app: one scattered idea becomes a shared next step. End with ‘Plan what comes next.’ Use deep blue, warm white and lime; invent no features or results.",
    mode: "story",
    style: "blueprint",
    subject: "device",
    motif: "Loose thoughts settle into a shared direction.",
    brand: {
      name: "Loop",
      ground: "#14263b",
      ink: "#f4f5ef",
      muted: "#c4d0d4",
      accent: "#b5d86a",
      line: "#334a5c",
    },
    headlines: [
      "A scattered start.",
      "The pieces begin to connect.",
      "One clear sequence.",
      "A shared view takes shape.",
      "Plan what comes next.",
    ],
    descriptions: [
      "Every project starts as an idea without a place yet.",
      "Separate thoughts move toward a common space.",
      "A loose set of notes finds an order.",
      "The larger picture becomes easier to see.",
      "Leave the next move open and visible.",
    ],
    layouts: ["split", "diagram", "hero", "caption", "poster"],
    directions: [
      {
        name: "Interface journey",
        concept: "Show one abstract screen changing from loose notes to a shared overview.",
        motif: "A screen finding structure",
        visualApproach: "product",
        scenes: [
          "A dark tablet holds one lime note in a wide field of empty space.",
          "Three abstract note blocks gather inside the same quiet interface.",
          "The blocks align into a simple connected sequence on screen.",
          "A wider view reveals the full arrangement without readable interface copy.",
          "One open screen points toward a single next action.",
        ],
      },
      {
        name: "Path to clarity",
        concept: "Let separated marks become a continuous lime path across the cards.",
        motif: "A line connecting loose points",
        visualApproach: "symbolic",
        scenes: [
          "Three small lime points sit far apart on deep blue paper.",
          "A thin line begins to bridge two points across the frame.",
          "The line curves through a small cluster of ordered marks.",
          "A continuous path reaches one bright shared node.",
          "The final point rests beside a clear open path forward.",
        ],
      },
      {
        name: "Working space",
        concept: "Make the environment of shared planning the central visual story.",
        motif: "A shared desk and display",
        visualApproach: "environmental",
        scenes: [
          "One small note sits at the edge of a dark shared work table.",
          "Loose paper squares spread across the table under one warm light.",
          "The squares gather into a deliberate row beside an open tablet.",
          "Two seats face a single screen in a quiet, organized room.",
          "A clear table and one open screen hold space for the next step.",
        ],
      },
    ],
  }),
];
