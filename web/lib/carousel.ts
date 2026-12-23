import type { BrandProfile } from "./brand";
export type CarouselMode = "text" | "story" | "picture" | "information";
export const carouselModeLabel = (mode: CarouselMode) =>
  mode === "picture"
    ? "Picture-led story"
    : mode === "story"
      ? "Connected story"
      : mode === "information"
        ? "Information-led"
        : "Text-led";
export type CarouselStyle =
  | "editorial"
  | "bold"
  | "minimal"
  | "studio"
  | "collage"
  | "blueprint";
export type CarouselIcon =
  | "spark"
  | "cup"
  | "target"
  | "check"
  | "path"
  | "leaf"
  | "clock"
  | "message"
  | "arrow"
  | "none";
export type CarouselCard = {
  id: string;
  headline: string;
  description: string;
  eyebrow: string;
  icon: CarouselIcon;
  role: string;
  layout?:
    | "hero"
    | "split"
    | "poster"
    | "caption"
    | "quote"
    | "list"
    | "diagram";
  visualDescription?: string;
  imagePrompt?: string;
  assetId?: string;
  crop?: "cover" | "contain";
};
export type CarouselCreativeDirection = {
  id: string;
  name: string;
  concept: string;
  motif: string;
  visualApproach: "product" | "symbolic" | "environmental";
  scenes: Array<{
    visualDescription: string;
    imagePrompt: string;
  }>;
};
export type CarouselPlan = {
  version: 1;
  type: "carousel";
  title: string;
  brandName: string;
  mode: CarouselMode;
  style: CarouselStyle;
  format: "portrait" | "square" | "tall" | "story" | "wide";
  subject?:
    | "coffee"
    | "tea"
    | "bread"
    | "pottery"
    | "dish"
    | "bottle"
    | "device"
    | "lamp"
    | "leaf"
    | "flower"
    | "apparel"
    | "parcel"
    | "bicycle"
    | "abstract";
  motif: string;
  fontFamily?: string;
  creativeDirections?: CarouselCreativeDirection[];
  selectedDirectionId?: string;
  cards: CarouselCard[];
};
export type CarouselDraft = {
  id: string;
  plan: CarouselPlan;
  brand: BrandProfile;
  brief: string;
  updatedAt: number;
  media?: import("./carousel-design").CarouselMedia[];
  inspirationSummary?: string;
  promptHistory?: string[];
  approvedSignature?: string;
};
export const carouselIcons: CarouselIcon[] = [
  "spark",
  "cup",
  "target",
  "check",
  "path",
  "leaf",
  "clock",
  "message",
  "arrow",
  "none",
];
const text = (v: unknown, fallback = "") =>
  typeof v === "string" ? v.trim() : fallback;
export function parseCarousel(
  raw: string,
  count: 1 | 3 | 5,
  mode: CarouselMode,
  style: CarouselStyle,
  format: CarouselPlan["format"],
): CarouselPlan {
  let value = JSON.parse(
    raw
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, ""),
  );
  if (
    Array.isArray(value) &&
    value.length === 1 &&
    value[0] &&
    typeof value[0] === "object" &&
    !Array.isArray(value[0])
  )
    value = value[0];
  if (
    Array.isArray(value) &&
    value.length === 3 &&
    value.every(
      (option) =>
        option &&
        typeof option === "object" &&
        !Array.isArray(option) &&
        Array.isArray((option as Record<string, unknown>).cards) &&
        ((option as Record<string, unknown>).cards as unknown[]).length === count,
    )
  ) {
    const options = value as Record<string, unknown>[];
    const baseCards = options[0].cards as unknown[];
    const sameCopy = options.every((option) =>
      (option.cards as unknown[]).every((candidate, index) => {
        const base = record(baseCards[index]);
        const card = record(candidate);
        return (
          text(base.headline) === text(card.headline) &&
          text(base.description) === text(card.description)
        );
      }),
    );
    const hasScenes = options.every((option) =>
      (option.cards as unknown[]).every((candidate) =>
        text(record(candidate).visualDescription),
      ),
    );
    if (sameCopy && hasScenes) {
      const approaches = ["product", "symbolic", "environmental"] as const;
      value = {
        ...options[0],
        creativeDirections: options.map((option, index) => {
          const scenes = option.cards as unknown[];
          const firstScene = text(record(scenes[0]).visualDescription);
          const finalScene = text(record(scenes[count - 1]).visualDescription);
          return {
            name: text(option.title) || `Direction ${index + 1}`,
            concept: `A visual sequence moves from ${firstScene} to ${finalScene}`,
            motif: text(option.motif) || text(option.title),
            visualApproach: approaches[index],
            scenes: scenes.map((candidate) => {
              const card = record(candidate);
              const visualDescription = text(card.visualDescription);
              return {
                visualDescription,
                imagePrompt: text(card.imagePrompt, visualDescription),
              };
            }),
          };
        }),
      };
    }
  }
  if (!value || !Array.isArray(value.cards) || value.cards.length !== count)
    throw new Error(
      `The storyboard needs exactly ${count} cards. Your completed response is saved for recovery.`,
    );
  const cards = value.cards.map((c: Record<string, unknown>, i: number) => {
    if (!c || !text(c.headline))
      throw new Error(`Card ${i + 1} needs a headline.`);
    return {
      id: `card-${i + 1}`,
      headline: text(c.headline),
      description: text(c.description),
      eyebrow: text(c.eyebrow),
      role: text(c.role),
      layout: [
        "hero",
        "split",
        "poster",
        "caption",
        "quote",
        "list",
        "diagram",
      ].includes(String(c.layout))
        ? (c.layout as "hero")
        : undefined,
      visualDescription: text(c.visualDescription),
      imagePrompt: text(c.imagePrompt),
      assetId: text(c.assetId) || undefined,
      icon: carouselIcons.includes(c.icon as CarouselIcon)
        ? (c.icon as CarouselIcon)
        : "none",
    };
  });
  const directionRows = Array.isArray(value.creativeDirections)
    ? value.creativeDirections
    : [];
  const approaches = ["product", "symbolic", "environmental"] as const;
  const usedApproaches = new Set<(typeof approaches)[number]>();
  const parsedDirections = directionRows.map((rawDirection: unknown, i: number) => {
    const direction = record(rawDirection);
    const requestedApproach = text(direction.visualApproach || direction.approach);
    const scenes = Array.isArray(direction.scenes)
      ? direction.scenes.map((rawScene: unknown) => {
          const scene = record(rawScene);
          const visualDescription = text(scene.visualDescription);
          return {
            visualDescription,
            imagePrompt: text(scene.imagePrompt, visualDescription),
          };
        })
      : [];
    const requestedIsAvailable = approaches.includes(
      requestedApproach as (typeof approaches)[number],
    ) && !usedApproaches.has(requestedApproach as (typeof approaches)[number]);
    const assignedApproach = requestedIsAvailable
      ? (requestedApproach as (typeof approaches)[number])
      : approaches.find((approach) => !usedApproaches.has(approach)) ||
        approaches[i % approaches.length];
    usedApproaches.add(assignedApproach);
    return {
      id: `direction-${i + 1}`,
      name: text(direction.name) || text(direction.title),
      concept: text(direction.concept) || text(direction.description),
      motif: text(direction.motif),
      visualApproach: assignedApproach,
      scenes,
    };
  });
  const creativeDirections =
    parsedDirections.length === 3 &&
    parsedDirections.every(
      (direction: CarouselCreativeDirection) =>
        direction.name &&
        direction.concept &&
        direction.scenes.length === count &&
        direction.scenes.every((scene) => scene.visualDescription),
    )
      ? (parsedDirections as CarouselCreativeDirection[])
      : undefined;
  const initialDirection = creativeDirections?.[0];
  return {
    version: 1,
    type: "carousel",
    title: text(value.title, "My carousel"),
    brandName: text(value.brandName),
    mode,
    style,
    format,
    motif: text(value.motif),
    subject: [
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
    ].includes(value.subject)
      ? (value.subject as CarouselPlan["subject"])
      : undefined,
    cards: initialDirection
      ? cards.map((card: CarouselCard, i: number) => ({
          ...card,
          visualDescription: initialDirection.scenes[i].visualDescription,
          imagePrompt: initialDirection.scenes[i].imagePrompt,
        }))
      : cards,
    creativeDirections,
    selectedDirectionId: initialDirection?.id,
  };
}
export function selectCarouselDirection(
  plan: CarouselPlan,
  directionId: string,
): CarouselPlan {
  const direction = plan.creativeDirections?.find((item) => item.id === directionId);
  if (!direction) return plan;
  return {
    ...plan,
    motif: direction.motif || plan.motif,
    selectedDirectionId: direction.id,
    cards: plan.cards.map((card, i) => ({
      ...card,
      visualDescription: direction.scenes[i]?.visualDescription || card.visualDescription,
      imagePrompt: direction.scenes[i]?.imagePrompt || card.imagePrompt,
    })),
  };
}
export function mergeCarouselRevision(
  current: CarouselPlan,
  generated: CarouselPlan,
  cardIndex: number,
): CarouselPlan {
  const existingCard = current.cards[cardIndex];
  const revisedCard = generated.cards[cardIndex];
  if (!existingCard || !revisedCard) return current;
  const directionRevision = generated.creativeDirections?.find(
    (direction) => direction.id === current.selectedDirectionId,
  )?.scenes[cardIndex];
  const revisedVisualDescription =
    directionRevision?.visualDescription || revisedCard.visualDescription;
  const revisedImagePrompt = directionRevision?.imagePrompt || revisedCard.imagePrompt;
  const creativeDirections = current.creativeDirections?.map((direction) => {
    if (direction.id !== current.selectedDirectionId) return direction;
    return {
      ...direction,
      scenes: direction.scenes.map((scene, index) =>
        index === cardIndex
          ? {
              visualDescription:
                revisedVisualDescription || scene.visualDescription,
              imagePrompt: revisedImagePrompt || scene.imagePrompt,
            }
          : scene,
      ),
    };
  });
  return {
    ...current,
    creativeDirections,
    selectedDirectionId: current.selectedDirectionId,
    cards: current.cards.map((card, index) =>
      index === cardIndex
        ? {
            ...revisedCard,
            id: card.id,
            visualDescription:
              revisedVisualDescription || revisedCard.visualDescription,
            imagePrompt: revisedImagePrompt || revisedCard.imagePrompt,
          }
        : card,
    ),
  };
}
const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
export const carouselSystem = `You are a senior editorial designer and copywriter. Return only JSON: {"title":"short project title","brandName":"supplied name or empty","motif":"one visual motif that progresses through the cards","cards":[{"headline":"short expressive headline","description":"one short supporting sentence","eyebrow":"optional short label","icon":"spark|cup|target|check|path|leaf|clock|message|arrow|none","role":"hook|context|turn|resolution|invitation"}]}. Follow the exact requested card count. Text-led mode uses expressive short statements and minimal description. Storytelling mode connects the wording across cards: each introduces something that the next develops or resolves. Use problem/solution, narrative, explanation or steps as appropriate, never the same formula for every business. Icons must add meaning, not decoration. Make headline lengths and rhythm vary: aim for 3–9 words, maximum 80 characters; description maximum 140 characters, eyebrow maximum 25. A 3-card story needs a hook, development and ending; a 5-card story has more room for context and a turn. Preserve exact supplied copy and real facts. Never invent features, performance claims, statistics, prices, ingredients, discounts, URLs, contact details or assets. Do not add subscription offers, trial periods, availability, productivity, emotional or financial outcomes unless the brief explicitly supplies them; this includes claims such as reduced stress, predictable cash flow, exact due dates or automatic processing. A general invitation is allowed, but it must not promise an offer or result. If the business is vague, make a conservative concept with no factual claims. No clarification is mandatory. Brand name must come from the brief or supplied brand profile. End with the supplied call to action, otherwise a general invitation. No markdown.`;
export const carouselPrompt = (
  brief: string,
  count: 1 | 3 | 5,
  mode: CarouselMode,
  style: CarouselStyle,
  brand: BrandProfile,
) =>
  JSON.stringify({
    brief,
    cards: count,
    creativeDirections: 3,
    mode:
      mode === "story"
        ? "Storytelling"
        : mode === "picture"
          ? "Picture-led"
          : mode === "information"
            ? "Information-led"
            : "Text-led",
    style,
    brand: {
      name:
        brand.name === "Your brand" || brand.id === "neutral" ? "" : brand.name,
      description: brand.description,
      audience: brand.audience,
      callToAction: brand.callToAction,
    },
    instruction:
      "Use only supplied brief and brand facts. Do not invent product features, trial or subscription offers, performance, productivity, emotional or financial results. The design style is creative direction, not evidence for business claims.",
  });
export function exampleCarousel(
  count: 1 | 3 | 5,
  mode: CarouselMode,
  style: CarouselStyle,
  format: CarouselPlan["format"],
): CarouselPlan {
  const story = [
    [
      "A good loaf starts here.",
      "A neighbourhood bakery, made for the everyday table.",
      "spark",
    ],
    ["Hear the crust crack.", "Golden outside. Soft at the centre.", "path"],
    ["Pass around the warm middle.", "One more slice, shared slowly.", "leaf"],
    ["Leave room for a little more.", "Bread, butter and a moment to share.", "spark"],
    ["Come by for something warm.", "Hearth & Crumb · A fictional bakery.", "arrow"],
  ];
  const selected =
    count === 1
      ? [story[0]]
      : count === 3
        ? [story[0], story[2], story[4]]
        : story;
  return {
    version: 1,
    type: "carousel",
    title: "Hearth & Crumb · A loaf worth sharing",
    brandName: "Hearth & Crumb",
    mode,
    style,
    format,
    motif: "A cobalt bakery tray carries one loaf from oven to table.",
    cards: selected.map(([headline, description, icon], i) => ({
      id: `card-${i + 1}`,
      headline,
      description: mode === "story" ? description : "",
      eyebrow:
        i === 0
          ? "A slower morning"
          : i === count - 1
            ? "Your next moment"
            : "",
      icon: mode === "story" ? (icon as CarouselIcon) : "none",
      role: i === 0 ? "hook" : i === count - 1 ? "invitation" : "development",
    })),
  };
}

/** Keep the opening, core idea and ending when changing storyboard length. */
export function resizeCarousel(
  plan: CarouselPlan,
  count: 1 | 3 | 5,
): CarouselPlan {
  if (plan.cards.length === count) return plan;
  const resizedDirections = plan.creativeDirections?.map((direction) => {
    if (count === 1) return { ...direction, scenes: direction.scenes.slice(0, 1) };
    if (count === 3 && direction.scenes.length === 5)
      return {
        ...direction,
        scenes: [direction.scenes[0], direction.scenes[2], direction.scenes[4]],
      };
    if (count === 5 && direction.scenes.length === 3) {
      const bridge = (before: string, after: string) => ({
        visualDescription: `A transition from ${before} toward ${after}`,
        imagePrompt: `Connect the previous scene (${before}) to the next scene (${after}) with one clear visual transition, preserving the same palette and materials.`,
      });
      return {
        ...direction,
        scenes: [
          direction.scenes[0],
          bridge(direction.scenes[0].visualDescription, direction.scenes[1].visualDescription),
          direction.scenes[1],
          bridge(direction.scenes[1].visualDescription, direction.scenes[2].visualDescription),
          direction.scenes[2],
        ],
      };
    }
    return direction;
  });
  if (count === 1)
    return {
      ...plan,
      cards: [plan.cards[0]],
      creativeDirections: resizedDirections,
    };
  if (count === 3 && plan.cards.length === 5)
    return {
      ...plan,
      cards: [plan.cards[0], plan.cards[2], plan.cards[4]],
      creativeDirections: resizedDirections,
    };
  if (count === 5 && plan.cards.length === 3) {
    const blank = (id: string): CarouselCard => ({
      id,
      headline: "",
      description: "",
      eyebrow: "",
      icon: "none",
      role: "development",
    });
    return {
      ...plan,
      creativeDirections: resizedDirections,
      cards: [
        plan.cards[0],
        blank("added-context"),
        plan.cards[1],
        blank("added-turn"),
        plan.cards[2],
      ],
    };
  }
  const next = [...plan.cards];
  while (next.length < count)
    next.splice(Math.max(1, next.length - 1), 0, {
      id: `added-${next.length}`,
      headline: "",
      description: "",
      eyebrow: "",
      icon: "none",
      role: "development",
    });
  return {
    ...plan,
    cards: next.slice(0, count),
    creativeDirections: resizedDirections,
  };
}
