/** Shared by the static tile baker and the character workbench. */
export const CHARACTER_HEIGHT = 124;
export const FOOT_ANCHOR = { x: 0.5, y: 0.96 } as const;

/** Older packs used a per-sprite 124px height. New packs share a standing reference. */
export function characterScale(spriteHeight: number, referenceHeight?: number) {
  return CHARACTER_HEIGHT / (referenceHeight ?? (spriteHeight * FOOT_ANCHOR.y));
}
const PALETTE = [
  [75, 0.22], [44, 0.56], [319, 0.24], [211, 0.29], [12, 0.45],
  [33, 0.33], [179, 0.20], [261, 0.24], [101, 0.17], [222, 0.39, -0.17],
] as const;
const ECHOES = ['#E63946', '#FFD166', '#FFFFFF'] as const;

type Canvas = HTMLCanvasElement | OffscreenCanvas;
type Bitmap = CanvasImageSource & { width: number; height: number };

export function seedRoll(seed: number, salt: number) {
  let value = (seed ^ salt) >>> 0;
  value = Math.imul(value ^ (value >>> 16), 0x7feb352d);
  value = Math.imul(value ^ (value >>> 15), 0x846ca68b);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
}

export function variantForSeed(seed: number) {
  const palette = Math.floor(seedRoll(seed, 0xb5297a4d) * PALETTE.length);
  const camouflage = seedRoll(seed, 0x19a3de47) < 0.05
    ? ECHOES[Math.floor(seedRoll(seed, 0xc109d3a2) * ECHOES.length)]
    : undefined;
  return { palette, camouflage, flip: seedRoll(seed, 0x41c64e6d) < 0.5 };
}

function makeCanvas(width: number, height: number): Canvas {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(width, height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function context(canvas: Canvas) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Character sprites require a 2D canvas.');
  return ctx;
}

function hsl(r: number, g: number, b: number) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const delta = max - min, light = (max + min) / 2;
  if (!delta) return [0, 0, light];
  const turn = max === r ? (g - b) / delta : max === g ? 2 + (b - r) / delta : 4 + (r - g) / delta;
  return [(turn * 60 + 360) % 360, delta / (1 - Math.abs(2 * light - 1)), light];
}

function channel(hue: number, saturation: number, light: number, offset: number) {
  const phase = (offset + hue / 30) % 12;
  const amplitude = saturation * Math.min(light, 1 - light);
  return 255 * (light - amplitude * Math.max(-1, Math.min(phase - 3, 9 - phase, 1)));
}

export function shiftClothing(data: Uint8ClampedArray, width: number, height: number,
  variant: ReturnType<typeof variantForSeed>) {
  const echo = variant.camouflage;
  const editorial = PALETTE[variant.palette];
  const [hueTarget, saturationTarget, lightTarget] =
    echo === '#E63946' ? [356, 0.73, 0.56]
    : echo === '#FFD166' ? [42, 0.91, 0.7]
    : echo === '#FFFFFF' ? [47, 0.12, 0.94] : [editorial[0], editorial[1], 0];
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const y = Math.floor(i / 4 / width) / height;
    if (y < 0.24 || y > 0.92) continue; // head, hair and shoes
    const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (luminance < 0.22) continue;
    const [hue, saturation, light] = hsl(r, g, b);
    if (saturation < 0.095 || light > 0.91) continue; // paper, sclera and neutral trim
    const mustard = hue >= 38 && hue <= 58 && saturation > 0.45;
    // Combine a warm hue band with chroma to preserve muted peach/brown skin,
    // including shaded forearms and ink-adjacent antialiasing.
    const y601 = 0.299 * r + 0.587 * g + 0.114 * b;
    const cb = (b - y601) / 1.772;
    const cr = (r - y601) / 1.402;
    const skinSaturation = saturation <= 0.85 || (hue >= 13 && hue < 38 && light >= 0.56);
    if (!mustard && (hue <= 57 || hue >= 352) && skinSaturation
      && cb >= -0.28 && cb < 0.012 && cr >= 0.008 && cr <= 0.36) continue;

    // Keep the original light/dark folds and mix toward the wardrobe's assigned colour.
    const strength = mustard ? 1 : echo ? 0.93 : 0.68;
    const turn = ((hueTarget - hue + 540) % 360) - 180;
    const nextHue = (hue + turn * strength + 360) % 360;
    const nextSaturation = saturation + (saturationTarget - saturation) * strength;
    const nextLight = echo
      ? Math.min(0.97, Math.max(0.18, lightTarget + (light - 0.55) * 0.68))
      : Math.max(0.18, light + (mustard ? editorial[2] ?? 0 : 0));
    data[i] = channel(nextHue, nextSaturation, nextLight, 0);
    data[i + 1] = channel(nextHue, nextSaturation, nextLight, 8);
    data[i + 2] = channel(nextHue, nextSaturation, nextLight, 4);
  }
}

export function makeVariant(image: Bitmap, variant?: ReturnType<typeof variantForSeed>, submergedRatio = 0) {
  const canvas = makeCanvas(image.width, image.height);
  const ctx = context(canvas);
  ctx.drawImage(image, 0, 0);
  if (variant) {
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    shiftClothing(pixels.data, canvas.width, canvas.height, variant);
    ctx.putImageData(pixels, 0, 0);
  }
  if (submergedRatio > 0) {
    const y = (FOOT_ANCHOR.y - Math.min(submergedRatio, 0.65)) * canvas.height;
    ctx.clearRect(0, y, canvas.width, canvas.height - y);
    ctx.beginPath();
    ctx.ellipse(canvas.width / 2, y, canvas.width * 0.37, 4, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(140,200,220,0.35)';
    ctx.fill();
    ctx.strokeStyle = '#2C221E';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  return canvas;
}
