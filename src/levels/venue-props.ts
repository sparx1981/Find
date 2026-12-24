import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, shade, wallQuad } from '../engine/iso';
import { structureSections } from '../engine/spatial';
import { box, drum, fine, gold, ink, ivory, line, navy, plane, red, vehicle, vehicleSize, type Vehicle } from './iso-fittings';
import { object } from './moving-props';
import type { PaintCtx, Pt, Rect } from './schema';
import { seatGuest } from './seating';
import { wallLabel } from './signs';
import { chat, longTable, oak, picnic, roundTable, slate, steel, sky, tomato, walnut } from './venue-kit';

/** Outdoor ground, seating blocks and one-off fittings for the cutaway venues. */
export function roadway(g: Graphics, r: Rect, color = 0x8f9698, kerb = 0xeae0cd) {
  const w = r.u1 - r.u0, d = r.v1 - r.v0, along = w > d;
  isoFloor(g, r.u0, r.v0, w, d, color);
  for (let i = 40; i < (along ? w : d) - 80; i += 150) {
    if (along) isoFloor(g, r.u0 + i, r.v0 + d / 2 - 4, 74, 8, ivory, 1, false);
    else isoFloor(g, r.u0 + w / 2 - 4, r.v0 + i, 8, 74, ivory, 1, false);
  }
  for (const e of [-14, along ? d : w]) isoFloor(g, along ? r.u0 : r.u0 + e, along ? r.v0 + e : r.v0, along ? w : 14, along ? 14 : d, kerb);
}

export function crossing(g: Graphics, u: number, v: number, w: number, d: number, along: 'u' | 'v') {
  for (let i = 12; i < (along === 'u' ? w : d) - 20; i += 44)
    if (along === 'u') isoFloor(g, u + i, v, 24, d, ivory, 1, false); else isoFloor(g, u, v + i, w, 24, ivory, 1, false);
}

export function meadow(g: Graphics, r: Rect, color: number, tuft = shade(color, .8)) {
  const w = r.u1 - r.u0, d = r.v1 - r.v0;
  isoFloor(g, r.u0, r.v0, w, d, color);
  for (let i = 0; i < w * d / 11000; i++) {
    const p = P(r.u0 + (i * 619) % w, r.v0 + (i * 347) % d);
    g.moveTo(p.x - 6, p.y).lineTo(p.x - 3, p.y - 8).lineTo(p.x, p.y).lineTo(p.x + 4, p.y - 7).lineTo(p.x + 6, p.y).stroke({ ...fine, color: tuft });
  }
}

export function checker(g: Graphics, r: Rect, a: number, b: number, size = 66) {
  isoFloor(g, r.u0, r.v0, r.u1 - r.u0, r.v1 - r.v0, a);
  for (let i = 0, u = r.u0; u < r.u1 - 2; u += size, i++) for (let j = 0, v = r.v0; v < r.v1 - 2; v += size, j++)
    if ((i + j) % 2) isoFloor(g, u, v, Math.min(size, r.u1 - u), Math.min(size, r.v1 - v), b, 1, false);
  for (let u = r.u0 + size; u < r.u1 - 2; u += size) line(g, P(u, r.v0), P(u, r.v1), shade(a, .84), 1);
  for (let v = r.v0 + size; v < r.v1 - 2; v += size) line(g, P(r.u0, v), P(r.u1, v), shade(a, .84), 1);
}

export function carpet(g: Graphics, r: Rect, color: number, step = 52) {
  isoFloor(g, r.u0, r.v0, r.u1 - r.u0, r.v1 - r.v0, color);
  isoFloor(g, r.u0 + 13, r.v0 + 13, r.u1 - r.u0 - 26, r.v1 - r.v0 - 26, shade(color, 1.12));
  for (let u = r.u0 + 38; u < r.u1 - 24; u += step) for (let v = r.v0 + 38; v < r.v1 - 24; v += step)
    plane(g, [{ u: u - 8, v }, { u, v: v - 8 }, { u: u + 8, v }, { u, v: v + 8 }], shade(color, .9), false);
}

export function parked(ctx: PaintCtx, cars: readonly (readonly [number, number, Vehicle, number])[]) {
  for (const [u, v, kind, color] of cars) {
    const [w, d] = vehicleSize[kind];
    object(ctx, u, v, w, d, g => vehicle(g, u, v, kind, color));
  }
}

/** Bank of joined seats with occupants. Backs sit on the side nearest the viewer when `near`. */
export function seatRow(ctx: PaintCtx, u: number, v: number, seats: number, axis: 'u' | 'v', color: number,
  o: { near?: boolean; fill?: number; pitch?: number; facing?: 'left' | 'right'; back?: number } = {}) {
  const { near = false, fill = .78, pitch = 58, back = 34 } = o;
  const along = axis === 'u', length = seats * pitch;
  const facing = o.facing ?? (along ? (near ? 'right' : 'left') : (near ? 'left' : 'right'));
  const r: Rect = along ? { u0: u, v0: v, u1: u + length, v1: v + 44 } : { u0: u, v0: v, u1: u + 44, v1: v + length };
  const seat = (g: Graphics, a: number) => {
    const [x, y, w, d] = along ? [a + 3, v, pitch - 6, 40] : [u, a + 3, 40, pitch - 6];
    for (const e of [0, 1]) box(g, along ? x + 4 + e * (w - 14) : u + 17, along ? v + 17 : y + 4 + e * (d - 14), 6, 6, 27, slate);
    box(g, x, y, w, d, 8, color, 27);
  };
  const rest = (g: Graphics, a: number) => {
    if (along) box(g, a + 3, near ? v + 36 : v - 3, pitch - 6, 8, back, shade(color, near ? .92 : 1.06), 30);
    else box(g, near ? u + 36 : u - 3, a + 3, 8, pitch - 6, back, shade(color, near ? .92 : 1.06), 30);
  };
  ctx.structure(r, axis, () => {});
  for (let i = 0; i < seats; i++) {
    const a = (along ? u : v) + i * pitch, x = along ? a + pitch / 2 : u + 20, y = along ? v + 20 : a + pitch / 2, k = depth(x, y);
    ctx.prop(k, g => { if (!near) rest(g, a); seat(g, a); });
    if (ctx.r() < fill) seatGuest(ctx, x, y, 38, facing, k + 13);
    if (near) ctx.prop(k + 30, g => rest(g, a));
  }
}

export function hospitalBed(ctx: PaintCtx, u: number, v: number, blanket: number, patient = true) {
  ctx.fixture({ u0: u, v0: v, u1: u + 72, v1: v + 152 }, g => {
    for (const [a, b] of [[6, 10], [60, 10], [6, 138], [60, 138]]) { box(g, u + a, v + b, 5, 5, 22, steel); drum(g, u + a + 2, v + b + 2, 5, 5, slate); }
    box(g, u, v, 72, 152, 9, steel, 22);
    box(g, u + 3, v + 5, 66, 142, 12, 0xf4f1e8, 31);
    box(g, u, v - 4, 72, 7, 43, steel, 22);
    box(g, u + 12, v + 11, 48, 28, 9, ivory, 43);
    plane(g, [{ u: u + 1, v: v + 62, z: 46 }, { u: u + 71, v: v + 62, z: 46 }, { u: u + 71, v: v + 149, z: 46 }, { u: u + 1, v: v + 149, z: 46 }], blanket);
    wallQuad(g, 'A', v + 149, u + 1, u + 71, 28, 46, shade(blanket, .86)); wallQuad(g, 'B', u + 71, v + 62, v + 149, 28, 46, shade(blanket, .78));
    plane(g, [{ u: u + 1, v: v + 62, z: 47 }, { u: u + 71, v: v + 62, z: 47 }, { u: u + 71, v: v + 76, z: 47 }, { u: u + 1, v: v + 76, z: 47 }], ivory);
    if (patient) {
      const skin = [0xf0c6a0, 0xb67d55, 0x8a5a3c, 0xe2ab7f][Math.floor((u * 3 + v) / 40) % 4], hair = [0x3c302b, 0x9b9890, 0x7c4a2e][Math.floor((u + v) / 50) % 3];
      const h = P(u + 36, v + 34, 58), belly = P(u + 36, v + 104, 47);
      g.ellipse(h.x, h.y - 2, 16, 13).fill(hair).stroke(fine).ellipse(h.x - 1, h.y + 3, 12, 10).fill(skin).stroke(fine);
      line(g, { x: h.x - 7, y: h.y + 3 }, { x: h.x - 3, y: h.y + 4 }); line(g, { x: h.x + 2, y: h.y + 4 }, { x: h.x + 6, y: h.y + 3 });
      g.ellipse(h.x - 1, h.y + 9, 2.5, 1.8).fill(0x733d35);
      g.ellipse(belly.x, belly.y - 5, 30, 20).fill(shade(blanket, 1.08)).stroke(fine);
    }
  });
}

export function dripStand(ctx: PaintCtx, u: number, v: number) {
  object(ctx, u - 10, v - 10, 20, 20, g => {
    for (const [a, b] of [[-11, 0], [11, 0], [0, -11], [0, 11]]) line(g, P(u, v, 5), P(u + a, v + b, 2), steel, 3);
    line(g, P(u, v, 4), P(u, v, 128), steel, 3.4); line(g, P(u - 13, v, 128), P(u + 13, v, 128), steel, 3);
    const p = P(u + 12, v, 124); g.roundRect(p.x - 8, p.y, 16, 25, 4).fill(0xdfeeea).stroke(fine).rect(p.x - 7, p.y + 12, 14, 9).fill(0xe3a54a);
  });
}

/** Hanging curtain drawn as one sorted panel per 30 units. */
export function curtain(ctx: PaintCtx, axis: 'u' | 'v', at: number, from: number, to: number, color: number, h = 118, lift = 14) {
  const n = Math.max(1, Math.round((to - from) / 30));
  for (let i = 0; i < n; i++) {
    const a = from + (to - from) * i / n, b = from + (to - from) * (i + 1) / n;
    ctx.prop(axis === 'u' ? depth(b, at) : depth(at, b), g => {
      const face = axis === 'u' ? 'A' : 'B', q = (s: number, z: number) => axis === 'u' ? P(s, at, z) : P(at, s, z);
      wallQuad(g, face, at, a, b, lift, h, i % 2 ? color : shade(color, 1.13));
      for (const f of [.3, .66]) line(g, q(a + (b - a) * f, lift + 6), q(a + (b - a) * f, h - 5), shade(color, .78));
      line(g, q(a, h + 2), q(b, h + 2), steel, 3.4);
    });
  }
}

/** Ambulance: a van with a stripe, cross and beacon. */
export function ambulance(ctx: PaintCtx, u: number, v: number) {
  const [w, d] = vehicleSize.van;
  object(ctx, u, v, w, d, g => {
    vehicle(g, u, v, 'van', 0xf3e25c);
    wallQuad(g, 'A', v + d + .8, u + 14, u + w * .62, 26, 38, 0x3f9465);
    for (let a = u + 16; a < u + w * .6; a += 24) wallQuad(g, 'A', v + d + 1, a, a + 12, 26, 38, 0xf3e25c, 1, false);
    const p = P(u + w * .3, v + d + 1, 58); g.rect(p.x - 4, p.y - 11, 8, 22).fill(red).rect(p.x - 11, p.y - 4, 22, 8).fill(red);
    box(g, u + w * .62, v + 10, 14, d - 20, 9, 0x4d8bd0, 96);
  });
}

export function washerBank(ctx: PaintCtx, u: number, v: number, count: number, o: { tint?: number; stacked?: boolean; open?: number; size?: number } = {}) {
  const { size = 68, tint = 0xe5ebe6 } = o, h = o.stacked ? 158 : 84;
  for (let i = 0; i < count; i++) {
    const a = u + i * size;
    ctx.fixture({ u0: a, v0: v, u1: a + size, v1: v + 62 }, g => {
      box(g, a, v, size, 62, h, i % 2 ? tint : shade(tint, .94));
      for (const z of o.stacked ? [0, 78] : [0]) {
        const p = P(a + size / 2, v + 62.6, z + 36), load = [tomato, sky, gold, 0xe58aa4, 0x8cc3ae][(i * 2 + z) % 5];
        g.ellipse(p.x, p.y, 21, 24).fill(steel).stroke(ink).ellipse(p.x, p.y, 16, 19).fill(o.open === i && z === 0 ? 0x35424a : 0xa9d3dc).stroke(fine);
        if (o.open !== i || z) {
          g.moveTo(p.x - 14, p.y + 4).quadraticCurveTo(p.x - 4, p.y - 8, p.x + 5, p.y + 2).quadraticCurveTo(p.x + 12, p.y + 6, p.x + 13, p.y + 8).quadraticCurveTo(p.x, p.y + 23, p.x - 14, p.y + 4).fill(load).stroke({ ...fine, width: .9 });
          line(g, { x: p.x - 9, y: p.y - 10 }, { x: p.x - 3, y: p.y - 14 }, ivory, 2.4);
        }
        wallQuad(g, 'A', v + 62.8, a + 7, a + size - 7, z + 65, z + 76, 0x3f8c88);
        const k = P(a + size - 17, v + 63, z + 70); g.circle(k.x, k.y, 3).fill(gold).stroke({ ...fine, width: .8 });
      }
    });
  }
}

/** Overlapping suds with an inked rim. */
export function foam(g: Graphics, points: readonly (readonly [number, number, number])[], z = 0) {
  for (const pass of [0, 1]) for (const [u, v, r] of points) {
    const p = P(u, v, z);
    if (!pass) g.ellipse(p.x, p.y, r + 2, r * .66 + 2).fill(0x5f8590);
    else {
      g.ellipse(p.x, p.y, r, r * .66).fill(0xf6fbf8);
      for (const [x, y, s] of [[-.4, -.1, .22], [.25, .2, .17], [.1, -.3, .14]]) g.circle(p.x + x * r, p.y + y * r, r * s).stroke({ color: 0x9cc7cf, width: 1.4 });
    }
  }
}

/** Washing on a sagging line between two posts. */
export function washingLine(ctx: PaintCtx, from: readonly [number, number], to: readonly [number, number], seed: number, h = 128) {
  const [a, b] = [P(from[0], from[1], h), P(to[0], to[1], h)];
  for (const [u, v] of [from, to]) object(ctx, u - 5, v - 5, 10, 10, g => { box(g, u - 4, v - 4, 8, 8, h + 5, walnut); });
  ctx.prop(Math.max(depth(...from), depth(...to)) - 8, g => {
    const at = (t: number): Pt => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + Math.sin(Math.PI * t) * 20 });
    for (let i = 0; i < 16; i++) line(g, at(i / 16), at((i + 1) / 16), undefined, 1.6);
    const n = Math.floor(Math.hypot(b.x - a.x, b.y - a.y) / 42), slope = (b.y - a.y) / (b.x - a.x);
    for (let i = 0; i < n; i++) {
      const p = at((i + .6) / (n + .3)), c = [tomato, sky, gold, 0xe58aa4, 0x8cc3ae, ivory, 0xa08cc6][(i * 3 + seed) % 7], y = (x: number) => p.y + x * slope;
      const kind = (i + seed) % 5;
      if (kind === 0) g.poly([p.x - 15, y(-15), p.x + 15, y(15), p.x + 12, y(12) + 15, p.x + 4, y(4) + 13, p.x, y(0) + 9, p.x - 4, y(-4) + 13, p.x - 12, y(-12) + 15]).fill(c).stroke(fine); // pants
      else if (kind === 1) g.poly([p.x - 9, y(-9), p.x + 9, y(9), p.x + 18, y(18) + 13, p.x + 11, y(11) + 17, p.x + 10, y(10) + 41, p.x - 10, y(-10) + 41, p.x - 11, y(-11) + 17, p.x - 18, y(-18) + 13]).fill(c).stroke(fine); // shirt
      else if (kind === 2) for (const x of [-9, 6]) g.moveTo(p.x + x - 4, y(x - 4)).lineTo(p.x + x + 4, y(x + 4)).lineTo(p.x + x + 4, y(x) + 22).lineTo(p.x + x + 11, y(x) + 27).lineTo(p.x + x + 3, y(x) + 31).lineTo(p.x + x - 5, y(x) + 25).closePath().fill(c).stroke(fine); // socks
      else if (kind === 3) { for (const x of [-9, 9]) g.moveTo(p.x + x - 9, y(x) + 5).quadraticCurveTo(p.x + x, y(x) + 25, p.x + x + 9, y(x) + 5).closePath().fill(c).stroke(fine); line(g, { x: p.x - 16, y: y(-16) }, { x: p.x - 15, y: y(-15) + 8 }); line(g, { x: p.x + 16, y: y(16) }, { x: p.x + 15, y: y(15) + 8 }); } // bra
      else g.poly([p.x - 14, y(-14), p.x + 14, y(14), p.x + 14, y(14) + 38, p.x - 14, y(-14) + 38]).fill(c).stroke(fine).rect(p.x - 13, y(0) + 26, 26, 5).fill(shade(c, .8)); // towel
      for (const x of [-10, 10]) line(g, { x: p.x + x, y: y(x) - 4 }, { x: p.x + x, y: y(x) + 4 }, oak, 2.4);
    }
  });
}

/** Clothes on a wheeled rail. */
export function garmentRail(ctx: PaintCtx, u: number, v: number, length: number, axis: 'u' | 'v', palette: readonly number[]) {
  const along = axis === 'u', r: Rect = along ? { u0: u, v0: v, u1: u + length, v1: v + 34 } : { u0: u, v0: v, u1: u + 34, v1: v + length };
  const start = along ? u : v;
  ctx.structure(r, axis, (g, s) => {
    const q = (a: number, z: number) => along ? P(a, v + 17, z) : P(u + 17, a, z);
    line(g, q(s.from, 116), q(s.to, 116), steel, 4);
    line(g, q(s.from, 8), q(s.to, 8), steel, 4);
    if (s.index === 0) line(g, q(start, 3), q(start, 120), steel, 5);
    if (s.index === s.count - 1) line(g, q(start + length, 3), q(start + length, 120), steel, 5);
    for (let a = Math.ceil(s.from / 15) * 15; a < s.to; a += 15) {
      const c = palette[Math.floor(a / 15) % palette.length], p = q(a, 111), long = 52 + (a * 7) % 34;
      g.moveTo(p.x, p.y).lineTo(p.x + 11, p.y + 11).lineTo(p.x + 14, p.y + long).lineTo(p.x - 13, p.y + long - 2).lineTo(p.x - 9, p.y + 11).closePath().fill(c).stroke(fine);
      line(g, { x: p.x + 2, y: p.y + 16 }, { x: p.x + 3, y: p.y + long - 5 }, shade(c, .75), 1.2);
    }
  });
}

export function snowman(ctx: PaintCtx, u: number, v: number, s: number, hat: number, scarf: number) {
  object(ctx, u - 24 * s, v - 24 * s, 48 * s, 48 * s, g => {
    const p = P(u, v);
    for (const [y, r] of [[26, 34], [71, 26], [109, 19]]) g.ellipse(p.x, p.y - y * s, r * s, r * .92 * s).fill(0xfafcf9).stroke(ink);
    for (const y of [60, 72, 83]) g.circle(p.x + 2, p.y - y * s, 2.6 * s).fill(navy);
    for (const x of [-7, 7]) g.circle(p.x + x * s, p.y - 113 * s, 2.4 * s).fill(navy);
    g.poly([p.x, p.y - 109 * s, p.x + 19 * s, p.y - 104 * s, p.x, p.y - 103 * s]).fill(0xe8893d).stroke(fine);
    g.ellipse(p.x, p.y - 92 * s, 21 * s, 7 * s).fill(scarf).stroke(fine); g.rect(p.x + 8 * s, p.y - 91 * s, 9 * s, 26 * s).fill(scarf).stroke(fine);
    line(g, { x: p.x - 23 * s, y: p.y - 74 * s }, { x: p.x - 47 * s, y: p.y - 95 * s }, walnut, 3.6); line(g, { x: p.x + 23 * s, y: p.y - 74 * s }, { x: p.x + 46 * s, y: p.y - 90 * s }, walnut, 3.6);
    g.ellipse(p.x, p.y - 125 * s, 23 * s, 6 * s).fill(hat).stroke(fine).rect(p.x - 14 * s, p.y - 149 * s, 28 * s, 24 * s).fill(hat).stroke(fine);
  });
}

/** Continuous wall artwork, cut to the same sections as the wall behind it. */
export function backcloth(ctx: PaintCtx, wall: Rect, draw: (g: Graphics) => void) {
  for (const s of structureSections(wall, 'u')) ctx.mounted(s.depth + 1, parent => {
    const art = parent.addChild(new Graphics()), mask = parent.addChild(new Graphics());
    draw(art);
    const a = P(s.from, wall.v1).x - (s.index ? 0 : 40), b = P(s.to, wall.v1).x + (s.index === s.count - 1 ? 40 : 0);
    mask.rect(a, 0, b - a, ctx.H).fill(0xffffff);
    art.mask = mask;
  });
}

/** Decorated fir with a trunk and tiered, inked branches. */
export function firTree(ctx: PaintCtx, u: number, v: number, s: number, o: { baubles?: boolean; snow?: boolean } = {}) {
  const r = 22 * s;
  ctx.fixture({ u0: u - r, v0: v - r, u1: u + r, v1: v + r }, g => {
    const p = P(u, v);
    g.ellipse(p.x, p.y, 58 * s, 22 * s).fill({ color: 0x5f7a74, alpha: .28 });
    box(g, u - 9 * s, v - 9 * s, 18 * s, 18 * s, 34 * s, walnut);
    for (let i = 0; i < 4; i++) {
      const y = p.y - (24 + i * 36) * s, w = (68 - i * 14) * s, c = [0x477a55, 0x558b60][i % 2];
      g.moveTo(p.x, y - 66 * s).quadraticCurveTo(p.x + w * .4, y - 26 * s, p.x + w, y).quadraticCurveTo(p.x + w * .72, y + 9 * s, p.x + w * .5, y + 3 * s)
        .quadraticCurveTo(p.x + w * .25, y + 15 * s, p.x, y + 7 * s).quadraticCurveTo(p.x - w * .25, y + 15 * s, p.x - w * .5, y + 3 * s).quadraticCurveTo(p.x - w * .72, y + 9 * s, p.x - w, y)
        .quadraticCurveTo(p.x - w * .4, y - 26 * s, p.x, y - 66 * s).fill(c).stroke(ink);
      if (o.snow) g.moveTo(p.x, y - 64 * s).quadraticCurveTo(p.x + w * .3, y - 32 * s, p.x + w * .55, y - 20 * s).quadraticCurveTo(p.x + w * .2, y - 18 * s, p.x, y - 30 * s).quadraticCurveTo(p.x - w * .2, y - 18 * s, p.x - w * .55, y - 20 * s).quadraticCurveTo(p.x - w * .3, y - 32 * s, p.x, y - 64 * s).fill(0xf8fbfa).stroke({ ...fine, width: 1 });
      if (o.baubles) for (let n = -2; n <= 2; n++) g.circle(p.x + n * w * .32, y - (8 + (2 - Math.abs(n)) * 9) * s, 5 * s).fill([tomato, gold, sky, 0xe58aa4, ivory][(n + 2 + i * 2) % 5]).stroke(fine);
    }
    if (o.baubles) g.star(p.x, p.y - 200 * s, 5, 15 * s, 7 * s).fill(gold).stroke(ink);
  });
}

/** Airliner on its stand, nose pointing down-right. */
export function airliner(ctx: PaintCtx, u: number, v: number, length: number, livery: number, name: string) {
  ctx.fixture({ u0: u, v0: v - 42, u1: u + length, v1: v + 42 }, g => {
    const tail = P(u + 40, v, 62), nose = P(u + length - 40, v, 62), dx = nose.x - tail.x, dy = nose.y - tail.y;
    plane(g, [{ u: u + length * .42, v: v - 40, z: 58 }, { u: u + length * .56, v: v - 40, z: 58 }, { u: u + length * .36, v: v - 250, z: 74 }, { u: u + length * .28, v: v - 250, z: 74 }], 0xd9dfe0);
    for (const a of [.36, .84]) { const w = P(u + length * a, v + 18, 9); line(g, w, { x: w.x, y: w.y - 34 }, slate, 7); g.ellipse(w.x, w.y, 9, 11).fill(slate).stroke(ink); }
    g.moveTo(tail.x, tail.y).lineTo(nose.x, nose.y).stroke({ color: 0x26201e, width: 88, cap: 'round' });
    g.moveTo(tail.x, tail.y).lineTo(nose.x, nose.y).stroke({ color: 0xf4f3ec, width: 83, cap: 'round' });
    g.moveTo(tail.x + 4, tail.y + 24).lineTo(nose.x - 6, nose.y + 24).stroke({ color: 0xd3d9da, width: 26, cap: 'round' });
    g.moveTo(tail.x, tail.y + 13).lineTo(nose.x, nose.y + 13).stroke({ color: livery, width: 9, cap: 'round' });
    const n = Math.floor(length / 34);
    for (let i = 2; i < n - 1; i++) { const x = tail.x + dx * i / n, y = tail.y + dy * i / n - 7; g.roundRect(x - 4, y - 6, 8, 12, 3).fill(0x7db4c6).stroke({ ...fine, width: 1 }); }
    g.poly([nose.x + 12, nose.y - 22, nose.x + 31, nose.y - 10, nose.x + 32, nose.y + 3, nose.x + 9, nose.y - 8]).fill(0x5b93a8).stroke(fine);
    g.poly([tail.x - 34, tail.y - 24, tail.x - 60, tail.y - 142, tail.x - 24, tail.y - 126, tail.x + 34, tail.y - 24]).fill(livery).stroke(ink);
    g.circle(tail.x - 26, tail.y - 82, 13).fill(ivory).stroke(fine);
    plane(g, [{ u: u + length * .42, v: v + 34, z: 50 }, { u: u + length * .58, v: v + 34, z: 50 }, { u: u + length * .4, v: v + 235, z: 66 }, { u: u + length * .32, v: v + 235, z: 66 }], 0xe3e8e7);
    const e = P(u + length * .48, v + 112, 38); g.ellipse(e.x, e.y, 28, 19).fill(livery).stroke(ink).ellipse(e.x + 12, e.y + 5, 13, 14).fill(slate).stroke(fine);
  });
  ctx.mounted(depth(u + length, v + 44) + 2, parent => wallLabel(parent, name, 'A', v + 42, u + length * .6, u + length * .86, 76, 24, livery));
}

/** Rubber belt carrying luggage or trays. */
export function conveyor(ctx: PaintCtx, u: number, v: number, length: number, axis: 'u' | 'v', load: (g: Graphics, u: number, v: number, z: number, i: number) => void, h = 34) {
  const along = axis === 'u', r: Rect = along ? { u0: u, v0: v, u1: u + length, v1: v + 62 } : { u0: u, v0: v, u1: u + 62, v1: v + length };
  ctx.structure(r, axis, (g, s) => {
    const [a, b, w, d] = along ? [s.from, v, s.to - s.from, 62] : [u, s.from, 62, s.to - s.from];
    box(g, a, b, w, d, h, steel);
    if (along) isoBelt(g, a, b + 7, w, d - 14, h + 1); else isoBelt(g, a + 7, b, w - 14, d, h + 1);
    load(g, along ? (s.from + s.to) / 2 : u + 31, along ? v + 31 : (s.from + s.to) / 2, h + 1, s.index);
  });
}
function isoBelt(g: Graphics, u: number, v: number, w: number, d: number, z: number) {
  plane(g, [{ u, v, z }, { u: u + w, v, z }, { u: u + w, v: v + d, z }, { u, v: v + d, z }], 0x4a5157);
  for (let i = 1; i < 5; i++) if (w > d) line(g, P(u + w * i / 5, v, z), P(u + w * i / 5, v + d, z), 0x687076); else line(g, P(u, v + d * i / 5, z), P(u + w, v + d * i / 5, z), 0x687076);
}

export function suitcase(g: Graphics, u: number, v: number, z: number, color: number, tall = false) {
  const [w, d, h] = tall ? [30, 18, 44] : [46, 30, 18];
  box(g, u - w / 2, v - d / 2, w, d, h, color, z);
  for (const t of [.28, .72]) wallQuad(g, 'A', v + d / 2 + .5, u - w / 2 + w * t - 2, u - w / 2 + w * t + 2, z + 1, z + h - 1, shade(color, .72), 1, false);
  const p = P(u, v, z + h); g.roundRect(p.x - 7, p.y - 7, 14, 8, 3).stroke(ink);
  if (tall) wallQuad(g, 'A', v + d / 2 + .8, u - 5, u + 6, z + 14, z + 25, ivory);
}

/** Life on the ground behind the building: parking, picnics and small gossiping groups. */
export function backlot(ctx: PaintCtx, kind: 'cars' | 'park' | 'field', colors: readonly number[]) {
  const spots = [[620, -230], [860, -420], [1130, -250], [1120, -640], [1400, -420], [1330, -860], [1640, -620], [1690, -330], [1930, -390], [1560, -900], [1930, -640], [2150, -260]] as const;
  const g = ctx.ground.addChild(new Graphics());
  for (const [i, [a, b]] of spots.entries()) for (const left of [false, true]) {
    const u = left ? b : a, v = left ? a : b;
    if (left && v > 1480 && kind === 'field') continue;
    if (!ctx.isWalkable(u, v) || !ctx.isWalkable(u + 130, v + 180)) continue;
    const color = colors[(i + (left ? 1 : 0)) % colors.length], turn = (i + (left ? 1 : 0)) % 3;
    if (kind === 'cars') {
      for (const e of [-18, 128]) isoFloor(g, u + e, v - 20, 6, 230, ivory, 1, false);
      if (turn !== 2) parked(ctx, [[u, v, (['hatch', 'estate', 'van'] as const)[i % 3], color]]);
    } else if (turn === 0) picnic(ctx, u + 40, v + 50, color, i);
    else if (turn === 1) roundTable(ctx, u + 40, v + 50, { umbrella: color, laid: 'drinks', seed: i });
    else longTable(ctx, u, v, 170, 'u', { laid: 'brunch', bench: color });
    chat(ctx, u + 60, v + 280, 3); chat(ctx, u - 90, v + 110, 2);
  }
}
