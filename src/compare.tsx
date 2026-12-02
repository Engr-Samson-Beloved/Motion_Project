import React from "react";
import { Composition, registerRoot } from "remotion";

import { NEUTRAL } from "../web/lib/brand";
import { findDirection } from "../web/lib/direction";
import type { MotionPlan } from "../web/lib/plan";
import { makeStoryModule } from "../web/lib/story";

const kineticPlan: MotionPlan = {
  title: "Daybreak: Rise Fast",
  thesis: "A coffee bean hits the frame, expands into a sunrise, and pushes an office morning from sleep into sharp focus.",
  format: "vertical",
  motif: "food",
  brandName: "Daybreak",
  grammar: "kinetic",
  durationInFrames: 450,
  scenes: [
    { id: "hit", kind: "type", motion: "slam", layout: "hero", beats: 5, kicker: "Daybreak / 07:00", headline: "WAKE UP YOUR WORKDAY.", detail: "Freshly roasted coffee for office mornings." },
    { id: "bean", kind: "orbit", motion: "stagger", layout: "side", beats: 5, kicker: "First signal", headline: "ONE BEAN. FULL FOCUS.", detail: "A sharper start, one beat at a time." },
    { id: "roast", kind: "stack", motion: "wipe", layout: "detail", beats: 6, kicker: "Fresh roast", headline: "MAKE THE MORNING MOVE.", detail: "Warm roast energy, built for the desk." },
    { id: "flow", kind: "signal", motion: "stagger", layout: "poster", beats: 6, kicker: "Office delivery", headline: "FROM ROAST TO ROUTINE.", detail: "Coffee that meets the workday in motion." },
    { id: "close", kind: "emblem", motion: "slam", layout: "hero", beats: 8, kicker: "Daybreak", headline: "MAKE MORNINGS COUNT.", detail: "" },
  ],
};

const editorialPlan: MotionPlan = {
  title: "Daybreak: Morning, Considered",
  thesis: "A quiet coffee ring becomes dawn, giving the office morning a deliberate ritual before the day begins.",
  format: "vertical",
  motif: "food",
  brandName: "Daybreak",
  grammar: "editorial",
  durationInFrames: 450,
  scenes: [
    { id: "stillness", kind: "type", motion: "drift", layout: "poster", beats: 6, kicker: "Daybreak / Morning ritual", headline: "MORNING, CONSIDERED.", detail: "A more deliberate way into the workday." },
    { id: "dawn", kind: "orbit", motion: "rise", layout: "side", beats: 6, kicker: "The first circle", headline: "A QUIET START TAKES SHAPE.", detail: "Coffee becoming the first clear moment of the day." },
    { id: "roast", kind: "product", motion: "scale", layout: "detail", beats: 6, kicker: "Freshly roasted", headline: "WARMTH, BEFORE THE WORK.", detail: "A simple ritual for office mornings." },
    { id: "pause", kind: "split", motion: "drift", layout: "hero", beats: 6, kicker: "Delivered to offices", headline: "ROOM TO BEGIN WELL.", detail: "Coffee meeting the day with calm intention." },
    { id: "close", kind: "emblem", motion: "rise", layout: "poster", beats: 6, kicker: "Daybreak", headline: "MAKE MORNINGS COUNT.", detail: "" },
  ],
};

const KineticFilm = makeStoryModule({ ...NEUTRAL, ground: "#11100F", ink: "#F9F2E8", muted: "#D8C5AE", line: "#3A3028", accent: "#FF541B" }, findDirection("feed"), {}).StoryFilm;
const EditorialFilm = makeStoryModule({ ...NEUTRAL, ground: "#F5EEE3", ink: "#2C1C13", muted: "#725D4C", line: "#DDCCB7", accent: "#87522D" }, findDirection("documentary"), {}).StoryFilm;

const ComparisonRoot: React.FC = () => <>
  <Composition id="Kinetic" component={KineticFilm} defaultProps={{ plan: kineticPlan }} durationInFrames={450} fps={30} width={1080} height={1920} />
  <Composition id="Editorial" component={EditorialFilm} defaultProps={{ plan: editorialPlan }} durationInFrames={450} fps={30} width={1080} height={1920} />
</>;

registerRoot(ComparisonRoot);
