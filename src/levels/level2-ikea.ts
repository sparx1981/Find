import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, shade, unproject, wallQuad } from '../engine/iso';
import { ellipseFootprint, floorBoundary } from '../engine/spatial';
import { queueRails } from './black-friday-props';
import { box, drum, fine, gold, ink, ivory, lamp, line, navy, plane } from './iso-fittings';
import { carton, chair, dresser, floorLamp, lampStand, mirror, object, refuseBin, rolledRug, signBoard, sofa, sofaSize } from './moving-props';
import { tree } from './outdoor-details';
import { distributeCast, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import type { PaintCtx, SceneBlueprint } from './schema';
import { butter, chat, floorLitter, hang, leaf, lineUp, longTable, lowWall, mint, namedHunt, oak, pink, plaque, player, pottedPlant, roundTable, serviceCounter, sky, slate, steel, tillPoint, tomato, venueWall, walnut } from './venue-kit';
import { ballPit, bath, doubleBed, flatTrolley, palletRack, toiletPan } from './venue-landmarks';
import { backlot, carpet, checker, crossing, parked } from './venue-props';

const world = { width: 4096, height: 2732 };
const blue = 0x1f63ab, yellow = 0xf8cf33, tarmac = 0x99a3a8, card = [0xd6a56b, 0xc99659, 0xe0b67f, 0xb98a55];

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  isoFloor(g, -1300, -1300, 5900, 5900, tarmac);
  for (let u = -300; u < 3400; u += 146) isoFloor(g, u, 2760, 6, 250, ivory, 1, false);
  for (let u = -300; u < 3400; u += 146) isoFloor(g, u, 3190, 6, 250, ivory, 1, false);
  for (let v = 0; v < 2700; v += 146) isoFloor(g, 3150, v, 260, 6, ivory, 1, false);
  crossing(g, 1330, 2560, 260, 190, 'u');
  for (let i = 0; i < 40; i++) { const u = -300 + (i * 311) % 3900, v = 2780 + (i * 97) % 640, p = P(u, v); line(g, p, { x: p.x + 28, y: p.y + (i % 5) - 2 }, shade(tarmac, .84), 1.6); }
  tiledDeck(g, { u0: 240, v0: 240, u1: 2920, v1: 2440 }, .4, 0xdfe4e6, 74);
  // Every showroom has its own floor
  for (const [r, c, k] of [[[240, 240, 780, 820], 0xf2bccb, 1], [[800, 240, 1340, 820], 0xd3a470, 0], [[1360, 240, 1880, 820], 0xf4e6bd, 2], [[1900, 240, 2400, 820], 0xb9dce3, 2], [[2420, 240, 2920, 820], 0xc7dba9, 1], [[240, 1040, 700, 1700], 0xc3b0dc, 1]] as const) {
    const q = { u0: r[0], v0: r[1], u1: r[2], v1: r[3] }; if (k === 1) carpet(g, q, c); else if (k === 2) checker(g, q, c, shade(c, .86), 58); else tiledDeck(g, q, .6, c, 58);
  }
  checker(g, { u0: 240, v0: 1720, u1: 1180, v1: 2440 }, 0xf6ecd0, yellow, 66);
  tiledDeck(g, { u0: 1960, v0: 1040, u1: 2920, v1: 2440 }, .6, 0xc6ccd0, 80);
  // Arrows that never lead to the exit
  for (const [u, v, a] of [[420, 900, 0], [760, 900, 0], [1100, 900, 0], [1440, 900, 0], [1780, 900, 0], [2120, 900, 0], [2460, 900, 0], [800, 1160, 2], [800, 1400, 2], [1100, 1620, 1], [1860, 1300, 2], [1860, 1600, 2], [1860, 1960, 3], [1300, 2350, 1], [1620, 2350, 0]] as const) {
    const base = [[-52, -13], [16, -13], [16, -30], [56, 0], [16, 30], [16, 13], [-52, 13]], turn = ([x, y]: number[]) => a === 0 ? { u: u + x, v: v + y } : a === 1 ? { u: u - x, v: v + y } : a === 2 ? { u: u + y, v: v + x } : { u: u + y, v: v - x };
    plane(g, base.map(turn), yellow);
  }
  floorLitter(g, { u0: 260, v0: 850, u1: 2900, v1: 2430 }, 180, [yellow, blue, ivory, card[0], butter], 3);
}

function shell(ctx: PaintCtx) {
  for (const [a, b, c, t, k] of [[240, 790, 0xf5c9d4, 0xc7627f, 'stripe'], [790, 1350, 0xb9d3c0, 0x4f8a6b, 'panel'], [1350, 1890, 0xf4dd98, 0xcf9b35, 'tile'], [1890, 2410, 0xb8dfe6, 0x3b8ca0, 'tile'], [2410, 2920, 0xd9e6bd, 0x6d9a4c, 'stripe']] as const) venueWall(ctx, 'A', 240, a, b, 210, c, t, k);
  venueWall(ctx, 'B', 240, 240, 840, 210, 0xf5c9d4, 0xc7627f, 'stripe'); venueWall(ctx, 'B', 240, 840, 1710, 210, 0xd3c4e6, 0x7d66a8, 'panel'); venueWall(ctx, 'B', 240, 1710, 2440, 210, yellow, blue, 'tile');
  for (const u of [786, 1346, 1886, 2406]) lowWall(ctx, 'v', u, 240, 700, 78, ivory);
  for (const [a, b] of [[240, 460], [640, 700]] as const) lowWall(ctx, 'u', 1026, a, b, 58, 0x7d66a8); lowWall(ctx, 'u', 1706, 240, 960, 58, blue); lowWall(ctx, 'v', 1180, 1880, 2440, 58, blue);
  for (const [a, b] of [[240, 1290], [1610, 2936]] as const) lowWall(ctx, 'u', 2440, a, b, 46, blue, false); lowWall(ctx, 'v', 2920, 240, 2440, 46, blue, false);
  for (const u of [1280, 1610]) ctx.fixture({ u0: u, v0: 2436, u1: u + 22, v1: 2458 }, g => box(g, u, 2436, 22, 22, 160, blue));
  ctx.prop(depth(1640, 2470), g => box(g, 1254, 2424, 404, 54, 60, blue, 160)); plaque(ctx, 'BLÅ KRAP', 'A', 2479, 1290, 1620, 190, yellow, blue, 48);
}

function showrooms(ctx: PaintCtx) {
  for (const [t, a, b, c] of [['SLEEP: DREAM ON', 280, 640, 0xc7627f], ['LIVING: BARELY', 860, 1230, 0x4f8a6b], ['KITCHEN SINK DRAMA', 1400, 1790, 0xcf9b35], ['BÅTHRÖOM', 1980, 2300, 0x3b8ca0], ['GARDEN OF REGRET', 2425, 2590, 0x6d9a4c]] as const) plaque(ctx, t, 'A', 240, a, b, 192, c, ivory, 28);
  for (const [a, w, k, c] of [[300, 90, 'window', sky], [420, 90, 'frame', pink], [540, 100, 'shelf', tomato], [670, 90, 'mirror', gold], [830, 130, 'shelf', leaf], [1000, 90, 'frame', tomato], [1130, 130, 'window', sky], [1390, 130, 'shelf', tomato], [1560, 130, 'shelf', sky], [1730, 100, 'window', sky], [1930, 90, 'mirror', gold], [2060, 90, 'mirror', gold], [2200, 130, 'shelf', pink], [2460, 130, 'window', sky], [2640, 90, 'poster', leaf], [2770, 120, 'shelf', leaf]] as const) hang(ctx, 'A', 240, a, w, 78, 92, k, c);
  // Bedroom: two customers who are not buying it
  doubleBed(ctx, 330, 300, 0x5d79c0, 2); doubleBed(ctx, 560, 320, tomato); plaque(ctx, 'PLEASE DON’T TEST IT THAT HARD', 'B', 240, 300, 660, 192, 0xc7627f, ivory, 24);
  signBoard(ctx, 500, 420, 120, 'OCCUPIED. AGAIN.', tomato, ivory);
  for (const [u, v, p, f, e] of [[300, 560, 'gesture', false, 'surprised'], [400, 590, 'gesture', true, 'annoyed'], [520, 560, 'phone', true, 'amused']] as const) player(ctx, u, v, { pose: p, flip: f, expression: e });
  object(ctx, 270, 660, 80, 50, g => dresser(g, 270, 660, oak)); ctx.fixture(ellipseFootprint(720, 540, 14, 14), g => lampStand(g, 720, 540, gold)); object(ctx, 630, 640, 90, 24, g => mirror(g, 630, 640, 130, 80, gold));
  // Living room: marital discussion area
  for (const [i, [u, v]] of [[830, 380], [830, 580]].entries()) { ctx.fixture({ u0: u, v0: v, u1: u + sofaSize.w, v1: v + sofaSize.d }, g => sofa(g, u, v, [0x4f8a6b, tomato][i])); for (const b of [v + 44, v + 104]) seatGuest(ctx, u + 38, b, 39, 'right', depth(u + 38, b) + 48); }
  roundTable(ctx, 1060, 520, { laid: 'cards', guests: 0 }); object(ctx, 1170, 330, 130, 50, g => { box(g, 1170, 330, 130, 50, 34, walnut); box(g, 1180, 342, 110, 8, 70, navy, 34); wallQuad(g, 'A', 350.6, 1186, 1284, 40, 98, sky); });
  player(ctx, 1040, 650, { pose: 'gesture', expression: 'annoyed', flip: false }); player(ctx, 1140, 610, { pose: 'gesture', expression: 'annoyed', flip: true }); signBoard(ctx, 1220, 600, 130, 'IT’S OVER, GARY', 0x4f8a6b, ivory);
  for (const [u, v, c] of [[980, 320, tomato], [1290, 480, gold]] as const) floorLamp(ctx, u, v, c); pottedPlant(ctx, 940, 760, 1, blue);
  // Kitchen
  serviceCounter(ctx, 1380, 270, 470, 'u', 0xcf9b35, ivory, (g, u, v, z, i) => { if (i % 2) { drum(g, u, v, 15, 19, [steel, tomato][i % 4 > 1 ? 1 : 0], z); drum(g, u, v, 16, 3, slate, z + 19); } else drum(g, u, v, 14, 9, sky, z); }, 58, 60);
  object(ctx, 1500, 500, 210, 90, g => { box(g, 1500, 500, 210, 90, 54, blue); box(g, 1494, 494, 222, 102, 6, oak, 54); for (let i = 0; i < 4; i++) { const p = P(1530 + i * 48, 545, 60); g.ellipse(p.x, p.y, 17, 9).fill(ivory).stroke(fine).circle(p.x, p.y - 5, 6).fill([tomato, leaf, gold, 0x8a5cc7][i]).stroke(fine); } });
  for (const u of [1530, 1610, 1690]) object(ctx, u - 20, 630, 42, 42, g => chair(g, u - 20, 630, [tomato, sky, gold][(u / 80 | 0) % 3]));
  player(ctx, 1440, 520, { pose: 'carry', flip: false }); player(ctx, 1780, 520, { pose: 'gesture', flip: true, expression: 'surprised' });
  // Joke: the display toilet has a customer
  object(ctx, 1930, 280, 70, 140, g => bath(g, 1930, 280)); object(ctx, 2060, 290, 50, 60, g => toiletPan(g, 2086, 330));
  object(ctx, 2160, 300, 60, 70, g => toiletPan(g, 2190, 350)); seatGuest(ctx, 2190, 352, 34, 'right', depth(2190, 352) + 24); ctx.prop(depth(2190, 352) + 40, g => { const p = P(2190, 370, 32); g.poly([p.x - 20, p.y - 15, p.x + 1, p.y - 9, p.x + 21, p.y - 17, p.x + 20, p.y + 7, p.x, p.y + 13, p.x - 20, p.y + 7]).fill(ivory).stroke(ink); for (const y of [-6, 0]) { line(g, { x: p.x - 15, y: p.y + y }, { x: p.x - 4, y: p.y + y + 3 }, slate); line(g, { x: p.x + 5, y: p.y + y + 3 }, { x: p.x + 16, y: p.y + y - 1 }, slate); } });
  signBoard(ctx, 2300, 320, 130, 'DISPLAY ONLY!!', tomato, ivory); for (const [u, v, f] of [[2110, 500, false], [2240, 500, true], [2320, 520, true]] as const) player(ctx, u, v, { pose: u > 2300 ? 'phone' : 'gesture', expression: 'surprised', flip: f });
  for (const [i, u] of [1940, 2040, 2140].entries()) object(ctx, u, 640, 60, 46, g => { box(g, u, 640, 60, 46, 46, [sky, pink, mint][i]); const p = P(u + 30, 663, 47); g.ellipse(p.x, p.y, 18, 10).fill(ivory).stroke(fine); line(g, P(u + 30, 645, 47), P(u + 30, 645, 65), steel, 4); });
  // Garden set
  for (const [u, v] of [[2480, 320], [2590, 300], [2700, 330], [2820, 310], [2860, 420], [2470, 440], [2860, 560]]) pottedPlant(ctx, u, v, 1.15, [blue, tomato, gold][(u / 10 | 0) % 3]); roundTable(ctx, 2600, 500, { umbrella: yellow, laid: 'drinks' }); roundTable(ctx, 2760, 640, { umbrella: tomato, laid: 'brunch' });
}

function creche(ctx: PaintCtx) {
  // Joke: the ball pit is for partners
  plaque(ctx, 'HUSBAND CRÈCHE', 'B', 240, 1120, 1520, 190, 0x7d66a8, yellow, 32);
  for (const [i, v] of [870, 1000, 1160, 1320, 1480, 1600].entries()) hang(ctx, 'B', 240, v, 86, 74, 88, i % 2 ? 'poster' : 'window', [sky, tomato, gold, leaf][i % 4]);
  ballPit(ctx, 290, 1180, 340, 400, tomato);
  for (const [u, v, f] of [[350, 1240, false], [470, 1260, true], [570, 1250, true], [370, 1360, false], [500, 1390, true], [580, 1470, false], [360, 1500, false], [470, 1530, true]] as const) { const p = P(u, v, 6); ctx.supportedChar(p.x, p.y, { ...ctx.director.next(p.x, p.y, { poses: ['gesture'], flip: f, expression: 'amused', scale: .95 }), noShadow: true }, depth(u, v)); }
  signBoard(ctx, 690, 1120, 140, 'COLLECT BY 6PM', 0x7d66a8, ivory); player(ctx, 730, 1210, { pose: 'phone', flip: true, expression: 'detached' }); player(ctx, 720, 1310, { pose: 'gesture', flip: true, expression: 'annoyed' });
}

function market(ctx: PaintCtx) {
  // Lamps, rugs, bins and candles
  for (let i = 0; i < 9; i++) floorLamp(ctx, 950 + (i % 3) * 92, 1090 + Math.floor(i / 3) * 92, [tomato, gold, sky, pink, mint][i % 5]);
  plaque(ctx, 'LIGHTING: TOO MUCH', 'A', 1040, 900, 1180, 40, blue, yellow, 26);
  for (const [i, [u, v]] of [[1290, 1080], [1290, 1240], [1290, 1400], [1540, 1080], [1540, 1240], [1540, 1400]].entries()) ctx.structure({ u0: u, v0: v, u1: u + 200, v1: v + 78 }, 'u', (g, { from, to, index }) => { box(g, from, v, to - from, 78, 34, i % 2 ? yellow : blue); for (let k = 0; k < 6; k++) { const a = from + 16 + (k % 3) * (to - from - 30) / 2.2, b = v + 22 + Math.floor(k / 3) * 32, c = [tomato, sky, butter, pink, leaf, ivory][(k + i + index) % 6]; if (i % 3 === 0) { drum(g, a, b, 9, 17, c, 34); line(g, P(a, b, 51), P(a, b, 57)); } else if (i % 3 === 1) { const p = P(a, b, 38); g.roundRect(p.x - 13, p.y - 12, 27, 19, 7).fill(c).stroke(fine); } else { drum(g, a, b, 10, 12, c, 34); const p = P(a, b, 46); for (const x of [-6, 0, 6]) g.ellipse(p.x + x, p.y - 7, 4, 9).fill(leaf).stroke({ ...fine, width: .9 }); } } });
  for (let i = 0; i < 7; i++) object(ctx, 960 + i * 34, 1440, 28, 90, g => rolledRug(g, 962 + i * 34, 1440, [tomato, sky, gold, pink, mint, 0x7d66a8, oak][i]));
  signBoard(ctx, 1220, 1430, 120, 'MEATBALL CANDLE £3', tomato, ivory);
  // Giant bag swallowing a shopper
  ctx.fixture({ u0: 1380, v0: 1680, u1: 1530, v1: 1780 }, g => { box(g, 1380, 1680, 150, 100, 122, blue); wallQuad(g, 'A', 1780.6, 1392, 1518, 48, 82, yellow); for (const v of [1690, 1772]) { const a = P(1415, v, 122), b = P(1495, v, 122); g.moveTo(a.x, a.y).bezierCurveTo(a.x + 2, a.y - 70, b.x - 2, b.y - 76, b.x, b.y).stroke({ color: 0x26201e, width: 12 }).moveTo(a.x, a.y).bezierCurveTo(a.x + 2, a.y - 70, b.x - 2, b.y - 76, b.x, b.y).stroke({ color: yellow, width: 8 }); } const p = P(1455, 1735, 122); for (const x of [-12, 9]) { g.poly([p.x + x - 6, p.y, p.x + x - 5, p.y - 44, p.x + x + 7, p.y - 44, p.x + x + 6, p.y]).fill(0x4d6fa8).stroke(fine); g.ellipse(p.x + x * 1.4, p.y - 49, 12, 7).fill(tomato).stroke(fine); } });
  signBoard(ctx, 1570, 1730, 130, 'BÅG FOR LIFE', blue, yellow); player(ctx, 1340, 1830, { pose: 'gesture', expression: 'surprised', flip: false });
}

function restaurant(ctx: PaintCtx) {
  plaque(ctx, 'MEATBALLS: DON’T ASK', 'B', 240, 1770, 2130, 192, blue, yellow, 30);
  for (const [v, k, c] of [[1740, 'menu', slate], [1880, 'menu', slate], [2020, 'poster', tomato], [2150, 'window', sky], [2300, 'window', sky]] as const) hang(ctx, 'B', 240, v, 106, 72, 92, k, c);
  serviceCounter(ctx, 330, 1760, 430, 'v', blue, ivory, (g, u, v, z, i) => { if (i % 3 === 2) { tillPoint(g, u, v, z); return; } const p = P(u, v, z); g.ellipse(p.x, p.y, 24, 12).fill(steel).stroke(fine); for (let k = 0; k < 7; k++) g.circle(p.x - 13 + (k % 4) * 9, p.y - 5 - Math.floor(k / 4) * 7, 6).fill(0x9b6238).stroke({ ...fine, width: 1 }); });
  for (const v of [1800, 1930, 2070]) player(ctx, 295, v, { pose: 'carry', flip: false, expression: 'detached' }); lineUp(ctx, [[450, 1770], [450, 2230]], 54);
  for (const [i, [u, v]] of [[600, 1820], [800, 1810], [1000, 1840], [620, 2020], [820, 2010], [1040, 2050], [600, 2220], [810, 2220], [1030, 2260], [440, 2350], [710, 2370], [930, 2380]].entries()) roundTable(ctx, u, v, { laid: i % 3 ? 'brunch' : 'drinks', seat: [blue, tomato, leaf][i % 3], top: ivory, seed: i });
  // The world's largest free refill
  signBoard(ctx, 1120, 1880, 120, 'REFILLS: 14 SO FAR', tomato, ivory);
}

function warehouse(ctx: PaintCtx) {
  for (const [u, v, l] of [[2090, 1080, 700], [2090, 1310, 700], [2090, 1540, 700]] as const) palletRack(ctx, u, v, l, 'u', blue, card, 3);
  for (const [i, t] of ['AISLE 46: LOST', 'AISLE 47: CRYING', 'AISLE 48: DIVORCE'].entries()) plaque(ctx, t, 'A', 1157 + i * 230, 2110, 2420, 206, yellow, blue, 28);
  for (const [i, [u, v]] of [[2140, 1200], [2420, 1210], [2660, 1430], [2280, 1450], [2010, 1660], [2510, 1690], [2760, 1720], [2060, 1850]].entries()) { flatTrolley(ctx, u, v, 2 + i % 4, card); player(ctx, u - 30, v + 30, { pose: i % 2 ? 'gesture' : 'walk', flip: false, expression: 'stressed' }); }
  // Joke: assembled it, with him inside
  object(ctx, 2360, 1780, 110, 80, g => { box(g, 2360, 1780, 110, 80, 150, oak); for (const a of [2366, 2417]) { wallQuad(g, 'A', 1860.6, a, a + 47, 6, 144, shade(oak, 1.14)); } const p = P(2414, 1862, 92); g.ellipse(p.x, p.y, 19, 15).fill(0x443832).stroke(ink).ellipse(p.x, p.y, 14, 11).fill(0xe7b48d).stroke(fine); for (const x of [-5, 5]) g.circle(p.x + x, p.y - 2, 2).fill(navy); g.ellipse(p.x, p.y + 5, 4, 2).fill(0x7a3d35); });
  signBoard(ctx, 2500, 1830, 130, 'HELP (NO ALLEN KEY)', tomato, ivory); for (const [u, v, f] of [[2310, 1920, false], [2430, 1930, true], [2510, 1950, true]] as const) player(ctx, u, v, { pose: u > 2500 ? 'phone' : 'gesture', expression: 'amused', flip: f });
  // One screw left over
  for (let i = 0; i < 12; i++) object(ctx, 2610 + (i % 4) * 52, 1890 + Math.floor(i / 4) * 42, 34, 28, g => { carton(g, 2610 + (i % 4) * 52, 1890 + Math.floor(i / 4) * 42, 34, 28, 18 + (i * 7) % 20, card[i % 4]); });
  // Tills
  for (const [i, u] of [1290, 1490, 1690, 1890, 2090, 2290, 2490, 2690].entries()) { serviceCounter(ctx, u, 2060, 220, 'v', i % 2 ? blue : yellow, ivory, (g, a, v, z, k) => k ? carton(g, a - 16, v - 14, 32, 26, 14, card[(i + k) % 4], z) : tillPoint(g, a, v, z), 50, 50); player(ctx, u + 76, 2120, { pose: 'phone', flip: true, expression: 'detached' }); lineUp(ctx, [[u + 100, 1990], [u + 100, 2060]], 52); }
  plaque(ctx, '8 TILLS. 1 OPEN.', 'A', 2020, 1330, 1650, 60, tomato, ivory, 32);
  for (const [i, u] of [1960, 2220, 2480].entries()) { flatTrolley(ctx, u, 2340, 3 + i, card); }
  signBoard(ctx, 1240, 2160, 130, 'HOT DOG: THERAPY 60P', tomato, ivory);
  queueRails(ctx, [[1330, 2310], [1560, 2310]]);
}

function carpark(ctx: PaintCtx) {
  backlot(ctx, 'cars', [tomato, gold, 0x5aa09c, 0x6f8fc0]);
  const paint = [tomato, 0x5aa09c, gold, 0x6f8fc0, ivory, 0x9b7fb8, 0x8cc3ae];
  // Cars with impossible loads
  const kinds = ['hatch', 'estate', 'hatch', 'hatch', 'estate'] as const;
  for (let i = 0; i < 12; i++) if (i % 4 !== 3) { const v = 10 + i * 146 * 1.0 + 146 * 0; parked(ctx, [[3165, v + 14, kinds[i % 5], paint[i % 7]]]); if (i % 2 === 0) ctx.prop(depth(3400, v + 110) + 10, g => { carton(g, 3190, v + 26, 130, 60, 18, card[i % 4], 104); carton(g, 3200, v + 30, 100, 50, 16, card[(i + 1) % 4], 122); }); }
  parked(ctx, [[-140, 2560, 'hatch', paint[3]], [320, 2570, 'estate', paint[0]], [700, 2560, 'van', yellow], [1740, 2560, 'hatch', paint[4]], [2160, 2570, 'estate', paint[5]], [2620, 2560, 'van', blue], [-100, 3240, 'hatch', gold], [420, 3240, 'estate', paint[6]], [900, 3240, 'hatch', tomato], [1420, 3240, 'van', ivory], [1960, 3240, 'hatch', paint[3]], [2440, 3240, 'estate', paint[5]]]);
  // Joke: a sofa, a Mini and determination
  ctx.prop(depth(480, 2680) + 50, g => { const p = P(390, 2620, 124); g.roundRect(p.x - 78, p.y - 38, 150, 58, 12).fill(pink).stroke(ink).roundRect(p.x - 88, p.y - 16, 32, 44, 9).fill(shade(pink, .9)).stroke(ink).roundRect(p.x + 52, p.y - 16, 32, 44, 9).fill(shade(pink, .9)).stroke(ink); line(g, { x: p.x - 40, y: p.y - 38 }, { x: p.x - 30, y: p.y + 74 }, undefined, 3); line(g, { x: p.x + 36, y: p.y - 38 }, { x: p.x + 30, y: p.y + 74 }, undefined, 3); });
  signBoard(ctx, 610, 2720, 130, 'IT’LL FIT, LINDA', tomato, ivory); for (const [u, v, f] of [[560, 2790, false], [660, 2800, true], [480, 2800, false]] as const) player(ctx, u, v, { pose: 'gesture', expression: 'annoyed', flip: f });
  for (const [i, [u, v]] of [[1020, 2620], [1200, 2800], [2020, 2800], [2460, 2820], [2980, 2560], [3000, 1240], [3010, 1980]].entries()) flatTrolley(ctx, u, v, 2 + i % 4, card);
  for (const [u, v] of [[840, 2520], [1960, 2520], [2960, 700], [2960, 1560], [1300, 3120], [2280, 3120]]) ctx.fixture(ellipseFootprint(u, v, 14, 14), g => lamp(g, u, v, 158));
  for (const [u, v, s] of [[60, 480, 90], [60, 860, 84], [50, 1240, 92], [60, 1640, 86], [60, 2040, 92], [540, 80, 88], [1000, 60, 94], [1480, 80, 86], [1960, 60, 92], [2440, 80, 88], [2860, 90, 92], [3560, 700, 88], [3560, 1200, 92], [3540, 1750, 86], [160, 3080, 84], [1840, 3060, 88], [2700, 3040, 84]]) tree(ctx, u, v, s, [0x7fae6b, 0x92b56a][Math.round(u / 10) % 2], v % 2);
  for (const [u, v] of [[1240, 2500], [1700, 2500], [2960, 1100]]) object(ctx, u, v, 36, 41, g => refuseBin(g, u, v, blue));
  for (const [i, [u, v]] of [[760, 2930], [1240, 2960], [1640, 2920], [2260, 2960]].entries()) longTable(ctx, u, v, 170, 'u', { laid: i % 2 ? 'brunch' : 'drinks', bench: blue });
  void ink; void sky;
}

function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[430, 760, 2], [700, 760, 2], [1160, 760, 2], [1660, 760, 3], [1800, 640, 2], [2240, 740, 2], [2540, 760, 3], [940, 940, 3], [1500, 940, 3], [2260, 950, 3], [2700, 940, 3], [860, 1600, 3], [1180, 1240, 2], [1200, 1680, 3], [1700, 1600, 3], [1760, 1880, 3], [1280, 1980, 2], [2900, 1200, 2], [1440, 2370, 3], [1430, 2680, 4], [920, 2760, 3], [1820, 2700, 3], [2380, 2720, 3], [2900, 2700, 3], [3010, 880, 3], [3020, 1420, 3], [3020, 2260, 3], [120, 700, 2], [120, 1440, 2], [130, 1880, 3]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [
    [260, 850, 2900, 1010, 24, 2, 0, ['walk', 'carry', 'phone']], [270, 560, 2900, 830, 22, 2, 0, ['walk', 'phone', 'gesture', 'stand']], [740, 1060, 940, 1690, 2, 8, 0, ['walk', 'carry']], [1180, 1050, 1950, 1560, 9, 4, 0, ['walk', 'carry', 'phone']], [1210, 1580, 1940, 2040, 8, 5, 0, ['walk', 'carry', 'gesture']],
    [470, 1740, 1170, 2420, 5, 6, 0, ['carry', 'walk']], [1980, 1060, 2900, 2030, 7, 7, 0, ['walk', 'carry', 'phone']], [1220, 2300, 2900, 2430, 14, 1, 0, ['walk', 'carry']],
    [20, 2470, 2960, 2720, 22, 3, 0, ['walk', 'carry', 'phone', 'gesture']], [100, 2860, 2760, 3180, 18, 4, 0, ['walk', 'carry', 'gesture']], [2950, 300, 3130, 2500, 2, 15, 0, ['walk', 'carry']], [90, 330, 210, 2380, 1, 15, 0, ['walk', 'phone']], [330, 100, 2900, 210, 17, 1, 0, ['walk', 'phone']], [3440, 600, 3620, 2000, 2, 9, 0, ['walk', 'carry']],
  ]);
}

export function ikeaBlueprint(): SceneBlueprint {
  return {
    id: 'ikea', biome: 'ikea', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [shell, showrooms, creche, market, restaurant, warehouse, carpark, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return u > 240 && u < 2920 && v > 240 && v < 2440 ? 0xd9dcdc : tarmac; },
    targetTint: 0xf8fafc, camouflageCount: 40, crowdIntensity: 0, pigeonWidth: 66,
    crowdConfig: { minPerSector: 0, maxCharacters: 700, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['carry', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...namedHunt(['bird-sulker', 'bird-fancier', 'bird-geometric'], { u: 2720, v: 1790, z: 31 }, [{ u: 1640, v: 545, z: 88 }, { u: 366, v: 1880, z: 92 }, { u: 1720, v: 1118, z: 74 }], [{ u: 626, v: 400, z: 72 }, { u: 2115, v: 2210, z: 80 }, { u: 1390, v: 1275, z: 72 }], card[0]),
  };
}
