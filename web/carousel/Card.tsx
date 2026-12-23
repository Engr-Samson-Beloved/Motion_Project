import {
  CarouselDirectionArtwork,
  PictureCard,
  pictureLayout,
} from "./PictureCard";
import type { CarouselMedia } from "../lib/carousel-design";
import { imageSizes } from "../lib/carousel-design";
import type { FC } from "react";
import type { BrandProfile } from "../lib/brand";
import type { CarouselPlan, CarouselIcon } from "../lib/carousel";
export const iconPaths: Record<CarouselIcon, string> = {
  none: "",
  spark: "M50 2L60 38L98 50L60 62L50 98L40 62L2 50L40 38Z",
  cup: "M15 30H72V65Q72 90 44 90Q15 90 15 65ZM72 38H84Q99 38 99 53Q99 68 72 68M25 13Q40 3 29 -8M48 13Q62 3 51 -8",
  target:
    "M50 8A42 42 0 1 0 50 92A42 42 0 1 0 50 8M50 25A25 25 0 1 0 50 75A25 25 0 1 0 50 25M50 42A8 8 0 1 0 50 58A8 8 0 1 0 50 42",
  check: "M16 52L39 75L87 23",
  path: "M8 88H30Q47 88 47 70V35Q47 15 68 15H90M76 2L90 15L76 28",
  leaf: "M14 86Q-4 12 90 8Q98 85 14 86ZM14 86L65 35",
  clock: "M50 8A42 42 0 1 0 50 92A42 42 0 1 0 50 8M50 24V52L70 65",
  message: "M9 12H91V73H43L19 93V73H9ZM26 34H74M26 51H60",
  arrow: "M8 50H91M58 17L91 50L58 83",
};
// Conservative glyph widths keep export layout identical to the editor, without browser font measurement.
export function wrapCardText(
  text: string,
  maxWidth: number,
  size: number,
  serif = false,
): string[] {
  if (text.includes("\n"))
    return text
      .split("\n")
      .flatMap((line) =>
        line.trim() ? wrapCardText(line, maxWidth, size, serif) : [""],
      );
  const width = (s: string) =>
    Array.from(s).reduce(
      (n, c) =>
        n +
        (/[MW@%]/.test(c)
          ? 0.94
          : /[ilI.,'! ]/.test(c)
            ? 0.3
            : /[A-Z]/.test(c)
              ? 0.69
              : serif
                ? 0.57
                : 0.59) *
          size,
      0,
    );
  const lines: string[] = [];
  let line = "";
  for (const word of text.trim().split(/\s+/).filter(Boolean)) {
    if (width(line ? `${line} ${word}` : word) <= maxWidth) {
      line = line ? `${line} ${word}` : word;
      continue;
    }
    if (line) {
      lines.push(line);
      line = "";
    }
    if (width(word) > maxWidth) {
      for (const char of word) {
        if (width(line + char) > maxWidth) {
          lines.push(line);
          line = "";
        }
        line += char;
      }
    } else line = word;
  }
  if (line) lines.push(line);
  return lines;
}
export function cardLayout(plan: CarouselPlan, index: number) {
  if (plan.mode === "picture" || plan.mode === "information") {
    const l = pictureLayout(plan, index);
    return {
      height: l.height,
      size: l.size,
      lines: l.lines,
      descriptions: l.body,
      overflow: l.overflow,
    };
  }
  const c = plan.cards[index],
    height = imageSizes[plan.format][1],
    serif = plan.style === "editorial" || plan.style === "studio",
    hasCreativeDirections = plan.creativeDirections?.length === 3;
  let size = hasCreativeDirections
    ? plan.style === "bold"
      ? 100
      : 92
    : plan.style === "bold"
      ? 116
      : 106;
  const textWidth = hasCreativeDirections ? 520 : 850;
  let lines = wrapCardText(c.headline, textWidth, size, serif);
  const descriptions = wrapCardText(
    plan.mode === "story" || plan.mode === "text" ? c.description : "",
    hasCreativeDirections ? 450 : 780,
    31,
  );
  const top = plan.mode === "story" ? 390 : 250 + (index % 2) * 90;
  const available =
    height -
    top -
    240 -
    (descriptions.length ? 76 + Math.min(descriptions.length, 4) * 44 : 0);
  while (hasCreativeDirections && size > 64 && lines.length > 2) {
    size -= 2;
    lines = wrapCardText(c.headline, textWidth, size, serif);
  }
  while (
    size > 48 &&
    (lines.length > 3 || lines.length * size * 1.08 > available)
  ) {
    size -= 2;
    lines = wrapCardText(c.headline, textWidth, size, serif);
  }
  return {
    height,
    size,
    lines,
    descriptions,
    overflow:
      !c.headline.trim() ||
      lines.length * size * 1.08 > available ||
      descriptions.length > 4 ||
      c.eyebrow.length > 38 ||
      plan.brandName.length > 55,
  };
}
const contrast = (hex: string) => {
  if (!/^#[a-f\d]{6}$/i.test(hex)) return "#151b17";
  const rgb = hex
    .match(/[a-f\d]{2}/gi)!
    .map((v) => parseInt(v, 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722 > 0.179
    ? "#151b17"
    : "#fffaf0";
};
export const CarouselCard: FC<{
  plan: CarouselPlan;
  brand: BrandProfile;
  index: number;
  media?: CarouselMedia[];
}> = ({ plan, brand, index, media }) => {
  if (plan.mode === "picture" || plan.mode === "information")
    return (
      <PictureCard plan={plan} brand={brand} index={index} media={media} />
    );
  const c = plan.cards[index],
    l = cardLayout(plan, index),
    bold = plan.style === "bold",
    serif = plan.style === "editorial" || plan.style === "studio",
    minimal = plan.style === "minimal";
  const direction = plan.creativeDirections?.find(
    (item) => item.id === plan.selectedDirectionId,
  );
  const directionScene = direction?.scenes[index];
  const sceneDescription =
    directionScene?.visualDescription ||
    c.visualDescription ||
    c.imagePrompt ||
    c.description ||
    c.headline;
  const approach = direction?.visualApproach || "product";
  const motif = direction?.motif || plan.motif;
  const hasIllustration = Boolean(directionScene || plan.subject);
  const collage = plan.style === "collage";
  const blueprint = plan.style === "blueprint";
  const studio = plan.style === "studio";
  const background = (bold || collage) && index % 2 === 1 ? brand.accent : brand.ground,
    ink = contrast(background),
    accent = contrast(brand.accent) === ink ? brand.accent : ink;
  const artY = Math.max(260, l.height - 690);
  const artScale = collage ? 0.82 : blueprint ? 0.72 : 0.8;
  const decorationId = `story-${plan.style}-${index}`;
  const x = 90,
    headlineTop = plan.mode === "story" ? 390 : 250 + (index % 2) * 90,
    headlineY = headlineTop + l.size;
  return (
    <svg
      data-carousel-card="true"
      data-carousel-style={plan.style}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 1080 ${l.height}`}
      role="img"
      aria-label={`Card ${index + 1}: ${c.headline}`}
      style={{ display: "block", width: "100%", height: "auto" }}
    >
      {blueprint && (
        <defs>
          <pattern
            id={`${decorationId}-grid`}
            width="44"
            height="44"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M44 0H0V44"
              fill="none"
              stroke={ink}
              strokeWidth="1"
              opacity=".12"
            />
          </pattern>
        </defs>
      )}
      <rect width="1080" height={l.height} fill={background} />
      {blueprint && (
        <rect
          width="1080"
          height={l.height}
          fill={`url(#${decorationId}-grid)`}
        />
      )}
      {!minimal && (
        <>
          <circle
            cx={index % 2 ? 1080 : 1010}
            cy={l.height - 140}
            r={bold ? 390 : 280}
            fill="none"
            stroke={ink}
            strokeWidth={bold ? 2 : 1}
            opacity=".12"
          />
          <path
            d={`M90 ${l.height - 230}C340 ${l.height - 350 - index * 10} 740 ${l.height - 130} 990 ${l.height - 260}`}
            fill="none"
            stroke={ink}
            strokeWidth="2"
            opacity=".25"
          />
        </>
      )}
      {studio && hasIllustration && (
        <ellipse
          cx="800"
          cy={l.height - 480}
          rx="255"
          ry="215"
          fill={brand.accent}
          opacity=".1"
        />
      )}
      {collage && (
        <>
          <path
            d={`M620 ${l.height - 660}L1080 ${l.height - 710}V${l.height - 170}L690 ${l.height - 105}Z`}
            fill={ink}
            opacity=".12"
          />
          <path
            d={`M${index % 2 ? 540 : 760} ${l.height - 590}L1060 ${l.height - 640}L1040 ${l.height - 260}L${index % 2 ? 600 : 720} ${l.height - 210}Z`}
            fill={background === brand.accent ? brand.ground : brand.accent}
            opacity=".52"
          />
        </>
      )}
      {blueprint && (
        <g stroke={accent} fill="none" opacity=".55">
          <path d={`M610 ${l.height - 660}H1010M610 ${l.height - 650}V${l.height - 270}M1010 ${l.height - 650}V${l.height - 270}`} />
          <path d={`M600 ${l.height - 620}H620M600 ${l.height - 560}H620M1000 ${l.height - 620}H1020M1000 ${l.height - 560}H1020`} />
        </g>
      )}
      <text
        x={x}
        y="92"
        fill={ink}
        fontFamily="Arial, sans-serif"
        fontSize="22"
        letterSpacing="3"
      >
        {(plan.brandName || plan.title).slice(0, 55)}
      </text>
      <text
        x="990"
        y="92"
        textAnchor="end"
        fill={ink}
        fontFamily="Arial, sans-serif"
        fontSize="22"
      >
        {String(index + 1).padStart(2, "0")} /{" "}
        {String(plan.cards.length).padStart(2, "0")}
      </text>
      <path d="M90 125H990" stroke={ink} opacity=".2" />
      {hasIllustration && (
        <g
          transform={`translate(580 ${artY}) scale(${artScale})`}
          opacity={blueprint ? ".8" : ".95"}
        >
          <CarouselDirectionArtwork
            subject={plan.subject}
            scene={sceneDescription}
            sceneIndex={index}
            approach={approach}
            motif={motif}
            accent={brand.accent}
            paper={collage && background === brand.accent ? brand.ground : background}
            ink={ink}
            outline={blueprint}
          />
        </g>
      )}
      {plan.mode === "story" && c.icon !== "none" && (
        <g
          transform={`translate(${index % 2 ? 800 : 90},190) scale(1.5)`}
          fill="none"
          stroke={accent}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={iconPaths[c.icon]} />
        </g>
      )}
      {c.eyebrow && (
        <text
          x={x}
          y={headlineTop - 30}
          fontFamily="Arial, sans-serif"
          fontSize="22"
          letterSpacing="2"
          fill={ink}
        >
          {c.eyebrow.slice(0, 38)}
        </text>
      )}
      <text
        fill={ink}
        fontFamily={
          plan.fontFamily ||
          (serif
            ? "Georgia, serif"
            : blueprint
              ? "Courier New, monospace"
              : "Arial, sans-serif")
        }
        fontSize={l.size}
        fontWeight={bold || collage ? 800 : plan.style === "minimal" ? 500 : 400}
        letterSpacing={blueprint ? 0 : bold || collage ? -4 : -1}
      >
        {l.lines.map((line, i) => (
          <tspan key={i} x={x} y={headlineY + i * l.size * 1.08}>
            {line}
          </tspan>
        ))}
      </text>
      {l.descriptions.slice(0, 4).map((line, i) => (
        <text
          key={i}
          x={x}
          y={headlineY + (l.lines.length - 1) * l.size * 1.08 + 76 + i * 44}
          fontFamily="Arial, sans-serif"
          fontSize="31"
          fill={ink}
          opacity=".78"
        >
          {line}
        </text>
      ))}
      <path
        d={`M90 ${l.height - 115}H${90 + 900 * ((index + 1) / plan.cards.length)}`}
        stroke={accent}
        strokeWidth="4"
      />
    </svg>
  );
};
