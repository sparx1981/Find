import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, shade, unproject, wallQuad } from '../engine/iso';
import { ellipseFootprint, floorBoundary } from '../engine/spatial';
import { spill } from './conference-exhibits';
import { looseDog, queueRails } from './black-friday-props';
import { box, drum, fine, gold, ink, ivory, lamp, line, navy, plane } from './iso-fittings';
import { object, refuseBin, signBoard } from './moving-props';
import { house } from './moving-street';
import { tree } from './outdoor-details';
import { distributeCast, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import type { PaintCtx, SceneBlueprint } from './schema';
import { bicycle, butter, chat, floorLitter, hang, leaf, lineUp, longTable, lowWall, mint, oak, pink, plaque, player, pottedPlant, roundTable, serviceCounter, sky, slate, steel, stool, tillPoint, tomato, venueWall, walnut } from './venue-kit';
import { checker, crossing, foam, garmentRail, meadow, parked, roadway, seatRow, washerBank, washingLine } from './venue-props';

const world = { width: 4096, height: 2732 };
const aqua = 0x3b9aa5, coral = 0xe27d68, paving = 0xd8d2c4, road = 0x8d969d;
const suds = 0xf6fbf8;

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  tiledDeck(g, { u0: -1300, v0: -1300, u1: 4600, v1: 4600 }, -4, paving, 86);
  // Allotment-green back gardens, shop parade, road, canal
  meadow(g, { u0: -900, v0: -900, u1: 3000, v1: 560 }, 0xacca8a); meadow(g, { u0: -900, v0: 560, u1: 260, v1: 2500 }, 0xacca8a);
  for (const u of [960, 1960]) isoFloor(g, u, -300, 60, 860, 0xd8c39a);
  roadway(g, { u0: -1300, v0: 2790, u1: 4600, v1: 3110 }, road); crossing(g, 1190, 2800, 270, 300, 'u');
  isoFloor(g, 3060, -900, 420, 3676, 0x6fb3c4);
  for (const u of [3040, 3480]) isoFloor(g, u, -900, 22, 3676, 0xe7dcc4);
  for (let i = 0; i < 90; i++) { const p = P(3090 + (i * 73) % 360, -400 + (i * 211) % 3100); g.moveTo(p.x - 14, p.y).quadraticCurveTo(p.x, p.y - 6, p.x + 15, p.y).stroke({ ...fine, color: 0xb9dfe4, width: 2 }); }
  checker(g, { u0: 780, v0: 620, u1: 2160, v1: 2080 }, 0xe9f0e6, 0x9fcfd0, 68);
  checker(g, { u0: 300, v0: 620, u1: 760, v1: 2080 }, 0xf0e1ec, 0xd5b5d3, 60);
  checker(g, { u0: 2180, v0: 620, u1: 2800, v1: 2080 }, 0xf6e4bd, 0xe5a665, 62);
  floorLitter(g, { u0: 800, v0: 640, u1: 2140, v1: 2060 }, 110, [tomato, sky, butter, pink, ivory], 3);
  floorLitter(g, { u0: 60, v0: 2110, u1: 2980, v1: 2760 }, 110, [ivory, tomato, gold, sky], 11);
  // The flood finds its own way out of the front door
  spill(g, 1510, 2140, 1, 340, 150); spill(g, 1330, 2360, 1, 300, 120); spill(g, 1690, 2500, 1, 260, 90); spill(g, 1510, 2010, 1, 260, 110);
  foam(g, Array.from({ length: 46 }, (_, i) => [1330 + (i * 97) % 330, 1700 + (i * 61) % 640, 20 + (i * 13) % 26] as const), 2);
}

function shell(ctx: PaintCtx) {
  venueWall(ctx, 'A', 620, 300, 770, 206, 0xe4c1dc, 0x8f5f97, 'stripe');
  venueWall(ctx, 'A', 620, 770, 2170, 226, 0xc7e4e1, aqua, 'tile');
  venueWall(ctx, 'A', 620, 2170, 2800, 206, 0xf3cf77, 0xc8523d, 'tile');
  venueWall(ctx, 'B', 300, 620, 2080, 206, 0xe4c1dc, 0x8f5f97, 'stripe');
  for (const [a, b] of [[620, 1120], [1290, 2080]] as const) lowWall(ctx, 'v', 766, a, b, 72, aqua);
  for (const [a, b] of [[620, 1420], [1600, 2080]] as const) lowWall(ctx, 'v', 2166, a, b, 72, coral);
  for (const [a, b, c] of [[300, 480, 0x8f5f97], [640, 1330, aqua], [1700, 2320, aqua], [2500, 2816, 0xc8523d]] as const) lowWall(ctx, 'u', 2080, a, b, 42, c, true);
  lowWall(ctx, 'v', 2800, 620, 2080, 42, 0xc8523d, true);
  for (const [a, b, c] of [[464, 640, 0x8f5f97], [1314, 1700, aqua], [2304, 2500, 0xc8523d]] as const) {
    for (const u of [a, b]) ctx.fixture({ u0: u, v0: 2080, u1: u + 16, v1: 2096 }, g => box(g, u, 2080, 16, 16, 148, ivory));
    ctx.prop(depth(b + 20, 2100), g => box(g, a - 8, 2072, b - a + 32, 32, 40, c, 148));
  }
  plaque(ctx, 'PRESSED FOR TIME', 'A', 2104, 464, 650, 168, 0x8f5f97, ivory, 26);
  plaque(ctx, 'DIRTY SECRETS LAUNDERETTE', 'A', 2104, 1314, 1710, 168, aqua, ivory, 32);
  plaque(ctx, 'ABRA-KEBAB-RA', 'A', 2104, 2304, 2510, 168, 0xc8523d, butter, 26);
}

function cleaners(ctx: PaintCtx) {
  garmentRail(ctx, 420, 680, 320, 'u', [navy, plumish, tomato, steel, ivory, walnut]);
  garmentRail(ctx, 330, 820, 420, 'v', [ivory, sky, plumish, gold, navy]); garmentRail(ctx, 330, 1300, 360, 'v', [tomato, mint, ivory, walnut, pink]);
  for (const [v, w, k, c] of [[660, 110, 'shelf', pink], [800, 90, 'poster', tomato], [1000, 120, 'window', sky], [1180, 90, 'poster', gold], [1400, 120, 'window', sky], [1620, 90, 'frame', mint], [1760, 120, 'menu', slate], [1920, 100, 'mirror', gold]] as const) hang(ctx, 'B', 300, v, w, 74, 92, k, c);
  plaque(ctx, 'NO STAIN SHAMED', 'B', 300, 1080, 1420, 186, 0x8f5f97, ivory, 26); hang(ctx, 'A', 620, 330, 110, 74, 92, 'shelf', sky); hang(ctx, 'A', 620, 620, 100, 74, 92, 'clock', ivory);
  serviceCounter(ctx, 480, 1760, 270, 'u', 0x8f5f97, ivory, (g, u, v, z, i) => i === 1 ? tillPoint(g, u, v, z) : box(g, u - 16, v - 14, 32, 26, 12 + i * 5, [sky, pink, ivory][i % 3], z));
  for (const u of [520, 640]) player(ctx, u, 1725, { pose: 'phone', expression: 'detached', flip: u > 600 });
  lineUp(ctx, [[500, 1880], [700, 1880], [700, 2020], [440, 2030]], 54);
  for (const [i, v] of [900, 1060, 1430, 1590].entries()) object(ctx, 520, v, 130, 44, g => { line(g, P(530, v + 22, 0), P(630, v + 22, 44), slate, 5); line(g, P(630, v + 22, 0), P(530, v + 22, 44), slate, 5); box(g, 514, v + 4, 142, 36, 6, [sky, pink, mint, butter][i], 44); const p = P(600, v + 20, 51); g.moveTo(p.x - 16, p.y).quadraticCurveTo(p.x - 8, p.y - 15, p.x + 12, p.y - 13).lineTo(p.x + 14, p.y).closePath().fill(tomato).stroke(fine); });
  for (const [i, v] of [870, 1030, 1400, 1560].entries()) player(ctx, 590, v, { pose: i % 2 ? 'gesture' : 'stand', flip: i % 2 > 0, expression: (['focused', 'stressed', 'annoyed', 'detached'] as const)[i] });
  signBoard(ctx, 690, 1330, 130, 'WE KNOW WHAT IT IS', tomato, ivory);
}
const plumish = 0x7c5a92;

function launderette(ctx: PaintCtx) {
  washerBank(ctx, 800, 640, 12, { stacked: true, tint: 0xdfe9e8 });
  washerBank(ctx, 1690, 640, 6, { stacked: true, tint: 0xf3d9b8 });
  for (const [a, b, t, c] of [[830, 1200, 'WASH £6. REGRET FREE.', aqua], [1260, 1620, 'NO DYEING. NO DYING.', tomato], [1720, 2080, 'DRYERS: MOSTLY WARM', coral]] as const) plaque(ctx, t, 'A', 620, a, b, 204, c, ivory, 28);
  for (const [i, v] of [1010, 1290].entries()) washerBank(ctx, 900, v, 8, { tint: [0xe8eee9, 0xf0dfe0][i], open: i ? 5 : 2 });
  for (const u of [960, 1100, 1240, 1380]) object(ctx, u, 780 + (u % 3) * 14, 58, 46, g => { const y = 780 + (u % 3) * 14; box(g, u, y, 58, 46, 26, [tomato, sky, butter, pink][(u / 20) % 4 | 0], 0); const p = P(u + 29, y + 23, 26); for (const [x, yy, r, c] of [[-13, -2, 13, ivory], [8, -5, 14, sky], [0, -13, 11, pink]] as const) g.circle(p.x + x, p.y + yy, r).fill(c).stroke(fine); });
  // Machine 6 has eaten the whole box of powder
  ctx.prop(depth(1290, 1360) + 40, g => foam(g, [[1262, 1372, 30], [1290, 1384, 34], [1246, 1400, 26], [1316, 1402, 28], [1280, 1420, 36], [1300, 1452, 30], [1252, 1440, 27]], 22));
  for (let i = 0; i < 16; i++) { const u = 1300 + (i * 83) % 330, v = 1500 + i * 48; ctx.prop(depth(u, v) + 4, g => foam(g, [[u, v, 28 + (i * 7) % 18], [u + 30, v + 10, 23], [u - 26, v + 14, 20], [u + 6, v - 18, 22]], 9 + (i * 5) % 14)); }
  signBoard(ctx, 1230, 1500, 130, 'ONE SCOOP. ONE.', tomato, ivory);
  player(ctx, 1210, 1430, { pose: 'gesture', expression: 'stressed', flip: false }); player(ctx, 1390, 1420, { pose: 'gesture', expression: 'surprised', flip: true });
  // Joke: the Very Popular Machine
  ctx.fixture({ u0: 1640, v0: 1130, u1: 1720, v1: 1198 }, g => { box(g, 1640, 1130, 80, 68, 66, 0xe58aa4); const p = P(1680, 1198.6, 34); g.ellipse(p.x, p.y, 21, 24).fill(steel).stroke(ink).ellipse(p.x, p.y, 15, 18).fill(sky).stroke(fine); wallQuad(g, 'A', 1198.8, 1648, 1712, 56, 65, gold); });
  seatGuest(ctx, 1680, 1164, 72, 'right', depth(1680, 1164) + 40);
  ctx.prop(depth(1720, 1200) + 45, g => { for (const [u, v, s] of [[1626, 1190, -1], [1734, 1130, 1]]) for (let i = 0; i < 3; i++) { const p = P(u, v, 26 + i * 20); g.moveTo(p.x, p.y).quadraticCurveTo(p.x + s * 12, p.y - 7, p.x + s * 2, p.y - 15).stroke({ ...ink, width: 2.4 }); } });
  queueRails(ctx, [[1590, 1240], [1940, 1240]]); lineUp(ctx, [[1760, 1190], [2090, 1190], [2090, 1370]], 52);
  signBoard(ctx, 1780, 1080, 150, 'SPIN CYCLE: OCCUPIED', 0xc4527c, ivory);
  // Folding tables and the orphan sock support group
  for (const [i, [u, v]] of [[830, 1560], [830, 1760], [1700, 1360], [1700, 1540]].entries()) ctx.structure({ u0: u, v0: v, u1: u + 330, v1: v + 74 }, 'u', (g, { from, to, index }) => {
    box(g, from, v, to - from, 74, 44, i % 2 ? coral : aqua); box(g, from, v - 2, to - from, 78, 5, ivory, 44); const m = (from + to) / 2;
    for (let k = 0; k < 4; k++) box(g, m - 20, v + 14, 40, 34, 7, [tomato, sky, butter, pink, mint][(k + index + i) % 5], 49 + k * 7);
  });
  for (const [i, [u, v]] of [[880, 1536], [1000, 1530], [1110, 1540], [880, 1736], [1040, 1738], [1750, 1336], [1880, 1334], [1760, 1650], [1910, 1652], [2010, 1500]].entries()) player(ctx, u, v, { pose: (['carry', 'gesture', 'stand', 'phone'] as const)[i % 4], flip: i % 2 > 0 });
  plaque(ctx, 'LOST PANTS £1', 'A', 1836, 860, 1130, 26, tomato, ivory, 24);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, u = 1910 + Math.cos(a) * 108, v = 1870 + Math.sin(a) * 100; ctx.fixture(ellipseFootprint(u, v, 14, 14), g => stool(g, u, v, [tomato, sky, butter, pink][i % 4], 36)); seatGuest(ctx, u, v, 38, u > 1910 ? 'left' : 'right', depth(u, v) + 14); }
  ctx.fixture(ellipseFootprint(1910, 1870, 24, 24), g => { drum(g, 1910, 1870, 24, 26, oak); const p = P(1910, 1870, 26); for (const [x, c] of [[-12, tomato], [2, sky], [14, gold]] as const) g.moveTo(p.x + x - 5, p.y - 26).lineTo(p.x + x + 4, p.y - 26).lineTo(p.x + x + 4, p.y - 8).lineTo(p.x + x + 12, p.y - 2).lineTo(p.x + x + 2, p.y + 4).lineTo(p.x + x - 5, p.y - 3).closePath().fill(c).stroke(fine); });
  signBoard(ctx, 2090, 1790, 150, 'SINGLE SOCKS SUPPORT', 0x6d6fb5, ivory);
  // Benches of people wearing their very last clean outfit
  seatRow(ctx, 830, 1960, 7, 'u', coral, { near: true, back: 22, fill: .9 }); seatRow(ctx, 1000, 1180, 8, 'u', aqua, { fill: .7 });
  object(ctx, 794, 1400, 54, 70, g => { box(g, 794, 1400, 54, 70, 140, gold); wallQuad(g, 'B', 848.6, 1408, 1462, 60, 128, ivory); for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) wallQuad(g, 'B', 849, 1412 + k * 16, 1423 + k * 16, 66 + r * 20, 80 + r * 20, [sky, tomato, leaf][(r + k) % 3]); });
  for (const [u, v] of [[2120, 700], [2120, 2030], [810, 1100], [1260, 2040]]) pottedPlant(ctx, u, v, 1, coral);
}

function kebabs(ctx: PaintCtx) {
  for (const [a, w, k, c] of [[2200, 120, 'menu', slate], [2340, 120, 'menu', slate], [2480, 120, 'menu', slate], [2620, 70, 'poster', tomato], [2710, 74, 'clock', ivory]] as const) hang(ctx, 'A', 620, a, w, 88, 96, k, c);
  plaque(ctx, 'OPEN UNTIL REGRET', 'A', 620, 2220, 2590, 192, 0xc8523d, butter, 24);
  serviceCounter(ctx, 2260, 860, 500, 'u', 0xc8523d, ivory, (g, u, v, z, i) => {
    if (i % 3 === 1) { drum(g, u, v, 18, 5, steel, z); drum(g, u, v, 3, 76, steel, z); const p = P(u, v, z + 8); g.moveTo(p.x - 11, p.y).lineTo(p.x - 19, p.y - 52).quadraticCurveTo(p.x, p.y - 62, p.x + 19, p.y - 52).lineTo(p.x + 11, p.y).quadraticCurveTo(p.x, p.y + 6, p.x - 11, p.y).fill(0xa9653c).stroke(ink); for (let k = 0; k < 4; k++) line(g, { x: p.x - 13 - k, y: p.y - 10 - k * 11 }, { x: p.x + 13 + k, y: p.y - 14 - k * 11 }, 0xd8955a, 3); }
    else if (i % 3 === 2) tillPoint(g, u, v, z); else for (const [k, a] of [-12, 0, 12].entries()) drum(g, u + a, v + a / 2, 6, 17, [tomato, butter, leaf][k], z);
  });
  for (const u of [2300, 2430, 2570, 2700]) player(ctx, u, 820, { pose: u % 4 ? 'gesture' : 'carry', flip: u % 3 > 0, expression: 'stressed' });
  plaque(ctx, 'SALAD? WHY?', 'A', 929, 2340, 2640, 34, butter, 0xc8523d, 26);
  lineUp(ctx, [[2280, 980], [2740, 990], [2740, 1090]], 52);
  longTable(ctx, 2260, 1200, 460, 'u', { laid: 'brunch', bench: 0xc8523d }); roundTable(ctx, 2290, 1520, { laid: 'drinks' }); roundTable(ctx, 2500, 1500, { laid: 'brunch' }); roundTable(ctx, 2690, 1530, { laid: 'brunch' });
  roundTable(ctx, 2300, 1760, { laid: 'brunch' }); roundTable(ctx, 2520, 1780, { laid: 'drinks' }); roundTable(ctx, 2690, 1930, { laid: 'brunch' }); roundTable(ctx, 2280, 1980, { laid: 'cards' });
  // Hot sauce duel
  signBoard(ctx, 2600, 1640, 140, 'SAUCE CHALLENGE: 0–9', tomato, ivory); player(ctx, 2430, 1650, { pose: 'gesture', expression: 'stressed', flip: false }); player(ctx, 2600, 1840, { pose: 'gesture', expression: 'surprised', flip: true });
}

function yards(ctx: PaintCtx) {
  for (const [i, [a, b]] of ([[[380, 420], [820, 420]], [[360, 280], [840, 280]], [[1080, 450], [1560, 450]], [[1100, 290], [1840, 290]], [[1620, 470], [1900, 470]], [[2080, 430], [2620, 430]], [[2100, 270], [2700, 270]], [[150, 700], [150, 1200]], [[150, 1340], [150, 1880]], [[-40, 800], [-40, 1320]], [[-30, 1450], [-30, 2000]]] as const).entries()) washingLine(ctx, a, b, i);
  // Joke: the enormous bra doubles as a hammock
  ctx.prop(depth(1420, 160) + 80, g => { const a = P(1160, 160, 130), b = P(1660, 160, 130), m = P(1410, 160, 90); line(g, P(1160, 160), a, walnut, 8); line(g, P(1660, 160), b, walnut, 8); for (const [s, e] of [[a, m], [m, b]]) { g.moveTo(s.x, s.y).bezierCurveTo(s.x + 10, s.y + 92, e.x - 20, e.y + 78, e.x, e.y).closePath().fill(0xe2759b).stroke(ink); for (let k = 1; k < 7; k++) { const x = s.x + (e.x - s.x) * k / 7, y = s.y + (e.y - s.y) * k / 7; g.circle(x, y + 3, 5).fill(ivory).stroke(fine); } } });
  player(ctx, 1340, 220, { pose: 'gesture', expression: 'surprised', flip: false }); player(ctx, 1500, 230, { pose: 'phone', expression: 'amused', flip: true });
  for (const [i, [u0, v0, u1, v1, wall, roof]] of ([[300, -640, 860, -160, 0xd99a86, 0x6d7d88], [1040, -640, 1540, -160, 0xe5d1a1, 0x7f6c62], [1720, -640, 2240, -160, 0xa9c4c4, 0x6d7d88], [2400, -640, 2880, -160, 0xd9a868, 0x7f6c62],
    [-640, 560, -200, 1020, 0xe5d1a1, 0x6d7d88], [-640, 1140, -200, 1600, 0xc98a78, 0x7f6c62], [-640, 1720, -200, 2180, 0xa9c4b4, 0x6d7d88]] as const).entries()) house(ctx, { u0, v0, u1, v1 }, wall, roof, i);
  for (const [u, v, s] of [[980, 60, 84], [1980, 80, 88], [2860, 320, 84], [60, 2120, 86], [200, 470, 80], [2700, 40, 80], [200, 100, 88]]) tree(ctx, u, v, s, 0x7fae6b, u % 2);
}

function street(ctx: PaintCtx) {
  for (let i = 0; i < 14; i++) { const u = 1340 + (i * 91) % 330, v = 2120 + i * 27; ctx.prop(depth(u, v) + 3, g => foam(g, [[u, v, 26 + (i * 5) % 14], [u + 27, v + 8, 20], [u - 24, v + 12, 18]], 7)); }
  player(ctx, 1460, 2240, { pose: 'gesture', expression: 'surprised', flip: false }); player(ctx, 1610, 2330, { pose: 'gesture', expression: 'amused', flip: true });
  signBoard(ctx, 1760, 2160, 140, 'FOAM PARTY? NO.', tomato, ivory);
  // Joke: towels only
  signBoard(ctx, 900, 2170, 150, 'WEARING IT ALL: 40 MINS', 0x6d6fb5, ivory);
  for (const [i, u] of [960, 1030, 1100, 1170].entries()) { player(ctx, u, 2230 + (i % 2) * 24, { pose: 'stand', expression: 'annoyed', flip: i % 2 > 0 }); ctx.prop(depth(u, 2230 + (i % 2) * 24) + 5, g => { const p = P(u, 2230 + (i % 2) * 24, 14); g.poly([p.x - 19, p.y - 34, p.x + 19, p.y - 34, p.x + 23, p.y - 2, p.x - 23, p.y - 2]).fill([tomato, sky, butter, pink][i]).stroke(fine); for (const y of [-26, -10]) g.rect(p.x - 20, p.y + y, 40, 4).fill(ivory); }); }
  for (const [u, v] of [[340, 2230], [560, 2260], [780, 2370], [2260, 2230], [2480, 2260], [2700, 2230], [2130, 2380], [2380, 2430], [2640, 2440]]) roundTable(ctx, u, v, { seat: [tomato, mint, butter][u % 3], laid: u > 2000 ? 'brunch' : 'drinks', umbrella: u % 4 ? undefined : [coral, aqua][(u / 20 | 0) % 2] });
  // Bus stop
  ctx.fixture({ u0: 1860, v0: 2590, u1: 2160, v1: 2690 }, g => { for (const [u, v] of [[1864, 2594], [2148, 2594]]) box(g, u, v, 8, 8, 128, slate); box(g, 1874, 2612, 270, 26, 30, oak); wallQuad(g, 'A', 2602, 1872, 2148, 34, 118, 0xbfe0e2, .7); box(g, 1852, 2584, 316, 112, 9, tomato, 128); });
  plaque(ctx, 'BUS: LOL', 'A', 2697, 1880, 2130, 134, tomato, ivory, 18); lineUp(ctx, [[1830, 2730], [2360, 2730]], 48);
  parked(ctx, [[-200, 2820, 'hatch', 0xd9654f], [160, 2970, 'van', 0x5aa09c], [560, 2830, 'estate', 0xe7b04a], [860, 2980, 'hatch', 0x9b7fb8], [1620, 2830, 'bus', 0xcc4a42], [2100, 2980, 'camper', 0x8cc3ae], [2520, 2830, 'hatch', 0xf0dfc0], [2860, 2980, 'hatch', 0x6f8fc0]]);
  // Narrowboats with washing on the roof
  for (const [i, v] of [120, 760, 1400, 2040].entries()) ctx.structure({ u0: 3150, v0: v, u1: 3290, v1: v + 520 }, 'v', (g, { from, to, index, count }) => {
    const c = [0x2f6f73, 0xb8453e, 0x4c5f9a, 0x3f7a4c][i]; box(g, 3150, from, 140, to - from, 26, shade(c, .7)); if (index > 0 && index < count - 1) { box(g, 3166, from, 108, to - from, 46, c, 26); box(g, 3160, from, 120, to - from, 5, ivory, 72); const p = P(3274.6, (from + to) / 2, 50); g.ellipse(p.x, p.y, 12, 14).fill(gold).stroke(fine).ellipse(p.x, p.y, 8, 10).fill(0xa9d3dc).stroke(fine); if (index % 2) box(g, 3190, from + 20, 50, 40, 12, [pink, butter, sky][(i + index) % 3], 77); else drum(g, 3216, (from + to) / 2, 13, 14, 0xb9855a, 77); } else drum(g, 3220, (from + to) / 2, 9, 34, walnut, 26);
  });
  for (const [i, v] of [300, 940, 1580, 2220].entries()) player(ctx, 3010, v, { pose: i % 2 ? 'phone' : 'gesture', flip: false });
  for (const [u, v, s] of [[2900, 2560, 80], [420, 2700, 80], [1060, 2700, 78], [2940, 1100, 76], [2940, 1780, 78], [3570, 500, 90], [3560, 1100, 88], [3570, 1700, 90], [500, 3260, 90], [1200, 3280, 86], [1900, 3260, 90], [2500, 3240, 86]]) tree(ctx, u, v, s, [0x7fae6b, 0x92b56a][Math.round(u / 10) % 2], v % 2);
  for (const [u, v] of [[740, 2750], [1700, 2750], [2480, 2750], [2980, 800], [2980, 1500]]) ctx.fixture(ellipseFootprint(u, v, 14, 14), g => lamp(g, u, v, 156));
  for (const [i, v] of [2420, 2490, 2560].entries()) bicycle(ctx, 200, v, [tomato, sky, gold][i]);
  for (const [u, v] of [[2220, 2120], [700, 2150], [2900, 2060], [1240, 2620]]) object(ctx, u, v, 36, 41, g => refuseBin(g, u, v, slate));
  for (const [u, v] of [[1700, 2420], [640, 2520], [2900, 1420]]) looseDog(ctx, u, v);
  void plane; void suds;
}

function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[1560, 1010, 2], [2000, 930, 3], [1620, 800, 3], [1160, 880, 2], [1580, 1900, 2], [1230, 1680, 2], [2360, 1100, 2], [2430, 1960, 2], [480, 2420, 3], [900, 2540, 4], [1500, 2560, 3], [1640, 2660, 2], [2300, 2590, 3], [2580, 2610, 3], [2800, 2400, 3], [2900, 700, 3], [2900, 1240, 2], [2900, 1640, 3], [660, 480, 2], [1880, 180, 3], [2380, 540, 2], [210, 1040, 2], [200, 1560, 3]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [
    [800, 720, 2140, 960, 13, 3, 0, ['walk', 'carry', 'phone']], [850, 1420, 1240, 1920, 5, 4, 0, ['walk', 'carry']], [1680, 1450, 2140, 2060, 5, 5, 0, ['walk', 'phone', 'carry']],
    [430, 720, 740, 1720, 3, 8, 0, ['carry', 'walk', 'phone']], [2190, 1040, 2780, 2060, 5, 7, 0, ['walk', 'phone', 'gesture']],
    [80, 2110, 2960, 2770, 21, 8, 0, ['walk', 'carry', 'phone', 'gesture']], [2830, 280, 3030, 2080, 2, 14, 0, ['walk', 'phone', 'carry']],
    [300, 180, 2780, 590, 16, 3, 0, ['carry', 'walk', 'gesture']], [30, 600, 280, 2080, 3, 11, 0, ['carry', 'walk']], [150, 3140, 2700, 3360, 19, 3, 0, ['walk', 'walkAway', 'phone']], [1210, 2820, 1440, 3090, 3, 3, 0, ['walk']], [3510, 380, 3680, 1950, 2, 12, 0, ['walk', 'phone']],
  ]);
}

export function launderetteBlueprint(): SceneBlueprint {
  return {
    id: 'launderette', biome: 'launderette', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [shell, cleaners, launderette, kebabs, yards, street, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return v < 560 || (u < 260 && v < 2500) ? 0xacca8a : v > 2790 && v < 3110 ? road : u > 780 && u < 2160 && v > 620 && v < 2080 ? 0xc3dedd : paving; },
    targetTint: 0xf4fbfb, camouflageCount: 38, crowdIntensity: 0,
    crowdConfig: { minPerSector: 0, maxCharacters: 660, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['carry', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('launderette', { u: 1560, v: 1500, z: 31 }, [{ u: 1070, v: 1320, z: 114 }, { u: 2470, v: 890, z: 92 }, { u: 3216, v: 1020, z: 108 }], [{ u: 640, v: 1790, z: 92 }, { u: 1180, v: 1040, z: 112 }, { u: 1850, v: 1575, z: 100 }], 0xb0906b),
  };
}
