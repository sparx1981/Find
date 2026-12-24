/** Shared by the static tile baker and the character workbench. */
export const CHARACTER_HEIGHT = 124;
export const FOOT_ANCHOR = { x: 0.5, y: 0.96 } as const;
export const crowdScale = (roll: number) => 0.95 + 0.1 * roll;

/** Older packs used a per-sprite 124px height. New packs share a standing reference. */
export function characterScale(spriteHeight: number, referenceHeight?: number) {
  return CHARACTER_HEIGHT / (referenceHeight ?? (spriteHeight * FOOT_ANCHOR.y));
}
/**
 * Clothing colours per level. `tops` dress the upper body, `bottoms` the legs.
 * Every outfit pairs one of each, so a figure is never a single colour head to toe.
 */
interface Wardrobe { tops: readonly number[]; bottoms: readonly number[] }
const DENIM = 0x4a6fa0, CHARCOAL = 0x4b5160, STONE = 0xcdbb98, NAVY = 0x33466f;
const EVERYDAY: Wardrobe = {
  tops: [0xe2574c, 0x3d8fc4, 0xf2bd3d, 0x4fa46a, 0xe58ab0, 0x7a68b8, 0xf08a3c, 0x49b3ae],
  bottoms: [DENIM, CHARCOAL, STONE, 0x7b9bc4, 0x6d8c5b],
};
const WARDROBES: Readonly<Record<string, Wardrobe>> = {
  everyday: EVERYDAY,
  office: { tops: [0x8fb8de, 0xf0f2f2, 0xd9566a, 0x5a7fb5, 0xf3c65a, 0x77b59a, 0xb79ad6, 0xf09a7a], bottoms: [NAVY, CHARCOAL, 0x7c8596, 0x5c6f96, STONE] },
  ikea: { tops: [0xf7cf3c, 0x2f77c2, 0xe9e7df, 0xe8695c, 0x6fb7d9, 0x59a87c, 0xf0a0a8, 0x3c9da0], bottoms: [DENIM, 0x84a9d1, CHARCOAL, STONE, 0x2f5c96] },
  festival: { tops: [0xf0528c, 0xffc531, 0x35b8b0, 0x8a5cc7, 0xff7f3f, 0x8bc94a, 0x3e9be0, 0xe8413f], bottoms: [DENIM, 0x86b1dc, 0xd96aa8, 0x5b9c63, 0xf0a63c] },
  portaloo: { tops: [0xf0528c, 0xffc531, 0x35b8b0, 0x8a5cc7, 0xff7f3f, 0x8bc94a, 0x3e9be0, 0xe8413f], bottoms: [DENIM, 0x86b1dc, 0xd96aa8, 0x5b9c63, 0xf0a63c] },
  airport: { tops: [0xff8f5a, 0x37a9c9, 0xf7d05a, 0xe7587a, 0x5b86cc, 0x7cc08a, 0xf5f0e4, 0xa47ccc], bottoms: [STONE, DENIM, 0x86b1dc, CHARCOAL, 0xe7d3a4] },
  'black-friday': { tops: [0xe33d3d, 0x3575b8, 0xf6bf32, 0x35a07c, 0xe86f9e, 0x7d5fb5, 0xf28436, 0x5cb5d6], bottoms: [DENIM, CHARCOAL, 0x7f97bd, NAVY, STONE] },
  christmas: { tops: [0xd4343c, 0x2f8f56, 0xf3ecdc, 0xe9b43a, 0x2f7d8f, 0xb8386a, 0x79b867, 0xe9695a], bottoms: [NAVY, 0x2f6e4c, CHARCOAL, 0xa63644, DENIM] },
  brunch: { tops: [0xf2a08c, 0x93c39a, 0xf6d06a, 0x85b9d8, 0xe37f9d, 0xb6a0d8, 0xf5f0e2, 0x4ea19a], bottoms: [DENIM, STONE, 0x8fb0d2, 0x7f9b6b, CHARCOAL] },
  panto: { tops: [0xd6308a, 0x7c3fb0, 0xf5c02f, 0x1fa39a, 0xe23b3b, 0x3f7fd0, 0xff8a3a, 0x6fbf4b], bottoms: [0x5b3d8f, 0x2f6fa8, 0xc23a5c, CHARCOAL, 0x2c8a74] },
  'waiting-room': { tops: [0x4fb5b0, 0x6ea6dd, 0xf0c04a, 0xe8788a, 0x9ed0b4, 0x5a7fc0, 0xf09a5c, 0xa892d2], bottoms: [0x4a9b9b, 0x5b8bc4, 0x8a94a6, DENIM, STONE] },
  'tech-party': { tops: [0xff5c8a, 0x26b3c9, 0xffc93a, 0x6d5bd0, 0xf27a3a, 0x55c487, 0xf2f3f5, 0x3f7fe0], bottoms: [CHARCOAL, DENIM, 0x5a5488, 0x8794ab, NAVY] },
  launderette: { tops: [0xf28fae, 0x74c4e2, 0xf8d45c, 0x7fcfa8, 0xef6f5a, 0x9a86d6, 0xf4f1ea, 0x3f94b8], bottoms: [DENIM, 0x8fb3dc, 0xe0a7bd, 0x71899f, STONE] },
  aquarium: { tops: [0xff7f5f, 0xffd04f, 0x2f9fd0, 0xef6b9a, 0x3cc0b0, 0xf4f4ee, 0x8d72cf, 0x9fd05c], bottoms: [STONE, DENIM, 0x7fb6dc, NAVY, 0x2f8e98] },
  wedding: { tops: [0xf0a3b8, 0xb9a2dc, 0x8fc6d8, 0xf5cf7c, 0xa4cfa6, 0xe8687f, 0x5f77b8, 0xf6b08c], bottoms: [NAVY, 0x7b86a4, 0xc98aa6, CHARCOAL, 0x8aa9cf] },
  supermarket: { tops: [0x57a84f, 0xe84a3f, 0xf7c234, 0x3f8fd0, 0xf08cae, 0xf28a35, 0x7f67bd, 0x43b0a6], bottoms: [DENIM, STONE, CHARCOAL, 0x7ea3cf, 0x7a5f96] },
  rail: { tops: [0x2f66b0, 0xe3463f, 0xf6c33b, 0x4f9d7a, 0xef8a4a, 0x8d6bb8, 0x6fb4d4, 0xe88aa2], bottoms: [NAVY, CHARCOAL, DENIM, STONE, 0x7886a0] },
  gallery: { tops: [0xe9423f, 0x2456a6, 0xf6c21f, 0xf3f1ea, 0x3b3f4c, 0xe576a4, 0x2f9f93, 0xf07f2f], bottoms: [0x3f4452, NAVY, 0xd8d2c2, 0xc23f4a, 0x4a72b0] },
  gym: { tops: [0xff5470, 0x2fc0c8, 0xd4e03a, 0x7a5fe0, 0xff8b33, 0x3f8ff0, 0xf4f4f4, 0x4fce7c], bottoms: [0x3f4456, 0x5b4fa0, 0x2f7f9f, 0xd84f86, 0x7f8797] },
  'car-boot': { tops: [0xe35b45, 0x4d9fd0, 0xf4c84a, 0x67ab5b, 0xe690a8, 0x8a74bc, 0xf0964a, 0x55b4a4], bottoms: [DENIM, 0x84a6cc, STONE, 0x7b9563, CHARCOAL] },
  tattoo: { tops: [0x3c4152, 0xd8324a, 0x2f9c9a, 0xf0b52f, 0x7b4fa8, 0xe86a9a, 0x3f73b8, 0xf0eee6], bottoms: [0x3b4050, DENIM, 0x7c3f58, 0x5f6b80, 0x4f7f6a] },
  spaceport: { tops: [0xf4f4f6, 0xff7f3a, 0x35b3d6, 0x9a63dc, 0xffd23f, 0x4ccf9c, 0xf0588c, 0x4a78e0], bottoms: [0xd5dae6, 0x5868a8, 0x46aebc, 0xf09a4a, 0x7f73b8] },
  bedtime: { tops: [0x9fb8ec, 0xf5a9bd, 0xf8dc86, 0xa6d8b8, 0xc3a6e8, 0x6f8fd4, 0xf5b58a, 0xf4f1f6], bottoms: [0x9fb8ec, 0xe79ab8, 0x8a9fd0, 0x9ccbb0, 0xb79adb] },
  'driving-test': { tops: [0xe84038, 0xf7c52f, 0x3f8ccc, 0x58a75a, 0xf0893a, 0xe787a6, 0x7b6cbc, 0xeef0f0], bottoms: [DENIM, CHARCOAL, STONE, 0x7f9cc4, NAVY] },
  'tax-deadline': { tops: [0xa8c8e6, 0xe25a50, 0xf3cb5a, 0x69a886, 0xe79fb4, 0x5877b0, 0x9683c0, 0xf0a060], bottoms: [NAVY, CHARCOAL, 0x8690a4, 0x5f7499, STONE] },
  'moving-day': { tops: [0xf28a30, 0x3f8ec6, 0xf6cb48, 0xdf5348, 0x5fae78, 0xe58cae, 0x7a70bc, 0x4fb3b8], bottoms: [DENIM, 0x7fa3cf, STONE, CHARCOAL, 0x6f8b5c] },
  'ferry-fiasco': { tops: [0xffcf33, 0xe8443e, 0x2f79bd, 0xf4f3ec, 0x35ac9f, 0xf58a42, 0xef8caa, 0x6f8fd8], bottoms: [NAVY, DENIM, STONE, 0x7fb0d6, CHARCOAL] },
  'pub-quiz': { tops: [0x2f7d57, 0xc9433c, 0xf0b63c, 0x3d6fa8, 0xefe6d2, 0x8f5aa0, 0xe88a4a, 0x5aa3a0], bottoms: [DENIM, 0x6b4a34, CHARCOAL, 0x7f8f5a, NAVY] },
  'hen-do': { tops: [0xff5fa2, 0xffd84a, 0x38bfc4, 0xff8a5c, 0xf6f2f4, 0xb06ad4, 0x4a9de8, 0xf53f6b], bottoms: [0x8ab6dd, 0xf6f2f4, 0xff9cc4, 0x3aa5a8, DENIM] },
  kebab: { tops: [0xf0562f, 0xffc533, 0x3f86c6, 0xe8e2d4, 0x5fae62, 0xd8447c, 0x7c68bd, 0x35a7a0], bottoms: [DENIM, CHARCOAL, 0x7f9cc4, 0x6d5a48, NAVY] },
  'speed-dating': { tops: [0xd93a5e, 0xf4a3b8, 0x35508f, 0xf3e3cf, 0x7e3f78, 0x4f9c94, 0xe9b44c, 0x9fb7dd], bottoms: [NAVY, CHARCOAL, 0x8a5a72, STONE, 0x4f6a92] },
  'club-toilets': { tops: [0xf03fa0, 0x3fd0d8, 0xb8e04a, 0x8f5cf0, 0xff8a3f, 0xf2f0f6, 0x3f86f0, 0xffd23f], bottoms: [0x3b4050, DENIM, 0x6b4fa0, 0xd84f96, 0x7f8797] },
  karaoke: { tops: [0xe93f8a, 0x7d4fd0, 0xf5c23c, 0x2fb5c4, 0xf07a3a, 0xf0ecf4, 0x4f7fe8, 0x5fc07a], bottoms: [0x40445a, DENIM, 0x7a3f78, 0x4f6fae, CHARCOAL] },
  casino: { tops: [0xb92f3c, 0x23744f, 0xe5b23a, 0xf1e9da, 0x3f4f8f, 0x8f3f78, 0xe27a46, 0x5f9fa8], bottoms: [CHARCOAL, NAVY, 0x6f3b3f, 0x5b6470, 0x8a7a55] },
  halloween: { tops: [0xf5822a, 0x7b4fb8, 0x6cbf4a, 0xf1ecdf, 0xd6383f, 0x3f4a63, 0xf4c63a, 0x46a9a6], bottoms: [0x3b3f50, 0x5f4a8a, 0x7a5a3f, 0x4f7a4a, DENIM] },
  bingo: { tops: [0xbfa0e6, 0x35bfc0, 0xff7f70, 0xf8dc63, 0x4f6fb8, 0xf39cc0, 0x79c48a, 0xf5efe4], bottoms: [NAVY, 0x8fa5c4, 0xb58fae, STONE, 0x5f7f78] },
  'walk-of-shame': { tops: [0xc9ced8, 0x8c4f8c, 0x86c0ec, 0xe8b23c, 0xf4f1ea, 0xe56a5c, 0x5f9f78, 0x5470a8], bottoms: [DENIM, CHARCOAL, 0x93a6bf, 0x7a6a58, NAVY] },
};
const OUTFITS = 10;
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
  const palette = Math.floor(seedRoll(seed, 0xb5297a4d) * OUTFITS);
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

type Swatch = readonly number[];
const swatch = (rgb: number): Swatch => hsl((rgb >> 16) / 255, (rgb >> 8 & 255) / 255, (rgb & 255) / 255);

interface Garment { light: number; top: boolean; pale: boolean; area: number }
interface Clothing { labels: Uint8Array; garments: Garment[] }
interface Region {
  pixels: number[]; r: number; g: number; b: number; light: number; area: number; middle: number; start: number;
}
const clothingCache = new WeakMap<object, Clothing>();

/** Brightness-free colour distance, so a garment and its painted folds stay together. */
function tintDistance(a: Region, r: number, g: number, b: number) {
  const m = a.r + a.g + a.b, n = r + g + b;
  return Math.hypot(a.r / m - r / n, a.g / m - g / n, a.b / m - b / n);
}
const alike = (a: Region, b: Region, tint: number, light: number) =>
  Math.abs(a.light - b.light) < light && tintDistance(a, b.r, b.g, b.b) < tint;

function skinTone({ r, g, b }: Region) {
  const [hue, saturation] = hsl(r, g, b);
  return hue >= 8 && hue <= 42 && saturation > 0.18 && r > g && g > b;
}

/** Ink outlines divide the painted figure into flat areas. */
function paintedRegions(data: Uint8ClampedArray, width: number, height: number) {
  const seen = new Uint8Array(width * height);
  const paint = (i: number) => data[i * 4 + 3] > 40
    && 0.2126 * data[i * 4] + 0.7152 * data[i * 4 + 1] + 0.0722 * data[i * 4 + 2] > 41;
  const regions: Region[] = [];
  for (let start = 0; start < seen.length; start++) {
    if (seen[start] || !paint(start)) continue;
    const region: Region = { pixels: [start], r: 0, g: 0, b: 0, light: 0, area: 0, middle: 0, start: height };
    let red = 0, green = 0, blue = 0, rows = 0;
    seen[start] = 1;
    for (let head = 0; head < region.pixels.length; head++) {
      const at = region.pixels[head], x = at % width, y = (at - x) / width;
      red += data[at * 4]; green += data[at * 4 + 1]; blue += data[at * 4 + 2]; rows += y;
      region.r = red / (head + 1) / 255; region.g = green / (head + 1) / 255; region.b = blue / (head + 1) / 255;
      region.light = (Math.max(region.r, region.g, region.b) + Math.min(region.r, region.g, region.b)) / 2;
      region.start = Math.min(region.start, y);
      for (const next of [x ? at - 1 : -1, x < width - 1 ? at + 1 : -1, at - width, at + width]) {
        if (next < 0 || next >= seen.length || seen[next] || !paint(next)) continue;
        const r = data[next * 4] / 255, g = data[next * 4 + 1] / 255, b = data[next * 4 + 2] / 255;
        const light = (Math.max(r, g, b) + Math.min(r, g, b)) / 2;
        if (tintDistance(region, r, g, b) > 0.055 || light - region.light > 0.16 || region.light - light > 0.24) continue;
        seen[next] = 1;
        region.pixels.push(next);
      }
    }
    region.area = region.pixels.length;
    region.middle = rows / region.area / height;
    region.start /= height;
    regions.push(region);
  }
  return regions;
}

/** Sort painted areas into garments. Hair, faces, hands, shoes and small props keep their paint. */
export function findClothing(data: Uint8ClampedArray, width: number, height: number): Clothing {
  const regions = paintedRegions(data, width, height);
  const total = regions.reduce((sum, region) => sum + region.area, 0);
  const share = (region: Region) => region.area / total;
  // A hand and a face share one tone. Brown hair, belts and coats rarely match both.
  const flesh = regions.filter(region => skinTone(region) && share(region) > 0.0015 && region.middle < 0.8);
  let skin: Region | undefined, high = 0;
  for (const face of flesh) {
    if (face.middle > 0.25) continue;
    const hands = flesh.reduce((sum, other) => sum + (other.middle > 0.28 && share(other) < 0.05
      && alike(face, other, 0.045, 0.12) ? share(other) : 0), 0);
    const score = share(face) + hands * 4 + face.light * 0.02;
    if (score > high) { skin = face; high = score; }
  }
  const gap = (a: Region, b: Region) => tintDistance(a, b.r, b.g, b.b) + Math.abs(a.light - b.light) * 0.35;
  const groups: { regions: Region[]; lead: Region; area: number }[] = [];
  const spare: Region[] = [];
  for (const region of regions.sort((a, b) => b.area - a.area)) {
    const size = share(region), warm = skinTone(region);
    // A one-piece costume starts at its hood, so only its size tells it from hair.
    if ((region.start < 0.1 && (size < 0.5 || warm)) || region.middle < (warm ? 0.27 : 0.2) || region.middle > 0.91) continue;
    // Bare limbs repeat the face tone almost exactly, whatever their size.
    if (warm && (region.start < 0.16 || (skin && gap(skin, region) < 0.035))) continue;
    const match = groups.filter(({ lead }) => (lead.middle < 0.54) === (region.middle < 0.54)
      && alike(lead, region, 0.05, 0.16)).sort((a, b) => gap(a.lead, region) - gap(b.lead, region))[0];
    if (warm && size < 0.085) {
      // A far trouser leg may resemble skin. It still follows the matching near leg.
      const cloth = match ? gap(match.lead, region) : Infinity;
      const body = skin ? gap(skin, region) : 0.05;
      const upper = region.middle < 0.54 && (size < 0.035 || region.start < 0.19);
      if (upper || (body <= cloth * 1.7 && (body < 0.14 || size < 0.035))) continue;
    }
    if (match) { match.regions.push(region); match.area += region.area; }
    else if (size > 0.012) groups.push({ regions: [region], lead: region, area: region.area });
    else spare.push(region);
  }
  const chosen = groups.filter(group => group.area / total > 0.04).slice(0, 6);
  const labels = new Uint8Array(width * height);
  chosen.forEach((group, i) => { for (const region of group.regions) for (const at of region.pixels) labels[at] = i + 1; });
  // Creases and antialiased edges belong to the cloth around them.
  for (const region of spare) {
    if (share(region) > 0.004 || (skinTone(region) && skin && gap(skin, region) < 0.09)) continue;
    const host = chosen.findIndex(({ lead }) => alike(lead, region, 0.09, 0.3));
    if (host >= 0) for (const at of region.pixels) labels[at] = host + 1;
  }
  return {
    labels,
    garments: chosen.map(({ lead, regions: parts, area }) => ({
      light: parts.reduce((sum, part) => sum + part.light * part.area, 0) / area,
      top: parts.reduce((sum, part) => sum + part.middle * part.area, 0) / area < 0.54,
      pale: lead.light > 0.74 && Math.max(lead.r, lead.g, lead.b) - Math.min(lead.r, lead.g, lead.b) < 0.24,
      area,
    })),
  };
}

export function shiftClothing(data: Uint8ClampedArray, { labels, garments }: Clothing,
  variant: ReturnType<typeof variantForSeed>, wardrobe: Wardrobe) {
  let tops = 0, bottoms = 0;
  const outfit = garments.map(({ top, pale }): Swatch | undefined => {
    if (top) {
      const layer = tops++;
      if (!layer && variant.camouflage) return swatch(parseInt(variant.camouflage.slice(1), 16));
      if (pale) { tops--; return undefined; } // white shirts and aprons stay crisp
      return swatch(wardrobe.tops[(variant.palette + layer * 3) % wardrobe.tops.length]);
    }
    const layer = bottoms++;
    return swatch(wardrobe.bottoms[(variant.palette * 3 + layer * 2) % wardrobe.bottoms.length]);
  });
  for (let at = 0; at < labels.length; at++) {
    const label = labels[at], target = label ? outfit[label - 1] : undefined;
    if (!target) continue;
    const i = at * 4;
    const light = (Math.max(data[i], data[i + 1], data[i + 2]) + Math.min(data[i], data[i + 1], data[i + 2])) / 510;
    const [hue, saturation, base] = target;
    const nextLight = Math.min(0.97, Math.max(0.12, base + (light - garments[label - 1].light) * 0.95));
    data[i] = channel(hue, saturation, nextLight, 0);
    data[i + 1] = channel(hue, saturation, nextLight, 8);
    data[i + 2] = channel(hue, saturation, nextLight, 4);
  }
}

export function makeVariant(image: Bitmap, variant?: ReturnType<typeof variantForSeed>, submergedRatio = 0, biome?: string) {
  const canvas = makeCanvas(image.width, image.height);
  const ctx = context(canvas);
  ctx.drawImage(image, 0, 0);
  if (variant) {
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let clothing = clothingCache.get(image);
    if (!clothing) {
      clothing = findClothing(pixels.data, canvas.width, canvas.height);
      clothingCache.set(image, clothing);
    }
    shiftClothing(pixels.data, clothing, variant, WARDROBES[biome ?? 'everyday'] ?? EVERYDAY);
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
