import { useEffect, useMemo, useRef, useState } from "react";
import type { FC } from "react";
import { CarouselCard } from "./Card";
import { NEUTRAL, type BrandProfile } from "../lib/brand";
import { exampleCarousel, type CarouselPlan, type CarouselStyle } from "../lib/carousel";

type LandingSample = {
  id: string;
  title: string;
  prompt: string;
  brand: BrandProfile;
  plan: CarouselPlan;
  visualApproach: "product" | "symbolic" | "environmental";
  motif: string;
  scenes: [string, string, string];
  headlines: [string, string, string];
  descriptions: [string, string, string];
};

const makeBrand = (
  id: string,
  name: string,
  ground: string,
  ink: string,
  muted: string,
  accent: string,
  line: string,
): BrandProfile => ({ ...NEUTRAL, id, name, ground, ink, muted, accent, line });

const createSample = (spec: Omit<LandingSample, "plan"> & { style: CarouselStyle; subject: NonNullable<CarouselPlan["subject"]> }): LandingSample => {
  const plan = exampleCarousel(3, "story", spec.style, "portrait");
  const directionId = `landing-${spec.id}`;
  const creativeDirection = {
    id: directionId,
    name: `${spec.title} study`,
    concept: `A connected three-card story built around ${spec.motif.toLowerCase()}`,
    motif: spec.motif,
    visualApproach: spec.visualApproach,
    scenes: spec.scenes.map((visualDescription) => ({
      visualDescription,
      imagePrompt: visualDescription,
    })),
  } as const;
  return {
    ...spec,
    plan: {
      ...plan,
      title: spec.title,
      brandName: spec.brand.name,
      subject: spec.subject,
      motif: spec.motif,
      creativeDirections: [creativeDirection],
      selectedDirectionId: directionId,
      cards: spec.headlines.map((headline, index) => ({
        id: `${spec.id}-${index + 1}`,
        headline,
        description: spec.descriptions[index],
        eyebrow: index === 0 ? "The opening" : index === 2 ? "The invitation" : "The moment",
        icon: "none",
        role: index === 0 ? "hook" : index === 2 ? "invitation" : "development",
        layout: index === 0 ? "hero" : index === 2 ? "poster" : "split",
      })),
    },
  };
};

const LANDING_SAMPLES: LandingSample[] = [
  createSample({
    id: "hearth-crumb",
    title: "A loaf worth sharing",
    prompt: "A neighbourhood bakery introduces its sourdough with a warm, connected three-card story. Use cream, deep ink and cobalt. Do not add prices, opening hours or a website.",
    brand: makeBrand("landing-hearth", "Hearth & Crumb", "#f4ecdc", "#24302b", "#74685a", "#31578f", "#ded3c2"),
    style: "editorial",
    subject: "bread",
    visualApproach: "product",
    motif: "One loaf travels from the bakery table to a shared moment.",
    scenes: [
      "A single scored sourdough loaf rests in a linen-lined bakery tray.",
      "The loaf is opened to reveal its soft centre and crisp crust.",
      "Warm slices are set out to share at a quiet table.",
    ],
    headlines: ["A good loaf starts here.", "Hear the crust crack.", "Pass around the warm middle."],
    descriptions: ["A neighbourhood bakery, made for the everyday table.", "Golden outside. Soft at the centre.", "Come by for something warm."],
  }),
  createSample({
    id: "field-notes",
    title: "Let colour find its place",
    prompt: "A florist introduces a small collection of hand-tied bouquets through a graceful three-card story. Use soft cream, forest green and coral. Avoid unsupported sourcing or freshness claims.",
    brand: makeBrand("landing-fieldnotes", "Fieldnotes Floral", "#f3eee5", "#20372f", "#746f65", "#ca705e", "#ddd4c7"),
    style: "bold",
    subject: "flower",
    visualApproach: "product",
    motif: "One stem grows into a balanced bouquet.",
    scenes: [
      "A single flower stem sits against generous warm paper space.",
      "A flower opens with a long stem and two leaves.",
      "Three stems gather into a hand-tied bouquet.",
    ],
    headlines: ["Start with one stem.", "Let colour set the tone.", "Take a little colour home."],
    descriptions: ["A flower can change the feel of a corner.", "Shape, colour and negative space come together.", "Choose a small arrangement for your table."],
  }),
  createSample({
    id: "small-hours",
    title: "A softer kind of evening",
    prompt: "A fictional lighting studio introduces a sculptural table lamp in a connected three-card story. Use midnight blue, warm ivory and amber. Keep the copy atmospheric without promising sleep or health benefits.",
    brand: makeBrand("landing-smallhours", "Small Hours Studio", "#17202a", "#f5efdf", "#aaaead", "#d2a365", "#34414b"),
    style: "studio",
    subject: "lamp",
    visualApproach: "environmental",
    motif: "A pool of warm light turns a room into a quieter scene.",
    scenes: [
      "A sculptural table lamp enters a dim, uncluttered room.",
      "Its warm light spreads softly across a side table and wall.",
      "The lamp and light pool settle into a complete evening scene.",
    ],
    headlines: ["Find your softer light.", "Shape the room with warmth.", "Set the scene for slow evenings."],
    descriptions: ["A sculptural table lamp for an evening corner.", "Warm light draws the eye to one quiet place.", "Choose a light that fits your room."],
  }),
  createSample({
    id: "first-ride",
    title: "A first ride into the city",
    prompt: "A bicycle workshop welcomes first-time commuters through a clear, connected story. Show the bicycle, a useful detail, the first ride and a calm arrival. Use slate, copper and cream with precise technical illustration.",
    brand: makeBrand("landing-first-ride", "Northline Cycles", "#e7ecee", "#263943", "#687b81", "#bf7047", "#c9d4d7"),
    style: "blueprint",
    subject: "bicycle",
    visualApproach: "product",
    motif: "One turning wheel carries a bicycle from workshop to street.",
    scenes: [
      "A complete bicycle waits in the light at a workshop doorway.",
      "A close view of the drivetrain catches one copper detail.",
      "A commuter bicycle rests beside a city bike rack.",
    ],
    headlines: ["Start with the bike.", "Follow the turning parts.", "Find your way across town."],
    descriptions: ["A clear place to begin your first commute.", "Small details make a useful visual story.", "A bicycle waits at the other end of the ride."],
  }),
  createSample({
    id: "loop-planning",
    title: "From scattered notes to a plan",
    prompt: "Show a planning app through three moments: one loose idea, notes grouped into a shared project, then a calm overview with a clear next action. Use deep ink and fresh green with diagram-like line art. Avoid promising results.",
    brand: makeBrand("landing-loop", "Loop Planning", "#16242d", "#f2f0e8", "#bdc9ca", "#a5c77b", "#344a51"),
    style: "blueprint",
    subject: "device",
    visualApproach: "symbolic",
    motif: "One bright node gathers scattered thoughts into a shared path.",
    scenes: [
      "A single bright node floats between several scattered notes.",
      "Three thought nodes connect into a clear diagram on a dark screen.",
      "A planning device shows a calm, organized project overview.",
    ],
    headlines: ["Begin with one idea.", "Bring the pieces together.", "See what comes next."],
    descriptions: ["A small thought is enough to start.", "Notes find a place inside one shared project.", "A clearer view of the work ahead."],
  }),
];

const CarouselPreviewCard: FC<{
  sample: LandingSample;
  index: number;
  onStart: (idea: string) => void;
}> = ({ sample, index, onStart }) => {
  const slide = index % sample.plan.cards.length;
  return <a
    className="sample-card carousel-landing-card"
    href="#landing-idea"
    aria-label={`Start here: ${sample.title}`}
    onClick={(event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      onStart(sample.prompt);
    }}
  >
    <div className="sample-visual carousel-sample-visual" aria-hidden="true">
      <div className="carousel-sample-track" style={{ transform: `translateX(-${slide * 33.333333}%)` }}>
        {sample.plan.cards.map((_, cardIndex) => (
          <div className="carousel-sample-slide" key={sample.plan.cards[cardIndex].id}>
            <CarouselCard plan={sample.plan} brand={sample.brand} index={cardIndex} />
          </div>
        ))}
      </div>
    </div>
    <div className="carousel-sample-details">
      <span>Connected story · {String(slide + 1).padStart(2, "0")} / 03</span>
    </div>
    <div className="sample-info">
      <h3>{sample.title}</h3>
      <span className="sample-start">Start here <span aria-hidden="true">↗</span></span>
    </div>
  </a>;
};

export const CarouselLandingPreview: FC<{
  onStart: (idea: string, carousel: { cards: 3; mode: "story" }) => void;
}> = ({ onStart }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [index, setIndex] = useState(0);
  const samples = useMemo(() => LANDING_SAMPLES, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(media.matches);
    const syncVisibility = () => setForeground(document.visibilityState === "visible");
    syncMotion();
    syncVisibility();
    media.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncVisibility);
    const observer = new IntersectionObserver(
      (entries) => setVisible(entries.some((entry) => entry.isIntersecting)),
      { rootMargin: "80px", threshold: 0.1 },
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  useEffect(() => {
    if (!visible || !foreground || reducedMotion) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % samples.length), 2800);
    return () => window.clearInterval(timer);
  }, [foreground, reducedMotion, samples.length, visible]);

  return (
    <section id="templates" className="sample-browse carousel-browse" aria-label="Carousel examples" ref={sectionRef}>
      <div className="sample-browse-head">
        <div>
          <span className="sample-eyebrow">Explore the library</span>
          <h2>Start with a carousel</h2>
        </div>
        <p>Connected stories. Three distinct visual identities.</p>
      </div>
      <div className="sample-grid carousel-sample-grid">
        {samples.map((sample) => (
          <CarouselPreviewCard
            key={sample.id}
            sample={sample}
            index={index}
            onStart={(idea) => onStart(idea, { cards: 3, mode: "story" })}
          />
        ))}
      </div>
    </section>
  );
};
