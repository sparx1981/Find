import type { Graphics } from 'pixi.js';
import { INK, INNER, LW, P, isoBox, isoCylinder, lit, shade, wallQuad } from '../engine/iso';
import type { FloorPt, Pt } from './schema';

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

const rubber = 0x3e3e3a;
function wheel(g: Graphics, u: number, v: number, z: number, radius: number) {
  const p = P(u, v, z);
  g.ellipse(p.x, p.y, radius * 0.84, radius).fill(rubber).stroke(ink);
  g.ellipse(p.x, p.y, radius * 0.54, radius * 0.61).fill(0xa69d87).stroke(fine);
  g.circle(p.x, p.y, radius * 0.18).fill(navy);
}

export type Vehicle = 'hatch' | 'estate' | 'camper' | 'bus' | 'van';
export const vehicleSize: Record<Vehicle, readonly [number, number]> = {
  hatch: [154, 72], estate: [177, 75], camper: [230, 87], bus: [291, 93], van: [193, 84],
};

export function vehicle(g: Graphics, u: number, v: number, kind: Vehicle, color: number, loaded = false) {
  const [w, d] = vehicleSize[kind];
  const large = kind === 'camper' || kind === 'van' || kind === 'bus';
  const h = large ? 45 : 31;
  const front = u + w;
  const near = v + d;
  // Rocker panel and rear tyres sit below the body; the windows are in the two actual host planes.
  box(g, u + 9, v + 3, w - 18, d - 5, 13, rubber, 10);
  box(g, u, v, w, d, h, color, 18);
  for (const axle of [u + 32, front - 32]) wheel(g, axle, near + 0.5, 14, large ? 13 : 11);
  if (large) {
    const high = kind === 'bus' ? 76 : 58;
    box(g, u + 4, v + 2, w - 18, d - 4, high, kind === 'van' ? color : ivory, 18 + h);
    wallQuad(g, 'B', front - 13, v + 9, near - 9, h + 34, h + high + 9, navy);
    wallQuad(g, 'B', front - 12.5, v + 13, near - 13, h + 38, h + high + 4, glass, 1, false);
    const windowWidth = kind === 'van' ? 42 : 37;
    const start = kind === 'van' ? front - 62 : u + 16;
    for (let a = start; a < front - 52; a += windowWidth + 10) glassPane(g, a, near - 1.6, windowWidth, h + 35, 30);
    if (kind !== 'van') wallQuad(g, 'A', near, u + 3, front - 2, 34, 50, color, 1, false);
    const top = h + high + 18;
    box(g, u + w * 0.46, v + 18, 55, 39, 5, 0xc7c3a9, top);
    if (kind === 'bus') box(g, u + 21, v + 22, 52, 38, 5, 0xc7c3a9, top);
  } else {
    const a = u + (kind === 'estate' ? 13 : 28);
    const b = front - 57;
    const roof = h + 51;
    const belt = h + 18;
    plane(g, [{u:a-17,v:near,z:belt},{u:b+28,v:near,z:belt},{u:b,v:near-7,z:roof},{u:a,v:near-7,z:roof}], shade(color, 0.8));
    plane(g, [{u:b+28,v:near,z:belt},{u:b+28,v,z:belt},{u:b,v:v+7,z:roof},{u:b,v:near-7,z:roof}], navy);
    plane(g, [{u:b+25,v:near-6,z:belt+3},{u:b+25,v:v+6,z:belt+3},{u:b+2,v:v+11,z:roof-3},{u:b+2,v:near-11,z:roof-3}], glass, false);
    plane(g, [{u:a,v:v+7,z:roof},{u:b,v:v+7,z:roof},{u:b,v:near-7,z:roof},{u:a,v:near-7,z:roof}], color);
    const divide = (a + b) * 0.5;
    for (const [left, right] of [[a - 7, divide - 4], [divide + 3, b + 15]]) {
      plane(g, [{u:left,v:near-0.8,z:belt+3},{u:right,v:near-0.8,z:belt+3},
        {u:Math.min(right,b-3),v:near-6.2,z:roof-4},{u:Math.max(a+2,left),v:near-6.2,z:roof-4}], glass);
    }
    line(g, P(divide, near + 1, 26), P(divide, near + 1, belt), navy);
    for (const handle of [u + 51, u + 99]) line(g, P(handle, near + 1, 43), P(handle + 10, near + 1, 43), ivory, 2.3);
    if (loaded) {
      for (const q of [a + 8, b - 5]) box(g, q, v + 7, 5, d - 14, 4, navy, roof);
      const rack = (a + b) / 2;
      caseBag(g,rack - 34,v + 8,ivory,false,roof+5);
      caseBag(g,rack + 5,v + 24,gold,false,roof+5);
    }
  }
  for (const a of [v + 7, near - 19]) wallQuad(g, 'B', front + 0.7, a, a + 12, 32, 42, ivory);
  wallQuad(g, 'B', front + 0.8, v + d * 0.36, v + d * 0.67, 24, 32, navy);
  wallQuad(g, 'A', near + 0.5, u + 1, u + 10, 29, 42, red);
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
