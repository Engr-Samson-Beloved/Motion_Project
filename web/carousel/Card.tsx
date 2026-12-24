import {
  CarouselDirectionArtwork,
  PictureCard,
  pictureLayout,
} from "./PictureCard";
import type { CarouselMedia } from "../lib/carousel-design";
import {
  carouselCardBackground,
  carouselDirectionLayout,
  imageSizes,
} from "../lib/carousel-design";
import { CarouselSurface } from "./CarouselSurface";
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
    serif = plan.style === "editorial",
    hasCreativeDirections = plan.creativeDirections?.length === 3;
  let size = hasCreativeDirections
    ? plan.style === "bold"
      ? 100
      : 92
    : plan.style === "bold"
      ? 116
      : 106;
  const requestedLayout =
    c.layout || (["hero", "split", "poster", "caption", "quote"] as const)[index % 5];
  const layout = carouselDirectionLayout(plan, index, requestedLayout);
  let headlineX = 90,
    headlineTop = plan.mode === "story" ? 340 : 230 + (index % 2) * 70,
    textWidth = hasCreativeDirections ? 520 : 600,
    headlineAnchor: "start" | "middle" = "start",
    artX = 580,
    artY = Math.max(260, height - 690),
    artScale = 0.8;
  if (layout === "split") {
    headlineTop = 330;
    textWidth = 440;
    artX = 590;
    artY = Math.max(310, height * 0.34);
    artScale = 0.69;
  } else if (layout === "poster") {
    headlineX = 540;
    headlineAnchor = "middle";
    headlineTop = 190;
    textWidth = 900;
    artX = 270;
    artY = Math.max(600, height - 590);
    artScale = 0.58;
  } else if (layout === "caption") {
    headlineTop = height - 610;
    textWidth = 850;
    artX = 285;
    artY = 250;
    artScale = 0.69;
  } else if (layout === "quote") {
    headlineX = 540;
    headlineAnchor = "middle";
    headlineTop = 300;
    textWidth = 760;
    artX = 650;
    artY = Math.max(670, height - 650);
    artScale = 0.5;
  } else if (layout === "list") {
    headlineTop = 205;
    textWidth = 500;
    artX = 640;
    artY = Math.max(430, height * 0.37);
    artScale = 0.56;
  } else if (layout === "diagram") {
    headlineTop = 190;
    textWidth = 890;
    artX = 290;
    artY = Math.max(610, height - 610);
    artScale = 0.55;
  }
  const compactCanvas = height <= 900;
  if (compactCanvas) {
    size = hasCreativeDirections ? 58 : 68;
    headlineX = 90;
    headlineAnchor = "start";
    textWidth = hasCreativeDirections ? 500 : 560;
    headlineTop = plan.mode === "story" ? 140 : 110 + (index % 2) * 24;
    artX = 650;
    artY = 175;
    artScale = 0.45;
    if (layout === "split") {
      headlineTop = 175;
      textWidth = 450;
      artY = 200;
      artScale = 0.43;
    } else if (layout === "poster") {
      headlineX = 540;
      headlineAnchor = "middle";
      headlineTop = 72;
      textWidth = 920;
      artX = 320;
      artY = 410;
      artScale = 0.38;
    } else if (layout === "caption") {
      headlineTop = height - 335;
      textWidth = 900;
      artX = 330;
      artY = 52;
      artScale = 0.43;
    } else if (layout === "quote") {
      headlineX = 540;
      headlineAnchor = "middle";
      headlineTop = 70;
      textWidth = 800;
      artX = 780;
      artY = 430;
      artScale = 0.36;
    } else if (layout === "list") {
      headlineTop = 100;
      textWidth = 500;
      artX = 700;
      artY = 370;
      artScale = 0.38;
    } else if (layout === "diagram") {
      headlineTop = 70;
      textWidth = 900;
      artX = 350;
      artY = 405;
      artScale = 0.37;
    } else {
      headlineTop = plan.mode === "story" ? 160 : 110 + (index % 2) * 24;
      textWidth = 510;
      artX = 650;
      artY = 200;
      artScale = 0.43;
    }
  }
  const descriptionFontSize = compactCanvas ? 22 : 31;
  const descriptionTopGap = compactCanvas ? 48 : 76;
  const descriptionSpacing = compactCanvas ? 28 : 44;
  let lines = wrapCardText(c.headline, textWidth, size, serif);
  const descriptions = wrapCardText(
    plan.mode === "story" || plan.mode === "text" ? c.description : "",
    layout === "split" || layout === "list" ? 455 : hasCreativeDirections ? 520 : 780,
    descriptionFontSize,
  );
  const descriptionReserve = descriptions.length
    ? descriptionTopGap + Math.min(descriptions.length, 4) * descriptionSpacing
    : 0;
  const available = height - headlineTop - (compactCanvas ? 48 : 190) - descriptionReserve;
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
    layout,
    headlineX,
    headlineTop,
    headlineAnchor,
    descriptionFontSize,
    descriptionTopGap,
    descriptionSpacing,
    artX,
    artY,
    artScale,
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
    serif = plan.style === "editorial",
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
  const artworkAsset = media?.find((item) => item.id === c.assetId && item.kind !== "inspiration" && item.kind !== "logo");
  const hasIllustration = Boolean(directionScene || plan.subject || artworkAsset);
  const collage = plan.style === "collage";
  const blueprint = plan.style === "blueprint";
  const studio = plan.style === "studio";
  const designSeed = [
    plan.brandName,
    plan.title,
    plan.motif,
    plan.cards.map((card) => card.headline).join("|"),
  ].join("|");
  const eyebrowNumbers = c.eyebrow.match(/\d+/g) || [];
  const repeatsProgressCount =
    eyebrowNumbers.length === 2 &&
    Number(eyebrowNumbers[0]) === index + 1 &&
    Number(eyebrowNumbers[1]) === plan.cards.length;
  const background = carouselCardBackground(brand, plan.style, index, approach, designSeed),
    ink = contrast(background),
    accent = contrast(brand.accent) === ink ? brand.accent : ink;
  const artScale = (l.artScale ?? 0.8) * (collage ? 1.08 : blueprint ? 0.96 : 1);
  const decorationId = `story-${plan.style}-${index}`;
  const x = l.headlineX ?? 90,
    headlineTop = l.headlineTop ?? 340,
    headlineY = headlineTop + l.size;
  return (
    <svg
      data-carousel-card="true"
      data-carousel-style={plan.style}
      data-carousel-layout={l.layout}
      data-carousel-approach={approach}
      data-carousel-surface={background}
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
      <CarouselSurface
        style={plan.style}
        width={1080}
        height={l.height}
        index={index}
        background={background}
        ink={ink}
        accent={brand.accent}
        seed={`${designSeed}|${approach}|${motif}`}
      />
      {l.layout === "split" && (
        <path
          d={`M555 190V${l.height - 190}`}
          stroke={ink}
          strokeWidth="2"
          strokeDasharray="5 14"
          opacity=".18"
        />
      )}
      {l.layout === "diagram" && (
        <g fill="none" stroke={brand.accent} opacity=".5">
          <circle cx="120" cy="155" r="5" />
          <circle cx="540" cy="155" r="5" />
          <circle cx="960" cy="155" r="5" />
          <path d="M132 155H528M552 155H948" strokeWidth="2" />
        </g>
      )}
      {blueprint && (
        <rect
          width="1080"
          height={l.height}
          fill={`url(#${decorationId}-grid)`}
        />
      )}
      {!minimal && l.layout === "hero" && (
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
      {l.layout === "poster" && (
        <g fill="none" stroke={ink} opacity=".16">
          <circle cx="540" cy={l.height - 405} r="285" strokeWidth="2" />
          <circle cx="540" cy={l.height - 405} r="238" strokeWidth="1" />
          <path d={`M540 ${l.height - 705}V${l.height - 105}M240 ${l.height - 405}H840`} />
        </g>
      )}
      {l.layout === "caption" && (
        <path
          d={`M0 ${Math.max(80, l.height - 675)}L1080 ${Math.max(40, l.height - 735)}V${Math.max(100, l.height - 650)}L0 ${Math.max(150, l.height - 590)}Z`}
          fill={brand.accent}
          opacity=".11"
        />
      )}
      {l.layout === "list" && (
        <g stroke={accent} fill="none" opacity=".45">
          <path d={`M90 ${l.height - 610}V${l.height - 255}`} strokeWidth="3" />
          {[0, 1, 2].map((item) => (
            <circle key={item} cx="90" cy={l.height - 580 + item * 130} r="9" strokeWidth="3" />
          ))}
        </g>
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
          transform={`translate(${l.artX ?? 580} ${l.artY ?? Math.max(260, l.height - 690)}) scale(${artScale})`}
          opacity={blueprint ? ".8" : ".95"}
        >
          {artworkAsset ? (
            <image href={artworkAsset.dataUrl} x="0" y="0" width="600" height="600" preserveAspectRatio={c.crop === "contain" ? "xMidYMid meet" : "xMidYMid slice"} />
          ) : <CarouselDirectionArtwork
            artwork={directionScene?.artwork}
            figures={directionScene?.figures}
            style={plan.style}
            subject={plan.subject}
            scene={sceneDescription}
            sceneIndex={index}
            approach={approach}
            motif={motif}
            accent={brand.accent}
            paper={background === brand.accent ? brand.ground : background}
            ink={ink}
            outline={blueprint}
          />}
        </g>
      )}
      {plan.mode === "story" && c.icon !== "none" && (
        <g
          transform={`translate(${l.layout === "split" ? 865 : l.layout === "poster" ? 470 : 90},${l.layout === "caption" ? l.height - 720 : 180}) scale(1.25)`}
          fill="none"
          stroke={accent}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={iconPaths[c.icon]} />
        </g>
      )}
      {c.eyebrow && !repeatsProgressCount && (
        <text
          x={l.layout === "poster" || l.layout === "quote" ? 540 : x}
          textAnchor={l.headlineAnchor}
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
        textAnchor={l.headlineAnchor}
        fontFamily={
          plan.fontFamily ||
          (serif
            ? "Georgia, serif"
            : blueprint
              ? "Courier New, monospace"
              : bold || collage
                ? "Arial Black, Impact, sans-serif"
                : "Arial, Helvetica, sans-serif")
        }
        fontSize={l.size}
        fontWeight={
          bold || collage
            ? 800
            : plan.style === "studio"
              ? 600
              : plan.style === "minimal"
                ? 500
                : blueprint
                  ? 600
                  : 400
        }
        letterSpacing={blueprint ? 0 : bold || collage ? -4 : plan.style === "minimal" ? -0.5 : -1}
      >
        {l.lines.map((line, i) => (
          <tspan key={i} x={x} y={headlineY + i * l.size * 1.08}>
            {line}
          </tspan>
        ))}
      </text>
      {l.layout === "quote" && (
        <text
          x="540"
          y={headlineTop - 44}
          textAnchor="middle"
          fill={accent}
          fontFamily="Georgia, serif"
          fontSize="116"
          opacity=".45"
        >
          “
        </text>
      )}
      {l.descriptions.slice(0, 4).map((line, i) => (
        <text
          key={i}
          x={l.headlineAnchor === "middle" ? 540 : x}
          textAnchor={l.headlineAnchor}
          y={headlineY + (l.lines.length - 1) * l.size * 1.08 + (l.descriptionTopGap ?? 76) + i * (l.descriptionSpacing ?? 44)}
          fontFamily="Arial, sans-serif"
          fontSize={l.descriptionFontSize ?? 31}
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
