// Bounds include control points, so curves and strokes have room to breathe.
// Return null for incomplete or unsupported path data.
export function artworkPathBounds(path: string): [number, number, number, number] | null {
  const tokens = path.match(/[MmZzLlHhVvCcSsQqTtAa]|[-+]?(?:\d*\.\d+|\d+\.?\d*)/g) || [];
  const sizes: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7 };
  let i = 0, command = "", x = 0, y = 0, startX = 0, startY = 0;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const point = (px: number, py: number) => {
    minX = Math.min(minX, px); minY = Math.min(minY, py);
    maxX = Math.max(maxX, px); maxY = Math.max(maxY, py);
  };
  while (i < tokens.length) {
    if (/^[a-z]$/i.test(tokens[i])) {
      command = tokens[i++];
      if (command.toUpperCase() === "Z") {
        x = startX; y = startY; point(x, y); command = ""; continue;
      }
    }
    const upper = command.toUpperCase(), size = sizes[upper];
    if (!size || i + size > tokens.length || tokens.slice(i, i + size).some((v) => /^[a-z]$/i.test(v))) return null;
    const values = tokens.slice(i, i + size).map(Number); i += size;
    const relative = command !== upper, originX = relative ? x : 0, originY = relative ? y : 0;
    if (upper === "H") { x = originX + values[0]; point(x, y); }
    else if (upper === "V") { y = originY + values[0]; point(x, y); }
    else if (upper === "A") {
      if (values[0] < 0 || values[1] < 0 || ![0, 1].includes(values[3]) || ![0, 1].includes(values[4])) return null;
      const nextX = originX + values[5], nextY = originY + values[6];
      point(x - values[0], y - values[1]); point(x + values[0], y + values[1]);
      point(nextX - values[0], nextY - values[1]); point(nextX + values[0], nextY + values[1]);
      x = nextX; y = nextY;
    } else {
      for (let n = 0; n < values.length; n += 2) point(originX + values[n], originY + values[n + 1]);
      x = originX + values[values.length - 2]; y = originY + values[values.length - 1];
      if (upper === "M") { startX = x; startY = y; command = relative ? "l" : "L"; }
    }
  }
  return Number.isFinite(minX) ? [minX, minY, maxX, maxY] : null;
}
