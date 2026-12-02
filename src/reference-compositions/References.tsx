import React from "react";
import { Audio, Img, staticFile, useCurrentFrame } from "remotion";
import {
  At,
  CameraMove,
  DrawPath,
  EndMark,
  FrameStage,
  KineticType,
  OrbitNetwork,
  Person,
  Pill,
  Portrait,
  Svg,
  Texture,
  pop,
  ramp,
} from "../motion-components";
import { FoldedRibbon } from "../motion-components/Deformations";
import { Objects3D } from "../motion-components/Objects3D";
import { timelines, Shot } from "./timelines";
const green = "#46ce00",
  gold = "#b4a00c";
const Type: React.FC<{
  text: string;
  f: number;
  y?: number;
  size?: number;
  color?: string;
  serif?: boolean;
}> = ({ text, f, y = 590, size = 55, color, serif }) => (
  <At x={45} y={y} w={630}>
    <KineticType
      text={text}
      frame={f}
      size={size}
      color={color}
      serif={serif}
    />
  </At>
);
const Fine: React.FC<{ text: string; y: number }> = ({ text, y }) => (
  <At x={225} y={y} w={270}>
    <div style={{ fontSize: 17, textAlign: "center", lineHeight: 1.1 }}>
      {text}
    </div>
  </At>
);
const ClockDial: React.FC<{ f: number }> = ({ f }) => (
  <Svg>
    <path
      d="M-100 315 Q440 280 850 720"
      fill="none"
      stroke={green}
      strokeWidth="5"
    />
    {Array.from({ length: 70 }, (_, i) => {
      const a = ((-35 + i * 0.9) * Math.PI) / 180;
      return (
        <line
          key={i}
          x1={Math.sin(a) * 1150}
          y1={1450 - Math.cos(a) * 1150}
          x2={Math.sin(a) * (i % 5 ? 1125 : 1090)}
          y2={1450 - Math.cos(a) * (i % 5 ? 1125 : 1090)}
          stroke="#aaa"
          strokeWidth={i % 5 ? 1 : 3}
        />
      );
    })}
    {[100, 360, 600].map((x, i) => (
      <circle
        key={x}
        cx={x}
        cy={[328, 374, 493][i]}
        r="9"
        fill="white"
        stroke="#3d7d25"
        strokeWidth="4"
      />
    ))}
    <g transform={`translate(45 990) rotate(${22 + f * 0.22})`}>
      <path
        d="M-25 180 L-13 -420 L-4 -650 L4 -650 L13 -420 L25 180Z"
        fill="#080808"
      />
      <path
        d="M0 -530 L-25 -580 L0 -665 L25 -580Z"
        stroke="#080808"
        strokeWidth="10"
        fill="white"
      />
      <path d="M0 -650V-760" stroke="#080808" strokeWidth="10" />
      <path d="M-13 -480H13" stroke="#43862b" strokeWidth="14" />
      <circle r="35" fill="#080808" />
      <circle r="22" fill="#286c18" />
    </g>
  </Svg>
);
const ReviewCards: React.FC<{ f: number }> = ({ f }) => (
  <>
    {[
      [70, 315],
      [475, 420],
      [360, 810],
    ].map(([x, y], i) => (
      <At
        key={i}
        x={x}
        y={y + (1 - pop(f, 15 + i * 5)) * 100}
        w={170}
        scale={pop(f, 15 + i * 5)}
        rotate={(i - 1) * 4}
      >
        <div
          style={{
            background: "white",
            border: "1px solid #eee",
            boxShadow: "0 6px 18px #0001",
            borderRadius: 13,
            padding: 13,
          }}
        >
          <svg width="32" height="32" viewBox="0 0 100 100">
            <Portrait x={50} y={50} r={46} seed={i} />
          </svg>
          <div style={{ fontSize: 13, fontWeight: 700 }}>Audience member</div>
          <div style={{ fontSize: 11, lineHeight: 1.5, marginTop: 10 }}>
            A clear message makes the next step easier to understand.
          </div>
          <div style={{ color: green, marginTop: 10 }}>★★★★★</div>
        </div>
      </At>
    ))}
  </>
);
function GreenScene({ s, f }: { s: Shot; f: number }) {
  if (s.kind === "attention")
    return (
      <>
        <Svg>
          <circle
            cx="15"
            cy="20"
            r={170 + f}
            stroke="#bbd6ae"
            strokeWidth="2"
            fill="none"
          />
          <circle
            cx="700"
            cy="1270"
            r={170 + f}
            stroke="#bbd6ae"
            strokeWidth="2"
            fill="none"
          />
        </Svg>
        <Type
          text={f < 19 ? "Attention" : "Attention is expensive"}
          f={f}
          size={f < 19 ? 82 : 50}
        />
        {f > 18 && (
          <Svg>
            <defs>
              <radialGradient id="greenGlow">
                <stop stopColor="#b3f797" stopOpacity=".5" />
                <stop offset="1" stopColor="white" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="540" cy="620" r="200" fill="url(#greenGlow)" />
          </Svg>
        )}
      </>
    );
  if (s.kind === "clock")
    return (
      <>
        <ClockDial f={f} />
        <At x={270} y={945} w={400}>
          <KineticType text="Because" frame={f} size={45} align="left" />
        </At>
        <At x={270} y={990} w={425}>
          <KineticType
            text="every second"
            frame={f - 5}
            size={65}
            color="#49a828"
            serif
            align="left"
          />
        </At>
        <At x={300} y={1070} w={300}>
          <div style={{ fontSize: 17, textAlign: "center" }}>
            Because every second your audience spends trying to understand your
            message
          </div>
        </At>
      </>
    );
  if (s.kind === "audience")
    return (
      <>
        <Svg>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`translate(0 ${(1 - pop(f, i * 2)) * 70})`}>
              <Person
                x={130 + i * 115}
                y={620}
                scale={i === 2 ? 1.4 : i % 2 ? 0.95 : 0.75}
                color={i === 2 ? "#050505" : green}
              />
            </g>
          ))}
          <path
            d="M80 330V220H200 M520 220H640V330 M80 850V960H200 M520 960H640V850"
            fill="none"
            stroke="#65a452"
            strokeWidth="3"
          />
        </Svg>
        <Type text="Your audience" f={f} y={365} size={60} />
        <Type text="spends" f={f - 6} y={420} size={54} color={green} serif />
        <Fine
          text="Your audience spends seconds deciding if you’re worth their attention"
          y={790}
        />
      </>
    );
  if (s.kind === "reviews")
    return (
      <>
        <Type text={s.text} f={f} size={55} />
        <Type text="? ? ?" f={f - 12} y={530} size={105} color="#e6eee2" />
        <ReviewCards f={f} />
      </>
    );
  if (s.kind === "counter") {
    const p = ramp(f, 0, 27);
    return (
      <>
        <Svg>
          <circle
            cx="360"
            cy="650"
            r="138"
            fill="none"
            stroke="#d9dbd8"
            strokeWidth="20"
          />
          <circle
            cx="360"
            cy="650"
            r="138"
            fill="none"
            stroke={green}
            strokeWidth="20"
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={1 - p}
            transform="rotate(-90 360 650)"
          />
        </Svg>
        <Type text={String(Math.floor(3 + p * 15))} f={f} y={590} size={120} />
        <Type text={s.text} f={f} y={805} size={48} />
      </>
    );
  }
  if (s.kind === "hexagons")
    return (
      <Svg>
        {[
          [230, 550],
          [490, 550],
          [360, 780],
        ].map(([x, y], i) => {
          const p = pop(f, i * 32);
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${p})`}>
              <path
                d="M0 -115 L100 -57 L100 57 L0 115 L-100 57 L-100 -57 Z"
                fill={green}
                stroke="#1e6810"
                strokeWidth="3"
              />
              <circle r="63" fill="none" stroke="white" strokeWidth="2" />
              {i === 0 ? (
                <>
                  <Person x={0} y={0} scale={0.6} color="white" />
                  <Person x={-36} y={10} scale={0.4} color="white" />
                  <Person x={36} y={10} scale={0.4} color="white" />
                </>
              ) : i === 1 ? (
                <>
                  <circle r="44" fill="none" stroke="white" strokeWidth="3" />
                  <path
                    d="M0 -36V0L24 18"
                    stroke="white"
                    strokeWidth="4"
                    fill="none"
                  />
                </>
              ) : (
                <path
                  d="M-40 40V0H-20V40 M-10 40V-20H10V40 M20 40V-45H40V40"
                  stroke="white"
                  fill="none"
                  strokeWidth="3"
                />
              )}
              <path
                d={`M0 ${i === 2 ? 115 : -115} v${i === 2 ? 70 : -70} l${i === 1 ? 60 : -60} ${i === 2 ? 55 : -55}`}
                stroke="#222"
                fill="none"
                strokeWidth="2"
              />
              <text
                x={i === 1 ? 60 : -60}
                y={i === 2 ? 265 : -255}
                textAnchor="middle"
                fontSize="23"
                fill="#111"
              >
                {s.text.split("|")[i]}
              </text>
            </g>
          );
        })}
      </Svg>
    );
  if (s.kind === "words") {
    const words = s.text.split(" ");
    return (
      <Type
        text={words[Math.min(words.length - 1, Math.floor(f / 9))]}
        f={(f % 9) + 4}
        size={62}
        color={green}
      />
    );
  }
  if (s.kind === "serif") return <Type text={s.text} f={f} size={66} serif />;
  if (s.kind === "pills")
    return (
      <>
        <Svg>
          <circle
            cx="620"
            cy="40"
            r="190"
            fill="none"
            stroke="#b5f296"
            opacity=".2"
            strokeWidth="80"
          />
          <circle
            cx="10"
            cy="1260"
            r="160"
            fill="none"
            stroke="#b5f296"
            opacity=".2"
            strokeWidth="80"
          />
        </Svg>
        {s.text.split("|").map((t, i) => {
          const coords = [
            [70, 470, 300],
            [400, 470, 250],
            [70, 580, 250],
            [340, 580, 340],
            [70, 690, 420],
            [200, 800, 470],
          ][i];
          return (
            <Pill
              key={t}
              text={t}
              x={coords[0]}
              y={coords[1]}
              w={coords[2]}
              frame={f}
              delay={i * 28}
              fill={[0, 3, 4].includes(i) ? green : "#fff"}
              color={[0, 3, 4].includes(i) ? "#fff" : "#111"}
            />
          );
        })}
      </>
    );
  if (s.kind === "leverage")
    return (
      <>
        <At x={-190 + ramp(f, 0, 15) * 100} y={600} w={450}>
          <KineticType text="advantage" frame={f} size={58} color="#b1b1b1" />
        </At>
        <At x={230} y={600} w={450}>
          <KineticType text={s.text} frame={f} size={67} />
        </At>
        <Svg>
          <DrawPath
            d="M245 610 C220 535 665 525 680 617 C700 710 240 710 245 610 C260 545 650 540 680 615"
            progress={ramp(f, 10, 30)}
            color={green}
            width={5}
          />
        </Svg>
      </>
    );
  return <Type text={s.text} f={f} size={47} />;
}
const Graph: React.FC<{ f: number; red?: boolean }> = ({ f, red }) => (
  <Svg>
    <g transform="translate(75 425)" filter="url(#shadow)">
      <rect
        width="570"
        height="450"
        rx="30"
        fill={red ? "#fdfafa" : "#edf0eb"}
      />
      <text x="25" y="46" fontSize="27" fontWeight="bold">
        {red ? "" : "1 USD = 81.9900 INR"}
      </text>
      <text x="25" y="79" fontSize="19" fill="#6d776f">
        Today
      </text>
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={`M30 ${125 + i * 75}H535`}
          stroke="#d5d8d4"
          strokeDasharray="6 12"
        />
      ))}
      <DrawPath
        d={
          red
            ? "M30 260 Q60 170 90 230 T160 210 T230 250 T290 150 T350 190 T415 170 T470 210 T535 250"
            : "M30 345 L80 340 L125 320 L150 330 L175 310 L200 330 L220 310 L235 350 L255 315 L265 180 L278 150 L295 200 L312 180 L330 220 L352 335 L380 350 L410 323 L440 335 L460 325 L490 340 L535 350"
        }
        progress={ramp(f, 0, 30)}
        color={red ? "#aa505b" : "#151c17"}
        width={red ? 3 : 5}
      />
      <text x="25" y="420" fontSize="18" fill="#829082">
        A month ago
      </text>
      <text x="480" y="420" fontSize="18" fill="#829082">
        Today
      </text>
    </g>
  </Svg>
);
function UiScene({ s, f }: { s: Shot; f: number }) {
  if (s.kind === "payment" || s.kind === "notification")
    return (
      <>
        <At
          x={130}
          y={490}
          w={460}
          rotate={s.kind === "payment" ? -4 : 0}
          scale={0.85 + 0.15 * pop(f)}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "#ebebeb",
              borderRadius: 50,
              padding: 14,
              gap: 16,
              boxShadow: "0 10px 18px #0001",
            }}
          >
            <div
              style={{
                borderRadius: 50,
                background: s.kind === "payment" ? "#98df70" : "#f7d0cc",
                padding: 12,
                fontSize: 30,
              }}
            >
              {s.kind === "payment" ? "↗" : "♥"}
            </div>
            <div style={{ fontSize: 22 }}>
              {s.text}
              <div style={{ fontSize: 12, color: "#999" }}>
                Received · Just now
              </div>
            </div>
            <div style={{ marginLeft: "auto", color: "#69ad30", fontSize: 27 }}>
              {s.kind === "payment" ? "+$2000" : "✓"}
            </div>
          </div>
        </At>
        {s.kind === "payment" && (
          <Pill
            text="Received"
            x={390}
            y={440}
            w={170}
            frame={f}
            delay={10}
            fill="#91d66c"
          />
        )}
      </>
    );
  if (s.kind === "gallery" && f > 20)
    return <FoldedRibbon frame={f} start={20} duration={10} />;
  if (s.kind === "gallery")
    return (
      <Svg>
        {[0, 1, 2].map((i) => (
          <g
            key={i}
            transform={`translate(${280 + (1 - pop(f, i * 5)) * 500} ${260 + i * 230}) rotate(${(1 - ramp(f, 0, 20)) * 8})`}
          >
            <rect
              width="220"
              height="205"
              rx="18"
              fill={["#159de8", "#b5c8dc", "#092c50"][i]}
            />
            <path
              d="M10 180 L90 70 L150 140 L210 50V205H10Z"
              fill={["#34536d", "#fafafa", "#7793ad"][i]}
            />
            <circle cx="160" cy="50" r="25" fill="#fce3a1" />
          </g>
        ))}
      </Svg>
    );
  if (s.kind === "done")
    return (
      <>
        <Svg>
          <path
            d="M220 575 Q190 500 290 505 Q390 520 480 525 Q550 540 500 620 Q480 650 400 630 Q320 625 245 650 Q200 650 220 575"
            fill={green}
            stroke="#96e75c"
            strokeWidth="12"
            transform={`rotate(${Math.sin(f / 8) * 3} 360 580)`}
          />
        </Svg>
        <Type text="Done ▢" f={f} y={550} size={46} color="white" />
      </>
    );
  if (s.kind === "exchange")
    return (
      <>
        <div
          style={{
            transform: `scale(${1 + ramp(f, 20, 40) * 0.17})`,
            transformOrigin: "360px 600px",
          }}
        >
          <Graph f={f} />
        </div>
        <Pill
          text="Send money now"
          x={95}
          y={910}
          w={530}
          frame={f}
          delay={12}
          fill="#99d569"
          color="#111"
        />
        <Pill
          text="Open an account"
          x={95}
          y={1000}
          w={530}
          frame={f}
          delay={18}
          fill="#fff"
          color="#111"
        />
      </>
    );
  if (s.kind === "chat")
    return (
      <>
        <Pill text={s.text} x={70} y={590} w={500} frame={f} fill="#007aff" />
        <At x={350} y={520} w={290} scale={pop(f, 10)}>
          <div
            style={{
              border: "1px solid #ddd",
              borderRadius: 30,
              background: "#fff",
              padding: 12,
              textAlign: "center",
              fontSize: 23,
            }}
          >
            ♡ ✦ ↗ ? !
          </div>
        </At>
      </>
    );
  if (s.kind === "confirm")
    return (
      <>
        <Svg>
          <path
            d={`M${360 - 900 * ramp(f, 0, 15)} 1280 L360 ${600 - 1900 * ramp(f, 0, 15)} L${360 + 900 * ramp(f, 0, 15)} 1280Z`}
            fill="#216900"
          />
        </Svg>
        {f < 16 ? (
          <Pill
            text={s.text}
            x={170}
            y={620}
            w={380}
            frame={f}
            fill="#fff"
            color="#142712"
          />
        ) : (
          <Svg>
            <g transform={`translate(360 650) scale(${pop(f, 16)})`}>
              <circle r="46" fill="white" />
              <path
                d="M-22 0 L-6 18 L25 -20"
                stroke="#216900"
                strokeWidth="8"
                fill="none"
              />
            </g>
          </Svg>
        )}
      </>
    );
  if (s.kind === "chart") return <Graph f={f} red />;
  if (s.kind === "document") return <Objects3D kind="document" frame={f} />;
  return null;
}
function BlueScene({ s, f }: { s: Shot; f: number }) {
  if (["book", "target", "clock", "brain"].includes(s.kind))
    return (
      <>
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform:
              s.kind === "book"
                ? "translate(145px,155px) scale(.48)"
                : s.kind === "target"
                  ? "translate(90px,220px) scale(.48)"
                  : s.kind === "brain"
                    ? "translate(0,240px) scale(.8)"
                    : "none",
          }}
        >
          <Objects3D
            kind={s.kind as "book" | "target" | "clock" | "brain"}
            frame={f}
          />
        </div>
        <Type
          text={s.text}
          f={f}
          y={s.kind === "brain" ? 470 : 560}
          size={53}
        />
      </>
    );
  if (s.kind === "permission")
    return (
      <>
        <Type text={s.text} f={f} y={570} size={48} />
        <Svg>
          <path
            d="M285 775L345 830L460 700"
            fill="none"
            stroke="#6cc4ef"
            strokeWidth="48"
          />
          <path
            d="M285 760L345 815L460 685"
            fill="none"
            stroke="#a2dfff"
            strokeWidth="42"
          />
        </Svg>
      </>
    );
  if (s.kind === "people" || s.kind === "doing")
    return (
      <>
        <Svg>
          {[0, 1, 2, 3, 4].map((i) => (
            <g
              key={i}
              transform={`translate(0 ${-ramp(f, 0, 70) * (i === 2 ? 140 : 0)})`}
            >
              <Person
                x={120 + i * 120}
                y={i % 2 ? 745 : 830}
                scale={i % 2 ? 1.2 : 1.8}
                dimensional
              />
            </g>
          ))}
        </Svg>
        <Type
          text={s.text.split("|")[0]}
          f={f}
          y={s.kind === "doing" ? 510 : 510}
          size={s.kind === "doing" ? 62 : 29}
        />
        {s.text.includes("|") && (
          <Type text={s.text.split("|")[1]} f={f - 22} y={565} size={50} />
        )}
      </>
    );
  if (s.kind === "profile")
    return (
      <>
        <Type text="Your Brand" f={f} y={330} color="#55b9dd" size={70} />
        <Type text="it’s yours to build." f={f - 8} y={410} size={49} />
        <At
          x={120}
          y={550}
          w={480}
          rotate={-7 + 7 * ramp(f, 0, 22)}
          scale={pop(f)}
        >
          <div
            style={{
              background: "#060a0f",
              color: "white",
              padding: 25,
              borderRadius: 20,
              boxShadow: "0 20px 35px #0003",
            }}
          >
            <div style={{ fontSize: 22 }}>← your.brand ♧</div>
            <div style={{ display: "flex", gap: 20, margin: "35px 0" }}>
              <div
                style={{
                  borderRadius: 60,
                  width: 90,
                  height: 90,
                  background:
                    "radial-gradient(at 30% 25%,#75deff,#007bc6 60%,#003d83)",
                }}
              />
              <div style={{ fontSize: 20 }}>
                Your Brand
                <br />
                <br />
                Create something that matters.
              </div>
            </div>
            <div style={{ fontSize: 19 }}>Follow Message Contact</div>
            <div style={{ display: "flex", gap: 10, marginTop: 30 }}>
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 130,
                    height: 150,
                    background: ["#0c6590", "#8ab9d0", "#174665"][i],
                  }}
                />
              ))}
            </div>
          </div>
        </At>
      </>
    );
  if (s.kind === "filters")
    return (
      <>
        {s.text.split("|").map((t, i) => (
          <Pill
            key={t}
            text={t}
            x={220 - i * 40}
            y={570 + i * 115}
            w={380 + i * 60}
            frame={f}
            delay={i * 15}
            fill="#0092db"
            color="#071525"
          />
        ))}
      </>
    );
  return <Type text={s.text} f={f} size={54} color="white" />;
}
function GoldScene({ s, f }: { s: Shot; f: number }) {
  const parts = s.text.split("|");
  if (s.kind === "rings" || s.kind === "roar")
    return (
      <>
        <Svg>
          {[140, 350, 550].map((r, i) => (
            <circle
              key={i}
              cx="360"
              cy="640"
              r={r + (1 - ramp(f, 0, 20)) * 180}
              fill="none"
              stroke={i % 2 ? "#777" : gold}
              opacity={i % 2 ? 0.6 : 0.45}
              strokeWidth={s.kind === "roar" ? 24 : 15}
            />
          ))}
        </Svg>
        <Type text={s.text} f={f} size={s.kind === "roar" ? 54 : 62} />
      </>
    );
  if (s.kind === "services")
    return (
      <>
        <Type text="Serving" f={f} y={250} size={74} />
        <Type text="the" f={f - 4} y={315} color={gold} serif />
        <Svg>
          {[
            "Video Editing",
            "Food Media",
            "Creative Strategy",
            "Designing",
            "Branding",
          ].map((t, i) => (
            <g
              key={t}
              transform={`translate(${(i - 1) * 185 + 70 + (1 - ramp(f, i * 2, i * 2 + 15)) * 650} ${650 - i * 55}) rotate(-2)`}
              filter="url(#shadow)"
            >
              <rect
                width="180"
                height="210"
                rx="3"
                fill={i % 2 ? gold : "white"}
              />
              <path
                d="M45 75 L90 30 L135 75 L90 120Z M60 95 L120 50"
                stroke={i % 2 ? "white" : "#111"}
                strokeWidth="5"
                fill="none"
              />
              <text
                x="90"
                y="165"
                textAnchor="middle"
                fontSize="20"
                fill={i % 2 ? "white" : "#111"}
              >
                {t.split(" ")[0]}
              </text>
              <text
                x="90"
                y="190"
                textAnchor="middle"
                fontSize="18"
                fill={i % 2 ? "white" : "#111"}
              >
                {t.split(" ")[1]}
              </text>
            </g>
          ))}
        </Svg>
        <Type
          text="Same thing"
          f={f - 9}
          y={960}
          serif
          color={gold}
          size={65}
        />
      </>
    );
  if (s.kind === "people")
    return (
      <>
        <Svg>
          <path
            d="M50 230H270V380 M450 950H660V790"
            stroke={gold}
            strokeWidth="19"
            fill="none"
          />
          {[
            [170, 420],
            [520, 390],
            [510, 820],
            [230, 900],
          ].map(([x, y], i) => (
            <g key={i} transform={`translate(0 ${(1 - pop(f, i * 4)) * -200})`}>
              <Portrait x={x} y={y} r={i === 3 ? 44 : 72} seed={i} />
              <circle cx={x + 55} cy={y + 40} r="28" fill="#111" />
              <text
                x={x + 55}
                y={y + 49}
                textAnchor="middle"
                fill="white"
                fontSize="28"
              >
                ×
              </text>
            </g>
          ))}
        </Svg>
        <At x={100} y={555} w={520}>
          <div
            style={{
              fontFamily: "Avenir Next Condensed,Arial,sans-serif",
              fontWeight: 900,
              fontSize: 160,
              textAlign: "center",
              transform: "scaleX(.67)",
              letterSpacing: -6,
            }}
          >
            {f < 24 ? "PEOPLE" : f < 35 ? "STOP" : "CARING"}
          </div>
        </At>
      </>
    );
  if (s.kind === "conveyor")
    return (
      <>
        <Type text="Familiarity" f={f} y={180} color={gold} size={77} />
        <Type text="doesn’t create" f={f - 3} y={260} size={53} />
        <At x={300} y={520} w={420} scale={0.95 + 0.05 * ramp(f, 0, 25)}>
          <div style={{ height: 390, overflow: "hidden" }}>
            <Img
              src={staticFile(
                "motion-intelligence/assets/thoughtful-hoodie.png",
              )}
              style={{ width: 420, filter: "drop-shadow(0 12px 12px #0002)" }}
            />
          </div>
        </At>
        <Svg>
          <path
            d="M30 860 Q250 780 700 1010 L700 1150 Q200 950 30 990Z"
            fill="url(#metal)"
          />

          {[0, 1, 2, 3, 4].map((i) => (
            <g
              key={i}
              transform={`translate(${60 + i * 140 - ((f * 2) % 140)} ${855 + i * 30})`}
            >
              <path d="M0 0L100 10L100 120L0 100Z" fill="#ddd" />
              <path d="M100 10L130 -10V90L100 120Z" fill="#888" />
              <text
                x="49"
                y="65"
                fontSize="25"
                fontWeight="bold"
                textAnchor="middle"
              >
                SAME
              </text>
            </g>
          ))}
          <DrawPath
            d="M120 350 C-10 510 450 360 360 530 C280 590 310 500 400 540"
            progress={ramp(f, 0, 25)}
            color="#555"
            width={2}
          />
        </Svg>
      </>
    );
  if (s.kind === "indifference")
    return (
      <>
        <Svg>
          {Array.from({ length: 40 }, (_, i) => (
            <rect
              key={i}
              x={260 + i * 5}
              y="420"
              width={i % 3 ? 2 : 4}
              height="45"
              fill="#444"
            />
          ))}
        </Svg>
        <Type text="It creates" f={f} y={610} size={82} color={gold} />
        <Type text="indifference." f={f - 5} y={690} size={70} serif />
      </>
    );
  if (s.kind === "signpost")
    return (
      <>
        <Svg>
          <path d="M370 500V1040" stroke="url(#metal)" strokeWidth="25" />
          {["Same Narrative", "New Narrative"].map((t, i) => (
            <g
              key={i}
              transform={`translate(160 ${410 + i * 150}) rotate(-8)`}
              filter="url(#shadow)"
            >
              <rect width="400" height="135" rx="16" fill="url(#metal)" />
              <path d="M75 34L25 68L75 103V80H110V56H75Z" fill="white" />
              <text x="130" y="60" fill="white" fontSize="37" fontWeight="bold">
                {t.split(" ")[0]}
              </text>
              <text
                x="130"
                y="105"
                fill="white"
                fontSize="37"
                fontWeight="bold"
              >
                Narrative
              </text>
            </g>
          ))}
        </Svg>
        <Type text="But the Moment" f={f} y={860} size={62} color={gold} />
        <Type text="you change" f={f - 4} y={930} size={62} serif />
      </>
    );
  if (s.kind === "hype")
    return (
      <>
        <Type text="then the" f={f} y={210} size={44} serif />
        <Type text="Hype" f={f - 2} y={255} size={100} color={gold} />
        <Svg>
          <DrawPath
            d="M90 680Q130 740 180 650T290 630T380 520T480 540T610 440"
            progress={ramp(f, 7, 35)}
            color={gold}
            width={5}
          />
          <g filter="url(#shadow)">
            <rect
              x="165"
              y="625"
              width="390"
              height="160"
              rx="75"
              fill="#fffdf3"
              stroke="#e8e6db"
              strokeWidth="5"
            />
            <Portrait x={290} y={705} r={50} />
            <Portrait x={390} y={705} r={50} seed={2} />
            <circle
              cx="560"
              cy="610"
              r={65 * pop(f, 8)}
              fill="white"
              stroke="#eee"
              strokeWidth="2"
            />
            <path d="M568 570L535 613H563L549 650L588 600H561Z" fill="#333" />
          </g>
        </Svg>
        <Type text="leads the hike" f={f - 12} y={870} size={58} serif />
      </>
    );
  if (s.kind === "curiosity")
    return (
      <>
        <Type text={parts[0]} f={f} y={280} size={54} />
        <Type text={parts[1]} f={f - 4} y={345} size={70} color={gold} serif />
        <Svg>
          <rect x="0" y="630" width="720" height="85" fill={gold} />
          {[2, 1, 0].map((i) => (
            <g
              key={i}
              transform={`translate(${100 + i * 28} ${570 + i * 50})`}
              opacity={i ? 0.4 : 1}
              filter="url(#shadow)"
            >
              <rect width="470" height="200" rx="35" fill="white" />
              <text x="40" y="112" fill={gold} fontSize="95">
                ?
              </text>
              <text x="150" y="95" fontSize="40" fill="#222">
                Build
              </text>
              <text x="150" y="145" fontSize="40" fill={gold}>
                curiosity.
              </text>
            </g>
          ))}
        </Svg>
        <Fine
          text="Reveal just enough to spark curiosity, then let the audience connect the dots."
          y={970}
        />
      </>
    );
  if (s.kind === "bullets")
    return (
      <>
        {parts.map((t, i) => (
          <At
            key={i}
            x={95}
            y={570 + i * 90}
            w={560}
            opacity={ramp(f, i * 12, i * 12 + 10)}
          >
            <div style={{ fontSize: 48, letterSpacing: -2 }}>
              ◦{" "}
              <span
                style={{
                  background: `linear-gradient(90deg,${gold} 0%,${gold} ${ramp(f, i * 12, i * 12 + 15) * 70}%,transparent ${ramp(f, i * 12, i * 12 + 15) * 70}%)`,
                }}
              >
                {t}
              </span>
            </div>
          </At>
        ))}
      </>
    );
  if (s.kind === "network")
    return (
      <>
        <OrbitNetwork frame={f} color={gold} />
        <Type text={s.text} f={f} y={950} serif size={68} />
        <Type text="the dots" f={f - 18} y={1015} color={gold} size={58} />
      </>
    );
  if (s.kind === "before")
    return (
      <>
        <Type text={f < 12 ? "Before" : "Before you do."} f={f} size={55} />
        <Svg>
          <rect
            x="425"
            y="590"
            width={105 * (1 - ramp(f, 4, 17))}
            height="55"
            fill="#5ce000"
          />
        </Svg>
      </>
    );
  if (s.kind === "audience")
    return (
      <>
        <Svg>
          {[0, 1, 2, 3].map((i) => {
            const a = (i * Math.PI) / 2;
            return (
              <g key={i}>
                <Portrait
                  x={360 + Math.cos(a) * 230}
                  y={630 + Math.sin(a) * 230}
                  r={85}
                  seed={i}
                />
                <path
                  d={`M${360 + Math.cos(a) * 170} ${630 + Math.sin(a) * 170} L360 630`}
                  stroke="#d8d2c4"
                  strokeWidth="3"
                />
              </g>
            );
          })}
          <g filter="url(#shadow)">
            <rect
              x="170"
              y="500"
              width="380"
              height="270"
              rx="20"
              fill="white"
            />
            <text x="200" y="545" fontSize="18">
              Original studio •••
            </text>
            <text x="360" y="625" fontSize="30" textAnchor="middle">
              Because once the
            </text>
            <text x="360" y="665" fontSize="30" textAnchor="middle">
              audience starts...
            </text>
            <text x="220" y="737" fontSize="27">
              ♡ ☏ ↗ ☆
            </text>
          </g>
          <path
            d="M125 315 Q130 370 180 375 Q130 380 125 435 Q120 380 70 375 Q120 370 125 315"
            fill={gold}
          />
        </Svg>
      </>
    );
  if (s.kind === "mind")
    return (
      <>
        <Type text="Building the story" f={f} y={410} size={54} serif />
        <Type text="in their" f={f - 4} y={475} size={39} color={gold} />
        <At x={70} y={525} w={900}>
          <div
            style={{
              fontSize: 170,
              fontWeight: 900,
              color: gold,
              whiteSpace: "nowrap",
              letterSpacing: -10,
              transform: "scaleX(.62)",
              transformOrigin: "left center",
              opacity: ramp(f, 5, 16),
            }}
          >
            OWN MINDS
          </div>
        </At>
        <At x={110} y={650 + (1 - ramp(f, 8, 25)) * 250} w={500}>
          <Img
            src={staticFile("motion-intelligence/assets/sculptural-brain.png")}
            style={{ width: 500, filter: "drop-shadow(0 14px 18px #0003)" }}
          />
        </At>
      </>
    );
  if (s.kind === "reveal")
    return (
      <>
        <Type text={parts[0]} f={f} y={570} serif size={64} />
        <Type text={parts[1]} f={f - 10} y={630} size={61} />
      </>
    );
  return <Type text={s.text} f={f} serif={s.kind === "narrative"} size={60} />;
}
function Typographic({ s, f, id }: { s: Shot; f: number; id: string }) {
  const yellow = id === "IMG_6582";
  const parts = s.text.split("|");
  if (s.kind === "liquid")
    return (
      <>
        <Svg>
          <path
            d={`M0 0H${250 + f * 20} Q${100 + f * 20} 300 ${220 + f * 20} 560 Q${320 + f * 20} 800 ${190 + f * 20} 1280H0Z`}
            fill="#fff6a0"
            opacity=".8"
          />
        </Svg>
        <Type text={s.text} f={f} size={82} />
      </>
    );
  if (["dont", "edit", "need"].includes(s.kind))
    return (
      <>
        <At
          x={s.kind === "edit" ? 50 : 120}
          y={yellow ? 455 : 465}
          w={yellow ? 480 : 500}
        >
          <KineticType
            text={parts[0]}
            frame={f + 3}
            size={yellow ? 76 : 100}
            align="left"
            color={yellow ? "#ffeb00" : "white"}
          />
        </At>
        <At x={s.kind === "edit" ? 45 : 75} y={yellow ? 500 : 515} w={600}>
          <KineticType
            text={parts[1]}
            frame={f}
            size={yellow ? 155 : s.kind === "edit" ? 335 : 220}
            color={yellow ? "#ffeb00" : "white"}
            tracking={yellow ? -9 : -18}
          />
        </At>
        {parts[2] && (
          <Type text={parts[2]} f={f - 3} y={640} color="#ffeb00" size={76} />
        )}
      </>
    );
  if (s.kind === "cursor")
    return (
      <>
        <At x={180} y={525} w={420}>
          <div style={{ borderLeft: "3px solid #f5df00", height: 90 }}>
            <KineticType
              text={s.text.slice(0, Math.floor(f * 1.2) + 1)}
              frame={f + 10}
              size={68}
              color="#ffeb00"
              align="left"
            />
          </div>
        </At>
      </>
    );
  if (s.kind === "attention")
    return (
      <>
        <Svg>
          {Array.from({ length: 20 }, (_, i) => (
            <line
              key={i}
              x1={100 + i * 28}
              x2={100 + i * 28}
              y1="480"
              y2="690"
              stroke="#615b00"
              opacity=".2"
            />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <line
              key={i}
              x1="85"
              x2="650"
              y1={490 + i * 45}
              y2={490 + i * 45}
              stroke="#615b00"
              opacity=".2"
            />
          ))}
        </Svg>
        <Type text={s.text} f={f} y={530} size={99} color="#ffeb00" />
      </>
    );
  const text =
    s.kind === "typewriter"
      ? s.text.slice(0, Math.min(s.text.length, Math.floor(f / 5) + 1))
      : s.text;
  const size =
    s.kind === "bigwe" ? 290 : s.kind === "just" ? 105 : yellow ? 99 : 117;
  return (
    <At
      x={s.kind === "just" ? 35 : 30}
      y={s.kind === "just" ? 480 : 530}
      w={s.kind === "just" ? 300 : 660}
    >
      <KineticType
        text={text}
        frame={s.kind === "typewriter" ? f + 10 : f}
        revealFrames={3}
        stagger={1}
        size={size}
        color={
          yellow && ["feeling", "dark"].includes(s.kind) ? "#ffeb00" : undefined
        }
        weight={600}
        tracking={-size * 0.065}
      />
    </At>
  );
}
export const ReferenceFilm: React.FC<{
  reference?: string;
  audio?: boolean;
}> = ({ reference = "IMG_6577", audio = true }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const shots = timelines[reference];
  const s =
    shots.find((x) => t >= x.start && t < x.end) || shots[shots.length - 1];
  const f = frame - Math.round(s.start * 30);
  const duration = Math.round((s.end - s.start) * 30);
  const isBlue = reference === "IMG_6579";
  const isGold = reference === "IMG_6580";
  const isType = reference === "IMG_6581" || reference === "IMG_6582";
  const dark =
    s.kind === "outro" ||
    s.kind === "darktype" ||
    s.kind === "blackflash" ||
    (isType &&
      [
        "dark",
        "dont",
        "edit",
        "need",
        "cursor",
        "attention",
        "feeling",
        "typewriter",
      ].includes(s.kind));
  const yellow = reference === "IMG_6582" && !dark;
  const bg = dark
    ? s.kind === "outro" && !isBlue && reference !== "IMG_6582"
      ? "#3b3b3b"
      : "#050505"
    : yellow
      ? "#ffea00"
      : isBlue
        ? "linear-gradient(145deg,#6eb9e7,#c3e9ff)"
        : "#fefdfd";
  return (
    <FrameStage background={bg} color={dark ? "#fff" : "#070707"}>
      {audio && (
        <Audio
          src={staticFile(`motion-intelligence/${reference}.wav`)}
          volume={0.45}
        />
      )}
      <div style={{ position: "absolute", inset: 0 }}>
        {s.kind === "outro" ? (
          <>
            {reference === "IMG_6582" && (
              <At x={35} y={530} w={650} opacity={0.2}>
                <KineticType
                  text="feeling."
                  frame={f + 20}
                  size={99}
                  color="#ffeb00"
                />
              </At>
            )}
            <EndMark frame={f} />
          </>
        ) : s.kind === "mark" ? (
          <EndMark frame={f} dark={false} />
        ) : isType ? (
          <Typographic s={s} f={f} id={reference} />
        ) : (
          <CameraMove
            frame={f}
            duration={
              s.kind === "gallery" || s.kind === "done"
                ? duration + 12
                : duration
            }
            direction={reference === "IMG_6578" ? 1 : -1}
            distance={s.kind === "done" ? 0 : s.kind === "pills" ? 200 : 760}
          >
            {reference === "IMG_6577" ? (
              <GreenScene s={s} f={f} />
            ) : reference === "IMG_6578" ? (
              <UiScene s={s} f={f} />
            ) : isBlue ? (
              <BlueScene s={s} f={f} />
            ) : (
              <GoldScene s={s} f={f} />
            )}
          </CameraMove>
        )}
      </div>
      {isType && s.kind !== "outro" && <Texture strength={0.08} />}
      <At x={570} y={345} w={110} opacity={s.kind === "outro" ? 0 : 0.18}>
        <div style={{ fontSize: 11, textAlign: "right", letterSpacing: 1 }}>
          REFERENCE
          <br />
          STUDY {reference.slice(-2)}
        </div>
      </At>
      {isGold && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            boxShadow: "inset 0 0 100px #b4a00c05",
            pointerEvents: "none",
          }}
        />
      )}
    </FrameStage>
  );
};
export const Reference6577: React.FC = () => (
  <ReferenceFilm reference="IMG_6577" />
);
export const Reference6578: React.FC = () => (
  <ReferenceFilm reference="IMG_6578" />
);
export const Reference6579: React.FC = () => (
  <ReferenceFilm reference="IMG_6579" />
);
export const Reference6580: React.FC = () => (
  <ReferenceFilm reference="IMG_6580" />
);
export const Reference6581: React.FC = () => (
  <ReferenceFilm reference="IMG_6581" />
);
export const Reference6582: React.FC = () => (
  <ReferenceFilm reference="IMG_6582" />
);
