import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, shade, wallQuad } from '../engine/iso';
import { ellipseFootprint } from '../engine/spatial';
import { box, drum, fine, glass, gold, ink, ivory, line, navy, plane } from './iso-fittings';
import { carton, object } from './moving-props';
import type { PaintCtx } from './schema';
import { seatGuest } from './seating';
import { butter, leaf, oak, pink, sky, slate, steel, tomato, walnut } from './venue-kit';

/** Camping, storage, showroom and desk pieces shared by the larger levels. */
export function ridgeTent(ctx: PaintCtx, u: number, v: number, w: number, d: number, color: number, open = false, feet = 0) {
  const h = 66, m = u + w / 2;
  ctx.fixture({ u0: u, v0: v, u1: u + w, v1: v + d }, g => {
    plane(g, [{ u, v }, { u: m, v, z: h }, { u: m, v: v + d, z: h }, { u, v: v + d }], shade(color, 1.1));
    plane(g, [{ u: u + w, v }, { u: m, v, z: h }, { u: m, v: v + d, z: h }, { u: u + w, v: v + d }], shade(color, .92));
    for (let b = v + 24; b < v + d - 6; b += 26) line(g, P(m, b, h), P(u + w, b), shade(color, .7), 1.2);
    plane(g, [{ u, v: v + d }, { u: m, v: v + d, z: h }, { u: u + w, v: v + d }], color);
    if (open) {
      plane(g, [{ u: u + w * .2, v: v + d + .5 }, { u: m, v: v + d + .5, z: h * .82 }, { u: u + w * .8, v: v + d + .5 }], 0x40333c);
      plane(g, [{ u: u + w * .2, v: v + d + 1 }, { u: m, v: v + d + 1, z: h * .82 }, { u: u + w * .06, v: v + d + 15, z: 18 }], shade(color, 1.2));
    } else line(g, P(m, v + d + .6, h * .88), P(m, v + d + .6, 2), ivory, 2.4);
    for (let i = 0; i < feet; i++) { const p = P(u + w * .3 + i * 11, v + d + 10, 5); g.ellipse(p.x, p.y, 5, 8).fill([0xe7b48d, 0x9a6545, 0xf1cda9][Math.floor(i / 2) % 3]).stroke(fine); }
    for (const [a, b] of [[u - 12, v - 8], [u + w + 12, v - 8], [u - 12, v + d + 9], [u + w + 12, v + d + 9]]) line(g, P(a < m ? u + 3 : u + w - 3, b < v ? v : v + d, 10), P(a, b), ivory, 1.4);
  });
}

export function portaloo(ctx: PaintCtx, u: number, v: number, color: number, state: 'shut' | 'open' | 'party' = 'shut') {
  object(ctx, u, v, 72, 78, g => {
    box(g, u, v, 72, 78, 7, slate); box(g, u + 2, v + 2, 68, 74, 122, color, 7); box(g, u - 3, v - 3, 78, 84, 9, ivory, 129);
    wallQuad(g, 'B', u + 70.6, v + 11, v + 67, 9, 121, state === 'open' ? 0x3c4148 : shade(color, 1.16));
    if (state === 'open') { box(g, u + 38, v + 24, 30, 32, 30, ivory, 8); wallQuad(g, 'B', u + 73, v + 62, v + 76, 9, 121, shade(color, 1.16)); return; }
    for (let z = 96; z < 116; z += 6) line(g, P(u + 71, v + 22, z), P(u + 71, v + 56, z), shade(color, .7), 2);
    const p = P(u + 71.5, v + 58, 62); g.circle(p.x, p.y, 4).fill(state === 'party' ? tomato : leaf).stroke(fine);
    if (state === 'party') for (const b of [18, 29, 44, 55]) { const f = P(u + 74, v + b, 9); g.ellipse(f.x, f.y, 6, 4).fill(b < 35 ? tomato : slate).stroke(fine); }
    wallQuad(g, 'A', v + 76.6, u + 14, u + 58, 30, 104, shade(color, .93)); const q = P(u + 36, v + 77, 72); g.circle(q.x, q.y - 9, 5).fill(ivory).roundRect(q.x - 5, q.y - 3, 10, 18, 4).fill(ivory);
  });
}

/** Striped circus-style tent cut open at the front. */
export function bigTop(ctx: PaintCtx, u: number, v: number, w: number, d: number, color: number, second = ivory) {
  const h = 150, peak = 345;
  for (const [a, b] of [[u, v], [u + w, v], [u, v + d], [u + w, v + d]]) object(ctx, a - 6, b - 6, 12, 12, g => box(g, a - 5, b - 5, 10, 10, h, walnut));
  ctx.structure({ u0: u, v0: v - 8, u1: u + w, v1: v }, 'u', (g, s) => { for (let a = s.from, i = Math.round((s.from - u) / 40); a < s.to - 1; a += 40, i++) wallQuad(g, 'A', v, a, Math.min(a + 40, s.to), 0, h, i % 2 ? color : second, 1, true); });
  ctx.structure({ u0: u - 8, v0: v, u1: u, v1: v + d }, 'v', (g, s) => { for (let a = s.from, i = Math.round((s.from - v) / 40); a < s.to - 1; a += 40, i++) wallQuad(g, 'B', u, a, Math.min(a + 40, s.to), 0, h, i % 2 ? color : second, 1, true); });
  // Canopy covers only the back third, so the party stays visible.
  ctx.prop(depth(u, v) + 30, g => {
    const n = Math.round(w / 40), m = Math.round(d / 40), top = P(u + w * .18, v + d * .18, peak);
    for (let i = 0; i < m; i++) { const a = P(u, v + d * i / m, h), b = P(u, v + d * (i + 1) / m, h); g.poly([top.x, top.y, a.x, a.y, b.x, b.y]).fill(i % 2 ? color : second).stroke(fine); }
    for (let i = 0; i < n; i++) { const a = P(u + w * i / n, v, h), b = P(u + w * (i + 1) / n, v, h); g.poly([top.x, top.y, a.x, a.y, b.x, b.y]).fill(i % 2 ? color : second).stroke(fine); }
    line(g, top, { x: top.x, y: top.y - 46 }, undefined, 4); g.poly([top.x, top.y - 46, top.x + 42, top.y - 34, top.x, top.y - 22]).fill(tomato).stroke(ink);
  });
}

export function helterSkelter(ctx: PaintCtx, u: number, v: number) {
  ctx.fixture(ellipseFootprint(u, v, 92, 92), g => {
    drum(g, u, v, 92, 12, walnut);
    const p = P(u, v, 12);
    const slide = (front: boolean) => { for (let i = 0; i < 90; i++) { const t = i / 90, a = t * Math.PI * 5 + .6, next = a + Math.PI * 5 / 90 + .02, r = 104 - t * 46; if ((Math.sin(a) >= 0) !== front) continue; const y = p.y - 24 - t * 250; g.poly([p.x + Math.cos(a) * r, y + Math.sin(a) * r * .5, p.x + Math.cos(next) * r, y - 3 + Math.sin(next) * r * .5, p.x + Math.cos(next) * (r - 26), y - 3 + Math.sin(next) * (r - 26) * .5, p.x + Math.cos(a) * (r - 26), y + Math.sin(a) * (r - 26) * .5]).fill(gold); for (const e of [r, r - 26]) g.moveTo(p.x + Math.cos(a) * e, y + Math.sin(a) * e * .5).lineTo(p.x + Math.cos(next) * e, y - 3 + Math.sin(next) * e * .5).stroke(ink); } };
    slide(false);
    for (let i = 0; i < 9; i++) { const a = 66 - i * 3.4, b = a - 3.4, y = p.y - i * 33; g.poly([p.x - a, y, p.x + a, y, p.x + b, y - 33, p.x - b, y - 33]).fill(i % 2 ? ivory : tomato); g.ellipse(p.x, y, a, a * .42).fill(i % 2 ? ivory : tomato); line(g, { x: p.x - a, y }, { x: p.x - b, y: y - 33 }, undefined, 2.2); line(g, { x: p.x + a, y }, { x: p.x + b, y: y - 33 }, undefined, 2.2); }
    slide(true);
    const y = p.y - 297; g.ellipse(p.x, y, 42, 17).fill(walnut).stroke(ink); for (const x of [-34, 34]) line(g, { x: p.x + x, y }, { x: p.x + x, y: y - 40 }, undefined, 4);
    for (let i = 0; i < 6; i++) g.poly([p.x, y - 96, p.x - 48 + i * 16, y - 38, p.x - 32 + i * 16, y - 38]).fill(i % 2 ? ivory : tomato).stroke(fine);
    line(g, { x: p.x, y: y - 96 }, { x: p.x, y: y - 122 }, undefined, 3); g.poly([p.x, y - 122, p.x + 30, y - 113, p.x, y - 104]).fill(gold).stroke(fine);
  });
}

/** Double bed for a bedroom set, optionally with two pairs of feet at the end. */
export function doubleBed(ctx: PaintCtx, u: number, v: number, cover: number, sleepers = 0) {
  ctx.fixture({ u0: u, v0: v, u1: u + 132, v1: v + 176 }, g => {
    box(g, u, v, 132, 176, 22, oak); box(g, u + 3, v + 5, 126, 168, 16, 0xf6f2e8, 22); box(g, u - 3, v - 6, 138, 9, 78, walnut);
    for (const a of [12, 72]) box(g, u + a, v + 14, 48, 32, 10, ivory, 38);
    for (let i = 0; i < sleepers; i++) { const p = P(u + 36 + i * 60, v + 34, 52); g.ellipse(p.x, p.y, 16, 13).fill([0x5a3d2d, 0xb98447][i]).stroke(fine).ellipse(p.x - 1, p.y + 4, 12, 9).fill([0xe7b48d, 0x9a6545][i]).stroke(fine); line(g, { x: p.x - 6, y: p.y + 4 }, { x: p.x - 2, y: p.y + 5 }); line(g, { x: p.x + 2, y: p.y + 5 }, { x: p.x + 6, y: p.y + 4 }); }
    plane(g, [{ u: u + 1, v: v + 64, z: 42 }, { u: u + 131, v: v + 64, z: 42 }, { u: u + 131, v: v + 174, z: 42 }, { u: u + 1, v: v + 174, z: 42 }], cover);
    wallQuad(g, 'A', v + 174.6, u + 1, u + 131, 14, 42, shade(cover, .86)); wallQuad(g, 'B', u + 131.6, v + 64, v + 174, 14, 42, shade(cover, .78));
    for (let i = 0; i < 9; i++) { const p = P(u + 18 + (i % 3) * 44, v + 84 + Math.floor(i / 3) * 34, 42.5); g.star(p.x, p.y, 4, 7, 3).fill(shade(cover, 1.25)); }
    if (sleepers) { const p = P(u + 66, v + 112, 43); g.ellipse(p.x, p.y - 7, 50, 24).fill(shade(cover, 1.08)).stroke(fine); }
  });
}

/** Tall pallet racking with a readable front face and full bays. */
export function palletRack(ctx: PaintCtx, u: number, v: number, length: number, axis: 'u' | 'v', upright: number, tint: readonly number[], levels = 3) {
  const along = axis === 'u', D = 76, step = 74;
  ctx.structure(along ? { u0: u, v0: v, u1: u + length, v1: v + D } : { u0: u, v0: v, u1: u + D, v1: v + length }, axis, (g, s) => {
    const w = s.to - s.from;
    for (let z = 0; z < levels; z++) {
      const base = z * step + 8;
      if (along) box(g, s.from, v, w, D, 7, gold, base); else box(g, u, s.from, D, w, 7, gold, base);
      const n = Math.max(1, Math.floor(w / 46));
      for (let i = 0; i < n; i++) {
        const c = tint[(i * 2 + z + s.index * 3) % tint.length], a = s.from + 5 + i * (w - 6) / n, size = (w - 6) / n - 5, h = 32 + ((i + z * 2 + s.index) * 11) % 24;
        if (along) carton(g, a, v + 8, size, D - 14, h, c, base + 7); else carton(g, u + 8, a, D - 14, size, h, c, base + 7);
      }
    }
    for (const a of s.index === s.count - 1 ? [s.from, s.to - 6] : [s.from]) for (const e of [0, D - 6]) if (along) box(g, a, v + e, 6, 6, levels * step + 12, upright); else box(g, u + e, a, 6, 6, levels * step + 12, upright);
  });
}

/** Flat trolley stacked with parcels. */
export function flatTrolley(ctx: PaintCtx, u: number, v: number, stack: number, colors: readonly number[]) {
  object(ctx, u, v, 92, 54, g => {
    for (const [a, b] of [[8, 5], [82, 5], [8, 50], [82, 50]]) { const p = P(u + a, v + b, 6); g.circle(p.x, p.y, 6).fill(slate).stroke(fine); }
    box(g, u, v, 92, 54, 6, steel, 11); line(g, P(u + 2, v + 3, 16), P(u - 6, v + 3, 66), steel, 5); line(g, P(u + 2, v + 51, 16), P(u - 6, v + 51, 66), steel, 5); line(g, P(u - 6, v + 3, 66), P(u - 6, v + 51, 66), steel, 5);
    for (let i = 0; i < stack; i++) carton(g, u + 6 + (i % 2) * 8, v + 5 + (i % 3) * 3, 74 - i * 5, 42 - i * 2, 20, colors[i % colors.length], 17 + i * 20);
  });
}

type Desktop = 'screens' | 'chaos' | 'plants' | 'food';
/** Bank of facing desks with occupied chairs. */
export function deskBank(ctx: PaintCtx, u: number, v: number, pairs: number, color: number, chairTint: number, style: Desktop = 'screens', fill = .82) {
  const w = 118;
  for (let i = 0; i < pairs; i++) {
    const a = u + i * w;
    ctx.fixture({ u0: a, v0: v, u1: a + w, v1: v + 128 }, g => {
      for (const [x, y] of [[4, 6], [w - 12, 6], [4, 114], [w - 12, 114]]) box(g, a + x, v + y, 8, 8, 40, slate);
      box(g, a, v, w, 128, 6, color, 40); box(g, a, v + 61, w, 6, 24, shade(chairTint, 1.2), 46);
      for (const side of [0, 1]) {
        const y = side ? v + 82 : v + 34, m = a + w * .46;
        box(g, m - 8, y - 5, 16, 10, 9, slate, 46); box(g, m - 25, y - 4, 50, 6, 31, navy, 54);
        wallQuad(g, 'A', y + 2.6, m - 21, m + 21, 58, 81, [sky, 0x3f7f86, pink, butter][(i + side) % 4]);
        for (let k = 0; k < 3; k++) line(g, P(m - 16, y + 3, 76 - k * 6), P(m + 4 + (k * 7) % 12, y + 3, 76 - k * 6), ivory, 1.6);
        const x = a + w - 22;
        if (style === 'plants' && side) { drum(g, x, y, 7, 11, tomato, 46); const p = P(x, y, 57); for (const d of [-10, 0, 10]) g.ellipse(p.x + d, p.y - 10 - (d ? 0 : 5), 6, 11).fill(leaf).stroke(fine); }
        else if (style === 'food') { const p = P(x, y + 10, 46); g.ellipse(p.x, p.y, 13, 7).fill(ivory).stroke(fine).ellipse(p.x, p.y - 3, 9, 5).fill(gold).stroke(fine); }
        else if (style === 'chaos') for (let k = 0; k < 4; k++) box(g, x - 14 + (k % 2) * 4, y - 10 + (k % 3) * 3, 26, 22, 5, k % 2 ? ivory : butter, 46 + k * 5);
        else { drum(g, x, y + 8, 5, 10, [tomato, sky, gold][(i + side) % 3], 46); box(g, x - 9, y - 16, 20, 13, 3, ivory, 46); }
      }
    });
    for (const side of [0, 1]) {
      const x = a + w * .46, y = side ? v + 158 : v - 30, k = depth(x, y);
      const chair = (g: Graphics) => { for (const t of [0, 1.26, 2.5, 3.8, 5]) line(g, P(x, y, 6), P(x + Math.cos(t) * 17, y + Math.sin(t) * 17, 2), slate, 4); drum(g, x, y, 4, 20, steel, 8); box(g, x - 16, y - 15, 32, 30, 7, chairTint, 28); };
      ctx.fixture(ellipseFootprint(x, y, 17, 17), g => { if (!side) box(g, x - 15, y - 20, 30, 6, 40, shade(chairTint, 1.12), 36); chair(g); });
      if (ctx.r() < fill) seatGuest(ctx, x, y, 38, side ? 'right' : 'left', k + 13);
      if (side) ctx.prop(k + 30, g => box(g, x - 15, y + 15, 30, 6, 24, shade(chairTint, 1.12), 36));
    }
  }
}

export function officeCopier(ctx: PaintCtx, u: number, v: number) {
  object(ctx, u, v, 92, 70, g => { box(g, u, v, 92, 70, 66, 0xe4e7e2); for (const z of [10, 28, 46]) { wallQuad(g, 'A', v + 70.6, u + 7, u + 84, z, z + 14, 0xcdd4d2); line(g, P(u + 36, v + 71, z + 8), P(u + 55, v + 71, z + 8), slate, 3); } box(g, u + 4, v + 6, 64, 52, 11, slate, 66); box(g, u + 72, v + 10, 16, 40, 7, navy, 66); box(g, u + 92, v + 12, 26, 42, 4, ivory, 38); });
}

export function bath(g: Graphics, u: number, v: number, color = ivory) {
  box(g, u, v, 70, 140, 38, color); plane(g, [{ u: u + 7, v: v + 8, z: 38.5 }, { u: u + 63, v: v + 8, z: 38.5 }, { u: u + 63, v: v + 132, z: 38.5 }, { u: u + 7, v: v + 132, z: 38.5 }], glass);
  for (let i = 0; i < 11; i++) { const p = P(u + 18 + (i * 13) % 38, v + 22 + (i * 23) % 98, 40); g.circle(p.x, p.y, 7 + i % 4).fill(ivory).stroke({ ...fine, width: 1 }); }
  drum(g, u + 34, v + 6, 4, 20, steel, 38);
}

export function toiletPan(g: Graphics, u: number, v: number) {
  box(g, u - 16, v - 30, 32, 14, 58, ivory); const p = P(u, v, 0);
  g.poly([p.x - 12, p.y - 26, p.x + 13, p.y - 26, p.x + 9, p.y + 2, p.x - 9, p.y + 2]).fill(ivory).stroke(ink).ellipse(p.x, p.y - 29, 20, 11).fill(ivory).stroke(ink).ellipse(p.x, p.y - 30, 12, 6).fill(glass).stroke(fine);
}

/** Knee-deep coloured balls inside a padded rim. */
export function ballPit(ctx: PaintCtx, u: number, v: number, w: number, d: number, rim: number) {
  isoFloor(ctx.ground.addChild(new Graphics()), u, v, w, d, sky);
  const balls = (g: Graphics, y: number) => { for (let a = u + 12; a < u + w - 5; a += 17) for (const e of [0, 13]) { const p = P(a + (y * 7 + e) % 11, y + e, 12 + ((a + y) % 9)); g.circle(p.x, p.y, 9).fill([tomato, gold, leaf, 0x4b86c6, pink][Math.floor(a / 17 + y / 26 + e) % 5]).stroke({ ...fine, width: 1 }); } };
  for (let y = v + 14; y < v + d - 8; y += 26) ctx.prop(depth(u + w / 2, y), g => balls(g, y));
  for (const [a, b, l, axis] of [[u, v - 14, w, 'u'], [u, v + d, w, 'u'], [u - 14, v, d, 'v'], [u + w, v, d, 'v']] as const)
    ctx.structure(axis === 'u' ? { u0: a, v0: b, u1: a + l, v1: b + 14 } : { u0: a, v0: b, u1: a + 14, v1: b + l }, axis, (g, s) => { if (axis === 'u') box(g, s.from, b, s.to - s.from, 14, 34, s.index % 2 ? rim : gold); else box(g, a, s.from, 14, s.to - s.from, 34, s.index % 2 ? rim : gold); });
}
