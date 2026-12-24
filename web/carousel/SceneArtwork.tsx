import { useId } from "react";
import type { CarouselArtColor, CarouselArtPath, CarouselFigure, CarouselStyle } from "../lib/carousel";
import { artworkPathBounds } from "../lib/carousel-artwork";

/** Draw validated, editable paths in the same coordinate space as the built-in art. */
export function SceneArtwork({ paths, figures = [], ink, paper, accent, style = "studio" }: {
  paths: CarouselArtPath[];
  figures?: CarouselFigure[];
  ink: string;
  paper: string;
  accent: string;
  style?: CarouselStyle;
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const shaded = style === "studio" || style === "editorial" || style === "minimal";
  const colors: Record<CarouselArtColor, string> = {
    ink, paper: shaded ? `url(#${id}-paper)` : paper,
    accent: shaded ? `url(#${id}-accent)` : accent, none: "none",
  };
  const bounds = paths.map(([d]) => artworkPathBounds(d)).filter((b): b is [number, number, number, number] => Boolean(b));
  for (const figure of figures) bounds.push([figure.x - 60 * figure.scale, figure.y, figure.x + 60 * figure.scale, figure.y + 220 * figure.scale]);
  const left = Math.min(...bounds.map((b) => b[0])), top = Math.min(...bounds.map((b) => b[1]));
  const right = Math.max(...bounds.map((b) => b[2])), bottom = Math.max(...bounds.map((b) => b[3]));
  const size = Math.max(right - left, bottom - top, 40) * 1.16;
  const viewBox = Number.isFinite(size)
    ? `${(left + right - size) / 2} ${(top + bottom - size) / 2} ${size} ${size}`
    : "0 0 600 600";
  return (
    <svg width="600" height="600" viewBox={viewBox}>
    {shaded && <defs>
      <linearGradient id={`${id}-paper`} x1="0" y1="0" x2="1" y2="1">
        <stop stopColor={paper} />
        <stop offset=".55" stopColor={paper} />
        <stop offset="1" stopColor={ink} stopOpacity=".22" />
      </linearGradient>
      <linearGradient id={`${id}-accent`} x1="0" y1="0" x2="1" y2="1">
        <stop stopColor={accent} />
        <stop offset="1" stopColor={ink} stopOpacity=".8" />
      </linearGradient>
    </defs>}
    <g strokeLinecap="round" strokeLinejoin="round">
      {paths.map(([d, fill, stroke, width], index) => (
        <path key={index} d={d} fill={colors[fill]} stroke={colors[stroke || "none"]} strokeWidth={width || 4} />
      ))}
      {figures.map((figure, index) => {
        const shirt = colors[figure.clothing], s = figure.scale;
        const legs = figure.pose === "seated"
          ? "M47 132L45 168L20 190L13 190M73 132L76 168L103 190L111 190"
          : figure.pose === "walking"
            ? "M47 132L39 173L17 201M73 132L82 168L103 193"
            : "M47 132L44 182L33 207M73 132L77 182L89 207";
        const arms = figure.pose === "pointing"
          ? "M38 75L25 102L12 101M82 74L101 54L115 45"
          : figure.pose === "seated"
            ? "M39 76L34 102L56 116M81 76L88 99L105 105"
            : "M38 76L23 104L22 125M82 76L97 104L98 125";
        return <g key={index} transform={`translate(${figure.x - 60 * s} ${figure.y}) scale(${s})`}>
          <g transform={figure.facing === "left" ? "translate(120 0) scale(-1 1)" : undefined} stroke={ink} strokeLinecap="round" strokeLinejoin="round" strokeWidth="5">
            {figure.pose === "seated" && <path d="M8 166H111M19 166V204M104 166V204" fill="none" stroke={accent} strokeWidth="7" />}
            <path d={legs} fill="none" stroke={ink} strokeWidth="9" />
            <path d={arms} fill="none" stroke={paper} strokeWidth="13" />
            <path d={arms} fill="none" stroke={ink} strokeWidth="3" />
            <path d="M40 67Q60 58 80 67L86 126Q60 143 35 126Z" fill={shirt} />
            <circle cx="61" cy="36" r="19" fill={paper} />
            <path d="M42 34Q39 8 63 9Q84 12 80 37L73 27Q59 31 44 28Z" fill={ink} stroke="none" />
            <path d="M62 39L69 43L62 46M55 54Q62 58 68 53" fill="none" stroke={ink} strokeWidth="2" />
            <circle cx="111" cy="45" r="5" fill={accent} stroke={ink} strokeWidth="2" />
            {figure.pose !== "pointing" && <><circle cx="21" cy="126" r="6" fill={paper} /><circle cx="99" cy="126" r="6" fill={paper} /></>}
          </g>
        </g>;
      })}
    </g>
    </svg>
  );
}
