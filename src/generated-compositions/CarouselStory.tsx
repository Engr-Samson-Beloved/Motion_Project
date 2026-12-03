import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CarouselCard } from "../../web/carousel/Card";
import { exampleCarousel } from "../../web/lib/carousel";
import { NEUTRAL } from "../../web/lib/brand";
const brand = {
  ...NEUTRAL,
  name: "Ember",
  ground: "#f4ecdc",
  ink: "#382e26",
  accent: "#b68449",
};
/** Same editable SVG renderer as the customer carousel editor, frame-driven for Remotion. */
export function CarouselStory() {
  const frame = useCurrentFrame();
  const plan = exampleCarousel(5, "story", "editorial", "portrait");
  return (
    <AbsoluteFill>
      <CarouselCard
        plan={plan}
        brand={brand}
        index={Math.min(4, Math.floor(frame / 90))}
      />
    </AbsoluteFill>
  );
}
