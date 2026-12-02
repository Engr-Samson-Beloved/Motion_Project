import type { SceneLayout } from "../plan";
export type LayoutBox = { x: number; y: number; w: number; h: number };
/** Reserved copy and subject regions never intersect, including wide poster shots. */
export const sceneLayoutBoxes = (
  width: number,
  height: number,
  layout: SceneLayout,
  titleOnly = false,
): { text: LayoutBox; art: LayoutBox } => {
  const wide = width > height * 1.3,
    portrait = height > width * 1.15;
  if (wide)
    return {
      text: titleOnly
        ? { x: 0.075, y: 0.19, w: 0.85, h: 0.5 }
        : layout === "poster"
          ? { x: 0.075, y: 0.1, w: 0.85, h: 0.28 }
          : { x: 0.075, y: 0.25, w: 0.43, h: 0.55 },
      art:
        layout === "poster"
          ? { x: 0.53, y: 0.42, w: 0.4, h: 0.48 }
          : { x: 0.53, y: 0.11, w: 0.42, h: 0.76 },
    };
  if (portrait) {
    if (titleOnly)
      return {
        text: { x: 0.075, y: 0.18, w: 0.85, h: 0.43 },
        art: { x: 0.1, y: 0.65, w: 0.8, h: 0.25 },
      };
    if (layout === "detail")
      return {
        text: { x: 0.09, y: 0.67, w: 0.82, h: 0.25 },
        art: { x: 0.1, y: 0.08, w: 0.8, h: 0.53 },
      };
    if (layout === "poster")
      return {
        text: { x: 0.075, y: 0.12, w: 0.85, h: 0.35 },
        art: { x: 0.1, y: 0.55, w: 0.8, h: 0.33 },
      };
    if (layout === "side")
      return {
        text: { x: 0.075, y: 0.14, w: 0.78, h: 0.32 },
        art: { x: 0.23, y: 0.5, w: 0.7, h: 0.37 },
      };
    return {
      text: { x: 0.075, y: 0.12, w: 0.85, h: 0.3 },
      art: { x: 0.1, y: 0.45, w: 0.8, h: 0.42 },
    };
  }
  return {
    text: { x: 0.08, y: titleOnly ? 0.17 : 0.08, w: 0.84, h: 0.35 },
    art: { x: 0.2, y: 0.49, w: 0.6, h: 0.42 },
  };
};
