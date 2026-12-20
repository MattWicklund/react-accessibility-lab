type RGB = [number, number, number];

const parseOpaqueColor = (color: string): RGB | null => {
  const hex = color.trim().match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    return [
      parseInt(hex[1].slice(0, 2), 16),
      parseInt(hex[1].slice(2, 4), 16),
      parseInt(hex[1].slice(4, 6), 16),
    ];
  }

  // getComputedStyle serializes opaque sRGB colors as rgb() or rgba(..., 1).
  const rgb = color
    .trim()
    .match(/^rgb(a)?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(1(?:\.0+)?))?\s*\)$/i);
  if (!rgb || Boolean(rgb[1]) !== Boolean(rgb[5])) return null;
  const channels: RGB = [Number(rgb[2]), Number(rgb[3]), Number(rgb[4])];
  return channels.every((channel) => channel >= 0 && channel <= 255) ? channels : null;
};

const relativeLuminance = (channels: RGB) => {
  const [red, green, blue] = channels.map((channel) => {
    const srgb = channel / 255;
    return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

/** WCAG relative luminance contrast for two opaque sRGB colors. */
export const calculateContrastRatio = (foreground: string, background: string): number | null => {
  const text = parseOpaqueColor(foreground);
  const surface = parseOpaqueColor(background);
  if (!text || !surface) return null;

  const first = relativeLuminance(text);
  const second = relativeLuminance(surface);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
};

export const getTextContrastThresholds = (fontSizePx: number, fontWeight: number) => {
  // 18pt regular or 14pt bold; CSS uses 96px per inch and 72pt per inch.
  const large = fontSizePx >= 24 || (fontSizePx >= (14 * 96) / 72 && fontWeight >= 700);
  return { large, aa: large ? 3 : 4.5, aaa: large ? 4.5 : 7 };
};

export const evaluateTextContrast = (
  foreground: string,
  background: string,
  fontSizePx: number,
  fontWeight: number,
) => {
  const ratio = calculateContrastRatio(foreground, background);
  if (
    ratio === null ||
    !Number.isFinite(fontSizePx) ||
    fontSizePx <= 0 ||
    !Number.isFinite(fontWeight)
  ) {
    return null;
  }

  const thresholds = getTextContrastThresholds(fontSizePx, fontWeight);
  return {
    ratio,
    ...thresholds,
    // Never round a ratio before comparing it with a conformance threshold.
    passesAA: ratio >= thresholds.aa,
    passesAAA: ratio >= thresholds.aaa,
  };
};
