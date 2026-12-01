import { CanvasSource, Container, Graphics, Rectangle, Sprite, Texture } from 'pixi.js';
import { buildCharacter } from './bezierChars';
import { darken, style } from './style';
import { shadowTint, type Rnd } from './common';

/**
 * Pre-baked character sprite pool (docs/STYLE_RULES_FOR_REVIEW.md, round 7).
 * 72 deterministic Bezier-library variants are rasterised once at level load into ONE mipmapped atlas texture;
 * the crowd is then lightweight Sprites (mirrored via scale.x = -1) with a tinted, directional floor-shadow sprite beneath.
 *
 * Pose indices (see POSES in bezierChars): 0 walking, 1 hands in pockets, 2 leaning, 3 arms crossed, 4 coffee/phone,
 * 5 carrying a box, 6 chatting/gesture, 7 walking away (back), 8 looking over shoulder, 9 seated/slumped.
 */
export type CharMode = 'F' | 'P' | 'B';
export interface Variant { tex: Texture; pose: number; mode: CharMode; camo: boolean }

const POOL_SIZE = 72;
const CELL_W = 250, CELL_H = 272, COLS = 14;
/** The SVG character is 240 units tall; in the world it is ~124px (scale 124/240). */
export const CHAR_SCALE = 124 / 240;
const ANCHOR_X = 125 / CELL_W, ANCHOR_Y = 258 / CELL_H; // feet at (0,0) inside viewBox "-125 -258 250 272"

let pool: Variant[] | null = null;
let shadowTex: Texture | null = null;
let loading: Promise<void> | null = null;

/** Pose groups used by scene code. */
export const POSE_SETS = {
  stand: [1, 3, 4, 6],
  walk: [0, 7],
  gesture: [6, 4],
  phone: [4],
  carry: [5],
  lean: [2],
  sit: [9],
  any: [0, 1, 3, 4, 6, 2],
} as const;

function plan(i: number): { pose: number; mode: CharMode; camo: 'white' | 'red' | 'yellow' | null } {
  const pose = i % 10;
  const m = (i * 7 + 3) % 20; // ~50% three-quarter, 15% profile, 35% back
  let mode: CharMode = m < 10 ? 'F' : m < 13 ? 'P' : 'B';
  if (pose === 9) mode = m % 2 ? 'P' : 'F'; // seated rig is a side-on pose
  const camo = i % 9 === 4 ? (['white', 'red', 'yellow'] as const)[Math.floor(i / 9) % 3] : null;
  return { pose, mode, camo };
}

const loadSvg = (svg: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => reject(new Error('character svg failed to decode'));
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
});

/** Bake the 72-variant atlas and the shared shadow texture (idempotent). */
export function preloadCharPool(): Promise<void> {
  if (pool) return Promise.resolve();
  loading ??= (async () => {
    const rows = Math.ceil(POOL_SIZE / COLS);
    const canvas = document.createElement('canvas');
    canvas.width = COLS * CELL_W; canvas.height = rows * CELL_H;
    const ctx = canvas.getContext('2d')!;
    const metas: { pose: number; mode: CharMode; camo: boolean }[] = [];
    const jobs = Array.from({ length: POOL_SIZE }, async (_, i) => {
      const p = plan(i);
      metas[i] = { pose: p.pose, mode: p.mode, camo: !!p.camo };
      const ch = buildCharacter(5000 + i * 37, p.pose, p.mode, { noShadow: true, noChair: true, ink: 1.9, camo: p.camo ?? undefined });
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-125 -258 250 272" width="${CELL_W}" height="${CELL_H}">${ch.svg}</svg>`;
      const img = await loadSvg(svg);
      ctx.drawImage(img, (i % COLS) * CELL_W, Math.floor(i / COLS) * CELL_H, CELL_W, CELL_H);
    });
    await Promise.all(jobs);
    const source = new CanvasSource({ resource: canvas, autoGenerateMipmaps: style.mipmaps, scaleMode: 'linear' });
    pool = metas.map((m, i) => ({ ...m, tex: new Texture({ source, frame: new Rectangle((i % COLS) * CELL_W, Math.floor(i / COLS) * CELL_H, CELL_W, CELL_H) }) }));

    // shared white shadow shape (tinted per sprite): an ellipse swept ~35 degrees down-right
    const sc = document.createElement('canvas'); sc.width = 160; sc.height = 70;
    const sx = sc.getContext('2d')!;
    sx.fillStyle = '#fff'; sx.translate(80, 35); sx.rotate((20 * Math.PI) / 180); sx.beginPath(); sx.ellipse(0, 0, 66, 15, 0, 0, Math.PI * 2); sx.fill();
    shadowTex = Texture.from(sc);
  })();
  return loading;
}

export const charPoolReady = () => pool !== null;

/** Pick a variant whose pose is in `poses` (and optionally whose facing mode is in `modes`). */
export function pickVariant(r: Rnd, poses: readonly number[] = POSE_SETS.any, modes?: readonly CharMode[], camo?: boolean): Variant {
  const list = pool!.filter((v) => poses.includes(v.pose) && (!modes || modes.includes(v.mode)) && (camo === undefined || v.camo === camo));
  const src = list.length ? list : pool!.filter((v) => poses.includes(v.pose));
  return src[Math.floor(r() * src.length)] ?? pool![0];
}

/** Sprite with its feet at (x, y). `scale` is relative to a 124px character; negative flips via scale.x. */
export function makeCharSprite(v: Variant, x: number, y: number, scale: number, flip: boolean): Sprite {
  const sp = new Sprite(v.tex);
  sp.anchor.set(ANCHOR_X, ANCHOR_Y);
  sp.position.set(x, y);
  const s = CHAR_SCALE * scale;
  sp.scale.set(flip ? -s : s, s);
  return sp;
}

/** Tinted directional shadow (darkened floor-zone colour), anchored under the shoes. */
export function makeShadow(x: number, y: number, scale: number): Sprite {
  const sp = new Sprite(shadowTex!);
  sp.anchor.set(0.5, 0.5);
  sp.position.set(x + 9 * scale, y + 3 * scale);
  sp.scale.set(0.44 * scale);
  sp.tint = darken(shadowTint(x, y), 0.75);
  return sp;
}

/** Convenience: shadow + sprite in one container. */
export function makeChar(v: Variant, x: number, y: number, scale: number, flip: boolean): Container {
  const c = new Container();
  c.addChild(makeShadow(x, y, scale), makeCharSprite(v, x, y, scale, flip));
  return c;
}

/** Small hand-drawn comic marks in warm ink: '!', '?', motion arcs, steam and sweat drops. */
export function actionMark(g: Graphics, x: number, y: number, kind: '!' | '?' | 'arc' | 'steam' | 'sweat', s = 1, f = 1) {
  const ink = style.ink.color, w = style.ink.inner + 0.5;
  const rnd = { join: 'round', cap: 'round' } as const;
  if (kind === '!') { g.moveTo(x, y - 14 * s).lineTo(x, y - 3 * s).stroke({ width: w + 1, color: ink, ...rnd }); g.circle(x, y + 3 * s, 1.9 * s).fill(ink); }
  else if (kind === '?') { g.moveTo(x - 5 * s, y - 11 * s).quadraticCurveTo(x - 5 * s, y - 17 * s, x, y - 17 * s).quadraticCurveTo(x + 6 * s, y - 17 * s, x + 5 * s, y - 10 * s).quadraticCurveTo(x + 3 * s, y - 6 * s, x, y - 4 * s).stroke({ width: w + 1, color: ink, ...rnd }); g.circle(x, y + 2 * s, 1.9 * s).fill(ink); }
  else if (kind === 'arc') { for (const k of [0, 1]) g.moveTo(x + k * 7 * s * f, y - 9 * s).quadraticCurveTo(x + (7 + k * 7) * s * f, y, x + k * 7 * s * f, y + 9 * s).stroke({ width: w, color: ink, ...rnd }); }
  else if (kind === 'steam') { for (const dx of [-3, 4]) g.moveTo(x + dx * s, y).bezierCurveTo(x + (dx - 5) * s, y - 6 * s, x + (dx + 5) * s, y - 11 * s, x + dx * s, y - 17 * s).stroke({ width: w, color: ink, alpha: 0.8, ...rnd }); }
  else { g.poly([x, y - 7 * s, x + 4 * s, y, x, y + 4 * s, x - 4 * s, y]).fill(0x7dd3fc).stroke({ width: w, color: ink, ...rnd }); }
}

/* ---------------------------------------------------------------------------------------------------------
   Drop-in shim for scene code written against the old generator: drawChar(g, x, y, rng, scale, opts) now places a
   baked sprite (+ tinted directional shadow) into the current sink container, in draw order.
   --------------------------------------------------------------------------------------------------------- */
export type Pose = 'stand' | 'walk' | 'wave' | 'cheer' | 'carry' | 'phone' | 'sit' | 'sleep' | 'cry' | 'point';
export interface CharOpts {
  pose?: Pose;
  flip?: boolean;
  /** FL/FR = three-quarter or profile, BL/BR = back. Other legacy fields are accepted and ignored. */
  facing?: 'FL' | 'FR' | 'L' | 'R' | 'BL' | 'BR';
  palette?: readonly number[]; lanyard?: boolean; holding?: string; outfit?: string; accessory?: string; cape?: number; expression?: number;
}
export const OFFICE_PALETTE: readonly number[] = [];

const POSE_MAP: Record<Pose, readonly number[]> = {
  stand: POSE_SETS.stand, walk: POSE_SETS.walk, wave: POSE_SETS.gesture, cheer: POSE_SETS.gesture, point: POSE_SETS.gesture,
  phone: POSE_SETS.phone, carry: POSE_SETS.carry, sit: POSE_SETS.sit, sleep: POSE_SETS.sit, cry: POSE_SETS.lean,
};

let sink: Container | null = null;
let touched = false;
export const setCharSink = (c: Container) => { sink = c; };
/** True (and reset) if a sprite was added since the last call; used by the scene loop to start a fresh Graphics run. */
export const takeCharTouched = () => { const t = touched; touched = false; return t; };

export function drawChar(_g: Graphics, x: number, y: number, r: Rnd, s = 1, o: CharOpts = {}) {
  const f = o.facing;
  const modes: readonly CharMode[] | undefined = f === 'BL' || f === 'BR' ? ['B'] : f ? ['F', 'P'] : undefined;
  const v = pickVariant(r, POSE_MAP[o.pose ?? 'stand'], modes);
  const flip = o.flip ?? r() < 0.5;
  if (s >= 0.4) sink!.addChild(makeShadow(x, y, s));
  sink!.addChild(makeCharSprite(v, x, y, s, flip));
  touched = true;
}
