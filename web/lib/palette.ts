import type {UserAsset} from "./assets";

type RGB = readonly [number, number, number];

export type DetectedPalette = {
  ground: string;
  ink: string;
  muted: string;
  accent: string;
  line: string;
  warn: string;
  stop: string;
};

const clampByte = (value: number) => Math.max(0, Math.min(255, Math.round(value)));
const toHex = ([r, g, b]: RGB) =>
  `#${[r, g, b].map((value) => clampByte(value).toString(16).padStart(2, "0")).join("")}`;
const mix = (a: RGB, b: RGB, amount: number): RGB => [
  a[0] + (b[0] - a[0]) * amount,
  a[1] + (b[1] - a[1]) * amount,
  a[2] + (b[2] - a[2]) * amount,
];
const lightness = ([r, g, b]: RGB) => (Math.max(r, g, b) + Math.min(r, g, b)) / 510;
const saturation = ([r, g, b]: RGB) => {
  const high = Math.max(r, g, b);
  const low = Math.min(r, g, b);
  return high === low ? 0 : (high - low) / (255 - Math.abs(high + low - 255));
};

const loadImage = (dataUrl: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("The logo could not be read."));
    image.src = dataUrl;
  });

/**
 * Turns a logo into semantic brand roles, not a bag of arbitrary swatches.
 * The surface is deliberately dark-first because it is the most dependable
 * starting point for cinematic work; every role remains editable afterwards.
 */
export const detectPalette = async (asset: UserAsset): Promise<DetectedPalette> => {
  const image = await loadImage(asset.dataUrl);
  const canvas = document.createElement("canvas");
  const size = 96;
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d", {willReadFrequently: true});
  if (!context) throw new Error("This browser cannot inspect logo colours.");
  context.clearRect(0, 0, size, size);
  const scale = Math.min(size / image.naturalWidth, size / image.naturalHeight);
  const width = Math.max(1, image.naturalWidth * scale);
  const height = Math.max(1, image.naturalHeight * scale);
  context.drawImage(image, (size - width) / 2, (size - height) / 2, width, height);

  const pixels = context.getImageData(0, 0, size, size).data;
  const buckets = new Map<string, {rgb: RGB; count: number}>();
  for (let index = 0; index < pixels.length; index += 4) {
    if (pixels[index + 3] < 96) continue;
    const rgb: RGB = [pixels[index], pixels[index + 1], pixels[index + 2]];
    const lum = lightness(rgb);
    // Transparent logos are ideal; for flattened files, ignore likely white or
    // black canvas pixels so the mark rather than its export background wins.
    if (lum > 0.975 || lum < 0.025) continue;
    const quantized: RGB = rgb.map((value) => Math.min(255, Math.round(value / 24) * 24)) as unknown as RGB;
    const key = quantized.join(",");
    const prior = buckets.get(key);
    buckets.set(key, {rgb: quantized, count: (prior?.count ?? 0) + 1});
  }

  const colours = [...buckets.values()];
  // A genuinely monochrome logo has no honest hue to infer. Use a restrained
  // warm neutral rather than inventing a loud brand colour.
  const fallback: RGB = [224, 220, 210];
  const accent = colours
    .filter(({rgb}) => lightness(rgb) > 0.1 && lightness(rgb) < 0.88)
    .sort((a, b) =>
      b.count * (0.4 + saturation(b.rgb) * 2.6) -
      a.count * (0.4 + saturation(a.rgb) * 2.6),
    )[0]?.rgb ?? fallback;

  const black: RGB = [7, 10, 14];
  const white: RGB = [248, 247, 244];
  const ground = mix(black, accent, 0.13);
  return {
    ground: toHex(ground),
    ink: toHex(white),
    muted: toHex(mix(ground, white, 0.6)),
    accent: toHex(accent),
    line: toHex(mix(ground, white, 0.17)),
    warn: "#e6a23c",
    stop: "#e5484d",
  };
};
