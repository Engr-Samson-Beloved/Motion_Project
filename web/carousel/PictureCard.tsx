import { useId } from "react";
import type { BrandProfile } from "../lib/brand";
import type { CarouselArtPath, CarouselFigure, CarouselPlan, CarouselStyle } from "../lib/carousel";
import {
  imageSizes,
  carouselCardBackground,
  carouselDirectionLayout,
  inferIllustrationScene,
  type CarouselMedia,
} from "../lib/carousel-design";
import { Illustration } from "../lib/directed/Illustration";
import { wrapCardText } from "./Card";
import { CarouselSurface } from "./CarouselSurface";
import { SceneArtwork } from "./SceneArtwork";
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
  const requestedVariant = wide
    ? "split"
    : c.layout ||
      (["hero", "split", "poster", "caption", "hero"] as const)[index % 5];
  const variant = wide
    ? "split"
    : carouselDirectionLayout(plan, index, requestedVariant);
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
    ({
      editorial: "Georgia, serif",
      bold: "Arial Black, Impact, sans-serif",
      minimal: "Arial, Helvetica, sans-serif",
      studio: "Avenir Next, Arial, sans-serif",
      collage: "Arial Black, Impact, sans-serif",
      blueprint: "Courier New, monospace",
    } satisfies Record<CarouselPlan["style"], string>)[plan.style];
  let size = information
    ? 62
    : wide || variant === "split"
      ? 72
      : plan.style === "bold" || plan.style === "collage"
        ? 96
        : plan.style === "minimal"
          ? 78
          : plan.style === "studio"
            ? 82
            : 86;
  const body = wrapCardText(c.description, box.w, information ? 30 : 29);
  const reserve = c.description
    ? body.length * (information ? 42 : 40) + 38
    : 0;
  let lines = wrapCardText(c.headline, box.w, size, plan.style === "editorial");
  const maxHeadlineLines = variant === "split" ? 3 : 2;
  if (plan.creativeDirections?.length === 3) {
    while (size > 48 && lines.length > maxHeadlineLines) {
      size -= 2;
      lines = wrapCardText(c.headline, box.w, size, plan.style === "editorial");
    }
  }
  while (size > 48 && lines.length * size * 1.08 + reserve > box.h) {
    size -= 2;
    lines = wrapCardText(c.headline, box.w, size, plan.style === "editorial");
  }
  return {
    width,
    height,
    box,
    art,
    variant,
    size,
    lines,
    body,
    font,
    overflow:
      !c.headline.trim() ||
      lines.length * size * 1.08 + reserve > box.h ||
      (plan.creativeDirections?.length === 3 &&
        lines.length > maxHeadlineLines) ||
      plan.brandName.length > 55,
  };
}
function BreadStoryObject({
  sceneIndex,
  accent,
  paper,
  ink,
  outline,
}: {
  sceneIndex: number;
  accent: string;
  paper: string;
  ink: string;
  outline: boolean;
}) {
  const product = outline ? "none" : accent;
  const crumb = outline ? "none" : paper;
  if (sceneIndex === 1)
    return (
      <g stroke={ink} strokeWidth="8" strokeLinejoin="round">
        <path d="M-24 390Q-4 125 300 92Q598 104 628 388V565H-24Z" fill={product} />
        <path d="M-8 434Q20 256 300 232Q566 238 610 429V565H-8Z" fill={crumb} />
        <path d="M35 374Q104 307 172 365M197 330Q265 266 332 324M355 323Q427 278 502 343" fill="none" stroke={outline ? ink : accent} strokeWidth="18" strokeLinecap="round" />
        <path d="M92 454Q150 429 209 455M279 437Q334 413 395 438M441 462Q492 437 548 462" fill="none" stroke={ink} strokeWidth="5" opacity=".5" />
        {[0, 1, 2, 3, 4, 5, 6].map((crumbIndex) => (
          <circle key={crumbIndex} cx={88 + crumbIndex * 68} cy={500 + (crumbIndex % 2) * 24} r="5" fill={outline ? "none" : accent} stroke="none" />
        ))}
      </g>
    );
  if (sceneIndex === 2)
    return (
      <g stroke={ink} strokeWidth="8" strokeLinejoin="round">
        <ellipse cx="300" cy="482" rx="245" ry="34" fill={outline ? "none" : accent} fillOpacity={outline ? 1 : ".18"} />
        <path d="M62 382Q300 345 538 382L512 470Q300 523 88 470Z" fill={outline ? "none" : paper} />
        <path d="M126 365V306Q126 251 194 226Q260 251 255 306V376Q188 402 126 365Z" fill={crumb} />
        <path d="M261 365V294Q261 238 326 216Q392 238 390 300V374Q322 402 261 365Z" fill={outline ? "none" : accent} fillOpacity={outline ? 1 : ".82"} />
        <path d="M401 366V309Q401 263 459 241Q517 263 513 318V374Q451 397 401 366Z" fill={crumb} />
        <path d="M163 331Q184 289 218 279M299 329Q320 280 355 271M436 335Q455 302 482 287" fill="none" stroke={outline ? ink : accent} strokeWidth="9" strokeLinecap="round" />
      </g>
    );
  if (sceneIndex === 3)
    return (
      <g>
        <path d="M52 416Q300 370 548 416L524 508H76Z" fill={outline ? "none" : paper} stroke={ink} strokeWidth="8" />
        <g transform="translate(10 65) scale(.72) rotate(-8 300 300)">
          <path d="M65 350Q80 150 310 130Q530 145 545 350Q530 450 300 455Q65 450 65 350Z" fill={product} stroke={ink} strokeWidth="10" />
          <path d="M145 325Q240 170 310 180M255 365Q335 210 400 220M365 385Q435 265 475 275" fill="none" stroke={outline ? ink : paper} strokeWidth="20" strokeLinecap="round" />
        </g>
        <path d="M411 256L515 196Q527 190 535 201L543 214Q548 224 536 232L432 292Z" fill={outline ? "none" : accent} stroke={ink} strokeWidth="7" strokeLinejoin="round" />
        <path d="M112 314H344" stroke={ink} strokeWidth="6" strokeLinecap="round" opacity=".55" />
      </g>
    );
  if (sceneIndex >= 4)
    return (
      <g stroke={ink} strokeWidth="8" strokeLinejoin="round">
        <path d="M54 438Q300 355 546 438L520 514H80Z" fill={outline ? "none" : paper} />
        <path d="M91 405Q300 476 509 405L486 499Q300 548 114 499Z" fill={outline ? "none" : accent} fillOpacity={outline ? 1 : ".18"} />
        {[[-116, -14, -23], [0, 0, 8], [116, 14, 25]].map(([offsetX, offsetY, angle], sliceIndex) => (
          <g key={sliceIndex} transform={`translate(${offsetX} ${offsetY}) rotate(${angle} 300 320)`}>
            <path d="M221 318Q224 264 300 242Q376 264 379 318V390Q300 415 221 390Z" fill={product} />
            <path d="M239 318Q242 278 300 261Q358 278 361 318V376Q300 396 239 376Z" fill={crumb} stroke={outline ? ink : accent} strokeWidth="5" />
            <path d="M255 315Q278 282 300 278M300 334Q322 297 344 294" fill="none" stroke={outline ? ink : accent} strokeWidth="9" strokeLinecap="round" />
          </g>
        ))}
        <path d="M93 405Q300 473 507 405" fill="none" strokeWidth="12" />
        <path d="M82 470Q300 530 518 470" fill="none" stroke={outline ? ink : paper} strokeWidth="6" opacity=".65" />
      </g>
    );
  return (
    <g>
      <ellipse cx="300" cy="475" rx="245" ry="32" fill={outline ? "none" : accent} opacity={outline ? 1 : ".13"} />
      <path d="M65 350Q80 150 310 130Q530 145 545 350Q530 450 300 455Q65 450 65 350Z" fill={product} stroke={ink} strokeWidth="9" />
      <path d="M145 325Q240 170 310 180M255 365Q335 210 400 220M365 385Q435 265 475 275" fill="none" stroke={outline ? ink : paper} strokeWidth="20" strokeLinecap="round" />
    </g>
  );
}
function FlowerHead({
  cx,
  cy,
  radius,
  accent,
  ink,
  paper,
  outline = false,
}: {
  cx: number;
  cy: number;
  radius: number;
  accent: string;
  ink: string;
  paper: string;
  outline?: boolean;
}) {
  return (
    <g transform={`translate(${cx} ${cy})`} stroke={ink} strokeWidth="4">
      {Array.from({ length: 8 }, (_, index) => (
        <ellipse
          key={index}
          cx="0"
          cy={-radius * 0.58}
          rx={radius * 0.27}
          ry={radius * 0.52}
          transform={`rotate(${index * 45})`}
          fill={outline ? "none" : index % 2 ? paper : accent}
        />
      ))}
      <circle r={radius * 0.25} fill={outline ? "none" : paper} />
    </g>
  );
}
function BicycleWheel({
  cx,
  cy,
  radius,
  accent,
  paper,
  ink,
  outline,
}: {
  cx: number;
  cy: number;
  radius: number;
  accent: string;
  paper: string;
  ink: string;
  outline: boolean;
}) {
  return (
    <g fill="none" strokeLinecap="round">
      {Array.from({ length: 8 }, (_, index) => {
        const angle = (Math.PI * 2 * index) / 8;
        return (
          <line
            key={index}
            x1={cx + Math.cos(angle) * radius * 0.1}
            y1={cy + Math.sin(angle) * radius * 0.1}
            x2={cx + Math.cos(angle) * radius * 0.92}
            y2={cy + Math.sin(angle) * radius * 0.92}
            stroke={ink}
            strokeWidth="3"
            opacity=".52"
          />
        );
      })}
      <circle cx={cx} cy={cy} r={radius} fill={outline ? "none" : paper} stroke={ink} strokeWidth="8" />
      <circle cx={cx} cy={cy} r={radius * 0.86} stroke={accent} strokeWidth="4" />
      <circle cx={cx} cy={cy} r="11" fill={accent} stroke={ink} strokeWidth="4" />
    </g>
  );
}
function BicycleProduct({
  sceneIndex,
  accent,
  paper,
  ink,
  outline,
}: {
  sceneIndex: number;
  accent: string;
  paper: string;
  ink: string;
  outline: boolean;
}) {
  const stage = ((sceneIndex % 5) + 5) % 5;
  if (stage === 0)
    return (
      <g fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
        <path d="M82 468V188Q82 95 174 95H426Q518 95 518 188V468" stroke={accent} strokeWidth="12" />
        <path d="M68 468H532" strokeWidth="9" opacity=".45" />
        <BicycleWheel cx={145} cy={390} radius={69} accent={accent} paper={paper} ink={ink} outline={outline} />
        <BicycleWheel cx={455} cy={390} radius={69} accent={accent} paper={paper} ink={ink} outline={outline} />
        <path d="M145 390L250 270L315 390H145ZM250 270H370L315 390M370 270L455 390" strokeWidth="12" />
        <path d="M250 270L238 218M213 218H276M370 270L390 222M365 222H422" stroke={accent} strokeWidth="10" />
        <circle cx="315" cy="390" r="32" fill={outline ? "none" : accent} strokeWidth="7" />
        <path d="M315 390L356 417M315 390L282 360" strokeWidth="9" />
        <path d="M127 305Q146 284 165 305" stroke={accent} strokeWidth="8" />
      </g>
    );
  if (stage === 1)
    return (
      <g fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
        <path d="M96 224H504M96 456H504" stroke={accent} strokeWidth="10" opacity=".65" />
        <circle cx="190" cy="348" r="104" stroke={ink} strokeWidth="9" />
        <circle cx="190" cy="348" r="74" stroke={accent} strokeWidth="7" />
        <circle cx="190" cy="348" r="38" fill={outline ? "none" : accent} strokeWidth="7" />
        <circle cx="424" cy="348" r="46" fill={outline ? "none" : paper} stroke={ink} strokeWidth="8" />
        <path d="M190 244Q314 222 424 302M190 452Q314 474 424 394" stroke={accent} strokeWidth="7" />
        <path d="M190 348L270 268M190 348L293 348M190 348L264 426M424 348L424 302M424 348L424 394" stroke={ink} strokeWidth="5" />
        <path d="M293 348H354" stroke={accent} strokeWidth="11" />
        <path d="M96 224L124 201M96 456L124 479" strokeWidth="8" />
      </g>
    );
  if (stage === 2)
    return (
      <g fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
        <path d="M70 206Q185 264 296 205T530 206M70 342Q185 400 296 341T530 342" stroke={accent} strokeWidth="15" />
        <path d="M300 204V342M265 342H335" strokeWidth="13" />
        <circle cx="300" cy="342" r="39" fill={outline ? "none" : paper} stroke={ink} strokeWidth="8" />
        <circle cx="300" cy="342" r="12" fill={accent} strokeWidth="5" />
        <path d="M389 102L461 174L435 200L363 128ZM389 102L407 82L481 156L461 174" fill={outline ? "none" : paper} stroke={ink} strokeWidth="9" />
        <path d="M96 480Q116 420 171 397L217 430Q191 482 145 502Z" fill={outline ? "none" : accent} stroke={ink} strokeWidth="8" />
        <path d="M142 447L179 468M160 425L196 446" stroke={paper} strokeWidth="6" />
        <circle cx="300" cy="342" r="83" stroke={accent} strokeWidth="5" strokeDasharray="5 13" />
      </g>
    );
  if (stage === 3)
    return (
      <g fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
        <path d="M70 492H530M96 464H504" stroke={accent} strokeWidth="8" opacity=".62" />
        <path d="M92 196H198M72 244H156M416 190H522" stroke={accent} strokeWidth="7" opacity=".7" />
        <BicycleWheel cx={145} cy={401} radius={66} accent={accent} paper={paper} ink={ink} outline={outline} />
        <BicycleWheel cx={455} cy={401} radius={66} accent={accent} paper={paper} ink={ink} outline={outline} />
        <path d="M145 401L250 286L315 401H145ZM250 286H372L315 401M372 286L455 401" strokeWidth="11" />
        <circle cx="315" cy="401" r="27" fill={outline ? "none" : accent} strokeWidth="7" />
        <path d="M315 401L352 429M315 401L283 373M250 286L237 242M212 242H267M372 286L389 238M365 238H422" strokeWidth="8" />
        <circle cx="288" cy="146" r="31" fill={outline ? "none" : paper} stroke={ink} strokeWidth="8" />
        <path d="M281 180Q251 214 250 266L306 292L342 238L390 250M250 266L216 324M306 292L329 346M282 202L345 226" stroke={accent} strokeWidth="16" />
        <path d="M424 95Q486 116 512 160M390 110Q442 130 461 167" stroke={accent} strokeWidth="7" opacity=".65" />
      </g>
    );
  return (
    <g fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
      <path d="M88 470H512M122 452V526M478 452V526" strokeWidth="10" />
      <path d="M138 414V300Q138 238 200 238H220M138 300Q138 260 178 260H220M462 414V300Q462 238 400 238H380M462 300Q462 260 422 260H380" stroke={accent} strokeWidth="10" />
      <BicycleWheel cx={145} cy={389} radius={69} accent={accent} paper={paper} ink={ink} outline={outline} />
      <BicycleWheel cx={455} cy={389} radius={69} accent={accent} paper={paper} ink={ink} outline={outline} />
      <path d="M145 389L250 270L315 389H145ZM250 270H370L315 389M370 270L455 389" strokeWidth="12" />
      <circle cx="315" cy="389" r="31" fill={outline ? "none" : accent} strokeWidth="7" />
      <path d="M250 270L238 218M211 218H275M370 270L390 222M365 222H421" strokeWidth="9" />
      <path d="M102 176H498" stroke={accent} strokeWidth="6" strokeDasharray="3 15" opacity=".7" />
    </g>
  );
}
function FlowerProduct({
  sceneIndex,
  accent,
  paper,
  ink,
  outline,
}: {
  sceneIndex: number;
  accent: string;
  paper: string;
  ink: string;
  outline: boolean;
}) {
  if (sceneIndex === 0)
    return (
      <g fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M300 460V292M300 378Q230 368 196 302M300 348Q370 333 402 264" />
        <path d="M300 316Q260 246 300 170Q344 247 300 316Z" fill={outline ? "none" : accent} />
        <path d="M165 462H435" stroke={accent} strokeWidth="12" />
      </g>
    );
  if (sceneIndex === 1)
    return (
      <g fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M300 455V210M300 365Q232 350 203 286M300 327Q368 314 402 246" />
        <path d="M300 365Q244 318 205 300Q220 360 300 390ZM300 327Q358 274 398 259Q385 321 300 352Z" fill={outline ? "none" : accent} fillOpacity=".45" />
        <FlowerHead cx={300} cy={180} radius={76} accent={accent} ink={ink} paper={paper} outline={outline} />
        <path d="M222 456H378" stroke={accent} strokeWidth="12" />
      </g>
    );
  if (sceneIndex === 2)
    return (
      <g fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M185 470V304M185 398Q132 374 113 322M185 365Q242 344 266 292M392 470V276M392 370Q342 348 324 302" stroke={accent} strokeWidth="10" />
        <path d="M185 398Q139 358 117 330Q130 383 185 418ZM185 365Q232 320 260 302Q247 354 185 386ZM392 370Q350 330 328 314Q340 362 392 390Z" fill={outline ? "none" : paper} />
        <FlowerHead cx={185} cy={258} radius={62} accent={accent} ink={ink} paper={paper} outline={outline} />
        <path d="M392 286Q356 244 392 196Q428 245 392 286Z" fill={outline ? "none" : accent} />
        <path d="M108 480H492" stroke={accent} strokeWidth="10" />
      </g>
    );
  if (sceneIndex === 3)
    return (
      <g fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M152 470V344M240 470V292M360 470V292M448 470V344M300 470V240" stroke={accent} strokeWidth="10" />
        <path d="M152 385Q118 356 112 328Q151 342 170 373ZM240 370Q195 334 190 300Q235 319 258 352ZM360 370Q403 333 410 300Q367 317 342 352ZM448 385Q484 354 490 328Q453 342 430 374Z" fill={outline ? "none" : paper} />
        <FlowerHead cx={152} cy={324} radius={44} accent={accent} ink={ink} paper={paper} outline={outline} />
        <FlowerHead cx={240} cy={270} radius={52} accent={ink} ink={ink} paper={paper} outline={outline} />
        <FlowerHead cx={360} cy={270} radius={52} accent={accent} ink={ink} paper={paper} outline={outline} />
        <FlowerHead cx={448} cy={324} radius={44} accent={ink} ink={ink} paper={paper} outline={outline} />
        <FlowerHead cx={300} cy={218} radius={72} accent={accent} ink={ink} paper={paper} outline={outline} />
        <path d="M140 412Q300 506 460 412L420 474H180Z" fill={outline ? "none" : paper} />
        <path d="M270 448H330" stroke={accent} strokeWidth="12" />
      </g>
    );
  if (sceneIndex >= 4)
    return (
      <g fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M292 470V270M292 382Q234 354 216 300M292 346Q354 316 378 258" stroke={accent} strokeWidth="11" />
        <path d="M292 382Q239 323 216 310Q232 374 292 405ZM292 346Q350 289 376 269Q358 337 292 370Z" fill={outline ? "none" : paper} />
        <FlowerHead cx={292} cy={218} radius={76} accent={accent} ink={ink} paper={paper} outline={outline} />
        <path d="M391 408Q462 408 498 454Q507 466 492 473H393Q377 462 391 408Z" fill={outline ? "none" : paper} />
        <path d="M407 427Q444 423 472 452M414 449H480" stroke={accent} strokeWidth="7" />
        <path d="M106 486H500" stroke={accent} strokeWidth="10" />
      </g>
    );
  return (
    <g fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M105 455H495M148 455V366M230 455V300M370 455V304M452 455V368" stroke={accent} strokeWidth="10" />
      <path d="M165 385Q190 332 215 385V456M255 330Q300 292 345 330V456M390 386Q414 332 438 386V456" fill={outline ? "none" : paper} />
      <FlowerHead cx={181} cy={344} radius={43} accent={accent} ink={ink} paper={paper} outline={outline} />
      <FlowerHead cx={300} cy={278} radius={62} accent={ink} ink={ink} paper={paper} outline={outline} />
      <FlowerHead cx={419} cy={345} radius={43} accent={accent} ink={ink} paper={paper} outline={outline} />
      <path d="M130 474Q300 502 470 474" stroke={accent} strokeWidth="9" />
    </g>
  );
}
function ApparelProduct({
  sceneIndex,
  accent,
  paper,
  ink,
  outline,
}: {
  sceneIndex: number;
  accent: string;
  paper: string;
  ink: string;
  outline: boolean;
}) {
  const garmentFill = outline ? "none" : paper;
  if (sceneIndex === 0)
    return (
      <g stroke={ink} strokeWidth="7" strokeLinejoin="round">
        <path d="M147 182Q300 122 453 182L423 438Q300 484 177 438Z" fill={garmentFill} />
        <path d="M159 238Q300 283 441 238M168 310Q300 354 432 310M176 380Q300 421 424 380" fill="none" stroke={accent} strokeWidth="11" />
        <path d="M203 448Q300 476 397 448" fill="none" strokeLinecap="round" />
      </g>
    );
  if (sceneIndex === 1)
    return (
      <g stroke={ink} strokeWidth="8" strokeLinejoin="round">
        <path d="M218 152L164 192L108 284L184 322L218 268V458H382V268L416 322L492 284L436 192L382 152Q300 204 218 152Z" fill={garmentFill} />
        <path d="M218 152Q231 238 300 244Q369 238 382 152M300 244V458M196 326H250M350 326H404" fill="none" stroke={accent} strokeWidth="7" />
        <circle cx="300" cy="298" r="6" fill={accent} />
        <circle cx="300" cy="340" r="6" fill={accent} />
      </g>
    );
  return (
    <g stroke={ink} strokeWidth="8" strokeLinejoin="round">
      <path d="M182 134L300 90L418 134M300 90V178" fill="none" strokeLinecap="round" />
      <path d="M242 178L190 454H410L358 178Q300 211 242 178Z" fill={garmentFill} />
      <path d="M242 268Q300 293 358 268M218 396H382" fill="none" stroke={accent} strokeWidth="9" />
      <path d="M282 178V238M318 178V238" fill="none" stroke={accent} strokeWidth="6" />
    </g>
  );
}
function LampProduct({
  sceneIndex,
  accent,
  paper,
  ink,
  outline,
}: {
  sceneIndex: number;
  accent: string;
  paper: string;
  ink: string;
  outline: boolean;
}) {
  return (
    <g stroke={ink} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
      {sceneIndex === 0 ? (
        <>
          <ellipse cx="300" cy="487" rx="150" ry="24" fill={accent} opacity=".14" />
          <path d="M300 438V274Q300 222 366 199" fill="none" strokeWidth="18" />
          <path d="M266 210Q266 92 367 92Q468 92 468 210Z" fill={outline ? "none" : paper} />
          <ellipse cx="367" cy="210" rx="101" ry="20" fill={outline ? "none" : accent} />
          <ellipse cx="300" cy="454" rx="103" ry="25" fill={outline ? "none" : paper} />
        </>
      ) : sceneIndex === 1 ? (
        <>
          <path d="M300 224L150 450H450Z" fill={accent} fillOpacity={outline ? 0 : ".18"} stroke="none" />
          <path d="M300 425V264Q300 224 350 206" fill="none" strokeWidth="17" />
          <path d="M258 209Q258 100 354 100Q450 100 450 209Z" fill={outline ? "none" : accent} />
          <ellipse cx="354" cy="209" rx="96" ry="20" fill={outline ? "none" : paper} />
          <path d="M170 454H430" stroke={accent} strokeWidth="11" />
        </>
      ) : (
        <>
          <path d="M302 252L125 469H485Z" fill={accent} fillOpacity={outline ? 0 : ".12"} stroke="none" />
          <path d="M300 432V258Q300 214 367 190" fill="none" strokeWidth="17" />
          <path d="M264 204Q264 92 367 92Q470 92 470 204Z" fill={outline ? "none" : paper} />
          <path d="M264 204Q367 232 470 204" fill="none" stroke={accent} strokeWidth="11" />
          <path d="M150 464H450M184 486H416" stroke={ink} strokeWidth="8" />
        </>
      )}
    </g>
  );
}
function DishProduct({
  sceneIndex,
  accent,
  paper,
  ink,
  outline,
}: {
  sceneIndex: number;
  accent: string;
  paper: string;
  ink: string;
  outline: boolean;
}) {
  const stage = ((sceneIndex % 5) + 5) % 5;
  if (stage === 0)
    return (
      <g stroke={ink} strokeWidth="7" strokeLinejoin="round">
        <ellipse cx="300" cy="458" rx="214" ry="30" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".16"} />
        <path d="M122 374C152 274 236 238 294 278C254 367 195 414 122 374Z" fill={outline ? "none" : paper} />
        <path d="M142 365Q211 326 274 278M306 420C286 340 325 262 392 238C426 322 393 396 306 420Z" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".34"} />
        <path d="M314 404Q351 325 392 250" fill="none" strokeWidth="5" />
        <circle cx="425" cy="407" r="39" fill={outline ? "none" : paper} />
        <path d="M425 369V386M407 378L414 393M443 378L436 393" stroke={accent} strokeWidth="6" />
        <path d="M210 435L224 386L246 386L258 435ZM270 438L284 396L302 396L314 438Z" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".3"} />
      </g>
    );
  if (stage === 1)
    return (
      <g stroke={ink} strokeWidth="8" strokeLinejoin="round">
        <path d="M102 336Q300 242 498 336L458 425Q300 496 142 425Z" fill={outline ? "none" : paper} />
        <ellipse cx="300" cy="336" rx="198" ry="76" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".18"} />
        <path d="M160 326C202 282 244 284 278 326C312 368 346 368 382 324C404 298 425 298 442 316" fill="none" stroke={accent} strokeWidth="12" />
        <circle cx="218" cy="314" r="17" fill={outline ? "none" : paper} />
        <circle cx="332" cy="348" r="15" fill={outline ? "none" : ink} />
        <path d="M166 402Q300 454 434 402" fill="none" stroke={ink} strokeWidth="7" />
      </g>
    );
  if (stage === 2)
    return (
      <g stroke={ink} strokeWidth="8" strokeLinejoin="round">
        <ellipse cx="300" cy="340" rx="218" ry="174" fill={outline ? "none" : paper} />
        <ellipse cx="300" cy="338" rx="180" ry="138" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".16"} />
        <path d="M300 202V476M120 338H480" fill="none" strokeWidth="6" opacity=".62" />
        <path d="M300 338L300 202A180 138 0 0 1 480 338Z" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".34"} stroke="none" />
        <path d="M120 338A180 138 0 0 1 300 200V338Z" fill={outline ? "none" : paper} fillOpacity={outline ? 0 : ".62"} stroke="none" />
        <circle cx="205" cy="289" r="16" fill={outline ? "none" : accent} />
        <circle cx="250" cy="394" r="14" fill={outline ? "none" : ink} />
        <path d="M356 264C383 238 411 248 423 278M350 390C382 410 413 401 426 378" fill="none" stroke={accent} strokeWidth="10" />
      </g>
    );
  if (stage === 3)
    return (
      <g stroke={ink} strokeWidth="8" strokeLinejoin="round">
        <ellipse cx="300" cy="468" rx="188" ry="30" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".16"} />
        <path d="M122 328Q300 405 478 328L446 430Q300 498 154 430Z" fill={outline ? "none" : paper} />
        <ellipse cx="300" cy="328" rx="178" ry="60" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".2"} />
        <path d="M164 328Q208 282 256 326T348 326T436 318" fill="none" stroke={accent} strokeWidth="12" />
        <path d="M198 380Q300 420 402 380" fill="none" stroke={ink} strokeWidth="6" opacity=".5" />
        <path d="M274 294C251 265 278 238 300 218C322 238 348 265 326 294Z" fill={outline ? "none" : paper} />
        <path d="M300 289V252M300 276Q281 265 276 248M300 268Q321 255 326 240" fill="none" stroke={accent} strokeWidth="6" />
      </g>
    );
  return (
    <g stroke={ink} strokeWidth="7" strokeLinejoin="round">
      <path d="M96 470H504" fill="none" strokeWidth="8" />
      <ellipse cx="304" cy="364" rx="172" ry="134" fill={outline ? "none" : paper} />
      <ellipse cx="304" cy="358" rx="132" ry="92" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".18"} />
      <path d="M166 356Q304 414 442 356M190 416Q304 458 418 416" fill="none" stroke={ink} strokeWidth="6" opacity=".55" />
      <path d="M128 194V432M108 194V260M128 194V260M148 194V260M108 260H148M128 260V432" fill="none" stroke={accent} strokeWidth="8" />
      <path d="M472 192L485 220L514 234L485 248L472 276L459 248L430 234L459 220Z" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".28"} />
      <circle cx="244" cy="332" r="13" fill={outline ? "none" : paper} />
      <circle cx="346" cy="390" r="12" fill={outline ? "none" : ink} />
    </g>
  );
}
function SymbolicObject({
  subject,
  scene,
  motif,
  sceneIndex,
  accent,
  paper,
  ink,
  outline = false,
}: {
  subject: CarouselPlan["subject"];
  scene: string;
  motif: string;
  sceneIndex: number;
  accent: string;
  paper: string;
  ink: string;
  outline?: boolean;
}) {
  const sceneIdea = scene.toLowerCase();
  const sceneHasSymbol =
    /leaf|grow|unfurl|bloom|root|seed|path|journey|line|thread|route|progress|rhythm|sun|light|day|dawn|glow|warmth|wave|ripple|water|breath|steam|flow|orbit|circle|ring/.test(
      sceneIdea,
    );
  const idea =
    subject === "device"
      ? "progress"
      : sceneHasSymbol
        ? sceneIdea
        : motif.toLowerCase();
  const fill = outline ? "none" : accent;
  if (subject === "bicycle")
    return (
      <g fill="none" stroke={ink} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        {sceneIndex === 0 ? (
          <>
            <path d="M80 454H220M380 454H520" stroke={accent} strokeWidth="8" />
            <circle cx="300" cy="300" r="132" stroke={accent} strokeWidth="15" />
            <circle cx="300" cy="300" r="94" stroke={ink} strokeWidth="6" />
            <path d="M300 168V432M168 300H432M207 207L393 393M207 393L393 207" strokeWidth="5" opacity=".7" />
            <circle cx="300" cy="300" r="19" fill={fill} stroke={ink} strokeWidth="6" />
            <path d="M92 344Q154 290 208 298M392 300Q454 310 508 362" stroke={accent} strokeWidth="7" strokeDasharray="4 14" />
          </>
        ) : sceneIndex === 1 ? (
          <>
            <circle cx="208" cy="302" r="102" stroke={accent} strokeWidth="17" />
            <circle cx="208" cy="302" r="60" stroke={ink} strokeWidth="7" />
            <circle cx="424" cy="302" r="43" stroke={ink} strokeWidth="12" />
            <path d="M208 200Q326 194 424 259M208 404Q326 412 424 345" stroke={accent} strokeWidth="8" />
            <path d="M95 454H505" strokeWidth="6" opacity=".38" />
            <circle cx="208" cy="302" r="16" fill={fill} strokeWidth="5" />
            <circle cx="424" cy="302" r="13" fill={fill} strokeWidth="5" />
          </>
        ) : sceneIndex === 2 ? (
          <>
            <path d="M92 362Q176 250 260 362T428 362T512 362" stroke={accent} strokeWidth="24" />
            <path d="M92 362Q176 250 260 362T428 362T512 362" stroke={ink} strokeWidth="5" strokeDasharray="7 17" />
            <path d="M220 134L300 214L380 134M220 134L188 166M380 134L412 166" stroke={ink} strokeWidth="9" />
            <circle cx="300" cy="214" r="50" fill={fill} stroke={accent} strokeWidth="9" />
            <path d="M300 214V290" stroke={ink} strokeWidth="10" />
            <circle cx="300" cy="290" r="17" fill={accent} stroke="none" />
          </>
        ) : sceneIndex === 3 ? (
          <>
            <circle cx="300" cy="306" r="174" stroke={accent} strokeWidth="14" />
            <circle cx="300" cy="306" r="26" fill={fill} stroke={ink} strokeWidth="7" />
            <path d="M300 132V480M126 306H474M177 183L423 429M177 429L423 183" strokeWidth="6" opacity=".64" />
            <path d="M78 430Q166 344 252 416T422 414T526 396" stroke={accent} strokeWidth="9" />
            <path d="M80 462H520" strokeWidth="6" opacity=".4" />
          </>
        ) : (
          <>
            <circle cx="300" cy="294" r="176" stroke={accent} strokeWidth="15" />
            <circle cx="300" cy="294" r="134" stroke={ink} strokeWidth="5" />
            <path d="M300 118V470M124 294H476M176 170L424 418M176 418L424 170" strokeWidth="5" opacity=".5" />
            <path d="M144 456Q300 402 456 456M188 492Q300 458 412 492" stroke={accent} strokeWidth="9" />
            <circle cx="300" cy="294" r="18" fill={fill} strokeWidth="5" />
          </>
        )}
      </g>
    );
  if (subject === "lamp")
    return (
      <g fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
        {sceneIndex === 0 ? (
          <>
            <path d="M300 144L170 438H430Z" fill={fill} fillOpacity={outline ? 0 : ".12"} stroke={accent} />
            <circle cx="300" cy="145" r="18" fill={accent} stroke="none" />
            <path d="M215 470H385" strokeWidth="11" />
          </>
        ) : sceneIndex === 1 ? (
          <>
            <circle cx="300" cy="300" r="74" fill={fill} fillOpacity={outline ? 0 : ".22"} stroke={accent} strokeWidth="10" />
            <circle cx="300" cy="300" r="148" stroke={accent} strokeWidth="7" strokeDasharray="18 16" />
            <circle cx="300" cy="300" r="222" stroke={ink} strokeWidth="4" strokeDasharray="3 22" />
          </>
        ) : (
          <>
            <path d="M178 272Q178 138 300 138Q422 138 422 272Z" fill={fill} fillOpacity={outline ? 0 : ".14"} stroke={accent} strokeWidth="10" />
            <path d="M220 272V322H380V272M258 322V396H342V322M228 432H372M252 462H348" stroke={ink} strokeWidth="11" />
            <path d="M182 300L132 360M418 300L468 360M300 92V46" stroke={accent} strokeWidth="9" />
          </>
        )}
      </g>
    );
  if (subject === "dish") {
    const stage = ((sceneIndex % 5) + 5) % 5;
    return (
      <g fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
        {stage === 0 ? (
          <>
            <path d="M88 392Q164 342 232 390T378 376T512 388" stroke={accent} strokeWidth="12" />
            <path d="M116 300Q148 176 264 176Q274 296 174 350Z" fill={fill} fillOpacity={outline ? 0 : ".24"} stroke={accent} />
            <path d="M278 362Q292 220 428 176Q452 306 326 382Z" fill={outline ? "none" : paper} stroke={accent} />
            <circle cx="164" cy="406" r="23" fill={fill} stroke={accent} />
            <circle cx="408" cy="416" r="35" fill={fill} stroke={ink} />
            <path d="M140 446H462" strokeWidth="7" opacity=".55" />
          </>
        ) : stage === 1 ? (
          <>
            <path d="M300 150V414M190 210H410M222 430H378" strokeWidth="10" />
            <path d="M160 218L104 348Q160 388 216 348ZM440 218L384 348Q440 388 496 348Z" fill={fill} fillOpacity={outline ? 0 : ".2"} stroke={accent} />
            <path d="M160 218H440" stroke={accent} strokeWidth="12" />
            <circle cx="300" cy="150" r="22" fill={fill} stroke={accent} />
            <path d="M234 464H366" stroke={accent} strokeWidth="12" />
          </>
        ) : stage === 2 ? (
          <>
            <ellipse cx="300" cy="302" rx="206" ry="166" fill={outline ? "none" : paper} stroke={accent} strokeWidth="13" />
            <path d="M300 146V302L434 204M300 302L478 356M300 302L168 438" stroke={ink} strokeWidth="7" />
            <path d="M300 146A156 156 0 0 1 434 204L300 302Z" fill={fill} fillOpacity={outline ? 0 : ".28"} stroke="none" />
            <path d="M300 302L478 356A186 186 0 0 1 168 438Z" fill={accent} fillOpacity={outline ? 0 : ".17"} stroke="none" />
            <circle cx="226" cy="274" r="15" fill={accent} />
            <circle cx="356" cy="360" r="17" fill={ink} />
            <path d="M102 496H498" strokeWidth="7" opacity=".5" />
          </>
        ) : stage === 3 ? (
          <>
            <path d="M92 430H508M128 430V360H224V430M252 430V294H348V430M376 430V214H472V430" fill={fill} fillOpacity={outline ? 0 : ".18"} stroke={accent} strokeWidth="9" />
            <path d="M160 328L300 256L424 166" stroke={accent} strokeWidth="13" />
            <circle cx="160" cy="328" r="18" fill={fill} stroke={ink} />
            <circle cx="300" cy="256" r="18" fill={fill} stroke={ink} />
            <circle cx="424" cy="166" r="18" fill={fill} stroke={ink} />
          </>
        ) : (
          <>
            <path d="M90 420Q176 344 258 410T414 400T516 414" stroke={accent} strokeWidth="14" />
            <path d="M132 300C174 188 256 176 300 286C344 176 426 188 468 300C418 422 182 422 132 300Z" fill={fill} fillOpacity={outline ? 0 : ".18"} stroke={ink} strokeWidth="9" />
            <path d="M300 286V402M216 238Q246 268 252 326M384 238Q354 268 348 326" stroke={accent} strokeWidth="8" />
            <circle cx="300" cy="330" r="24" fill={outline ? "none" : accent} stroke={ink} />
            <path d="M176 462H424" strokeWidth="8" />
          </>
        )}
      </g>
    );
  }
  if (subject === "flower" && /paper|shape|curve|arc|oval|silhouette/.test(sceneIdea))
    return (
        <g fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
          {sceneIndex === 0 ? (
            <>
              <ellipse cx="250" cy="312" rx="66" ry="122" transform="rotate(-28 250 312)" fill={fill} fillOpacity={outline ? 0 : ".72"} stroke={accent} />
              <circle cx="390" cy="390" r="24" fill={accent} stroke="none" />
            </>
          ) : sceneIndex === 1 ? (
            <>
              <path d="M125 385Q220 155 300 330Q380 505 475 275" stroke={accent} strokeWidth="42" />
              <path d="M160 430Q265 235 340 375Q405 495 455 355" stroke={ink} strokeWidth="8" />
              <circle cx="300" cy="330" r="18" fill={paper} stroke="none" />
            </>
          ) : sceneIndex === 2 ? (
            <>
              <path d="M300 390Q180 330 190 190Q315 225 300 390Z" fill={fill} fillOpacity={outline ? 0 : ".45"} stroke={accent} />
              <path d="M300 390Q420 330 410 190Q285 225 300 390Z" fill={fill} fillOpacity={outline ? 0 : ".72"} stroke={ink} />
              <circle cx="300" cy="390" r="31" fill={accent} stroke="none" />
            </>
          ) : sceneIndex === 3 ? (
            <>
              <path d="M115 355Q205 150 300 355Q395 150 485 355Q405 510 300 420Q195 510 115 355Z" fill={fill} fillOpacity={outline ? 0 : ".55"} stroke={accent} />
              <path d="M185 370Q245 245 300 370Q355 245 415 370" stroke={ink} strokeWidth="12" />
            </>
          ) : (
            <>
              <path d="M155 360A145 145 0 0 1 445 360" stroke={accent} strokeWidth="34" />
              <path d="M207 360A93 93 0 0 1 393 360" stroke={ink} strokeWidth="12" />
              <circle cx="300" cy="360" r="24" fill={accent} stroke="none" />
            </>
          )}
        </g>
      );
  if (subject === "flower")
    return (
      <g fill="none" stroke={ink} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        {sceneIndex === 0 ? (
          <>
            <path d="M100 440Q300 406 500 440M140 470Q300 444 460 470" stroke={accent} strokeWidth="12" />
            <ellipse cx="300" cy="362" rx="38" ry="64" transform="rotate(-16 300 362)" fill={fill} stroke={accent} />
          </>
        ) : sceneIndex === 1 ? (
          <>
            <path d="M300 475V228M300 378Q228 374 195 306M300 340Q376 331 409 254" stroke={accent} strokeWidth="12" />
            <path d="M300 380Q238 328 203 315Q220 373 300 405ZM300 339Q368 282 404 270Q391 333 300 365Z" fill={fill} />
            <FlowerHead cx={300} cy={190} radius={70} accent={accent} ink={ink} paper={paper} outline={outline} />
          </>
        ) : (
          <>
            <path d="M90 448Q300 480 510 448" stroke={accent} strokeWidth="13" />
            <FlowerHead cx={205} cy={298} radius={72} accent={accent} ink={ink} paper={paper} outline={outline} />
            <FlowerHead cx={395} cy={298} radius={72} accent={ink} ink={ink} paper={paper} outline={outline} />
            <FlowerHead cx={300} cy={402} radius={58} accent={accent} ink={ink} paper={paper} outline={outline} />
          </>
        )}
      </g>
    );
  if (subject === "apparel")
    return (
      <g fill="none" stroke={ink} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        {sceneIndex === 0 ? (
          <>
            <path d="M98 420C163 420 150 230 225 230S274 420 335 365C397 310 350 180 445 180S482 330 520 280" stroke={accent} strokeWidth="18" />
            <path d="M108 452H492" stroke={ink} strokeWidth="7" />
            <circle cx="225" cy="230" r="15" fill={fill} />
          </>
        ) : sceneIndex === 1 ? (
          <>
            <path d="M118 392L178 452L482 148" stroke={accent} strokeWidth="17" />
            <path d="M128 448H480" stroke={ink} strokeWidth="7" />
            <circle cx="178" cy="392" r="14" fill={fill} />
            <circle cx="368" cy="262" r="14" fill={fill} />
          </>
        ) : (
          <>
            <path d="M128 192H472M128 260H472M128 328H472M128 396H472" stroke={accent} strokeWidth="11" />
            <path d="M128 192V396M196 192V396M264 192V396M332 192V396M400 192V396M472 192V396" stroke={ink} strokeWidth="4" opacity=".55" />
            <path d="M102 448H498" stroke={ink} strokeWidth="7" />
          </>
        )}
      </g>
    );
  if (/leaf|grow|unfurl|bloom|root|seed/.test(idea))
    return (
      <g fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M300 500V176" stroke={accent} strokeWidth="12" />
        <path d="M300 388C213 365 150 290 148 188C240 193 300 259 300 388Z" fill={fill} fillOpacity={outline ? 0 : ".28"} />
        <path d="M302 318C385 290 443 215 444 120C362 126 304 193 302 318Z" fill={outline ? "none" : paper} />
        <path d="M300 438C235 413 205 373 188 330M302 292C361 263 390 221 414 175" stroke={outline ? ink : accent} strokeWidth="5" />
        {sceneIndex > 0 && <path d="M300 232C251 212 228 170 231 122C278 130 300 166 300 232Z" fill={fill} fillOpacity={outline ? 0 : ".42"} />}
      </g>
    );
  if (subject === "pottery")
    return (
      <g fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
        {sceneIndex === 0 ? (
          <>
            <path d="M120 410Q300 455 480 410M148 445Q300 480 452 445" stroke={accent} strokeWidth="13" />
            <path d="M186 298C195 390 235 432 300 432S405 390 414 298" stroke={ink} strokeWidth="7" />
            <path d="M205 325Q300 350 395 325M220 358Q300 382 380 358" stroke={accent} strokeWidth="8" />
          </>
        ) : sceneIndex === 1 ? (
          <>
            <path d="M300 115C430 118 501 219 475 326C450 430 339 490 234 452C139 417 107 300 157 210" stroke={accent} strokeWidth="16" />
            <path d="M175 235C207 166 283 139 342 162C405 187 431 258 408 319C385 380 319 410 260 388C210 369 185 321 198 276" stroke={ink} strokeWidth="8" />
            <circle cx="300" cy="300" r="20" fill={accent} stroke="none" />
          </>
        ) : (
          <>
            <path d="M116 446H484M157 408Q203 335 252 408M348 408Q397 327 447 408" stroke={accent} strokeWidth="12" />
            <path d="M207 385V240Q207 145 300 145Q393 145 393 240V385" stroke={ink} strokeWidth="11" />
            <path d="M247 382V251Q247 190 300 190Q353 190 353 251V382" stroke={accent} strokeWidth="8" />
            <circle cx="300" cy="108" r="14" fill={accent} stroke="none" />
          </>
        )}
      </g>
    );
  if (/path|journey|line|thread|route|progress|rhythm/.test(idea))
    return (
      <g fill="none" stroke={ink} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        <path
          d={
            sceneIndex === 0
              ? "M74 452C95 452 78 374 132 374S177 448 214 410C274 348 205 277 270 238C332 202 356 330 414 288S456 170 524 160"
              : sceneIndex === 1
                ? "M78 450C170 450 170 142 302 142S430 452 522 452"
                : "M78 450C180 450 214 355 274 300C334 245 392 150 474 150Q524 150 524 208"
          }
          stroke={accent}
          strokeWidth="20"
        />
        <path
          d={
            sceneIndex === 0
              ? "M74 452C95 452 78 374 132 374S177 448 214 410C274 348 205 277 270 238C332 202 356 330 414 288S456 170 524 160"
              : sceneIndex === 1
                ? "M80 450C180 450 188 145 302 145S422 455 520 455"
                : "M78 450C180 450 214 355 274 300C334 245 392 150 474 150Q524 150 524 208"
          }
          stroke={ink}
          strokeWidth="3"
          strokeDasharray="7 17"
        />
        {[0, 1, 2].slice(0, sceneIndex + 2).map((i) => (
          <circle key={i} cx={112 + i * 190} cy={418 - (i % 2) * 252} r={18 + i * 3} fill={fill} stroke={ink} strokeWidth="5" />
        ))}
      </g>
    );
  if (/sun|light|day|dawn|glow|warmth/.test(idea))
    return (
      <g fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round">
        <circle cx={300 + (sceneIndex - 1) * 42} cy="248" r={100 + sceneIndex * 14} fill={fill} stroke={accent} strokeWidth="10" />
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (Math.PI * 2 * i) / 12;
          const x1 = 300 + Math.cos(angle) * 142;
          const y1 = 248 + Math.sin(angle) * 142;
          const x2 = 300 + Math.cos(angle) * 206;
          const y2 = 248 + Math.sin(angle) * 206;
          return <path key={i} d={`M${x1} ${y1}L${x2} ${y2}`} />;
        })}
        <path d="M80 470Q166 406 250 468T420 468T550 455" stroke={accent} strokeWidth="14" />
      </g>
    );
  if (/wave|ripple|water|breath|steam|flow/.test(idea))
    return (
      <g fill="none" stroke={accent} strokeWidth="12" strokeLinecap="round">
        {Array.from({ length: 4 }, (_, i) => (
          <path key={i} d={`M78 ${190 + i * 82}C150 ${124 + i * 82} 226 ${124 + i * 82} 300 ${190 + i * 82}S450 ${256 + i * 82} 522 ${190 + i * 82}`} opacity={0.94 - i * 0.12} />
        ))}
        <circle cx={300 + sceneIndex * 18} cy="190" r="16" fill={outline ? "none" : paper} stroke={ink} strokeWidth="6" />
      </g>
    );
  if (/orbit|circle|ring/.test(idea))
    return (
      <g fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round">
        <circle cx="300" cy="300" r={152 + (sceneIndex % 2) * 24} stroke={accent} strokeWidth="16" />
        <ellipse cx="300" cy="300" rx="222" ry={84 + (sceneIndex % 2) * 16} transform={`rotate(${sceneIndex * 18} 300 300)`} stroke={accent} strokeWidth="7" />
        <circle cx={300 + Math.cos(sceneIndex * 1.1) * 222} cy={300 + Math.sin(sceneIndex * 1.1) * 84} r="18" fill={accent} />
        {sceneIndex > 0 && <circle cx="300" cy="300" r="38" fill={accent} fillOpacity=".24" />}
      </g>
    );
  return (
    <g fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="300" cy="300" r="190" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".18"} stroke={accent} strokeWidth="12" />
      <path d="M300 108V492M108 300H492M164 164L436 436M164 436L436 164" />
      {Array.from({ length: sceneIndex + 3 }, (_, i) => (
        <circle key={i} cx={300 + Math.cos((i / (sceneIndex + 3)) * Math.PI * 2) * 143} cy={300 + Math.sin((i / (sceneIndex + 3)) * Math.PI * 2) * 143} r="11" fill={fill} />
      ))}
    </g>
  );
}
function EnvironmentalBackdrop({
  subject,
  scene,
  sceneIndex,
  accent,
  paper,
  ink,
}: {
  subject: CarouselPlan["subject"];
  scene: string;
  sceneIndex: number;
  accent: string;
  paper: string;
  ink: string;
}) {
  const stage = ((sceneIndex % 5) + 5) % 5;
  if (subject === "bicycle")
    return (
      <g data-environment-stage={stage}>
        <rect x="28" y="28" width="544" height="544" rx="26" fill={paper} />
        {sceneIndex === 0 ? (
          <>
            <path d="M86 424V162Q86 88 160 88H440Q514 88 514 162V424" fill={accent} fillOpacity=".1" stroke={ink} strokeWidth="8" />
            <path d="M72 442H528" stroke={ink} strokeWidth="9" />
            <path d="M116 384H484M142 408H458" stroke={accent} strokeWidth="6" opacity=".52" />
            <circle cx="492" cy="128" r="24" fill={accent} opacity=".45" />
          </>
        ) : sceneIndex === 1 ? (
          <>
            <rect x="62" y="68" width="476" height="326" rx="10" fill={accent} fillOpacity=".08" stroke={ink} strokeWidth="7" />
            <path d="M90 128H510M90 222H510M90 316H510" stroke={ink} strokeWidth="5" opacity=".25" />
            <path d="M132 84V378M468 84V378" stroke={accent} strokeWidth="6" opacity=".35" />
            <path d="M70 444H530M102 444V516M498 444V516" stroke={ink} strokeWidth="9" />
            <circle cx="150" cy="180" r="28" fill={paper} stroke={accent} strokeWidth="7" />
            <path d="M146 180H154M150 176V184" stroke={ink} strokeWidth="5" />
          </>
        ) : sceneIndex === 2 ? (
          <>
            <path d="M60 396H540V474H60Z" fill={accent} fillOpacity=".12" stroke={ink} strokeWidth="8" />
            <path d="M92 112H508V340H92Z" fill="none" stroke={ink} strokeWidth="7" opacity=".44" />
            <path d="M92 226H508M300 112V340" stroke={ink} strokeWidth="5" opacity=".25" />
            <path d="M114 396V474M486 396V474" stroke={ink} strokeWidth="9" />
            <path d="M120 360H242M358 360H480" stroke={accent} strokeWidth="12" />
          </>
        ) : sceneIndex === 3 ? (
          <>
            <path d="M40 392Q150 330 262 386T500 376T600 382V572H40Z" fill={accent} fillOpacity=".12" />
            <path d="M52 424H548" stroke={ink} strokeWidth="8" />
            <path d="M82 464H518M124 500H476" stroke={accent} strokeWidth="6" strokeDasharray="12 20" />
            <path d="M94 352V214M76 276H112M470 350V172M450 236H490" stroke={ink} strokeWidth="9" />
            <circle cx="94" cy="194" r="34" fill={accent} opacity=".22" />
            <circle cx="470" cy="150" r="42" fill={accent} opacity=".24" />
          </>
        ) : (
          <>
            <path d="M70 434H530M100 434V526M500 434V526" stroke={ink} strokeWidth="10" />
            <path d="M136 406V268Q136 220 184 220H208M136 294Q136 250 176 250H208M464 406V268Q464 220 416 220H392M464 294Q464 250 424 250H392" fill="none" stroke={accent} strokeWidth="10" />
            <path d="M74 172H526" stroke={ink} strokeWidth="7" opacity=".3" />
            <path d="M94 346H204M396 346H506" stroke={accent} strokeWidth="5" opacity=".42" />
          </>
        )}
      </g>
    );
  if (subject === "flower")
    return (
      <g data-environment-stage={stage}>
        <rect x="28" y="28" width="544" height="544" rx="26" fill={paper} />
        {stage === 0 ? (
          <>
            <path d="M78 70H350V342H78Z" fill={accent} opacity=".1" stroke={ink} strokeWidth="9" />
            <path d="M214 70V342M78 206H350" stroke={ink} strokeWidth="7" opacity=".55" />
            <path d="M224 74L346 74L346 188Z" fill={accent} opacity=".17" />
            <path d="M62 430H538M96 430V520M504 430V520" stroke={ink} strokeWidth="10" />
          </>
        ) : stage === 1 ? (
          <>
            <path d="M56 362H544V456H56Z" fill={accent} opacity=".1" stroke={ink} strokeWidth="8" />
            <path d="M78 388H522M96 414H504" stroke={ink} strokeWidth="5" opacity=".22" />
            <path d="M104 456V512M496 456V512" stroke={ink} strokeWidth="10" />
            <path d="M78 160L190 86L242 154L124 234ZM350 126L458 72L516 140L396 216Z" fill={accent} opacity=".18" />
            <path d="M392 320L506 228M472 222L520 270" stroke={ink} strokeWidth="8" strokeLinecap="round" />
          </>
        ) : stage === 2 ? (
          <>
            <path d="M28 346Q146 286 260 346T572 326V572H28Z" fill={accent} opacity=".13" />
            <path d="M28 400Q144 350 260 404T572 386" fill="none" stroke={ink} strokeWidth="7" opacity=".35" />
            <path d="M78 480H522" stroke={ink} strokeWidth="9" />
            <path d="M90 422V300M72 350H108M492 422V286M474 340H510" stroke={ink} strokeWidth="8" />
            <circle cx="90" cy="282" r="25" fill={accent} opacity=".35" />
            <circle cx="492" cy="268" r="33" fill={accent} opacity=".28" />
          </>
        ) : stage === 3 ? (
          <>
            <path d="M64 88H536V334H64Z" fill={accent} opacity=".08" stroke={ink} strokeWidth="8" />
            <path d="M64 174H536M64 254H536" stroke={ink} strokeWidth="7" opacity=".48" />
            <path d="M98 334V412M502 334V412M68 412H532" stroke={ink} strokeWidth="9" />
            <path d="M100 310Q146 244 192 310M260 308Q306 236 354 308M414 310Q456 252 500 310" fill="none" stroke={accent} strokeWidth="9" opacity=".55" />
          </>
        ) : (
          <>
            <path d="M58 414H542M88 414V526M512 414V526" stroke={ink} strokeWidth="10" />
            <path d="M104 390V250Q104 226 128 226H166Q190 226 190 250V390Z" fill={accent} opacity=".12" stroke={ink} strokeWidth="7" />
            <path d="M218 390V206Q218 182 242 182H280Q304 182 304 206V390Z" fill={paper} stroke={ink} strokeWidth="7" />
            <path d="M330 390V270Q330 246 354 246H392Q416 246 416 270V390Z" fill={accent} opacity=".12" stroke={ink} strokeWidth="7" />
            <path d="M136 236V170M260 192V118M372 256V188" stroke={ink} strokeWidth="7" />
          </>
        )}
        {/window|sunlight|daylight|bright/i.test(scene) && (
          <path d="M232 76L342 76L342 170Z" fill={accent} opacity=".13" />
        )}
      </g>
    );
  if (subject === "apparel")
    return (
      <g data-environment-stage={stage}>
        <rect x="28" y="28" width="544" height="544" rx="26" fill={paper} />
        {stage === 0 ? (
          <>
            <path d="M76 96H524M116 96V376M484 96V376" stroke={ink} strokeWidth="9" />
            <path d="M158 104L204 142L184 180M282 104L326 142L306 180M398 104L442 142L422 180" fill="none" stroke={accent} strokeWidth="6" />
            <path d="M100 426H500" stroke={ink} strokeWidth="10" />
            <path d="M138 188V360M126 188L160 168L194 188L184 256L174 336H144L134 256Z" fill={accent} opacity=".16" stroke={ink} strokeWidth="6" />
            <path d="M326 188V360M314 188L348 168L382 188L372 256L362 336H332L322 256Z" fill={paper} stroke={ink} strokeWidth="6" />
          </>
        ) : stage === 1 ? (
          <>
            <path d="M62 368H538L510 430H90Z" fill={accent} opacity=".13" stroke={ink} strokeWidth="8" />
            <path d="M100 430V520M500 430V520" stroke={ink} strokeWidth="10" />
            <path d="M90 296Q186 198 286 292T510 264V356H90Z" fill={accent} opacity=".2" />
            <path d="M100 284Q190 220 280 286T500 260" fill="none" stroke={ink} strokeWidth="7" />
            <circle cx="456" cy="170" r="58" fill="none" stroke={ink} strokeWidth="8" />
            <path d="M456 112V228M398 170H514" stroke={accent} strokeWidth="6" />
          </>
        ) : stage === 2 ? (
          <>
            <path d="M300 76Q478 82 484 250V380H116V250Q122 82 300 76Z" fill={accent} opacity=".08" stroke={ink} strokeWidth="9" />
            <path d="M300 76V380M116 250H484" stroke={ink} strokeWidth="6" opacity=".35" />
            <path d="M68 462H532M102 462V528M498 462V528" stroke={ink} strokeWidth="10" />
            <path d="M170 192H430M170 222H430" stroke={accent} strokeWidth="5" opacity=".4" />
          </>
        ) : stage === 3 ? (
          <>
            <path d="M76 402V126Q76 78 124 78H476Q524 78 524 126V402" fill={accent} opacity=".08" stroke={ink} strokeWidth="9" />
            <path d="M76 244H524M300 78V402" stroke={ink} strokeWidth="6" opacity=".35" />
            <path d="M52 450H548" stroke={ink} strokeWidth="10" />
            <path d="M140 286V382M128 286L164 264L200 286L188 332L178 374H150L140 332Z" fill={paper} stroke={ink} strokeWidth="6" />
            <path d="M372 286V382M360 286L396 264L432 286L420 332L410 374H382L372 332Z" fill={accent} opacity=".18" stroke={ink} strokeWidth="6" />
          </>
        ) : (
          <>
            <path d="M72 132H528M72 246H528M72 360H528" stroke={ink} strokeWidth="11" />
            <path d="M86 132V402M514 132V402" stroke={ink} strokeWidth="7" />
            <path d="M108 112Q128 82 148 112V124H108ZM258 112Q278 82 298 112V124H258ZM408 112Q428 82 448 112V124H408Z" fill={accent} opacity=".46" />
            <path d="M90 460H510M118 460V526M482 460V526" stroke={ink} strokeWidth="10" />
          </>
        )}
        {/rack|wardrobe|hanging|garment/i.test(scene) && (
          <path d="M94 104H506M124 104V380M476 104V380" stroke={accent} strokeWidth="5" opacity=".36" />
        )}
      </g>
    );
  if (subject === "lamp")
    return (
      <g data-environment-stage={stage}>
        <rect x="28" y="28" width="544" height="544" rx="26" fill={paper} />
        {stage === 0 ? (
          <>
            <path d="M74 94H526V382H74Z" fill={accent} opacity=".06" stroke={ink} strokeWidth="8" />
            <path d="M300 94V382M74 236H526" stroke={ink} strokeWidth="6" opacity=".3" />
            <path d="M300 210L176 388H424Z" fill={accent} opacity=".17" />
            <path d="M68 468H532M100 468V532M500 468V532" stroke={ink} strokeWidth="10" />
          </>
        ) : stage === 1 ? (
          <>
            <path d="M60 400H540V470H60Z" fill={accent} opacity=".11" stroke={ink} strokeWidth="8" />
            <path d="M88 470V532M512 470V532M86 148H514" stroke={ink} strokeWidth="9" />
            <path d="M102 372H498" stroke={accent} strokeWidth="7" opacity=".45" />
            <path d="M410 146Q448 108 486 146V236H410Z" fill={paper} stroke={ink} strokeWidth="7" />
          </>
        ) : stage === 2 ? (
          <>
            <path d="M70 468H530M110 468V532M490 468V532" stroke={ink} strokeWidth="10" />
            <path d="M300 180L140 450H460Z" fill={accent} opacity=".12" />
            <path d="M92 94H508V322H92Z" fill="none" stroke={ink} strokeWidth="8" opacity=".38" />
            <path d="M118 122H482M118 150H420" stroke={accent} strokeWidth="5" opacity=".45" />
          </>
        ) : stage === 3 ? (
          <>
            <path d="M70 90H530" stroke={ink} strokeWidth="11" />
            <path d="M300 90V180M238 180H362L340 236H260Z" fill={accent} opacity=".2" stroke={ink} strokeWidth="7" />
            <path d="M300 236L158 454H442Z" fill={accent} opacity=".14" />
            <path d="M58 468H542" stroke={ink} strokeWidth="10" />
          </>
        ) : (
          <>
            <path d="M62 434H538M98 434V526M502 434V526" stroke={ink} strokeWidth="10" />
            <path d="M92 114H276V318H92Z" fill={accent} opacity=".08" stroke={ink} strokeWidth="8" />
            <path d="M184 114V318M92 216H276" stroke={ink} strokeWidth="6" opacity=".34" />
            <path d="M314 320V214Q314 180 350 180H422Q458 180 458 214V320" fill="none" stroke={ink} strokeWidth="9" />
            <path d="M282 326H490" stroke={accent} strokeWidth="9" opacity=".42" />
          </>
        )}
        {/evening|night|low light|warm light/i.test(scene) && (
          <circle cx="476" cy="118" r="20" fill={accent} opacity=".42" />
        )}
      </g>
    );
  if (subject === "dish")
    return (
      <g data-environment-stage={stage}>
        <rect x="28" y="28" width="544" height="544" rx="26" fill={paper} />
        {sceneIndex === 0 ? (
          <g>
            <rect x="70" y="72" width="460" height="252" rx="10" fill={accent} opacity=".1" stroke={ink} strokeWidth="8" />
            <path d="M300 72V324M70 194H530" stroke={ink} strokeWidth="6" opacity=".42" />
            <circle cx="420" cy="132" r="36" fill={accent} opacity=".42" />
            <path d="M74 277Q152 200 236 272T402 258T528 266V324H74Z" fill={accent} opacity=".22" />
            <path d="M62 430H538M94 430V520M506 430V520" stroke={ink} strokeWidth="9" />
            <path d="M106 415Q155 366 204 415M404 415Q453 366 502 415" fill="none" stroke={accent} strokeWidth="10" />
          </g>
        ) : sceneIndex === 1 ? (
          <g>
            <path d="M70 108H530M70 192H530M70 276H530" stroke={ink} strokeWidth="5" opacity=".22" />
            <path d="M92 400L282 282L454 400V478H92Z" fill={accent} opacity=".12" stroke={ink} strokeWidth="8" />
            <path d="M116 414L264 322L400 414" fill="none" stroke={accent} strokeWidth="8" />
            <path d="M402 142L475 257L458 272L385 158Z" fill={paper} stroke={ink} strokeWidth="7" />
            <path d="M70 490H530" stroke={ink} strokeWidth="9" />
            <circle cx="158" cy="356" r="18" fill={accent} />
            <circle cx="220" cy="328" r="13" fill={ink} />
            <circle cx="286" cy="350" r="16" fill={accent} />
          </g>
        ) : sceneIndex === 2 ? (
          <g>
            <path d="M72 92H528V252H72Z" fill={accent} opacity=".1" stroke={ink} strokeWidth="8" />
            <path d="M72 172H528M300 92V252" stroke={ink} strokeWidth="5" opacity=".34" />
            <path d="M90 312H510V490H90Z" fill={accent} opacity=".12" stroke={ink} strokeWidth="8" />
            <path d="M90 398Q300 462 510 398M116 475H484" fill="none" stroke={ink} strokeWidth="7" />
            <path d="M132 248V314H194V248M422 248V314H484V248" fill={paper} stroke={ink} strokeWidth="6" />
            <path d="M144 274H182M434 274H472" stroke={accent} strokeWidth="6" />
          </g>
        ) : sceneIndex === 3 ? (
          <g>
            <rect x="80" y="78" width="440" height="245" fill={accent} opacity=".1" stroke={ink} strokeWidth="8" />
            <path d="M300 78V323M80 200H520" stroke={ink} strokeWidth="6" opacity=".42" />
            <path d="M82 290Q174 240 260 286T436 275T520 282V323H82Z" fill={accent} opacity=".2" />
            <path d="M60 452H540M92 452V520M508 452V520" stroke={ink} strokeWidth="9" />
            <path d="M112 440H488" stroke={accent} strokeWidth="16" opacity=".2" />
            <circle cx="130" cy="250" r="18" fill={accent} />
          </g>
        ) : (
          <g>
            <path d="M88 78H512V322H88Z" fill={accent} opacity=".1" stroke={ink} strokeWidth="8" />
            <path d="M300 78V322M88 198H512" stroke={ink} strokeWidth="6" opacity=".4" />
            <path d="M88 270Q158 202 234 268T384 258T512 264V322H88Z" fill={accent} opacity=".2" />
            <path d="M66 448H534M100 448V526M500 448V526" stroke={ink} strokeWidth="9" />
            <path d="M132 416V320M132 366Q88 350 88 306Q128 310 132 366ZM132 344Q178 330 180 286Q140 292 132 344Z" fill={accent} opacity=".3" stroke={ink} strokeWidth="5" />
            <path d="M430 124L452 146M452 124L430 146" stroke={accent} strokeWidth="7" />
          </g>
        )}
      </g>
    );
  if (subject === "pottery")
    return (
      <g data-environment-stage={stage}>
        <rect x="28" y="28" width="544" height="544" rx="26" fill={paper} />
        {stage === 0 ? (
          <>
            <path d="M60 72H330V332H60Z" fill={accent} opacity=".1" stroke={ink} strokeWidth="8" />
            <path d="M194 72V332M60 202H330" stroke={ink} strokeWidth="7" opacity=".58" />
            <path d="M70 282Q128 218 194 278T322 272V326H70Z" fill={accent} opacity=".2" />
            <circle cx="112" cy="118" r="22" fill={accent} opacity=".44" />
          </>
        ) : stage === 1 ? (
          <>
            <path d="M58 360H332V436H58Z" fill={accent} opacity=".11" stroke={ink} strokeWidth="8" />
            <path d="M78 392H312M94 436V526M298 436V526" stroke={ink} strokeWidth="7" />
            <circle cx="196" cy="270" r="96" fill={paper} stroke={ink} strokeWidth="8" />
            <circle cx="196" cy="270" r="28" fill={accent} opacity=".42" />
            <path d="M94 270H298" stroke={accent} strokeWidth="5" opacity=".45" />
          </>
        ) : stage === 2 ? (
          <>
            <path d="M66 338V210Q66 82 194 82Q322 82 322 210V338Z" fill={accent} opacity=".1" stroke={ink} strokeWidth="8" />
            <path d="M194 82V338M76 228H312" stroke={ink} strokeWidth="6" opacity=".45" />
            <path d="M88 338H300M104 292H284" stroke={accent} strokeWidth="8" opacity=".55" />
          </>
        ) : stage === 3 ? (
          <>
            <path d="M46 350Q142 288 236 344T354 336V516H46Z" fill={accent} opacity=".13" />
            <path d="M56 424H342M82 470H318" stroke={ink} strokeWidth="7" opacity=".42" />
            <path d="M72 284H330M92 226H310M112 168H290" stroke={ink} strokeWidth="5" opacity=".28" />
            <circle cx="108" cy="310" r="18" fill={accent} />
            <circle cx="274" cy="302" r="24" fill={paper} stroke={ink} strokeWidth="6" />
          </>
        ) : (
          <>
            <path d="M60 390H330M96 390V506M294 390V506" stroke={ink} strokeWidth="9" />
            <path d="M96 238Q102 340 132 378Q196 408 260 378Q290 340 296 238Z" fill={accent} opacity=".1" stroke={ink} strokeWidth="8" />
            <ellipse cx="196" cy="238" rx="100" ry="28" fill={paper} stroke={ink} strokeWidth="7" />
            <path d="M112 314Q196 354 280 314" fill="none" stroke={accent} strokeWidth="7" />
          </>
        )}
        <path d="M358 118H542M358 232H542M358 348H542" stroke={ink} strokeWidth="12" />
        {[0, 1, 2].map((shelf) => {
          const y = 86 + shelf * 114;
          const variant = (sceneIndex + shelf) % 3;
          return (
            <g key={shelf} stroke={ink} strokeWidth="5" strokeLinejoin="round">
              {variant === 0 ? (
                <path d={`M392 ${y + 4}H426V${y + 42}Q409 ${y + 55} 392 ${y + 42}ZM454 ${y + 10}H488V${y + 45}Q471 ${y + 58} 454 ${y + 45}Z`} fill={accent} fillOpacity=".45" />
              ) : variant === 1 ? (
                <path d={`M394 ${y + 12}H435L430 ${y + 47}Q414 ${y + 59} 399 ${y + 47}ZM465 ${y + 2}H503V${y + 38}Q484 ${y + 53} 465 ${y + 38}Z`} fill={paper} />
              ) : (
                <path d={`M397 ${y + 17}Q412 ${y - 3} 429 ${y + 17}V${y + 45}Q413 ${y + 59} 397 ${y + 45}ZM467 ${y + 12}Q484 ${y - 8} 502 ${y + 12}V${y + 44}Q484 ${y + 58} 467 ${y + 44}Z`} fill={accent} fillOpacity=".34" />
              )}
            </g>
          );
        })}
        <path d="M70 480H530M118 480V540M480 480V540" stroke={ink} strokeWidth="10" opacity=".48" />
        <circle cx={sceneIndex === 0 ? 114 : sceneIndex === 1 ? 300 : 480} cy="418" r="19" fill={accent} />
      </g>
    );
  return (
    <g data-environment-stage={stage}>
      <rect x="28" y="28" width="544" height="544" rx="26" fill={accent} opacity=".12" />
      <circle cx={sceneIndex === 0 ? 442 : sceneIndex === 1 ? 354 : 178} cy="142" r="49" fill={paper} stroke={accent} strokeWidth="6" />
      <path d="M28 402Q140 322 248 398T462 384T572 390V572H28Z" fill={accent} opacity=".19" />
      <path d="M28 476Q140 406 274 468T572 455V572H28Z" fill={paper} opacity=".7" />
      <path d="M54 516H548" stroke={ink} strokeWidth="4" opacity=".28" />
      <path d={sceneIndex % 2 ? "M105 422Q120 354 136 422M136 422Q155 330 176 422M486 440Q502 370 518 440" : "M94 426Q110 362 126 426M126 426Q147 338 166 426M472 428Q494 354 518 428"} fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round" opacity=".4" />
    </g>
  );
}
function DeskProduct({
  subject,
  sceneIndex,
  accent,
  paper,
  ink,
  outline,
}: {
  subject: CarouselPlan["subject"];
  sceneIndex: number;
  accent: string;
  paper: string;
  ink: string;
  outline: boolean;
}) {
  if (subject === "bread")
    return (
      <BreadStoryObject
        sceneIndex={sceneIndex}
        accent={accent}
        paper={paper}
        ink={ink}
        outline={outline}
      />
    );
  if (subject === "pottery")
    return (
      <g stroke={ink} strokeWidth="7" strokeLinejoin="round">
        {sceneIndex === 0 ? (
          <>
            <ellipse cx="300" cy="451" rx="190" ry="32" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".22"} />
            <path d="M128 397H472M158 416V466M442 416V466" fill="none" />
            <path d="M122 300Q130 383 170 425Q300 475 430 425Q470 383 478 300Z" fill={outline ? "none" : paper} />
            <ellipse cx="300" cy="300" rx="178" ry="48" fill={outline ? "none" : paper} />
            <path d="M122 300Q300 382 478 300M157 370Q300 430 443 370M193 417Q300 463 407 417" fill="none" stroke={ink} strokeWidth="7" opacity=".38" />
          </>
        ) : sceneIndex === 1 ? (
          <>
            <path d="M174 408H426" fill="none" stroke={accent} strokeWidth="8" />
            <path d="M176 239H424L400 425Q300 483 200 425Z" fill={outline ? "none" : paper} />
            <ellipse cx="300" cy="240" rx="124" ry="38" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".18"} />
            <path d="M176 239Q300 280 424 239M194 302Q300 338 406 302M210 385Q300 420 390 385" fill="none" stroke={accent} strokeWidth="9" />
            <path d="M218 263Q290 286 354 263" fill="none" stroke={accent} strokeWidth="5" opacity=".55" />
          </>
        ) : sceneIndex === 2 ? (
          <>
            <ellipse cx="300" cy="461" rx="188" ry="30" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".2"} />
            <path d="M128 296Q300 420 472 296L438 422Q300 502 162 422Z" fill={outline ? "none" : paper} />
            <ellipse cx="300" cy="296" rx="172" ry="50" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".18"} />
            <path d="M128 296Q300 372 472 296M159 362Q300 421 441 362M438 222V388" fill="none" stroke={accent} strokeWidth="10" />
          </>
        ) : sceneIndex === 3 ? (
          <>
            <path d="M88 447H512" fill="none" stroke={ink} strokeWidth="12" opacity=".62" />
            <ellipse cx="300" cy="438" rx="182" ry="24" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".14"} />
            <path d="M198 210L174 398M225 220L200 403M407 210L430 398" fill="none" stroke={accent} strokeWidth="13" strokeLinecap="round" />
            <path d="M155 402Q186 370 219 402V430H155ZM382 402Q418 368 452 402V430H382Z" fill={outline ? "none" : paper} />
            <ellipse cx="300" cy="402" rx="58" ry="24" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".24"} />
            <path d="M242 402Q300 430 358 402" fill="none" stroke={ink} strokeWidth="7" />
          </>
        ) : (
          <>
            <ellipse cx="300" cy="466" rx="188" ry="30" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".2"} />
            <ellipse cx="300" cy="316" rx="176" ry="132" fill={outline ? "none" : paper} />
            <ellipse cx="300" cy="300" rx="176" ry="114" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".2"} />
            <ellipse cx="300" cy="300" rx="120" ry="74" fill={outline ? "none" : paper} />
            <path d="M125 300Q300 369 475 300M170 259Q300 308 430 259" fill="none" stroke={ink} strokeWidth="7" opacity=".52" />
          </>
        )}
      </g>
    );
  if (subject === "coffee" || subject === "tea")
    return (
      <g stroke={ink} strokeWidth="7" strokeLinejoin="round">
        <g transform="rotate(-9 150 310)">
          <rect x="80" y="204" width="140" height="204" rx="8" fill={outline ? "none" : paper} />
          <path d="M101 250H198M101 278H198M101 306H186M101 334H194" fill="none" strokeWidth="4" opacity=".4" />
          <path d="M92 214H210" stroke={accent} strokeWidth="8" />
        </g>
        <ellipse cx="344" cy="445" rx="146" ry="29" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".22"} />
        <path d="M248 277H424L410 396Q338 444 262 396Z" fill={outline ? "none" : paper} />
        <path d="M424 302H450Q492 302 481 350Q472 382 416 375" fill="none" strokeWidth="13" />
        <ellipse cx="336" cy="277" rx="88" ry="23" fill={outline ? "none" : accent} />
        {!outline && <ellipse cx="336" cy="279" rx="67" ry="15" fill={subject === "coffee" ? "#5c3826" : "#89945b"} />}
        <path d="M290 244Q268 210 294 180M344 242Q321 203 350 173M392 244Q374 213 398 190" fill="none" stroke={accent} strokeWidth="6" strokeLinecap="round" />
      </g>
    );
  if (subject === "bottle")
    return (
      <g stroke={ink} strokeWidth="7" strokeLinejoin="round">
        <path d="M258 157H342V202L370 238V434H230V238L258 202Z" fill={outline ? "none" : paper} />
        <path d="M258 157H342M251 285H349V362H251Z" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".4"} />
        <path d="M281 157V122H319V157" fill={outline ? "none" : accent} />
      </g>
    );
  if (subject === "device")
    return (
      <g stroke={ink} strokeWidth="7" strokeLinejoin="round">
        <rect x="190" y="130" width="220" height="340" rx="24" fill={outline ? "none" : paper} />
        <rect x="209" y="163" width="182" height="267" rx="10" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".2"} />
        <path d="M235 228H365M235 270H342M235 312H365M268 447H332" fill="none" />
      </g>
    );
  if (subject === "parcel")
    return (
      <g stroke={ink} strokeWidth="7" strokeLinejoin="round">
        <path d="M166 230L300 158L434 230V414L300 486L166 414Z" fill={outline ? "none" : paper} />
        <path d="M166 230L300 304L434 230M300 304V486M244 188L378 260" fill="none" />
        <path d="M280 166H320V277H280Z" fill={outline ? "none" : accent} />
      </g>
    );
  return (
    <g stroke={ink} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M300 460V236M300 380Q202 371 190 270Q284 270 300 380ZM300 315Q389 296 408 204Q320 211 300 315Z" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".42"} />
      <path d="M300 380L222 296M300 315L372 239" fill="none" />
      <path d="M190 460H410" fill="none" />
    </g>
  );
}
function GraphicObject({
  subject,
  scene,
  sceneIndex,
  accent,
  paper,
  ink,
  approach = "product",
  motif = "",
  outline = false,
}: {
  subject: CarouselPlan["subject"];
  scene: string;
  sceneIndex: number;
  accent: string;
  paper: string;
  ink: string;
  approach?: "product" | "symbolic" | "environmental";
  motif?: string;
  outline?: boolean;
}) {
  const fill = outline ? "none" : paper,
    stroke = ink;
  const sceneKind = inferIllustrationScene(scene, subject);
  const serumBottle =
    subject === "bottle" &&
    /serum|skin|skincare|cooling|texture|dropper/.test(
      `${scene} ${motif}`.toLowerCase(),
    );
  let shape;
  if (approach === "symbolic")
    shape = (
      <SymbolicObject
        subject={subject}
        scene={scene}
        motif={motif}
        sceneIndex={sceneIndex}
        accent={accent}
        paper={paper}
        ink={ink}
        outline={outline}
      />
    );
  else if (subject === "bicycle")
    shape = (
      <BicycleProduct
        sceneIndex={sceneIndex}
        accent={accent}
        paper={paper}
        ink={ink}
        outline={outline}
      />
    );
  else if (subject === "flower")
    shape = (
      <FlowerProduct
        sceneIndex={sceneIndex}
        accent={accent}
        paper={paper}
        ink={ink}
        outline={outline}
      />
    );
  else if (subject === "apparel")
    shape = (
      <ApparelProduct
        sceneIndex={sceneIndex}
        accent={accent}
        paper={paper}
        ink={ink}
        outline={outline}
      />
    );
  else if (subject === "lamp")
    shape = (
      <LampProduct
        sceneIndex={sceneIndex}
        accent={accent}
        paper={paper}
        ink={ink}
        outline={outline}
      />
    );
  else if (subject === "dish")
    shape = (
      <DishProduct
        sceneIndex={sceneIndex}
        accent={accent}
        paper={paper}
        ink={ink}
        outline={outline}
      />
    );
  else if (
    sceneKind === "desk" &&
    ["bread", "pottery", "coffee", "tea", "bottle", "device", "parcel", "leaf"].includes(subject || "")
  )
    shape = (
      <>
        <rect x="48" y="72" width="504" height="456" rx="28" fill={outline ? "none" : accent} opacity={outline ? 1 : ".16"} />
        <path d="M70 145H530M70 468H530" fill="none" stroke={ink} strokeWidth="3" opacity=".25" />
        <path d="M96 430H504" fill="none" stroke={ink} strokeWidth="5" opacity=".38" />
        <DeskProduct
          subject={subject}
          sceneIndex={sceneIndex}
          accent={accent}
          paper={paper}
          ink={ink}
          outline={outline}
        />
      </>
    );
  else if (sceneKind === "cup" && subject === "bread")
    shape = (
      <BreadStoryObject
        sceneIndex={sceneIndex}
        accent={accent}
        paper={paper}
        ink={ink}
        outline={outline}
      />
    );
  else if (sceneKind === "desk")
    shape = (
      <>
        <rect x="48" y="72" width="504" height="456" rx="28" fill={outline ? "none" : accent} opacity={outline ? 1 : ".16"} />
        <path d="M70 145H530M70 468H530" fill="none" stroke={ink} strokeWidth="3" opacity=".25" />
        <g transform="rotate(-13 150 290)">
          <rect x="74" y="178" width="138" height="228" rx="5" fill={outline ? "none" : paper} stroke={ink} strokeWidth="4" />
          <path d="M96 224H184M96 249H184M96 274H168M96 300H180M96 326H160" fill="none" stroke={ink} strokeWidth="3" opacity=".34" />
          <path d="M83 190H203" fill="none" stroke={accent} strokeWidth="8" />
        </g>
        <g transform="rotate(10 463 200)">
          <rect x="406" y="110" width="112" height="152" rx="5" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".3"} stroke={ink} strokeWidth="4" />
          <path d="M424 151H498M424 177H494M424 203H482" fill="none" stroke={ink} strokeWidth="3" opacity=".48" />
          <path d="M436 110V133H488V110" fill={outline ? "none" : paper} stroke={ink} strokeWidth="4" />
        </g>
        <g transform={`rotate(${sceneIndex % 2 ? 5 : -6} 300 300)`}>
          <rect x="132" y="122" width="294" height="370" rx="8" fill={outline ? "none" : paper} stroke={ink} strokeWidth="6" />
          <path d="M148 122V492" fill="none" stroke={accent} strokeWidth="8" opacity=".72" />
          <path d="M175 176H377M175 207H349M175 238H368M175 269H320" fill="none" stroke={ink} strokeWidth="4" opacity=".32" />
          <path d="M365 388L458 169Q468 150 482 164L495 174Q505 185 493 204L399 423L362 440Z" fill={outline ? "none" : accent} stroke={ink} strokeWidth="5" />
          <path d="M365 388L399 423M458 169L495 186" fill="none" stroke={ink} strokeWidth="4" />
          <ellipse cx="294" cy="348" rx="35" ry="24" fill="none" stroke={accent} strokeWidth="7" opacity=".7" />
          <ellipse cx="294" cy="348" rx="27" ry="18" fill="none" stroke={accent} strokeWidth="3" opacity=".45" />
        </g>
      </>
    );
  else if (sceneKind === "window")
    shape = (
      <>
        <rect x="58" y="44" width="484" height="440" rx="12" fill={outline ? "none" : paper} stroke={ink} strokeWidth="12" />
        <rect x="82" y="68" width="436" height="392" fill={outline ? "none" : "#c8d8c4"} stroke={ink} strokeWidth="4" />
        <path d="M300 68V460M82 264H518" fill="none" stroke={ink} strokeWidth="9" />
        <circle cx="420" cy="146" r="38" fill={outline ? "none" : accent} stroke={ink} strokeWidth="3" />
        <path d="M82 366Q158 280 228 356T370 348T518 344V460H82Z" fill={outline ? "none" : "#739176"} stroke={ink} strokeWidth="3" />
        <path d="M112 420Q137 365 166 420M176 420Q205 348 232 420M386 422Q411 354 442 422M440 420Q468 366 494 420" fill="none" stroke={outline ? ink : "#284d3c"} strokeWidth="14" strokeLinecap="round" />
        <path d="M84 72H157Q145 148 154 222T150 426H84ZM516 72H443Q455 148 446 222T450 426H516Z" fill={outline ? "none" : paper} fillOpacity={outline ? 0 : ".88"} stroke={ink} strokeWidth="4" />
        <path d="M102 88Q135 158 108 235T120 405M139 85Q151 165 132 234T139 406M500 88Q466 158 492 235T480 405M461 85Q449 165 468 234T461 406" fill="none" stroke={accent} strokeWidth="5" opacity=".56" />
        <path d="M284 264H316M300 248V280" stroke={outline ? ink : accent} strokeWidth="7" strokeLinecap="round" />
        <path d="M42 500H558M72 486V530M528 486V530" fill="none" stroke={ink} strokeWidth="10" strokeLinecap="round" />
        {!outline && <path d="M110 132L234 90V250L110 287ZM332 85L472 112V255L332 244Z" fill="#fff7df" opacity=".27" />}
      </>
    );
  else if (sceneKind === "cup")
    shape = (
      <>
        {/journal|notebook|book/i.test(scene) && (
          <g transform="rotate(-10 154 300)">
            <rect x="58" y="172" width="188" height="244" rx="10" fill={outline ? "none" : accent} stroke={ink} strokeWidth="6" />
            <rect x="74" y="188" width="156" height="212" rx="6" fill={outline ? "none" : paper} stroke={ink} strokeWidth="3" />
            <path d="M94 231H208M94 258H208M94 285H194M94 312H208M94 339H178" fill="none" stroke={ink} strokeWidth="4" opacity=".38" />
            <path d="M78 190V397" fill="none" stroke={accent} strokeWidth="7" />
          </g>
        )}
        <ellipse cx="300" cy="468" rx="226" ry="44" fill={outline ? "none" : accent} opacity={outline ? 1 : ".22"} stroke={ink} strokeWidth="5" />
        <path d="M152 252H424L403 416Q292 477 174 416Z" fill={outline ? "none" : paper} stroke={ink} strokeWidth="8" />
        <path d="M423 286H464Q522 286 508 351Q496 398 411 394" fill="none" stroke={ink} strokeWidth="16" />
        <ellipse cx="288" cy="251" rx="136" ry="35" fill={outline ? "none" : accent} stroke={ink} strokeWidth="7" />
        {!outline && <ellipse cx="288" cy="255" rx="110" ry="23" fill="#72503a" opacity=".78" />}
        <path d={sceneIndex % 2 ? "M220 206Q183 151 226 107Q256 76 230 36M300 207Q265 154 306 114Q339 80 312 40M378 204Q346 159 382 123" : "M206 206Q166 155 204 111Q236 78 210 38M290 207Q252 154 294 112Q328 77 300 35M374 204Q338 155 373 116Q399 86 378 52"} fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" opacity=".72" />
        <path d="M198 334Q286 366 382 330" fill="none" stroke={outline ? ink : accent} strokeWidth="5" opacity=".7" />
      </>
    );
  else if (sceneKind === "infusion")
    shape = (
      <>
        <ellipse cx="298" cy="500" rx="180" ry="28" fill={outline ? "none" : accent} opacity={outline ? 1 : ".2"} />
        <path d="M402 220H445Q515 220 505 312Q499 371 407 360" fill="none" stroke={ink} strokeWidth="20" />
        <path d="M205 152H395L418 400Q300 500 182 400Z" fill={outline ? "none" : paper} fillOpacity={outline ? 0 : ".72"} stroke={ink} strokeWidth="8" />
        <path d="M190 286H410L398 397Q300 461 202 397Z" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".72"} stroke={ink} strokeWidth="4" />
        <ellipse cx="300" cy="286" rx="110" ry="27" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".58"} stroke={ink} strokeWidth="5" />
        <path d="M300 210Q270 176 301 139M354 216Q380 181 357 153M244 218Q220 183 242 160" fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round" opacity=".66" />
        <path d="M246 332Q220 305 247 292Q275 310 262 345Q295 357 286 389Q253 389 246 360ZM336 366Q322 339 348 322Q370 341 356 367Q382 379 369 402Q342 399 336 377Z" fill={outline ? "none" : "#315c48"} stroke={ink} strokeWidth="4" />
        <path d="M218 175L236 397M382 175L399 397" fill="none" stroke={outline ? ink : "#ffffff"} strokeWidth="7" opacity=".46" />
        {!outline && <><circle cx="283" cy="317" r="5" fill="#fff2d2" /><circle cx="318" cy="385" r="4" fill="#fff2d2" /><circle cx="351" cy="309" r="4" fill="#fff2d2" /></>}
      </>
    );
  else if (sceneKind === "hands")
    shape = (
      <>
        <ellipse cx="300" cy="488" rx="228" ry="36" fill={outline ? "none" : accent} opacity={outline ? 1 : ".2"} />
        <path d="M74 468Q90 382 144 346Q174 327 196 354L244 412M526 468Q510 382 456 346Q426 327 404 354L356 412" fill={outline ? "none" : paper} stroke={ink} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M112 408Q157 380 194 414M488 408Q443 380 406 414" fill="none" stroke={outline ? ink : accent} strokeWidth="7" strokeLinecap="round" />
        {subject === "bread" ? (
          <g transform="translate(116 190) scale(.58)">
            <BreadStoryObject
              sceneIndex={sceneIndex}
              accent={accent}
              paper={paper}
              ink={ink}
              outline={outline}
            />
          </g>
        ) : subject === "bottle" ? (
          <g>
            <rect x="238" y="189" width="124" height="230" rx="35" fill={outline ? "none" : paper} stroke={ink} strokeWidth="8" />
            <rect x="270" y="157" width="60" height="43" rx="8" fill={outline ? "none" : accent} stroke={ink} strokeWidth="6" />
            <path d="M249 280H351V346H249Z" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".5"} stroke={ink} strokeWidth="4" />
          </g>
        ) : subject === "device" ? (
          <g>
            <rect x="228" y="160" width="144" height="260" rx="22" fill={outline ? "none" : paper} stroke={ink} strokeWidth="9" />
            <rect x="244" y="184" width="112" height="198" rx="8" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".25"} stroke={ink} strokeWidth="4" />
            <circle cx="300" cy="400" r="8" fill={accent} />
          </g>
        ) : subject === "parcel" ? (
          <g>
            <path d="M203 254L300 202L397 254V378L300 429L203 378Z" fill={outline ? "none" : paper} stroke={ink} strokeWidth="8" />
            <path d="M203 254L300 308L397 254M300 308V429M262 224L358 278" fill="none" stroke={ink} strokeWidth="6" />
            <path d="M284 217H316V284H284Z" fill={outline ? "none" : accent} stroke={ink} strokeWidth="4" />
          </g>
        ) : subject === "leaf" ? (
          <g fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".4"} stroke={ink} strokeWidth="6">
            <path d="M300 426V253M300 354Q205 348 192 250Q285 246 300 354ZM300 310Q386 294 407 204Q321 205 300 310Z" />
            <path d="M300 354L226 279M300 310L370 234" fill="none" />
          </g>
        ) : subject === "pottery" ? (
          <g>
            <path d="M225 334Q236 299 249 334V412Q237 432 225 412ZM265 303Q281 265 297 303V414Q282 435 265 414ZM310 329Q327 292 344 329V414Q327 435 310 414ZM354 350Q373 318 390 350V414Q372 432 354 414Z" fill={outline ? "none" : paper} stroke={ink} strokeWidth="7" />
            <path d="M220 354H251M261 326H301M306 350H349M350 370H395" stroke={accent} strokeWidth="6" />
          </g>
        ) : (
          <>
            <path d="M185 274H415Q398 456 300 473Q202 456 185 274Z" fill={outline ? "none" : paper} stroke={ink} strokeWidth="9" />
            <ellipse cx="300" cy="276" rx="116" ry="37" fill={outline ? "none" : accent} stroke={ink} strokeWidth="7" />
            {!outline && <ellipse cx="300" cy="278" rx="92" ry="25" fill="#72503a" opacity=".82" />}
            <path d="M212 342Q300 372 388 342" fill="none" stroke={outline ? ink : accent} strokeWidth="6" opacity=".7" />
          </>
        )}
        <path d="M218 399Q243 423 269 425M382 399Q357 423 331 425" fill="none" stroke={ink} strokeWidth="4" opacity=".4" />
      </>
    );
  else if (subject === "pottery")
    shape = (
      <>
        {sceneIndex === 0 ? (
          <>
            <ellipse cx="300" cy="466" rx="214" ry="38" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".22"} />
            <path d="M120 438Q126 390 142 438M458 438Q474 390 480 438" fill="none" stroke={accent} strokeWidth="8" />
            <path d="M118 300Q128 386 169 432Q300 486 431 432Q472 386 482 300Z" fill={outline ? "none" : paper} />
            <ellipse cx="300" cy="300" rx="182" ry="50" fill={outline ? "none" : paper} />
            <path d="M118 300Q300 382 482 300M151 372Q300 433 449 372M188 422Q300 466 412 422" fill="none" stroke={ink} strokeWidth="8" opacity=".38" />
            <path d="M128 447H472" fill="none" strokeWidth="9" />
          </>
        ) : sceneIndex === 1 && /macro|close[- ]?up|glaze|texture/i.test(scene) ? (
          <>
            <path d="M-80 176Q300 40 680 176V540Q300 450 -80 540Z" fill={outline ? "none" : "#d5c1a1"} />
            <path d="M-80 176Q300 40 680 176" fill="none" stroke={ink} strokeWidth="14" />
            <path d="M-70 274Q300 144 670 274" fill="none" stroke={accent} strokeWidth="52" />
            <path d="M-56 267Q300 145 656 267" fill="none" stroke={paper} strokeWidth="7" opacity=".8" />
            <path d="M-34 354Q300 252 634 354M-10 438Q300 356 610 438" fill="none" stroke={accent} strokeWidth="8" opacity=".5" />
            <path d="M40 215Q88 188 138 191M456 187Q500 170 548 181" fill="none" stroke={paper} strokeWidth="12" strokeLinecap="round" opacity=".75" />
          </>
        ) : sceneIndex === 1 ? (
          <>
            <path d="M164 205H436L407 430Q300 504 193 430Z" fill={fill} />
            <ellipse cx="300" cy="207" rx="136" ry="42" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".2"} />
            <path d="M164 205Q300 254 436 205M180 280Q300 323 420 280M198 388Q300 432 402 388" fill="none" stroke={accent} strokeWidth="11" />
            <path d="M196 219Q300 253 404 219" fill="none" stroke={ink} strokeWidth="8" />
            <path d="M260 165Q300 144 340 165" fill="none" stroke={accent} strokeWidth="8" />
          </>
        ) : sceneIndex === 2 ? (
          <>
            <ellipse cx="300" cy="466" rx="206" ry="35" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".2"} />
            <path d="M118 284Q300 420 482 284L448 432Q300 510 152 432Z" fill={fill} />
            <ellipse cx="300" cy="284" rx="182" ry="53" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".2"} />
            <path d="M118 284Q300 365 482 284M151 352Q300 414 449 352M179 412Q300 459 421 412" fill="none" stroke={accent} strokeWidth="11" />
            <path d="M300 288Q321 282 338 292" fill="none" stroke={ink} strokeWidth="6" opacity=".24" />
          </>
        ) : sceneIndex === 3 ? (
          <>
            <ellipse cx="300" cy="474" rx="190" ry="28" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".18"} />
            <path d="M160 302Q300 352 440 302L414 421Q300 490 186 421Z" fill={fill} />
            <ellipse cx="300" cy="302" rx="140" ry="43" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".2"} />
            <path d="M160 302Q300 366 440 302M182 365Q300 414 418 365M204 421Q300 460 396 421" fill="none" stroke={accent} strokeWidth="10" />
            <path d="M198 296Q300 326 402 296" fill="none" stroke={ink} strokeWidth="7" opacity=".45" />
            <circle cx="118" cy="192" r="22" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".2"} />
            <path d="M468 190L478 168L488 190L510 200L488 210L478 232L468 210L446 200Z" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".42"} stroke={accent} strokeWidth="5" />
          </>
        ) : (
          <>
            <ellipse cx="300" cy="455" rx="214" ry="32" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".2"} />
            <ellipse cx="300" cy="315" rx="202" ry="142" fill={fill} />
            <ellipse cx="300" cy="295" rx="202" ry="124" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".22"} />
            <ellipse cx="300" cy="295" rx="148" ry="88" fill={fill} />
            <ellipse cx="300" cy="295" rx="106" ry="58" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".22"} />
            <path d="M108 294Q300 378 492 294M166 252Q300 312 434 252" fill="none" stroke={ink} strokeWidth="7" opacity=".5" />
          </>
        )}
      </>
    );
  else if (subject === "coffee")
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
    shape = serumBottle ? (
      <>
        {sceneIndex === 0 && (
          <circle
            cx="300"
            cy="312"
            r="236"
            fill={outline ? "none" : accent}
            fillOpacity={outline ? 1 : ".1"}
            stroke={accent}
            strokeWidth="5"
            strokeDasharray="3 14"
          />
        )}
        {sceneIndex === 2 && (
          <>
            <path d="M102 456H498" fill="none" stroke={accent} strokeWidth="12" />
            <path d="M130 456Q300 390 470 456" fill="none" stroke={ink} strokeWidth="5" opacity=".45" />
            <path d="M435 115A44 44 0 1 0 485 177A52 52 0 1 1 435 115Z" fill={outline ? "none" : accent} stroke={ink} strokeWidth="5" />
            <circle cx="400" cy="174" r="7" fill={accent} />
            <circle cx="477" cy="223" r="5" fill={accent} />
          </>
        )}
        <g transform={sceneIndex === 1 ? "rotate(-9 300 330) translate(0 12)" : undefined}>
          <rect x="174" y="195" width="252" height="288" rx="48" fill={outline ? "none" : paper} stroke={ink} strokeWidth="10" />
          <rect x="238" y="148" width="124" height="58" rx="13" fill={outline ? "none" : accent} stroke={ink} strokeWidth="8" />
          <rect x="265" y="90" width="70" height="65" rx="12" fill={outline ? "none" : ink} stroke={ink} strokeWidth="7" />
          <path d="M298 105V340" fill="none" stroke={outline ? ink : paper} strokeWidth="8" strokeLinecap="round" />
          <path d="M211 260H389V390H211Z" fill={outline ? "none" : accent} fillOpacity={outline ? 0 : ".48"} stroke={ink} strokeWidth="5" />
          <path d="M237 292H362M237 320H342M237 351H365" fill="none" stroke={ink} strokeWidth="5" opacity=".55" />
          {sceneIndex === 2 && <ellipse cx="300" cy="500" rx="165" ry="22" fill={accent} opacity=".22" />}
        </g>
        {sceneIndex === 1 && (
          <g fill="none" stroke={accent} strokeLinecap="round">
            <path d="M410 190C410 220 385 233 385 253" strokeWidth="8" />
            <path d="M385 253C370 269 375 291 391 299C407 291 412 269 385 253Z" fill={accent} fillOpacity=".36" strokeWidth="5" />
            <circle cx="155" cy="180" r="18" strokeWidth="6" />
            <circle cx="447" cy="365" r="10" fill={accent} strokeWidth="4" />
          </g>
        )}
      </>
    ) : (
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
          fillOpacity={outline ? 0 : ".22"}
        />
        <g fill="none" stroke={outline ? ink : paper} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round">
          {sceneIndex === 0 ? (
            <>
              <circle cx="300" cy="262" r="48" fill={outline ? "none" : accent} stroke={outline ? ink : paper} strokeWidth="7" />
              <circle cx="300" cy="262" r="13" fill={outline ? ink : paper} stroke="none" />
              <path d="M300 322V370M232 397Q300 354 368 397" strokeWidth="7" />
              <circle cx="231" cy="398" r="8" fill={accent} stroke="none" />
              <circle cx="369" cy="398" r="8" fill={accent} stroke="none" />
            </>
          ) : sceneIndex === 1 ? (
            <>
              <path d="M222 300C246 218 352 218 378 300C402 378 298 398 248 362" strokeWidth="8" />
              <circle cx="222" cy="300" r="22" fill={outline ? "none" : paper} stroke={accent} strokeWidth="8" />
              <circle cx="378" cy="300" r="22" fill={outline ? "none" : accent} stroke={outline ? ink : paper} strokeWidth="7" />
              <circle cx="248" cy="362" r="22" fill={outline ? "none" : paper} stroke={accent} strokeWidth="8" />
              <path d="M222 300H272M328 300H378M248 362H356" strokeWidth="7" opacity=".68" />
            </>
          ) : sceneIndex === 2 ? (
            <>
              <rect x="205" y="145" width="190" height="62" rx="12" fill={outline ? "none" : accent} stroke={outline ? ink : paper} strokeWidth="6" />
              <rect x="205" y="245" width="190" height="62" rx="12" fill={outline ? "none" : paper} stroke={outline ? ink : paper} strokeWidth="6" />
              <rect x="205" y="345" width="190" height="62" rx="12" fill={outline ? "none" : accent} fillOpacity={outline ? 1 : ".52"} stroke={outline ? ink : paper} strokeWidth="6" />
              <path d="M232 176H258M278 176H362M232 276H258M278 276H362M232 376H258M278 376H362" strokeWidth="7" />
              <circle cx="235" cy="176" r="8" fill={outline ? ink : paper} stroke="none" />
              <circle cx="235" cy="276" r="8" fill={accent} stroke="none" />
              <circle cx="235" cy="376" r="8" fill={outline ? ink : paper} stroke="none" />
            </>
          ) : sceneIndex === 3 ? (
            <>
              <circle cx="300" cy="275" r="42" fill={outline ? "none" : accent} stroke={outline ? ink : paper} strokeWidth="7" />
              <circle cx="235" cy="190" r="25" fill={outline ? "none" : paper} stroke={outline ? ink : paper} strokeWidth="7" />
              <circle cx="366" cy="190" r="25" fill={outline ? "none" : paper} stroke={outline ? ink : paper} strokeWidth="7" />
              <circle cx="235" cy="360" r="25" fill={outline ? "none" : paper} stroke={outline ? ink : paper} strokeWidth="7" />
              <circle cx="366" cy="360" r="25" fill={outline ? "none" : paper} stroke={outline ? ink : paper} strokeWidth="7" />
              <path d="M278 241L250 211M322 241L350 211M278 309L250 340M322 309L350 340" strokeWidth="8" />
              <path d="M218 418H382M245 440H355" strokeWidth="7" opacity=".65" />
            </>
          ) : (
            <>
              <rect x="212" y="178" width="176" height="202" rx="24" fill={outline ? "none" : paper} stroke={outline ? ink : paper} strokeWidth="7" />
              <path d="M238 220H352M238 250H329" stroke={outline ? ink : accent} strokeWidth="7" />
              <path d="M236 304H364" stroke={outline ? ink : accent} strokeWidth="9" />
              <path d="M253 344H320" stroke={outline ? ink : accent} strokeWidth="7" />
              <path d="M342 336L361 355L399 311" stroke={accent} strokeWidth="14" />
              <path d="M270 412H330M218 435H382" strokeWidth="7" opacity=".68" />
            </>
          )}
          <path d="M235 515H365M240 72H360" />
        </g>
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
    shape = (
      <BreadStoryObject
        sceneIndex={sceneIndex}
        accent={accent}
        paper={paper}
        ink={ink}
        outline={outline}
      />
    );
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
      {approach === "environmental" && (
        <EnvironmentalBackdrop
          subject={subject}
          scene={scene}
          sceneIndex={sceneIndex}
          accent={accent}
          paper={paper}
          ink={ink}
        />
      )}
      {shape}
    </g>
  );
}
export function CarouselDirectionArtwork({
  subject,
  scene,
  sceneIndex,
  approach,
  motif,
  accent,
  paper,
  ink,
  outline = false,
  artwork,
  figures,
  style,
}: {
  subject: CarouselPlan["subject"];
  scene: string;
  sceneIndex: number;
  approach: "product" | "symbolic" | "environmental";
  motif: string;
  accent: string;
  paper: string;
  ink: string;
  outline?: boolean;
  artwork?: CarouselArtPath[];
  figures?: CarouselFigure[];
  style?: CarouselStyle;
}) {
  return (
    <svg width="600" height="600" viewBox="0 0 600 600" aria-hidden="true">
      {artwork ? <SceneArtwork paths={artwork} figures={figures} ink={ink} paper={paper} accent={accent} style={style} /> : <GraphicObject
        subject={subject}
        scene={scene}
        sceneIndex={sceneIndex}
        approach={approach}
        motif={motif}
        accent={accent}
        paper={paper}
        ink={ink}
        outline={outline}
      />}
    </svg>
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
  const selectedDirection = plan.creativeDirections?.find(
    (direction) => direction.id === plan.selectedDirectionId,
  );
  const directionScene = selectedDirection?.scenes[index];
  const sceneDescription =
    directionScene?.visualDescription?.trim() ||
    c.visualDescription?.trim() ||
    c.imagePrompt?.trim() ||
    `${c.headline}. ${c.description}`;
  const productSceneDescription = `${sceneDescription} ${c.headline} ${c.description} ${plan.title}`;
  const serumProduct =
    plan.subject === "bottle" &&
    /serum|skincare|skin care|dropper|essence/i.test(productSceneDescription);
  const visualApproach = selectedDirection?.visualApproach || "product";
  const designSeed = [
    plan.brandName,
    plan.title,
    plan.motif,
    plan.cards.map((card) => card.headline).join("|"),
  ].join("|");
  const background = carouselCardBackground(brand, plan.style, index, visualApproach, designSeed),
    ink = contrastRatio(brand.ink, background) >= 4.5
      ? brand.ink
      : inkOn(background);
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
      data-carousel-style={plan.style}
      data-carousel-layout={l.variant}
      data-carousel-approach={visualApproach}
      data-carousel-surface={background}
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
      <CarouselSurface
        style={plan.style}
        width={l.width}
        height={l.height}
        index={index}
        background={background}
        ink={ink}
        accent={brand.accent}
        seed={`${designSeed}|${visualApproach}|${selectedDirection?.motif || plan.motif}`}
      />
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
          {directionScene?.artwork ? (
            <svg width={art.w} height={art.h} viewBox="0 0 600 600" preserveAspectRatio="xMidYMid meet">
              <SceneArtwork paths={directionScene.artwork} figures={directionScene.figures} ink={ink} paper={background} accent={brand.accent} style={plan.style} />
            </svg>
          ) : plan.style === "blueprint" || plan.style === "collage" ? (
            <svg width={art.w} height={art.h} viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice">
              <GraphicObject
                subject={plan.subject}
                scene={sceneDescription}
                sceneIndex={index}
                accent={brand.accent}
                paper={background}
                ink={ink}
                approach={visualApproach}
                motif={selectedDirection?.motif || plan.motif}
                outline={plan.style === "blueprint"}
              />
            </svg>
          ) : visualApproach !== "product" || /window|curtain|outside|garden|open air|desk|notebook|paper|pen|ink|worktable|cup|tea|teapot|saucer|steam/i.test(sceneDescription) || plan.subject === "tea" || plan.subject === "pottery" || plan.subject === "dish" || plan.subject === "lamp" || plan.subject === "flower" || plan.subject === "apparel" || plan.subject === "bicycle" ? (
            <svg width={art.w} height={art.h} viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice">
              <GraphicObject
                subject={plan.subject}
                scene={sceneDescription}
                sceneIndex={index}
                accent={brand.accent}
                paper={background}
                ink={ink}
                approach={visualApproach}
                motif={selectedDirection?.motif || plan.motif}
              />
            </svg>
          ) : serumProduct ? (
            <svg width={art.w} height={art.h} viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice">
              <GraphicObject
                subject={plan.subject}
                scene={productSceneDescription}
                sceneIndex={index}
                accent={brand.accent}
                paper={background}
                ink={ink}
                approach={visualApproach}
                motif={`${selectedDirection?.motif || plan.motif} ${plan.title}`}
              />
            </svg>
          ) : plan.subject === "bread" ? (
            <svg width={art.w} height={art.h} viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice">
              <BreadStoryObject
                sceneIndex={index}
                accent={brand.accent}
                paper={background}
                ink={ink}
                outline={false}
              />
            </svg>
          ) : (
            <g
              transform={`translate(${art.w * 0.03},0) rotate(${index % 2 ? 6 : -5},${art.w / 2},${art.h / 2})`}
            >
              <svg width={art.w * 0.94} height={art.h} viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice">
                <Illustration
                  subject={plan.subject || "abstract"}
                  accent={brand.accent}
                  ink={ink}
                  paper={background}
                  frame={index * 24}
                  progress={1}
                  id={`picture-${id}`}
                  sceneIndex={index}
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
        fontWeight={
          plan.style === "bold" || plan.style === "collage"
            ? 800
            : plan.style === "studio"
              ? 600
              : plan.style === "minimal"
                ? 500
                : 400
        }
        fontSize={l.size}
        letterSpacing={
          plan.style === "blueprint"
            ? 0
            : plan.style === "minimal"
              ? -0.5
              : plan.style === "bold" || plan.style === "collage"
                ? -3
                : -2
        }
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
    </svg>
  );
}
