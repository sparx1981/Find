import type { Graphics } from 'pixi.js';
import { INK, INNER, LW, P, isoBox, isoCylinder, lit, shade, wallQuad } from '../engine/iso';
import type { FloorPt, Pt } from './schema';
import { drawProp } from './prop-art';

export const ivory = 0xf6ebd1;
export const navy = 0x284453;
export const glass = 0x94bac0;
export const gold = 0xe7aa49;
export const rust = 0xb95442;
export const red = 0xd75851;
export const ink = { color: INK, width: LW, cap: 'round', join: 'round' } as const;
export const fine = { ...ink, width: INNER };

export const box = (g: Graphics, u: number, v: number, w: number, d: number, h: number, color: number, z = 0) =>
  isoBox(g, u, v, w, d, h, lit(color), z);

export const drum = (g: Graphics, u: number, v: number, r: number, h: number, color: number, z = 0) =>
  isoCylinder(g, u, v, r, h, lit(color), z);

export function plane(g: Graphics, points: readonly FloorPt[], color: number, outline = true) {
  g.poly(points.flatMap(({ u, v, z }) => { const p = P(u, v, z); return [p.x, p.y]; })).fill(color);
  if (outline) g.stroke(ink);
}

export function line(g: Graphics, a: Pt, b: Pt, color = INK, width = INNER) {
  g.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ ...fine, color, width });
}

export function glassPane(g: Graphics, along: number, v: number, width: number, z: number, height: number) {
  wallQuad(g, 'A', v, along, along + width, z, z + height, navy);
  wallQuad(g, 'A', v + 0.4, along + 3, along + width - 3, z + 3, z + height - 3, glass, 1, false);
  line(g, P(along + width * 0.35, v + 1, z + 4), P(along + width * 0.72, v + 1, z + height - 4), 0xdbeddd);
}

export function lifebuoy(g: Graphics, u: number, v: number, z: number, radius = 14) {
  const p = P(u, v, z);
  g.circle(p.x, p.y, radius).fill(ivory).stroke(ink);
  g.circle(p.x, p.y, radius * 0.56).cut().stroke(fine);
  for (const angle of [-Math.PI / 2, 0, Math.PI / 2, Math.PI]) {
    const ring = radius * 0.77, start = angle - 0.23;
    g.moveTo(p.x + Math.cos(start) * ring,p.y + Math.sin(start) * ring)
      .arc(p.x, p.y, ring, start, angle + 0.23).stroke({ color: red, width: radius * 0.37 });
  }
}

export function rope(g: Graphics, a: Pt, b: Pt, sag: number, color = 0xe2c28d) {
  const control = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + sag };
  g.moveTo(a.x, a.y).quadraticCurveTo(control.x, control.y, b.x, b.y).stroke({ ...ink, width: 5 });
  g.moveTo(a.x, a.y).quadraticCurveTo(control.x, control.y, b.x, b.y).stroke({ ...fine, color, width: 2.6 });
}

export function rails(g: Graphics, u0: number, v0: number, u1: number, v1: number, z: number, h: number, color = navy) {
  const pieces = Math.ceil(Math.hypot(u1 - u0, v1 - v0) / 47);
  for (let i = 0; i <= pieces; i++) {
    const u = u0 + (u1 - u0) * i / pieces;
    const v = v0 + (v1 - v0) * i / pieces;
    line(g, P(u, v, z), P(u, v, z + h), color, 3);
  }
  for (const tier of [0.42, 1]) line(g, P(u0, v0, z + h * tier), P(u1, v1, z + h * tier), color, 3);
}

export function pallet(g: Graphics, u: number, v: number, color: number, z = 0) {
  for (const beam of [0, 27, 54]) box(g, u + beam, v, 13, 58, 6, 0xaa8257, z);
  for (const board of [1, 14, 27, 40, 53]) box(g, u, v + board, 68, 8, 4, 0xc6a578, z + 6);
  box(g, u + 5, v + 6, 56, 44, 32, color, z + 10);
  box(g, u + 28, v + 6, 7, 44, 2, 0xe8d9a5, z + 42);
  wallQuad(g, 'A', v + 50, u + 28, u + 35, z + 10, z + 43, 0xd8c18c, 1, false);
  wallQuad(g, 'A', v + 50.2, u + 40, u + 52, z + 21, z + 29, ivory, 1, false);
}

export function caseBag(g: Graphics, u: number, v: number, color: number, upright = false, z = 0) {
  const h = upright ? 37 : 18;
  const d = upright ? 20 : 34;
  box(g, u, v, 43, d, h, color, z);
  box(g, u + 14, v + d * 0.42, 15, 4, 4, navy, z + h + 1);
  for (const seam of [7, 35]) {
    line(g, P(u + seam, v + 1, z + h + 1), P(u + seam, v + d, z + h + 1), shade(color, 0.73), 2);
    line(g, P(u + seam, v + d + 0.2, z + 2), P(u + seam, v + d + 0.2, z + h), shade(color, 0.65), 2);
  }
  wallQuad(g, 'A', v + d + 1, u + 20, u + 29, z + h * 0.48, z + h * 0.72, ivory, 1, false);
}

export function freight(g: Graphics, u: number, v: number, length: number, color: number, z = 0) {
  const width = 99, height = 102;
  box(g, u, v, length, width, height, color, z);
  for (let a = 12; a < length - 7; a += 10) {
    line(g, P(u + a, v + width + 0.4, z + 4), P(u + a, v + width + 0.4, z + height - 5), shade(color, 0.61), 2);
    line(g, P(u + a + 3, v + width + 0.4, z + 6), P(u + a + 3, v + width + 0.4, z + height - 6), shade(color, 1.17));
    line(g, P(u + a, v + 3, z + height + 0.5), P(u + a, v + width - 4, z + height + 0.5), shade(color, 0.83));
  }
  for (const a of [10, 37, 64, 88]) {
    line(g, P(u + length + 0.5, v + a, z + 8), P(u + length + 0.5, v + a, z + height - 8), shade(color, 0.59), 3);
    line(g, P(u + length + 0.6, v + a, z + 43), P(u + length + 0.6, v + a + 9, z + 43), ivory, 2);
  }
  wallQuad(g, 'A', v + width + 1, u + 24, u + 75, z + 53, z + 70, ivory);
  for (let a = 31; a < 68; a += 5) line(g, P(u + a, v + width + 2, z + 57), P(u + a, v + width + 2, z + 65), navy);
}

export type Vehicle = 'hatch' | 'estate' | 'camper' | 'bus' | 'van';
export const vehicleSize: Record<Vehicle, readonly [number, number]> = {
  hatch: [154, 72], estate: [177, 75], camper: [230, 87], bus: [291, 93], van: [193, 84],
};

export function vehicle(g: Graphics, u: number, v: number, kind: Vehicle, color: number, loaded = false) {
  const art = loaded && kind === 'estate' ? 'vehicle-estate-loaded' : `vehicle-${kind}` as const;
  drawProp(g, art, P(u, v, 0), { paint: color });
  if (loaded && kind === 'hatch') {
    // Only the estate has a loaded painting; the hatchback carries its cases on top.
    caseBag(g, u + 38, v + 8, ivory, false, 87);
    caseBag(g, u + 56, v + 24, gold, false, 87);
  }
}

export function lamp(g: Graphics, u: number, v: number, h: number) {
  drum(g,u,v,12,8,navy);
  drum(g,u,v,4,h,navy,8);
  box(g,u-4,v,8,46,7,navy,h+2);
  box(g,u-10,v+31,21,25,8,0x687673,h+3);
  box(g,u-7,v+36,15,16,4,ivory,h-1);
}

export function pennant(g: Graphics, u: number, v: number, h: number, color: number) {
  const a = P(u, v, h);
  g.moveTo(a.x,a.y).bezierCurveTo(a.x+17,a.y-11,a.x+20,a.y+2,a.x+45,a.y-6)
    .quadraticCurveTo(a.x+39,a.y+14,a.x+16,a.y+13).lineTo(a.x,a.y+17)
    .closePath().fill(color).stroke(ink);
}
