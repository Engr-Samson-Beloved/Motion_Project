import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const ramp = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
export const pop = (f: number, delay = 0, damping = 15) =>
  spring({
    frame: Math.max(0, f - delay),
    fps: 30,
    config: { damping, stiffness: 170, mass: 0.7 },
  });
export const FrameStage: React.FC<{
  background?: string;
  color?: string;
  children: React.ReactNode;
}> = ({ background = "#fff", color = "#111", children }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill
      style={{
        background,
        color,
        overflow: "hidden",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: 720,
          height: 1280,
          transform: `scale(${width / 720},${height / 1280})`,
          transformOrigin: "0 0",
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};
export const At: React.FC<{
  x?: number;
  y?: number;
  w?: number;
  scale?: number;
  rotate?: number;
  opacity?: number;
  children: React.ReactNode;
}> = ({
  x = 0,
  y = 0,
  w = 720,
  scale = 1,
  rotate = 0,
  opacity = 1,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      transform: `scale(${scale}) rotate(${rotate}deg)`,
      transformOrigin: "50% 50%",
      opacity,
    }}
  >
    {children}
  </div>
);
export const KineticType: React.FC<{
  text: string;
  frame: number;
  size?: number;
  delay?: number;
  stagger?: number;
  color?: string;
  serif?: boolean;
  align?: "left" | "center";
  weight?: number;
  mode?: "rise" | "blur" | "scale";
  tracking?: number;
  revealFrames?: number;
}> = ({
  text,
  frame,
  size = 56,
  delay = 0,
  stagger = 3,
  color = "inherit",
  serif = false,
  align = "center",
  weight = 500,
  mode = "blur",
  tracking = -2,
  revealFrames = 10,
}) => (
  <div
    style={{
      textAlign: align,
      fontSize: size,
      lineHeight: 0.98,
      fontWeight: weight,
      letterSpacing: tracking,
      color,
      fontFamily: serif ? "Georgia,serif" : "Arial,sans-serif",
      fontStyle: serif ? "italic" : "normal",
    }}
  >
    {text.split(" ").map((word, i) => {
      const p = ramp(
        frame,
        delay + i * stagger,
        delay + i * stagger + revealFrames,
      );
      return (
        <span
          key={i}
          style={{
            display: "inline-block",
            whiteSpace: "pre",
            opacity: p,
            transform: `translateY(${mode === "rise" ? (1 - p) * 45 : 0}px) scale(${mode === "scale" ? 0.65 + 0.35 * p : 1})`,
            filter: `blur(${mode === "blur" ? (1 - p) * 9 : 0}px)`,
          }}
        >
          {word}
          {i < text.split(" ").length - 1 ? " " : ""}
        </span>
      );
    })}
  </div>
);
export const CameraMove: React.FC<{
  frame: number;
  duration: number;
  direction?: number;
  distance?: number;
  children: React.ReactNode;
}> = ({ frame, duration, direction = 1, distance = 750, children }) => {
  const enter = 1 - ramp(frame, 0, 9);
  const exit = ramp(frame, duration - 8, duration);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `translate(${direction * (enter - exit) * distance}px,${(enter + exit) * 30}px) scale(${1 + 0.05 * (enter + exit)})`,
        filter: `blur(${(enter + exit) * 9}px)`,
      }}
    >
      {children}
    </div>
  );
};
export const DrawPath: React.FC<{
  d: string;
  progress: number;
  color?: string;
  width?: number;
  fill?: string;
}> = ({ d, progress, color = "#52ce00", width = 4, fill = "none" }) => (
  <path
    d={d}
    pathLength={1}
    stroke={color}
    strokeWidth={width}
    fill={fill}
    strokeDasharray={1}
    strokeDashoffset={1 - Math.max(0, Math.min(1, progress))}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);
export const Person: React.FC<{
  x: number;
  y: number;
  scale?: number;
  color?: string;
  dimensional?: boolean;
}> = ({ x, y, scale = 1, color = "#35c700", dimensional = false }) => (
  <g
    transform={`translate(${x} ${y}) scale(${scale})`}
    fill={dimensional ? "url(#personShine)" : color}
  >
    <circle cy={-26} r={20} />
    <path d="M-43 48 Q-40 0 0 0 Q40 0 43 48 Z" />
    {dimensional && (
      <>
        <circle cx={-6} cy={-30} r={3} fill="#b2d5e5" />
        <circle cx={6} cy={-30} r={3} fill="#b2d5e5" />
        <path d="M-5 -19 Q0 -14 5 -19" fill="none" stroke="#b2d5e5" />
      </>
    )}
  </g>
);
export const Portrait: React.FC<{
  x: number;
  y: number;
  r?: number;
  seed?: number;
}> = ({ x, y, r = 50, seed = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={["#e6ddd4", "#e7dcb0", "#dbe8ee"][seed % 3]} />
    <path
      d={`M${-r * 0.8} ${r * 0.8} Q${-r * 0.6} 0 0 ${r * 0.2} Q${r * 0.6} 0 ${r * 0.8} ${r * 0.8}`}
      fill={["#24242c", "#bd9b0a", "#192e3d"][seed % 3]}
    />
    <ellipse
      cy={-r * 0.1}
      rx={r * 0.37}
      ry={r * 0.49}
      fill={["#a76c4a", "#e3ae87", "#c78b64"][seed % 3]}
    />
    <path
      d={`M${-r * 0.4} 0 Q${-r * 0.7} ${-r * 0.95} 0 ${-r * 0.7} Q${r * 0.7} ${-r * 0.95} ${r * 0.4} 0 L${r * 0.3} ${-r * 0.35} Q0 ${-r * 0.2} ${-r * 0.3} ${-r * 0.35} Z`}
      fill="#2e2524"
    />
    <circle cx={-r * 0.12} cy={-r * 0.1} r={2} />
    <circle cx={r * 0.12} cy={-r * 0.1} r={2} />
  </g>
);
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg
    width="720"
    height="1280"
    viewBox="0 0 720 1280"
    style={{ position: "absolute", inset: 0, overflow: "visible" }}
  >
    <defs>
      <radialGradient id="personShine" cx="42%" cy="25%">
        <stop stopColor="white" />
        <stop offset=".55" stopColor="#dbf2ff" />
        <stop offset="1" stopColor="#68a8ce" />
      </radialGradient>
      <linearGradient id="metal" x2=".8" y2="1">
        <stop stopColor="#f8f8f8" />
        <stop offset=".35" stopColor="#929292" />
        <stop offset=".5" stopColor="white" />
        <stop offset="1" stopColor="#444" />
      </linearGradient>
      <linearGradient id="blue" x2="1" y2="1">
        <stop stopColor="#69d6ff" />
        <stop offset=".5" stopColor="#008fda" />
        <stop offset="1" stopColor="#0044a0" />
      </linearGradient>
      <filter id="shadow">
        <feDropShadow dx="0" dy="15" stdDeviation="14" floodOpacity=".18" />
      </filter>
    </defs>
    {children}
  </svg>
);
export const OrbitNetwork: React.FC<{
  frame: number;
  color: string;
  cx?: number;
  cy?: number;
  radius?: number;
  count?: number;
}> = ({ frame, color, cx = 360, cy = 620, radius = 230, count = 8 }) => (
  <Svg>
    {Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 - Math.PI / 2;
      const p = ramp(frame, i * 2, i * 2 + 18);
      return (
        <g key={i}>
          <line
            x1={cx}
            y1={cy}
            x2={cx + Math.cos(a) * radius * p}
            y2={cy + Math.sin(a) * radius * p}
            stroke={color}
            strokeWidth={4}
          />
          <circle
            cx={cx + Math.cos(a) * radius}
            cy={cy + Math.sin(a) * radius}
            r={30 * pop(frame, i * 2)}
            fill="white"
            stroke={color}
            strokeWidth={5}
          />
        </g>
      );
    })}
    <Portrait x={cx} y={cy} r={105} />
  </Svg>
);
export const Pill: React.FC<{
  text: string;
  x: number;
  y: number;
  w: number;
  frame: number;
  delay?: number;
  fill?: string;
  color?: string;
}> = ({
  text,
  x,
  y,
  w,
  frame,
  delay = 0,
  fill = "#49d000",
  color = "white",
}) => {
  const p = pop(frame, delay);
  return (
    <At
      x={x + (1 - p) * 140}
      y={y}
      w={w}
      scale={p}
      opacity={ramp(frame, delay, delay + 4)}
    >
      <div
        style={{
          borderRadius: 60,
          border: "2px solid",
          borderColor: fill === "#fff" ? "#222" : fill,
          background: fill,
          color,
          textAlign: "center",
          padding: "14px 8px",
          fontSize: 29,
          letterSpacing: -1,
        }}
      >
        {text}
      </div>
    </At>
  );
};
export const EndMark: React.FC<{
  frame: number;
  dark?: boolean;
  label?: string;
}> = ({ frame, dark = true, label = "MOTION STUDY" }) => {
  const p = pop(frame);
  return (
    <>
      <At x={300} y={550} w={120} scale={p}>
        <svg viewBox="0 0 100 100">
          <defs>
            <linearGradient id="end">
              <stop stopColor={dark ? "#fff" : "#111"} />
              <stop offset=".5" stopColor={dark ? "#ec207e" : "#111"} />
              <stop offset="1" stopColor={dark ? "#923ddd" : "#111"} />
            </linearGradient>
          </defs>
          <rect
            x="15"
            y="15"
            width="70"
            height="70"
            rx="20"
            fill="none"
            stroke="url(#end)"
            strokeWidth="7"
          />
          <circle
            cx="50"
            cy="50"
            r="17"
            fill="none"
            stroke="url(#end)"
            strokeWidth="7"
          />
          <circle cx="72" cy="28" r="4" fill={dark ? "white" : "black"} />
        </svg>
      </At>
      <At x={170} y={685} w={380}>
        <KineticType
          text={label}
          frame={frame}
          size={17}
          tracking={0}
          color={dark ? "#fff" : "#111"}
        />
      </At>
    </>
  );
};
export const Texture: React.FC<{ strength?: number }> = ({
  strength = 0.06,
}) => {
  const frame = useCurrentFrame();
  return (
    <svg
      width="720"
      height="1280"
      style={{
        position: "absolute",
        inset: 0,
        opacity: strength,
        pointerEvents: "none",
      }}
    >
      <filter id="grain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency=".65"
          numOctaves="2"
          seed={Math.floor(frame / 3) % 11}
        />
      </filter>
      <rect width="720" height="1280" filter="url(#grain)" opacity=".6" />
    </svg>
  );
};
