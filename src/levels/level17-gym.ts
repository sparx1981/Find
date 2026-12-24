import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, unproject } from '../engine/iso';
import { floorBoundary } from '../engine/spatial';
import { box, drum, fine, gold, ink, ivory, line, navy } from './iso-fittings';
import { object, signBoard } from './moving-props';
import { distributeCast, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { chat, floorLitter, hang, lineUp, lowWall, oak, picnic, plaque, player, pottedPlant, roundTable, serviceCounter, sky, slate, stall, steel, tillPoint, tomato, venueWall, walnut } from './venue-kit';
import { carpet, checker, meadow } from './venue-props';
import { benchPress, boxingRing, dumbbellRack, gateway, lockers, pool, spinBike, swimmer, townCrowd, townEdge, townGround, treadmill } from './venue-attractions';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const lime = 0xb6d64a, violet = 0x7b5fb0, hot = 0xf2577d, aqua = 0x35a8b8, paving = 0xd5d6cd;
const kit = [hot, lime, aqua, gold, violet, tomato, 0x3e8fd0];
function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics()); townGround(g, paving);
  // Running track straight along the right-hand side
  isoFloor(g, 2850, -1300, 380, 3660, 0xd0634a); for (let i = 0; i <= 5; i++) isoFloor(g, 2858 + i * 72, -1300, 5, 3660, ivory, 1, false); meadow(g, { u0: 3230, v0: -1300, u1: 4600, v1: 2360 }, 0x9fce72); for (const v of [700, 1500]) isoFloor(g, 2850, v, 380, 8, ivory, 1, false);
  tiledDeck(g, { u0: 260, v0: 260, u1: 2820, v1: 2360 }, .5, 0xd9dde0, 70); carpet(g, { u0: 260, v0: 260, u1: 860, v1: 900 }, violet, 60); tiledDeck(g, { u0: 880, v0: 260, u1: 1720, v1: 900 }, .6, 0x5c6670, 62); checker(g, { u0: 1740, v0: 260, u1: 2260, v1: 900 }, 0xf6c7d3, 0xfbe3e8, 64); tiledDeck(g, { u0: 2280, v0: 260, u1: 2820, v1: 900 }, .7, 0xc98f5b, 46);
  checker(g, { u0: 260, v0: 1000, u1: 800, v1: 1660 }, 0xe9f4f4, 0xa8d8dc, 56); checker(g, { u0: 260, v0: 1700, u1: 800, v1: 2360 }, 0xf2f5da, lime, 60); carpet(g, { u0: 860, v0: 1000, u1: 1860, v1: 1700 }, 0x4f7f9a, 66); tiledDeck(g, { u0: 1920, v0: 960, u1: 2820, v1: 2360 }, .8, 0xe9f0ec, 54);
  floorLitter(g, { u0: 280, v0: 920, u1: 1880, v1: 2340 }, 90, [ivory, sky, lime], 5);
}
function shell(ctx: PaintCtx) {
  for (const [a, b, c, t, k] of [[260, 870, 0xcdbfe6, violet, 'stripe'], [870, 1730, 0xd3dade, 0x3c4650, 'brick'], [1730, 2270, 0xfbdbe3, 0xd1668a, 'panel'], [2270, 2820, 0xdca873, 0x8a5533, 'panel']] as const) venueWall(ctx, 'A', 260, a, b, 214, c, t, k);
  for (const [a, b, c, t, k] of [[260, 970, 0xcdbfe6, violet, 'stripe'], [970, 1680, 0xcdeaec, aqua, 'tile'], [1680, 2360, 0xe9f1c1, 0x8ba62f, 'panel']] as const) venueWall(ctx, 'B', 260, a, b, 214, c, t, k);
  for (const [u, a, b, c] of [[866, 260, 700, violet], [1726, 260, 700, 0x7b868d], [2266, 260, 700, 0xe391a8], [806, 1000, 1180, aqua], [806, 1380, 1800, aqua], [806, 1980, 2360, lime], [1900, 960, 1240, aqua], [1900, 1460, 1900, aqua], [1900, 2100, 2360, aqua]] as const) lowWall(ctx, 'v', u, a, b, 62, c);
  for (const [v, a, b, c] of [[966, 260, 500, aqua], [966, 680, 806, aqua], [1676, 260, 620, lime], [936, 1920, 2240, aqua], [936, 2440, 2820, aqua]] as const) lowWall(ctx, 'u', v, a, b, 62, c);
  for (const [a, b] of [[260, 1010], [1330, 2836]] as const) lowWall(ctx, 'u', 2360, a, b, 42, violet, false); lowWall(ctx, 'v', 2820, 260, 2360, 42, violet, false); gateway(ctx, 'A', 2360, 1030, 1310, 'SWEATY BETTY’S', violet, lime);
}
function studios(ctx: PaintCtx) {
  // Spin: nobody goes anywhere
  plaque(ctx, 'PEDAL FASTER, GO NOWHERE', 'B', 260, 330, 890, 196, violet, lime, 28); for (const v of [290, 450, 610, 770]) hang(ctx, 'B', 260, v, 130, 74, 100, 'mirror', kit[v / 160 | 0]); hang(ctx, 'A', 260, 320, 130, 74, 100, 'poster', hot); hang(ctx, 'A', 260, 520, 110, 80, 88, 'clock', ivory); hang(ctx, 'A', 260, 700, 130, 74, 100, 'poster', lime);
  for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) spinBike(ctx, 340 + i * 132, 420 + r * 100, kit[(i + r * 2) % 7], (i * 3 + r) % 7 !== 0); player(ctx, 790, 330, { pose: 'gesture', flip: true, expression: 'surprised' });
  // Iron pit
  plaque(ctx, 'GRUNTING: LEVEL 11 MAX', 'A', 260, 960, 1560, 196, 0x3c4650, hot, 30); for (const u of [900, 1070, 1240, 1410, 1570]) hang(ctx, 'A', 260, u, 136, 70, 104, 'mirror', steel); dumbbellRack(ctx, 910, 300, 780);
  for (let i = 0; i < 5; i++) benchPress(ctx, 940 + i * 162, 430, kit[i], i, i !== 3); for (let i = 0; i < 4; i++) benchPress(ctx, 1000 + i * 172, 670, kit[i + 2], i + 1, i !== 1); signBoard(ctx, 1500, 620, 130, 'PLEASE WIPE YOUR PUDDLE', hot, ivory); for (const [u, v, f, p] of [[1050, 380, false, 'gesture'], [1220, 390, true, 'phone'], [1380, 380, false, 'gesture'], [1660, 520, true, 'gesture'], [960, 620, false, 'phone']] as const) player(ctx, u, v, { pose: p, flip: f, expression: 'stressed', archetype: u % 3 ? 'stocky' : undefined });
  // Yoga: a silent but deadly downward dog
  plaque(ctx, 'YOGA: HOLD IT IN', 'A', 260, 1800, 2200, 196, 0xd1668a, ivory, 30); for (const [u, k] of [[1770, 'window'], [1920, 'heart'], [2080, 'window']] as const) hang(ctx, 'A', 260, u, 116, 76, 92, k, tomato);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 3; i++) { const u = 1800 + i * 150, v = 400 + r * 118; isoFloor(ctx.ground.addChild(new Graphics()), u - 40, v - 26, 118, 52, kit[(i + r) % 7]); if (r === 2 && i === 1) downDog(ctx, u, v, hot); else if ((i + r) % 3 === 0) downDog(ctx, u, v, kit[(i * 2 + r + 1) % 7]); else seatGuest(ctx, u + 10, v, 14, i % 2 ? 'left' : 'right', depth(u, v)); }
  ctx.prop(depth(1990, 660) + 30, g => { const p = P(1930, 640, 46); for (const [x, y, r] of [[0, 0, 10], [-15, -7, 13], [-32, -11, 10], [-21, -23, 9]] as const) g.circle(p.x + x, p.y + y, r).fill(0xa8c25a).stroke({ ...fine, color: 0x6e8735 }); }); signBoard(ctx, 2130, 760, 120, 'WAS THAT BRENDA?', 0xd1668a, ivory);
  // Sauna
  plaque(ctx, 'SAUNA: EYES UP HERE', 'A', 260, 2320, 2590, 196, 0x8a5533, ivory, 28); for (const [i, z] of [28, 56].entries()) ctx.structure({ u0: 2310, v0: i ? 284 : 370, u1: 2800, v1: i ? 370 : 450 }, 'u', (g, s) => { box(g, s.from, i ? 284 : 370, s.to - s.from, i ? 86 : 80, z, oak); line(g, P(s.from, i ? 326 : 410, z + .5), P(s.to, i ? 326 : 410, z + .5), walnut); }); for (let i = 0; i < 6; i++) seatGuest(ctx, 2350 + i * 78, i % 2 ? 344 : 424, i % 2 ? 72 : 44, i % 2 ? 'left' : 'right', depth(2350 + i * 78, i % 2 ? 370 : 450) + 40);
  object(ctx, 2420, 620, 90, 90, g => { box(g, 2420, 620, 90, 90, 46, slate); for (let i = 0; i < 9; i++) { const p = P(2436 + (i % 3) * 28, 636 + Math.floor(i / 3) * 28, 50); g.ellipse(p.x, p.y, 13, 9).fill(i % 2 ? 0x8b9294 : 0xc56b4a).stroke(fine); } }); ctx.prop(depth(2560, 720), g => { for (let i = 0; i < 8; i++) { const p = P(2465 + (i * 37) % 80 - 30, 660, 74 + i * 17); g.circle(p.x, p.y, 11 + (i * 5) % 9).fill({ color: ivory, alpha: .82 }).stroke({ ...fine, color: 0xb7a48e, width: 1.2 }); } }); signBoard(ctx, 2620, 700, 130, 'TOWELS ARE NOT OPTIONAL, KEITH', tomato, ivory);
}
function downDog(ctx: PaintCtx, u: number, v: number, color: number) {
  ctx.prop(depth(u, v) + 4, g => { const p = P(u, v, 2); const limb = (pts: number[], c: number, w: number) => { for (const [k, t] of [[0x26201e, w + 5], [c, w]] as const) { g.moveTo(p.x + pts[0], p.y + pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(p.x + pts[i], p.y + pts[i + 1]); g.stroke({ color: k, width: t, cap: 'round', join: 'round' }); } }; limb([-42, 4, -22, -28, -4, -56], navy, 14); limb([44, 18, 28, -18], 0xe0ab84, 9); limb([28, -20, -2, -56], color, 20); g.circle(p.x + 27, p.y + 1, 11).fill(0xe0ab84).stroke(ink).ellipse(p.x + 30, p.y + 9, 12, 7).fill(walnut).stroke(fine); g.ellipse(p.x - 46, p.y + 5, 11, 6).fill(ivory).stroke(fine); });
}
function floor(ctx: PaintCtx) {
  for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) treadmill(ctx, 890 + i * 186, 1040 + r * 128, kit[(i + r) % 7], r === 2 && i === 2 ? 'fallen' : (i + r * 2) % 6 !== 5); signBoard(ctx, 1270, 1420, 120, 'HE’S FINE. KEEP RUNNING.', hot, ivory);
  boxingRing(ctx, 1000, 1470, 330, 280, 0xd8e6ea, violet); player(ctx, 1110, 1590, { pose: 'gesture', flip: false, expression: 'annoyed' }, 41, 90); player(ctx, 1220, 1590, { pose: 'gesture', flip: true, expression: 'surprised', archetype: 'elderly' }, 41, 90); signBoard(ctx, 1350, 1640, 130, 'HR DISPUTES: 2 ROUNDS', violet, lime);
  for (const u of [1440, 1540, 1640]) { object(ctx, u, 1520, 24, 24, g => { line(g, P(u + 12, 1532, 150), P(u + 12, 1532, 170), steel, 4); drum(g, u + 12, 1532, 15, 96, u === 1540 ? tomato : slate, 54); if (u === 1540) { const p = P(u + 12, 1532, 118); g.ellipse(p.x, p.y + 4, 15, 18).fill(0xf0d3b3).stroke(fine); for (const x of [-5, 5]) g.circle(p.x + x, p.y, 2).fill(navy); line(g, { x: p.x - 5, y: p.y + 11 }, { x: p.x + 5, y: p.y + 11 }); } }); player(ctx, u + 58, 1556, { pose: 'gesture', flip: true, expression: 'annoyed' }); } signBoard(ctx, 1700, 1610, 110, 'YOUR EX: £2 A PUNCH', hot, ivory);
  serviceCounter(ctx, 1000, 2060, 380, 'u', violet, ivory, (g, u, v, z, i) => i % 2 ? tillPoint(g, u, v, z) : [0, 1, 2].forEach(k => box(g, u - 16, v - 14, 32, 26, 6, [ivory, lime, ivory][k], z + k * 6))); plaque(ctx, 'CANCEL? HAHAHA. NO.', 'A', 2129, 1020, 1360, 34, hot, ivory, 28); for (const u of [1080, 1280]) player(ctx, u, 2030, { pose: 'gesture', flip: u > 1200, expression: 'amused' }); lineUp(ctx, [[1000, 2180], [1420, 2190], [1440, 2270], [1010, 2270]], 54);
  for (const [i, [u, v]] of [[1540, 1840], [1700, 1960], [1530, 2100], [1720, 2210], [900, 1880]].entries()) roundTable(ctx, u, v, { laid: 'drinks', seat: kit[i], top: ivory, seed: i }); for (const [u, v] of [[850, 960], [1850, 1760], [860, 2310], [1850, 2310]] as const) pottedPlant(ctx, u, v, 1.1, violet);
}
function changing(ctx: PaintCtx) {
  plaque(ctx, 'LOCKER 9: IT’S ALIVE', 'B', 260, 1040, 1600, 196, aqua, ivory, 30); lockers(ctx, 276, 1010, 620, 'v', [aqua, lime, hot, sky], 150); for (const v of [1130, 1300, 1470]) { object(ctx, 440, v, 240, 40, g => { box(g, 440, v, 240, 40, 30, oak); for (let i = 0; i < 3; i++) box(g, 460 + i * 74, v + 6, 40, 26, 14, kit[(i + v / 170 | 0) % 7], 30); }); for (const u of [500, 640]) seatGuest(ctx, u, v + 26, 38, u > 600 ? 'left' : 'right', depth(u, v + 26) + 22); }
  signBoard(ctx, 700, 1030, 120, 'WHOSE SOCK IS MOVING?', hot, ivory); player(ctx, 390, 1260, { pose: 'gesture', flip: true, expression: 'surprised' }); player(ctx, 400, 1420, { pose: 'carry', flip: true, expression: 'surprised' });
  plaque(ctx, 'PROTEIN: TASTES OF CHALK', 'B', 260, 1760, 2300, 196, 0x8ba62f, ivory, 28); for (const v of [1710, 1880, 2050, 2210]) hang(ctx, 'B', 260, v, 130, 78, 88, v % 340 ? 'shelf' : 'menu', kit[(v / 170 | 0) % 7]); serviceCounter(ctx, 340, 1770, 430, 'v', 0x8ba62f, ivory, (g, u, v, z, i) => i % 2 ? [-12, 8].forEach((a, k) => drum(g, u + a, v, 8, 20, [hot, lime][k], z)) : (drum(g, u, v, 13, 9, slate, z), drum(g, u, v, 11, 28, kit[i % 7], z + 9))); for (const v of [1840, 2060]) player(ctx, 305, v, { pose: 'carry', flip: false }); lineUp(ctx, [[460, 1760], [460, 2220]], 52); for (const [i, [u, v]] of [[610, 1830], [690, 2010], [590, 2170], [480, 2320], [720, 2290]].entries()) roundTable(ctx, u, v, { laid: 'drinks', seat: kit[i + 1], seed: i });
}
function poolside(ctx: PaintCtx) {
  pool(ctx, { u0: 2010, v0: 1080, u1: 2740, v1: 1900 }, 5); plaque(ctx, 'NO BOMBING. NO PETTING. NO DAVE.', 'A', 953, 2460, 2800, 34, tomato, ivory, 24);
  for (const [i, [u, v]] of [[2090, 1150], [2300, 1170], [2520, 1140], [2660, 1200], [2140, 1320], [2400, 1330], [2620, 1340], [2080, 1480], [2300, 1500], [2560, 1480], [2180, 1650], [2420, 1640], [2650, 1660], [2100, 1810], [2330, 1820], [2540, 1800]].entries()) swimmer(ctx, u, v, kit[i % 7], i % 5 === 2 ? 'duck' : i % 5 === 4 ? 'ring' : undefined);
  // Lost trunks
  ctx.prop(depth(2360, 1560), g => { const p = P(2360, 1560, 4); g.poly([p.x - 20, p.y - 9, p.x + 20, p.y - 9, p.x + 23, p.y + 11, p.x + 4, p.y + 10, p.x, p.y, p.x - 4, p.y + 10, p.x - 23, p.y + 11]).fill(gold).stroke(ink); for (const x of [-12, 0, 12]) g.circle(p.x + x, p.y - 2, 3).fill(tomato); }); signBoard(ctx, 1960, 1960, 130, 'LOST: ONE PAIR OF TRUNKS', aqua, ivory);
  object(ctx, 2440, 1950, 60, 60, g => { for (const [a, b] of [[4, 4], [48, 4], [4, 48], [48, 48]]) box(g, 2440 + a, 1950 + b, 7, 7, 84, ivory); box(g, 2438, 1948, 64, 64, 8, tomato, 84); }); player(ctx, 2470, 1980, { pose: 'phone', flip: true, expression: 'detached' }, 92, 60);
  for (let i = 0; i < 6; i++) { const u = 1960 + i * 134; object(ctx, u, 2110, 60, 138, g => { box(g, u, 2110, 60, 138, 20, ivory); box(g, u + 3, 2113, 54, 132, 7, kit[i], 20); box(g, u, 2110, 60, 14, 46, kit[i], 20); }); if (i % 3 !== 2) seatGuest(ctx, u + 30, 2170, 34, i % 2 ? 'left' : 'right', depth(u + 60, 2200)); }
}
function outside(ctx: PaintCtx) {
  townEdge(ctx, { colors: [hot, lime, aqua, gold, violet, 0x6f8fc0], back: 'cars', right: 'bare' });
  // Track: hurdles, stitches and one mobility scooter overtaking
  for (let i = 0; i < 5; i++) for (const v of [560, 980, 1400, 1840]) if ((i + v / 20) % 3 < 1.5) object(ctx, 2872 + i * 72, v, 50, 14, g => { for (const a of [2, 44]) box(g, 2872 + i * 72 + a, v, 4, 12, 46, steel); box(g, 2870 + i * 72, v + 3, 54, 6, 12, i % 2 ? tomato : ivory, 40); });
  for (let i = 0; i < 16; i++) player(ctx, 2885 + (i % 5) * 72, 420 + i * 118, { pose: 'walk', flip: true, expression: 'stressed' }); signBoard(ctx, 3250, 640, 130, 'FINISH: 26 MILES BACK', violet, lime); for (const [i, [u, v]] of [[3400, 900], [3360, 1260], [3400, 1640], [3340, 2020]].entries()) picnic(ctx, u, v, kit[i], i);
  stall(ctx, 560, 2490, 220, 'GUILT-FREE CHIPS', 0x8ba62f, (g, u, v, z) => { drum(g, u, v, 11, 10, ivory, z); const p = P(u, v, z + 11); for (let k = 0; k < 5; k++) line(g, { x: p.x - 8 + k * 4, y: p.y }, { x: p.x - 10 + k * 5, y: p.y - 15 }, gold, 4); }); lineUp(ctx, [[540, 2630], [900, 2640]], 46); signBoard(ctx, 1620, 2470, 140, 'BOOTCAMP: CRY QUIETLY', hot, ivory); for (let i = 0; i < 6; i++) { const u = 1780 + (i % 3) * 130, v = 2460 + Math.floor(i / 3) * 110; isoFloor(ctx.ground.addChild(new Graphics()), u - 40, v - 26, 118, 52, kit[i]); downDog(ctx, u, v, kit[(i + 3) % 7]); }
}
function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[840, 780, 2], [1560, 880, 3], [2000, 880, 3], [2560, 850, 3], [1400, 1880, 3], [1180, 1920, 3], [1760, 1100, 2], [1200, 2320, 3], [1190, 2470, 4], [2280, 2010, 3], [2700, 2030, 3], [2620, 580, 2]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [[880, 880, 1880, 1000, 10, 1, 0, ['walk', 'phone', 'carry']], [830, 1780, 1880, 2030, 9, 2, 0, ['walk', 'phone', 'gesture']], [1420, 2060, 1880, 2340, 4, 3, 0, ['walk', 'carry']], [1000, 560, 1700, 660, 6, 1, 0, ['gesture', 'phone']], [1920, 970, 2800, 1050, 8, 1, 0, ['walk', 'stand']], [1920, 1930, 2800, 2090, 7, 1, 0, ['walk', 'stand']], [2300, 480, 2800, 900, 4, 2, 0, ['stand', 'gesture']], [440, 1010, 790, 1650, 2, 4, 0, ['stand', 'phone']], [530, 1720, 790, 2340, 2, 4, 0, ['walk', 'carry']], [280, 880, 850, 950, 5, 1, 0, ['walk']]], ['stressed', 'focused', 'annoyed', 'amused']); townCrowd(ctx);
}

export function gymBlueprint(): SceneBlueprint {
  return {
    id: 'gym', biome: 'gym', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [shell, studios, floor, changing, poolside, outside, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return v > 2820 && v < 3140 ? 0x8c959c : u > 2850 && u < 3230 && v < 2360 ? 0xd0634a : u > 860 && u < 1860 && v > 1000 && v < 1700 ? 0x4f7f9a : u > 260 && u < 2820 && v > 260 && v < 2360 ? 0xcdd2d5 : paving; },
    targetTint: 0xfbf9f2, camouflageCount: 40, crowdIntensity: 0, pigeonWidth: 67,
    crowdConfig: { minPerSector: 0, maxCharacters: 680, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['carry', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('gym', { u: 1470, v: 1950, z: 31 }, [{ u: 1180, v: 2094, z: 66 }, { u: 1560, v: 322, z: 74 }, { u: 2540, v: 2150, z: 44 }], [{ u: 374, v: 1980, z: 66 }, { u: 560, v: 1320, z: 48 }, { u: 2466, v: 664, z: 58 }], 0xd9b77a),
  };
}
