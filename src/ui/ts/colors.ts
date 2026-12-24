// Colour maths for own themes: WCAG contrast, sRGB mixing and the OKLCH formula (the published OKLab matrices).
const rgbOf = (h: string) => {
  const s = h.length === 4 ? h.replace(/[^#]/g, '$&$&') : h;
  return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
};
const hexOf = (v: number[]) =>
  '#' +
  v
    .map((x) =>
      Math.round(Math.max(0, Math.min(255, x)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
const lin = (x: number) => ((x /= 255) <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
const gam = (x: number) => 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.max(x, 0) ** (1 / 2.4) - 0.055);
const luminance = (h: string) => {
  const [r, g, b] = rgbOf(h).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export function contrastOf(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

export const mixHex = (a: string, b: string, share: number) => {
  const q = rgbOf(b);
  return hexOf(rgbOf(a).map((x, i) => x + (q[i] - x) * share));
};

function lchOf(h: string) {
  const [r, g, b] = rgbOf(h).map(lin),
    l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
    m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
    s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b),
    a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    c = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, C: Math.hypot(a, c), h: Math.atan2(c, a) };
}

// C is lowered until the colour fits the screen's range, then clipped
function toHex(L: number, C: number, h: number) {
  for (;;) {
    const a = C * Math.cos(h),
      b = C * Math.sin(h),
      l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3,
      m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3,
      s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3,
      v = [
        4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
        -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
      ];
    if (C <= 0 || v.every((x) => x >= -0.0005 && x <= 1.0005)) return hexOf(v.map(gam));
    C = Math.max(0, C - 0.002);
  }
}

// away from the background in steps of 0.01 until the contrast is reached (or black / white is)
function awayFrom(bg: string, up: boolean, l: number, C: number, h: number, min: number) {
  let x = toHex(l, C, h);
  while (contrastOf(x, bg) < min && l > 0 && l < 1) x = toHex((l += up ? 0.01 : -0.01), C, h);
  return x;
}

export function ownColors(o: { color: string; dark: boolean; tint: number; brightness: number }) {
  const p = lchOf(o.color),
    t = o.tint / 100,
    b = o.brightness / 100,
    k = Math.min(1, p.C / 0.08),
    d = o.dark,
    L = d ? 0.235 + 0.115 * b : 0.865 + 0.085 * b,
    c = (d ? 0.054 : 0.036) * t * k,
    h = p.h,
    bg = toHex(L, c, h),
    away = (l: number, C: number, min: number) => awayFrom(bg, d, l, C, h, min);
  return [
    bg,
    toHex(Math.min(1, L + (d ? 0.05 : 0.065)), (d ? 1.1 : 0.35) * c, h),
    toHex(L - (d ? 0.05 : 0.09), (d ? 0.85 : 1.5) * c, h),
    away(d ? 0.89 : 0.39, 0.02 * k, 7.1),
    away(d ? 0.71 : 0.5, 0.02 * k, 4.6),
    toHex(L + (d ? 0.07 : -0.04), 1.15 * c, h),
    away(Math.max(d ? 0.65 : 0.45, Math.min(d ? 0.85 : 0.68, p.L)), p.C, d ? 3 : 1.8),
  ];
}

// Contrast of text and of grey text on the surfaces of the styles; r is always a theme's 7 colours (THEMES in boot.ts)
const LIMITS: [number, number] = [7, 4.5];
// A style's surface: the background with as much of another colour as the text allows
export function surfaceOf(r: string[], toward: string, most: number) {
  for (let share = most; share > 0.001; share -= 0.05) {
    const c = mixHex(r[0], toward, share);
    if (contrastOf(r[3], c) >= LIMITS[0] && contrastOf(r[4], c) >= LIMITS[1]) return c;
  }
  return r[0];
}
// A card in a colour of its own: 35 % of it, less when no text could be read on it. The theme's texts move away from the card as far as needed.
export function tintedCard(r: string[], surface: string, color: string, limits = LIMITS) {
  const up = luminance(r[3]) > luminance(r[0]),
    text = (c: string, card: string, min: number) => {
      const p = lchOf(c);
      return contrastOf(c, card) >= min ? c : awayFrom(card, up, p.L, p.C, p.h, min);
    };
  for (let share = 35; ; share -= 5) {
    const card = mixHex(surface, color, share / 100),
      t = { card, text: text(r[3], card, limits[0]), muted: text(r[4], card, limits[1]) };
    if (!share || (contrastOf(t.text, card) >= limits[0] && contrastOf(t.muted, card) >= limits[1])) return t;
  }
}

// Cards over a picture: the smallest whole solid share (60 to 100) where text and grey text reach their limits over both ends of the picture
export function pictureSurface(r: string[], dark: string, light: string, limits: [number, number] = [4.5, 4.5]) {
  const muted = mixHex(r[4], r[3], 0.5);
  let solid = 60;
  while (
    solid < 100 &&
    [dark, light].some((p) => [r[3], muted].some((t, i) => contrastOf(mixHex(p, r[0], solid / 100), t) < limits[i]))
  )
    solid++;
  return { solid, muted };
}
