import type { BrandProfile } from "./brand";
export type CarouselMode = "text" | "story";
export type CarouselStyle = "editorial" | "bold" | "minimal";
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
};
export type CarouselPlan = {
  version: 1;
  type: "carousel";
  title: string;
  brandName: string;
  mode: CarouselMode;
  style: CarouselStyle;
  format: "portrait" | "square";
  motif: string;
  cards: CarouselCard[];
};
export type CarouselDraft = {
  id: string;
  plan: CarouselPlan;
  brand: BrandProfile;
  brief: string;
  updatedAt: number;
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
  count: 3 | 5,
  mode: CarouselMode,
  style: CarouselStyle,
  format: CarouselPlan["format"],
): CarouselPlan {
  const value = JSON.parse(
    raw
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, ""),
  );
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
      icon: carouselIcons.includes(c.icon as CarouselIcon)
        ? (c.icon as CarouselIcon)
        : "none",
    };
  });
  return {
    version: 1,
    type: "carousel",
    title: text(value.title, "My carousel"),
    brandName: text(value.brandName),
    mode,
    style,
    format,
    motif: text(value.motif),
    cards,
  };
}
export const carouselSystem = `You are a senior editorial designer and copywriter. Return only JSON: {"title":"short project title","brandName":"supplied name or empty","motif":"one visual motif that progresses through the cards","cards":[{"headline":"short expressive headline","description":"one short supporting sentence","eyebrow":"optional short label","icon":"spark|cup|target|check|path|leaf|clock|message|arrow|none","role":"hook|context|turn|resolution|invitation"}]}. Follow the exact requested card count. Text-led mode uses expressive short statements and minimal description. Storytelling mode connects the wording across cards: each introduces something that the next develops or resolves. Use problem/solution, narrative, explanation or steps as appropriate, never the same formula for every business. Icons must add meaning, not decoration. Make headline lengths and rhythm vary: aim for 3–9 words, maximum 80 characters; description maximum 140 characters, eyebrow maximum 25. A 3-card story needs a hook, development and ending; a 5-card story has more room for context and a turn. Preserve exact supplied copy and real facts. Never invent features, performance claims, statistics, prices, ingredients, discounts, URLs, contact details or assets. Creative invitation copy is allowed without invented facts. If the business is vague, make a conservative concept with no factual claims. No clarification is mandatory. Brand name must come from the brief or supplied brand profile. End with the supplied call to action, otherwise a general invitation. No markdown.`;
export const carouselPrompt = (
  brief: string,
  count: 3 | 5,
  mode: CarouselMode,
  style: CarouselStyle,
  brand: BrandProfile,
) =>
  JSON.stringify({
    brief,
    cards: count,
    mode: mode === "story" ? "Storytelling" : "Text-led",
    style,
    brand: {
      name:
        brand.name === "Your brand" || brand.id === "neutral" ? "" : brand.name,
      description: brand.description,
      audience: brand.audience,
      callToAction: brand.callToAction,
    },
    instruction:
      "Use only the supplied brief and brand facts. The design style is creative direction, not evidence for business claims.",
  });
export function exampleCarousel(
  count: 3 | 5,
  mode: CarouselMode,
  style: CarouselStyle,
  format: CarouselPlan["format"],
): CarouselPlan {
  const story = [
    [
      "Make room for a moment.",
      "Some mornings deserve a slower start.",
      "clock",
    ],
    ["Let the day wait.", "A little space before the next thing.", "path"],
    ["Your coffee. Your pace.", "Take this moment for yourself.", "cup"],
    ["Stay a little longer.", "There is room to enjoy the pause.", "spark"],
    ["Find your moment.", "Ember · A fictional coffee brand.", "cup"],
  ];
  const selected = count === 3 ? [story[0], story[2], story[4]] : story;
  return {
    version: 1,
    type: "carousel",
    title: "Ember · A slower morning",
    brandName: "Ember",
    mode,
    style,
    format,
    motif: "A copper line travels through the morning ritual.",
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
export function resizeCarousel(plan: CarouselPlan, count: 3 | 5): CarouselPlan {
  if (plan.cards.length === count) return plan;
  if (count === 3)
    return {
      ...plan,
      cards: [
        plan.cards[0],
        plan.cards[Math.floor(plan.cards.length / 2)],
        plan.cards[plan.cards.length - 1],
      ],
    };
  const blank = (id: string, role: string): CarouselCard => ({
    id,
    headline: "",
    description: "",
    eyebrow: "",
    icon: "none",
    role,
  });
  return {
    ...plan,
    cards: [
      plan.cards[0],
      blank("added-context", "context"),
      plan.cards[1],
      blank("added-turn", "turn"),
      plan.cards[2],
    ],
  };
}
