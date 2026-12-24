import { Graphics } from 'pixi.js';
import { P, depth, shade, wallQuad } from '../engine/iso';
import { ellipseFootprint } from '../engine/spatial';
import { box, drum, fine, gold, ink, ivory, line, navy, plane, vehicle, vehicleSize } from './iso-fittings';
import { television } from './black-friday-props';
import { object } from './moving-props';
import { wallLabel } from './signs';
import type { PaintCtx, Rect } from './schema';
import { seatGuest } from './seating';
import { type CounterItem, mint, oak, pink, player, sky, slate, steel, stool, tomato, walnut } from './venue-kit';
import { toiletPan } from './venue-landmarks';

export const neon = 0xff4fb0, felt = 0x2f8a5c, plum = 0x6b3f86, pumpkinSkin = 0xf08a2c, porcelain = 0xf1f4f2;
const chips = [tomato, ivory, 0x3f86c6, gold, 0x3fa36b];
const thin = { ...fine, width: 1 };

/* ---------- toilets ---------- */

type Stall = 'shut' | 'open' | 'busy' | 'party';
/** A row of loo cubicles against a back wall. Doors face the camera along `axis`; `states` sets what each one is up to. */
export function cubicles(ctx: PaintCtx, u: number, v: number, axis: 'u' | 'v', color: number, states: readonly Stall[]) {
  const W = 104, D = 112, H = 118, along = axis === 'u';
  states.forEach((state, i) => {
    const a = along ? u + i * W : u, b = along ? v : v + i * W;
    const rect = along ? { u0: a, v0: b, u1: a + W, v1: b + D } : { u0: a, v0: b, u1: a + D, v1: b + W };
    // Back half first, so whoever is inside stands between the pan and the door.
    ctx.prop(depth(rect.u0, rect.v0) + 6, g => {
      if (along) { box(g, a, b, 5, D, H, color); box(g, a + W - 5, b, 5, D, H, color); } else { box(g, a, b, D, 5, H, color); box(g, a, b + W - 5, D, 5, H, color); }
      if (state === 'open') toiletPan(g, a + 34, b + 26);
    });
    ctx.fixture(rect, g => {
      const face = shade(color, 1.1);
      if (state === 'open') {
        if (along) { wallQuad(g, 'B', a + 8, b + D, b + D + 72, 12, H - 6, face); g.circle(P(a + 9, b + D + 60, 58).x, P(a + 9, b + D + 60, 58).y, 4).fill(gold).stroke(thin); }
        else { wallQuad(g, 'A', b + 8, a + D, a + D + 72, 12, H - 6, face); g.circle(P(a + D + 60, b + 9, 58).x, P(a + D + 60, b + 9, 58).y, 4).fill(gold).stroke(thin); }
        return;
      }
      const at = along ? b + D : a + D, from = along ? a : b, host = along ? 'A' : 'B';
      wallQuad(g, host, at, from, from + W, 14, H, color); wallQuad(g, host, at + .6, from + 10, from + W - 10, 16, H - 6, face);
      const q = (s: number, z: number) => along ? P(from + s, at + 1, z) : P(at + 1, from + s, z);
      const lock = q(along ? W - 22 : 22, 62); g.roundRect(lock.x - 7, lock.y - 4, 14, 8, 3).fill(tomato).stroke(thin);
      // Feet under the door tell the story.
      const feet = (s: number, c: number, turned = false) => { for (const k of [0, 13]) { const p = q(s + k, 5); g.ellipse(p.x, p.y, turned ? 5 : 8, 5).fill(c).stroke(thin); line(g, { x: p.x, y: p.y - 3 }, { x: p.x, y: p.y - 9 }, 0xe0ab84, 5); } };
      if (state === 'busy') { feet(32, navy); const p = q(38, 3); g.ellipse(p.x, p.y + 2, 19, 6).fill(0x5f78a8).stroke(thin); }
      if (state === 'party') { feet(18, neon); feet(44, navy, true); feet(68, gold); for (const [s, z] of [[30, H + 8], [62, H + 13]] as const) { const p = q(s, z); g.ellipse(p.x, p.y, 7, 5).fill(0xe0ab84).stroke(thin); } }
    });
  });
}

/** Urinals along wall A (axis `u`) or wall B (axis `v`). */
export function urinals(ctx: PaintCtx, axis: 'A' | 'B', at: number, from: number, n: number, step = 86) {
  for (let i = 0; i < n; i++) {
    const s = from + i * step;
    object(ctx, axis === 'A' ? s : at, axis === 'A' ? at : s, axis === 'A' ? 44 : 34, axis === 'A' ? 34 : 44, g => {
      const [u, v, w, d] = axis === 'A' ? [s, at, 44, 26] : [at, s, 26, 44];
      box(g, u, v, w, d, 62, porcelain, 24); const p = axis === 'A' ? P(u + w / 2, v + d + .8, 52) : P(u + w + .8, v + d / 2, 52);
      g.ellipse(p.x, p.y, 13, 25).fill(0xb9cdd2).stroke(fine).ellipse(p.x, p.y + 15, 8, 5).fill(gold).stroke(thin);
      const top = axis === 'A' ? P(u + w / 2, v + 8, 86) : P(u + 8, v + d / 2, 86); line(g, top, { x: top.x, y: top.y - 24 }, steel, 5);
    });
  }
}

/** Basins with taps, set into a long counter. */
export function basins(ctx: PaintCtx, u: number, v: number, length: number, axis: 'u' | 'v', color: number, clutter = true) {
  const along = axis === 'u', D = 62;
  ctx.structure(along ? { u0: u, v0: v, u1: u + length, v1: v + D } : { u0: u, v0: v, u1: u + D, v1: v + length }, axis, (g, s) => {
    const w = s.to - s.from; if (along) { box(g, s.from, v, w, D, 52, color); box(g, s.from, v - 2, w, D + 6, 7, ivory, 52); } else { box(g, u, s.from, D, w, 52, color); box(g, u - 2, s.from, D + 6, w, 7, ivory, 52); }
    const m = s.from + w / 2, [a, b] = along ? [m, v + 32] : [u + 32, m], p = P(a, b, 60);
    g.ellipse(p.x, p.y, 27, 14).fill(porcelain).stroke(ink).ellipse(p.x, p.y + 2, 20, 9).fill(0x8fcbd8).stroke(thin); const t = along ? P(a, v + 8, 60) : P(u + 8, b, 60);
    line(g, t, { x: t.x, y: t.y - 19 }, slate, 5); line(g, { x: t.x, y: t.y - 19 }, { x: t.x + (along ? -9 : 9), y: t.y - 14 }, slate, 5);
    if (clutter) for (const [k, c] of [neon, gold, 0x3fc1c9].entries()) { const [x, y] = along ? [s.from + 6 + k * 8, v + 48] : [u + 48, s.from + 6 + k * 8]; drum(g, x, y, 4, 10 + k * 4, c, 59); }
  });
}

/* ---------- casino and arcade ---------- */

export function slotMachine(ctx: PaintCtx, u: number, v: number, face: 'u' | 'v', color: number, mark = '7') {
  object(ctx, u, v, 58, 58, g => {
    box(g, u, v, 58, 58, 48, color); box(g, u, v, face === 'v' ? 58 : 44, face === 'v' ? 44 : 58, 62, shade(color, 1.12), 48); box(g, u + 4, v + 4, 46, 46, 13, gold, 110);
    const axis = face === 'v' ? 'A' : 'B', at = face === 'v' ? v + 44 : u + 44, s = face === 'v' ? u : v;
    wallQuad(g, axis, at + .6, s + 7, s + 51, 64, 100, ivory);
    for (let i = 0; i < 3; i++) { const p = face === 'v' ? P(s + 14 + i * 15, at + 1, 82) : P(at + 1, s + 14 + i * 15, 82); if (mark === '7') g.poly([p.x - 5, p.y - 9, p.x + 5, p.y - 9, p.x, p.y + 9, p.x - 4, p.y + 9, p.x + 1, p.y - 5, p.x - 5, p.y - 5]).fill(tomato).stroke(thin); else g.circle(p.x, p.y, 6).fill(chips[(i + u / 10 | 0) % 5]).stroke(thin); }
    const q = face === 'v' ? P(u + 60, v + 20, 88) : P(u + 20, v - 2, 88); line(g, { x: q.x, y: q.y + 22 }, q, steel, 5); g.circle(q.x, q.y - 3, 7).fill(tomato).stroke(fine);
    const tray = face === 'v' ? P(u + 29, v + 58.6, 22) : P(u + 58.6, v + 29, 22); g.ellipse(tray.x, tray.y, 16, 7).fill(navy).stroke(thin); for (const x of [-6, 1, 7]) g.circle(tray.x + x, tray.y - 2, 4).fill(gold).stroke(thin);
  });
}

function felted(g: Graphics, u: number, v: number, w: number, d: number, cloth: number) {
  for (const [a, b] of [[16, 16], [w - 30, 16], [16, d - 30], [w - 30, d - 30]]) box(g, u + a, v + b, 14, 14, 36, walnut);
  box(g, u, v, w, d, 14, walnut, 34); plane(g, [{ u: u + 9, v: v + 9, z: 48.5 }, { u: u + w - 9, v: v + 9, z: 48.5 }, { u: u + w - 9, v: v + d - 9, z: 48.5 }, { u: u + 9, v: v + d - 9, z: 48.5 }], cloth);
}
const stack = (g: Graphics, u: number, v: number, n: number, seed: number, z = 49) => { for (let i = 0; i < n; i++) drum(g, u, v, 6.5, 3.4, chips[(seed + i) % 5], z + i * 3.4); };

/** Runs 250 along u, 116 deep, with the wheel at the near-left end. */
export function rouletteTable(ctx: PaintCtx, u: number, v: number, cloth = felt, seed = 0) {
  object(ctx, u, v, 250, 116, g => {
    felted(g, u, v, 250, 116, cloth); drum(g, u + 52, v + 58, 43, 13, walnut, 48); const p = P(u + 52, v + 58, 62);
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, b = (i + 1) / 18 * Math.PI * 2, x = 47, y = 25; g.poly([p.x, p.y, p.x + Math.cos(a) * x, p.y + Math.sin(a) * y, p.x + Math.cos(b) * x, p.y + Math.sin(b) * y]).fill(i ? i % 2 ? tomato : navy : 0x3fa36b); }
    g.ellipse(p.x, p.y, 47, 25).stroke(fine).ellipse(p.x, p.y - 2, 20, 11).fill(gold).stroke(fine).circle(p.x + 34, p.y + 6, 4).fill(ivory).stroke(thin); line(g, { x: p.x, y: p.y - 4 }, { x: p.x, y: p.y - 18 }, gold, 6);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) { const a = u + 108 + c * 16, b = v + 24 + r * 23; plane(g, [{ u: a, v: b, z: 49 }, { u: a + 14, v: b, z: 49 }, { u: a + 14, v: b + 21, z: 49 }, { u: a, v: b + 21, z: 49 }], (r + c) % 2 ? tomato : navy, false); }
    for (const [i, [a, b]] of [[124, 36], [172, 58], [204, 34], [150, 82], [218, 84]].entries()) stack(g, u + a, v + b, 2 + (i + seed) % 4, i + seed);
  });
}

/** Half-moon card table with the dealer on the far side. */
export function cardTable(ctx: PaintCtx, u: number, v: number, cloth = felt, seed = 0) {
  object(ctx, u, v, 170, 104, g => {
    felted(g, u, v, 170, 104, cloth); for (let i = 0; i < 4; i++) { const p = P(u + 30 + i * 36, v + 78 - (i % 2) * 6, 50); for (const k of [0, 9]) { g.poly([p.x - 9 + k, p.y - 2, p.x + 1 + k, p.y - 7, p.x + 9 + k, p.y - 2, p.x - 1 + k, p.y + 3]).fill(ivory).stroke(thin); g.circle(p.x + k, p.y - 2, 1.8).fill((i + k) % 2 ? tomato : navy); } stack(g, u + 18 + i * 36, v + 90, 1 + (i + seed) % 4, seed + i); }
    box(g, u + 118, v + 16, 24, 16, 10, slate, 49); for (let i = 0; i < 5; i++) stack(g, u + 24 + i * 16, v + 24, 4, i);
  });
}

export function arcadeCabinet(ctx: PaintCtx, u: number, v: number, color: number, kind: 'claw' | 'screen' = 'screen') {
  object(ctx, u, v, 62, 66, g => {
    if (kind === 'claw') {
      box(g, u, v, 62, 66, 44, color); box(g, u, v, 62, 66, 14, color, 112); for (const [a, b] of [[0, 60], [56, 60], [56, 0]]) box(g, u + a, v + b, 6, 6, 68, gold, 44);
      for (const [a, b, c] of [[16, 24, pink], [34, 38, 0x8fc7e0], [44, 20, gold], [22, 48, 0xa3cf8b]] as const) { const p = P(u + a, v + b, 52); g.circle(p.x, p.y, 10).fill(c).stroke(thin); for (const x of [-7, 7]) g.circle(p.x + x, p.y - 8, 4).fill(c).stroke(thin); }
      const p = P(u + 32, v + 30, 100); line(g, { x: p.x, y: p.y - 14 }, p, steel, 3); for (const x of [-7, 0, 7]) line(g, p, { x: p.x + x, y: p.y + 10 }, steel, 3); wallQuad(g, 'A', v + 66.6, u + 8, u + 54, 114, 124, ivory, 1, false);
    } else {
      box(g, u, v, 62, 66, 54, color); box(g, u, v, 62, 34, 66, shade(color, .9), 54); wallQuad(g, 'A', v + 34.6, u + 6, u + 56, 60, 98, navy); wallQuad(g, 'A', v + 35, u + 9, u + 53, 63, 95, [0x59c9d6, 0xf07ab4, 0x9fd65a][(u / 10 | 0) % 3], 1, false);
      const p = P(u + 31, v + 35, 80); g.circle(p.x - 6, p.y, 6).fill(gold).circle(p.x + 9, p.y + 4, 4).fill(tomato); wallQuad(g, 'A', v + 34.8, u + 6, u + 56, 104, 117, gold); for (const [a, c] of [[16, tomato], [28, gold], [40, 0x3fc1c9]] as const) drum(g, u + a, v + 50, 4, 4, c, 54);
    }
  });
}

/* ---------- pub games ---------- */

export function poolTable(ctx: PaintCtx, u: number, v: number, cloth = felt) {
  object(ctx, u, v, 210, 122, g => {
    for (const [a, b] of [[10, 10], [184, 10], [10, 96], [184, 96]]) box(g, u + a, v + b, 16, 16, 34, walnut); box(g, u, v, 210, 122, 20, walnut, 32);
    plane(g, [{ u: u + 13, v: v + 13, z: 52.5 }, { u: u + 197, v: v + 13, z: 52.5 }, { u: u + 197, v: v + 109, z: 52.5 }, { u: u + 13, v: v + 109, z: 52.5 }], cloth);
    for (const [a, b] of [[14, 14], [105, 12], [196, 14], [14, 108], [105, 110], [196, 108]]) { const p = P(u + a, v + b, 53); g.ellipse(p.x, p.y, 9, 5).fill(0x26201e); }
    for (const [i, [a, b]] of [[60, 50], [74, 42], [74, 58], [88, 36], [88, 52], [88, 68], [150, 66], [166, 40]].entries()) { const p = P(u + a, v + b, 56); g.circle(p.x, p.y, 5.5).fill([gold, tomato, 0x3f86c6, plum, 0x26201e, 0x3fa36b, ivory, pumpkinSkin][i]).stroke(thin); }
    line(g, P(u + 120, v + 90, 56), P(u + 222, v + 132, 72), oak, 5);
  });
}

/** A dartboard with a few strays, mounted on wall A or B. */
export function dartboard(ctx: PaintCtx, axis: 'A' | 'B', at: number, s: number, z: number) {
  ctx.mounted(at + s + 40, parent => {
    const g = parent.addChild(new Graphics()); wallQuad(g, axis, at + 1, s - 40, s + 40, z - 40, z + 40, walnut); const p = axis === 'A' ? P(s, at + 2, z) : P(at + 2, s, z);
    for (const [r, c] of [[31, 0x26201e], [26, ivory], [20, 0x3fa36b], [15, ivory], [6, tomato]] as const) g.ellipse(p.x, p.y, r * .86, r).fill(c).stroke(thin);
    for (const [x, y] of [[4, -22], [-15, 8], [36, 30], [-37, -24]]) { g.circle(p.x + x, p.y + y, 3).fill(gold).stroke(thin); line(g, { x: p.x + x, y: p.y + y }, { x: p.x + x + (axis === 'A' ? -9 : 9), y: p.y + y + 6 }, tomato, 4); }
  });
}

/* ---------- music ---------- */

export function speaker(ctx: PaintCtx, u: number, v: number, face: 'u' | 'v' = 'v', z = 0) {
  const draw = (g: Graphics) => { box(g, u, v, 56, 50, 118, 0x3b3a44, z); for (const [h, r] of [[88, 12], [44, 20]] as const) { const p = face === 'v' ? P(u + 28, v + 51, z + h) : P(u + 57, v + 25, z + h); g.ellipse(p.x, p.y, r * .86, r).fill(0x595866).stroke(fine).ellipse(p.x, p.y, r * .4, r * .45).fill(neon).stroke(thin); } };
  if (z) ctx.prop(depth(u + 56, v + 50), draw); else object(ctx, u, v, 56, 50, draw);
}

export function djBooth(ctx: PaintCtx, u: number, v: number, color = plum, z = 0) {
  const draw = (g: Graphics) => {
    box(g, u, v, 190, 60, 62, color, z); box(g, u - 5, v - 4, 200, 68, 6, ivory, z + 62); for (const a of [38, 150]) { const p = P(u + a, v + 30, z + 69); g.ellipse(p.x, p.y, 27, 15).fill(0x26201e).stroke(ink).ellipse(p.x, p.y, 8, 5).fill(gold).stroke(thin); line(g, { x: p.x + 24, y: p.y - 12 }, { x: p.x + 8, y: p.y - 1 }, steel, 3); }
    box(g, u + 76, v + 12, 36, 34, 10, slate, z + 68); for (let i = 0; i < 6; i++) { const p = P(u + 82 + i % 3 * 11, v + 20 + (i / 3 | 0) * 14, z + 79); g.circle(p.x, p.y, 3).fill(chips[i % 5]).stroke(thin); } for (let i = 0; i < 4; i++) { const p = P(u + 26 + i * 46, v + 61, z + 32); g.poly([p.x, p.y - 15, p.x + 5, p.y - 4, p.x + 15, p.y - 1, p.x + 5, p.y + 6, p.x + 2, p.y + 17, p.x - 4, p.y + 6, p.x - 14, p.y + 1, p.x - 4, p.y - 5]).fill(i % 2 ? gold : neon).stroke(thin); }
  };
  if (z) ctx.prop(depth(u + 190, v + 60), draw); else object(ctx, u, v, 190, 60, draw);
}

/** Free-standing lyrics screen that faces along v. */
export function lyricScreen(ctx: PaintCtx, u: number, v: number, text: string, color = 0x4b57b8, z = 0) {
  const draw = (g: Graphics) => { for (const a of [16, 128]) box(g, u + a, v, 8, 14, 62, slate, z); television(g, u, v, 152, 88, z + 62, color); };
  if (z) ctx.prop(depth(u + 152, v + 14), draw); else object(ctx, u, v, 152, 16, draw);
  ctx.mounted(depth(u + 152, v + 18), parent => wallLabel(parent, text, 'A', v + 22, u + 8, u + 144, z + 108, 22, ivory));
}

export function micStand(ctx: PaintCtx, u: number, v: number, z = 0) {
  ctx.prop(depth(u, v) + 2, g => { drum(g, u, v, 12, 4, slate, z); line(g, P(u, v, z + 4), P(u, v, z + 72), slate, 4); const p = P(u, v, z + 76); g.ellipse(p.x + 3, p.y, 6, 8).fill(0x3b3a44).stroke(fine); });
}

export function glitterBall(ctx: PaintCtx, u: number, v: number, z: number, r = 30) {
  ctx.prop(depth(u, v) + 400, g => { const p = P(u, v, z); line(g, { x: p.x, y: p.y - r - 40 }, { x: p.x, y: p.y - r }, slate, 3); g.circle(p.x, p.y, r).fill(0xc9d5e2).stroke(ink); for (let y = -r + 7; y < r - 3; y += 11) for (let x = -r + 7; x < r - 3; x += 11) if (x * x + y * y < (r - 7) ** 2) g.rect(p.x + x - 4, p.y + y - 4, 8, 8).fill([ivory, 0x9fb7e0, neon, 0xc9d5e2, gold][(x * 3 + y * 5 + 990) % 5]).stroke({ ...thin, width: .8 }); });
}

/* ---------- late-night food ---------- */

/** An upright doner grill that sits on a counter at height z. */
export function donerSpit(g: Graphics, u: number, v: number, z: number) {
  box(g, u - 24, v - 20, 48, 40, 8, steel, z); box(g, u - 24, v - 20, 48, 10, 74, tomato, z + 8); const p = P(u, v + 4, z + 10); line(g, { x: p.x, y: p.y }, { x: p.x, y: p.y - 80 }, slate, 4);
  g.poly([p.x - 9, p.y, p.x + 9, p.y, p.x + 21, p.y - 62, p.x + 12, p.y - 72, p.x - 12, p.y - 72, p.x - 21, p.y - 62]).fill(0xa9643a).stroke(ink); for (let i = 0; i < 6; i++) line(g, { x: p.x - 10 - i * 1.8, y: p.y - 8 - i * 10 }, { x: p.x + 9 + i * 1.8, y: p.y - 12 - i * 10 }, i % 2 ? 0xd08d4f : 0x7c4326, 3);
}

export function taxi(ctx: PaintCtx, u: number, v: number, color = 0xf5c02e) {
  const [w, d] = vehicleSize.estate; object(ctx, u, v, w, d, g => { vehicle(g, u, v, 'estate', color); box(g, u + 56, v + 22, 40, 26, 14, ivory, 84); });
  ctx.mounted(depth(u + w, v + d) + 2, parent => wallLabel(parent, 'TAXI', 'A', v + 49, u + 57, u + 95, 91, 13, navy));
}

export function cone(ctx: PaintCtx, u: number, v: number, z = 0) {
  ctx.prop(depth(u, v) + 2, g => { box(g, u - 13, v - 13, 26, 26, 5, tomato, z); const p = P(u, v, z + 5); g.poly([p.x - 10, p.y, p.x + 10, p.y, p.x + 3, p.y - 38, p.x - 3, p.y - 38]).fill(0xf0702f).stroke(fine).poly([p.x - 7, p.y - 13, p.x + 7, p.y - 13, p.x + 5, p.y - 24, p.x - 5, p.y - 24]).fill(ivory).stroke(thin); });
}

/* ---------- halloween ---------- */

export function pumpkin(ctx: PaintCtx, u: number, v: number, r = 22, face: 'grin' | 'sick' | 'none' = 'grin', z = 0) {
  ctx.prop(depth(u, v) + 3, g => {
    const p = P(u, v, z), y = p.y - r * .8;
    for (const [x, w] of [[-.62, .55], [.62, .55], [-.3, .6], [.3, .6], [0, .55]] as const) g.ellipse(p.x + x * r, y, w * r, r * .86).fill(pumpkinSkin).stroke(fine);
    g.poly([p.x - 4, y - r * .8, p.x - 2, y - r * 1.25, p.x + 6, y - r * 1.3, p.x + 5, y - r * .8]).fill(0x5d8a44).stroke(fine); if (face === 'none') return;
    for (const x of [-.42, .42]) g.poly([p.x + x * r - r * .2, y - r * .02, p.x + x * r, y - r * .38, p.x + x * r + r * .2, y - r * .02]).fill(0x4a2b1a);
    if (face === 'grin') g.poly([p.x - r * .6, y + r * .2, p.x - r * .2, y + r * .34, p.x, y + r * .2, p.x + r * .2, y + r * .34, p.x + r * .6, y + r * .2, p.x + r * .3, y + r * .6, p.x - r * .3, y + r * .6]).fill(0x4a2b1a);
    else g.ellipse(p.x, y + r * .38, r * .26, r * .2).fill(0x4a2b1a).poly([p.x - r * .2, y + r * .45, p.x + r * .2, y + r * .45, p.x + r * .5, y + r * 1.02, p.x - r * .45, y + r * 1.05]).fill(0xb7cf4f).stroke(thin);
  });
}

export function gravestone(ctx: PaintCtx, u: number, v: number, text: string, color = 0xa7aeb4) {
  object(ctx, u, v, 78, 20, g => { box(g, u - 6, v - 4, 90, 28, 8, shade(color, .85)); box(g, u, v, 78, 18, 66, color, 8); const a = P(u, v + 18, 74), b = P(u + 78, v + 18, 74), c = P(u + 39, v + 18, 106); g.moveTo(a.x, a.y).quadraticCurveTo(c.x - 20, c.y - 8, c.x, c.y).quadraticCurveTo(c.x + 26, c.y + 14, b.x, b.y).closePath().fill(color).stroke(ink); });
  ctx.mounted(depth(u + 78, v + 20) + 2, parent => wallLabel(parent, text, 'A', v + 19, u + 4, u + 74, 48, 14, navy));
}

export function cobweb(ctx: PaintCtx, axis: 'A' | 'B', at: number, s: number, z: number, r: number) {
  ctx.mounted(at + s + r, parent => { const g = parent.addChild(new Graphics()), q = (a: number, b: number) => axis === 'A' ? P(s + a, at + 1.5, z - b) : P(at + 1.5, s + a, z - b); const rays = [0, .28, .55, .8, 1].map(t => t * Math.PI / 2); for (const t of rays) line(g, q(0, 0), q(Math.cos(t) * r, Math.sin(t) * r), ivory, 2.4); for (const k of [.35, .65, .95]) for (let i = 0; i < 4; i++) line(g, q(Math.cos(rays[i]) * r * k, Math.sin(rays[i]) * r * k), q(Math.cos(rays[i + 1]) * r * k, Math.sin(rays[i + 1]) * r * k), ivory, 2.2); });
}

export function coffin(ctx: PaintCtx, u: number, v: number, lid: number, someone = true) {
  object(ctx, u, v, 78, 176, g => { box(g, u, v, 78, 176, 34, walnut); plane(g, [{ u: u + 8, v: v + 8, z: 34.6 }, { u: u + 70, v: v + 8, z: 34.6 }, { u: u + 70, v: v + 168, z: 34.6 }, { u: u + 8, v: v + 168, z: 34.6 }], lid); if (!someone) return; const a = P(u + 39, v + 40, 44), b = P(u + 39, v + 140, 42); g.moveTo(a.x, a.y + 10).lineTo(b.x, b.y).stroke({ ...ink, width: 34 }).moveTo(a.x, a.y + 10).lineTo(b.x, b.y).stroke({ ...ink, color: 0x3b3a44, width: 28 }); g.circle(a.x, a.y - 4, 14).fill(0xe0ab84).stroke(ink).ellipse(a.x + 2, a.y - 14, 14, 7).fill(walnut).stroke(fine); line(g, { x: a.x - 8, y: a.y - 4 }, { x: a.x - 2, y: a.y - 4 }, navy, 2); line(g, { x: a.x + 3, y: a.y - 4 }, { x: a.x + 9, y: a.y - 4 }, navy, 2); });
}

export function cauldron(ctx: PaintCtx, u: number, v: number, brew: number) {
  ctx.fixture(ellipseFootprint(u, v, 40, 40), g => { const p = P(u, v, 6); g.ellipse(p.x, p.y - 28, 47, 38).fill(0x3b3a44).stroke(ink).ellipse(p.x, p.y - 58, 43, 19).fill(0x2f2e36).stroke(ink).ellipse(p.x, p.y - 57, 36, 14).fill(brew).stroke(fine); for (const [x, y, r] of [[-15, -64, 8], [6, -68, 11], [22, -60, 6], [-2, -84, 6], [12, -94, 4]]) g.circle(p.x + x, p.y + y, r).fill(shade(brew, 1.15)).stroke(thin); line(g, { x: p.x + 14, y: p.y - 58 }, { x: p.x + 38, y: p.y - 100 }, oak, 6); });
}

/* ---------- bingo ---------- */

/** Blower full of numbered balls. */
export function bingoMachine(ctx: PaintCtx, u: number, v: number, z = 0, color = tomato) {
  ctx.prop(depth(u + 40, v + 40), g => { box(g, u, v, 80, 80, 46, color, z); const p = P(u + 40, v + 40, z + 90); g.circle(p.x, p.y, 47).fill(0xdff0f4).stroke(ink); for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 6 + (i * 7) % 33; g.circle(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * .9, 8).fill([gold, pink, 0x8fc7e0, tomato, 0xa3cf8b][i % 5]).stroke(thin).circle(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * .9, 3.6).fill(ivory); } drum(g, u + 40, v + 40, 14, 12, gold, z + 134); });
}

/** Long table of players with cards and dabbers, seated on both sides. Runs along u. */
export function bingoTable(ctx: PaintCtx, u: number, v: number, length: number, color: number, seed = 0, flipped = false) {
  const n = Math.floor(length / 84);
  for (const far of [true, false]) for (let i = 0; i < n; i++) { const a = u + 44 + i * 84, b = far ? v - 30 : v + 98; ctx.prop(depth(a, b) - 8, g => stool(g, a, b, color, 30)); if ((i * 3 + seed + (far ? 1 : 0)) % 7) seatGuest(ctx, a, b, 38, far ? 'right' : 'left', depth(a, b) + 2); }
  if (flipped) { object(ctx, u, v, length, 70, g => { box(g, u, v + 26, length, 12, 74, oak); for (const a of [20, length - 32]) box(g, u + a, v - 22, 10, 52, 8, walnut, 34); }); return; }
  ctx.structure({ u0: u, v0: v, u1: u + length, v1: v + 68 }, 'u', (g, s) => {
    const w = s.to - s.from; box(g, s.from + 8, v + 28, 12, 12, 40, walnut); box(g, s.from, v, w, 68, 7, ivory, 40); box(g, s.from, v + 60, w, 8, 12, color, 34);
    for (let a = s.from + 18; a < s.to - 14; a += 38) for (const b of [18, 48]) { const p = P(a, v + b, 47.6); g.poly([p.x - 17, p.y, p.x, p.y - 9, p.x + 17, p.y, p.x, p.y + 9]).fill([0xffffff, 0xf8dc63, 0xf6c0d6][(a / 38 + b | 0) % 3]).stroke(thin); for (const [x, y] of [[-6, 0], [2, -3], [5, 2], [-1, 4]]) g.circle(p.x + x, p.y + y, 2.6).fill([plum, tomato, 0x3f86c6][(a + b + seed | 0) % 3]); }
    for (let a = s.from + 34; a < s.to - 8; a += 52) { drum(g, a, v + 33, 5, 15, [plum, tomato, 0x3fa36b][(a / 52 | 0) % 3], 47); }
  });
}

/* ---------- seaside and street ---------- */

/** Beach-toy ring with a neck: a flamingo or a unicorn. */
export function inflatable(ctx: PaintCtx, u: number, v: number, kind: 'flamingo' | 'cucumber' | 'ring', color: number, z = 0) {
  ctx.prop(depth(u, v) + 4, g => {
    const p = P(u, v, z); if (kind === 'cucumber') { g.moveTo(p.x, p.y - 14).lineTo(p.x + 14, p.y - 118).stroke({ ...ink, width: 44 }).moveTo(p.x, p.y - 14).lineTo(p.x + 14, p.y - 118).stroke({ ...ink, color, width: 37 }); for (let i = 0; i < 6; i++) g.circle(p.x - 6 + (i % 2) * 17 + i * 1.6, p.y - 24 - i * 16, 3).fill(shade(color, .72)); line(g, { x: p.x + 5, y: p.y - 66 }, { x: p.x + 11, y: p.y - 66 }, navy, 3); for (const x of [0, 15]) g.circle(p.x + x, p.y - 80, 3).fill(navy); return; }
    g.ellipse(p.x, p.y - 12, 48, 25).fill(color).stroke(ink).ellipse(p.x, p.y - 15, 21, 9).fill(shade(color, .66)).stroke(fine); if (kind === 'ring') { for (const [x, y] of [[-34, -14], [34, -14], [0, 3], [-22, -29], [22, -29]]) g.ellipse(p.x + x, p.y + y, 8, 5).fill(ivory); return; }
    g.moveTo(p.x - 34, p.y - 18).bezierCurveTo(p.x - 66, p.y - 76, p.x - 14, p.y - 72, p.x - 30, p.y - 98).stroke({ ...ink, width: 22 }).moveTo(p.x - 34, p.y - 18).bezierCurveTo(p.x - 66, p.y - 76, p.x - 14, p.y - 72, p.x - 30, p.y - 98).stroke({ ...ink, color, width: 16 }); g.ellipse(p.x - 34, p.y - 102, 14, 11).fill(color).stroke(fine).poly([p.x - 46, p.y - 104, p.x - 60, p.y - 94, p.x - 45, p.y - 95]).fill(0x26201e).circle(p.x - 36, p.y - 104, 2.6).fill(navy);
  });
}

/** One adult asleep on a bench. Runs 150 along u. */
export function sleeperBench(ctx: PaintCtx, u: number, v: number, coat: number, bench = oak) {
  object(ctx, u, v, 150, 48, g => { for (const a of [8, 130]) box(g, u + a, v + 6, 12, 36, 24, slate); box(g, u, v, 150, 48, 7, bench, 24); box(g, u, v, 150, 7, 34, bench, 31); const a = P(u + 26, v + 28, 40), b = P(u + 118, v + 28, 40); for (const [c, w] of [[0x26201e, 33], [coat, 27]] as const) g.moveTo(a.x, a.y).lineTo(b.x - 26, b.y - 14).stroke({ color: c, width: w, cap: 'round' }); for (const [c, w] of [[0x26201e, 19], [navy, 14]] as const) g.moveTo(b.x - 24, b.y - 14).lineTo(b.x + 4, b.y).stroke({ color: c, width: w, cap: 'round' }); g.circle(a.x - 13, a.y - 9, 13).fill(0xe0ab84).stroke(ink).ellipse(a.x - 15, a.y - 18, 13, 7).fill(walnut).stroke(fine); line(g, { x: a.x - 18, y: a.y - 8 }, { x: a.x - 11, y: a.y - 6 }, navy, 2.4); });
  ctx.prop(depth(u + 40, v) + 200, g => { const p = P(u + 20, v + 20, 92); for (const [i, s] of [9, 13, 17].entries()) g.moveTo(p.x - s + i * 14, p.y - i * 18 - s).lineTo(p.x + i * 14, p.y - i * 18 - s).lineTo(p.x - s + i * 14, p.y - i * 18).lineTo(p.x + i * 14, p.y - i * 18).stroke({ ...fine, width: 3 }); });
}

type Shopfront = { rect: Rect; h: number; wall: number; roof: number; sign: string; plate: number; ink?: number; door?: number; windows?: 'glass' | 'curtains' | 'arched'; upstairs?: boolean };
/** A solid, closed building seen from outside. Sign and windows sit on the two visible faces. */
export function building(ctx: PaintCtx, { rect: r, h, wall, roof, sign, plate, ink: lettering = ivory, door = navy, windows = 'glass', upstairs = false }: Shopfront) {
  const w = r.u1 - r.u0, d = r.v1 - r.v0, pane = (g: Graphics, axis: 'A' | 'B', at: number, a: number, z: number, ww: number, hh: number) => {
    wallQuad(g, axis, at + .6, a - 5, a + ww + 5, z - 5, z + hh + 5, ivory); wallQuad(g, axis, at + 1, a, a + ww, z, z + hh, windows === 'curtains' ? 0xf3d7a4 : 0x9ccbd6);
    if (windows === 'curtains') for (const x of [0, ww * .68]) wallQuad(g, axis, at + 1.2, a + x, a + x + ww * .32, z, z + hh, plate, 1, false); else { const q = (s: number, y: number) => axis === 'A' ? P(s, at + 1.4, y) : P(at + 1.4, s, y); line(g, q(a + ww * .3, z + 6), q(a + ww * .65, z + hh - 6), 0xe4f3f5, 4); }
    if (windows === 'arched') { const q = axis === 'A' ? P(a + ww / 2, at + 1, z + hh) : P(at + 1, a + ww / 2, z + hh); g.ellipse(q.x, q.y, ww * .43, ww * .5).fill(0x9ccbd6).stroke(fine); }
  };
  ctx.fixture(r, g => {
    box(g, r.u0, r.v0, w, d, h, wall); box(g, r.u0 - 8, r.v0 - 8, w + 16, d + 16, 14, roof, h);
    for (let k = 0; k < 3; k++) box(g, r.u0 + 18 + k * w * .3, r.v0 + 22, 46, 40, 20 + k % 2 * 16, shade(roof, .85), h + 14);
    const n = Math.max(1, Math.floor((w - 90) / 116)), m = Math.max(1, Math.floor((d - 30) / 124)), rows = upstairs ? [44, 150] : [44];
    wallQuad(g, 'A', r.v1 + .8, r.u0 + 18, r.u0 + 76, 0, 92, door); const knob = P(r.u0 + 66, r.v1 + 1, 44); g.circle(knob.x, knob.y, 4).fill(gold).stroke(thin);
    for (const [k, z] of rows.entries()) { for (let i = 0; i < n + k; i++) pane(g, 'A', r.v1, r.u0 + (k ? 24 : 100) + i * 116, z, 78, k ? 62 : 50); for (let i = 0; i < m; i++) pane(g, 'B', r.u1, r.v0 + 28 + i * 124, z, 78, k ? 62 : 50); }
    wallQuad(g, 'A', r.v1 + 1.2, r.u0 + 8, r.u1 - 8, 106, 140, plate); wallQuad(g, 'B', r.u1 + 1.2, r.v0 + 8, r.v1 - 8, 106, 140, plate);
  });
  ctx.mounted(depth(r.u1, r.v1) + 2, parent => { wallLabel(parent, sign, 'A', r.v1 + 2, r.u0 + 14, r.u1 - 14, 123, 27, lettering); wallLabel(parent, sign, 'B', r.u1 + 2, r.v0 + 14, r.v1 - 14, 123, 27, lettering); });
}

/** Performer on a deck at height z. */
export const performer = (ctx: PaintCtx, u: number, v: number, z: number, pose: 'gesture' | 'carry' | 'stand' | 'phone' = 'gesture', expression: 'stressed' | 'amused' | 'focused' | 'annoyed' | 'surprised' | 'detached' = 'stressed', flip = false) =>
  player(ctx, u, v, { pose, expression, flip }, z, 70);

/* ---------- things on counters ---------- */

const partyTint = [neon, gold, tomato, mint, sky];
/** Drinks with a straw and a slice of orange. */
export const cocktails: CounterItem = (g, u, v, z, i) => { for (const d of [-12, 7]) { drum(g, u + d, v, 7, 18, partyTint[Math.abs(i + d) % 5], z); const p = P(u + d, v, z + 18); line(g, p, { x: p.x + 5, y: p.y - 15 }, ivory, 3); g.circle(p.x - 6, p.y - 3, 5).fill(0xf2a93b).stroke({ ...fine, width: 1 }); } };
/** Pints and short drinks. */
export const pints: CounterItem = (g, u, v, z, i) => { for (const d of [-13, 1, 15]) { drum(g, u + 4, v + d, 6.5, 17, i % 3 ? 0xd68b2e : 0x5b3a24, z); drum(g, u + 4, v + d, 6.5, 5, ivory, z + 17); } };
/** Bottles with a cork. */
export const bottles: CounterItem = (g, u, v, z, i) => { for (const [k, d] of [-15, 0, 15].entries()) { drum(g, u - 4, v + d, 5, 26, [0x2f6b4f, 0x9c3b45, 0xe0a93a, 0x3f6f9f][(i + k) % 4], z); const p = P(u - 4, v + d, z + 26); g.roundRect(p.x - 4, p.y - 15, 8, 16, 3).fill(ivory).stroke({ ...fine, width: 1 }); } };
/** Party tat: boxes, whistles and things on springs. */
export const tat: CounterItem = (g, u, v, z, i) => { box(g, u - 14, v - 12, 26, 24, 9 + i % 3 * 6, partyTint[i % 5], z); const p = P(u, v, z + 12 + i % 3 * 6); line(g, p, { x: p.x + 3, y: p.y - 15 }, undefined, 2.5); g.circle(p.x + 3, p.y - 19, 7).fill(partyTint[(i + 2) % 5]).stroke(fine); };
/** Chips in paper cones. */
export const chipCones: CounterItem = (g, u, v, z, i) => { const p = P(u, v, z); for (let k = -2; k < 3; k++) line(g, { x: p.x + k * 4, y: p.y - 14 }, { x: p.x + k * 6, y: p.y - 30 - (k + i) % 2 * 5 }, 0xffcf4d, 5); g.poly([p.x - 14, p.y - 20, p.x + 14, p.y - 20, p.x + 6, p.y + 4, p.x - 6, p.y + 4]).fill(i % 2 ? ivory : tomato).stroke(fine); };

/** Shops on the far pavement of the standard town street. */
export function acrossTheRoad(ctx: PaintCtx, signs: readonly string[], colors: readonly number[], wall = 0xe6dccb, roof = 0x7a6b7d) {
  for (const [i, sign] of signs.entries()) building(ctx, { rect: { u0: 1080 + i * 420, v0: 3540, u1: 1410 + i * 420, v1: 3840 }, h: i % 2 ? 150 : 232, wall, roof, sign, plate: colors[i], ink: ivory, upstairs: i % 2 === 0, windows: i % 2 ? 'glass' : 'curtains' });
}
