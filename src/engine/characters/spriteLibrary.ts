import { Sprite, Texture } from 'pixi.js';
import { characterScale, FOOT_ANCHOR, makeVariant, seedRoll, variantForSeed } from '../spriteVariants';
import type { CharacterExpression, CharacterGaze, CharMode, CharSpec, PoseKind } from './director';
import { POSE_SETS } from './director';
import { dressForWeather } from './weathering';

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
  authoredOnly?: true;
  preservePalette?: true;
  archetype?: 'child';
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

function loadPack(pack: string, sittersOnly = false) {
  const cacheKey = sittersOnly ? pack + ':sitters' : pack;
  let pending = packs.get(cacheKey);
  if (!pending) {
    pending = (async () => {
      const url = `${basePath}/${pack}`;
      try {
        const response = await fetch(`${url}/manifest.json`);
        if (!response.ok || response.headers.get('content-type')?.includes('text/html')) return [];
        const { sprites, referenceHeight } = await response.json() as { sprites?: Entry[]; referenceHeight?: number };
        if (!Array.isArray(sprites)) return [];
        const results = await Promise.allSettled(sprites.filter(entry => !sittersOnly || (entry.seat && !entry.authoredOnly && !entry.backgroundGag)).map(async (entry): Promise<CharacterArt> => {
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
    packs.set(cacheKey, pending);
  }
  return pending;
}

/** Sitters are rare in most packs, so every venue borrows the full set of plainly dressed ones. */
const SITTERS = ['tattoo', 'wedding', 'office'];

export async function loadCharacterLibrary(biome?: string) {
  const [everyday, themed, ...lenders] = await Promise.all([loadPack('everyday'), biome && biome !== 'everyday' ? loadPack(biome) : [],
    ...SITTERS.filter(pack => pack !== biome).map(pack => loadPack(pack, true))]);
  return [...themed, ...everyday, ...lenders.flat()];
}

type Library = Awaited<ReturnType<typeof loadCharacterLibrary>>;
type Variant = ReturnType<typeof variantForSeed>;

function isReaction(art: CharacterArt) {
  return art.expression === 'stressed' || art.expression === 'annoyed' || art.expression === 'detached';
}

function poseFitness(art: CharacterArt, spec: CharSpec) {
  const pose = art.pose === 'seated' ? 'sit' : art.pose;
  return (pose && POSE_SETS[pose]?.includes(spec.pose) ? 1.5 : 0)
    + (art.mode === spec.mode ? 0.8 : 0) + (spec.expression && art.expression === spec.expression ? 0.9 : 0)
    + (spec.gaze && art.gaze === spec.gaze ? 0.45 : 0) + (spec.held && art.held === spec.held ? 1 : 0);
}

function chooseArt(library: Library, spec: CharSpec, preferredPack?: string) {
  const matching = library.filter(art => !art.backgroundGag && !art.authoredOnly && (spec.supported
    ? art.pose === 'seated' && art.supportedImage && art.seat
    : art.pose !== 'seated' && (art.archetype !== 'child' || spec.archetype === 'child')));
  let best: CharacterArt | undefined;
  let high = -Infinity;
  for (const [i, art] of matching.entries()) {
    const score = (art.pack === preferredPack ? 1.1 : 0) + poseFitness(art, spec) + seedRoll(spec.seed, 0xc6bc2796 + i) * 2.6;
    if (score > high) { best = art; high = score; }
  }
  return best;
}

function isFlipped(art: CharacterArt, spec: CharSpec, variant: Variant) {
  return spec.flip === undefined ? variant.flip : spec.flip !== (art.facing === 'left');
}

function place(sprite: Sprite, art: CharacterArt, spec: CharSpec, x: number, y: number, flipped: boolean) {
  const seat = spec.supported && art.supportedImage ? art.seat : undefined;
  const anchor = seat ?? art.anchor ?? FOOT_ANCHOR;
  sprite.anchor.set(anchor.x, anchor.y);
  const stature = spec.archetype === 'child' && art.archetype !== 'child' ? 0.68 : 1;
  const scale = characterScale(art.height, art.referenceHeight) * spec.scale * stature;
  sprite.scale.set(flipped ? -scale : scale, scale);
  sprite.position.set(x, y);
  sprite.angle = spec.rot ?? 0;
  if (import.meta.env.DEV) sprite.label = `crowd:${art.pack}/${art.filename}`;
  return sprite;
}

/** Owns the transient palettes and waterline textures for exactly one tile bake. */
export function createSpriteBake(library: Library, biome?: string) {
  const gags = library.filter(art => art.pack === biome && art.backgroundGag && art.pose !== 'seated');
  const authored = new Map(library.filter(art => art.pack === biome && art.authoredOnly)
    .map(art => [art.filename, art]));
  const textures = new Map<string, Texture>();
  const counts = new Map<string, number>();
  const usage = new Map<CharacterArt, number>();
  const bag = library.filter(art => !art.backgroundGag && !art.authoredOnly)
    .map((art, i) => ({ art, order: seedRoll(i, 0x439ea329) }))
    .sort((a, b) => a.order - b.order).map(({ art }) => art);
  const adults = bag.filter(art => art.pose !== 'seated' && art.archetype !== 'child');
  const children = bag.filter(art => art.pose !== 'seated' && art.archetype === 'child');
  const seated = bag.filter(art => art.pose === 'seated' && art.supportedImage && art.seat);
  // A themed wardrobe is smaller than the everyday one, so its members may return sooner.
  const locals = adults.filter(art => art.pack === biome).length;
  const themedShare = locals ? Math.min(2.6, Math.max(1, (adults.length - locals) / locals * 0.8)) : 1;
  const wear = (art: CharacterArt) => (usage.get(art) ?? 0)
    / (art.pack === biome && !art.preservePalette && art.pose !== 'seated' ? themedShare : 1);
  const cellSize = 260;
  const mirroredDistance = 160;
  let mirroredRepeats = 0, repeatFallbacks = 0;
  const cells = new Map<string, { x: number; y: number; art: CharacterArt; flipped: boolean }[]>();
  const cellKey = (col: number, row: number) => `${col}:${row}`;

  function nearbyArt(x: number, y: number, col: number, row: number) {
    const found = new Map<CharacterArt, [number, number]>();
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      for (const neighbour of cells.get(cellKey(col + dx, row + dy)) ?? []) {
        const distance = (neighbour.x - x) ** 2 + (neighbour.y - y) ** 2;
        if (distance >= cellSize ** 2) continue;
        const closest = found.get(neighbour.art) ?? [Infinity, Infinity];
        const side = neighbour.flipped ? 1 : 0;
        closest[side] = Math.min(closest[side], distance);
        found.set(neighbour.art, closest);
      }
    }
    return found;
  }

  function take(spec: CharSpec, variant: Variant, nearby: ReturnType<typeof nearbyArt>) {
    const pool = spec.supported ? seated : spec.archetype === 'child' && children.length ? children : adults;
    const pinned = spec.authoredFilename && authored.get(spec.authoredFilename);
    const candidates = pinned ? [pinned] : pool;
    const wantsReaction = seedRoll(spec.seed, 0x5e25f6a3) < 0.44;
    let selected: { art: CharacterArt; flipped: boolean; tier: number; distance: number } | undefined;
    let bestMood = -1, lowestUse = Infinity, bestPose = -Infinity;
    for (const art of candidates) {
      const closest = nearby.get(art);
      let flipped = isFlipped(art, spec, variant);
      if (closest && spec.flip === undefined && closest[flipped ? 1 : 0] < closest[flipped ? 0 : 1]) flipped = !flipped;
      const same = closest?.[flipped ? 1 : 0] ?? Infinity;
      const opposite = closest?.[flipped ? 0 : 1] ?? Infinity;
      const distance = Math.min(same, opposite);
      const tier = !closest ? 0 : same >= cellSize ** 2 && opposite >= mirroredDistance ** 2 ? 1 : 2;
      const count = wear(art);
      const fitness = poseFitness(art, spec);
      const mood = spec.expression ? Number(art.expression === spec.expression || (art.pack === biome && !art.expression))
        : spec.supported || spec.archetype === 'child' ? 0 : Number(isReaction(art) === wantsReaction);
      if (selected) {
        if (tier > selected.tier) continue;
        if (tier === selected.tier) {
          // If no legal orientation remains, maximize the distance before considering reuse.
          if (tier === 2 && distance < selected.distance) continue;
          if (tier !== 2 || distance === selected.distance) {
            if (mood < bestMood) continue;
            if (mood === bestMood && (count > lowestUse || (count === lowestUse && fitness <= bestPose))) continue;
          }
        }
      }
      selected = { art, flipped, tier, distance };
      bestMood = mood;
      lowestUse = count;
      bestPose = fitness;
    }
    if (selected?.tier === 1) mirroredRepeats++;
    if (selected?.tier === 2) repeatFallbacks++;
    return selected;
  }

  return {
    get size() { return textures.size; },
    get counts() { return Object.fromEntries(counts); },
    get sampling() {
      return {
        silhouettes: Object.fromEntries(library.map(art => [art.pack + '/' + art.filename, usage.get(art) ?? 0])),
        reactionActors: library.reduce((count, art) => count + (isReaction(art) ? usage.get(art) ?? 0 : 0), 0),
        mirroredRepeats, repeatFallbacks,
      };
    },
    get remainingGags() { return gags.length; },
    make(spec: CharSpec, x: number, y: number, backgroundGag = false) {
      const col = Math.floor(x / cellSize), row = Math.floor(y / cellSize);
      const gagIndex = backgroundGag ? gags.findIndex(candidate => candidate.mode === spec.mode) : -1;
      const gag = backgroundGag ? gags.splice(Math.max(0, gagIndex), 1)[0] : undefined;
      const variant = variantForSeed(spec.seed);
      const selected = gag ? { art: gag, flipped: isFlipped(gag, spec, variant) } : take(spec, variant, nearbyArt(x, y, col, row));
      const art = selected?.art;
      if (!art) return new Sprite(Texture.EMPTY);
      const supported = spec.supported && art.supportedImage;
      // Preserve painted punchlines and matching uniforms.
      const palette = gag || art.preservePalette ? undefined : variant;
      const key = `${art.pack}/${art.filename}:${!!supported}:${palette ? palette.camouflage ?? palette.palette : 'original'}:${spec.submerge ?? 0}:${spec.weathering ?? ''}`;
      let texture = textures.get(key);
      if (!texture) {
        const canvas = makeVariant(supported || art.image, palette, spec.submerge, biome);
        if (spec.weathering) dressForWeather(canvas, spec.weathering);
        texture = Texture.from(canvas, true);
        textures.set(key, texture);
      }
      counts.set(art.pack, (counts.get(art.pack) ?? 0) + 1);
      usage.set(art, (usage.get(art) ?? 0) + 1);
      const cell = cellKey(col, row);
      const positioned = cells.get(cell) ?? [];
      positioned.push({ x, y, art, flipped: selected.flipped });
      cells.set(cell, positioned);
      return place(new Sprite(texture), art, spec, x, y, selected.flipped);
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
  return place(new Sprite(Texture.from(spec.supported && art.supportedImage ? art.supportedImage : art.image)), art, spec, x, y, isFlipped(art, spec, variantForSeed(spec.seed)));
}
