import { Graphics } from 'pixi.js';

/**
 * Axonometric projection used by diagonal scenes (see docs/ART_DIRECTION_SPEC.md).
 * Floor axes: u runs down-right, v runs down-left, both at 30 degrees from horizontal.
 * Unit lengths along u / v project to ~1 screen px, z is height straight up.
 */
export const AX = 0.866;
export const AY = 0.5;
export const OX = 2048;
export const OY = -134;
export const INK = 0x181818;
export const LW = 5;

export const P = (u: number, v: number, z = 0) => ({ x: OX + (u - v) * AX, y: OY + (u + v) * AY - z });
/** Screen -> floor coordinates (z = 0). */
export const unproject = (x: number, y: number) => {
  const s = (y - OY) / AY, d = (x - OX) / AX;
  return { u: (s + d) / 2, v: (s - d) / 2 };
};
export const depth = (u: number, v: number) => u + v;

export interface Shades { top: number; left: number; right: number }
const poly = (g: Graphics, pts: { x: number; y: number }[], fill: number, alpha = 1) =>
  g.poly(pts.flatMap((p) => [p.x, p.y])).fill({ color: fill, alpha }).stroke({ width: LW, color: INK, join: 'round', cap: 'round' });

/** Shade a colour: factor < 1 darkens (flat, no gradients). */
export const shade = (c: number, f: number) => {
  const r = Math.round(((c >> 16) & 255) * f), gg = Math.round(((c >> 8) & 255) * f), b = Math.round((c & 255) * f);
  return (r << 16) | (gg << 8) | b;
};
export const lit = (base: number): Shades => ({ top: base, left: shade(base, 0.82), right: shade(base, 0.68) });

/** Flat floor quad on the ground plane. */
export function isoFloor(g: Graphics, u0: number, v0: number, w: number, d: number, fill: number, alpha = 1, outline = true) {
  const pts = [P(u0, v0), P(u0 + w, v0), P(u0 + w, v0 + d), P(u0, v0 + d)];
  g.poly(pts.flatMap((p) => [p.x, p.y])).fill({ color: fill, alpha });
  if (outline) g.poly(pts.flatMap((p) => [p.x, p.y])).stroke({ width: LW, color: INK, join: 'round', cap: 'round', alpha: 0.9 });
}

/** Box with u-face (right), v-face (left) and top, each a flat colour. Rect is [u0,u0+w] x [v0,v0+d], height h from z0. */
export function isoBox(g: Graphics, u0: number, v0: number, w: number, d: number, h: number, c: Shades, z0 = 0) {
  const u1 = u0 + w, v1 = v0 + d, z1 = z0 + h;
  poly(g, [P(u1, v0, z0), P(u1, v1, z0), P(u1, v1, z1), P(u1, v0, z1)], c.right); // faces +u (right)
  poly(g, [P(u0, v1, z0), P(u1, v1, z0), P(u1, v1, z1), P(u0, v1, z1)], c.left); // faces +v (left)
  poly(g, [P(u0, v0, z1), P(u1, v0, z1), P(u1, v1, z1), P(u0, v1, z1)], c.top);
}

/** Vertical quad on a wall plane. plane 'A': v = at (spans u). plane 'B': u = at (spans v). */
export function wallQuad(g: Graphics, plane: 'A' | 'B', at: number, a1: number, a2: number, z1: number, z2: number, fill: number, alpha = 1, ink = true) {
  const pt = (a: number, z: number) => (plane === 'A' ? P(a, at, z) : P(at, a, z));
  const pts = [pt(a1, z1), pt(a2, z1), pt(a2, z2), pt(a1, z2)];
  g.poly(pts.flatMap((p) => [p.x, p.y])).fill({ color: fill, alpha });
  if (ink) g.poly(pts.flatMap((p) => [p.x, p.y])).stroke({ width: LW, color: INK, join: 'round', cap: 'round' });
}

export const shadowOval = (g: Graphics, x: number, y: number, rx: number) => g.ellipse(x, y, rx, rx * 0.34).fill({ color: 0x000000, alpha: 0.18 });
