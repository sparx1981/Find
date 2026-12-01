import { Sprite, Texture } from 'pixi.js';
import { characterScale, FOOT_ANCHOR, makeVariant, seedRoll, variantForSeed } from '../spriteVariants';
import type { CharacterExpression, CharacterGaze, CharMode, CharSpec, PoseKind } from './director';
import { POSE_SETS } from './director';

interface Entry {
  filename: string;
  width: number;
  height: number;
  anchor: { x: number; y: number };
  mode?: CharMode;
  pose?: PoseKind | 'seated';
  referenceHeight?: number;
  facing?: 'left' | 'right';
  expression?: CharacterExpression;
  gaze?: CharacterGaze;
  held?: CharSpec['held'];
  supportedFilename?: string;
  seat?: { x: number; y: number };
  backgroundGag?: true;
}

interface CharacterArt extends Entry {
  image: HTMLImageElement;
  supportedImage?: HTMLImageElement;
  pack: string;
}

const packs = new Map<string, Promise<CharacterArt[]>>();
const basePath = `${import.meta.env.BASE_URL}sprites/characters`;

async function loadImage(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

function loadPack(pack: string) {
  let pending = packs.get(pack);
  if (!pending) {
    pending = (async () => {
      const url = `${basePath}/${pack}`;
      try {
        const response = await fetch(`${url}/manifest.json`);
        if (!response.ok || response.headers.get('content-type')?.includes('text/html')) return [];
        const { sprites, referenceHeight } = await response.json() as { sprites?: Entry[]; referenceHeight?: number };
        if (!Array.isArray(sprites)) return [];
        const results = await Promise.allSettled(sprites.map(async (entry): Promise<CharacterArt> => {
          const image = await loadImage(`${url}/${entry.filename}`);
          const supportedImage = entry.supportedFilename
            ? await loadImage(`${url}/${entry.supportedFilename}`).catch(() => undefined) : undefined;
          const pose = entry.pose === 'sit' || entry.supportedFilename || entry.seat ? 'seated' : entry.pose;
          return { ...entry, pose, referenceHeight, image, supportedImage, pack };
        }));
        return results.flatMap(result => result.status === 'fulfilled' ? [result.value] : []);
      } catch {
        return [];
      }
    })();
    packs.set(pack, pending);
  }
  return pending;
}

export async function loadCharacterLibrary(biome?: string) {
  const [everyday, themed] = await Promise.all([loadPack('everyday'), biome && biome !== 'everyday' ? loadPack(biome) : []]);
  return [...themed, ...everyday];
}

type Library = Awaited<ReturnType<typeof loadCharacterLibrary>>;
type Variant = ReturnType<typeof variantForSeed>;

function chooseArt(library: Library, spec: CharSpec, preferredPack?: string, neighbours?: Map<CharacterArt, number>) {
  const matching = library.filter(art => !art.backgroundGag && (spec.supported
    ? art.pose === 'seated' && art.supportedImage && art.seat
    : art.pose !== 'seated'));
  let best: CharacterArt | undefined;
  let high = -Infinity;
  for (const [i, art] of matching.entries()) {
    const pose = art.pose === 'seated' ? 'sit' : art.pose;
    const poseMatch = pose && POSE_SETS[pose]?.includes(spec.pose);
    const score = (art.pack === preferredPack ? 1.1 : 0) + (poseMatch ? 1.5 : 0)
      + (art.mode === spec.mode ? 0.8 : 0) + (spec.expression && art.expression === spec.expression ? 0.9 : 0)
      + (spec.gaze && art.gaze === spec.gaze ? 0.45 : 0) + (spec.held && art.held === spec.held ? 1 : 0)
      + seedRoll(spec.seed, 0xc6bc2796 + i) * 2.6 - 3 * (neighbours?.get(art) ?? 0);
    if (score > high) { best = art; high = score; }
  }
  return best;
}

function place(sprite: Sprite, art: CharacterArt, spec: CharSpec, x: number, y: number, variant?: Variant) {
  const seat = spec.supported && art.supportedImage ? art.seat : undefined;
  const anchor = seat ?? art.anchor ?? FOOT_ANCHOR;
  sprite.anchor.set(anchor.x, anchor.y);
  const stature = spec.archetype === 'child' ? 0.68 : spec.archetype === 'tall_lanky' ? 1.08 : 1;
  const scale = characterScale(art.height, art.referenceHeight) * spec.scale * stature;
  const flipped = spec.flip === undefined ? variant?.flip : spec.flip !== (art.facing === 'left');
  sprite.scale.set(flipped ? -scale : scale, scale);
  sprite.position.set(x, y);
  sprite.angle = spec.rot ?? 0;
  if (import.meta.env.DEV) sprite.label = `crowd:${art.pack}/${art.filename}`;
  return sprite;
}

/** Owns the transient palettes and waterline textures for exactly one tile bake. */
export function createSpriteBake(library: Library, biome?: string) {
  const gags = library.filter(art => art.pack === biome && art.backgroundGag && art.pose !== 'seated');
  const textures = new Map<string, Texture>();
  const counts = new Map<string, number>();
  const cellSize = 85;
  const cells = new Map<string, { x: number; y: number; art: CharacterArt }[]>();
  const cellKey = (col: number, row: number) => `${col}:${row}`;

  function nearbyArt(x: number, y: number, col: number, row: number) {
    const found = new Map<CharacterArt, number>();
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      for (const neighbour of cells.get(cellKey(col + dx, row + dy)) ?? []) {
        if ((neighbour.x - x) ** 2 + (neighbour.y - y) ** 2 >= cellSize ** 2) continue;
        found.set(neighbour.art, (found.get(neighbour.art) ?? 0) + 1);
      }
    }
    return found;
  }
  return {
    get size() { return textures.size; },
    get counts() { return Object.fromEntries(counts); },
    get remainingGags() { return gags.length; },
    make(spec: CharSpec, x: number, y: number, backgroundGag = false) {
      const col = Math.floor(x / cellSize), row = Math.floor(y / cellSize);
      const gagIndex = backgroundGag ? gags.findIndex(candidate => candidate.mode === spec.mode) : -1;
      const gag = backgroundGag ? gags.splice(Math.max(0, gagIndex), 1)[0] : undefined;
      const art = gag ?? chooseArt(library, spec, biome, nearbyArt(x, y, col, row));
      if (!art) return new Sprite(Texture.EMPTY);
      const supported = spec.supported && art.supportedImage;
      const variant = variantForSeed(spec.seed);
      // Keep hand-painted punchline details, such as a red lipstick print, in their original colours.
      const palette = gag ? undefined : variant;
      const key = `${art.pack}/${art.filename}:${!!supported}:${palette ? palette.camouflage ?? palette.palette : 'original'}:${spec.submerge ?? 0}`;
      let texture = textures.get(key);
      if (!texture) {
        texture = Texture.from(makeVariant(supported || art.image, palette, spec.submerge), true);
        textures.set(key, texture);
      }
      counts.set(art.pack, (counts.get(art.pack) ?? 0) + 1);
      const cell = cellKey(col, row);
      const positioned = cells.get(cell) ?? [];
      positioned.push({ x, y, art });
      cells.set(cell, positioned);
      return place(new Sprite(texture), art, spec, x, y, variant);
    },
    dispose() {
      for (const texture of textures.values()) texture.destroy(true);
      textures.clear();
      cells.clear();
    },
  };
}

/** Live story actors reuse the base art. Clothing variants belong only to the static bake. */
export function baseCharacter(library: Library, spec: CharSpec, x: number, y: number, biome?: string) {
  const art = chooseArt(library, spec, biome);
  if (!art) return new Sprite(Texture.EMPTY);
  return place(new Sprite(Texture.from(spec.supported && art.supportedImage ? art.supportedImage : art.image)), art, spec, x, y, variantForSeed(spec.seed));
}
