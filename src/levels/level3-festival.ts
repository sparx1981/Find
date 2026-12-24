import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, shade, unproject, wallQuad } from '../engine/iso';
import { ellipseFootprint, floorBoundary } from '../engine/spatial';
import { looseDog, queueRails } from './black-friday-props';
import { box, drum, fine, gold, ink, ivory, line, navy, plane, pennant } from './iso-fittings';
import { object, refuseBin, signBoard } from './moving-props';
import { tree } from './outdoor-details';
import { raisedDeck } from './public-interiors';
import { distributeCast } from './scene-details';
import { seatGuest } from './seating';
import { wallLabel } from './signs';
import type { PaintCtx, SceneBlueprint } from './schema';
import { bunting, chat, floorLitter, leaf, lineUp, longTable, mint, namedHunt, oak, picnic, pink, plaque, player, roundTable, serviceCounter, sky, slate, stall, steel, tillPoint, tomato, walnut } from './venue-kit';
import { bath, bigTop, helterSkelter, portaloo, ridgeTent } from './venue-landmarks';
import { backlot, curtain, meadow, parked, washingLine } from './venue-props';

const world = { width: 4096, height: 2732 };
const grass = 0xa9cc78, mud = 0xa9805a, track = 0xd9bd8a, plum = 0x7c4f9c;
const tents = [tomato, 0x3e9be0, gold, plum, 0x35b8b0, pink, 0xff8a4a, 0x6aa84f];

function patch(g: Graphics, u: number, v: number, w: number, h: number, color: number, seed: number) {
  const c = P(u, v), n = 18, pt = (i: number, k: number) => { const a = i / n * Math.PI * 2, r = k * (.86 + ((i * 7 + seed * 3) % 5) * .055); return { x: c.x + Math.cos(a) * w * r, y: c.y + Math.sin(a) * h * r }; };
  for (const [k, tint] of [[1, shade(color, .86)], [.93, color]] as const) { const p0 = pt(0, k); g.moveTo(p0.x, p0.y); for (let i = 0; i < n; i++) { const a = pt(i, k), b = pt((i + 1) % n, k); g.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2); } g.closePath().fill(tint).stroke({ ...fine, color: shade(color, .62) }); }
  for (let i = 0; i < w * h / 1100; i++) { const a = i * 2.399, r = Math.sqrt((i % 60) / 62), x = c.x + Math.cos(a) * w * r * .84, y = c.y + Math.sin(a) * h * r * .84; if (i % 3) g.ellipse(x, y, 5, 2.6).fill(shade(color, .74)); else g.moveTo(x - 13, y).quadraticCurveTo(x, y - 5, x + 14, y + 1).stroke({ ...fine, color: shade(color, 1.24), width: 2 }); }
}

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  meadow(g, { u0: -1300, v0: -1300, u1: 4600, v1: 4600 }, grass);
  for (const [u, v, w, d] of [[-1300, 1560, 5900, 200], [2060, -900, 210, 2460], [1540, 1760, 200, 2700], [2700, 1760, 170, 2600]] as const) {
    isoFloor(g, u, v, w, d, track, 1, false);
    const along = w > d, n = Math.floor((along ? w : d) / 70);
    for (let i = 0; i < n; i++) for (const e of [0, 1]) { const p = along ? P(u + i * 70, v + e * d) : P(u + e * w, v + i * 70), q = along ? P(u + (i + 1) * 70, v + e * d) : P(u + e * w, v + (i + 1) * 70); g.moveTo(p.x, p.y).quadraticCurveTo((p.x + q.x) / 2 + (i % 3 - 1) * 7, (p.y + q.y) / 2 + (i % 2 ? 7 : -6), q.x, q.y).stroke({ ...fine, color: shade(track, .68), width: 2 }); }
    for (let i = 0; i < n * 2; i++) { const p = along ? P(u + i * 35, v + 30 + (i * 53) % (d - 50)) : P(u + 25 + (i * 53) % (w - 45), v + i * 35); g.ellipse(p.x, p.y, 7, 3).fill(shade(track, .86)); }
  }
  patch(g, 1300, 1120, 560, 230, mud, 1); patch(g, 2330, 2300, 380, 190, mud, 4); patch(g, 640, 1200, 170, 90, mud, 2);
  floorLitter(g, { u0: 380, v0: 850, u1: 3300, v1: 2900 }, 330, [tomato, ivory, sky, gold, pink], 7);
}

function mainStage(ctx: PaintCtx) {
  const s = { u0: 860, v0: 420, u1: 1740, v1: 760 };
  raisedDeck(ctx, s, 78, 0x8a5f78, 6);
  for (const u of [842, 1740]) ctx.fixture({ u0: u, v0: 420, u1: u + 20, v1: 440 }, g => { box(g, u, 420, 20, 20, 330, steel); for (let z = 10; z < 320; z += 34) line(g, P(u, 440.5, z), P(u + 20, 440.5, z + 34), slate, 2); });
  curtain(ctx, 'u', 424, 862, 1740, 0x4d3a70, 330, 80);
  // Light screen and rainbow roof
  ctx.fixture({ u0: 960, v0: 428, u1: 1640, v1: 434 }, g => { wallQuad(g, 'A', 435, 1040, 1560, 118, 300, 0x2b2540); for (let i = 0; i < 13; i++) for (let k = 0; k < 5; k++) { const p = P(1062 + i * 40, 436, 136 + k * 35); g.circle(p.x, p.y, 7).fill([pink, gold, sky, mint, plum][(i + k * 2) % 5]); } });
  ctx.prop(depth(1740, 760) - 210, g => { const h = 338; for (let i = 0; i < 11; i++) { const a = 834 + i * 85; plane(g, [{ u: a, v: 408, z: h + 34 }, { u: a + 85, v: 408, z: h + 34 }, { u: a + 85, v: 560, z: h }, { u: a, v: 560, z: h }], [tomato, 0xff8a4a, gold, leaf, 0x3e9be0, plum][i % 6]); wallQuad(g, 'A', 560, a, a + 85, h - 24, h, [tomato, 0xff8a4a, gold, leaf, 0x3e9be0, plum][i % 6]); const p = P(a + 42, 562, h - 30); g.ellipse(p.x, p.y, 10, 12).fill(0xfff3b5).stroke(fine); } });
  ctx.mounted(depth(1740, 760) - 208, parent => { const g = parent.addChild(new Graphics()); wallQuad(g, 'A', 562, 1050, 1550, 330, 384, ivory); wallLabel(parent, 'THE FLYING FLAPS', 'A', 563, 1070, 1530, 357, 40, plum); });
  // Speakers
  for (const u of [872, 1650]) ctx.prop(depth(u + 76, 740), g => { for (let k = 0; k < 3; k++) { box(g, u, 660, 76, 70, 58, 0x3b3943, 78 + k * 60); const p = P(u + 38, 730.6, 107 + k * 60); g.circle(p.x, p.y, 21).fill(slate).stroke(fine).circle(p.x, p.y, 9).fill(navy).stroke(fine); } });
  // Drum riser and singers
  ctx.prop(depth(1300, 560), g => { box(g, 1220, 500, 160, 90, 20, 0x6b4d7d, 78); for (const [a, b, r, c] of [[1262, 566, 26, tomato], [1330, 568, 22, gold], [1300, 540, 17, sky]] as const) { drum(g, a, b, r, 32, c, 98); drum(g, a, b, r + 1, 4, ivory, 130); } for (const a of [1236, 1366]) { line(g, P(a, 570, 98), P(a, 570, 156), steel, 3); const p = P(a, 570, 156); g.ellipse(p.x, p.y, 20, 7).fill(gold).stroke(fine); } });
  for (const [u, v, p, f] of [[1300, 520, 'gesture', false], [1060, 650, 'gesture', false], [1300, 700, 'gesture', true], [1480, 640, 'gesture', true], [1580, 560, 'phone', false], [980, 560, 'stand', false]] as const) player(ctx, u, v, { pose: p, flip: f, expression: 'amused', scale: 1.06 }, 78);
  ctx.prop(depth(1300, 712) + 6, g => { line(g, P(1322, 716, 78), P(1322, 716, 134), slate, 3); const p = P(1322, 716, 138); g.circle(p.x, p.y, 6).fill(slate).stroke(fine); });
  queueRails(ctx, [[830, 830], [1790, 830]]);
  // The crowd itself, all facing the noise
  for (let r = 0; r < 6; r++) for (let i = 0; i < 15; i++) { const u = 800 + i * 67 + (r % 2) * 30, v = 880 + r * 66; if (ctx.isWalkable(u, v)) player(ctx, u, v, { pose: (['gesture', 'walkAway', 'phone', 'walkAway', 'stand'] as const)[(i * 2 + r) % 5], flip: (i + r) % 2 > 0, expression: 'amused' }); }
  // Joke: a crowd surfer who has lost their trousers
  ctx.prop(depth(1430, 1010) + 90, g => { const a = P(1360, 1030, 104), b = P(1440, 1030, 104), k = P(1510, 1030, 102); g.moveTo(b.x, b.y).lineTo(k.x, k.y).stroke({ color: 0x26201e, width: 19, cap: 'round' }); g.moveTo(b.x, b.y).lineTo(k.x, k.y).stroke({ color: 0xe5b18b, width: 14, cap: 'round' }); g.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ color: 0x26201e, width: 31, cap: 'round' }); g.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ color: 0x35b8b0, width: 26, cap: 'round' }); g.ellipse(b.x + 6, b.y + 3, 19, 16).fill(ivory).stroke(ink); for (const [x, y] of [[-3, 0], [9, 6], [12, -4]]) g.circle(b.x + x, b.y + y, 3).fill(tomato); g.circle(a.x - 20, a.y - 10, 14).fill(0xe5b18b).stroke(ink).ellipse(a.x - 24, a.y - 19, 15, 8).fill(walnut).stroke(fine); g.ellipse(a.x - 17, a.y - 5, 4, 3).fill(0x7a3d35); line(g, { x: a.x + 6, y: a.y - 9 }, { x: a.x - 6, y: a.y - 38 }, undefined, 8); line(g, { x: a.x + 6, y: a.y - 9 }, { x: a.x - 6, y: a.y - 38 }, 0xe5b18b, 5); for (const x of [0, 13]) g.ellipse(k.x + x, k.y + 2, 9, 6).fill(walnut).stroke(fine); });
}

function loos(ctx: PaintCtx) {
  for (let i = 0; i < 13; i++) if (i !== 8) portaloo(ctx, 330, 520 + i * 82, [0x3e9be0, 0x35b8b0][i % 2], i === 4 ? 'party' : i % 5 === 2 ? 'open' : 'shut');
  // Number nine has gone over with somebody inside
  object(ctx, 420, 1176, 150, 80, g => { box(g, 420, 1176, 134, 72, 66, 0x35b8b0); box(g, 410, 1173, 12, 78, 72, ivory); wallQuad(g, 'A', 1248.6, 436, 544, 8, 58, shade(0x35b8b0, 1.18)); const p = P(560, 1212, 30); for (const y of [-6, 10]) { g.moveTo(p.x - 8, p.y + y).lineTo(p.x + 34, p.y + y + 14).stroke({ color: 0x26201e, width: 14, cap: 'round' }); g.moveTo(p.x - 8, p.y + y).lineTo(p.x + 34, p.y + y + 14).stroke({ color: 0x4d6fa8, width: 9, cap: 'round' }); g.ellipse(p.x + 42, p.y + y + 14, 9, 7).fill(tomato).stroke(fine); } });
  ctx.ground.addChild(new Graphics()).ellipse(P(580, 1260).x, P(580, 1260).y, 92, 36).fill(0x4a86b8).stroke(fine);
  signBoard(ctx, 610, 1290, 140, 'OUT OF ORDER. VERY.', tomato, ivory);
  player(ctx, 660, 1200, { pose: 'gesture', expression: 'surprised', flip: true }); player(ctx, 690, 1140, { pose: 'phone', expression: 'amused', flip: true });
  signBoard(ctx, 470, 820, 130, 'VACANT(ISH)', plum, ivory);
  for (const v of [560, 720, 900, 1060, 1360, 1500]) lineUp(ctx, [[450, v], [650, v + 14]], 52);
}

function arena(ctx: PaintCtx) {
  // Dance tent
  bigTop(ctx, 2360, 420, 640, 560, plum, gold);
  isoFloor(ctx.ground.addChild(new Graphics()), 2366, 426, 630, 550, 0x6d5a94);
  { const g = ctx.ground.addChild(new Graphics()); for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) isoFloor(g, 2380 + i * 77, 440 + j * 77, 74, 74, [pink, sky, gold, mint, 0x9a80c4][(i * 2 + j * 3) % 5], 1, false); }
  serviceCounter(ctx, 2540, 480, 260, 'u', 0x3b3943, plum, (g, u, v, z, i) => { drum(g, u, v, 19, 4, slate, z); drum(g, u, v, 5, 2, [tomato, gold, sky][i % 3], z + 4); });
  plaque(ctx, 'DJ ALAN (62)', 'A', 549, 2560, 2780, 34, pink, navy, 26);
  player(ctx, 2660, 450, { pose: 'gesture', expression: 'amused', flip: false, archetype: 'elderly' });
  for (let i = 0; i < 26; i++) player(ctx, 2410 + (i % 7) * 82 + (i * 13) % 20, 630 + Math.floor(i / 7) * 84, { pose: i % 4 === 3 ? 'phone' : 'gesture', flip: i % 2 > 0, expression: 'amused' });
  helterSkelter(ctx, 3120, 1240); signBoard(ctx, 3210, 1360, 140, 'HELTER SMELTER', tomato, ivory); lineUp(ctx, [[2980, 1400], [3290, 1410]], 52);
  // Food strip along the track
  for (const [i, [u, t, c]] of ([[830, 'BURGERS £18', tomato], [1090, 'VEGAN GUILT', leaf], [1350, 'WARM CIDER', gold], [2330, 'CHURROS HURROS', 0xff8a4a], [2590, 'NOODLES?', 0x35b8b0], [2850, 'POSH CHIPS £9', plum]] as const).entries()) {
    stall(ctx, u, 1420, 220, t, c, (g, a, b, z, k) => { if (i % 3 === 2) { drum(g, a, b, 8, 24, gold, z); drum(g, a, b, 8, 5, ivory, z + 20); } else { drum(g, a, b, 13, 9, steel, z); const p = P(a, b, z + 12); g.ellipse(p.x, p.y, 10, 7).fill([0xb9713e, gold, leaf][(i + k) % 3]).stroke(fine); } });
    player(ctx, u + 70, 1400, { pose: 'carry', flip: false }); lineUp(ctx, [[u + 30, 1560], [u + 200, 1610], [u + 30, 1650]], 50);
  }
  // Merch and first aid
  serviceCounter(ctx, 1850, 960, 330, 'v', tomato, ivory, (g, u, v, z, i) => i % 3 === 1 ? tillPoint(g, u, v, z) : box(g, u - 18, v - 15, 36, 30, 8 + i * 3, tents[i % 8], z)); plaque(ctx, 'MERCH: £60 SOCKS', 'B', 1919, 990, 1260, 34, ivory, tomato, 26);
  for (const v of [1000, 1100, 1210]) player(ctx, 1815, v, { pose: 'carry', flip: false });
  for (const [i, [u, v]] of [[2140, 700], [2150, 1330], [2700, 1150], [2480, 1220], [820, 1830], [1240, 1800]].entries()) longTable(ctx, u, v, 180, i < 2 ? 'v' : 'u', { laid: 'drinks', bench: walnut });
}

function campsite(ctx: PaintCtx) {
  let i = 0;
  for (let v = 1900; v < 3500; v += 178) for (let u = 80; u < 1480; u += 172, i++) {
    const p = P(u, v); if (u > 1040 && v > 1880 && v < 2220 || p.x < -60 || p.y > 2790 || (i * 7) % 11 === 3) continue;
    const w = 92 + (i * 13) % 26, d = 92 + (i * 7) % 28; ridgeTent(ctx, u + (i * 17) % 22, v + (i * 11) % 24, w, d, tents[(i * 3) % 8], i % 3 === 0, i % 9 === 0 ? 4 : i % 6 === 0 ? 2 : 0);
  }
  signBoard(ctx, 1480, 1830, 150, 'QUIET CAMPING (LIES)', plum, ivory);
  // Joke: the tent that everyone can see through
  ctx.fixture({ u0: 1180, v0: 1990, u1: 1310, v1: 2110 }, g => { plane(g, [{ u: 1180, v: 2110 }, { u: 1245, v: 2110, z: 86 }, { u: 1310, v: 2110 }], 0xffe9a0); plane(g, [{ u: 1310, v: 1990 }, { u: 1245, v: 1990, z: 86 }, { u: 1245, v: 2110, z: 86 }, { u: 1310, v: 2110 }], 0xf5cf6b); const p = P(1245, 2111, 26); g.ellipse(p.x - 6, p.y + 2, 32, 11).fill(0x8d7a56); g.circle(p.x - 24, p.y - 11, 9).fill(0x8d7a56); g.circle(p.x + 12, p.y - 14, 9).fill(0x8d7a56); });
  signBoard(ctx, 1350, 2060, 120, 'TORCH OFF, STEVE', tomato, ivory);
  player(ctx, 1300, 2180, { pose: 'phone', expression: 'amused', flip: true }); player(ctx, 1220, 2190, { pose: 'gesture', expression: 'amused', flip: false }); player(ctx, 1370, 2170, { pose: 'gesture', expression: 'surprised', flip: true, archetype: 'elderly' });
}

function wellness(ctx: PaintCtx) {
  // Mud wrestling, professionally adjudicated
  for (const [u, v, f] of [[2210, 2210, false], [2300, 2190, true], [2360, 2330, false], [2450, 2310, true], [2230, 2380, false], [2390, 2200, false], [2320, 2430, true]] as const) { player(ctx, u, v, { pose: 'gesture', expression: 'surprised', flip: f }); ctx.prop(depth(u, v) + 5, g => { const p = P(u, v); g.moveTo(p.x - 23, p.y + 4).quadraticCurveTo(p.x - 18, p.y - 24, p.x - 9, p.y - 19).quadraticCurveTo(p.x, p.y - 33, p.x + 9, p.y - 20).quadraticCurveTo(p.x + 20, p.y - 24, p.x + 24, p.y + 5).quadraticCurveTo(p.x, p.y + 13, p.x - 23, p.y + 4).fill(0x8f6846).stroke(fine); }); }
  signBoard(ctx, 2090, 2060, 150, 'MUD SPA: FREE', walnut, ivory); lineUp(ctx, [[1980, 2050], [1980, 2560]], 56);
  // Glamping with tub
  for (const [i, [u, v]] of [[2960, 1880], [3260, 1830], [2960, 2480]].entries()) ctx.fixture(ellipseFootprint(u, v, 76, 76), g => { const c = P(u, v), t = P(u, v, 190); for (let k = 0; k < 7; k++) { const a = -.5 + k * Math.PI / 6, b = a + Math.PI / 6; const p = { x: c.x + Math.cos(a) * 88, y: c.y + Math.sin(a) * 42 }, q = { x: c.x + Math.cos(b) * 88, y: c.y + Math.sin(b) * 42 }; g.poly([t.x, t.y, p.x, p.y, q.x, q.y]).fill(k % 2 ? ivory : [tomato, 0x35b8b0, plum][i]).stroke(fine); } for (const x of [-16, 0, 15]) line(g, { x: t.x, y: t.y + 5 }, { x: t.x + x, y: t.y - 24 }, walnut, 3.4); g.poly([c.x - 17, c.y + 40, c.x, c.y - 28, c.x + 19, c.y + 38]).fill(0x4b3a40).stroke(ink); });
  signBoard(ctx, 3080, 2010, 150, 'GLAMPING: £4K', gold, navy);
  for (const [u, v] of [[3080, 2180], [3210, 2180]]) { object(ctx, u, v, 70, 140, g => bath(g, u, v)); seatGuest(ctx, u + 34, v + 50, 36, 'right', depth(u + 70, v + 100)); }
  signBoard(ctx, 3310, 2200, 130, 'SHARED BATH: DAY 4', 0x35b8b0, ivory);
  // Yoga interrupted by a kebab
  { const g = ctx.ground.addChild(new Graphics()); for (let i = 0; i < 9; i++) isoFloor(g, 2310 + (i % 3) * 110, 1840 + Math.floor(i / 3) * 74, 88, 34, tents[i % 8]); }
  for (let i = 0; i < 9; i++) seatGuest(ctx, 2350 + (i % 3) * 110, 1860 + Math.floor(i / 3) * 74, 14, i % 2 ? 'left' : 'right', depth(2350 + (i % 3) * 110, 1860 + Math.floor(i / 3) * 74));
  signBoard(ctx, 2660, 1810, 130, 'HUNGOVER YOGA', mint, navy); player(ctx, 2300, 1810, { pose: 'gesture', expression: 'amused', flip: false });
  // Campfire circle
  for (const [cu, cv] of [[1840, 2300], [2550, 2900], [1870, 2880]]) {
    ctx.fixture(ellipseFootprint(cu, cv, 30, 30), g => { for (const a of [0, 1, 2]) line(g, P(cu + Math.cos(a * 2.1) * 27, cv + Math.sin(a * 2.1) * 27, 4), P(cu - Math.cos(a * 2.1) * 27, cv - Math.sin(a * 2.1) * 27, 4), walnut, 10); const p = P(cu, cv, 8); for (const [k, c] of [[1, tomato], [.7, gold], [.4, 0xfff0a8]] as const) g.moveTo(p.x - 21 * k, p.y).bezierCurveTo(p.x - 28 * k, p.y - 27 * k, p.x - 4 * k, p.y - 27 * k, p.x - 3 * k, p.y - 60 * k).bezierCurveTo(p.x + 18 * k, p.y - 41 * k, p.x + 27 * k, p.y - 15 * k, p.x + 18 * k, p.y).closePath().fill(c).stroke(fine); });
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .4, u = cu + Math.cos(a) * 104, v = cv + Math.sin(a) * 96; ctx.fixture(ellipseFootprint(u, v, 14, 14), g => drum(g, u, v, 16, 20, oak)); seatGuest(ctx, u, v, 30, u - v > cu - cv ? 'left' : 'right', depth(u, v) + 13); }
  }
  for (const [i, [u, v]] of [[2280, 2620], [2700, 2620], [2160, 1900], [3340, 2560]].entries()) picnic(ctx, u, v, tents[i * 2], i);
}

function edges(ctx: PaintCtx) {
  backlot(ctx, 'field', [pink, gold, 0x35b8b0, plum]);
  // Gate and confiscation table
  for (const v of [1540, 1770]) ctx.fixture({ u0: 3420, v0: v, u1: 3448, v1: v + 28 }, g => box(g, 3420, v, 28, 28, 200, plum));
  ctx.prop(depth(3450, 1800), g => box(g, 3416, 1530, 34, 276, 52, gold, 190)); plaque(ctx, 'SHITE FESTIVAL', 'B', 3451, 1540, 1796, 216, gold, plum, 38);
  serviceCounter(ctx, 3390, 1290, 210, 'v', slate, ivory, (g, u, v, z, i) => { for (let k = 0; k < 3; k++) drum(g, u - 14 + k * 14, v, 5, 22, [leaf, tomato, gold][(i + k) % 3], z); }); plaque(ctx, 'CONFISCATED (YUM)', 'B', 3459, 1300, 1490, 34, tomato, ivory, 24);
  player(ctx, 3350, 1330, { pose: 'carry', expression: 'amused', flip: false }); player(ctx, 3350, 1430, { pose: 'gesture', expression: 'amused', flip: false });
  lineUp(ctx, [[3500, 1600], [3860, 1600]], 52); lineUp(ctx, [[3860, 1690], [3490, 1690]], 52);
  parked(ctx, [[2420, 90, 'camper', 0x8cc3ae], [2700, 80, 'camper', tomato], [2990, 90, 'camper', gold], [500, 60, 'van', plum], [820, 50, 'bus', 0x35b8b0], [1260, 60, 'camper', pink], [1560, 60, 'van', 0x3e9be0]]);
  washingLine(ctx, [1780, 2060], [1780, 2220], 2, 118); washingLine(ctx, [2870, 2620], [3260, 2620], 4, 118); washingLine(ctx, [2360, 280], [2860, 280], 1, 118);
  for (const [u, v, s] of [[60, 420, 100], [60, 760, 92], [80, 1120, 104], [70, 1450, 90], [640, 260, 96], [1080, 240, 90], [1500, 230, 98], [1910, 220, 92], [3180, 360, 98], [3260, 640, 92], [3340, 930, 100], [3560, 1900, 94], [3500, 2260, 98], [3080, 2860, 96], [2900, 3080, 102], [1960, 3320, 96], [2300, 3260, 100]]) tree(ctx, u, v, s, [0x6d9f5b, 0x86b15e, 0x5e9468][Math.round(u / 10) % 3], v % 2);
  for (const [u, v, c] of [[1880, 1480, tomato], [2300, 1510, gold], [760, 1500, plum], [1790, 1800, 0x35b8b0], [2660, 1780, pink], [3000, 1000, 0x3e9be0], [2030, 460, gold], [2030, 860, tomato], [1500, 2500, mint]] as const) ctx.fixture(ellipseFootprint(u, v, 8, 8), g => pennant(g, u, v, 190, c));
  for (const [a, b] of [[[780, 1410], [1600, 1410]], [[2320, 1410], [3080, 1410]]] as const) { for (const [u, v] of [a, b]) object(ctx, u - 4, v - 4, 8, 8, g => box(g, u - 4, v - 4, 8, 8, 184, walnut)); bunting(ctx, P(a[0], a[1], 182), P(b[0], b[1], 182), [tomato, gold, 0x35b8b0, plum, pink], 50); }
  for (const [u, v] of [[720, 1790], [1770, 1390], [2280, 1240], [2820, 1520], [3270, 1540], [2060, 2620]]) object(ctx, u, v, 36, 41, g => refuseBin(g, u, v, 0x3f7a5a));
  for (const [u, v] of [[2000, 1500], [2560, 2060], [900, 1730], [3240, 2420]]) looseDog(ctx, u, v);
  // Inflatable lost at sea above the tents
  ctx.prop(5600, g => { for (const [x, y, c] of [[2760, 170, pink], [560, 1330, 0x3e9be0]] as const) { line(g, { x, y: y + 40 }, { x: x - 10, y: y + 140 }, undefined, 1.4); g.ellipse(x, y, 34, 42).fill(c).stroke(ink); line(g, { x: x - 14, y: y - 17 }, { x: x - 6, y: y - 27 }, ivory, 3.4); } });
  for (const [u, v] of [[930, 1690], [2470, 1690], [1650, 1500]]) roundTable(ctx, u, v, { laid: 'drinks', umbrella: tents[(u / 10 | 0) % 8] });
}

function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[1700, 1330, 3], [560, 1650, 4], [1420, 1700, 3], [2040, 1660, 3], [2560, 1670, 3], [3120, 1660, 4], [2160, 1100, 3], [2140, 500, 3], [2580, 1070, 3], [2860, 1120, 3], [3200, 820, 3], [1640, 1960, 3], [1640, 2320, 2], [1640, 2720, 3], [2070, 2760, 3], [2780, 2060, 3], [2780, 2400, 3], [3160, 2400, 3], [3440, 2020, 3], [240, 1700, 3], [200, 620, 3], [210, 1060, 3], [700, 520, 2], [2620, 2740, 3], [1920, 720, 3]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [
    [-100, 1560, 3400, 1750, 32, 2, 0, ['walk', 'carry', 'phone', 'gesture']], [2070, 200, 2260, 1540, 3, 12, 0, ['walk', 'carry', 'phone']], [1550, 1790, 1740, 3050, 3, 11, 0, ['walk', 'carry', 'gesture']], [2700, 1790, 2860, 2850, 2, 9, 0, ['walk', 'carry']],
    [100, 1880, 1480, 3000, 14, 9, 0, ['stand', 'carry', 'phone', 'gesture']], [1780, 1800, 2660, 3000, 11, 13, 0, ['walk', 'gesture', 'phone']], [2880, 1800, 3600, 2700, 8, 9, 0, ['walk', 'phone', 'gesture']],
    [2320, 1000, 3360, 1400, 11, 4, 0, ['walk', 'gesture', 'carry']], [3040, 300, 3400, 1000, 4, 7, 0, ['walk', 'phone']], [450, 230, 2000, 400, 14, 2, 0, ['walk', 'carry']], [90, 400, 310, 1540, 2, 11, 0, ['walk', 'phone']], [700, 860, 800, 1390, 1, 7, 0, ['walk', 'gesture']],
  ]);
}

export function festivalBlueprint(): SceneBlueprint {
  return {
    id: 'festival', biome: 'festival', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [mainStage, loos, arena, campsite, wellness, edges, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return (v > 1560 && v < 1760) || (u > 2060 && u < 2270 && v < 1560) ? track : grass; },
    targetTint: 0xfbfff0, camouflageCount: 40, crowdIntensity: 0, pigeonWidth: 65,
    crowdConfig: { minPerSector: 0, maxCharacters: 760, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 2, elderly: 1 }, heldProps: ['pint', 'phone', 'campChair'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...namedHunt(['bird-wing-wave', 'bird-parakeet', 'bird-showoff'], { u: 1960, v: 1830, z: 31 }, [{ u: 366, v: 890, z: 154 }, { u: 2620, v: 512, z: 82 }, { u: 3115, v: 2300, z: 60 }], [{ u: 1210, v: 1476, z: 78 }, { u: 1884, v: 1190, z: 92 }, { u: 2240, v: 1905, z: 24 }], tomato),
  };
}
