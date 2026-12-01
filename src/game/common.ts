import { Container, Graphics, Text } from 'pixi.js';
import type { Hitbox, LevelSchema } from '../types/level';

export type Rnd = () => number;

/** Themes register how to find the floor colour under a screen point, so shadows are floor-tinted (no grey halos). */
let tintFn: (x: number, y: number) => number = () => 0x8d8366;
export const setShadowTint = (fn: (x: number, y: number) => number) => { tintFn = fn; };
export const shadowTint = (x: number, y: number) => tintFn(x, y);

export function seeded(seed: number): Rnd {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}
export const pick = <T,>(r: Rnd, a: readonly T[]): T => a[Math.floor(r() * a.length)];

export const SHIRTS = [0xef4444, 0x3b82f6, 0x22c55e, 0xf59e0b, 0xa855f7, 0xec4899, 0x14b8a6, 0x64748b, 0xf97316, 0x0ea5e9, 0x84cc16, 0x1e293b];
export const SKINS = [0xf5d0b0, 0xe0ac82, 0xc68642, 0x8d5524, 0xffdbac, 0x6b4423];
export const HAIRS = [0x1c1917, 0x78350f, 0xfacc15, 0xb45309, 0x9ca3af, 0xdc2626, 0x0f172a];

/** Everything a theme needs to paint its level. */
export interface ThemeCtx {
  world: Container;
  W: number;
  H: number;
  r: Rnd;
  level: LevelSchema;
  /** True when (x, y) is at least `pad` px away from every target and decoy. */
  clear: (x: number, y: number, pad?: number) => boolean;
}

export interface Theme {
  drawBase(c: ThemeCtx): void;
  /** Draw a bonus target around local (0,0) (or at `hit` in absolute coords when `absolute`). */
  drawBonus(id: string, g: Graphics, r: Rnd, hit: Hitbox): void;
  /** Draw a decoy around local (0,0) (or at `hit` in absolute coords when `absolute`). */
  drawDecoy(id: string, g: Graphics, r: Rnd, hit: Hitbox): void;
  /** When true, drawBonus/drawDecoy (and `extra`) draw in absolute world coordinates (needed for isometric scenes). */
  absolute?: boolean;
  /** Optional sprite layer (e.g. a baked character) for a decoy / bonus id, in the same coordinate space as its draw call. */
  extra?(id: string, r: Rnd, hit: Hitbox): Container | null;
  /** Draw whatever hides the mascot; (x,y) is a good anchor just left of it. */
  drawOccluder(g: Graphics, x: number, y: number): void;
  /** Optional ambient animation; returns a per-frame updater. */
  ambient?(c: ThemeCtx & { fxLayer: Container }): ((dt: number, now: number) => void) | void;
}

export function label(text: string, x: number, y: number, size = 40, color = 0x57534e, parent?: Container) {
  const t = new Text({ text, style: { fontFamily: 'Arial Black, Impact, sans-serif', fontSize: size, fill: color, fontWeight: '900' }, resolution: 3 });
  t.anchor.set(0.5);
  t.position.set(x, y);
  parent?.addChild(t);
  return t;
}

export function drawPerson(g: Graphics, x: number, y: number, r: Rnd, s = 1, sitting = false, shirt?: number) {
  const skin = pick(r, SKINS), hair = pick(r, HAIRS), col = shirt ?? pick(r, SHIRTS);
  const bodyH = sitting ? 56 : 90;
  if (!sitting) g.roundRect(x - 20 * s, y + bodyH * s - 8, 16 * s, 60 * s, 5).fill(0x334155).roundRect(x + 4 * s, y + bodyH * s - 8, 16 * s, 60 * s, 5).fill(0x334155);
  g.roundRect(x - 28 * s, y, 56 * s, bodyH * s, 14 * s).fill(col).stroke({ width: 3, color: 0x1c1917 });
  g.roundRect(x - 38 * s, y + 6, 14 * s, 46 * s, 7).fill(col).stroke({ width: 2.5, color: 0x1c1917 });
  g.roundRect(x + 24 * s, y + 6, 14 * s, 46 * s, 7).fill(col).stroke({ width: 2.5, color: 0x1c1917 });
  g.circle(x, y - 24 * s, 26 * s).fill(skin).stroke({ width: 3, color: 0x1c1917 });
  if (r() < 0.75) g.moveTo(x - 27 * s, y - 28 * s).arc(x, y - 28 * s, 27 * s, Math.PI, 0).closePath().fill(hair);
  g.circle(x - 9 * s, y - 24 * s, 3 * s).fill(0x1c1917).circle(x + 9 * s, y - 24 * s, 3 * s).fill(0x1c1917);
  g.moveTo(x - 8 * s, y - 12 * s).quadraticCurveTo(x, y - 6 * s + (r() - 0.5) * 12, x + 8 * s, y - 12 * s).stroke({ width: 2.5, color: 0x1c1917 });
  if (r() < 0.25) g.roundRect(x - 14 * s, y - 29 * s, 28 * s, 9 * s, 3).stroke({ width: 2.5, color: 0x111827 });
}

/** One outlined leaf with a centre vein: pointed ellipse from (x, y) pointing along `ang`. */
export function drawLeaf(g: Graphics, x: number, y: number, len: number, wid: number, ang: number, fill: number) {
  const ca = Math.cos(ang), sa = Math.sin(ang), px = -sa, py = ca;
  const tip = { x: x + ca * len, y: y + sa * len }, mid = { x: x + ca * len * 0.5, y: y + sa * len * 0.5 };
  g.moveTo(x, y).quadraticCurveTo(mid.x + px * wid, mid.y + py * wid, tip.x, tip.y).quadraticCurveTo(mid.x - px * wid, mid.y - py * wid, x, y).closePath().fill(fill).stroke({ width: 2.2, color: 0x26201e, join: 'round', cap: 'round' });
  g.moveTo(x + ca * len * 0.1, y + sa * len * 0.1).lineTo(x + ca * len * 0.85, y + sa * len * 0.85).stroke({ width: 1.25, color: 0x26201e, alpha: 0.7, join: 'round', cap: 'round' });
}

/**
 * Double-layered foliage: an outer scalloped canopy silhouette (union outline, 3.5px ink) filled in three flat greens,
 * with interior U-shaped leaf-clump arcs (1.75px ink).
 */
export function leafCluster(g: Graphics, cx: number, cy: number, radius: number, count: number, seed = 1) {
  let s = seed;
  const rr = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  const lobes: { x: number; y: number; r: number }[] = [{ x: cx, y: cy, r: radius * 0.72 }];
  const n = Math.max(8, Math.round(count * 0.6));
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + rr() * 0.3; lobes.push({ x: cx + Math.cos(a) * radius * 0.66, y: cy + Math.sin(a) * radius * 0.5, r: radius * (0.3 + rr() * 0.1) }); }
  const ink = 0x26201e;
  for (const l of lobes) g.circle(l.x, l.y, l.r).fill(ink).stroke({ width: 4.4, color: ink, join: 'round', cap: 'round' }); // silhouette (outline pass)
  const greens = [0x166534, 0x22a04b, 0x4ade80];
  for (const l of lobes) g.circle(l.x, l.y, l.r).fill(greens[0]); // base shade
  for (let i = 0; i < count; i++) { // mid shade clumps
    const a = rr() * Math.PI * 2, d = rr() * radius * 0.6, r = radius * (0.14 + rr() * 0.1);
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.75 - radius * 0.06;
    g.circle(x, y, r).fill(greens[1 + (i % 2)]);
    g.moveTo(x - r * 0.7, y - r * 0.2).quadraticCurveTo(x, y + r * 1.1, x + r * 0.7, y - r * 0.2).stroke({ width: 1.25, color: ink, join: 'round', cap: 'round' }); // U-shaped leaf arc
  }
}

export function drawPlant(g: Graphics, x: number, y: number, s = 1) {
  g.poly([x - 40 * s, y, x + 40 * s, y, x + 30 * s, y + 70 * s, x - 30 * s, y + 70 * s]).fill(0xc2410c).stroke({ width: 2.2, color: 0x26201e, join: 'round', cap: 'round' });
  g.rect(x - 44 * s, y - 6 * s, 88 * s, 12 * s).fill(0xea580c).stroke({ width: 2.2, color: 0x26201e, join: 'round', cap: 'round' });
  leafCluster(g, x, y - 70 * s, 78 * s, 14, Math.floor(x * 7 + y));
}

/** Scatter standing people over rectangular regions, skipping spots near targets/decoys. */
export function scatterCrowd(c: ThemeCtx, g: Graphics, regions: [number, number, number, number][], count: number, shirtPool?: readonly number[]) {
  let placed = 0, guard = 0;
  while (placed < count && guard++ < count * 40) {
    const [x0, y0, x1, y1] = pick(c.r, regions);
    const x = x0 + c.r() * (x1 - x0), y = y0 + c.r() * (y1 - y0);
    if (!c.clear(x, y, 70)) continue;
    drawPerson(g, x, y, c.r, 0.85 + c.r() * 0.25, false, shirtPool ? pick(c.r, shirtPool) : undefined);
    placed++;
  }
}

/** Common "tiny" bonus visuals used by several levels. */
export function drawCommonBonus(id: string, g: Graphics, r: Rnd): boolean {
  if (id === 'dignity') {
    g.poly([-22, -10, 8, -18, 24, -4, 18, 14, -4, 20, -20, 12]).fill(0xfbcfe8).stroke({ width: 3, color: 0x1c1917 });
    g.circle(-6, -2, 2.5).fill(0x1c1917).circle(8, -2, 2.5).fill(0x1c1917);
    g.moveTo(-6, 9).quadraticCurveTo(1, 3, 8, 9).stroke({ width: 2.5, color: 0x1c1917 });
    g.circle(14, 6, 2).fill(0x38bdf8);
    return true;
  }
  if (id === 'dumpster-fire') {
    g.roundRect(-30, -4, 60, 38, 5).fill(0x15803d).stroke({ width: 3, color: 0x1c1917 });
    g.rect(-34, -10, 68, 8).fill(0x166534).stroke({ width: 3, color: 0x1c1917 });
    g.poly([-14, -10, -6, -34, 0, -18, 8, -40, 14, -12]).fill(0xf97316).stroke({ width: 2, color: 0x7c2d12 });
    g.poly([-4, -10, 2, -26, 8, -10]).fill(0xfde047);
    return true;
  }
  if (id === 'terms-reader') {
    drawPerson(g, 0, -30, r, 0.55, false, 0x0ea5e9);
    g.roundRect(-12, -2, 24, 70, 3).fill(0xffffff).stroke({ width: 2.5, color: 0x1c1917 });
    for (let i = 0; i < 6; i++) g.moveTo(-8, 6 + i * 10).lineTo(8, 6 + i * 10).stroke({ width: 1.5, color: 0x6b7280 });
    g.roundRect(-14, -38, 28, 8, 3).stroke({ width: 2, color: 0x111827 });
    return true;
  }
  return false;
}

/** Oblique 3-D block: front face, lit top face and darker right side. (x, y) = top-left of the front face. */
export function block(g: Graphics, x: number, y: number, w: number, h: number, d: number, front: number, top: number, side: number) {
  g.poly([x, y, x + w, y, x + w + d, y - d, x + d, y - d]).fill(top).stroke({ width: 3, color: 0x1c1917, join: 'round' });
  g.poly([x + w, y, x + w + d, y - d, x + w + d, y + h - d, x + w, y + h]).fill(side).stroke({ width: 3, color: 0x1c1917, join: 'round' });
  g.rect(x, y, w, h).fill(front).stroke({ width: 3, color: 0x1c1917, join: 'round' });
}
