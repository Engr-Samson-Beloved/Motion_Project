import { useId } from "react";
import type { CarouselStyle } from "../lib/carousel";

type CarouselSurfaceProps = {
  style: CarouselStyle;
  width: number;
  height: number;
  index: number;
  background: string;
  ink: string;
  accent: string;
  seed: string;
};

const hash = (value: string) => {
  let result = 2166136261;
  for (const character of value) {
    result ^= character.charCodeAt(0);
    result = Math.imul(result, 16777619);
  }
  return result >>> 0;
};

/** Quiet, style-specific paper treatment so adjacent cards change composition as well as colour. */
export function CarouselSurface({
  style,
  width,
  height,
  index,
  background,
  ink,
  accent,
  seed,
}: CarouselSurfaceProps) {
  const id = useId().replace(/:/g, "");
  const phase = hash(`${seed}|${style}|${index}`) % 3;
  const side = phase === 1 ? width * 0.08 : width * 0.84;
  const centerX = width * [0.23, 0.52, 0.78][phase];
  const centerY = height * [0.27, 0.68, 0.42][phase];

  return (
    <g aria-hidden="true" pointerEvents="none">
      {style === "editorial" && (
        <g>
          <path
            d={`M${side} 0H${side + width * (phase === 1 ? 0.23 : 0.13)}V${height * (phase === 2 ? 0.32 : 0.2)}H${side}Z`}
            fill={accent}
            opacity=".14"
          />
          <g fill="none" stroke={ink}>
            <path d={`M${side} ${height * 0.13}V${height * 0.87}`} strokeWidth="2" opacity=".2" />
            <path d={`M${side} ${height * (phase === 2 ? 0.32 : 0.2)}H${side + width * 0.16}`} strokeWidth="5" opacity=".28" />
            <path d={`M${width * 0.08} ${height * 0.89}H${width * 0.92}`} strokeWidth="1" opacity=".17" />
          </g>
        </g>
      )}
      {style === "minimal" && (
        <g fill="none" stroke={accent}>
          <circle cx={centerX} cy={centerY} r={Math.min(width, height) * 0.34} fill={accent} fillOpacity=".11" strokeWidth="2" opacity=".28" />
          <circle cx={centerX} cy={centerY} r={Math.min(width, height) * 0.27} strokeWidth="1" opacity=".2" />
          <path d={`M${width * 0.1} ${height * 0.9}H${width * (phase === 0 ? 0.48 : 0.72)}`} strokeWidth="4" opacity=".32" />
        </g>
      )}
      {style === "bold" && (
        <g>
          <path
            d={phase === 0
              ? `M0 0H${width * 0.29}L${width * 0.11} ${height * 0.32}H0Z`
              : phase === 1
                ? `M${width} ${height * 0.66}L${width * 0.72} ${height * 0.76}L${width * 0.83} ${height}H${width}Z`
                : `M0 ${height * 0.78}L${width * 0.23} ${height * 0.7}L${width * 0.34} ${height}H0Z`}
            fill={accent}
            opacity=".25"
          />
          <path
            d={`M${centerX} ${height * 0.12}L${centerX + width * 0.16} ${height * 0.17}L${centerX + width * 0.1} ${height * 0.25}Z`}
            fill={ink}
            opacity=".14"
          />
        </g>
      )}
      {style === "studio" && (
        <>
          <defs>
            <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
              <stop stopColor={accent} stopOpacity=".3" />
              <stop offset="1" stopColor={background} stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse
            cx={centerX}
            cy={centerY}
            rx={width * 0.34}
            ry={height * 0.2}
            fill={`url(#${id}-glow)`}
          />
          <path
            d={`M${width * 0.06} ${height * (phase === 2 ? 0.82 : 0.91)}Q${width * 0.52} ${height * (phase === 2 ? 0.71 : 0.98)} ${width * 0.94} ${height * 0.84}`}
            fill="none"
            stroke={ink}
            strokeWidth="2"
            opacity=".2"
          />
        </>
      )}
      {style === "collage" && (
        <g>
          <path
            d={phase === 0
              ? `M${width * 0.7} 0H${width}V${height * 0.25}L${width * 0.86} ${height * 0.3}L${width * 0.74} ${height * 0.24}Z`
              : phase === 1
                ? `M0 ${height * 0.72}L${width * 0.2} ${height * 0.67}L${width * 0.32} ${height * 0.72}V${height}H0Z`
                : `M${width * 0.72} ${height}L${width * 0.67} ${height * 0.82}L${width} ${height * 0.68}V${height}Z`}
            fill={accent}
            opacity=".24"
          />
          <path
            d={`M${width * (phase === 1 ? 0.76 : 0.08)} ${height * 0.12}l${width * 0.12} ${height * 0.025}l-${width * 0.025} ${height * 0.08}l-${width * 0.12} -${height * 0.02}Z`}
            fill={ink}
            opacity=".13"
          />
        </g>
      )}
      {style === "blueprint" && (
        <g fill="none" stroke={accent} opacity=".42">
          <path d={`M${side} ${height * 0.17}h${width * 0.1}M${side} ${height * 0.17}v${height * 0.09}`} strokeWidth="3" />
          <path d={`M${width - side} ${height * 0.82}h-${width * 0.1}M${width - side} ${height * 0.82}v-${height * 0.09}`} strokeWidth="3" />
          <circle cx={centerX} cy={centerY} r="12" strokeWidth="2" />
          <circle cx={centerX} cy={centerY} r="3" fill={accent} />
        </g>
      )}
    </g>
  );
}
