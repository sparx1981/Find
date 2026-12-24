import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, shade, wallQuad } from '../engine/iso';
import { ellipseFootprint, rectangleFootprint } from '../engine/spatial';
import { box, drum, fine, gold, ink, ivory, lamp, line, navy, plane, type Vehicle } from './iso-fittings';
import { object, refuseBin } from './moving-props';
import { tree } from './outdoor-details';
import { distributeCast, tiledDeck } from './scene-details';
import type { PaintCtx, Pt, Rect } from './schema';
import { seatGuest } from './seating';
import { butter, chat, leaf, longTable, lowWall, mint, oak, pink, plaque, player, roundTable, sky, slate, steel, tomato, walnut } from './venue-kit';
import { backlot, crossing, parked, roadway } from './venue-props';

const fur = 0x26201e;
const brights = [tomato, sky, gold, mint, pink, 0x7d66a8, leaf];

/* ---------- the neighbourhood around a cutaway building ---------- */

export function townGround(g: Graphics, paving: number, road = true) {
  tiledDeck(g, { u0: -1300, v0: -1300, u1: 4600, v1: 4600 }, -4, paving, 88);
  if (road) { roadway(g, { u0: -1300, v0: 2820, u1: 4600, v1: 3140 }, 0x8c959c); crossing(g, 1330, 2830, 260, 300, 'u'); }
}

type TownOptions = { colors: readonly number[]; back: 'cars' | 'park' | 'field'; right?: 'terrace' | 'cars' | 'bare'; road?: boolean };
/** Street, parking, trees and passers-by to the edges of the map. Buildings occupy u 260-2820, v 260-2360. */
export function townEdge(ctx: PaintCtx, { colors, back, right = 'terrace', road = true }: TownOptions) {
  const c = (i: number) => colors[i % colors.length];
  backlot(ctx, back, colors);
  if (road) parked(ctx, [[-200, 2850, 'hatch', c(0)], [220, 3000, 'van', c(1)], [640, 2850, 'estate', c(2)], [980, 3000, 'hatch', c(3)], [1700, 2850, 'bus', c(4)], [2180, 3000, 'hatch', ivory], [2560, 2850, 'camper', c(5)]]);
  for (const [i, v] of [420, 760, 1100, 1440, 1780, 2120].entries()) {
    if (right === 'terrace') {
      roundTable(ctx, 2990, v, { umbrella: i % 2 ? undefined : c(i), laid: i % 2 ? 'drinks' : 'brunch', seat: c(i + 1) });
      longTable(ctx, 3180, v - 60, 170, 'v', { laid: i % 2 ? 'brunch' : 'drinks', bench: c(i + 2) });
    } else if (right === 'cars') {
      for (const u of [2980, 3300]) { isoFloor(ctx.ground.addChild(new Graphics()), u - 20, v - 40, 250, 6, ivory, 1, false); if ((i * 3 + u / 10) % 5) parked(ctx, [[u, v, (['hatch', 'estate', 'hatch', 'van'] as const satisfies readonly Vehicle[])[i % 4], c(i + u / 20)]]); }
    }
  }
  for (const [u, v, s] of [[60, 420, 90], [60, 820, 96], [50, 1240, 88], [60, 1660, 94], [60, 2080, 90], [540, 80, 90], [1000, 60, 96], [1480, 80, 88], [1960, 60, 94], [2440, 80, 90], [2860, 100, 92], [3580, 600, 90], [3580, 1080, 94], [3560, 1560, 88], [3540, 2040, 92], [420, 3300, 92], [1100, 3320, 96], [1780, 3300, 92], [2420, 3290, 94], [2880, 2660, 84], [180, 2560, 84]] as const)
    tree(ctx, u, v, s, [0x7fae6b, 0x92b56a, 0x6d9f72][Math.round(u / 10) % 3], v % 2);
  for (const [u, v] of [[420, 2770], [1240, 2770], [1700, 2770], [2460, 2770], [2880, 600], [2880, 1500]]) ctx.fixture(ellipseFootprint(u, v, 14, 14), g => lamp(g, u, v, 158));
  for (const [u, v] of [[1180, 2440], [1740, 2440], [2880, 1960]]) object(ctx, u, v, 36, 41, g => refuseBin(g, u, v, slate));
  for (const [i, u] of [240, 700, 2060, 2560].entries()) longTable(ctx, u, 2660, 170, 'u', { laid: i % 2 ? 'brunch' : 'drinks', bench: c(i) });
}

export function townCrowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[320, 2520, 3], [1440, 2560, 4], [1660, 2640, 3], [2560, 2520, 3], [2720, 2700, 3], [2890, 860, 2], [2890, 1240, 3], [2900, 1720, 3], [3120, 2280, 3], [130, 620, 3], [130, 1440, 3], [140, 1900, 2]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [
    [40, 2400, 2960, 2790, 22, 5, 0, ['walk', 'carry', 'phone', 'gesture']], [2850, 330, 3420, 2360, 5, 14, 0, ['walk', 'carry', 'phone']],
    [100, 330, 230, 2320, 1, 15, 0, ['walk', 'phone']], [330, 100, 2820, 230, 17, 1, 0, ['walk', 'phone']],
    [180, 3160, 2700, 3400, 18, 3, 0, ['walk', 'carry', 'walkAway']], [1350, 2840, 1570, 3130, 3, 3, 0, ['walk']],
  ]);
}

/** Named gateway across the front wall at v=2360 or the right wall at u=2820. */
export function gateway(ctx: PaintCtx, axis: 'A' | 'B', at: number, from: number, to: number, text: string, plate: number, color = ivory) {
  const a = axis === 'A';
  for (const x of [from - 18, to]) ctx.fixture(a ? { u0: x, v0: at - 2, u1: x + 18, v1: at + 16 } : { u0: at - 2, v0: x, u1: at + 16, v1: x + 18 }, g => a ? box(g, x, at - 2, 18, 18, 150, ivory) : box(g, at - 2, x, 18, 18, 150, ivory));
  ctx.prop(at + to + 34, g => a ? box(g, from - 36, at - 14, to - from + 72, 46, 48, plate, 150) : box(g, at - 14, from - 36, 46, to - from + 72, 48, plate, 150));
  plaque(ctx, text, axis, at + 33, from - 24, to + 24, 174, color, plate, 36);
}

/* ---------- wedding ---------- */

export function flowerArch(ctx: PaintCtx, u: number, v: number, w: number, tint: readonly number[]) {
  for (const a of [u, u + w]) object(ctx, a, v, 14, 14, g => box(g, a, v, 14, 14, 128, ivory));
  ctx.prop(depth(u + w, v) + 16, g => { for (let i = 0; i <= 30; i++) { const t = i / 30 * Math.PI, p = P(u + 7 + w / 2 - Math.cos(t) * w / 2, v + 10, 118 + Math.sin(t) * 62); g.circle(p.x + (i * 7) % 9 - 4, p.y + (i * 5) % 9 - 4, 11 + i % 4).fill(i % 3 ? tint[i % tint.length] : leaf).stroke({ ...fine, width: 1 }); } });
}

export function weddingCake(ctx: PaintCtx, u: number, v: number, wonky = false) {
  ctx.fixture(ellipseFootprint(u, v, 62, 62), g => {
    drum(g, u, v, 62, 42, 0xf6eef0); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; if (Math.sin(a) > -.2) { const p = P(u, v, 38); g.ellipse(p.x + Math.cos(a) * 74, p.y + Math.sin(a) * 36 + 7, 11, 8).fill(pink).stroke({ ...fine, width: 1 }); } }
    for (let i = 0; i < 6; i++) { const r = 47 - i * 7, z = 42 + i * 27, lean = wonky ? i * i * 1.5 : 0; drum(g, u + lean, v - lean, r, 27, i % 2 ? 0xf7cfd9 : ivory, z); const p = P(u + lean, v - lean, z + 4); for (let k = 0; k < 9; k++) { const a = .1 + k / 8 * (Math.PI - .2); g.circle(p.x + Math.cos(a) * r * 1.22, p.y + Math.sin(a) * r * .6, 4).fill(k % 2 ? tomato : ivory).stroke({ ...fine, width: .9 }); } }
    const p = P(u + (wonky ? 38 : 0), v - (wonky ? 38 : 0), 206); g.poly([p.x - 13, p.y, p.x - 6, p.y - 24, p.x, p.y]).fill(ivory).stroke(fine).rect(p.x + 3, p.y - 23, 8, 23).fill(navy).stroke(fine); for (const x of [-6, 7]) g.circle(p.x + x, p.y - 27, 5).fill(0xe7b48d).stroke(fine);
  });
}

export function bouncyCastle(ctx: PaintCtx, u: number, v: number, a: number, b: number) {
  const w = 260, d = 230;
  ctx.fixture({ u0: u, v0: v, u1: u + w, v1: v + d }, g => {
    box(g, u, v, w, d, 34, a); for (let i = 1; i < 7; i++) line(g, P(u + i * w / 7, v + 20, 34.5), P(u + i * w / 7, v + d, 34.5), shade(a, .75), 2);
    box(g, u, v, w, 26, 118, b, 34); box(g, u, v, 26, d, 86, b, 34); box(g, u + w - 26, v, 26, d, 60, b, 34);
    for (const [x, y] of [[u + 16, v + 16], [u + w - 16, v + 16], [u + 16, v + d - 16], [u + w - 16, v + d - 16]]) { drum(g, x, y, 24, 150, a, 34); const p = P(x, y, 184); g.poly([p.x - 35, p.y, p.x, p.y - 62, p.x + 35, p.y]).fill(tomato).stroke(ink); }
  });
}

/* ---------- supermarket ---------- */

/** Double-sided aisle shelving full of stock. `kind` changes the goods. */
export function gondola(ctx: PaintCtx, u: number, v: number, length: number, axis: 'u' | 'v', color: number, tint: readonly number[], kind: 'tins' | 'boxes' | 'bottles' | 'rolls') {
  const D = 70, along = axis === 'u';
  ctx.structure(along ? { u0: u, v0: v, u1: u + length, v1: v + D } : { u0: u, v0: v, u1: u + D, v1: v + length }, axis, (g, s) => {
    const w = s.to - s.from, B = (a: number, b: number, l: number, d: number, h: number, c: number, z: number) => along ? box(g, a, v + b, l, d, h, c, z) : box(g, u + b, a, d, l, h, c, z);
    B(s.from, 0, w, D, 12, color, 0); B(s.from, 0, w, 34, 112, shade(color, 1.12), 12);
    for (let z = 0; z < 3; z++) {
      const base = 14 + z * 38; B(s.from, 34, w, 34, 4, ivory, base);
      const n = Math.max(2, Math.round(w / (kind === 'rolls' ? 24 : 17)));
      for (let i = 0; i < n; i++) {
        const a = s.from + 3 + i * (w - 4) / n, l = (w - 4) / n - 3, c = tint[(Math.floor(i / 3) + z * 2 + s.index) % tint.length], h = 17 + (i + z) % 3 * 3, m = a + l / 2;
        if (kind === 'boxes') B(a, 40, l, 20, h + 6, c, base + 4);
        else { const [x, y] = along ? [m, v + 54] : [u + 54, m]; drum(g, x, y, Math.min(9, l / 1.8), kind === 'bottles' ? h : kind === 'rolls' ? 24 : h, c, base + 4); if (kind === 'bottles') drum(g, x, y, 3.5, 9, shade(c, .7), base + 4 + h); }
      }
    }
    for (let i = 0; i < 3; i++) B(s.from + 5 + i * w / 3, 6, w / 3 - 9, 22, 12 + i * 5, tint[(i + s.index) % tint.length], 124);
  });
}

export function chestFreezer(ctx: PaintCtx, u: number, v: number, length: number, axis: 'u' | 'v') {
  const along = axis === 'u', D = 84;
  ctx.structure(along ? { u0: u, v0: v, u1: u + length, v1: v + D } : { u0: u, v0: v, u1: u + D, v1: v + length }, axis, (g, s) => {
    const w = s.to - s.from, [a, b, l, d] = along ? [s.from, v, w, D] : [u, s.from, D, w];
    box(g, a, b, l, d, 50, 0xe7eef0); plane(g, [{ u: a + 6, v: b + 6, z: 50.5 }, { u: a + l - 6, v: b + 6, z: 50.5 }, { u: a + l - 6, v: b + d - 6, z: 50.5 }, { u: a + 6, v: b + d - 6, z: 50.5 }], 0x9ed4e4);
    const cw = (l - 20) / 3, cd = (d - 20) / 3;
    for (let i = 0; i < 9; i++) { const x = a + 10 + (i % 3) * cw, y = b + 10 + Math.floor(i / 3) * cd, tone = [0x5fa9c4, tomato, ivory, leaf, gold, pink][(i * 2 + s.index) % 6]; plane(g, [{ u: x, v: y, z: 51 }, { u: x + cw - 5, v: y, z: 51 }, { u: x + cw - 5, v: y + cd - 5, z: 51 }, { u: x, v: y + cd - 5, z: 51 }], tone, false); line(g, P(x + 3, y + cd / 2, 51.4), P(x + cw - 9, y + cd / 2, 51.4), shade(tone, .72), 2.4); }
    if (along) wallQuad(g, 'A', v + D + .6, s.from, s.to, 16, 30, 0x5fa9c4, 1, false); else wallQuad(g, 'B', u + D + .6, s.from, s.to, 16, 30, 0x5fa9c4, 1, false);
  });
}

export function produceStand(ctx: PaintCtx, u: number, v: number, kinds: readonly ('apples' | 'oranges' | 'lettuce' | 'aubergines' | 'bananas')[]) {
  const w = 74;
  kinds.forEach((kind, i) => ctx.fixture({ u0: u + i * w, v0: v, u1: u + (i + 1) * w, v1: v + 92 }, g => {
    const a = u + i * w; box(g, a, v, w, 92, 34, oak); box(g, a, v, w, 34, 24, oak, 34);
    for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) {
      const p = P(a + 11 + k * 17, v + 12 + r * 17, r < 2 ? 63 : 39);
      if (kind === 'aubergines') { g.ellipse(p.x, p.y, 13, 6).fill(0x70447e).stroke({ ...fine, width: 1 }).ellipse(p.x - 11, p.y - 2, 4, 4).fill(leaf); }
      else if (kind === 'bananas') g.moveTo(p.x - 10, p.y - 4).quadraticCurveTo(p.x, p.y + 10, p.x + 11, p.y - 4).quadraticCurveTo(p.x, p.y + 2, p.x - 10, p.y - 4).fill(gold).stroke({ ...fine, width: 1 });
      else g.circle(p.x, p.y - 2, kind === 'lettuce' ? 10 : 8).fill(kind === 'lettuce' ? (r + k) % 2 ? leaf : 0x9bcb73 : kind === 'apples' ? (k % 3 ? tomato : 0x9bcb5a) : 0xf39a3a).stroke({ ...fine, width: 1 });
    }
  }));
}

/* ---------- gallery ---------- */

type Canvas = 'blocks' | 'portrait' | 'blank' | 'banana' | 'dots' | 'pigeon' | 'landscape' | 'drip';
export function painting(ctx: PaintCtx, axis: 'A' | 'B', at: number, start: number, w: number, z: number, h: number, kind: Canvas, tone: number, frame = gold) {
  ctx.mounted(at + start + w + 4, parent => {
    const g = parent.addChild(new Graphics()), q = (a: number, b: number): Pt => axis === 'A' ? P(start + w * a, at + 1.6, z + h * b) : P(at + 1.6, start + w * (1 - a), z + h * b);
    const poly = (pts: readonly (readonly [number, number])[], c: number, edge = true) => { g.poly(pts.flatMap(([a, b]) => { const p = q(a, b); return [p.x, p.y]; })).fill(c); if (edge) g.stroke(fine); };
    const blob = (a: number, b: number, r: number, c: number) => { const p = q(a, b); g.circle(p.x, p.y, r).fill(c).stroke({ ...fine, width: 1 }); };
    wallQuad(g, axis, at + .8, start - 7, start + w + 7, z - 7, z + h + 7, frame); wallQuad(g, axis, at + 1.2, start, start + w, z, z + h, kind === 'blank' ? ivory : tone);
    if (kind === 'blocks') for (const [a, b, c, d, k] of [[0, 0, .45, .4, tomato], [.45, 0, 1, .25, gold], [.45, .25, .75, 1, ivory], [0, .4, .45, 1, sky], [.75, .25, 1, .7, navy]] as const) poly([[a, b], [c, b], [c, d], [a, d]], k);
    else if (kind === 'portrait') { poly([[.15, 0], [.3, .34], [.7, .34], [.85, 0]], tomato); const p = q(.5, .56); g.ellipse(p.x, p.y, w * .17, h * .24).fill(0xe7b48d).stroke(fine); blob(.42, .6, 2.6, navy); blob(.58, .6, 2.6, navy); blob(.5, .43, 5, 0x7a3d35); const e = q(.5, .78); g.ellipse(e.x, e.y, w * .19, h * .09).fill(walnut).stroke(fine); }
    else if (kind === 'banana') { const p = q(.5, .5); g.moveTo(p.x - 24, p.y - 10).quadraticCurveTo(p.x, p.y + 26, p.x + 25, p.y - 9).quadraticCurveTo(p.x, p.y + 6, p.x - 24, p.y - 10).fill(gold).stroke(ink); poly([[.42, .34], [.5, .3], [.6, .68], [.52, .72]], 0xbfc6c7); }
    else if (kind === 'dots') for (let i = 0; i < 20; i++) blob(.12 + (i % 5) * .19, .14 + Math.floor(i / 5) * .24, 5.5, brights[(i * 3) % 7]);
    else if (kind === 'pigeon') { const p = q(.5, .42); g.ellipse(p.x, p.y, w * .24, h * .2).fill(0x7d8794).stroke(ink).circle(p.x + w * .2, p.y - h * .24, w * .1).fill(0x5f7f74).stroke(ink); line(g, { x: p.x + w * .29, y: p.y - h * .23 }, { x: p.x + w * .39, y: p.y - h * .19 }, gold, 5); blob(.5, .5, 0, ivory); }
    else if (kind === 'landscape') { poly([[0, 0], [1, 0], [1, .4], [.7, .52], [.4, .36], [0, .48]], leaf); poly([[.3, .4], [.55, .8], [.8, .47]], slate); blob(.2, .8, 8, gold); }
    else if (kind === 'drip') for (let i = 0; i < 13; i++) { const a = .06 + i * .073, b = .2 + ((i * 7) % 10) * .06; line(g, q(a, .98), q(a, b), brights[i % 7], 5); blob(a, b, 4, brights[i % 7]); }
  });
}

export function sculpture(ctx: PaintCtx, u: number, v: number, kind: 'nude' | 'finger' | 'balloon' | 'bean' | 'bin' | 'bust', color = 0xe9e6dc) {
  ctx.fixture({ u0: u - 36, v0: v - 36, u1: u + 36, v1: v + 36 }, g => {
    const h = kind === 'bin' || kind === 'bust' ? 62 : 38; box(g, u - 36, v - 36, 72, 72, h, 0xf0eee6); const p = P(u, v, h), marble = { width: 2.2, color: fur } as const;
    const limb = (pts: readonly number[], w: number) => { for (const [c, k] of [[fur, w + 5], [color, w]] as const) { g.moveTo(p.x + pts[0], p.y + pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(p.x + pts[i], p.y + pts[i + 1]); g.stroke({ color: c, width: k, cap: 'round', join: 'round' }); } };
    if (kind === 'nude') { limb([-9, -2, -11, -34, -7, -62], 13); limb([12, -2, 9, -36, 6, -62], 13); g.poly([p.x - 17, p.y - 58, p.x - 24, p.y - 108, p.x + 22, p.y - 108, p.x + 15, p.y - 58]).fill(color).stroke(marble); limb([-24, -102, -38, -78, -22, -62], 9); limb([22, -102, 36, -122, 20, -140], 9); g.ellipse(p.x, p.y - 126, 13, 16).fill(color).stroke(marble); g.ellipse(p.x, p.y - 139, 14, 7).fill(shade(color, .9)).stroke(fine); for (const x of [-7, 0, 7]) g.ellipse(p.x + x, p.y - 57 + Math.abs(x) * .4, 6, 11).fill(leaf).stroke(fine); line(g, { x: p.x - 9, y: p.y - 92 }, { x: p.x + 8, y: p.y - 92 }, shade(color, .7)); }
    else if (kind === 'finger') { g.roundRect(p.x - 25, p.y - 46, 50, 50, 11).fill(color).stroke(marble); g.roundRect(p.x - 9, p.y - 112, 19, 74, 9).fill(color).stroke(marble); for (const x of [-26, 9]) g.roundRect(p.x + x, p.y - 64, 18, 34, 8).fill(color).stroke(marble); g.roundRect(p.x + 19, p.y - 50, 16, 34, 7).fill(color).stroke(marble); limb([-24, -22, 4, -29], 13); g.roundRect(p.x - 5, p.y - 109, 11, 15, 4).fill(shade(color, 1.08)).stroke(fine); }
    else if (kind === 'balloon') { const o = (x: number, y: number, a: number, b: number) => g.ellipse(p.x + x, p.y + y, a, b).fill(color).stroke(marble); o(-25, -14, 10, 17); o(-9, -10, 10, 17); o(18, -14, 10, 17); o(33, -10, 10, 17); o(4, -38, 33, 12); o(33, -58, 10, 17); o(27, -84, 9, 16); o(41, -84, 9, 16); o(46, -66, 16, 9); o(-32, -56, 7, 18); g.ellipse(p.x - 4, p.y - 43, 12, 3).fill(shade(color, 1.35)); }
    else if (kind === 'bean') { g.ellipse(p.x, p.y - 34, 46, 34).fill(steel).stroke(marble).ellipse(p.x - 12, p.y - 45, 23, 12).fill(0xe3edf0).ellipse(p.x + 10, p.y - 18, 25, 9).fill(shade(steel, .8)); }
    else if (kind === 'bin') { drum(g, u, v, 21, 46, slate, h); for (const [x, y, c] of [[-12, -47, ivory], [6, -51, gold], [14, -45, tomato], [-2, -54, sky]] as const) g.poly([p.x + x - 8, p.y + y + 5, p.x + x, p.y + y - 9, p.x + x + 10, p.y + y + 6]).fill(c).stroke(fine); }
    else { g.poly([p.x - 27, p.y, p.x - 21, p.y - 25, p.x - 7, p.y - 35, p.x + 7, p.y - 35, p.x + 21, p.y - 25, p.x + 27, p.y]).fill(color).stroke(marble).ellipse(p.x, p.y - 52, 17, 22).fill(color).stroke(marble).ellipse(p.x, p.y - 68, 19, 10).fill(shade(color, .9)).stroke(fine); line(g, { x: p.x - 9, y: p.y - 55 }, { x: p.x - 3, y: p.y - 53 }); line(g, { x: p.x + 3, y: p.y - 53 }, { x: p.x + 9, y: p.y - 55 }); line(g, { x: p.x - 5, y: p.y - 41 }, { x: p.x + 5, y: p.y - 41 }); }
  });
}

/* ---------- gym ---------- */

const runners = ['walk', 'walk', 'gesture'] as const;
export function treadmill(ctx: PaintCtx, u: number, v: number, color: number, use: boolean | 'fallen' = true) {
  ctx.obstacle(rectangleFootprint({ u0: u, v0: v, u1: u + 132, v1: v + 56 }));
  ctx.prop(depth(u, v) + 8, g => { box(g, u, v, 118, 56, 12, slate); plane(g, [{ u: u + 6, v: v + 8, z: 12.5 }, { u: u + 110, v: v + 8, z: 12.5 }, { u: u + 110, v: v + 48, z: 12.5 }, { u: u + 6, v: v + 48, z: 12.5 }], 0x3f464b); for (let a = 20; a < 108; a += 16) line(g, P(u + a, v + 9, 12.8), P(u + a, v + 47, 12.8), 0x68747a); });
  if (use === true) player(ctx, u + 54, v + 28, { pose: runners[Math.round(u / 7) % 3], flip: false, expression: 'stressed' }, 13);
  if (use === 'fallen') ctx.prop(depth(u - 10, v + 40) + 20, g => { const p = P(u - 24, v + 28, 8); for (const [c, w] of [[fur, 27], [pink, 22]] as const) g.moveTo(p.x, p.y).lineTo(p.x - 44, p.y - 20).stroke({ color: c, width: w, cap: 'round' }); for (const y of [0, 12]) for (const [c, w] of [[fur, 14], [navy, 9]] as const) g.moveTo(p.x + 6, p.y + y - 4).lineTo(p.x + 44, p.y + y + 10).stroke({ color: c, width: w, cap: 'round' }); g.circle(p.x - 62, p.y - 25, 13).fill(0xe0ab84).stroke(ink).ellipse(p.x - 66, p.y - 34, 13, 7).fill(walnut).stroke(fine); });
  ctx.prop(depth(u + 122, v + 56), g => { for (const b of [4, 46]) box(g, u + 112, v + b, 8, 8, 74, steel); box(g, u + 106, v, 18, 56, 18, color, 72); });
}

export function spinBike(ctx: PaintCtx, u: number, v: number, color: number, use = true) {
  const k = depth(u, v);
  ctx.fixture(ellipseFootprint(u, v, 26, 18), g => { box(g, u - 34, v - 8, 68, 16, 7, slate); const p = P(u + 20, v, 26); g.circle(p.x, p.y, 19).fill(color).stroke(ink).circle(p.x, p.y, 8).fill(steel).stroke(fine); line(g, P(u - 14, v, 7), P(u - 14, v, 44), slate, 6); line(g, P(u + 14, v, 26), P(u + 28, v, 68), slate, 6); line(g, P(u - 14, v, 18), P(u + 20, v, 26), color, 8); box(g, u - 24, v - 7, 20, 14, 6, navy, 44); line(g, P(u + 28, v - 14, 70), P(u + 28, v + 14, 70), navy, 6); });
  if (use) seatGuest(ctx, u - 14, v, 52, 'right', k + 20);
}

export function benchPress(ctx: PaintCtx, u: number, v: number, color: number, load: number, lifter = true) {
  ctx.fixture({ u0: u, v0: v, u1: u + 74, v1: v + 128 }, g => {
    box(g, u + 22, v + 14, 30, 108, 22, slate); box(g, u + 19, v + 10, 36, 114, 8, color, 22);
    if (lifter) { const a = P(u + 37, v + 34, 32), b = P(u + 37, v + 84, 32), c = P(u + 34, v + 122, 6); for (const [t, w, q, r] of [[fur, 31, a, b], [brights[load % 7], 26, a, b], [fur, 18, b, c], [navy, 13, b, c]] as const) g.moveTo(q.x, q.y).lineTo(r.x, r.y).stroke({ color: t, width: w, cap: 'round' }); g.circle(a.x + 16, a.y - 13, 12).fill([0xe0ab84, 0x8c5b3e][load % 2]).stroke(ink); for (const s of [-14, 14]) { line(g, P(u + 37 + s, v + 42, 34), P(u + 37 + s, v + 36, 66), fur, 11); line(g, P(u + 37 + s, v + 42, 34), P(u + 37 + s, v + 36, 66), [0xe0ab84, 0x8c5b3e][load % 2], 7); } }
    for (const a of [2, 64]) box(g, u + a, v + 20, 8, 8, 72, steel); line(g, P(u - 24, v + 36, 70), P(u + 98, v + 36, 70), slate, 5);
    for (const a of [-16, -8, 82, 90]) { const p = P(u + a, v + 36, 70); g.ellipse(p.x, p.y, 8, 19).fill([tomato, navy][a > 0 ? 0 : 1]).stroke(ink); }
  });
}

export function dumbbellRack(ctx: PaintCtx, u: number, v: number, length: number) {
  ctx.structure({ u0: u, v0: v, u1: u + length, v1: v + 46 }, 'u', (g, s) => { for (const z of [14, 42]) { box(g, s.from, v, s.to - s.from, 46, 6, slate, z); for (let a = s.from + 14; a < s.to - 6; a += 26) { const p = P(a, v + 30, z + 13); g.rect(p.x - 7, p.y - 4, 14, 7).fill(steel).stroke(fine).circle(p.x - 8, p.y - 2, 8).fill(brights[Math.round(a / 26) % 7]).stroke(fine).circle(p.x + 8, p.y + 3, 8).fill(brights[Math.round(a / 26) % 7]).stroke(fine); } } for (const a of [s.from, s.to - 5]) box(g, a, v + 40, 5, 6, 50, navy); });
}

export function boxingRing(ctx: PaintCtx, u: number, v: number, w: number, d: number, canvas: number, skirt: number) {
  ctx.obstacle(rectangleFootprint({ u0: u, v0: v, u1: u + w, v1: v + d }));
  ctx.prop(depth(u, v) + 4, g => { box(g, u, v, w, d, 40, skirt); plane(g, [{ u: u + 14, v: v + 14, z: 40.6 }, { u: u + w - 14, v: v + 14, z: 40.6 }, { u: u + w - 14, v: v + d - 14, z: 40.6 }, { u: u + 14, v: v + d - 14, z: 40.6 }], canvas); for (const [a, b] of [[u + 6, v + 6], [u + w - 18, v + 6], [u + 6, v + d - 18]]) box(g, a, b, 12, 12, 92, a > u + 20 ? tomato : sky, 40); for (const z of [66, 88, 110]) { line(g, P(u + 12, v + 12, z), P(u + w - 12, v + 12, z), ivory, 4); line(g, P(u + 12, v + 12, z), P(u + 12, v + d - 12, z), ivory, 4); } });
  ctx.prop(depth(u + w, v + d), g => { box(g, u + w - 18, v + d - 18, 12, 12, 92, sky, 40); for (const z of [66, 88, 110]) { line(g, P(u + 12, v + d - 12, z), P(u + w - 12, v + d - 12, z), ivory, 4); line(g, P(u + w - 12, v + 12, z), P(u + w - 12, v + d - 12, z), ivory, 4); } });
}

export function pool(ctx: PaintCtx, r: Rect, lanes: number) {
  const g = ctx.ground.addChild(new Graphics()), w = r.u1 - r.u0, d = r.v1 - r.v0; ctx.obstacle(rectangleFootprint(r));
  isoFloor(g, r.u0 - 26, r.v0 - 26, w + 52, d + 52, 0xf3efe2); isoFloor(g, r.u0, r.v0, w, d, 0x4db6d3); isoFloor(g, r.u0 + 10, r.v0 + 10, w - 10, d - 10, 0x66c8df, 1, false);
  for (let i = 0; i < w * d / 5200; i++) { const p = P(r.u0 + 26 + (i * 97) % (w - 50), r.v0 + 22 + (i * 61) % (d - 40)); g.moveTo(p.x - 13, p.y).quadraticCurveTo(p.x - 6, p.y - 6, p.x, p.y).quadraticCurveTo(p.x + 6, p.y + 5, p.x + 13, p.y).stroke({ color: 0xc9f0f4, width: 2 }); }
  for (let i = 1; i < lanes; i++) for (let a = r.u0 + 12; a < r.u1 - 10; a += 20) { const p = P(a, r.v0 + d * i / lanes); g.ellipse(p.x, p.y, 7, 5).fill(Math.floor(a / 20) % 2 ? tomato : ivory).stroke({ ...fine, width: 1 }); }
}

export function swimmer(ctx: PaintCtx, u: number, v: number, cap: number, prop?: 'ring' | 'duck') {
  ctx.prop(depth(u, v), g => { const p = P(u, v), skin = [0xe7b48d, 0x8c5b3e, 0xf1cda9][Math.abs(Math.round(u + v)) % 3]; g.ellipse(p.x, p.y + 3, 30, 11).stroke({ color: ivory, width: 2.5 }); if (prop) g.ellipse(p.x, p.y, 27, 13).fill(prop === 'duck' ? gold : tomato).stroke(ink); for (const s of [-1, 1]) { line(g, { x: p.x + s * 8, y: p.y - 6 }, { x: p.x + s * 25, y: p.y - 9 }, fur, 11); line(g, { x: p.x + s * 8, y: p.y - 6 }, { x: p.x + s * 25, y: p.y - 9 }, skin, 7); } g.ellipse(p.x, p.y - 4, 13, 9).fill(skin).stroke(fine).circle(p.x, p.y - 19, 12).fill(skin).stroke(ink).moveTo(p.x - 13, p.y - 20).arc(p.x, p.y - 21, 13, Math.PI, 0).closePath().fill(cap).stroke(ink); for (const x of [-5, 5]) g.circle(p.x + x, p.y - 17, 2.6).fill(navy); if (prop === 'duck') { g.circle(p.x + 27, p.y - 17, 9).fill(gold).stroke(ink).poly([p.x + 34, p.y - 19, p.x + 45, p.y - 15, p.x + 34, p.y - 12]).fill(0xf39a3a).stroke(fine); } });
}

export function lockers(ctx: PaintCtx, u: number, v: number, length: number, axis: 'u' | 'v', tint: readonly number[], h = 128) {
  const along = axis === 'u';
  ctx.structure(along ? { u0: u, v0: v, u1: u + length, v1: v + 46 } : { u0: u, v0: v, u1: u + 46, v1: v + length }, axis, (g, s) => {
    if (along) box(g, s.from, v, s.to - s.from, 46, h, slate); else box(g, u, s.from, 46, s.to - s.from, h, slate);
    const n = Math.max(1, Math.round((s.to - s.from) / 38)), w = (s.to - s.from) / n;
    for (let i = 0; i < n; i++) for (const z of [0, 1]) { const a = s.from + i * w; wallQuad(g, along ? 'A' : 'B', (along ? v : u) + 46.8, a + 3, a + w - 3, 7 + z * (h / 2 - 3), h / 2 + z * (h / 2 - 5), tint[(i + s.index + z) % tint.length]); const k = 34 + z * (h / 2), p = along ? P(a + w - 9, v + 48, k) : P(u + 48, a + w - 9, k); g.circle(p.x, p.y, 2.7).fill(ivory).stroke({ ...fine, width: 1 }); }
  });
}

/* ---------- tattoo convention ---------- */

export function inkBooth(ctx: PaintCtx, u: number, v: number, color: number, title: string, client: 'chair' | 'bed' | 'none' = 'chair') {
  const w = 270, d = 230;
  isoFloor(ctx.ground.addChild(new Graphics()), u, v, w, d, shade(color, 1.25)); { const g = ctx.ground.addChild(new Graphics()); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) isoFloor(g, u + i * 54, v + j * 57.5, 54, 57.5, shade(color, 1.1), 1, false); }
  lowWall(ctx, 'u', v, u, u + w, 112, color); lowWall(ctx, 'v', u, v, v + d, 112, color);
  plaque(ctx, title, 'A', v + 16, u + 30, u + w - 12, 98, ivory, shade(color, .6), 26);
  for (let i = 0; i < 4; i++) flash(ctx, 'A', v + 16, u + 34 + i * 57, 42, 34, 44, i + Math.round(u / 90), color);
  for (let i = 0; i < 3; i++) flash(ctx, 'B', u + 16, v + 34 + i * 62, 44, 34, 48, i * 2 + Math.round(v / 90), color);
  object(ctx, u + 204, v + 36, 46, 88, g => { box(g, u + 204, v + 36, 46, 88, 44, slate); box(g, u + 202, v + 34, 50, 92, 4, steel, 44); for (let i = 0; i < 8; i++) drum(g, u + 214 + (i % 2) * 22, v + 48 + Math.floor(i / 2) * 20, 6, 12, brights[i % 7], 48); });
  const a = u + 104, b = v + 100;
  if (client === 'chair') { ctx.fixture({ u0: a - 24, v0: b - 26, u1: a + 42, v1: b + 26 }, g => { drum(g, a + 4, b, 15, 20, steel); box(g, a - 24, b - 24, 64, 48, 13, navy, 20); box(g, a - 28, b - 24, 12, 48, 66, navy, 24); }); seatGuest(ctx, a, b, 34, 'right', depth(a, b) + 44); player(ctx, a + 72, b + 48, { pose: 'carry', flip: true, expression: 'focused' }); }
  if (client === 'bed') { faceDown(ctx, a - 40, b - 26, color); player(ctx, a + 66, b - 48, { pose: 'carry', flip: true, expression: 'focused' }); }
}

/** Someone lying down, fully dressed apart from the area under negotiation. */
export function faceDown(ctx: PaintCtx, u: number, v: number, color: number) {
  ctx.fixture({ u0: u, v0: v, u1: u + 150, v1: v + 54 }, g => {
    for (const [a, b] of [[8, 8], [136, 8], [8, 42], [136, 42]]) box(g, u + a, v + b, 7, 7, 34, steel); box(g, u, v, 150, 54, 10, navy, 34);
    const p = P(u + 40, v + 26, 52), q = P(u + 84, v + 26, 52), r = P(u + 138, v + 26, 48);
    for (const [c, w, a, b] of [[fur, 23, q, r], [0x4d6fa8, 18, q, r], [fur, 33, p, q], [color, 28, p, q]] as const) g.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ color: c, width: w, cap: 'round' });
    g.circle(p.x - 21, p.y - 13, 13).fill(0xe7b48d).stroke(ink).ellipse(p.x - 26, p.y - 22, 13, 8).fill(walnut).stroke(fine); g.ellipse(q.x + 3, q.y - 4, 18, 14).fill(0x4d6fa8).stroke(ink);
    g.moveTo(q.x + 4, q.y + 3).bezierCurveTo(q.x - 9, q.y - 6, q.x - 4, q.y - 15, q.x + 4, q.y - 8).bezierCurveTo(q.x + 12, q.y - 15, q.x + 17, q.y - 6, q.x + 4, q.y + 3).fill(tomato).stroke(fine);
  });
}

export function flash(ctx: PaintCtx, axis: 'A' | 'B', at: number, start: number, w: number, z: number, h: number, kind: number, tone: number) {
  ctx.mounted(at + start + w + 10, parent => {
    const g = parent.addChild(new Graphics()); wallQuad(g, axis, at + 1.2, start, start + w, z, z + h, ivory); const c = axis === 'A' ? P(start + w / 2, at + 2, z + h / 2) : P(at + 2, start + w / 2, z + h / 2), s = Math.min(w, h) / 44, k = Math.abs(kind) % 6;
    if (k === 0) g.moveTo(c.x, c.y + 13 * s).bezierCurveTo(c.x - 24 * s, c.y - 4 * s, c.x - 8 * s, c.y - 19 * s, c.x, c.y - 6 * s).bezierCurveTo(c.x + 8 * s, c.y - 19 * s, c.x + 24 * s, c.y - 4 * s, c.x, c.y + 13 * s).fill(tomato).stroke(fine);
    else if (k === 1) { g.circle(c.x, c.y - 3 * s, 12 * s).fill(0xf8f4e8).stroke(fine).rect(c.x - 6 * s, c.y + 6 * s, 12 * s, 8 * s).fill(0xf8f4e8).stroke(fine); for (const x of [-5, 5]) g.circle(c.x + x * s, c.y - 3 * s, 3.4 * s).fill(navy); }
    else if (k === 2) { line(g, { x: c.x, y: c.y - 14 * s }, { x: c.x, y: c.y + 13 * s }, 0x2f77a2, 4 * s); g.circle(c.x, c.y - 15 * s, 4 * s).stroke({ ...fine, width: 2.4 }); g.moveTo(c.x - 13 * s, c.y + 3 * s).quadraticCurveTo(c.x, c.y + 24 * s, c.x + 13 * s, c.y + 3 * s).stroke({ color: 0x2f77a2, width: 4 * s }); line(g, { x: c.x - 9 * s, y: c.y - 8 * s }, { x: c.x + 9 * s, y: c.y - 8 * s }, 0x2f77a2, 3 * s); }
    else if (k === 3) { for (let i = 0; i < 6; i++) g.ellipse(c.x + Math.cos(i) * 8 * s, c.y - 4 * s + Math.sin(i) * 7 * s, 7 * s, 6 * s).fill(i % 2 ? pink : tomato).stroke({ ...fine, width: 1 }); line(g, { x: c.x, y: c.y + 5 * s }, { x: c.x + 2, y: c.y + 18 * s }, leaf, 3 * s); }
    else if (k === 4) g.star(c.x, c.y, 5, 15 * s, 7 * s).fill(tone).stroke(fine);
    else { g.ellipse(c.x, c.y + 2 * s, 14 * s, 9 * s).fill(0x7d8794).stroke(fine).circle(c.x + 10 * s, c.y - 9 * s, 6 * s).fill(ivory).stroke(fine).poly([c.x + 15 * s, c.y - 10 * s, c.x + 23 * s, c.y - 6 * s, c.x + 14 * s, c.y - 5 * s]).fill(gold).stroke(fine); }
  });
}

export function motorbike(ctx: PaintCtx, u: number, v: number, color: number) {
  object(ctx, u, v, 150, 34, g => {
    const m = v + 17; for (const a of [24, 126]) { const p = P(u + a, m, 21); g.ellipse(p.x, p.y, 20, 23).fill(slate).stroke(ink).ellipse(p.x, p.y, 10, 12).fill(steel).stroke(fine); }
    line(g, P(u + 24, m, 22), P(u + 80, m, 26), steel, 8); line(g, P(u + 126, m, 22), P(u + 106, m, 72), steel, 7); box(g, u + 54, v + 6, 38, 22, 22, slate, 16); box(g, u + 66, v + 6, 42, 22, 17, color, 40); box(g, u + 20, v + 8, 46, 18, 9, navy, 40); line(g, P(u + 104, v - 4, 78), P(u + 104, v + 38, 78), navy, 5); const p = P(u + 120, m, 64); g.circle(p.x, p.y, 8).fill(butter).stroke(ink);
  });
}
