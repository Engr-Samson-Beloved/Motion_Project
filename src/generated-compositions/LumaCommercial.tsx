import React from "react";
import { Audio, staticFile, useCurrentFrame } from "remotion";
import {
  At,
  CameraMove,
  DrawPath,
  FrameStage,
  KineticType,
  Pill,
  Svg,
  Texture,
  pop,
  ramp,
} from "../motion-components";
/** Original fictional solar desk-light brand. No external imagery or brand assets. */
export const LumaCommercial: React.FC = () => {
  const frame = useCurrentFrame(),
    t = frame / 30;
  const shot = t < 3 ? 0 : t < 6 ? 1 : t < 10 ? 2 : t < 12 ? 3 : 4;
  const starts = [0, 90, 180, 300, 360],
    ends = [90, 180, 300, 360, 450];
  const f = frame - starts[shot];
  const yellow = shot === 0 || shot === 3;
  return (
    <FrameStage
      background={yellow ? "#f3e826" : shot === 4 ? "#121b1b" : "#f5f3e9"}
      color={shot === 4 ? "#f5f3e9" : "#121b1b"}
    >
      <Audio src={staticFile("motion-intelligence/Luma.wav")} volume={0.65} />
      <CameraMove frame={f} duration={ends[shot] - starts[shot]} distance={800}>
        {shot === 0 && (
          <>
            <At x={55} y={160} w={500}>
              <div style={{ fontSize: 22, letterSpacing: 7 }}>
                LUMA  /  SOLAR LIGHT
              </div>
            </At>
            <At x={35} y={390} w={650}>
              <KineticType
                text="Make room for light."
                frame={f}
                size={118}
                weight={700}
                tracking={-9}
                mode="rise"
                stagger={5}
              />
            </At>
            <Svg>
              <DrawPath
                d="M75 825 C100 760 600 735 645 820 C660 900 80 940 75 825"
                color="#121b1b"
                width={6}
                progress={ramp(f, 30, 55)}
              />
            </Svg>
            <At x={80} y={1050} w={560}>
              <KineticType
                text="A brighter kind of workday."
                frame={f - 30}
                size={37}
              />
            </At>
          </>
        )}
        {shot === 1 && (
          <>
            <At x={60} y={180} w={600}>
              <KineticType text="From sunrise." frame={f} size={76} serif />
            </At>
            <Svg>
              <circle cx="360" cy="680" r={150 * pop(f, 5)} fill="#e9d72c" />
              {Array.from({ length: 12 }, (_, i) => {
                const a = (i * Math.PI) / 6;
                const p = ramp(f, 10 + i, 28 + i);
                return (
                  <line
                    key={i}
                    x1={360 + Math.cos(a) * 190}
                    y1={680 + Math.sin(a) * 190}
                    x2={360 + Math.cos(a) * (190 + 65 * p)}
                    y2={680 + Math.sin(a) * (190 + 65 * p)}
                    stroke="#b9aa13"
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                );
              })}
              <path
                d="M50 905Q360 780 670 905"
                stroke="#121b1b"
                strokeWidth="3"
                fill="none"
              />
            </Svg>
            <Pill
              text="Catch a little sunshine."
              x={130}
              y={1000}
              w={460}
              frame={f}
              delay={22}
              fill="#121b1b"
            />
          </>
        )}
        {shot === 2 && (
          <>
            <At x={60} y={170} w={600}>
              <KineticType text="To your next idea." frame={f} size={78} />
            </At>
            <Svg>
              <defs>
                <radialGradient id="pool">
                  <stop stopColor="#ffe764" stopOpacity=".55" />
                  <stop offset="1" stopColor="#ffe764" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="lamp">
                  <stop stopColor="#596760" />
                  <stop offset=".4" stopColor="#233c32" />
                  <stop offset="1" stopColor="#11211a" />
                </linearGradient>
              </defs>
              <ellipse cx="380" cy="1050" rx="290" ry="120" fill="url(#pool)" />
              <g transform={`translate(0 ${(1 - pop(f)) * 250})`}>
                <ellipse
                  cx="360"
                  cy="1070"
                  rx="150"
                  ry="35"
                  fill="#000"
                  opacity=".13"
                />
                <ellipse
                  cx="360"
                  cy="1020"
                  rx="120"
                  ry="30"
                  fill="url(#lamp)"
                />
                <path
                  d="M350 1020V720Q350 660 410 630L475 600"
                  fill="none"
                  stroke="url(#lamp)"
                  strokeWidth="25"
                />
                <g transform={`rotate(${-10 + Math.sin(f / 40) * 3} 470 600)`}>
                  <path
                    d="M370 620Q360 490 470 490Q570 490 570 620Z"
                    fill="url(#lamp)"
                  />
                  <ellipse cx="470" cy="620" rx="100" ry="20" fill="#f3e826" />
                </g>
                <path d="M390 645L230 1030H680L550 645Z" fill="url(#pool)" />
              </g>
              <DrawPath
                d="M90 450 Q250 370 275 500 T510 425"
                progress={ramp(f, 30, 80)}
                color="#b5a80b"
                width={4}
              />
            </Svg>
            <Pill
              text="Designed for your desk."
              x={115}
              y={1150}
              w={490}
              frame={f}
              delay={25}
              fill="#fff"
              color="#121b1b"
            />
          </>
        )}
        {shot === 3 && (
          <At x={25} y={475} w={670}>
            <KineticType
              text="Less noise. More glow."
              frame={f}
              size={112}
              mode="scale"
              weight={700}
              tracking={-8}
            />
          </At>
        )}
        {shot === 4 && (
          <>
            <Svg>
              <g transform={`translate(360 430) scale(${pop(f)})`}>
                <circle r="90" fill="#f3e826" />
                <path
                  d="M-30 -45V45H40"
                  stroke="#121b1b"
                  strokeWidth="17"
                  fill="none"
                  strokeLinecap="round"
                />
              </g>
            </Svg>
            <At x={50} y={580} w={620}>
              <KineticType
                text="LUMA"
                frame={f - 5}
                size={150}
                tracking={-10}
              />
            </At>
            <At x={60} y={770} w={600}>
              <KineticType
                text="Bring a brighter idea home."
                frame={f - 12}
                size={44}
              />
            </At>
            <Pill
              text="Meet your new desk light →"
              x={95}
              y={960}
              w={530}
              frame={f}
              delay={18}
              fill="#f3e826"
              color="#121b1b"
            />
            <At x={120} y={1170} w={480}>
              <div style={{ fontSize: 16, textAlign: "center", opacity: 0.5 }}>
                FICTIONAL BRAND · ORIGINAL DESIGN STUDY
              </div>
            </At>
          </>
        )}
      </CameraMove>
      <Texture strength={0.035} />
    </FrameStage>
  );
};
