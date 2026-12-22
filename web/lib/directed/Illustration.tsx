import React from "react";
import type { ProductSubject } from "../plan";
export const Illustration: React.FC<{
  subject: ProductSubject;
  accent: string;
  ink: string;
  paper: string;
  frame: number;
  progress: number;
  id: string;
  sceneIndex?: number;
}> = ({ subject, accent, ink, paper, frame, progress, id, sceneIndex = 0 }) => {
  const material = `url(#${id}-material)`,
    shine = `url(#${id}-shine)`;
  const draw = {
    fill: "none",
    stroke: ink,
    strokeWidth: 5,
    strokeLinecap: "round" as const,
  };
  let object: React.ReactNode;
  if (subject === "coffee")
    object = (
      <>
        <ellipse cx="305" cy="460" rx="185" ry="35" fill={ink} opacity=".12" />
        <ellipse
          cx="300"
          cy="432"
          rx="180"
          ry="40"
          fill={paper}
          stroke={ink}
          strokeWidth="3"
        />
        <path d="M185 205H405L382 370Q300 445 215 370Z" fill={material} />
        <path
          d="M405 230H435Q495 230 480 290Q470 335 393 335"
          stroke={accent}
          strokeWidth="26"
          fill="none"
        />
        <ellipse cx="295" cy="207" rx="110" ry="28" fill={paper} />
        <ellipse cx="295" cy="208" rx="92" ry="19" fill="#472d20" />
        <path
          d="M260 208Q300 170 330 208Q300 232 275 208"
          fill="none"
          stroke="#dfc4a0"
          strokeWidth="5"
        />
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M${250 + i * 48} 155 Q${220 + i * 48 + Math.sin(frame / 23 + i) * 12} 110 ${250 + i * 48} 65`}
            {...draw}
            stroke={accent}
            opacity={0.35}
            strokeWidth="4"
          />
        ))}
      </>
    );
  else if (subject === "lamp")
    object = (
      <>
        <ellipse
          cx="300"
          cy="495"
          rx="195"
          ry="52"
          fill={accent}
          opacity=".15"
        />
        <ellipse cx="300" cy="465" rx="105" ry="24" fill={material} />
        <path
          d="M300 463V270Q300 220 380 200"
          fill="none"
          stroke={ink}
          strokeWidth="18"
        />
        <path d="M280 210Q280 95 380 95Q475 95 475 210Z" fill={material} />
        <ellipse cx="377" cy="210" rx="97" ry="19" fill={accent} />
        <path d="M300 235L160 450H545L453 235Z" fill={shine} opacity=".5" />
      </>
    );
  else if (subject === "bottle")
    object = (
      <>
        <ellipse cx="300" cy="480" rx="135" ry="25" fill={ink} opacity=".12" />
        <rect x="235" y="85" width="130" height="85" rx="12" fill={ink} />
        <rect
          x="195"
          y="165"
          width="210"
          height="305"
          rx="38"
          fill={material}
        />
        <path
          d="M220 215V385"
          stroke={paper}
          strokeWidth="12"
          strokeLinecap="round"
          opacity=".45"
        />
        <rect x="226" y="265" width="148" height="110" rx="5" fill={paper} />
        <circle cx="300" cy="320" r="28" fill={accent} />
        <path d="M300 290V350M270 320H330" stroke={ink} strokeWidth="3" />
      </>
    );
  else if (subject === "device")
    object = (
      <>
        <path d="M95 420H505L470 465H130Z" fill={ink} />
        <rect
          x="120"
          y="130"
          width="360"
          height="285"
          rx="22"
          fill={material}
        />
        <rect x="137" y="147" width="326" height="245" rx="12" fill={paper} />
        <rect
          x="157"
          y="170"
          width="50"
          height="200"
          rx="8"
          fill={ink}
          opacity=".1"
        />
        {sceneIndex % 3 === 0 ? (
          <>
            <path d="M230 195H425M230 270H425M230 345H425" stroke={ink} opacity=".24" strokeWidth="3" />
            <path d="M246 220H345M246 240H320M246 295H350M246 315H330M246 370H365" stroke={ink} opacity=".35" strokeWidth="5" strokeLinecap="round" />
            <circle cx="400" cy="230" r="10" fill={accent} opacity=".55" />
            <circle cx="400" cy="305" r="10" fill={accent} opacity=".76" />
            <circle cx="400" cy="380" r="10" fill={accent} />
          </>
        ) : sceneIndex % 3 === 1 ? (
          <>
            <path d="M238 280H430" stroke={ink} opacity=".42" strokeWidth="6" strokeLinecap="round" />
            {[0, 1, 2].map((i) => (
              <g key={i}>
                <circle cx={250 + i * 82} cy="280" r="18" fill={i === 1 ? accent : paper} stroke={ink} strokeWidth="4" />
                <path d={`M${238 + i * 82} 222H${310 + i * 82}`} stroke={ink} opacity=".34" strokeWidth="4" strokeLinecap="round" />
                <path d={`M${238 + i * 82} 338H${298 + i * 82}`} stroke={accent} opacity=".62" strokeWidth="6" strokeLinecap="round" />
              </g>
            ))}
            <path d="M238 365H428" stroke={ink} opacity=".2" strokeWidth="3" />
          </>
        ) : (
          <>
            <circle cx="290" cy="270" r="64" fill={accent} opacity=".2" />
            <circle cx="290" cy="270" r="50" fill="none" stroke={ink} strokeWidth="4" opacity=".65" />
            <path d="M262 270L283 291L321 245" fill="none" stroke={accent} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M370 230H430M370 265H418M370 300H430M230 350H425" stroke={ink} opacity=".3" strokeWidth="5" strokeLinecap="round" />
            <circle cx="432" cy="170" r="8" fill={accent} />
          </>
        )}
      </>
    );
  else if (subject === "parcel")
    object = (
      <>
        <ellipse cx="300" cy="487" rx="180" ry="30" fill={ink} opacity=".12" />
        <path d="M125 240L300 140L480 240L300 345Z" fill={accent} />
        <path d="M125 240L300 345V490L125 380Z" fill={material} />
        <path d="M300 345L480 240V380L300 490Z" fill={ink} />
        <path
          d="M205 190L390 295V350L350 372V319L165 212Z"
          fill={paper}
          opacity=".8"
        />
        <path
          d="M335 400L361 416L420 350"
          stroke={paper}
          strokeWidth="9"
          fill="none"
        />
      </>
    );
  else if (subject === "dish")
    object = (
      <>
        <ellipse cx="300" cy="390" rx="225" ry="95" fill={ink} opacity=".12" />
        <ellipse
          cx="300"
          cy="350"
          rx="225"
          ry="95"
          fill={paper}
          stroke={ink}
          strokeWidth="3"
        />
        <ellipse
          cx="300"
          cy="345"
          rx="175"
          ry="65"
          fill={accent}
          opacity=".25"
        />
        {Array.from({ length: 9 }, (_, i) => (
          <g
            key={i}
            transform={`translate(${185 + (i % 3) * 105} ${300 + Math.floor(i / 3) * 39}) rotate(${i * 37})`}
          >
            <ellipse rx="48" ry="23" fill={i % 3 === 0 ? ink : accent} />
            <path
              d="M-28 -3Q0 -17 27 -3"
              stroke={paper}
              opacity=".5"
              fill="none"
              strokeWidth="3"
            />
          </g>
        ))}
        <path
          d="M240 230Q215 180 245 125M345 220Q375 180 345 130"
          {...draw}
          stroke={accent}
          opacity=".4"
        />
      </>
    );
  else if (subject === "leaf")
    object = (
      <>
        <ellipse cx="300" cy="490" rx="160" ry="28" fill={ink} opacity=".12" />
        <path
          d="M300 475C100 380 110 170 440 105C465 355 420 440 300 475Z"
          fill={material}
        />
        <path
          d="M270 490L405 180M315 390L245 290M345 320L420 275"
          stroke={paper}
          strokeWidth="5"
          fill="none"
        />
      </>
    );
  else
    object = (
      <>
        {[0, 1, 2, 3].map((i) => (
          <g
            key={i}
            transform={`translate(300 300) rotate(${i * 90 + frame * 0.08})`}
          >
            <path
              d="M0 0C-200 -85 -190 -235 -65 -210C75 -180 60 -80 0 0Z"
              fill={i % 2 ? ink : material}
              opacity={0.7 + i * 0.08}
            />
          </g>
        ))}
        <circle cx="300" cy="300" r="40" fill={paper} />
      </>
    );
  return (
    <svg
      viewBox="0 0 600 600"
      width="100%"
      height="100%"
      style={{
        overflow: "visible",
        transform: `translateY(${(1 - progress) * 50}px) rotate(${(1 - progress) * -7}deg) scale(${0.85 + progress * 0.15})`,
      }}
    >
      <defs>
        <linearGradient id={`${id}-material`} x1="0" y1="0" x2="1" y2=".8">
          <stop stopColor={paper} />
          <stop offset=".25" stopColor={accent} />
          <stop offset=".78" stopColor={accent} />
          <stop offset="1" stopColor={ink} />
        </linearGradient>
        <radialGradient id={`${id}-shine`}>
          <stop stopColor={accent} />
          <stop offset="1" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>
      {object}
    </svg>
  );
};
