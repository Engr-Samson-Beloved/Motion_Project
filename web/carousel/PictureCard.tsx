import { useId } from "react";
import type { BrandProfile } from "../lib/brand";
import type { CarouselPlan } from "../lib/carousel";
import { imageSizes, type CarouselMedia } from "../lib/carousel-design";
import { Illustration } from "../lib/directed/Illustration";
import { wrapCardText } from "./Card";
export const contrastRatio = (a: string, b: string) => {
  const lum = (h: string) => {
    const v = h
      .replace("#", "")
      .match(/../g)
      ?.map((x) => parseInt(x, 16) / 255)
      .map((x) =>
        x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4,
      ) || [0, 0, 0];
    return v[0] * 0.2126 + v[1] * 0.7152 + v[2] * 0.0722;
  };
  const x = lum(a),
    y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
export const inkOn = (background: string) =>
  contrastRatio("#101b23", background) >= 4.5
    ? "#101b23"
    : contrastRatio("#ffffff", background) >= 4.5
      ? "#ffffff"
      : "#000000";
export function pictureLayout(plan: CarouselPlan, index: number) {
  const c = plan.cards[index],
    [width, height] = imageSizes[plan.format],
    wide = width > height,
    information = plan.mode === "information";
  const variant = wide
    ? "split"
    : c.layout ||
      (["hero", "split", "poster", "caption", "hero"] as const)[index % 5];
  let box = { x: 72, y: 144, w: width - 144, h: height * 0.26 },
    art = { x: 32, y: height * 0.34, w: width - 64, h: height * 0.58 };
  if (variant === "split") {
    box = {
      x: 72,
      y: wide ? 140 : height * 0.25,
      w: width * 0.43 - 72,
      h: wide ? height - 250 : height * 0.46,
    };
    art = {
      x: width * 0.49,
      y: wide ? 96 : height * 0.14,
      w: width * 0.49,
      h: wide ? height - 150 : height * 0.72,
    };
  }
  if (variant === "caption") {
    box = { x: 72, y: height * 0.69, w: width - 144, h: height * 0.23 };
    art = { x: 32, y: 128, w: width - 64, h: height * 0.56 };
  }
  if (variant === "poster") {
    box = { x: 72, y: 144, w: width - 144, h: height * 0.25 };
    art = {
      x: width * 0.12,
      y: height * 0.37,
      w: width * 0.84,
      h: height * 0.52,
    };
  }
  if (information) {
    box = { x: 72, y: 144, w: width * 0.55 - 85, h: height - 300 };
    art = {
      x: width * 0.56,
      y: height * 0.2,
      w: width * 0.42,
      h: height * 0.62,
    };
  }
  const font =
    plan.fontFamily ||
    (plan.style === "collage"
      ? "Impact, sans-serif"
      : plan.style === "blueprint"
        ? "Courier New, monospace"
        : "Georgia, serif");
  let size = information ? 62 : wide ? 72 : plan.style === "collage" ? 96 : 86;
  const body = wrapCardText(c.description, box.w, information ? 30 : 29);
  const reserve = c.description
    ? body.length * (information ? 42 : 40) + 38
    : 0;
  let lines = wrapCardText(c.headline, box.w, size, plan.style === "studio");
  while (size > 48 && lines.length * size * 1.08 + reserve > box.h) {
    size -= 2;
    lines = wrapCardText(c.headline, box.w, size, plan.style === "studio");
  }
  return {
    width,
    height,
    box,
    art,
    size,
    lines,
    body,
    font,
    overflow:
      !c.headline.trim() ||
      lines.length * size * 1.08 + reserve > box.h ||
      plan.brandName.length > 55,
  };
}
function Bread({ colour }: { colour: string }) {
  return (
    <g>
      <ellipse
        cx="300"
        cy="475"
        rx="245"
        ry="32"
        fill="#152633"
        opacity=".13"
      />
      <path
        d="M65 350Q80 150 310 130Q530 145 545 350Q530 450 300 455Q65 450 65 350Z"
        fill={colour}
      />
      <path
        d="M145 325Q240 170 310 180M255 365Q335 210 400 220M365 385Q435 265 475 275"
        fill="none"
        stroke="#fff2d2"
        strokeWidth="20"
        strokeLinecap="round"
      />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <circle
          key={i}
          cx={125 + i * 55}
          cy={390 + (i % 3) * 13}
          r="5"
          fill="#76411e"
          opacity=".4"
        />
      ))}
    </g>
  );
}
function GraphicObject({
  subject,
  accent,
  paper,
  ink,
  outline = false,
}: {
  subject: CarouselPlan["subject"];
  accent: string;
  paper: string;
  ink: string;
  outline?: boolean;
}) {
  const fill = outline ? "none" : paper,
    stroke = ink;
  let shape;
  if (subject === "coffee")
    shape = (
      <>
        <path d="M100 180H430L400 450Q275 540 140 450Z" />
        <path
          d="M430 225H475Q555 225 535 310Q515 370 415 370"
          fill="none"
          strokeWidth="18"
        />
        <ellipse cx="265" cy="180" rx="165" ry="35" />
        <path
          d="M200 110Q160 70 205 25M290 110Q250 70 295 25M380 110Q340 70 385 25"
          fill="none"
        />
        {!outline && (
          <path d="M145 310H410L397 365H154Z" fill={accent} stroke="none" />
        )}
      </>
    );
  else if (subject === "bottle")
    shape = (
      <>
        <rect x="160" y="145" width="280" height="380" rx="60" />
        <rect x="205" y="60" width="190" height="100" rx="12" />
        <path d="M205 250H395V405H205Z" fill={outline ? "none" : accent} />
      </>
    );
  else if (subject === "device")
    shape = (
      <>
        <rect x="135" y="40" width="330" height="520" rx="40" />
        <rect
          x="165"
          y="100"
          width="270"
          height="360"
          rx="12"
          fill={outline ? "none" : accent}
        />
        <path
          d="M235 515H365M240 72H360M200 180H400M200 245H340M200 310H365"
          fill="none"
        />
      </>
    );
  else if (subject === "leaf")
    shape = (
      <>
        <path d="M300 535V250M300 410Q90 430 90 190Q280 180 300 410ZM300 320Q510 330 510 90Q320 80 300 320Z" />
        <path d="M300 410L145 245M300 320L455 145" fill="none" />
      </>
    );
  else if (subject === "parcel")
    shape = (
      <>
        <path d="M70 210L300 85L530 210V465L300 575L70 465Z" />
        <path
          d="M70 210L300 335L530 210M300 335V575M190 145L420 270"
          fill="none"
        />
      </>
    );
  else if (subject === "bread")
    return <Bread colour={outline ? "none" : accent} />;
  else
    shape = (
      <>
        <circle cx="300" cy="300" r="190" />
        <path
          d="M110 300H490M300 110V490M165 165L435 435M165 435L435 165"
          fill="none"
        />
      </>
    );
  return (
    <g
      fill={fill}
      stroke={stroke}
      strokeWidth={outline ? 5 : 4}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {shape}
    </g>
  );
}
export function PictureCard({
  plan,
  brand,
  index,
  media = [],
}: {
  plan: CarouselPlan;
  brand: BrandProfile;
  index: number;
  media?: CarouselMedia[];
}) {
  const id = useId().replace(/:/g, ""),
    c = plan.cards[index],
    l = pictureLayout(plan, index);
  const background =
      plan.style === "blueprint"
        ? "#dfe9ef"
        : plan.style === "collage"
          ? index % 2
            ? brand.accent
            : brand.ground
          : brand.ground,
    ink = inkOn(background);
  const asset = media.find(
      (m) =>
        m.id === c.assetId && m.kind !== "inspiration" && m.kind !== "logo",
    ),
    logo = media.find((m) => m.kind === "logo");
  const art = l.art,
    bodySize = plan.mode === "information" ? 30 : 29;
  const padding = plan.style === "collage" ? 28 : 0;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${l.width} ${l.height}`}
      data-carousel-card="true"
      aria-label={`Card ${index + 1}: ${c.headline}`}
      role="img"
      style={{ display: "block", width: "100%", height: "auto" }}
    >
      <defs>
        <linearGradient id={`${id}-stage`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor={background} />
          <stop offset="1" stopColor={brand.accent} stopOpacity=".24" />
        </linearGradient>
        <pattern
          id={`${id}-grid`}
          width="48"
          height="48"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M48 0H0V48"
            fill="none"
            stroke={ink}
            strokeWidth="1"
            opacity=".09"
          />
        </pattern>
        <clipPath id={`${id}-crop`}>
          <rect
            x={art.x}
            y={art.y}
            width={art.w}
            height={art.h}
            rx={plan.style === "studio" ? 12 : 0}
          />
        </clipPath>
      </defs>
      <rect width={l.width} height={l.height} fill={background} />
      {plan.style === "studio" && (
        <rect
          x={art.x}
          y={art.y}
          width={art.w}
          height={art.h}
          fill={`url(#${id}-stage)`}
        />
      )}
      {plan.style === "blueprint" && (
        <rect width={l.width} height={l.height} fill={`url(#${id}-grid)`} />
      )}
      {plan.style === "collage" && (
        <>
          <path
            d={`M${l.width * 0.5} ${l.height * 0.33}L${l.width + 40} ${l.height * 0.29}V${l.height - 35}L${l.width * 0.36} ${l.height * 0.9}Z`}
            fill={ink}
            opacity=".07"
          />
          <path
            d={`M${art.x + 15} ${art.y + 45}L${art.x + art.w - 20} ${art.y + 10}L${art.x + art.w} ${art.y + art.h - 40}L${art.x} ${art.y + art.h}Z`}
            fill={background === brand.accent ? brand.ground : brand.accent}
            opacity=".6"
          />
        </>
      )}
      {logo ? (
        <image
          href={logo.dataUrl}
          x="72"
          y="50"
          width="180"
          height="65"
          preserveAspectRatio="xMinYMid meet"
        />
      ) : (
        <text
          x="72"
          y="92"
          fill={ink}
          fontFamily="Arial, sans-serif"
          fontSize="26"
          fontWeight="600"
        >
          {plan.brandName.slice(0, 55)}
        </text>
      )}
      {plan.cards.length > 1 && (
        <text
          x={l.width - 72}
          y="92"
          textAnchor="end"
          fill={ink}
          fontSize="24"
          fontFamily="Arial, sans-serif"
        >
          {index + 1} / {plan.cards.length}
        </text>
      )}
      {asset ? (
        <image
          href={asset.dataUrl}
          x={art.x + padding}
          y={art.y + padding}
          width={art.w - padding * 2}
          height={art.h - padding * 2}
          preserveAspectRatio={
            c.crop === "contain" ? "xMidYMid meet" : "xMidYMid slice"
          }
          clipPath={`url(#${id}-crop)`}
        />
      ) : (
        <g transform={`translate(${art.x},${art.y})`}>
          {plan.style === "blueprint" || plan.style === "collage" ? (
            <svg width={art.w} height={art.h} viewBox="0 0 600 600">
              <GraphicObject
                subject={plan.subject}
                accent={brand.accent}
                paper={background}
                ink={ink}
                outline={plan.style === "blueprint"}
              />
            </svg>
          ) : plan.subject === "bread" ? (
            <svg width={art.w} height={art.h} viewBox="0 0 600 600">
              <Bread colour={brand.accent} />
            </svg>
          ) : (
            <g
              transform={`translate(${art.w * 0.03},0) rotate(${index % 2 ? 6 : -5},${art.w / 2},${art.h / 2})`}
            >
              <svg width={art.w * 0.94} height={art.h} viewBox="0 0 600 600">
                <Illustration
                  subject={plan.subject || "abstract"}
                  accent={brand.accent}
                  ink={ink}
                  paper={background}
                  frame={index * 24}
                  progress={1}
                  id={`picture-${id}`}
                />
              </svg>
            </g>
          )}
        </g>
      )}
      {plan.style === "blueprint" && !asset && (
        <g stroke={ink} fill="none" opacity=".4">
          <path
            d={`M${art.x} ${art.y + art.h * 0.85}H${art.x + art.w}M${art.x + art.w * 0.8} ${art.y + 30}V${art.y + art.h}`}
          />
          <circle cx={art.x + art.w * 0.8} cy={art.y + art.h * 0.5} r="8" />
        </g>
      )}
      <text
        fill={ink}
        fontFamily={l.font}
        fontWeight={plan.style === "collage" ? 800 : 400}
        fontSize={l.size}
        letterSpacing={plan.style === "blueprint" ? -1 : -2}
      >
        {l.lines.map((line, i) => (
          <tspan key={i} x={l.box.x} y={l.box.y + l.size + i * l.size * 1.08}>
            {line}
          </tspan>
        ))}
      </text>
      {l.body.map((line, i) => (
        <text
          key={i}
          x={l.box.x}
          y={
            l.box.y +
            l.lines.length * l.size * 1.08 +
            38 +
            i * (plan.mode === "information" ? 42 : 40)
          }
          fill={ink}
          fontSize={bodySize}
          fontFamily="Arial, sans-serif"
        >
          {line}
        </text>
      ))}
      {index === 0 && plan.cards.length > 1 && (
        <g
          transform={`translate(${l.width - 220},${l.height - 90})`}
          fill={ink}
        >
          <text fontFamily="Arial, sans-serif" fontSize="24" x="0" y="20">
            Swipe
          </text>
          <path
            d="M100 5Q130 -8 145 12Q130 34 100 22Z"
            fill="none"
            stroke={ink}
            strokeWidth="2"
          />
          <circle cx="145" cy="10" r="4" />
        </g>
      )}
    </svg>
  );
}
