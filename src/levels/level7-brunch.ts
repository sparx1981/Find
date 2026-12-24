import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, shade, unproject, wallQuad } from '../engine/iso';
import { ellipseFootprint, floorBoundary } from '../engine/spatial';
import { spill } from './conference-exhibits';
import { box, drum, fine, gold, ivory, lamp, line, navy, plane, vehicle, vehicleSize, type Vehicle } from './iso-fittings';
import { looseDog, mallSign, queueRails, shoppingBag } from './black-friday-props';
import { house } from './moving-street';
import { object, refuseBin, signBoard, sofa, sofaSize } from './moving-props';
import { tree } from './outdoor-details';
import { distributeCast, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import type { PaintCtx, SceneBlueprint } from './schema';
import {
  bicycle, bunting, butter, cakeStand, chat, espressoMachine, floorLitter, hang, leaf, lineUp, longTable, lowWall, mint, oak, picnic, pink,
  plaque, player, pottedPlant, pram, roundTable, serviceCounter, setting, sky, slate, stall, steel, stool, tillPoint, tomato, venueWall, walnut,
} from './venue-kit';

const world = { width: 4096, height: 2732 };
const cafe = { u0: 420, v0: 420, u1: 2480, v1: 2180 };
const brick = 0xd98f6f, teal = 0x3f8c88, plaster = 0xf3dfc0, road = 0x8f9698, paving = 0xd9cdb8;

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  tiledDeck(g, { u0: -1300, v0: -1300, u1: 4500, v1: 4500 }, -4, paving, 92);
  // Kerbed roads run past both street fronts.
  for (const [u, v, w, d] of [[-1300, 2790, 5800, 330], [3010, -1300, 330, 4090]] as const) {
    isoFloor(g, u, v, w, d, road);
    const along = w > d;
    for (let i = 40; i < (along ? w : d); i += 150) {
      if (along) isoFloor(g, u + i, v + d / 2 - 4, 74, 8, ivory, 1, false);
      else isoFloor(g, u + w / 2 - 4, v + i, 8, 74, ivory, 1, false);
    }
    for (const e of [-14, along ? d : w]) isoFloor(g, along ? u : u + e, along ? v + e : v, along ? w : 14, along ? 14 : d, 0xeae0cd);
  }
  for (let v = 2806; v < 3110; v += 44) isoFloor(g, 1360, v, 190, 24, ivory, 1, false);
  for (let u = 3026; u < 3330; u += 44) isoFloor(g, u, 1150, 24, 190, ivory, 1, false);
  isoFloor(g, 3010, 2790, 330, 330, road, 1, false);
  for (const [u, v, w, d] of [[-700, 3230, 3600, 900], [3480, -400, 900, 3060]] as const) {
    isoFloor(g, u, v, w, d, 0xb4c98d);
    for (let i = 0; i < 260; i++) { const p = P(u + (i * 619) % w, v + (i * 347) % d); g.moveTo(p.x - 6, p.y).lineTo(p.x - 3, p.y - 8).lineTo(p.x, p.y).lineTo(p.x + 4, p.y - 7).lineTo(p.x + 6, p.y).stroke({ ...fine, color: 0x86a565 }); }
  }
  // Cafe rooms
  tiledDeck(g, cafe, .4, 0xe6b98a, 66);
  for (let u = 486; u < 2480; u += 66) for (let v = 900; v < 2160; v += 132) {
    const row = v + ((u - 486) / 66 % 2 ? 66 : 0);
    if (u + 64 < cafe.u1 && row + 64 < cafe.v1) isoFloor(g, u, row, 64, 64, 0xeecaa0, 1, false);
  }
  tiledDeck(g, { u0: 420, v0: 420, u1: 1210, v1: 840 }, .8, 0xe7efe9, 40);
  tiledDeck(g, { u0: 1230, v0: 420, u1: 2110, v1: 880 }, .8, 0x9cc6bd, 44);
  tiledDeck(g, { u0: 2130, v0: 420, u1: 2480, v1: 880 }, .8, 0xf0c4cc, 35);
  for (const [u, v, w, d, c] of [[1590, 1480, 640, 560, 0xd97f90], [860, 1050, 560, 260, 0x6ba7a2], [450, 940, 270, 1190, 0xe8ad4d]] as const) {
    isoFloor(g, u, v, w, d, c);
    isoFloor(g, u + 14, v + 14, w - 28, d - 28, shade(c, 1.15));
    for (let a = u + 40; a < u + w - 30; a += 52) for (let b = v + 40; b < v + d - 30; b += 52)
      plane(g, [{ u: a - 9, v: b }, { u: a, v: b - 9 }, { u: a + 9, v: b }, { u: a, v: b + 9 }], shade(c, .9), false);
  }
  isoFloor(g, 1370, 2186, 260, 130, 0x64746f);
  isoFloor(g, 1382, 2198, 236, 106, 0x7c8d85, 1, false);
  for (const [u, v, w, d, brown] of [[1330, 1010, 88, 40, 1], [2060, 940, 104, 48, 1], [1840, 2070, 90, 42, 0], [900, 780, 70, 34, 1], [2700, 1700, 120, 54, 0], [640, 2520, 120, 50, 0]] as const) spill(g, u, v, 1, w, d, !!brown);
  floorLitter(g, { u0: 440, v0: 900, u1: 2460, v1: 2150 }, 110, [ivory, tomato, mint, butter, pink], 3);
  floorLitter(g, { u0: 0, v0: 2220, u1: 2900, v1: 2760 }, 90, [ivory, 0xd9954f, leaf, pink], 11);
  floorLitter(g, { u0: 2510, v0: 200, u1: 2980, v1: 2700 }, 90, [ivory, 0xd9954f, leaf, sky], 5);
}

function shell(ctx: PaintCtx) {
  venueWall(ctx, 'A', 420, 420, 1220, 214, 0xe8eee6, teal, 'tile');
  venueWall(ctx, 'A', 420, 1220, 2120, 214, brick, teal);
  venueWall(ctx, 'A', 420, 2120, 2480, 214, 0xf0b9c2, 0xc56a80, 'stripe');
  venueWall(ctx, 'B', 420, 420, 860, 214, 0xe8eee6, teal, 'tile');
  venueWall(ctx, 'B', 420, 860, 2180, 214, brick, teal);
  // Kitchen pass and washroom partitions
  lowWall(ctx, 'u', 846, 420, 1000, 66, teal);
  lowWall(ctx, 'v', 1212, 420, 760, 66, teal);
  lowWall(ctx, 'v', 2114, 420, 780, 74, 0xe9a7b4);
  for (const [a, b] of [[420, 1350], [1650, 2496]]) lowWall(ctx, 'u', 2180, a, b, 38, teal, true);
  for (const [a, b] of [[420, 1140], [1390, 2180]]) lowWall(ctx, 'v', 2480, a, b, 38, teal, true);
  for (const [u, v] of [[1338, 2180], [1650, 2180], [2480, 1128], [2480, 1390]]) {
    ctx.fixture({ u0: u, v0: v, u1: u + 16, v1: v + 16 }, g => { box(g, u, v, 16, 16, 150, teal); box(g, u - 4, v - 4, 24, 24, 9, ivory, 150); });
  }
  ctx.prop(depth(1660, 2190) + 6, g => { box(g, 1338, 2180, 328, 16, 30, teal, 150); });
  plaque(ctx, 'THE SMUG EGG', 'A', 2196, 1346, 1658, 165, navy, gold, 28);
  ctx.prop(depth(2490, 1400) + 6, g => { box(g, 2480, 1128, 16, 278, 30, teal, 150); });
  plaque(ctx, 'BRUNCH TILL YOU’RE BROKE', 'B', 2496, 1134, 1400, 165, navy, gold, 28);
}

function wallArt(ctx: PaintCtx) {
  for (const [a, w, z, h, kind, color, second] of [
    [1240, 104, 92, 98, 'menu', slate, ivory], [1356, 104, 92, 98, 'menu', slate, ivory], [1480, 170, 80, 100, 'shelf', tomato, sky],
    [1662, 170, 80, 100, 'shelf', mint, pink], [1850, 48, 128, 52, 'clock', ivory, navy], [1912, 104, 92, 98, 'menu', slate, ivory],
    [2030, 70, 84, 100, 'poster', butter, tomato], [2150, 82, 0, 158, 'door', 0xc56a80, ivory], [2256, 82, 0, 158, 'door', 0x5a9aa8, ivory],
    [2358, 92, 70, 92, 'mirror', gold, ivory], [450, 150, 96, 82, 'shelf', steel, ivory], [840, 130, 96, 82, 'shelf', steel, tomato], [1090, 88, 100, 78, 'board', steel, ivory],
  ] as const) hang(ctx, 'A', 420, a, w, z, h, kind, color, second);
  for (const [i, v] of [900, 1140, 1380, 1620, 1860].entries()) {
    hang(ctx, 'B', 420, v, 128, 82, 100, 'window', sky, ivory);
    hang(ctx, 'B', 420, v + 146, 70, 92, 88, i % 2 ? 'frame' : 'poster', [pink, mint, tomato, butter, sky][i], ivory);
  }
  hang(ctx, 'B', 420, 2090, 74, 92, 88, 'poster', mint, tomato);
  hang(ctx, 'B', 420, 480, 150, 96, 82, 'shelf', steel, mint);
  hang(ctx, 'B', 420, 690, 120, 70, 110, 'board', steel, ivory);
  plaque(ctx, 'NO EGGS AFTER 3. NO JOY EVER.', 'A', 420, 1250, 1640, 205 - 12, 0x34423f, butter, 22);
  plaque(ctx, 'LOOS', 'A', 420, 2180, 2320, 190, 0xc56a80, ivory, 26);
  plaque(ctx, 'BUT FIRST, EGGS', 'B', 420, 1510, 1750, 197, 0xd84f78, ivory, 26);
}

function kitchen(ctx: PaintCtx) {
  // Back line: ovens, hob, fryer and fridge
  ctx.structure({ u0: 440, v0: 446, u1: 1190, v1: 508 }, 'u', (g, { from, to, index }) => {
    const kind = Math.floor(index / 2) % 4, tall = kind === 3;
    box(g, from, 446, to - from, 62, tall ? 128 : 58, kind === 1 ? tomato : steel);
    if (tall) line(g, P(to - 7, 509, 50), P(to - 7, 509, 92), slate, 4);
    else if (kind < 2) {
      wallQuad(g, 'A', 508.6, from + 6, to - 6, 12, 38, navy);
      line(g, P(from + 8, 509, 45), P(to - 8, 509, 45), ivory, 3);
      drum(g, (from + to) / 2, 478, 15, 3, slate, 58);
      drum(g, (from + to) / 2, 478, 13, index % 2 ? 19 : 6, index % 2 ? steel : slate, 61);
      if (index % 2) { const p = P((from + to) / 2, 478, 86); for (const x of [-6, 4]) g.moveTo(p.x + x, p.y).bezierCurveTo(p.x + x - 9, p.y - 13, p.x + x + 11, p.y - 20, p.x + x, p.y - 34).stroke({ ...fine, color: ivory, width: 2.6 }); }
    } else { drum(g, (from + to) / 2, 478, 16, 5, ivory, 58); for (let i = 0; i < 4; i++) drum(g, (from + to) / 2, 478, 14 - i, 3, i % 2 ? steel : ivory, 63 + i * 4); }
  });
  const prep = (u: number, v: number, w: number) => ctx.structure({ u0: u, v0: v, u1: u + w, v1: v + 66 }, 'u', (g, { from, to, index }) => {
    box(g, from, v, to - from, 66, 50, steel);
    for (const b of [v + 18, v + 47]) {
      const mid = (from + to) / 2, n = index + (b > v + 30 ? 2 : 0);
      if (n % 4 === 0) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const p = P(mid - 11 + i * 11, b - 5 + j * 10, 50); g.ellipse(p.x, p.y - 4, 4.4, 5.6).fill(0xeac9a2).stroke({ ...fine, width: .8 }); }
      else if (n % 4 === 1) { box(g, mid - 13, b - 9, 27, 18, 3, oak, 50); const p = P(mid, b, 54); g.ellipse(p.x, p.y - 2, 9, 5).fill(0x5e7f3f).stroke(fine); g.ellipse(p.x, p.y - 3, 5, 3).fill(0xc6d77e); }
      else setting(g, mid, b, 50, 'brunch', n);
    }
  });
  prep(560, 640, 460);
  serviceCounter(ctx, 500, 756, 420, 'u', teal, oak, (g, u, v, z, i) => setting(g, u, v, z, 'brunch', i), 62, 54);
  for (const [u, v, pose, flip, mood] of [[520, 560, 'gesture', true, 'annoyed'], [650, 580, 'carry', false, 'stressed'], [790, 570, 'stand', true, 'focused'],
    [930, 585, 'gesture', false, 'stressed'], [1090, 610, 'carry', true, 'annoyed'], [600, 734, 'lean', false, 'detached'], [830, 734, 'carry', true, 'stressed'], [1120, 720, 'phone', false, 'detached']] as const)
    player(ctx, u, v, { pose, flip, expression: mood });
  mallSign(ctx, 'ORDERS: 47. CHEFS: 3.', 'A', 421, 610, 830, 190, tomato, ivory, 26);
}

function bar(ctx: PaintCtx) {
  serviceCounter(ctx, 1290, 590, 780, 'u', 0x2f6f73, 0xf0dfc0, (g, u, v, z, i) => {
    if (i === 2 || i === 8) espressoMachine(g, u, v - 4, z);
    else if (i === 5 || i === 11) tillPoint(g, u, v + 6, z);
    else if (i > 11 || i % 3 === 0) cakeStand(g, u, v, z, i);
    else for (const [a, b] of [[-13, -9], [3, 4], [13, -12]]) drum(g, u + a, v + b, 5, 9, [ivory, sky, butter][(i + b + 12) % 3], z);
  });
  for (const [i, u] of [1330, 1440, 1560, 1690, 1820, 1950, 2050].entries())
    player(ctx, u, 540, { pose: (['carry', 'gesture', 'stand', 'phone'] as const)[i % 4], flip: i % 2 === 0, expression: (['stressed', 'detached', 'annoyed'] as const)[i % 3] });
  for (const u of [1350, 1470, 1590, 1980]) {
    ctx.fixture(ellipseFootprint(u, 694, 15, 15), g => stool(g, u, 694, butter, 42));
    seatGuest(ctx, u, 694, 44, 'right', depth(u, 694) + 14);
  }
  queueRails(ctx, [[1700, 730], [1700, 872], [2060, 872]]);
  lineUp(ctx, [[1760, 700], [1770, 810], [2070, 820]], 54);
  mallSign(ctx, 'ORDER HERE. JUDGED HERE.', 'A', 659, 1660, 1930, 34, 0xf0dfc0, navy, 24);
}

function dining(ctx: PaintCtx) {
  // Window booths
  for (const [i, v] of [936, 1176, 1416, 1656, 1896].entries()) {
    ctx.fixture({ u0: 446, v0: v, u1: 446 + sofaSize.w, v1: v + sofaSize.d }, g => sofa(g, 446, v, [tomato, 0x4a9fb0, 0xcf6f92][i % 3]));
    for (const b of [v + 44, v + 104]) seatGuest(ctx, 484, b, 39, 'right', depth(484, b) + 48);
    object(ctx, 548, v + 24, 72, 98, g => {
      drum(g, 584, v + 73, 17, 6, slate); drum(g, 584, v + 73, 6, 36, slate, 6);
      box(g, 548, v + 24, 72, 98, 7, oak, 42);
      for (const [n, b] of [v + 48, v + 98].entries()) { setting(g, 568, b, 49, 'brunch', i + n); setting(g, 602, b - 6, 49, i % 2 ? 'drinks' : 'brunch', i + n + 1); }
    });
    for (const b of [v + 50, v + 100]) {
      ctx.fixture(ellipseFootprint(648, b, 15, 15), g => stool(g, 648, b, butter, 38));
      if ((i + b) % 3 !== 0) seatGuest(ctx, 648, b, 40, 'left', depth(648, b) + 14);
    }
  }
  longTable(ctx, 900, 1140, 480, 'u', { laid: ['laptops', 'laptops', 'brunch'], bench: 0x3f7f86, fill: .9 });
  plaque(ctx, 'NO LAPTOPS', 'A', 1215, 1040, 1230, 28, tomato, ivory, 20);
  for (const [i, [u, v, laid]] of ([[1010, 950, 'brunch'], [1230, 970, 'brunch'], [1500, 1030, 'brunch'], [1740, 1010, 'drinks'], [1970, 1040, 'brunch'], [2200, 1010, 'brunch'], [2370, 1080, 'cards'],
    [820, 1400, 'brunch'], [1050, 1420, 'cards'], [1290, 1390, 'brunch'], [820, 1640, 'drinks'], [1060, 1660, 'brunch'], [1300, 1640, 'brunch'], [820, 1890, 'brunch'], [1060, 1910, 'brunch'], [1250, 2060, 'brunch'], [930, 2080, 'brunch'],
    [1640, 1290, 'brunch'], [1880, 1300, 'brunch'], [2120, 1280, 'drinks'], [2350, 1540, 'brunch'], [2360, 1770, 'brunch'], [2350, 2000, 'brunch']] as const).entries())
    roundTable(ctx, u, v, { laid, seat: [tomato, mint, butter, sky][i % 4], top: i % 3 ? oak : 0xf0dfc0, guests: i % 5 === 4 ? 1 : 2, seed: i });
  for (const [u, v] of [[1470, 910], [2430, 910], [760, 1010], [1420, 1500], [1460, 2120], [2440, 2130], [2440, 1430], [700, 2130], [1530, 1770]]) pottedPlant(ctx, u, v, 1.1);
}

/** Joke 1: the bottomless hen do, with a prosecco tower and an unwrapped present that needs explaining. */
function henDo(ctx: PaintCtx) {
  longTable(ctx, 1690, 1640, 450, 'u', { laid: ['drinks', 'drinks', 'cards'], top: 0xf2a7ba, bench: 0xc95e80, cloth: true, fill: .95 });
  object(ctx, 1770, 1890, 92, 92, g => {
    box(g, 1770, 1890, 92, 92, 44, 0xc95e80); box(g, 1766, 1886, 100, 100, 5, ivory, 44);
    for (const [tier, n] of [[0, 4], [1, 3], [2, 2], [3, 1]]) for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      const p = P(1816 + (a - (n - 1) / 2) * 20, 1936 + (b - (n - 1) / 2) * 20, 50 + tier * 21);
      g.poly([p.x - 6, p.y - 20, p.x + 6, p.y - 20, p.x + 2, p.y - 8, p.x - 2, p.y - 8]).fill(butter).stroke(fine);
      line(g, { x: p.x, y: p.y - 8 }, p); g.ellipse(p.x, p.y, 5, 2).fill(ivory).stroke({ ...fine, width: .8 });
    }
  });
  player(ctx, 1730, 1960, { pose: 'carry', flip: false, expression: 'focused' });
  player(ctx, 1910, 1900, { pose: 'gesture', flip: true, expression: 'surprised' });
  // The opened gift
  object(ctx, 2010, 1860, 74, 62, g => {
    box(g, 2010, 1860, 74, 62, 42, oak);
    box(g, 2020, 1870, 52, 40, 9, 0xd84f78, 42);
    const p = P(2046, 1888, 52);
    g.ellipse(p.x, p.y, 27, 12).fill(ivory).stroke(fine);
    g.roundRect(p.x - 7, p.y - 45, 14, 46, 7).fill(0xb04fc0).stroke(fine);
    for (const y of [-35, -27, -19]) line(g, { x: p.x - 6, y: p.y + y }, { x: p.x + 6, y: p.y + y }, 0xd889e2, 2);
    line(g, { x: p.x + 11, y: p.y - 40 }, { x: p.x + 19, y: p.y - 46 }, undefined, 2); line(g, { x: p.x - 11, y: p.y - 40 }, { x: p.x - 19, y: p.y - 46 }, undefined, 2);
  });
  player(ctx, 2110, 1850, { pose: 'gesture', flip: true, expression: 'surprised', archetype: 'elderly' });
  player(ctx, 1995, 1960, { pose: 'phone', flip: false, expression: 'amused' });
  signBoard(ctx, 2160, 1930, 150, 'NAN’S FIRST HEN DO', 0xd84f78, ivory);
  for (const [i, [u, v]] of [[1660, 1600], [1660, 1650], [2190, 1600], [2170, 1580], [1680, 1575]].entries()) ctx.prop(depth(u, v) + 80, g => {
    const p = P(u, v, 150 + i * 9), foot = P(u, v, 40);
    line(g, foot, p, undefined, 1); g.ellipse(p.x, p.y, 17, 21).fill([pink, 0xd84f78, butter][i % 3]).stroke(fine);
    line(g, { x: p.x - 7, y: p.y - 9 }, { x: p.x - 3, y: p.y - 14 }, ivory, 2.4);
  });
}

/** Joke 2: a full photo shoot for one cold egg. */
function eggShoot(ctx: PaintCtx) {
  isoFloor(ctx.ground.addChild(new Graphics()), 1450, 1840, 200, 200, ivory);
  object(ctx, 1516, 1910, 64, 64, g => {
    box(g, 1516, 1910, 64, 64, 46, 0xd84f78); box(g, 1512, 1906, 72, 72, 5, ivory, 46);
    const p = P(1548, 1942, 52);
    g.ellipse(p.x, p.y, 25, 13).fill(sky).stroke(fine).ellipse(p.x, p.y - 2, 17, 8).fill(0xfffdf2).stroke(fine).circle(p.x, p.y - 4, 5).fill(0xf0a52b).stroke(fine);
  });
  for (const [u, v] of [[1460, 1880], [1630, 1870], [1610, 2050]]) ctx.fixture(ellipseFootprint(u, v, 11, 11), g => {
    for (const a of [-12, 0, 12]) line(g, P(u, v, 40), P(u + a, v + (a ? 8 : -10)), slate, 3);
    line(g, P(u, v, 40), P(u, v, 104), slate, 3.4);
    const p = P(u, v, 122); g.circle(p.x, p.y, 22).stroke({ ...fine, width: 9 }); g.circle(p.x, p.y, 22).stroke({ color: 0xfff6cf, width: 5.5 });
  });
  player(ctx, 1500, 1998, { pose: 'phone', flip: false, expression: 'focused' });
  player(ctx, 1592, 1866, { pose: 'phone', flip: true, expression: 'focused' });
  player(ctx, 1650, 1960, { pose: 'lean', flip: true, expression: 'detached' });
  signBoard(ctx, 1660, 2040, 130, 'COLD EGG, HOT CONTENT', navy, gold);
}

/** Joke 3: one avocado, two guards. */
function avocadoVault(ctx: PaintCtx) {
  const [u, v] = [1520, 1240];
  ctx.fixture({ u0: u - 24, v0: v - 24, u1: u + 24, v1: v + 24 }, g => {
    box(g, u - 24, v - 24, 48, 48, 64, 0xf0dfc0); box(g, u - 28, v - 28, 56, 56, 6, gold, 64);
    const p = P(u, v, 74);
    g.ellipse(p.x, p.y - 8, 10, 13).fill(0x4d7038).stroke(fine).ellipse(p.x, p.y - 6, 6.5, 9).fill(0xc9d981).circle(p.x, p.y - 3, 3.6).fill(walnut);
    g.moveTo(p.x - 20, p.y + 2).lineTo(p.x - 20, p.y - 24).bezierCurveTo(p.x - 18, p.y - 46, p.x + 18, p.y - 46, p.x + 20, p.y - 24).lineTo(p.x + 20, p.y + 2).closePath().fill({ color: 0xd9f0ee, alpha: .38 }).stroke(fine);
    line(g, { x: p.x - 12, y: p.y - 10 }, { x: p.x - 9, y: p.y - 29 }, ivory, 2.6);
  });
  queueRails(ctx, [[u - 78, v - 70], [u + 74, v - 70], [u + 74, v + 80], [u - 78, v + 80], [u - 78, v - 70]]);
  player(ctx, u - 108, v + 24, { pose: 'stand', expression: 'annoyed', flip: false });
  player(ctx, u + 24, v + 110, { pose: 'stand', expression: 'annoyed', flip: true });
  mallSign(ctx, '£19 (HALF)', 'A', v + 24, u - 23, u + 23, 34, tomato, ivory, 18);
}

/** Joke 4: one cubicle, four shoes. Everybody can count. */
function loos(ctx: PaintCtx) {
  ctx.prop(depth(2300, 424) + 60, g => {
    wallQuad(g, 'A', 422, 2262, 2332, 0, 13, 0x4b3f3c, 1, false);
    for (const [i, u] of [2272, 2285, 2306, 2319].entries()) { const p = P(u, 423, 2); g.ellipse(p.x, p.y, 7, 4).fill([tomato, tomato, slate, slate][i]).stroke(fine); }
  });
  lineUp(ctx, [[2300, 500], [2300, 590], [2180, 600], [2190, 800], [2420, 810]], 54);
  player(ctx, 2230, 470, { pose: 'gesture', flip: false, expression: 'annoyed' });
  ctx.structure({ u0: 2400, v0: 560, u1: 2456, v1: 740 }, 'v', (g, { from, to }) => {
    box(g, 2400, from, 56, to - from, 48, 0xe9a7b4); const p = P(2428, (from + to) / 2, 49);
    g.ellipse(p.x, p.y, 17, 9).fill(ivory).stroke(fine); line(g, P(2446, (from + to) / 2, 49), P(2446, (from + to) / 2, 68), steel, 4);
  });
  plaque(ctx, 'ONE AT A TIME (PLEASE)', 'A', 420, 2350, 2468, 58, tomato, ivory, 18);
}

function street(ctx: PaintCtx) {
  // Houses close the skyline behind the cafe.
  for (const [i, [u0, v0, u1, v1, wall, roof]] of ([[-190, 420, 160, 860, 0xe7d3a2, 0x7f6c62], [-190, 960, 160, 1400, 0xc98a78, 0x5f7a80], [-190, 1500, 160, 1940, 0xa9c4b4, 0x806e62],
    [-190, 2040, 160, 2480, 0xe3b98c, 0x667a80], [380, -200, 840, 150, 0xd9a28e, 0x687d82], [950, -200, 1410, 150, 0xdfd3ab, 0x786d60], [1520, -200, 1980, 150, 0x9fbcc4, 0x806e62], [2090, -200, 2550, 150, 0xd9b07e, 0x5c7476]] as const).entries())
    house(ctx, { u0, v0, u1, v1 }, wall, roof, i);
  for (const [i, [u, v]] of [[170, 2300], [360, 2300], [560, 2320], [760, 2300], [960, 2320], [1160, 2300], [1800, 2310], [2010, 2300], [2220, 2320], [2420, 2300],
    [250, 2560], [470, 2580], [2620, 480], [2620, 700], [2630, 920], [2620, 1560], [2620, 1780], [2630, 2000], [2820, 2200], [2830, 1880]].entries())
    roundTable(ctx, u, v, { umbrella: i % 2 ? undefined : [tomato, teal, 0xe7a13b, 0xcf6f92][i % 4], seat: [mint, butter, sky][i % 3], laid: i % 4 === 3 ? 'drinks' : 'brunch', guests: i % 6 === 5 ? 1 : 2, seed: i });
  // The queue that is still 90 minutes long
  queueRails(ctx, [[1710, 2230], [1710, 2430], [2900, 2430]]);
  lineUp(ctx, [[1640, 2330], [1650, 2500], [2920, 2500]], 50);
  lineUp(ctx, [[2920, 2560], [1960, 2570]], 54);
  signBoard(ctx, 1300, 2330, 150, 'WAIT: 90 MINS', tomato, ivory);
  signBoard(ctx, 2560, 1080, 150, 'DOGS EAT FREE', teal, ivory);
  // Joke 5: buggy park
  for (let i = 0; i < 9; i++) pram(ctx, 700 + (i % 3) * 86, 2470 + Math.floor(i / 3) * 72, [tomato, teal, butter, 0x5b6f9e][i % 4]);
  signBoard(ctx, 990, 2500, 140, 'PRAM PARK: FULL', navy, gold);
  for (const [i, u] of [1120, 1180, 1240].entries()) bicycle(ctx, u, 2560 + i * 44, [tomato, sky, butter][i]);
  for (const [i, v] of [2260, 2330, 2400].entries()) bicycle(ctx, 2700, v, [mint, tomato, 0x5b6f9e][i]);
  stall(ctx, 1780, 2650, 210, 'FLOWERS. SAY SORRY.', 0xcf6f92, (g, u, v, z, i) => {
    drum(g, u, v, 10, 18, steel, z); const p = P(u, v, z + 26);
    for (const [k, [x, y]] of [[-9, 0], [8, 1], [0, -10], [-5, -15], [9, -12]].entries()) g.circle(p.x + x, p.y + y, 6).fill([pink, butter, tomato, ivory][(i + k) % 4]).stroke({ ...fine, width: .8 });
  });
  stall(ctx, 2160, 2650, 210, 'VINYL £45', 0x5b6f9e, (g, u, v, z, i) => { box(g, u - 14, v - 14, 28, 28, 16, oak, z); for (let k = 0; k < 5; k++) box(g, u - 11, v - 11 + k * 5, 22, 3, 24, [tomato, sky, butter, mint, navy][(k + i) % 5], z + 3); });
  stall(ctx, 2560, 2650, 210, 'SOURDOUGH DADS', 0xe7a13b, (g, u, v, z, i) => { for (const [a, b] of [[-8, -8], [8, 6]]) { const p = P(u + a, v + b, z + 6); g.ellipse(p.x, p.y, 13, 9).fill(0xc78b4b).stroke(fine); line(g, { x: p.x - 6, y: p.y - 3 }, { x: p.x + 5, y: p.y - 5 }, ivory, 2); } void i; });
  const cars: [number, number, Vehicle, number][] = [[-60, 2830, 'hatch', 0xd9654f], [250, 2990, 'van', 0x5aa09c], [610, 2840, 'estate', 0xe7b04a], [980, 2990, 'hatch', 0x6f8fc0], [1700, 2840, 'bus', 0xcc4a42], [2160, 3000, 'hatch', 0xf0dfc0], [2520, 2840, 'camper', 0x8cc3ae]];
  for (const [u, v, kind, color] of cars) { const [w, d] = vehicleSize[kind]; object(ctx, u, v, w, d, g => vehicle(g, u, v, kind, color)); }
  for (const [u, v, kind, color] of [[3090, 330, 'hatch', 0x6f8fc0], [3090, 640, 'van', 0xe7b04a], [3100, 1440, 'estate', 0xd9654f], [3090, 1790, 'hatch', 0x8cc3ae], [3100, 2150, 'hatch', 0xcf6f92]] as const) { const [w, d] = vehicleSize[kind]; object(ctx, u, v, w, d, g => vehicle(g, u, v, kind, color)); }
  for (const [u, v, s] of [[300, 2720, 74], [1040, 2700, 80], [2960, 130, 76], [2960, 1020, 80], [2960, 1620, 74], [2950, 2680, 82], [300, 360, 78], [330, 1180, 72], [2720, 250, 80], [1290, 290, 70], [2300, 300, 76], [300, 1920, 72], [1450, 3290, 90], [960, 3290, 96], [2280, 3260, 90], [2700, 3260, 88], [3530, 930, 94], [3530, 1440, 90], [3530, 1890, 90], [3560, 540, 88]]) tree(ctx, u, v, s, 0x7fae6b, Math.round(u / 10) % 2);
  for (const [u, v] of [[640, 2740], [1660, 2740], [2470, 2740], [2960, 700], [2960, 1950]]) ctx.fixture(ellipseFootprint(u, v, 14, 14), g => lamp(g, u, v, 150));
  for (const [u, v] of [[1230, 2730], [2850, 1080], [2900, 2300], [330, 720]]) object(ctx, u, v, 36, 41, g => refuseBin(g, u, v, slate));
  for (const [u, v] of [[2560, 1330], [540, 2690], [2760, 1450], [1100, 2430]]) looseDog(ctx, u, v);
  for (const [i, [u, v]] of [[1420, 2420], [2700, 2130], [2540, 600], [2880, 1700], [860, 2700]].entries()) object(ctx, u, v, 25, 20, g => shoppingBag(g, u, v, [pink, mint, butter][i % 3]));
  for (const [i, [u, v]] of [[760, 3330], [1180, 3420], [1700, 3400], [2060, 3330], [2480, 3350], [3620, 760], [3640, 1160], [3610, 1700], [3590, 2050]].entries()) picnic(ctx, u, v, [tomato, 0x6f8fc0, 0xe7a13b, teal][i % 4], i);
  // Last night’s outfit meets Sunday’s parents.
  player(ctx, 2620, 1210, { pose: 'carry', flip: false, expression: 'stressed' });
  player(ctx, 2710, 1190, { pose: 'gesture', flip: true, expression: 'surprised', archetype: 'elderly' });
  player(ctx, 2690, 1260, { pose: 'lean', flip: true, expression: 'annoyed', archetype: 'elderly' });
  signBoard(ctx, 2760, 1170, 130, 'STILL OUT, MUM', 0xd84f78, ivory);
  bunting(ctx, P(1342, 2188, 176), P(420, 2188, 150), [tomato, butter, teal, pink]);
  bunting(ctx, P(1660, 2188, 176), P(2488, 2188, 150), [tomato, butter, teal, pink]);
  bunting(ctx, P(2488, 1396, 176), P(2488, 2188, 150), [tomato, butter, teal, pink]);
}

function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[1380, 1230, 2], [740, 1500, 2], [930, 1530, 3], [1180, 1790, 3], [1430, 1650, 2], [1750, 1430, 3], [2000, 1440, 3], [2250, 1420, 2], [2280, 1880, 2], [700, 1780, 2], [1580, 930, 2], [2260, 930, 2], [1100, 2010, 2],
    [120, 2430, 3], [600, 2640, 3], [1430, 2600, 4], [1500, 2700, 3], [2100, 2380, 2], [2740, 560, 3], [2780, 780, 3], [2860, 940, 3], [2560, 1500, 2], [2760, 1640, 3], [2560, 2140, 3], [2890, 2060, 3], [2800, 380, 3], [2600, 260, 3]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [
    [740, 890, 2440, 1100, 14, 2, 0, ['carry', 'walk', 'gesture']],
    [700, 1290, 2440, 1540, 13, 3, 0, ['carry', 'walk', 'gesture', 'phone']],
    [700, 1760, 1660, 2150, 9, 4, 0, ['walk', 'phone', 'carry']],
    [1300, 760, 2080, 880, 8, 1, 0, ['phone', 'lean', 'stand']],
    [200, 480, 390, 2150, 2, 14, 0, ['walk', 'walkAway', 'phone']],
    [480, 180, 2520, 390, 16, 2, 0, ['walk', 'walkAway', 'phone']],
    [-100, 2220, 1300, 2760, 12, 5, 0, ['walk', 'carry', 'phone', 'gesture']],
    [1450, 2600, 2960, 2770, 14, 2, 0, ['walk', 'carry', 'phone']],
    [2530, 150, 2980, 2620, 5, 20, 0, ['walk', 'carry', 'phone', 'gesture']],
    [200, 3150, 2700, 3380, 18, 3, 0, ['walk', 'walkAway', 'phone']],
    [3370, 600, 3640, 2300, 3, 13, 0, ['walk', 'walkAway', 'carry']],
    [1370, 2810, 1540, 3110, 2, 5, 0, ['walk', 'walkAway']],
    [3030, 1160, 3320, 1330, 4, 2, 0, ['walk', 'walkAway']],
  ]);
}

export function brunchBlueprint(): SceneBlueprint {
  return {
    id: 'brunch', biome: 'brunch', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [],
    props: [shell, wallArt, kitchen, bar, dining, henDo, eggShoot, avocadoVault, loos, street, crowd],
    shadowTint: (x, y) => {
      const { u, v } = unproject(x, y);
      if (u > cafe.u0 && u < cafe.u1 && v > cafe.v0 && v < cafe.v1) return 0xe6c096;
      return (v > 2790 && v < 3120) || (u > 3010 && u < 3340) ? road : paving;
    },
    targetTint: 0xfff2e0, camouflageCount: 38, crowdIntensity: 0,
    crowdConfig: { minPerSector: 0, maxCharacters: 640, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['coffee', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('brunch', { u: 1190, v: 1290, z: 31 }, [
      { u: 700, v: 790, z: 84 }, { u: 2790, v: 1830, z: 24 }, { u: 2060, v: 2190, z: 66 },
    ], [
      { u: 1700, v: 610, z: 88 }, { u: 880, v: 2620, z: 70 }, { u: 2600, v: 2690, z: 82 },
    ], plaster),
  };
}
