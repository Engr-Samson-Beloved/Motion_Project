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

// Prompt starters shaped from the florist, ceramics, planning, bicycle, and
// nutrition carousel work already tested in this project.
export const carouselPromptSamples: CarouselPromptSample[] = [
  {
    id: "florist-bouquet",
    title: "From one stem to a bouquet",
    label: "Picture story · 5 cards",
    prompt:
      "Tell a florist’s story in five cards: begin with one unopened flower, show it opening, bring together several stems, reveal a small bouquet, then end with a gentle invitation. Use coral, leaf green and a tactile paper collage. Give every card a new composition.",
    cards: 5,
    mode: "picture",
    style: "collage",
  },
  {
    id: "pottery-bowl",
    title: "The life of a pottery bowl",
    label: "Text-led · 5 cards",
    prompt:
      "Create a five-card text-led story about a bowl moving from raw clay, through its forming shape and a cobalt detail, to a finished piece on a table. Use stone, cobalt and charcoal with editorial type and changing layouts. Do not add unsupported craft or material claims.",
    cards: 5,
    mode: "text",
    style: "editorial",
  },
  {
    id: "planning-app",
    title: "From scattered notes to a plan",
    label: "Product story · 5 cards",
    prompt:
      "Show a planning app through five moments: one loose idea, notes gathering into groups, a shared project view, a clear next action, and a calm overview. Use deep ink, soft green and precise diagram-like layouts. Keep the interface abstract and avoid promising results.",
    cards: 5,
    mode: "story",
    style: "blueprint",
  },
  {
    id: "bicycle-commute",
    title: "A first ride into the city",
    label: "Connected story · 5 cards",
    prompt:
      "Build a five-card bicycle story for first-time commuters: a bicycle at a workshop doorway, a close drivetrain detail, a handlebar adjustment, the bicycle moving along a quiet street, and a final rack-side pause. Use slate, copper and cream with bold technical illustration and asymmetric layouts. Make no safety or repair promises.",
    cards: 5,
    mode: "story",
    style: "bold",
  },
  {
    id: "balanced-plate",
    title: "A balanced plate, made clear",
    label: "Information story · 3 cards",
    prompt:
      "Create three useful carousel cards for a nutrition educator: introduce whole foods, show a balanced plate as a simple visual metaphor, then close with one gentle everyday reminder. Use sage, warm stone and rust with distinct editorial compositions. Avoid medical claims or invented statistics.",
    cards: 3,
    mode: "information",
    style: "editorial",
  },
];
