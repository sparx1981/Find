import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, shade, unproject, wallQuad } from '../engine/iso';
import { ellipseFootprint, floorBoundary } from '../engine/spatial';
import { television } from './black-friday-props';
import { cords, spill } from './conference-exhibits';
import { box, drum, fine, gold, ink, ivory, lamp, line, navy, plane } from './iso-fittings';
import { carton, object, refuseBin, signBoard, sofa, sofaSize } from './moving-props';
import { tree } from './outdoor-details';
import { distributeCast, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import type { PaintCtx, SceneBlueprint } from './schema';
import { bicycle, bunting, butter, cakeStand, chat, espressoMachine, floorLitter, hang, leaf, lineUp, longTable, lowWall, mint, namedHunt, oak, pink, plaque, player, pottedPlant, roundTable, serviceCounter, setting, sky, slate, stall, steel, tillPoint, tomato, venueWall, walnut } from './venue-kit';
import { deskBank, officeCopier, toiletPan } from './venue-landmarks';
import { backlot, carpet, checker, crossing, parked, roadway, seatRow } from './venue-props';

const world = { width: 4096, height: 2732 };
const corporate = 0x3d6fb0, lime = 0xa9c95a, plum = 0x7d66a8, paving = 0xd6d2c6;

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  tiledDeck(g, { u0: -1300, v0: -1300, u1: 4600, v1: 4600 }, -4, paving, 88);
  roadway(g, { u0: -1300, v0: 2820, u1: 4600, v1: 3140 }, 0x8c959c); crossing(g, 1330, 2830, 260, 300, 'u');
  tiledDeck(g, { u0: 260, v0: 260, u1: 2820, v1: 2360 }, .4, 0xe9d3a4, 70);
  carpet(g, { u0: 260, v0: 260, u1: 900, v1: 860 }, 0x5d8fc0); checker(g, { u0: 920, v0: 260, u1: 1520, v1: 860 }, 0xf0efe4, 0x9ccbbd, 60);
  carpet(g, { u0: 1540, v0: 260, u1: 2140, v1: 860 }, 0x9a4f5c, 60); checker(g, { u0: 2160, v0: 260, u1: 2820, v1: 860 }, 0xdfe9ee, 0xbcd0db, 52);
  carpet(g, { u0: 820, v0: 1080, u1: 2060, v1: 1960 }, 0x9fb3c4, 66); carpet(g, { u0: 260, v0: 1080, u1: 720, v1: 1660 }, plum); carpet(g, { u0: 2160, v0: 1080, u1: 2820, v1: 1720 }, 0xd98b52);
  checker(g, { u0: 260, v0: 1740, u1: 720, v1: 2360 }, 0xe9efd2, lime, 58); tiledDeck(g, { u0: 2160, v0: 1740, u1: 2820, v1: 2360 }, .7, 0xcfd4d4, 58);
  isoFloor(g, 1280, 2020, 340, 330, 0x5e6f7c); isoFloor(g, 1294, 2034, 312, 302, 0x74879a, 1, false);
  for (const [u, v, w, h] of [[1180, 720, 110, 46], [1960, 1010, 90, 38], [640, 2190, 80, 34]] as const) spill(g, u, v, 1, w, h, true);
  floorLitter(g, { u0: 280, v0: 880, u1: 2800, v1: 2340 }, 210, [ivory, butter, sky, pink, ivory], 3); floorLitter(g, { u0: 0, v0: 2400, u1: 3000, v1: 2790 }, 70, [ivory, walnut, gold], 9);
}

function shell(ctx: PaintCtx) {
  for (const [a, b, c, t, k] of [[260, 910, 0xc9dcea, corporate, 'panel'], [910, 1530, 0xcfe5d8, 0x4f9a83, 'tile'], [1530, 2150, 0xd9a49b, 0x7c3f4c, 'panel'], [2150, 2820, 0xdfe6ea, slate, 'tile']] as const) venueWall(ctx, 'A', 260, a, b, 212, c, t, k);
  for (const [a, b, c, t, k] of [[260, 870, 0xc9dcea, corporate, 'panel'], [870, 1700, 0xd8cce8, plum, 'stripe'], [1700, 2360, 0xe6edcf, 0x7d9c3f, 'panel']] as const) venueWall(ctx, 'B', 260, a, b, 212, c, t, k);
  for (const u of [904, 1524, 2144]) lowWall(ctx, 'v', u, 260, 700, 70, 0x9ccad6);
  for (const [a, b] of [[260, 560], [740, 1160], [1340, 1760], [1940, 2420], [2600, 2820]] as const) lowWall(ctx, 'u', 860, a, b, 62, 0x9ccad6);
  for (const [a, b] of [[1080, 1280], [1450, 1660], [1740, 1960], [2130, 2360]] as const) lowWall(ctx, 'v', 726, a, b, 62, a < 1700 ? plum : lime);
  for (const [a, b] of [[1080, 1300], [1470, 1740], [1900, 2100], [2260, 2360]] as const) lowWall(ctx, 'v', 2136, a, b, 62, 0xd98b52);
  lowWall(ctx, 'u', 1712, 260, 600, 62, lime); lowWall(ctx, 'u', 1724, 2300, 2820, 62, slate);
  for (const [a, b] of [[260, 1290], [1610, 2836]] as const) lowWall(ctx, 'u', 2360, a, b, 40, corporate, true); lowWall(ctx, 'v', 2820, 260, 2360, 40, corporate, true);
  for (const u of [1278, 1610]) ctx.fixture({ u0: u, v0: 2358, u1: u + 18, v1: 2376 }, g => box(g, u, 2358, 18, 18, 148, ivory));
  ctx.prop(depth(1640, 2390), g => box(g, 1258, 2346, 390, 48, 44, corporate, 148)); plaque(ctx, 'SYNERGY & SONS LTD', 'A', 2395, 1274, 1634, 170, ivory, corporate, 34);
}

function boardroom(ctx: PaintCtx) {
  plaque(ctx, 'COULD HAVE BEEN AN EMAIL', 'B', 260, 330, 760, 196, corporate, ivory, 28);
  for (const [v, w, k, c] of [[290, 130, 'window', sky], [450, 130, 'window', sky], [610, 130, 'window', sky], [760, 90, 'poster', gold]] as const) hang(ctx, 'B', 260, v, w, 72, 96, k, c);
  // The chart, and the accidental screen share
  ctx.prop(depth(800, 272), g => { television(g, 440, 258, 280, 128, 66, 0xf4f3ec); wallQuad(g, 'A', 274, 450, 710, 172, 188, corporate, 1, false); const p = P(580, 275, 124); g.circle(p.x - 53, p.y - 30, 28).fill(gold).stroke(fine).moveTo(p.x - 53, p.y - 30).arc(p.x - 53, p.y - 30, 28, 0, 1.9).closePath().fill(tomato).stroke(fine); g.roundRect(p.x + 4, p.y - 6, 94, 58, 7).fill(pink).stroke(ink); g.moveTo(p.x + 50, p.y + 42).bezierCurveTo(p.x + 8, p.y + 18, p.x + 27, p.y - 8, p.x + 50, p.y + 12).bezierCurveTo(p.x + 74, p.y + 2, p.x + 92, p.y + 26, p.x + 50, p.y + 42).fill(tomato).stroke(fine); });
  plaque(ctx, 'YOU HAVE 3 NEW MATCHES', 'A', 274, 460, 700, 90, tomato, ivory, 22);
  longTable(ctx, 400, 490, 390, 'u', { top: walnut, bench: slate, laid: ['laptops', 'paper', 'laptops'], fill: .95 });
  player(ctx, 760, 330, { pose: 'gesture', expression: 'stressed', flip: true }); player(ctx, 380, 420, { pose: 'gesture', expression: 'amused', flip: false }); player(ctx, 830, 620, { pose: 'phone', expression: 'amused', flip: true }); player(ctx, 320, 620, { pose: 'lean', expression: 'detached', flip: false });
  pottedPlant(ctx, 310, 810, 1.1, corporate); pottedPlant(ctx, 860, 320, 1, corporate); signBoard(ctx, 600, 750, 130, 'MIC WAS ON', tomato, ivory);
}

function kitchen(ctx: PaintCtx) {
  plaque(ctx, 'YOUR MOTHER DOESN’T WORK HERE', 'A', 260, 980, 1420, 196, 0x4f9a83, ivory, 26);
  for (const [a, w, k, c] of [[950, 130, 'shelf', tomato], [1110, 100, 'board', steel], [1240, 130, 'shelf', sky], [1410, 80, 'clock', ivory]] as const) hang(ctx, 'A', 260, a, w, 84, 88, k, c);
  ctx.structure({ u0: 940, v0: 284, u1: 1500, v1: 350 }, 'u', (g, { from, to, index }) => { const fridge = index === 4; box(g, from, 284, to - from, 66, fridge ? 140 : 58, fridge ? ivory : 0x4f9a83); const m = (from + to) / 2; if (fridge) { for (let i = 0; i < 7; i++) wallQuad(g, 'A', 350.8, from + 8 + (i % 3) * 28, from + 28 + (i % 3) * 28, 24 + Math.floor(i / 3) * 34, 44 + Math.floor(i / 3) * 34, [butter, pink, sky][i % 3]); } else { box(g, from, 282, to - from, 70, 5, ivory, 58); if (index === 0) espressoMachine(g, m, 316, 63); else if (index === 1) { box(g, m - 24, 300, 50, 32, 30, slate, 63); wallQuad(g, 'A', 332.6, m - 18, m + 12, 68, 88, gold); for (let i = 0; i < 3; i++) { const p = P(m, 316, 98 + i * 14); g.circle(p.x + (i % 2) * 9, p.y, 9 + i * 3).fill({ color: 0x777b7e, alpha: .7 }).stroke(fine); } } else for (let i = 0; i < 5; i++) drum(g, m - 22 + i * 11, 308 + (i % 2) * 16, 5.5, 10, [tomato, sky, gold, pink, mint][i], 63); } });
  signBoard(ctx, 1010, 420, 120, 'WHO FISHED THE MICROWAVE', tomato, ivory);
  for (const [i, [u, v]] of [[1080, 560], [1310, 560], [1080, 750], [1400, 740]].entries()) roundTable(ctx, u, v, { laid: 'brunch', seat: [tomato, 0x4f9a83, gold][i % 3], top: ivory, seed: i });
  for (const [u, v, p, f, e] of [[970, 410, 'carry', false, 'annoyed'], [1160, 420, 'gesture', false, 'surprised'], [1260, 430, 'gesture', true, 'annoyed'], [1440, 430, 'carry', true, 'annoyed']] as const) player(ctx, u, v, { pose: p, flip: f, expression: e });
}

function corner(ctx: PaintCtx) {
  // Boss's office with golf and a doomed plant
  plaque(ctx, 'CHIEF VIBES OFFICER', 'A', 260, 1640, 2030, 196, 0x7c3f4c, gold, 28);
  for (const [a, w, k, c] of [[1570, 90, 'frame', gold], [1690, 140, 'window', sky], [1860, 140, 'window', sky], [2030, 90, 'frame', tomato]] as const) hang(ctx, 'A', 260, a, w, 80, 92, k, c);
  object(ctx, 1720, 430, 210, 92, g => { box(g, 1720, 430, 210, 92, 50, walnut); box(g, 1714, 424, 222, 104, 6, 0x5b392d, 50); box(g, 1744, 452, 44, 8, 34, navy, 56); for (let i = 0; i < 6; i++) box(g, 1850 + (i % 2) * 5, 446, 34, 28, 5, i % 2 ? ivory : butter, 56 + i * 5); drum(g, 1820, 494, 7, 15, gold, 56); });
  seatGuest(ctx, 1820, 406, 40, 'right', depth(1820, 406) + 12);
  ctx.fixture({ u0: 1570, v0: 560, u1: 1638, v1: 706 }, g => sofa(g, 1570, 560, 0x7c3f4c)); for (const b of [604, 664]) seatGuest(ctx, 1608, b, 39, 'right', depth(1608, b) + 48);
  { const g = ctx.ground.addChild(new Graphics()); isoFloor(g, 1780, 690, 300, 92, 0x6fae5c); const p = P(1804, 736); g.ellipse(p.x, p.y, 9, 5).fill(navy); }
  object(ctx, 1800, 732, 8, 8, g => { line(g, P(1804, 736), P(1804, 736, 58), ivory, 3); const p = P(1804, 736, 58); g.poly([p.x, p.y, p.x + 22, p.y + 7, p.x, p.y + 15]).fill(tomato).stroke(fine); });
  player(ctx, 2030, 736, { pose: 'gesture', expression: 'focused', flip: true }); player(ctx, 1690, 610, { pose: 'carry', expression: 'stressed', flip: false }); player(ctx, 1980, 540, { pose: 'stand', expression: 'annoyed', flip: true }); signBoard(ctx, 2080, 470, 120, 'NO BUDGET FOR PENS', gold, navy);
  pottedPlant(ctx, 1580, 330, 1, gold); pottedPlant(ctx, 2100, 330, 1, gold);
  // Loos: crying cubicles, bookable
  plaque(ctx, 'CRYING CUBICLES: BOOK AHEAD', 'A', 260, 2170, 2570, 196, slate, ivory, 28);
  for (let i = 0; i < 4; i++) { const u = 2180 + i * 126; hang(ctx, 'A', 260, u + 8, 90, 86, 80, i % 2 ? 'poster' : 'mirror', [gold, sky][i % 2]); object(ctx, u + 30, 300, 54, 70, g => toiletPan(g, u + 56, 344)); ctx.structure({ u0: u + 116, v0: 262, u1: u + 126, v1: 440 }, 'v', (g, { from, to }) => box(g, u + 116, from, 10, to - from, 116, [sky, pink, mint, butter][i])); if (i % 2 === 0) { seatGuest(ctx, u + 56, 350, 34, 'right', depth(u + 56, 350) + 24); ctx.prop(depth(u + 56, 350) + 60, g => { const p = P(u + 56, 350, 92); for (const x of [-13, 12]) g.moveTo(p.x + x, p.y).quadraticCurveTo(p.x + x - 5, p.y + 11, p.x + x, p.y + 14).quadraticCurveTo(p.x + x + 6, p.y + 11, p.x + x, p.y).fill(0x6fb9df).stroke({ ...fine, width: 1 }); }); } }
  serviceCounter(ctx, 2250, 600, 360, 'u', slate, ivory, (g, u, v, z) => { const p = P(u, v, z); g.ellipse(p.x, p.y, 20, 10).fill(0xcfe3e8).stroke(fine); line(g, P(u, v - 20, z), P(u, v - 20, z + 17), steel, 4); }, 52, 56);
  lineUp(ctx, [[2200, 500], [2700, 510], [2740, 720]], 56);
}

function openPlan(ctx: PaintCtx) {
  deskBank(ctx, 880, 1170, 5, ivory, corporate, 'screens'); deskBank(ctx, 1520, 1170, 4, 0xe9c48d, tomato, 'chaos');
  deskBank(ctx, 880, 1490, 5, 0xe9c48d, 0x4f9a83, 'plants'); deskBank(ctx, 1520, 1490, 4, ivory, plum, 'food'); deskBank(ctx, 880, 1800, 4, ivory, gold, 'chaos', .7); deskBank(ctx, 1650, 1800, 3, 0xe9c48d, corporate, 'screens');
  for (const [t, u, v, c] of [['SALES: LOUD', 850, 1100, tomato], ['IT: TRIED OFF & ON?', 1490, 1100, corporate], ['LEGAL: NO', 850, 1420, plum], ['HR IS WATCHING', 1490, 1420, 0x4f9a83]] as const) signBoard(ctx, u, v, 120, t, c, ivory);
  // Asleep below the desk with a cardboard decoy above
  ctx.prop(depth(1140, 1990) + 60, g => { const p = P(1130, 1990, 6); g.moveTo(p.x - 34, p.y).lineTo(p.x + 26, p.y + 12).stroke({ color: 0x26201e, width: 24, cap: 'round' }); g.moveTo(p.x - 34, p.y).lineTo(p.x + 26, p.y + 12).stroke({ color: sky, width: 19, cap: 'round' }); g.circle(p.x - 44, p.y - 10, 12).fill(0xe0ab84).stroke(ink).ellipse(p.x - 47, p.y - 18, 13, 7).fill(walnut).stroke(fine); for (let i = 0; i < 3; i++) { const x = p.x - 28 + i * 13, y = p.y - 28 - i * 14, s = 6 + i * 3; g.moveTo(x, y).lineTo(x + s, y).lineTo(x, y + s).lineTo(x + s, y + s).stroke(ink); } });
  cords(ctx.ground.addChild(new Graphics()), [P(1500, 1300), P(1470, 1380), P(1510, 1460), P(1480, 1600)], slate, 4);
  // Birthday nobody asked for
  object(ctx, 1000, 960, 150, 70, g => { box(g, 1000, 960, 150, 70, 46, ivory); cakeStand(g, 1030, 994, 46, 1); drum(g, 1080, 995, 24, 22, pink, 46); drum(g, 1080, 995, 17, 15, ivory, 68); for (const a of [-9, 0, 9]) line(g, P(1080 + a, 995, 83), P(1080 + a, 995, 98), tomato, 3); setting(g, 1125, 996, 46, 'drinks', 2); });
  signBoard(ctx, 1190, 940, 140, 'HAPPY REDUNDANCY, KAREN', pink, navy); for (const [u, v, f] of [[960, 940, false], [980, 1030, false], [1060, 920, false], [1170, 1010, true], [1240, 960, true]] as const) player(ctx, u, v, { pose: 'gesture', expression: u > 1160 ? 'annoyed' : 'amused', flip: f });
}

function copyRoom(ctx: PaintCtx) {
  // Joke: the copier has seen it all
  plaque(ctx, 'NO MORE BUMS ON THE GLASS', 'B', 260, 1160, 1600, 196, plum, ivory, 28);
  for (let i = 0; i < 6; i++) hang(ctx, 'B', 260, 900 + i * 128, 96, 74, 94, (['board', 'poster', 'window'] as const)[i % 3], [tomato, sky, gold][i % 3]);
  officeCopier(ctx, 330, 1200); officeCopier(ctx, 330, 1380); officeCopier(ctx, 330, 1540);
  seatGuest(ctx, 368, 1412, 78, 'right', depth(368, 1412) + 60);
  for (let i = 0; i < 9; i++) ctx.prop(depth(480 + (i % 3) * 54, 1360 + Math.floor(i / 3) * 62), g => { const u = 480 + (i % 3) * 54, v = 1360 + Math.floor(i / 3) * 62; plane(g, [{ u, v, z: 1 }, { u: u + 36, v: v + 4, z: 1 }, { u: u + 32, v: v + 46, z: 1 }, { u: u - 4, v: v + 42, z: 1 }], ivory); const p = P(u + 16, v + 23, 1); for (const x of [-7, 6]) g.ellipse(p.x + x, p.y, 8, 6).fill(0xc7c9c8).stroke({ ...fine, width: 1 }); });
  signBoard(ctx, 620, 1180, 120, 'COLOUR COPIES: £2', plum, ivory); player(ctx, 500, 1270, { pose: 'gesture', expression: 'amused', flip: true }); player(ctx, 590, 1290, { pose: 'phone', expression: 'amused', flip: true }); player(ctx, 650, 1470, { pose: 'gesture', expression: 'surprised', flip: true, archetype: 'elderly' });
  for (let i = 0; i < 6; i++) object(ctx, 500 + (i % 3) * 58, 1600 + Math.floor(i / 3) * 44, 44, 34, g => { carton(g, 500 + (i % 3) * 58, 1600 + Math.floor(i / 3) * 44, 44, 34, 28 + (i % 2) * 14, ivory); });
  // HR and the swear jar
  plaque(ctx, 'HR: COME IN, DAVE. AGAIN.', 'B', 260, 1800, 2200, 196, 0x7d9c3f, ivory, 28); for (const [v, k, c] of [[1740, 'shelf', tomato], [1880, 'window', sky], [2030, 'poster', pink], [2160, 'window', sky], [2270, 'shelf', gold]] as const) hang(ctx, 'B', 260, v, 100, 74, 92, k, c);
  serviceCounter(ctx, 360, 1800, 260, 'v', 0x7d9c3f, ivory, (g, u, v, z, i) => { if (i === 1) { drum(g, u, v, 17, 36, 0xcfe7ea, z); drum(g, u, v, 14, 25, gold, z + 2); drum(g, u, v, 18, 6, tomato, z + 36); } else tillPoint(g, u, v, z); }); plaque(ctx, 'SWEAR JAR: £9,412', 'B', 429, 1810, 2050, 34, tomato, ivory, 24);
  player(ctx, 325, 1860, { pose: 'phone', flip: false, expression: 'annoyed' }); player(ctx, 325, 1980, { pose: 'gesture', flip: false, expression: 'annoyed' }); lineUp(ctx, [[500, 1810], [510, 2080]], 54); seatRow(ctx, 330, 2220, 5, 'u', lime, { fill: .9 });
}

function lounge(ctx: PaintCtx) {
  // Forced fun
  for (const [u, v] of [[2220, 1140], [2520, 1140]]) object(ctx, u, v, 230, 118, g => { for (const [a, b] of [[8, 8], [214, 8], [8, 104], [214, 104]]) box(g, u + a, v + b, 8, 8, 40, slate); box(g, u, v, 230, 118, 7, 0x3f8f6f, 40); isoFloor(g, u + 6, v + 6, 218, 106, 0x4a9d7b, 1, false); plane(g, [{ u: u, v: v + 56, z: 47.5 }, { u: u + 230, v: v + 56, z: 47.5 }, { u: u + 230, v: v + 61, z: 47.5 }, { u, v: v + 61, z: 47.5 }], ivory, false); plane(g, [{ u: u + 4, v: v + 4, z: 47.4 }, { u: u + 226, v: v + 4, z: 47.4 }, { u: u + 226, v: v + 114, z: 47.4 }, { u: u + 4, v: v + 114, z: 47.4 }], 0x4a9d7b); wallQuad(g, 'B', u + 115, v - 4, v + 122, 47, 63, ivory, .8); const p = P(u + 80, v + 50, 78); g.circle(p.x, p.y, 4.5).fill(ivory).stroke(fine); });
  for (const [u, v, f] of [[2190, 1200, false], [2480, 1210, true], [2500, 1240, false], [2780, 1200, true]] as const) player(ctx, u, v, { pose: 'gesture', expression: 'annoyed', flip: f }); signBoard(ctx, 2210, 1330, 150, 'MANDATORY FUN: 4–6PM', 0xd98b52, navy);
  for (const [i, [u, v]] of [[2230, 1450], [2560, 1420]].entries()) { ctx.fixture({ u0: u, v0: v, u1: u + sofaSize.w, v1: v + sofaSize.d }, g => sofa(g, u, v, [corporate, tomato][i])); for (const b of [v + 44, v + 104]) seatGuest(ctx, u + 38, b, 39, 'right', depth(u + 38, b) + 48); roundTable(ctx, u + 150, v + 80, { laid: 'laptops', guests: 1, seat: gold }); }
  for (const [i, u] of [2320, 2430, 2700].entries()) { ctx.fixture(ellipseFootprint(u, 1640, 32, 30), g => { const p = P(u, 1640); g.moveTo(p.x - 40, p.y).bezierCurveTo(p.x - 44, p.y - 42, p.x - 10, p.y - 58, p.x + 6, p.y - 48).bezierCurveTo(p.x + 42, p.y - 38, p.x + 44, p.y - 8, p.x + 36, p.y + 5).quadraticCurveTo(p.x, p.y + 20, p.x - 40, p.y).fill([plum, lime, sky][i]).stroke(ink); }); seatGuest(ctx, u, 1640, 32, i % 2 ? 'left' : 'right', depth(u, 1640) + 34); }
  // Joke: trust fall, trust failed
  signBoard(ctx, 2210, 1810, 130, 'TRUST FALL TODAY', tomato, ivory); ctx.prop(depth(2430, 1960), g => { const p = P(2430, 1960, 7); g.moveTo(p.x - 20, p.y).lineTo(p.x + 30, p.y + 14).stroke({ color: 0x26201e, width: 27, cap: 'round' }); g.moveTo(p.x - 20, p.y).lineTo(p.x + 30, p.y + 14).stroke({ color: gold, width: 22, cap: 'round' }); for (const y of [-3, 9]) { line(g, { x: p.x + 38, y: p.y + 12 + y }, { x: p.x + 76, y: p.y + 24 + y }, undefined, 13); line(g, { x: p.x + 38, y: p.y + 12 + y }, { x: p.x + 76, y: p.y + 24 + y }, 0x4d6fa8, 9); g.ellipse(p.x + 82, p.y + 22 + y, 8, 7).fill(walnut).stroke(fine); } g.circle(p.x - 34, p.y - 8, 14).fill(0xe0ab84).stroke(ink).ellipse(p.x - 38, p.y - 17, 14, 8).fill(0x5a3d2d).stroke(fine); for (const [x, y] of [[-60, -25], [-48, -36], [-30, -38]]) g.star(p.x + x, p.y + y, 5, 7, 3).fill(gold).stroke(fine); });
  for (const [u, v, f] of [[2330, 1900, false], [2370, 2040, false], [2540, 1900, true], [2560, 2010, true]] as const) player(ctx, u, v, { pose: u > 2550 ? 'phone' : 'gesture', expression: 'surprised', flip: f });
  // Stationery hoard
  for (const [i, u] of [2620, 2720].entries()) ctx.structure({ u0: u, v0: 1790, u1: u + 44, v1: 2080 }, 'v', (g, { from, to, index }) => { for (let z = 0; z < 3; z++) { box(g, u, from, 44, to - from, 5, steel, 8 + z * 44); for (let k = 0; k < 3; k++) box(g, u + 5, from + 6 + k * 30, 34, 23, 16 + ((k + z + index) * 7) % 18, [ivory, tomato, sky, gold, leaf][(k + z + index + i) % 5], 13 + z * 44); } box(g, u, from, 5, 5, 136, slate); });
  roundTable(ctx, 2260, 2210, { laid: 'laptops', seat: tomato }); roundTable(ctx, 2490, 2230, { laid: 'paper', seat: sky }); roundTable(ctx, 2710, 2230, { laid: 'cards', seat: lime });
}

function lobby(ctx: PaintCtx) {
  serviceCounter(ctx, 1290, 2110, 320, 'u', corporate, ivory, (g, u, v, z, i) => i % 2 ? tillPoint(g, u, v, z) : drum(g, u, v, 10, 16, leaf, z)); plaque(ctx, 'VISITORS: WHY?', 'A', 2179, 1320, 1580, 34, ivory, corporate, 26);
  for (const u of [1350, 1530]) player(ctx, u, 2080, { pose: 'phone', flip: u > 1400, expression: 'detached' }); seatRow(ctx, 820, 2120, 6, 'u', corporate, { fill: .8 }); seatRow(ctx, 1720, 2130, 6, 'u', tomato, { fill: .8 });
  // Head-high balloon wreck and lifts
  for (const [u, v] of [[780, 2080], [1230, 2310], [1680, 2310], [2090, 2320], [780, 1040], [2100, 1040], [1500, 1000], [700, 2310]]) pottedPlant(ctx, u, v, 1.15, corporate);
  for (const [i, [u, v]] of [[860, 2260], [1010, 2280], [1840, 2270], [1990, 2280]].entries()) roundTable(ctx, u, v, { laid: i % 2 ? 'paper' : 'laptops', seat: [gold, sky][i % 2], top: ivory });
  bunting(ctx, P(940, 930, 172), P(1380, 930, 172), [tomato, gold, sky, pink], 30);
}

function street(ctx: PaintCtx) {
  backlot(ctx, 'park', [corporate, gold, tomato, 0x5aa09c]);
  parked(ctx, [[-200, 2850, 'hatch', tomato], [220, 3000, 'van', 0x5aa09c], [640, 2850, 'estate', gold], [980, 3000, 'hatch', 0x9b7fb8], [1700, 2850, 'bus', 0xcc4a42], [2180, 3000, 'hatch', ivory], [2560, 2850, 'camper', 0x8cc3ae]]);
  stall(ctx, 560, 2490, 220, 'COFFEE £6.40', walnut, (g, u, v, z, i) => i === 1 ? espressoMachine(g, u, v, z) : [-8, 6].forEach(a => drum(g, u + a, v, 6, 12, ivory, z))); lineUp(ctx, [[520, 2640], [900, 2650]], 50);
  stall(ctx, 2010, 2490, 220, 'SAD SALADS', leaf, (g, u, v, z, i) => { drum(g, u, v, 14, 8, ivory, z); const p = P(u, v, z + 10); g.ellipse(p.x, p.y, 10, 6).fill([leaf, tomato, gold][i % 3]).stroke(fine); }); lineUp(ctx, [[1980, 2640], [2380, 2650]], 50);
  signBoard(ctx, 1160, 2480, 140, 'SMOKERS: 40 MIN MIN', slate, ivory); for (const [i, [u, v]] of [[1030, 2470], [1090, 2510], [1010, 2560], [1090, 2590], [1190, 2600]].entries()) { player(ctx, u, v, { pose: i % 2 ? 'lean' : 'phone', flip: i % 2 > 0, expression: 'detached' }); ctx.prop(depth(u, v) + 70, g => { const p = P(u, v, 104); for (let k = 0; k < 3; k++) g.circle(p.x + 12 + k * 9, p.y - k * 13, 5 + k * 3).fill({ color: 0xf2f3ee, alpha: .85 }).stroke({ ...fine, color: 0x9aa6a6, width: 1 }); }); }
  for (const [i, u] of [1760, 1820, 1880, 1940].entries()) bicycle(ctx, u - 30, 2440 + i * 12, [tomato, sky, gold, mint][i]);
  for (const [i, v] of [420, 760, 1100, 1440, 1780, 2120].entries()) { roundTable(ctx, 2990, v, { umbrella: i % 2 ? undefined : [corporate, tomato, gold][i % 3], laid: i % 2 ? 'laptops' : 'brunch', seat: [sky, gold, pink][i % 3] }); longTable(ctx, 3180, v - 60, 170, 'v', { laid: i % 2 ? 'brunch' : 'drinks', bench: corporate }); }
  for (const [u, v, s] of [[60, 420, 90], [60, 820, 96], [50, 1240, 88], [60, 1660, 94], [60, 2080, 90], [540, 80, 90], [1000, 60, 96], [1480, 80, 88], [1960, 60, 94], [2440, 80, 90], [2860, 100, 92], [3460, 600, 90], [3480, 1080, 94], [3460, 1560, 88], [3440, 2040, 92], [420, 3300, 92], [1100, 3320, 96], [1780, 3300, 92], [2420, 3290, 94], [2880, 2660, 84], [180, 2560, 84]]) tree(ctx, u, v, s, [0x7fae6b, 0x92b56a, 0x6d9f72][Math.round(u / 10) % 3], v % 2);
  for (const [u, v] of [[420, 2770], [1240, 2770], [1700, 2770], [2460, 2770], [2880, 600], [2880, 1500]]) ctx.fixture(ellipseFootprint(u, v, 14, 14), g => lamp(g, u, v, 158)); for (const [u, v] of [[1240, 2440], [1690, 2440], [2880, 1960]]) object(ctx, u, v, 36, 41, g => refuseBin(g, u, v, slate));
  void shade; void oak;
}

function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[640, 960, 3], [380, 960, 2], [1440, 970, 3], [1760, 980, 3], [2300, 980, 3], [2640, 970, 3], [770, 1280, 2], [770, 1660, 3], [2090, 1420, 2], [2090, 1700, 2], [640, 2130, 2], [630, 2280, 2], [1440, 2270, 4], [1440, 2560, 4], [1660, 2640, 3], [320, 2520, 3], [2560, 2520, 3], [2700, 2680, 3], [2890, 860, 2], [2890, 1240, 3], [2900, 1720, 3], [3120, 2280, 3], [130, 620, 3], [130, 1440, 3], [140, 1900, 2], [2620, 780, 2]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [
    [280, 880, 2800, 1070, 23, 3, 0, ['walk', 'carry', 'phone']], [740, 1090, 850, 2340, 1, 14, 0, ['walk', 'carry']], [2060, 1080, 2130, 2330, 1, 14, 0, ['walk', 'phone']], [870, 1350, 2050, 1440, 12, 1, 0, ['walk', 'carry', 'phone']], [870, 1680, 2050, 1760, 12, 1, 0, ['walk', 'carry', 'phone']], [820, 2010, 2060, 2340, 13, 3, 0, ['walk', 'phone', 'carry']],
    [290, 1090, 700, 1690, 4, 5, 0, ['carry', 'walk']], [470, 1750, 710, 2340, 3, 5, 0, ['walk', 'phone']], [2160, 1100, 2800, 1700, 6, 5, 0, ['walk', 'phone']], [2170, 1760, 2800, 2340, 6, 5, 0, ['walk', 'carry']], [930, 400, 1510, 840, 5, 3, 0, ['carry', 'walk']], [290, 300, 890, 850, 4, 3, 0, ['stand', 'phone']], [1560, 540, 2130, 850, 5, 2, 0, ['carry', 'stand']], [2170, 460, 2800, 850, 6, 3, 0, ['walk', 'phone']],
    [40, 2400, 2960, 2790, 22, 5, 0, ['walk', 'carry', 'phone', 'gesture']], [2850, 330, 3320, 2360, 5, 14, 0, ['walk', 'carry', 'phone']], [100, 330, 230, 2320, 1, 15, 0, ['walk', 'phone']], [330, 100, 2820, 230, 17, 1, 0, ['walk', 'phone']], [180, 3160, 2700, 3400, 18, 3, 0, ['walk', 'carry', 'walkAway']], [1350, 2840, 1570, 3130, 3, 3, 0, ['walk']],
  ]);
}

export function officeBlueprint(): SceneBlueprint {
  return {
    id: 'office', biome: 'office', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [shell, boardroom, kitchen, corner, openPlan, copyRoom, lounge, lobby, street, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return v > 2820 && v < 3140 ? 0x8c959c : u > 820 && u < 2060 && v > 1080 && v < 1960 ? 0x9fb3c4 : u > 260 && u < 2820 && v > 260 && v < 2360 ? 0xe2cda2 : paving; },
    targetTint: 0xfaf8f2, camouflageCount: 40, crowdIntensity: 0, pigeonWidth: 68,
    crowdConfig: { minPerSector: 0, maxCharacters: 700, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['coffee', 'phone', 'carry'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...namedHunt(['bird-commuter', 'bird-robin', 'bird-comic'], { u: 2090, v: 1850, z: 31 }, [{ u: 1460, v: 322, z: 66 }, { u: 2430, v: 628, z: 80 }, { u: 662, v: 2530, z: 84 }], [{ u: 378, v: 1240, z: 104 }, { u: 1450, v: 2140, z: 92 }, { u: 2650, v: 1170, z: 72 }], 0xd9b77a),
  };
}
