import React from "react";
import { ramp } from "./index";
/** A tessellated strip, not a pre-rendered asset. Fold corresponds across vertices. */
export const FoldedRibbon: React.FC<{
  frame: number;
  start?: number;
  duration?: number;
  color?: string;
  intensity?: number;
}> = ({
  frame,
  start = 0,
  duration = 16,
  color = "#1596dc",
  intensity = 1,
}) => {
  const fold = ramp(frame, start, start + duration) * intensity;
  const edge = (u: number, side: number) => {
    const angle = fold * (u * 7 + frame * 0.025);
    const cx = 360 + Math.sin(u * 7 + frame * 0.05) * 90 * fold;
    const cy = 280 + u * 680;
    const width = 105 * (1 - 0.3 * fold * Math.sin(u * Math.PI));
    return [
      cx + side * width * Math.cos(angle),
      cy + side * width * Math.sin(angle) * 0.35,
    ];
  };
  return (
    <svg width="720" height="1280" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="ribbonShade">
          <stop stopColor="#d8eeff" />
          <stop offset=".45" stopColor={color} />
          <stop offset="1" stopColor="#162f50" />
        </linearGradient>
      </defs>
      {Array.from({ length: 90 }, (_, i) => {
        const u = i / 90,
          v = (i + 1) / 90;
        const points = [edge(u, -1), edge(u, 1), edge(v, 1), edge(v, -1)];
        return (
          <polygon
            key={i}
            points={points.map((p) => p.join(",")).join(" ")}
            fill="url(#ribbonShade)"
            opacity={0.7 + 0.3 * Math.abs(Math.cos(u * 7 * fold))}
          />
        );
      })}
    </svg>
  );
};
