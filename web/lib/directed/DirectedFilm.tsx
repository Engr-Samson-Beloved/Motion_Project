import { sceneLayoutBoxes } from "./layout";
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { AssetMap } from "../assets";
import { contrastRatio, NEUTRAL, type BrandProfile } from "../brand";
import type { Direction } from "../direction";
import type { MotionPlan, MotionScene } from "../plan";
import { Illustration } from "./Illustration";
const clamp = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const ramp = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease });
const inkOn = (background: string, preferred: string) =>
  contrastRatio(background, preferred) >= 4.5
    ? preferred
    : contrastRatio(background, "#111111") >
        contrastRatio(background, "#ffffff")
      ? "#111111"
      : "#ffffff";
const neutralPalettes = {
  coffee: ["#f5efdf", "#252119", "#dd9f38"],
  dish: ["#fff5e7", "#243226", "#e89931"],
  bottle: ["#f5eeec", "#37292d", "#cf8e9e"],
  device: ["#f0f3ff", "#151f3d", "#678ced"],
  parcel: ["#f8f2e5", "#203b34", "#dfaa32"],
  leaf: ["#f1f3e8", "#183b2d", "#8caf6a"],
  lamp: ["#f6f2e5", "#182d26", "#e9d82f"],
  abstract: ["#f3f0e9", "#222333", "#afadf2"],
};
const MotionWords: React.FC<{
  scene: MotionScene;
  brand: BrandProfile;
  f: number;
  length: number;
  size: number;
  color: string;
  accent: string;
  align: "left" | "center";
}> = ({ scene, brand, f, length, size, color, accent, align }) => {
  const words = (
    brand.voice === "caps" ? scene.headline.toUpperCase() : scene.headline
  ).split(/\s+/);
  const reveal = Math.max(2, Math.min(10, length * 0.12));
  const stagger = Math.max(
    1,
    Math.min(3, (length * 0.23 - reveal) / Math.max(1, words.length - 1)),
  );
  const emphasis = new Set(
    (scene.emphasis || "")
      .toLowerCase()
      .split(/\s+/)
      .map((word) => word.replace(/[.,!?]/g, "")),
  );
  return (
    <div
      style={{
        fontFamily:
          scene.textTreatment === "editorial"
            ? "Georgia,serif"
            : brand.headingFont,
        fontSize: size,
        lineHeight: scene.textTreatment === "scale" ? 0.94 : 1.05,
        fontWeight: scene.textTreatment === "editorial" ? 500 : 800,
        letterSpacing:
          scene.textTreatment === "editorial"
            ? "-0.045em"
            : brand.headingTracking,
        textAlign: align,
        textWrap: "balance",
      }}
    >
      {words.map((word, i) => {
        const start = i * stagger,
          p = ramp(f, start, start + reveal),
          hot =
            emphasis && emphasis.has(word.toLowerCase().replace(/[.,!?]/g, ""));
        const mask = scene.textTreatment === "mask";
        const bounce =
          scene.motion === "slam"
            ? spring({
                frame: Math.max(0, f - start),
                fps: 30,
                config: { damping: 18, stiffness: 220 },
              })
            : p;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              overflow: mask ? "hidden" : undefined,
              verticalAlign: "top",
            maxWidth:"100%",
            overflowWrap:"anywhere",
              paddingBottom: ".1em",
              marginRight: i === words.length - 1 ? 0 : ".2em",
            }}
          >
            <span
              style={{
                display: "inline-block",
                color: hot ? accent : color,
                fontStyle:
                  hot && scene.textTreatment === "editorial"
                    ? "italic"
                    : undefined,
                opacity: mask ? 1 : p,
                transform: mask
                  ? `translateY(${(1 - p) * 110}%)`
                  : scene.textTreatment === "scale"
                    ? `scale(${0.75 + 0.25 * bounce})`
                    : `translateY(${(1 - p) * size * 0.35}px)`,
                filter:
                  scene.textTreatment === "words"
                    ? `blur(${(1 - p) * 4}px)`
                    : undefined,
              }}
            >
              {word}
            </span>
          </span>
        );
      })}
    </div>
  );
};
const labelLines = (text: string) => {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  for (const word of words) {
    const last = lines.length - 1;
    if (last >= 0 && (lines[last] + " " + word).length <= 14)
      lines[last] += " " + word;
    else lines.push(word);
  }
  return lines.slice(0, 3);
};
const Graphic: React.FC<{
  scene: MotionScene;
  plan: MotionPlan;
  brand: BrandProfile;
  f: number;
  length: number;
  assets: AssetMap;
}> = ({ scene, plan, brand, f, length, assets }) => {
  const p = ramp(f, 0, Math.min(18, length * 0.22)),
    accent = brand.accent,
    ink = brand.ink,
    paper = brand.ground;
  const labels = scene.items?.length ? scene.items : [];
  const id = `graphic-${Array.from(scene.id)
    .map((char) => char.codePointAt(0)!.toString(16))
    .join("-")}`;
  if (
    (scene.kind === "image" || scene.kind === "logo") &&
    scene.asset &&
    assets[scene.asset]
  ) {
    const logo = scene.kind === "logo",
      phone = scene.imageTreatment === "phone",
      contain = logo || scene.imageTreatment === "contain" || phone;
    return (
      <div
        style={{
          position: "relative",
          height: logo ? "65%" : phone ? "96%" : "100%",
          width: phone ? "auto" : logo ? "82%" : "100%",
          aspectRatio: phone ? "9/18" : undefined,
          maxWidth: "100%",
          margin: "auto",
          borderRadius: phone ? 36 : logo ? 0 : 22,
          overflow: "hidden",
          border: phone ? `10px solid ${ink}` : undefined,
          background: phone ? paper : undefined,
          boxShadow: logo ? undefined : `0 25px 55px ${ink}22`,
          transform: `perspective(1200px) rotateY(${scene.imageTreatment === "float" ? (1 - p) * -12 : 0}deg) translateY(${(1 - p) * 35}px)`,
        }}
      >
        <Img
          src={assets[scene.asset]}
          style={{
            width: "100%",
            height: "100%",
            objectFit: contain ? "contain" : "cover",
          }}
        />
      </div>
    );
  }
  if (scene.kind === "product" || scene.kind === "image")
    return (
      <Illustration
        subject={plan.subject || "abstract"}
        accent={accent}
        ink={ink}
        paper={paper}
        frame={f}
        progress={p}
        id={id}
      />
    );
  if (scene.kind === "emblem" || scene.kind === "logo")
    return (
      <svg viewBox="0 0 600 600" width="100%" height="100%">
        <g transform={`translate(300 300) scale(${0.75 + 0.25 * p})`}>
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d="M0 -190Q115 -190 115 -75L0 0Z"
              fill={i % 2 ? ink : accent}
              transform={`rotate(${i * 90 + (1 - p) * 80})`}
            />
          ))}
          <circle r="75" fill={paper} />
          <text
            y="25"
            textAnchor="middle"
            fontSize="80"
            fontWeight="800"
            fontFamily={brand.headingFont}
            fill={ink}
          >
            {brand.name.trim().charAt(0)}
          </text>
        </g>
      </svg>
    );
  if (scene.kind === "pills")
    return (
      <div
        style={{
          width: "100%",
          display: "flex",
          flexWrap: "wrap",
          gap: 18,
          justifyContent: "center",
          alignContent: "center",
          height: "100%",
        }}
      >
        {(labels.length ? labels : [scene.headline]).map((label, i) => {
          const q = ramp(f, i * 6, i * 6 + 12),
            solid = i === 0 || i === 3;
          return (
            <div
              key={i}
              style={{
                padding: "18px 25px",
                borderRadius: 90,
                border: `2px solid ${solid ? accent : ink}`,
                background: solid ? accent : paper,
                color: solid ? inkOn(accent, ink) : ink,
                fontSize: 30,
                lineHeight: 1.1,
                maxWidth: "100%",
                transform: `translateX(${(1 - q) * (i % 2 ? -70 : 70)}px) scale(${0.9 + 0.1 * q})`,
                opacity: q,
              }}
            >
              {label}
            </div>
          );
        })}
      </div>
    );
  if (scene.kind === "metric") {
    const value =
      scene.headline.match(
        /\d[\d,.]*(?:\s?[%xX+]|\s?(?:hours?|minutes?|days?))?/i,
      )?.[0] ||
      labels[0] ||
      "✓";
    return (
      <svg viewBox="0 0 600 600" width="100%" height="100%">
        <circle
          cx="300"
          cy="300"
          r="200"
          fill="none"
          stroke={ink}
          strokeOpacity=".12"
          strokeWidth="24"
        />
        <circle
          cx="300"
          cy="300"
          r="200"
          fill="none"
          stroke={accent}
          strokeWidth="24"
          strokeLinecap="round"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset={1 - ramp(f, 0, Math.min(40, length * 0.45))}
          transform="rotate(-90 300 300)"
        />
        <text
          x="300"
          y="320"
          textAnchor="middle"
          fontSize={Math.min(90, 350 / (Math.max(1, value.length) * 0.58))}
          fontFamily={brand.headingFont}
          fontWeight="800"
          fill={ink}
        >
          {value}
        </text>
        {labels[0] && (
          <text x="300" y="375" textAnchor="middle" fontSize="24" fill={ink}>
            {labels[0]}
          </text>
        )}
      </svg>
    );
  }
  if (["diagram", "signal", "orbit"].includes(scene.kind)) {
    const count = labels.length || 5;
    return (
      <svg
        viewBox="0 0 600 600"
        width="100%"
        height="100%"
        style={{ overflow: "visible" }}
      >
        {Array.from({ length: count }, (_, i) => {
          const angle =
              (i / count) * Math.PI * 2 -
              Math.PI / 2 +
              (scene.kind === "orbit" ? f * 0.003 : 0),
            x = 300 + Math.cos(angle) * 205,
            y = 300 + Math.sin(angle) * 205,
            q = ramp(f, i * 4, i * 4 + 18);
          return (
            <g key={i}>
              <path
                d={`M300 300Q${300 + (x - 300) * 0.3} ${y} ${x} ${y}`}
                stroke={accent}
                fill="none"
                strokeWidth="3"
                pathLength="1"
                strokeDasharray="1"
                strokeDashoffset={1 - q}
              />
              <circle
                cx={x}
                cy={y}
                r={labels.length ? 62 : 18 + (i % 2) * 8}
                fill={paper}
                stroke={accent}
                strokeWidth="3"
                opacity={q}
              />
              {labels[i] && (
                <text
                  x={x}
                  y={y + 5}
                  textAnchor="middle"
                  fill={ink}
                  fontSize={labels[i].length > 16 ? 13 : 17}
                  fontFamily={brand.bodyFont}
                >
                  {labelLines(labels[i]).map((line, j, lines) => (
                    <tspan
                      key={j}
                      x={x}
                      dy={j === 0 ? -(lines.length - 1) * 9 : 18}
                    >
                      {line}
                    </tspan>
                  ))}
                </text>
              )}
            </g>
          );
        })}
        <circle cx="300" cy="300" r={70 * p} fill={accent} />
        <path
          d="M275 300L294 319L329 278"
          fill="none"
          stroke={inkOn(accent, ink)}
          strokeWidth="8"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (scene.kind === "stack" || scene.kind === "split")
    return (
      <svg viewBox="0 0 600 600" width="100%" height="100%">
        {[0, 1, 2].map((i) => {
          const q = ramp(f, i * 5, i * 5 + 20);
          return (
            <g
              key={i}
              transform={`translate(${70 + i * 35} ${120 + i * 75 + (1 - q) * 90}) rotate(${(i - 1) * -5} 200 90)`}
              opacity={q}
            >
              <rect
                width="370"
                height="175"
                rx="22"
                fill={i === 2 ? accent : paper}
                stroke={ink}
                strokeOpacity=".25"
                strokeWidth="2"
              />
              <circle cx="45" cy="48" r="13" fill={i === 2 ? ink : accent} />
              <path
                d="M85 40H310M85 62H260M30 130H330"
                stroke={ink}
                opacity=".3"
                strokeWidth="4"
              />
              {labels[i] && (
                <text
                  x="30"
                  y="108"
                  fill={ink}
                  fontSize="28"
                  fontFamily={brand.bodyFont}
                >
                  {labelLines(labels[i]).map((line, j, lines) => (
                    <tspan
                      key={j}
                      x={30}
                      dy={j === 0 ? -(lines.length - 1) * 9 : 18}
                    >
                      {line}
                    </tspan>
                  ))}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  return (
    <svg viewBox="0 0 600 600" width="100%" height="100%">
      <circle cx="300" cy="300" r="205" fill={accent} opacity=".08" />
      <path
        d="M100 320C150 150 380 120 490 255C570 390 240 460 115 350"
        pathLength="1"
        strokeDasharray="1"
        strokeDashoffset={1 - p}
        stroke={accent}
        strokeWidth="9"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
};
const DirectedScene: React.FC<{
  scene: MotionScene;
  plan: MotionPlan;
  brand: BrandProfile;
  direction: Direction;
  assets: AssetMap;
  index: number;
  length: number;
}> = ({ scene, plan, brand, direction, assets, index, length }) => {
  const raw = useCurrentFrame(),
    f = Math.min(raw, length - 1),
    { width: w, height: h } = useVideoConfig();
  const wide = w > h * 1.3;
  const editorial = plan.grammar === "editorial";
  const bg =
    scene.tone === "ink"
      ? brand.ink
      : scene.tone === "accent"
        ? brand.accent
        : brand.ground;
  const ink = inkOn(bg, scene.tone === "ink" ? brand.ground : brand.ink);
  const accent = contrastRatio(bg, brand.accent) > 2 ? brand.accent : ink;
  const renderBrand = {
    ...brand,
    ink,
    ground: bg,
    accent: scene.tone === "accent" ? ink : brand.accent,
  };
  const titleOnly = scene.kind === "type",
    metric = scene.kind === "metric";
  const layout = scene.layout || "hero";
  const { text: textBox, art: artBox } = sceneLayoutBoxes(
    w,
    h,
    layout,
    titleOnly,
  );
  const title =
    brand.voice === "caps" ? scene.headline.toUpperCase() : scene.headline;
  const chars = title.length,
    longest = Math.max(...title.split(/\s+/).map((x) => x.length));
  const lines = titleOnly
    ? chars > 35
      ? 3
      : chars > 14
        ? 2
        : 1
    : chars > 50
      ? 3
      : chars > 24
        ? 2
        : 1;
  const availableWidth = textBox.w * w;
  const supportSize = Math.min(w * (wide ? 0.025 : 0.034), h * 0.027);
  const supportLines = scene.detail
    ? Math.ceil(
        scene.detail.length / ((availableWidth * 0.94) / (supportSize * 0.52)),
      )
    : 0;
  const supportReserve =
    supportLines * supportSize * 1.35 + (scene.detail ? h * 0.018 : 0);
  const kickerReserve = scene.kicker
    ? Math.min(w * 0.021, 24) * 1.3 + h * 0.018
    : 0;
  const availableHeight = textBox.h * h - supportReserve - kickerReserve;
  const base = Math.min(w * (wide ? 0.075 : 0.12), h * 0.12);
  const size = Math.max(
    24,
    Math.min(
      base * (titleOnly ? 1.28 : 1),
      availableWidth / (Math.max(longest, chars / lines) * 0.58),
      availableHeight / (lines * 1.12),
    ),
  );
  const intro = Math.min(14, Math.max(5, length * 0.14)),
    p = ramp(f, 0, intro),
    motion = scene.intensity ?? 0.8;
  const objectMotion =
    scene.motion === "drift"
      ? `translateY(${Math.sin(f / 35) * 8 * motion}px)`
      : scene.motion === "wipe"
        ? `translateX(${(1 - p) * -55 * motion}px)`
        : scene.motion === "scale"
          ? `scale(${0.82 + 0.18 * p})`
          : scene.motion === "slam"
            ? `scale(${interpolate(f, [0, 5, 10], [1.25, 0.98, 1], clamp)})`
            : `translateY(${(1 - p) * 45 * motion}px)`;
  const cameraEnabled = Boolean(direction.camera || direction.push);
  const camera =
    cameraEnabled && scene.camera === "push"
      ? `scale(${1 + ramp(f, 0, length) * 0.045})`
      : cameraEnabled && scene.camera === "orbit"
        ? `rotate(${Math.sin(f / 60) * 1.2}deg) scale(1.025)`
        : "none";
  const enter =
    index === 0 || scene.transition === "cut" ? 1 : ramp(raw, 0, 10);
  const clip =
    scene.transition === "iris"
      ? `circle(${enter * 150}% at 65% 52%)`
      : scene.transition === "wipe"
        ? `inset(0 ${(1 - enter) * 100}% 0 0)`
        : "none";
  const last = index === plan.scenes.length - 1;
  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        clipPath: clip,
        transform:
          scene.transition === "push"
            ? `translateX(${(1 - enter) * w}px)`
            : "none",
        background: bg,
        color: ink,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0.12,
          background: `radial-gradient(ellipse at ${index % 2 ? "18% 80%" : "85% 25%"},${accent},transparent 57%)`,
        }}
      />
      {!titleOnly && (
        <div
          style={{
            position: "absolute",
            left: artBox.x * w,
            top: artBox.y * h,
            width: artBox.w * w,
            height: artBox.h * h,
            transform: camera,
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "grid",
              placeItems: "center",
              transform: objectMotion,
            }}
          >
            <Graphic
              scene={scene}
              plan={plan}
              brand={renderBrand}
              f={f}
              length={length}
              assets={assets}
            />
          </div>
        </div>
      )}
      <div
        style={{
          position: "absolute",
          left: textBox.x * w,
          top: textBox.y * h,
          width: availableWidth,
        }}
      >
        {scene.kicker && (
          <div
            style={{
              fontFamily: brand.monoFont,
              fontSize: Math.min(w * 0.021, 24),
              lineHeight: 1.3,
              letterSpacing: ".13em",
              textTransform: "uppercase",
              marginBottom: h * 0.018,
              opacity: p,
            }}
          >
            {scene.kicker}
          </div>
        )}
        <MotionWords
          scene={scene}
          brand={brand}
          f={f}
          length={length}
          size={size}
          color={ink}
          accent={accent}
          align={metric ? "center" : "left"}
        />
        {scene.detail && (
          <div
            style={{
              fontFamily: brand.bodyFont,
              fontSize: supportSize,
              lineHeight: 1.35,
              maxWidth: "94%",
              marginTop: h * 0.018,
              opacity: ramp(f, intro * 0.6, intro + 8),
              textWrap: "balance",
            }}
          >
            {scene.detail}
          </div>
        )}
        {titleOnly && (
          <svg
            width="100%"
            height={Math.max(55, h * 0.08)}
            viewBox="0 0 600 80"
            style={{ overflow: "visible", marginTop: h * 0.022 }}
          >
            <path
              d={
                editorial
                  ? "M0 35Q240 25 570 35"
                  : "M5 40C60 5 510 5 565 38C600 80 80 85 8 45"
              }
              fill="none"
              stroke={accent}
              strokeWidth={editorial ? 2 : 4}
              strokeLinecap="round"
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset={1 - ramp(f, intro, intro + 20)}
            />
          </svg>
        )}
      </div>
      {last && brand.name !== "Your brand" && (
        <div
          style={{
            position: "absolute",
            left: w * 0.075,
            right: w * 0.075,
            bottom: h * 0.055,
            display: "flex",
            alignItems: "center",
            gap: 18,
            borderTop: `1px solid ${ink}33`,
            paddingTop: h * 0.018,
            color: ink,
            fontFamily: brand.headingFont,
            fontSize: Math.min(w * 0.038, 40),
            fontWeight: 700,
          }}
        >
          {brand.logoAsset && assets[brand.logoAsset] ? (
            <Img
              src={assets[brand.logoAsset]}
              style={{
                width: w * 0.12,
                height: h * 0.045,
                objectFit: "contain",
              }}
            />
          ) : null}
          <span>{brand.name}</span>
        </div>
      )}
    </AbsoluteFill>
  );
};
export const DirectedFilm: React.FC<{
  plan: MotionPlan;
  brand: BrandProfile;
  direction: Direction;
  assets: AssetMap;
}> = ({ plan, brand: input, direction, assets }) => {
  const { durationInFrames } = useVideoConfig();
  const palette = neutralPalettes[plan.subject || "abstract"];
  const brand =
    input.id === "neutral"
      ? {
          ...input,
          name: plan.brandName || input.name,
          voice:
            plan.grammar === "kinetic"
              ? ("caps" as const)
              : ("sentence" as const),
          ground: palette[0],
          ink: palette[1],
          accent: palette[2],
          muted: palette[1],
          line: palette[2],
        }
      : {
          ...input,
          name:
            input.name === NEUTRAL.name || input.name === "My brand" || input.name === "Your brand"
              ? plan.brandName || input.name
              : input.name,
        };
  const beats = plan.scenes.reduce((sum, s) => sum + s.beats, 0);
  let start = 0;
  return (
    <AbsoluteFill style={{ background: brand.ground }}>
      {plan.scenes.map((scene, index) => {
        const from = start;
        const end =
          index === plan.scenes.length - 1
            ? durationInFrames
            : Math.round(
                (plan.scenes
                  .slice(0, index + 1)
                  .reduce((sum, s) => sum + s.beats, 0) /
                  beats) *
                  durationInFrames,
              );
        const length = end - from;
        start = end;
        return (
          <Sequence
            key={scene.id}
            from={from}
            durationInFrames={Math.min(length + 12, durationInFrames - from)}
          >
            <DirectedScene
              scene={scene}
              plan={plan}
              brand={brand}
              direction={direction}
              assets={assets}
              index={index}
              length={length}
            />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
