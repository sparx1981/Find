import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, shade, unproject, wallQuad } from '../engine/iso';
import { ellipseFootprint, floorBoundary } from '../engine/spatial';
import { queueRails, television } from './black-friday-props';
import { box, drum, fine, gold, ink, ivory, lamp, line, navy, plane } from './iso-fittings';
import { object, refuseBin, signBoard } from './moving-props';
import { distributeCast, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import type { PaintCtx, SceneBlueprint } from './schema';
import { butter, chat, floorLitter, hang, leaf, lineUp, longTable, lowWall, mint, namedHunt, oak, pink, plaque, player, pottedPlant, roundTable, serviceCounter, sky, slate, steel, tillPoint, tomato, venueWall, walnut } from './venue-kit';
import { airliner, carpet, checker, conveyor, crossing, parked, roadway, seatRow, suitcase } from './venue-props';

const world = { width: 4096, height: 2732 };
const teal = 0x3a8f9c, sun = 0xf1b944, apron = 0xaab4b7, bags = [tomato, teal, sun, 0x7d6fb0, pink, 0x5f8f5d];

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  tiledDeck(g, { u0: -1300, v0: -1300, u1: 4600, v1: 4600 }, -4, apron, 180);
  // Taxiways
  for (const [u, v, w, d] of [[-900, 520, 4300, 8], [-900, 80, 4300, 8], [330, -800, 8, 3200]]) isoFloor(g, u, v, w, d, sun, 1, false);
  for (const u of [620, 1330, 2040]) { isoFloor(g, u, -300, 8, 860, sun, 1, false); isoFloor(g, u - 40, 540, 88, 8, sun, 1, false); }
  tiledDeck(g, { u0: 400, v0: 640, u1: 2820, v1: 2340 }, .4, 0xe4e8e2, 72);
  tiledDeck(g, { u0: -500, v0: 2340, u1: 4300, v1: 2700 }, -1, 0xd4d0c4, 80);
  tiledDeck(g, { u0: 2820, v0: 500, u1: 4300, v1: 2700 }, -1, 0xd4d0c4, 80);
  roadway(g, { u0: -1300, v0: 2700, u1: 4600, v1: 3060 }, 0x868e95); crossing(g, 1340, 2710, 290, 340, 'u');
  tiledDeck(g, { u0: -1300, v0: 3076, u1: 4600, v1: 4400 }, -1, 0xd4d0c4, 80);
  carpet(g, { u0: 400, v0: 640, u1: 2820, v1: 1060 }, 0x6b8fb8, 62);
  checker(g, { u0: 400, v0: 1080, u1: 1180, v1: 1560 }, 0xf3eddc, 0xf3cf77, 60);
  checker(g, { u0: 1200, v0: 1080, u1: 1980, v1: 1560 }, 0xf3e3dd, 0xe39a86, 60);
  carpet(g, { u0: 2000, v0: 1080, u1: 2820, v1: 1560 }, 0x7d6fb0, 58);
  tiledDeck(g, { u0: 400, v0: 1580, u1: 1980, v1: 1880 }, .8, 0xc2d5d8, 60);
  tiledDeck(g, { u0: 2000, v0: 1580, u1: 2820, v1: 2340 }, .8, 0xd6d4e2, 62);
  floorLitter(g, { u0: 420, v0: 660, u1: 2800, v1: 2320 }, 150, [ivory, sky, tomato, butter, mint], 3);
  floorLitter(g, { u0: 0, v0: 2370, u1: 2900, v1: 2680 }, 60, [ivory, walnut, butter], 9);
}

function shell(ctx: PaintCtx) {
  venueWall(ctx, 'A', 640, 400, 2820, 206, 0xc9dde2, teal, 'panel');
  venueWall(ctx, 'B', 400, 640, 1070, 206, 0xc9dde2, teal, 'panel'); venueWall(ctx, 'B', 400, 1070, 1570, 206, 0xf6dd98, sun, 'stripe'); venueWall(ctx, 'B', 400, 1570, 2340, 206, 0xd9e2dd, slate, 'tile');
  for (let u = 420; u < 2760; u += 200) if (u !== 1220 && u !== 1820 && u !== 620) hang(ctx, 'A', 640, u, 178, 58, 122, 'window', sky, ivory);
  for (const [a, b] of [[400, 700], [880, 1360], [1560, 2220], [2420, 2820]] as const) lowWall(ctx, 'u', 1066, a, b, 58, teal);
  for (const [a, b] of [[400, 560], [1000, 1180], [1200, 1420], [1820, 2230], [2500, 2820]] as const) lowWall(ctx, 'u', 1566, a, b, 58, teal);
  for (const [at, a, b] of [[1186, 1080, 1300], [1186, 1460, 1566], [1984, 1080, 1250], [1984, 1410, 1960], [1984, 2140, 2340]] as const) lowWall(ctx, 'v', at, a, b, 58, teal);
  for (const [a, b] of [[400, 1300], [1640, 2836]] as const) lowWall(ctx, 'u', 2340, a, b, 38, teal, true);
  lowWall(ctx, 'v', 2820, 640, 2340, 38, teal, true);
  for (const u of [1288, 1640]) ctx.fixture({ u0: u, v0: 2338, u1: u + 18, v1: 2356 }, g => box(g, u, 2338, 18, 18, 150, steel));
  ctx.prop(depth(1660, 2370), g => box(g, 1268, 2324, 410, 54, 44, navy, 150));
  plaque(ctx, 'DEPARTURES (EVENTUALLY)', 'A', 2378, 1284, 1664, 172, navy, sun, 32);
}

function airside(ctx: PaintCtx) {
  airliner(ctx, 330, 270, 640, tomato, 'BUDGIE AIR'); airliner(ctx, 1080, 230, 680, teal, 'FLY-ISH'); airliner(ctx, 1860, 260, 660, 0x7d6fb0, 'WING IT');
  airliner(ctx, 2660, 200, 620, sun, 'NO-FRILLS');
  // Baggage trains, one bag at a time
  for (const [k, [u, v]] of [[420, 480], [1160, 490], [1900, 500], [200, 800], [160, 1500]].entries()) {
    const n = k < 3 ? 4 : 1; for (let i = 0; i < n; i++) object(ctx, u + i * 86, v, 70, 52, g => { const a = u + i * 86; for (const [x, y] of [[10, 50], [58, 50]]) { const w = P(a + x, v + y, 8); g.circle(w.x, w.y, 7).fill(slate).stroke(fine); } if (i === n - 1) { box(g, a, v, 60, 46, 26, sun, 10); box(g, a + 4, v + 6, 26, 34, 28, navy, 36); } else { box(g, a, v, 70, 48, 8, steel, 12); suitcase(g, a + 22, v + 18, 20, bags[(i + k) % 6]); suitcase(g, a + 44, v + 30, 20, bags[(i + k + 2) % 6]); suitcase(g, a + 34, v + 22, 38, bags[(i + k + 4) % 6]); } });
  }
  for (const [u, v, p, f] of [[960, 480, 'gesture', false], [820, 500, 'walk', false], [1560, 480, 'gesture', true], [1700, 520, 'carry', false], [2320, 490, 'gesture', false], [2480, 520, 'phone', true], [260, 640, 'gesture', false], [250, 1100, 'carry', false], [230, 1340, 'phone', true], [250, 1800, 'gesture', false], [260, 2100, 'walk', false]] as const) player(ctx, u, v, { pose: p, flip: f });
  // Suitcase that burst on the tarmac: one long trail of pants
  ctx.prop(depth(1580, 560), g => { for (let i = 0; i < 9; i++) { const p = P(1500 + i * 34, 555 + (i % 3) * 16, 2); g.poly([p.x - 12, p.y - 5, p.x + 12, p.y + 2, p.x + 5, p.y + 9, p.x, p.y + 4, p.x - 8, p.y + 6]).fill([pink, tomato, butter, sky][i % 4]).stroke(fine); } });
}

function gates(ctx: PaintCtx) {
  for (const [i, u] of [630, 1230, 1830].entries()) {
    hang(ctx, 'A', 640, u + 20, 118, 0, 156, 'door', [tomato, teal, 0x7d6fb0][i]);
    plaque(ctx, ['GATE 1: SOON', 'GATE 2: LOL', 'GATE 69: NICE'][i], 'A', 640, u, u + 170, 186, navy, sun, 28);
    serviceCounter(ctx, u + 170, 720, 130, 'u', [tomato, teal, 0x7d6fb0][i], ivory, (g, a, v, z, k) => k ? tillPoint(g, a, v, z) : box(g, a - 12, v - 10, 24, 18, 6, butter, z), 58, 48);
    player(ctx, u + 230, 690, { pose: 'phone', expression: 'detached', flip: i % 2 > 0 }); lineUp(ctx, [[u + 80, 720], [u + 80, 840], [u + 430, 830]], 52);
  }
  for (const [i, u] of [430, 900, 1460, 2060, 2480].entries()) for (const [k, v] of [890, 980].entries()) seatRow(ctx, u, v, i === 4 ? 5 : 6, 'u', bags[(i + k) % 6], { near: k > 0, back: k ? 22 : 34, fill: .85 });
  // Asleep across four seats, with a sign
  signBoard(ctx, 2660, 740, 140, 'LIVES HERE NOW', sun, navy);
  object(ctx, 2480, 760, 160, 74, g => { box(g, 2480, 760, 160, 74, 30, 0x7d6fb0); const p = P(2500, 796, 42), q = P(2620, 796, 42); g.moveTo(p.x, p.y).lineTo(q.x, q.y).stroke({ color: 0x26201e, width: 36, cap: 'round' }); g.moveTo(p.x, p.y).lineTo(q.x, q.y).stroke({ color: 0x5f8f5d, width: 31, cap: 'round' }); g.circle(p.x - 12, p.y - 12, 14).fill(0xe0ab84).stroke(ink); g.ellipse(p.x - 15, p.y - 21, 15, 8).fill(walnut).stroke(fine); line(g, { x: p.x - 18, y: p.y - 11 }, { x: p.x - 12, y: p.y - 10 }); for (let i = 0; i < 3; i++) { const x = p.x + 6 + i * 16, y = p.y - 34 - i * 17, s = 6 + i * 3; g.moveTo(x, y).lineTo(x + s, y).lineTo(x, y + s).lineTo(x + s, y + s).stroke(ink); } });
}

function shops(ctx: PaintCtx) {
  plaque(ctx, 'DUTY FREE-ISH', 'B', 400, 1130, 1500, 184, tomato, ivory, 32);
  for (const [i, v] of [1090, 1210, 1330, 1450].entries()) hang(ctx, 'B', 400, v, 108, 62, 104, 'shelf', bags[i], butter);
  for (const [i, [u, v]] of [[520, 1130], [520, 1260], [520, 1400], [800, 1130], [800, 1270], [800, 1410]].entries()) ctx.structure({ u0: u, v0: v, u1: u + 220, v1: v + 50 }, 'u', (g, { from, to, index }) => { box(g, from, v, to - from, 50, 42, i % 2 ? sun : ivory); for (let k = 0; k < 3; k++) { const a = from + (k + .5) * (to - from) / 3; box(g, a - 13, v + 4 + (k % 2) * 6, 24, 22, 20 + (k + index) % 3 * 7, bags[(i + k + index) % 6], 42); drum(g, a, v + 40, 5, 17, [leaf, tomato, sky][(k + i) % 3], 42); } });
  serviceCounter(ctx, 1060, 1120, 260, 'v', tomato, ivory, (g, u, v, z, i) => i % 2 ? tillPoint(g, u, v, z) : drum(g, u, v, 8, 24, gold, z));
  // Giant Toblerone, naturally
  object(ctx, 660, 1210, 210, 40, g => { for (let i = 0; i < 6; i++) { const a = 660 + i * 34; plane(g, [{ u: a, v: 1250, z: 0 }, { u: a + 32, v: 1250, z: 0 }, { u: a + 16, v: 1230, z: 58 }], i % 2 ? sun : 0xe6a72f); plane(g, [{ u: a + 32, v: 1250, z: 0 }, { u: a + 32, v: 1212, z: 0 }, { u: a + 16, v: 1230, z: 58 }], 0xb97f25); } });
  signBoard(ctx, 900, 1210, 120, 'HAND LUGGAGE', tomato, ivory);
  // Food court
  serviceCounter(ctx, 1240, 1120, 420, 'u', tomato, ivory, (g, u, v, z, i) => i % 3 === 1 ? tillPoint(g, u, v, z) : [-11, 3, 16].forEach((a, k) => { drum(g, u + a, v + a / 2, 6.5, 26, [gold, 0xd99a3a, butter][k], z); drum(g, u + a, v + a / 2, 6.8, 5, ivory, z + 24); }));
  plaque(ctx, '6AM PINTS: £14', 'A', 1189, 1270, 1610, 34, ivory, tomato, 28);
  for (const u of [1290, 1430, 1580]) player(ctx, u, 1090, { pose: 'carry', flip: u % 4 > 1 }); lineUp(ctx, [[1250, 1240], [1660, 1250]], 50);
  for (const [i, [u, v]] of [[1300, 1370], [1480, 1360], [1660, 1380], [1840, 1370], [1280, 1500], [1470, 1500], [1660, 1510], [1860, 1500], [1840, 1190]].entries()) roundTable(ctx, u, v, { laid: i % 3 ? 'drinks' : 'brunch', seat: bags[i % 6], top: ivory });
  // Joke: stag party with an inflatable plus-one
  ctx.fixture(ellipseFootprint(1740, 1240, 30, 30), g => { const p = P(1740, 1240); g.ellipse(p.x, p.y - 22, 48, 27).fill(0xf27ea8).stroke(ink).ellipse(p.x, p.y - 28, 27, 11).fill(0xc9517c).stroke(fine); g.moveTo(p.x + 30, p.y - 30).bezierCurveTo(p.x + 62, p.y - 62, p.x + 12, p.y - 90, p.x + 39, p.y - 116).stroke({ color: 0x26201e, width: 21, cap: 'round' }); g.moveTo(p.x + 30, p.y - 30).bezierCurveTo(p.x + 62, p.y - 62, p.x + 12, p.y - 90, p.x + 39, p.y - 116).stroke({ color: 0xf27ea8, width: 16, cap: 'round' }); g.poly([p.x + 45, p.y - 122, p.x + 68, p.y - 108, p.x + 47, p.y - 107]).fill(navy).stroke(fine); g.circle(p.x + 39, p.y - 119, 3).fill(navy); });
  for (const [u, v, f] of [[1700, 1300, false], [1790, 1290, true], [1680, 1190, false]] as const) player(ctx, u, v, { pose: 'gesture', expression: 'amused', flip: f }); signBoard(ctx, 1900, 1240, 130, 'STAG: 1 SEAT FOR SHARON', pink, navy);
  // Executive lounge
  plaque(ctx, 'LOUNGE: NOT YOU', 'A', 1082, 2440, 2790, 32, navy, sun, 28);
  for (const [i, [u, v]] of [[2060, 1200], [2060, 1380], [2440, 1180], [2620, 1360]].entries()) seatRow(ctx, u, v, i > 2 ? 3 : 4, 'u', [0x5a4d86, sun][i % 2], { fill: .75 });
  roundTable(ctx, 2360, 1300, { laid: 'drinks', seat: sun }); roundTable(ctx, 2500, 1470, { laid: 'laptops', seat: sun }); roundTable(ctx, 2180, 1500, { laid: 'drinks', seat: sun }); roundTable(ctx, 2740, 1240, { laid: 'laptops', seat: sun });
  for (const [u, v] of [[2030, 1110], [2780, 1110], [2780, 1520], [430, 1540], [1950, 1540], [430, 700], [2780, 680]]) pottedPlant(ctx, u, v, 1.05, teal);
}

function security(ctx: PaintCtx) {
  for (const [i, u] of [470, 860, 1250, 1600].entries()) {
    conveyor(ctx, u, 1700, 300, 'u', (g, a, v, z, k) => { box(g, a - 22, v - 18, 44, 34, 6, 0x5d6d86, z); if ((k + i) % 3 === 0) suitcase(g, a, v, z + 6, bags[(k + i) % 6]); else if ((k + i) % 3 === 1) { for (const x of [-9, 7]) box(g, a + x - 5, v - 9, 9, 20, 7, [walnut, tomato][i % 2], z + 6); } else drum(g, a, v, 6, 17, sky, z + 6); });
    ctx.prop(depth(u + 180, 1762) + 12, g => { box(g, u + 104, 1690, 92, 82, 62, [teal, 0x5d6d86][i % 2], 35); wallQuad(g, 'A', 1772.6, u + 112, u + 188, 60, 88, navy); });
    // Archway detector
    ctx.fixture({ u0: u + 120, v0: 1796, u1: u + 200, v1: 1814 }, g => { box(g, u + 120, 1796, 13, 18, 118, ivory); box(g, u + 187, 1796, 13, 18, 118, ivory); box(g, u + 116, 1794, 88, 22, 17, i === 1 ? tomato : steel, 118); });
    player(ctx, u + 60, 1665, { pose: 'phone', expression: 'detached', flip: i % 2 > 0 }); player(ctx, u + 250, 1660, { pose: 'gesture', expression: 'annoyed', flip: true }); player(ctx, u + 160, 1850, { pose: 'gesture', expression: 'stressed', flip: i % 2 > 0 });
  }
  hang(ctx, 'B', 400, 1610, 150, 60, 110, 'board', steel); hang(ctx, 'B', 400, 1800, 90, 70, 96, 'poster', tomato); hang(ctx, 'B', 400, 1940, 130, 70, 96, 'window', sky); hang(ctx, 'B', 400, 2110, 90, 70, 96, 'poster', sun); hang(ctx, 'B', 400, 2230, 90, 0, 152, 'door', teal);
  // Joke: something in the case is humming
  ctx.fixture({ u0: 1770, v0: 1600, u1: 1950, v1: 1622 }, g => { box(g, 1774, 1604, 8, 8, 160, slate); box(g, 1938, 1604, 8, 8, 160, slate); television(g, 1766, 1600, 188, 100, 72, 0x173b44); const p = P(1860, 1624, 118); g.roundRect(p.x - 46, p.y - 22, 88, 48, 8).stroke({ color: 0x7fd2c3, width: 3 }); g.roundRect(p.x - 32, p.y - 7, 56, 14, 7).fill(0xf08fc0); g.circle(p.x + 29, p.y, 6).fill(0xf08fc0); for (const s of [-1, 1]) for (const k of [0, 1]) g.moveTo(p.x - 14 + k * 20, p.y + s * 13).quadraticCurveTo(p.x - 6 + k * 20, p.y + s * 20, p.x + k * 20, p.y + s * 13).stroke({ color: 0xf6e48b, width: 2.4 }); });
  plaque(ctx, 'IT’S AN ELECTRIC TOOTHBRUSH', 'A', 1623, 1772, 1948, 196, tomato, ivory, 26);
  for (const [u, v, f] of [[1800, 1680, false], [1930, 1670, true], [1930, 1770, true]] as const) player(ctx, u, v, { pose: 'gesture', expression: u < 1900 ? 'stressed' : 'amused', flip: f });
}

function checkin(ctx: PaintCtx) {
  serviceCounter(ctx, 480, 1960, 1300, 'u', teal, ivory, (g, u, v, z, i) => i % 2 ? tillPoint(g, u, v, z) : suitcase(g, u, v, z, bags[i % 6]));
  for (let i = 0; i < 9; i++) player(ctx, 540 + i * 146, 1925, { pose: i % 3 ? 'phone' : 'gesture', expression: 'detached', flip: i % 2 > 0 });
  for (const [i, t] of ['BAG DROP £80', 'BAG LIFT £90', 'BREATHING £12', 'SORRY: CLOSED'].entries()) plaque(ctx, t, 'A', 2029, 500 + i * 330, 760 + i * 330, 34, [tomato, sun, 0x7d6fb0, navy][i], i === 1 ? navy : ivory, 26);
  for (const u of [520, 960, 1400]) { queueRails(ctx, [[u, 2110], [u + 330, 2110]]); queueRails(ctx, [[u + 40, 2220], [u + 370, 2220]]); lineUp(ctx, [[u, 2075], [u + 380, 2075], [u + 380, 2165], [u, 2165], [u, 2280], [u + 380, 2280]], 50); }
  for (let i = 0; i < 26; i++) { const u = 470 + (i * 157) % 1400, v = [2095, 2185, 2300][i % 3]; if (ctx.isWalkable(u, v)) object(ctx, u - 14, v - 10, 28, 20, g => suitcase(g, u, v, 0, bags[i % 6], true)); }
  // Joke: wearing the whole suitcase
  for (const [u, v] of [[900, 2300], [1360, 2090]]) ctx.prop(depth(u, v) + 6, g => { const p = P(u, v); for (const x of [-9, 9]) g.roundRect(p.x + x - 6, p.y - 30, 12, 31, 4).fill(navy).stroke(fine); for (const [y, r, c] of [[-36, 33, tomato], [-48, 34, sun], [-60, 32, teal], [-71, 28, pink]] as const) g.ellipse(p.x, p.y + y, r, 15).fill(c).stroke(fine); g.circle(p.x, p.y - 92, 14).fill(0xd99a72).stroke(ink); for (const [y, c] of [[-104, leaf], [-112, tomato], [-119, sky]] as const) g.ellipse(p.x, p.y + y, 18, 6).fill(c).stroke(fine); for (const x of [-5, 5]) g.circle(p.x + x, p.y - 92, 2).fill(navy); g.ellipse(p.x, p.y - 85, 4, 2).fill(0x7a3d35); });
  signBoard(ctx, 1820, 2050, 140, 'NO EXCESS BAGGAGE!', sun, navy);
}

function reclaim(ctx: PaintCtx) {
  // Rectangular carousel
  const load = (off: number) => (g: Graphics, u: number, v: number, z: number, i: number) => { if ((i + off) % 4 === 3) return; suitcase(g, u, v, z, bags[(i * 2 + off) % 6], (i + off) % 3 === 1); };
  conveyor(ctx, 2120, 1720, 540, 'u', load(0)); conveyor(ctx, 2120, 1782, 260, 'v', load(1)); conveyor(ctx, 2598, 1782, 260, 'v', load(2)); conveyor(ctx, 2120, 2042, 540, 'u', load(3));
  seatGuest(ctx, 2310, 2072, 42, 'right', depth(2310, 2072) + 60); // riding round again
  object(ctx, 2290, 1850, 220, 90, g => { box(g, 2290, 1850, 220, 90, 74, 0x5d6d86); wallQuad(g, 'A', 1940.6, 2302, 2498, 14, 60, ivory); wallQuad(g, 'B', 2510.6, 1862, 1928, 14, 60, sun); });
  plaque(ctx, 'YOURS IS IN OSLO', 'A', 1941, 2306, 2494, 37, tomato, ivory, 28);
  for (const [u, v, p, f] of [[2080, 1690, 'phone', false], [2200, 1660, 'lean', false], [2350, 1660, 'gesture', false], [2520, 1650, 'phone', true], [2700, 1700, 'stand', true], [2720, 1830, 'lean', true], [2720, 1960, 'gesture', true], [2060, 1850, 'phone', false], [2070, 1990, 'gesture', false], [2200, 2150, 'phone', false], [2340, 2160, 'gesture', true], [2480, 2150, 'lean', false], [2620, 2160, 'phone', true]] as const) player(ctx, u, v, { pose: p, flip: f, expression: 'annoyed' });
  signBoard(ctx, 2560, 2230, 140, 'LOST: WILL TO LIVE', 0x7d6fb0, ivory);
  for (const [u, v] of [[2080, 2280], [2780, 2290], [2030, 1610]]) pottedPlant(ctx, u, v, 1, teal);
}

function kerb(ctx: PaintCtx) {
  for (const [i, u] of [120, 360, 600, 840, 1080, 1760, 2020, 2280, 2540, 2780].entries()) { if (i % 3 === 0) seatRow(ctx, u, 2430, 3, 'u', bags[i % 6], { fill: .9 }); else for (let k = 0; k < 4; k++) object(ctx, u + k * 34, 2440 + (k % 2) * 26, 28, 20, g => suitcase(g, u + 14 + k * 34, 2450 + (k % 2) * 26, 0, bags[(i + k) % 6], k % 2 > 0)); }
  signBoard(ctx, 1120, 2540, 150, 'KISS & DRIVE: 4 SEC', tomato, ivory); signBoard(ctx, 1900, 2540, 150, 'TAXI: £90 TO HERE', sun, navy);
  lineUp(ctx, [[1960, 2600], [2760, 2600]], 48); queueRails(ctx, [[1950, 2570], [2780, 2570]]);
  parked(ctx, [[-240, 2730, 'hatch', navy], [60, 2730, 'hatch', navy], [360, 2730, 'van', tomato], [720, 2730, 'hatch', sun], [1020, 2740, 'estate', teal], [1760, 2730, 'hatch', navy], [2030, 2730, 'hatch', navy], [2300, 2730, 'hatch', navy], [2580, 2730, 'hatch', navy], [100, 2910, 'bus', teal], [780, 2920, 'camper', pink], [1900, 2910, 'bus', tomato], [2440, 2920, 'van', 0x7d6fb0]]);
  for (const [i, v] of [700, 960, 1220, 1480, 1740, 2000, 2260].entries()) { object(ctx, 2960, v, 110, 90, g => { box(g, 2960, v, 110, 90, 30, 0xb7ad9a); for (let k = 0; k < 5; k++) { const p = P(2978 + k * 19, v + 45 + (k % 2) * 16, 32); g.ellipse(p.x, p.y - 8, 17, 15).fill([leaf, 0x7bb06f, 0x4f8757][(k + i) % 3]).stroke(fine); if (k % 2) g.circle(p.x, p.y - 17, 4).fill([pink, butter][i % 2]).stroke(fine); } }); }
  for (const [u, v] of [[500, 2650], [1250, 2650], [1700, 2650], [2860, 2650], [2900, 900], [2900, 1650]]) ctx.fixture(ellipseFootprint(u, v, 14, 14), g => lamp(g, u, v, 158));
  for (const [u, v] of [[980, 2580], [1680, 2420], [2870, 1200]]) object(ctx, u, v, 36, 41, g => refuseBin(g, u, v, slate));
  longTable(ctx, 3200, 900, 420, 'v', { laid: 'brunch', bench: teal }); longTable(ctx, 3200, 1500, 420, 'v', { laid: 'drinks', bench: tomato });
  for (const [u, v] of [[500, 3200], [900, 3180], [1300, 3210], [2060, 3190], [2440, 3180]]) seatRow(ctx, u, v, 3, 'u', bags[(u / 10 | 0) % 6], { fill: .8 });
  void oak; void mint; void shade;
}

function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[720, 1000, 2], [1310, 960, 3], [1900, 1010, 2], [2440, 700, 2], [680, 1500, 3], [980, 1500, 2], [1100, 1460, 2], [2300, 1130, 2], [2320, 1430, 2], [2700, 1500, 2], [620, 1620, 2], [1130, 1610, 2], [440, 1900, 2], [1460, 2420, 4], [1480, 2560, 3], [300, 2580, 3], [760, 2580, 3], [2500, 2450, 3], [2880, 1420, 3], [2890, 2160, 3], [3120, 1360, 3], [3130, 2050, 3], [1060, 3250, 3], [1750, 3260, 3]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [
    [420, 840, 2800, 1050, 20, 2, 0, ['walk', 'carry', 'phone']], [420, 1090, 1170, 1550, 6, 4, 0, ['walk', 'carry']], [1210, 1270, 1970, 1550, 6, 2, 0, ['walk', 'carry']], [2010, 1100, 2800, 1550, 6, 4, 0, ['walk', 'phone']],
    [420, 1600, 1960, 1680, 12, 1, 0, ['carry', 'walk']], [420, 1790, 1960, 1890, 13, 1, 0, ['walk', 'phone', 'carry']], [420, 2050, 1960, 2330, 13, 3, 0, ['walk', 'carry', 'phone']], [2010, 1600, 2800, 2320, 7, 7, 0, ['walk', 'carry', 'phone']],
    [40, 2370, 2940, 2680, 21, 4, 0, ['walk', 'carry', 'phone', 'gesture']], [2850, 620, 3180, 2340, 3, 14, 0, ['walk', 'carry', 'phone']], [3320, 700, 3560, 2100, 2, 10, 0, ['walk', 'carry']], [180, 3090, 2640, 3420, 18, 3, 0, ['walk', 'carry', 'walkAway']], [200, 660, 380, 2300, 2, 10, 0, ['walk', 'carry']], [1360, 2730, 1610, 3040, 3, 4, 0, ['walk', 'carry']],
  ]);
}

export function airportBlueprint(): SceneBlueprint {
  return {
    id: 'airport', biome: 'airport', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [shell, airside, gates, shops, security, checkin, reclaim, kerb, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return u > 400 && u < 2820 && v > 640 && v < 2340 ? (v < 1060 ? 0x6b8fb8 : 0xd8dcd6) : v > 2700 && v < 3060 ? 0x868e95 : v < 640 || u < 400 ? apron : 0xd4d0c4; },
    targetTint: 0xf6fafa, camouflageCount: 38, crowdIntensity: 0,
    crowdConfig: { minPerSector: 0, maxCharacters: 680, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['phone', 'coffee', 'backpack'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...namedHunt(['bird-gull', 'bird-magpie', 'bird-eye-roller'], { u: 1160, v: 1010, z: 31 }, [{ u: 940, v: 1290, z: 94 }, { u: 2400, v: 1890, z: 104 }, { u: 3015, v: 1530, z: 74 }], [{ u: 760, v: 1994, z: 92 }, { u: 1440, v: 1150, z: 100 }, { u: 3015, v: 1010, z: 74 }], 0xc77450),
  };
}
