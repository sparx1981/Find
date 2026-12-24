import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, unproject } from '../engine/iso';
import { floorBoundary } from '../engine/spatial';
import { looseDog, television } from './black-friday-props';
import { box, drum, fine, gold, ink, ivory, line, navy, rope } from './iso-fittings';
import { object, signBoard, sofa, sofaSize } from './moving-props';
import { raisedDeck } from './public-interiors';
import { distributeCast, supportedHunt, tiledDeck } from './scene-details';
import type { PaintCtx, SceneBlueprint } from './schema';
import { seatGuest } from './seating';
import { bunting, butter, cakeStand, chat, floorLitter, hang, leaf, lineUp, lowWall, mint, picnic, pink, plaque, player, pottedPlant, roundTable, serviceCounter, setting, sky, slate, stall, steel, tomato, venueWall, walnut } from './venue-kit';
import { bigTop, toiletPan } from './venue-landmarks';
import { bouncyCastle, faceDown, flowerArch, gateway, townCrowd, townEdge, townGround, weddingCake } from './venue-attractions';
import { carpet, checker, curtain, garmentRail, meadow, parked, seatRow } from './venue-props';

const world = { width: 4096, height: 2732 };
const lawn = 0xa9cc82, blush = 0xf2c3cd, plum = 0x8a5b86, sage = 0x9dbb95;
const petals = [pink, ivory, 0xf7cfd9, tomato, butter];

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics()); townGround(g, 0xd8d3c4); meadow(g, { u0: -1300, v0: -1300, u1: 4600, v1: 2790 }, lawn);
  for (const [u, v, w, d] of [[260, 2360, 2700, 190], [2840, 260, 150, 2100], [1350, 2360, 220, 440]] as const) tiledDeck(g, { u0: u, v0: v, u1: u + w, v1: v + d }, .3, 0xe6dcc2, 62);
  tiledDeck(g, { u0: 260, v0: 260, u1: 2820, v1: 2360 }, .5, 0xeccf9f, 66); carpet(g, { u0: 260, v0: 260, u1: 1080, v1: 900 }, 0xd9a0ae);
  checker(g, { u0: 1540, v0: 760, u1: 2280, v1: 1340 }, ivory, 0x4d4a5b, 74); carpet(g, { u0: 260, v0: 920, u1: 760, v1: 1560 }, plum); checker(g, { u0: 2300, v0: 260, u1: 2820, v1: 1040 }, 0xe5efec, 0xb9d6cf, 58);
  checker(g, { u0: 260, v0: 1580, u1: 760, v1: 2360 }, 0xf3edf0, blush, 56); isoFloor(g, 640, 300, 74, 600, 0xc23f56);
  floorLitter(g, { u0: 280, v0: 280, u1: 2800, v1: 2340 }, 420, petals, 5); floorLitter(g, { u0: 1200, v0: 2380, u1: 1700, v1: 2760 }, 170, petals, 9);
}
function shell(ctx: PaintCtx) {
  for (const [a, b, c, t, k] of [[260, 1090, 0xf4dfe3, 0xc77a8c, 'panel'], [1090, 2290, 0xe3e9d7, 0x7f9f78, 'panel'], [2290, 2820, 0xe4f0ed, 0x559487, 'tile']] as const) venueWall(ctx, 'A', 260, a, b, 214, c, t, k);
  for (const [a, b, c, t, k] of [[260, 910, 0xf4dfe3, 0xc77a8c, 'panel'], [910, 1570, 0xd9c3de, plum, 'stripe'], [1570, 2360, 0xf7e7ea, 0xd07f93, 'tile']] as const) venueWall(ctx, 'B', 260, a, b, 214, c, t, k);
  lowWall(ctx, 'v', 1086, 260, 720, 60, blush); lowWall(ctx, 'v', 2290, 260, 860, 60, 0x9ec8be); lowWall(ctx, 'u', 1046, 2300, 2560, 60, 0x9ec8be);
  for (const [a, b] of [[260, 470], [620, 760]] as const) { lowWall(ctx, 'u', 906, a, b, 60, blush); lowWall(ctx, 'u', 1572, a, b, 60, plum); } for (const [a, b] of [[920, 1130], [1340, 1720], [1900, 2360]] as const) lowWall(ctx, 'v', 764, a, b, 60, a < 1500 ? plum : blush);
  for (const [a, b] of [[260, 1330], [1590, 2836]] as const) lowWall(ctx, 'u', 2360, a, b, 42, sage, true); lowWall(ctx, 'v', 2820, 260, 2360, 42, sage, true);
  gateway(ctx, 'A', 2360, 1350, 1570, 'JUST MARRIED (AGAIN)', plum);
}
function chapel(ctx: PaintCtx) {
  plaque(ctx, 'TILL DEBT DO US PART', 'B', 260, 330, 800, 196, 0xc77a8c, ivory, 30); for (const [a, w, k, c] of [[290, 110, 'window', sky], [430, 110, 'heart', tomato], [800, 110, 'window', sky], [950, 110, 'heart', tomato]] as const) hang(ctx, 'A', 260, a, w, 80, 100, k, c); for (const v of [300, 460, 620, 770]) hang(ctx, 'B', 260, v, 110, 74, 100, 'window', sky);
  flowerArch(ctx, 590, 330, 170, petals); for (const [u, v, f, p] of [[640, 400, false, 'gesture'], [710, 400, true, 'gesture'], [674, 330, false, 'stand']] as const) player(ctx, u, v, { pose: p, flip: f, expression: 'amused' });
  for (let r = 0; r < 5; r++) { seatRow(ctx, 330, 500 + r * 76, 4, 'u', ivory, { fill: .92 }); seatRow(ctx, 740, 500 + r * 76, 4, 'u', ivory, { fill: .92 }); }
  // The ex, standing to object
  player(ctx, 1030, 470, { pose: 'gesture', flip: true, expression: 'annoyed' }); signBoard(ctx, 960, 410, 120, 'I OBJECT. OBVIOUSLY.', tomato, ivory); for (const [u, v] of [[310, 330], [1030, 320], [310, 860]] as const) pottedPlant(ctx, u, v, 1.1, ivory);
}
function reception(ctx: PaintCtx) {
  // Top table and a best man in trouble
  plaque(ctx, 'WEDDING 3 OF 5: THE SPEECHES', 'A', 260, 1150, 1700, 198, 0x7f9f78, ivory, 30); raisedDeck(ctx, { u0: 1130, v0: 300, u1: 1660, v1: 470 }, 34, 0xc99a68, 6);
  ctx.prop(depth(1660, 262), g => { television(g, 1330, 258, 230, 98, 82, 0xf4f0e6); const p = P(1445, 276, 128); for (const [x, c] of [[-46, 0xe7b48d], [30, 0x9a6545]] as const) { g.circle(p.x + x, p.y + x * .56, 17).fill(c).stroke(ink).ellipse(p.x + x - 3, p.y + x * .56 - 14, 17, 8).fill(walnut).stroke(fine); } const q = P(1445, 276, 104); g.rect(q.x - 26, q.y - 4, 52, 13).fill(tomato).stroke(fine); });
  for (let i = 0; i < 6; i++) seatGuest(ctx, 1180 + i * 82, 368, 72, i % 2 ? 'left' : 'right', depth(1180 + i * 82, 368) + 14); ctx.prop(depth(1640, 450), g => { box(g, 1150, 396, 490, 58, 40, ivory, 34); for (let i = 0; i < 12; i++) { const p = P(1170 + i * 40, 454.6, 70); g.moveTo(p.x - 17, p.y - 8).quadraticCurveTo(p.x, p.y + 20, p.x + 17, p.y + 11).stroke({ ...fine, color: 0xc77a8c, width: 3 }); } for (let i = 0; i < 6; i++) setting(g, 1190 + i * 82, 424, 74, i % 2 ? 'drinks' : 'brunch', i); });
  player(ctx, 1710, 400, { pose: 'gesture', flip: true, expression: 'stressed' }); signBoard(ctx, 1760, 350, 130, 'BEST MAN: WRONG BRIDE', tomato, ivory);
  // Round tables, one of them cursed
  for (const [i, [u, v]] of [[900, 1040], [1130, 940], [1360, 860], [900, 1290], [1140, 1190], [1370, 1110], [900, 1540], [1140, 1450], [1380, 1370], [900, 1800], [1150, 1720], [1400, 1640], [1640, 1520], [920, 2060], [1660, 1780], [1890, 1660], [2130, 1560], [1910, 1910], [2150, 1810], [2370, 1700]].entries()) roundTable(ctx, u, v, { top: ivory, seat: [blush, sage, gold][i % 3], laid: i % 3 === 2 ? 'cards' : i % 2 ? 'drinks' : 'brunch', seed: i });
  signBoard(ctx, 1330, 1000, 120, 'TABLE 9: SORRY', plum, ivory); for (const [u, v, w] of [[1250, 720, 1040], [2060, 2100, 1700]] as const) bunting(ctx, P(u, v, 170), P(u + 360, w === 1040 ? 640 : 2020, 170), petals, 36);
  weddingCake(ctx, 1190, 2060, true); player(ctx, 1090, 2070, { pose: 'gesture', flip: false, expression: 'surprised' }); player(ctx, 1290, 2140, { pose: 'gesture', flip: true, expression: 'surprised' }); player(ctx, 1230, 2190, { pose: 'phone', flip: true, expression: 'amused' }); signBoard(ctx, 1310, 2000, 120, 'DO NOT LEAN', tomato, ivory);
}
function party(ctx: PaintCtx) {
  // Band, dance floor and the uncle everyone warned you about
  plaque(ctx, 'THE AWKWARD UNCLES', 'A', 260, 1830, 2250, 198, plum, gold, 32); raisedDeck(ctx, { u0: 1780, v0: 300, u1: 2260, v1: 540 }, 46, 0x8a5b6e, 6); curtain(ctx, 'u', 288, 1790, 2260, 0xa63f58, 150, 40);
  ctx.prop(depth(2050, 380), g => { for (const [u, v, r, c] of [[2020, 380, 25, tomato], [2080, 384, 22, gold]] as const) { drum(g, u, v, r, 30, c, 46); drum(g, u, v, r + 1, 4, ivory, 76); } }); for (const [u, v] of [[1840, 430], [1940, 470], [2050, 350], [2170, 440]] as const) player(ctx, u, v, { pose: 'gesture', flip: u > 2000, expression: 'amused', archetype: u > 2100 ? 'elderly' : undefined }, 46);
  for (const u of [1790, 2206]) ctx.prop(depth(u + 50, 530), g => { for (let i = 0; i < 2; i++) { box(g, u, 480, 48, 46, 46, slate, 46 + i * 47); const p = P(u + 24, 526.6, 69 + i * 47); g.circle(p.x, p.y, 15).fill(navy).stroke(fine).circle(p.x, p.y, 6).fill(steel); } });
  for (let i = 0; i < 26; i++) player(ctx, 1580 + (i % 7) * 96 + (i * 17) % 24, 790 + Math.floor(i / 7) * 130 + (i * 29) % 30, { pose: i % 5 === 4 ? 'phone' : 'gesture', flip: i % 2 > 0, expression: 'amused', archetype: i % 6 === 0 ? 'elderly' : undefined });
  signBoard(ctx, 1560, 1330, 130, 'NO WORMS AFTER 60', gold, navy); faceDown(ctx, 1960, 1210, tomato);
  // Kitchen
  plaque(ctx, 'CHICKEN OR REGRET?', 'A', 260, 2340, 2590, 196, 0x559487, ivory, 28); serviceCounter(ctx, 2330, 290, 470, 'u', 0x559487, steel, (g, u, v, z, i) => { drum(g, u, v, 18, 18, i % 2 ? steel : tomato, z); const p = P(u, v, z + 22); g.circle(p.x + 4, p.y - 9, 8).fill({ color: ivory, alpha: .8 }).stroke({ ...fine, width: 1 }); }); serviceCounter(ctx, 2360, 760, 380, 'u', 0x559487, ivory, (g, u, v, z, i) => [-26, 0, 26].forEach((a, k) => setting(g, u + a, v, z, (i + k) % 2 ? 'brunch' : 'drinks', i + k)));
  for (let i = 0; i < 6; i++) player(ctx, 2370 + i * 66, 460 + (i % 3) * 90, { pose: i % 2 ? 'carry' : 'gesture', flip: i % 2 > 0, expression: 'stressed' });
  // Buffet and sweet cart
  serviceCounter(ctx, 2660, 1140, 420, 'v', sage, ivory, (g, u, v, z, i) => i % 2 ? cakeStand(g, u, v, z, i) : setting(g, u, v, z, 'brunch', i)); plaque(ctx, 'BUFFET: ELBOWS OUT', 'B', 2729, 1170, 1530, 34, plum, ivory, 26); lineUp(ctx, [[2580, 1130], [2580, 1600]], 52);
  stall(ctx, 2480, 1980, 220, 'SHOTS & SORROW', plum, (g, u, v, z, i) => { for (const a of [-12, 0, 12]) drum(g, u + a, v, 5, 11, petals[(i + a / 12 + 5) % 5], z); }); for (const [u, v] of [[1720, 2130], [1960, 2150]] as const) { ctx.fixture({ u0: u, v0: v, u1: u + sofaSize.w, v1: v + sofaSize.d }, g => sofa(g, u, v, blush)); for (const b of [v + 44, v + 104]) seatGuest(ctx, u + 38, b, 39, 'right', depth(u + 38, b) + 48); }
}
function sideRooms(ctx: PaintCtx) {
  plaque(ctx, 'FREE BAR (UNTIL 7.05)', 'B', 260, 1000, 1480, 196, plum, gold, 30); for (const v of [940, 1100, 1260, 1420]) hang(ctx, 'B', 260, v, 130, 80, 92, 'shelf', [tomato, gold, leaf, sky][(v / 160 | 0) % 4]);
  serviceCounter(ctx, 380, 990, 480, 'v', plum, ivory, (g, u, v, z, i) => { for (const a of [-14, 0, 14]) drum(g, u + a, v, 5, i % 2 ? 22 : 13, [leaf, gold, tomato][(i + a / 14 + 3) % 3], z); }); for (const v of [1040, 1190, 1340]) player(ctx, 335, v, { pose: 'carry', flip: false, expression: 'stressed' }); lineUp(ctx, [[500, 960], [500, 1530]], 48); lineUp(ctx, [[590, 960], [590, 1530]], 54);
  // Ladies: bridal extraction in progress
  plaque(ctx, 'LADIES: DRESS EXTRACTION UNIT', 'B', 260, 1640, 2200, 196, 0xd07f93, ivory, 28); for (const [i, v] of [1650, 1830, 2010].entries()) { hang(ctx, 'B', 260, v, 86, 86, 80, 'mirror', gold); object(ctx, 300, v + 4, 58, 60, g => toiletPan(g, 330, v + 40)); lowWall(ctx, 'u', v + 100, 276, 400, 104, [pink, mint, sky][i]); }
  ctx.prop(depth(330, 1880) + 40, g => { const p = P(340, 1880, 0); g.moveTo(p.x - 52, p.y + 8).bezierCurveTo(p.x - 40, p.y - 50, p.x - 14, p.y - 62, p.x, p.y - 62).bezierCurveTo(p.x + 16, p.y - 62, p.x + 42, p.y - 48, p.x + 54, p.y + 8).quadraticCurveTo(p.x, p.y + 28, p.x - 52, p.y + 8).fill(ivory).stroke(ink); for (const x of [-26, -6, 16]) g.moveTo(p.x + x * .4, p.y - 58).quadraticCurveTo(p.x + x, p.y - 22, p.x + x * 1.5, p.y + 12).stroke(fine); line(g, { x: p.x - 9, y: p.y - 60 }, { x: p.x - 21, y: p.y - 101 }, 0x26201e, 11); line(g, { x: p.x - 9, y: p.y - 60 }, { x: p.x - 21, y: p.y - 101 }, 0xe7b48d, 7); line(g, { x: p.x + 9, y: p.y - 60 }, { x: p.x + 21, y: p.y - 101 }, 0x26201e, 11); line(g, { x: p.x + 9, y: p.y - 60 }, { x: p.x + 21, y: p.y - 101 }, 0xe7b48d, 7); g.circle(p.x, p.y - 72, 13).fill(0xe7b48d).stroke(ink).ellipse(p.x, p.y - 84, 15, 9).fill(walnut).stroke(fine); });
  for (const [u, v, f] of [[430, 1870, true], [440, 1950, true], [490, 1800, true]] as const) player(ctx, u, v, { pose: 'gesture', flip: f, expression: 'stressed' }); serviceCounter(ctx, 330, 2200, 360, 'u', blush, ivory, (g, u, v, z) => { const p = P(u, v, z); g.ellipse(p.x, p.y, 19, 10).fill(0xcfe3e8).stroke(fine); }); lineUp(ctx, [[680, 1640], [680, 2120]], 54); garmentRail(ctx, 560, 1640, 200, 'v', petals);
}
function garden(ctx: PaintCtx) {
  townEdge(ctx, { colors: [blush, sage, plum, gold, 0x6f8fc0, pink], back: 'field', right: 'bare' });
  bouncyCastle(ctx, 3000, 1500, pink, 0x7fc6d6); for (const [u, v] of [[3070, 1600], [3150, 1650]] as const) player(ctx, u, v, { pose: 'gesture', flip: u > 3100, expression: 'amused' }, 36); signBoard(ctx, 2990, 1790, 130, 'GROOM: OFF. NOW.', tomato, ivory);
  bigTop(ctx, 3000, 560, 420, 380, blush); for (const [i, [u, v]] of [[3120, 690], [3310, 700], [3130, 860], [3320, 860]].entries()) roundTable(ctx, u, v, { top: ivory, seat: [pink, sage][i % 2], laid: 'drinks', seed: i }); signBoard(ctx, 3010, 970, 130, 'QUIET TENT. IT WASN’T.', plum, ivory);
  // The car, already regretting it
  parked(ctx, [[1010, 2560, 'hatch', ivory]]); ctx.prop(depth(1250, 2660), g => { for (let i = 0; i < 5; i++) { const a = P(1000, 2580 + i * 13, 12), b = P(930 - i * 12, 2570 + i * 22, 5); rope(g, a, b, 9); drum(g, 926 - i * 12, 2570 + i * 22, 7, 14, i % 2 ? tomato : steel); } }); signBoard(ctx, 1100, 2700, 140, 'HONEYMOON (BUDGET)', plum, ivory);
  for (const [i, [u, v]] of [[3090, 2070], [3300, 2140], [430, 2540], [2400, 2560], [3060, 2380]].entries()) picnic(ctx, u, v, [blush, sage, butter, sky, pink][i], i); looseDog(ctx, 1760, 2470); for (const [u, v] of [[1300, 2440], [1620, 2440], [2900, 1200]] as const) pottedPlant(ctx, u, v, 1.2, ivory);
}
function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[820, 960, 2], [1500, 620, 3], [2380, 1160, 3], [2380, 1400, 3], [1660, 1980, 3], [1480, 1880, 3], [2300, 2080, 3], [2720, 1740, 3], [1450, 2250, 4], [1450, 2460, 4], [800, 2230, 3], [2060, 660, 3], [1270, 580, 3], [3060, 1340, 3], [3420, 1220, 3]] as const) chat(ctx, u, v, n, 'amused');
  distributeCast(ctx, [[790, 900, 1530, 2330, 8, 10, 0, ['carry', 'gesture', 'phone']], [1500, 1400, 2620, 2320, 10, 8, 0, ['walk', 'carry', 'gesture']], [2300, 860, 2640, 1600, 3, 5, 0, ['carry', 'walk']], [1110, 500, 1540, 860, 5, 3, 0, ['carry', 'gesture']]], ['amused', 'neutral', 'surprised', 'annoyed']); townCrowd(ctx);
}

export function weddingBlueprint(): SceneBlueprint {
  return {
    id: 'wedding', biome: 'wedding', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [shell, chapel, reception, party, sideRooms, garden, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return v > 2820 && v < 3140 && true ? 0x8c959c : u > 260 && u < 2820 && v > 260 && v < 2360 ? 0xe3c596 : lawn; },
    targetTint: 0xfbf9f2, camouflageCount: 40, crowdIntensity: 0, pigeonWidth: 67,
    crowdConfig: { minPerSector: 0, maxCharacters: 680, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['carry', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('wedding', { u: 2520, v: 1640, z: 31 }, [{ u: 2540, v: 800, z: 66 }, { u: 414, v: 1230, z: 66 }, { u: 3130, v: 1610, z: 38 }], [{ u: 2590, v: 2050, z: 68 }, { u: 520, v: 2234, z: 66 }, { u: 1450, v: 424, z: 78 }], 0xd9b77a),
  };
}
