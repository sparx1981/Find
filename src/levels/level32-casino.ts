import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, unproject } from '../engine/iso';
import { ellipseFootprint, floorBoundary } from '../engine/spatial';
import { box, drum, fine, gold, ink, ivory, line, navy } from './iso-fittings';
import { object, signBoard, sofa, sofaSize } from './moving-props';
import { raisedDeck, stairs } from './public-interiors';
import { distributeCast, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { chat, floorLitter, hang, lineUp, longTable, lowWall, oak, plaque, player, pottedPlant, roundTable, serviceCounter, sky, slate, stall, stool, tillPoint, tomato, venueWall, walnut } from './venue-kit';
import { carpet, crossing, parked, roadway } from './venue-props';
import { faceDown, gateway, sculpture } from './venue-attractions';
import { bottles, building, cardTable, cocktails, glitterBall, performer, plum, rouletteTable, slotMachine, sleeperBench, tat, taxi } from './venue-nightlife';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const ruby = 0xa62e42, wine = 0x6e2036, brass = 0xe5b64a, baize = 0x2f8a5c, midnight = 0x2f3f6e, paving = 0xc9c2cf;
const chips = [tomato, midnight, baize, brass, 0x8a5aa8, 0xe07b39, sky];

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics()); tiledDeck(g, { u0: -1300, v0: -1300, u1: 4700, v1: 4700 }, -2, paving, 84);
  tiledDeck(g, { u0: 180, v0: 180, u1: 2960, v1: 2420 }, .5, 0xe8d6b4, 66); carpet(g, { u0: 640, v0: 560, u1: 2300, v1: 1960 }, ruby, 60); carpet(g, { u0: 2380, v0: 180, u1: 2960, v1: 1080 }, plum, 54); carpet(g, { u0: 180, v0: 1360, u1: 600, v1: 2420 }, midnight, 54);
  // Swirly carpet, chosen so nobody can find the exit
  for (let i = 0; i < 118; i++) { const p = P(690 + (i * 283) % 1580, 610 + (i * 197) % 1320), c = [brass, 0xd45a68, 0x7c1f33][i % 3]; g.moveTo(p.x - 18, p.y).bezierCurveTo(p.x - 18, p.y - 14, p.x + 6, p.y - 14, p.x + 4, p.y).bezierCurveTo(p.x + 2, p.y + 9, p.x - 10, p.y + 6, p.x - 6, p.y).stroke({ color: c, width: 2.6 }); }
  roadway(g, { u0: -1300, v0: 2760, u1: 4700, v1: 3060 }, 0x7d8290, 0xe6dfd0); crossing(g, 900, 2770, 250, 280, 'u'); isoFloor(g, 1380, 2420, 250, 334, ruby); isoFloor(g, 1396, 2420, 218, 334, 0xc23b50, 1, false);
  floorLitter(g, { u0: 200, v0: 200, u1: 2940, v1: 2400 }, 260, [ivory, brass, tomato, sky], 9); floorLitter(g, { u0: 100, v0: 2440, u1: 2900, v1: 2740 }, 90, [ivory, brass], 4);
}

function shell(ctx: PaintCtx) {
  venueWall(ctx, 'A', 180, 180, 2380, 214, 0xc9485a, wine, 'panel'); venueWall(ctx, 'A', 180, 2380, 2960, 214, 0x9a78bb, plum, 'stripe'); venueWall(ctx, 'B', 180, 180, 1360, 214, 0xc9485a, wine, 'panel'); venueWall(ctx, 'B', 180, 1360, 2420, 214, 0x6379ab, midnight, 'stripe');
  for (const [a, b] of [[180, 480], [820, 1080]] as const) lowWall(ctx, 'v', 2370, a, b, 62, plum); lowWall(ctx, 'u', 1080, 2370, 2960, 62, plum); lowWall(ctx, 'u', 1354, 180, 360, 62, midnight); for (const [a, b] of [[1500, 1720], [2000, 2420]] as const) lowWall(ctx, 'v', 606, a, b, 62, midnight);
  for (const [a, b] of [[180, 1300], [1700, 2976]] as const) lowWall(ctx, 'u', 2420, a, b, 44, wine, true); lowWall(ctx, 'v', 2960, 180, 2420, 44, wine, true); gateway(ctx, 'A', 2420, 1330, 1680, 'LAST CHANCE CASINO', wine, brass);
}

function slots(ctx: PaintCtx) {
  plaque(ctx, 'SLOTS: SO CLOSE EVERY TIME', 'A', 180, 260, 1240, 198, wine, brass, 40); for (let i = 0; i < 13; i++) { slotMachine(ctx, 220 + i * 78, 200, 'v', chips[i % 7], ['7', '£', '♥'][i % 3]); if (i % 3 !== 1) { ctx.prop(depth(256 + i * 78, 325), g => stool(g, 256 + i * 78, 325, chips[(i + 2) % 7], 40)); player(ctx, 256 + i * 78, 350, { pose: 'walkAway', flip: i % 2 === 0, expression: 'focused' }); } }
  for (let i = 0; i < 9; i++) slotMachine(ctx, 200, 420 + i * 78, 'u', chips[(i + 3) % 7], ['♥', '7', '£'][i % 3]); for (const [i, v] of [470, 625, 780, 940, 1060].entries()) player(ctx, 330, v, { pose: i % 2 ? 'gesture' : 'phone', flip: true, expression: i % 2 ? 'surprised' : 'focused' });
  // Barbara has not moved since Tuesday
  signBoard(ctx, 470, 470, 122, 'BARBARA, SINCE TUESDAY', brass, wine); object(ctx, 440, 540, 44, 60, g => { box(g, 440, 540, 44, 60, 26, oak); for (let i = 0; i < 5; i++) drum(g, 452 + i % 2 * 20, 552 + i * 9, 6, 13, i % 2 ? ivory : sky, 26); }); signBoard(ctx, 420, 900, 118, 'THIS ONE’S WARM. HANDS OFF', tomato, ivory);
}

function tables(ctx: PaintCtx) {
  for (const [i, [u, v]] of [[760, 700], [1240, 720], [1740, 700], [820, 1240], [1720, 1260], [1060, 1690], [1620, 1720]].entries()) {
    rouletteTable(ctx, u, v, i % 2 ? midnight : baize, i); const lookers = [[40, -34], [130, -38], [215, -30], [50, 158], [150, 166], [290, 60], [-34, 60]];
    for (const [k, [a, b]] of lookers.entries()) player(ctx, u + a, v + b, { pose: k % 3 === 1 ? 'gesture' : k % 3 ? 'carry' : 'stand', flip: k === 5 || (i + k) % 4 === 0, expression: (['stressed', 'surprised', 'focused', 'annoyed'] as const)[(i + k) % 4] });
  }
  for (const [i, [u, v]] of [[1140, 1020], [1480, 1010], [1900, 1010], [700, 1500], [1360, 1480], [2060, 1500], [1940, 1840]].entries()) { cardTable(ctx, u, v, i % 2 ? ruby : baize, i); for (const [k, [a, b]] of [[36, 136], [100, 144], [160, 128], [86, -30]].entries()) player(ctx, u + a, v + b, { pose: k === 3 ? 'gesture' : 'carry', flip: k === 2, expression: k === 3 ? 'detached' : 'focused' }); }
  // Everything he owns is on the table, including the trousers. He wears a barrel.
  object(ctx, 1080, 1360, 56, 56, g => { const p = P(1108, 1388); for (const s of [-1, 1]) { line(g, { x: p.x + s * 9, y: p.y - 30 }, { x: p.x + s * 9, y: p.y + 2 }, 0x26201e, 13); line(g, { x: p.x + s * 9, y: p.y - 30 }, { x: p.x + s * 9, y: p.y }, 0xe0ab84, 8.5); g.ellipse(p.x + s * 11, p.y + 4, 11, 6).fill(navy).stroke(fine); } g.moveTo(p.x - 24, p.y - 82).quadraticCurveTo(p.x - 38, p.y - 50, p.x - 24, p.y - 20).lineTo(p.x + 24, p.y - 20).quadraticCurveTo(p.x + 38, p.y - 50, p.x + 24, p.y - 82).closePath().fill(oak).stroke(ink); for (const y of [-70, -34]) g.moveTo(p.x - 31, p.y + y).quadraticCurveTo(p.x, p.y + y + 9, p.x + 31, p.y + y).stroke({ color: slate, width: 5 }); for (const x of [-11, 11]) line(g, { x: p.x + x, y: p.y - 80 }, { x: p.x + x, y: p.y - 24 }, walnut, 2); for (const s of [-1, 1]) line(g, { x: p.x + s * 17, y: p.y - 82 }, { x: p.x + s * 9, y: p.y - 104 }, walnut, 5); g.circle(p.x, p.y - 112, 16).fill(0xe0ab84).stroke(ink).moveTo(p.x - 6, p.y - 102).quadraticCurveTo(p.x, p.y - 108, p.x + 6, p.y - 102).stroke(fine); for (const x of [-6, 6]) g.circle(p.x + x, p.y - 114, 2.4).fill(navy); g.moveTo(p.x - 16, p.y - 116).arc(p.x, p.y - 114, 16.5, Math.PI, 0).lineTo(p.x + 9, p.y - 122).lineTo(p.x - 9, p.y - 122).closePath().fill(walnut).stroke(fine); }); signBoard(ctx, 1160, 1410, 120, 'TROUSERS ON RED', brass, wine);
  glitterBall(ctx, 1470, 1250, 380, 40); signBoard(ctx, 1560, 620, 118, 'ALL IN (GARY’S HOUSE)', brass, wine); signBoard(ctx, 2170, 1200, 118, 'COUNTING CARDS? COUNT TEETH', tomato, ivory); faceDown(ctx, 700, 1080, ruby);
}

function fountain(ctx: PaintCtx) {
  ctx.fixture(ellipseFootprint(1390, 1290, 100, 100), g => { drum(g, 1390, 1290, 100, 26, ivory); const p = P(1390, 1290, 27); g.ellipse(p.x, p.y, 78, 39).fill(0x66c8df).stroke(fine); for (let i = 0; i < 14; i++) g.ellipse(p.x - 52 + (i * 37) % 104, p.y - 16 + (i * 11) % 32, 5, 3).fill(brass).stroke({ ...fine, width: 1 }); drum(g, 1390, 1290, 17, 58, ivory, 27); drum(g, 1390, 1290, 40, 9, brass, 85); const q = P(1390, 1290, 94); for (let i = 0; i < 9; i++) { const a = -Math.PI * (i + .5) / 9; g.moveTo(q.x, q.y).quadraticCurveTo(q.x + Math.cos(a) * 30, q.y - 58, q.x + Math.cos(a) * 58, q.y + 34).stroke({ color: i % 2 ? 0xa9e3ee : 0xffffff, width: 4 }); } }); player(ctx, 1290, 1350, { pose: 'walkAway', flip: false, expression: 'focused' }); signBoard(ctx, 1260, 1180, 112, 'WISHES NON-REFUNDABLE', midnight, brass);
}

function vip(ctx: PaintCtx) {
  plaque(ctx, 'HIGH ROLLERS & HIGHER HAIR', 'A', 180, 2420, 2930, 198, plum, brass, 32); raisedDeck(ctx, { u0: 2560, v0: 210, u1: 2930, v1: 480 }, 40, plum, 6); stairs(ctx, 2690, 480, 100, 64, 40, 0, 4); for (const [i, u] of [2620, 2720, 2830].entries()) performer(ctx, u, 330 + i % 2 * 50, 40, i === 1 ? 'gesture' : 'carry', 'detached', i > 1);
  for (const [i, u] of [2410, 2500].entries()) hang(ctx, 'A', 180, u, 76, 80, 88, i ? 'mirror' : 'frame', chips[i], gold); for (const [i, [u, v]] of [[2440, 600], [2700, 600], [2440, 830], [2700, 830]].entries()) { const { w, d } = sofaSize; object(ctx, u, v, w, d, g => sofa(g, u, v, chips[i + 3])); for (const k of [38, 98]) seatGuest(ctx, u + 42, v + k, 42, 'right', depth(u + w, v + d) + 3); roundTable(ctx, u + 160, v + 74, { laid: 'drinks', seat: chips[i], top: ivory, seed: i, guests: 1 }); }
  signBoard(ctx, 2400, 1010, 118, 'NO ENTRY: YOU LOOK SKINT', brass, plum);
}

function bar(ctx: PaintCtx) {
  plaque(ctx, 'THE CONSOLATION BAR', 'B', 180, 1420, 2360, 198, midnight, brass, 40); for (const [i, v] of [1400, 1560, 1720, 1880, 2040, 2200].entries()) hang(ctx, 'B', 180, v, 130, 74, 94, i === 2 ? 'mirror' : 'shelf', chips[i]);
  serviceCounter(ctx, 290, 1420, 860, 'v', midnight, brass, (g, u, v, z, i) => i % 6 === 5 ? tillPoint(g, u, v, z) : i % 2 ? bottles(g, u, v, z, i) : cocktails(g, u, v, z, i)); for (const v of [1520, 1760, 2040, 2210]) player(ctx, 245, v, { pose: 'carry', flip: false, expression: 'detached' }); for (const [i, v] of [1470, 1580, 1690, 1810, 1930, 2050, 2160, 2250].entries()) { ctx.prop(depth(406, v), g => stool(g, 406, v, chips[i % 7], 44)); if (i % 4 !== 2) seatGuest(ctx, 406, v, 50, i % 2 ? 'left' : 'right', depth(406, v) + 2); } signBoard(ctx, 480, 2300, 120, 'DRINKS FREE. REGRET EXTRA.', midnight, brass);
  // Cash cage and three cash machines taking a sympathetic tone
  serviceCounter(ctx, 2440, 1240, 440, 'u', wine, brass, (g, u, v, z, i) => { if (i % 2) for (const [k, c] of [tomato, midnight, baize].entries()) drum(g, u - 13 + k * 13, v, 6, 8 + (i * 5 + k * 7) % 20, c, z); else { box(g, u - 13, v - 9, 26, 18, 8 + i % 3 * 6, 0x7fb58c, z); } }); plaque(ctx, 'CASHIER: PLEASE STOP CRYING', 'A', 1309, 2460, 2860, 34, wine, brass, 25); for (const u of [2520, 2760]) player(ctx, u, 1205, { pose: 'gesture', flip: u > 2600, expression: 'detached' }); lineUp(ctx, [[2460, 1370], [2900, 1380], [2900, 1460], [2460, 1460]], 50);
  for (const [i, v] of [1560, 1660, 1760].entries()) { object(ctx, 2860, v, 56, 66, g => { box(g, 2860, v, 56, 66, 112, [midnight, baize, tomato][i]); const q = P(2888, v + 67, 78); g.roundRect(q.x - 18, q.y - 16, 36, 25, 3).fill(0x9fe0c8).stroke(ink).rect(q.x - 12, q.y + 18, 24, 6).fill(navy); }); player(ctx, 2790, v + 50, { pose: 'gesture', flip: false, expression: 'stressed' }); } signBoard(ctx, 2700, 1880, 122, 'CASH POINT(LESS)', tomato, ivory);
  for (const [i, [u, v]] of [[2420, 1640], [2600, 1740], [2430, 1920], [2650, 2020], [2830, 2160], [2440, 2200], [2660, 2280], [760, 2100], [1000, 2160], [1800, 2140], [2040, 2200], [2200, 2060], [1240, 2100]].entries()) roundTable(ctx, u, v, { laid: i % 2 ? 'drinks' : 'cards', seat: chips[i % 7], top: i % 3 ? walnut : oak, seed: i + 20 });
  serviceCounter(ctx, 1560, 2060, 170, 'u', plum, ivory, tat); signBoard(ctx, 1500, 2200, 118, 'COATS (YOU’LL NEED IT BACK)', plum, brass); object(ctx, 1200, 2230, 110, 90, g => { box(g, 1200, 2230, 110, 90, 22, ivory); }); sculpture(ctx, 1254, 2274, 'bust'); for (const [i, u] of [1330, 1480, 1630, 1780, 1930, 2080, 2230].entries()) hang(ctx, 'A', 180, u, 100, 84, 86, i % 2 ? 'frame' : 'poster', chips[i], brass);
  for (const [u, v] of [[640, 520], [2330, 540], [2330, 1160], [2910, 1130], [2910, 2370], [660, 2360], [1300, 2370], [1740, 2370]] as const) pottedPlant(ctx, u, v, 1.1, brass);
}

function street(ctx: PaintCtx) {
  for (const [i, [u, v, sign]] of ([[120, 3180, 'PAWNSHOP: BACK SO SOON?'], [600, 3180, 'WEDDING RINGS BOUGHT'], [1080, 3180, 'LOANS: ASK FOR KNEECAPS'], [1560, 3180, 'SAUSAGE & MASH & TEARS'], [2040, 3180, 'BUS HOME: £2'], [360, 3660, 'BEDSITS'], [840, 3660, 'LOTTERY SHOP']] as const).entries()) building(ctx, { rect: { u0: u, v0: v, u1: u + 390, v1: v + 300 }, h: i % 2 ? 150 : 232, wall: [0xead9bd, 0xd6dce8, 0xe7d1d6, 0xd6e4da][i % 4], roof: chips[(i + 1) % 7], sign, plate: chips[(i + 3) % 7], ink: (i + 3) % 7 === 3 ? navy : ivory, upstairs: i % 2 === 0 });
  for (const [i, u] of [-80, 180, 440, 1720, 1980, 2240].entries()) taxi(ctx, u, 2790, i % 2 ? 0x33363f : undefined); parked(ctx, [[620, 2940, 'hatch', tomato], [1500, 2940, 'van', plum], [2200, 2940, 'estate', sky], [2560, 2790, 'bus', ruby]]);
  // A loan shark. An actual one.
  stall(ctx, 1840, 2520, 190, 'LOAN SHARK', midnight, tat); ctx.prop(depth(1930, 2600) + 250, g => { const p = P(1880, 2520, 62); g.moveTo(p.x - 26, p.y).quadraticCurveTo(p.x - 32, p.y - 66, p.x + 4, p.y - 74).quadraticCurveTo(p.x + 40, p.y - 58, p.x + 32, p.y).closePath().fill(0x7f97a6).stroke(ink).moveTo(p.x - 4, p.y).quadraticCurveTo(p.x + 2, p.y - 40, p.x + 26, p.y - 46).quadraticCurveTo(p.x + 34, p.y - 20, p.x + 30, p.y).closePath().fill(ivory).stroke(fine).circle(p.x + 8, p.y - 52, 3.5).fill(navy); for (let i = 0; i < 4; i++) g.poly([p.x + 6 + i * 6, p.y - 34 - i * 2, p.x + 12 + i * 6, p.y - 36 - i * 2, p.x + 9 + i * 6, p.y - 26 - i * 2]).fill(0xffffff).stroke({ ...fine, width: 1 }); g.poly([p.x + 2, p.y - 10, p.x + 16, p.y - 10, p.x + 9, p.y + 2]).fill(tomato).stroke(fine); }); lineUp(ctx, [[1840, 2680], [2300, 2690]], 50);
  for (const [i, [u, v]] of [[3060, 420], [3060, 820], [3060, 1240], [3060, 1660], [3060, 2080]].entries()) longTable(ctx, u + 60, v, 170, 'v', { laid: 'drinks', bench: chips[i], top: oak }); for (const [i, v] of [300, 700, 1100, 1500, 1900].entries()) building(ctx, { rect: { u0: 3380, v0: v, u1: 3680, v1: v + 300 }, h: 150, wall: [0xead9bd, 0xd6dce8, 0xe7d1d6][i % 3], roof: chips[i], sign: ['HOTEL: BY THE HOUR', 'WEDDING CHAPEL', 'DIVORCE CHAPEL', 'ELVIS REPAIRS', 'BARBER: CLOSE SHAVES'][i], plate: chips[(i + 1) % 7] });
  sleeperBench(ctx, 700, 2560, tomato); sleeperBench(ctx, 2500, 2560, baize); faceDown(ctx, 320, 2580, midnight); signBoard(ctx, 480, 2600, 118, 'I HAD A SYSTEM', tomato, ivory); signBoard(ctx, 1180, 2520, 122, 'TODAY’S WINNERS: 1 (THE HOUSE)', wine, brass);
  for (const [i, v] of [420, 840, 1260, 1680, 2100].entries()) building(ctx, { rect: { u0: -420, v0: v, u1: -120, v1: v + 310 }, h: i % 2 ? 150 : 232, wall: [0xd6dce8, 0xe7d1d6, 0xead9bd][i % 3], roof: chips[(i + 4) % 7], sign: ['SHOWGIRLS: SHY', 'MAGIC (HE VANISHED)', 'ODDS & SODS', 'BUFFET: BRAVE IT', 'CAR PARK: £40'][i], plate: chips[i], ink: i === 3 ? navy : ivory }); for (const [i, u] of [700, 1120, 1540, 1960, 2380].entries()) building(ctx, { rect: { u0: u, v0: -420, u1: u + 320, v1: -120 }, h: i % 2 ? 232 : 150, wall: [0xe7d1d6, 0xead9bd, 0xd6dce8][i % 3], roof: chips[(i + 2) % 7], sign: ['NAILS & WAILS', 'NEON REPAIRS', 'STEAKS & MISTAKES', 'TIGER RENTAL', 'WIGS'][i], plate: chips[(i + 5) % 7] });
}

function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[560, 420, 2], [1160, 450, 3], [1600, 440, 4], [2060, 450, 3], [1600, 1240, 2], [2180, 1760, 3], [2300, 1420, 3], [900, 1960, 3], [1450, 2280, 4], [2100, 2320, 3], [1100, 2620, 4], [2700, 2660, 3], [120, 2560, 3], [3100, 640, 3], [3100, 1480, 3], [3100, 2300, 4], [60, 700, 3], [60, 1500, 3], [1000, 50, 3], [1800, 60, 3]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [[580, 420, 2340, 560, 15, 2, 0, ['walk', 'carry', 'phone', 'gesture']], [420, 420, 640, 1340, 2, 10, 0, ['walk', 'carry', 'phone']], [660, 580, 2290, 1950, 11, 9, 0, ['walk', 'carry', 'gesture', 'phone']], [640, 1980, 2930, 2390, 18, 4, 0, ['walk', 'gesture', 'carry']], [2340, 1390, 2920, 1980, 5, 5, 0, ['walk', 'gesture', 'phone']], [460, 1420, 600, 2380, 1, 9, 0, ['walk', 'carry']], [2390, 480, 2930, 1050, 4, 3, 0, ['walk', 'carry']], [60, 2450, 2960, 2740, 24, 3, 0, ['walk', 'phone', 'gesture']], [2990, 220, 3340, 2700, 4, 18, 0, ['walk', 'phone', 'carry']], [-90, 380, 150, 2500, 2, 15, 0, ['walk', 'phone']], [360, -90, 2900, 150, 18, 2, 0, ['walk', 'phone']], [100, 3080, 2500, 3160, 18, 1, 0, ['walk', 'phone']], [2480, 3100, 2900, 3500, 3, 3, 0, ['walk']]], ['stressed', 'annoyed', 'focused', 'surprised']);
}

export function casinoBlueprint(): SceneBlueprint {
  return {
    id: 'casino', biome: 'casino', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [shell, slots, tables, fountain, vip, bar, street, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return v > 2760 && v < 3060 ? 0x7d8290 : u > 640 && u < 2300 && v > 560 && v < 1960 ? ruby : u > 180 && u < 2960 && v > 180 && v < 2420 ? 0xe8d6b4 : paving; },
    targetTint: 0xfdf6ee, camouflageCount: 40, crowdIntensity: 0, pigeonWidth: 67,
    crowdConfig: { minPerSector: 0, maxCharacters: 680, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['carry', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('casino', { u: 2290, v: 2260, z: 31 }, [{ u: 2640, v: 1274, z: 66 }, { u: 324, v: 1900, z: 66 }, { u: 2040, v: 2200, z: 47 }], [{ u: 2800, v: 1274, z: 66 }, { u: 324, v: 2120, z: 66 }, { u: 2600, v: 1740, z: 47 }], 0xe0b65c),
  };
}
