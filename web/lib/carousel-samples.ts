import type { CarouselMode, CarouselStyle } from "./carousel";

export type CarouselPromptSample = {
  id: string;
  title: string;
  label: string;
  prompt: string;
  cards: 3 | 5;
  mode: CarouselMode;
  style: CarouselStyle;
};

// Short starters distilled from generated examples, kept editable for a new
// brand, topic or art direction.
export const carouselPromptSamples: CarouselPromptSample[] = [
  {
    id: "florist-bouquet",
    title: "A bud becomes a bouquet",
    label: "Picture story · 5 cards",
    prompt:
      "A florist needs a five-card picture-led carousel: one bud opens, stems gather into a bouquet, then invite people to choose a flower. Use cream, coral and leaf green.",
    cards: 5,
    mode: "picture",
    style: "collage",
  },
  {
    id: "pottery-bowl",
    title: "The life of a pottery bowl",
    label: "Text-led · 5 cards",
    prompt:
      "Five text-led cards about a cobalt bowl: from clay-colored earth to a place at the table. Keep each line short and avoid claims.",
    cards: 5,
    mode: "text",
    style: "editorial",
  },
  {
    id: "planning-app",
    title: "From scattered notes to a plan",
    label: "Product story · 5 cards",
    prompt:
      "Tell a five-card story for a team-planning app: scattered notes become a shared next step. Use deep blue and lime; invent no features or results.",
    cards: 5,
    mode: "story",
    style: "blueprint",
  },
  {
    id: "bicycle-commute",
    title: "A first ride into the city",
    label: "Connected story · 5 cards",
    prompt:
      "Show a first bicycle commute in five moments: workshop, close detail, first ride, quiet street, final pause. Use slate and copper; make no safety or repair promises.",
    cards: 5,
    mode: "story",
    style: "bold",
  },
  {
    id: "balanced-plate",
    title: "A balanced plate, made clear",
    label: "Information story · 3 cards",
    prompt:
      "Explain a balanced plate in three cards: whole ingredients, a clear plate diagram, one gentle reminder. Avoid medical claims or statistics.",
    cards: 3,
    mode: "information",
    style: "editorial",
  },
];
