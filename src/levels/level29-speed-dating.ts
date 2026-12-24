import { Graphics } from 'pixi.js';
import { P, depth, unproject } from '../engine/iso';
import { floorBoundary } from '../engine/spatial';
import { box, fine, gold, ink, ivory, line, navy } from './iso-fittings';
import { floorLamp, object, rug, signBoard, sofa, sofaSize } from './moving-props';
import { raisedDeck, stairs } from './public-interiors';
import { distributeCast, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { bunting, chat, floorLitter, hang, leaf, lineUp, lowWall, oak, pink, plaque, player, pottedPlant, roundTable, serviceCounter, sky, stool, tillPoint, tomato, venueWall, walnut } from './venue-kit';
import { carpet, checker, garmentRail } from './venue-props';
import { faceDown, flowerArch, gateway, townCrowd, townEdge, townGround } from './venue-attractions';
import { doubleBed, portaloo } from './venue-landmarks';
import { acrossTheRoad, basins, bottles, cocktails, coffin, cubicles, inflatable, micStand, performer, speaker } from './venue-nightlife';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const rose = 0xd9486e, blush = 0xf6d3d8, burgundy = 0x8c2f4a, cream = 0xf8ecd9, teal = 0x3f8f92, paving = 0xddd5cb;
const suits = [rose, teal, gold, 0x7a5a9a, tomato, sky, leaf];

function heart(g: Graphics, x: number, y: number, s: number, color: number) {
  g.moveTo(x, y + s).bezierCurveTo(x - s * 2, y - s * .4, x - s * .9, y - s * 1.7, x, y - s * .6).bezierCurveTo(x + s * .9, y - s * 1.7, x + s * 2, y - s * .4, x, y + s).fill(color);
}

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics()); townGround(g, paving);
  tiledDeck(g, { u0: 260, v0: 260, u1: 2820, v1: 2360 }, .5, 0xe3bd8c, 64); carpet(g, { u0: 900, v0: 620, u1: 2820, v1: 1720 }, 0xc4506f, 60);
  checker(g, { u0: 260, v0: 940, u1: 860, v1: 1560 }, 0xf6f0ea, 0xf0b6bf, 52); carpet(g, { u0: 260, v0: 1560, u1: 860, v1: 2360 }, 0x4d8f8c, 54); carpet(g, { u0: 260, v0: 260, u1: 860, v1: 940 }, 0x7a5a9a, 54);
  for (let u = 960; u < 2800; u += 150) for (let v = 680; v < 1700; v += 150) { const p = P(u + (v / 150 % 2 < 1 ? 0 : 70), v); heart(g, p.x, p.y, 11, 0xe58ba0); }
  floorLitter(g, { u0: 900, v0: 640, u1: 2800, v1: 2330 }, 160, [0xffffff, 0xf7a8bb, gold, rose], 8);
}

function shell(ctx: PaintCtx) {
  for (const [a, b, c, t, k] of [[260, 870, 0xcbb9dd, 0x5f4580, 'stripe'], [870, 2820, blush, burgundy, 'panel']] as const) venueWall(ctx, 'A', 260, a, b, 214, c, t, k);
  for (const [a, b, c, t, k] of [[260, 940, 0xcbb9dd, 0x5f4580, 'stripe'], [940, 1560, 0xf7e3e4, rose, 'tile'], [1560, 2360, 0x9cc9c3, teal, 'panel']] as const) venueWall(ctx, 'B', 260, a, b, 214, c, t, k);
  for (const [a, b] of [[260, 480], [680, 1120], [1320, 1700], [1900, 2360]] as const) lowWall(ctx, 'v', 866, a, b, 62, burgundy); lowWall(ctx, 'u', 940, 260, 860, 62, burgundy); lowWall(ctx, 'u', 1560, 260, 560, 62, burgundy); lowWall(ctx, 'u', 1560, 740, 860, 62, burgundy);
  for (const [a, b] of [[260, 1500], [1840, 2836]] as const) lowWall(ctx, 'u', 2360, a, b, 42, burgundy, true); lowWall(ctx, 'v', 2820, 260, 2360, 42, burgundy, true); gateway(ctx, 'A', 2360, 1520, 1820, 'HOTEL DESPERADO', burgundy, gold);
}

function stage(ctx: PaintCtx) {
  // The host has been divorced four times and is very encouraging
  raisedDeck(ctx, { u0: 1480, v0: 290, u1: 2140, v1: 540 }, 42, rose, 6); stairs(ctx, 1760, 540, 116, 66, 42, 0, 4); plaque(ctx, 'THREE MINUTES TO RUIN YOUR LIFE', 'A', 260, 1300, 2320, 198, burgundy, gold, 38);
  for (const [i, u] of [920, 1060, 1200, 1340, 2170, 2310, 2450, 2590, 2710].entries()) hang(ctx, 'A', 260, u, 92, 76, 90, i % 2 ? 'heart' : 'window', i % 2 ? rose : suits[i % 7], cream); hang(ctx, 'A', 260, 1750, 130, 84, 92, 'clock', ivory);
  for (const u of [1494, 2076]) speaker(ctx, u, 300, 'v', 42); micStand(ctx, 1800, 450, 42); performer(ctx, 1770, 410, 42, 'gesture', 'amused'); performer(ctx, 1980, 430, 42, 'gesture', 'surprised', true); performer(ctx, 1600, 430, 42, 'phone', 'detached');
  signBoard(ctx, 1420, 610, 130, 'DING! SWAP! SORRY!', gold, burgundy); flowerArch(ctx, 2420, 420, 180, [rose, ivory, pink, gold]); performer(ctx, 2500, 480, 0, 'gesture', 'amused'); signBoard(ctx, 2600, 560, 128, 'TOO SOON, DEBORAH', burgundy, gold);
  bunting(ctx, P(900, 640, 190), P(1700, 640, 190), [rose, ivory, gold], 34); bunting(ctx, P(1960, 640, 190), P(2780, 640, 190), [rose, ivory, gold], 34);
}

function dates(ctx: PaintCtx) {
  const cards = ['STILL LIVES WITH MUM', 'MUM CAME TOO', 'TABLE 9: YOUR EX', 'ALLERGIC TO HER CAT', 'HE BROUGHT A SPREADSHEET', 'SHE BROUGHT A LAWYER', 'FINISHING OTHER’S SENTENCES', 'TWINS. DON’T ASK.', 'ACTUALLY GOING WELL'];
  for (let i = 0; i < 28; i++) { const u = 1000 + i % 7 * 262, v = 740 + Math.floor(i / 7) * 262 + i % 2 * 34; roundTable(ctx, u, v, { laid: i % 4 === 2 ? 'paper' : 'drinks', seat: suits[i % 7], top: i % 3 ? ivory : oak, seed: i }); }
  for (const [i, [u, v]] of [[1090, 850], [1620, 880], [2150, 860], [2560, 900], [1330, 1130], [1880, 1120], [2420, 1140], [1090, 1390], [1650, 1400]].entries()) signBoard(ctx, u, v, 118, cards[i], suits[i % 7], ivory);
  // A cardboard cutout is having the best night of anyone here
  object(ctx, 2660, 1440, 26, 40, g => { const p = P(2673, 1460); g.poly([p.x - 20, p.y + 4, p.x + 20, p.y + 4, p.x + 10, p.y - 8, p.x - 10, p.y - 8]).fill(walnut).stroke(fine).roundRect(p.x - 26, p.y - 112, 52, 108, 16).fill(ivory).stroke(ink).roundRect(p.x - 18, p.y - 68, 36, 62, 6).fill(navy).stroke(fine).circle(p.x, p.y - 88, 15).fill(0xf1cda9).stroke(fine).moveTo(p.x - 7, p.y - 84).quadraticCurveTo(p.x, p.y - 77, p.x + 7, p.y - 84).stroke(fine); for (const x of [-5, 5]) g.circle(p.x + x, p.y - 90, 2).fill(navy); }); signBoard(ctx, 2560, 1540, 120, 'BEST LISTENER HERE', teal, ivory); chat(ctx, 2600, 1340, 3);
  // One hiding under the tablecloth
  ctx.prop(depth(1545, 1290), g => { const p = P(1530, 1275, 5); for (const [c, w] of [[0x26201e, 24], [navy, 19]] as const) g.moveTo(p.x, p.y).lineTo(p.x + 42, p.y + 13).stroke({ color: c, width: w, cap: 'round' }); g.ellipse(p.x + 60, p.y + 15, 13, 8).fill(walnut).stroke(fine).ellipse(p.x + 54, p.y + 24, 13, 8).fill(walnut).stroke(fine); });
  for (const [u, v, f] of [[1120, 700, false], [1390, 960, true], [1910, 960, false], [2180, 1240, true], [1120, 1220, false], [1640, 1500, true], [2440, 1500, false], [2790, 860, true]] as const) player(ctx, u, v, { pose: 'gesture', flip: f, expression: f ? 'surprised' : 'annoyed' });
}

function cloakroom(ctx: PaintCtx) {
  plaque(ctx, 'COATS & BAGGAGE (EMOTIONAL)', 'A', 260, 290, 840, 198, 0x5f4580, gold, 32); for (const [i, v] of [360, 520, 680].entries()) garmentRail(ctx, 320, v, 260, 'u', [suits[i], suits[i + 1], navy, ivory]);
  serviceCounter(ctx, 640, 420, 380, 'v', 0x5f4580, ivory, (g, u, v, z, i) => { if (i % 3 === 2) return tillPoint(g, u, v, z); box(g, u - 16, v - 14, 30, 26, 18 + i % 2 * 8, suits[i % 7], z); }); for (const v of [500, 690]) player(ctx, 600, v, { pose: 'carry', flip: false, expression: 'detached' }); lineUp(ctx, [[790, 420], [800, 860]], 48);
  for (const [i, v] of [330, 480, 640, 790].entries()) hang(ctx, 'B', 260, v, 90, 78, 90, i % 2 ? 'poster' : 'frame', suits[i], cream); object(ctx, 330, 830, 90, 60, g => { for (const [i, c] of [navy, tomato, teal].entries()) box(g, 330 + i * 4, 830, 90 - i * 10, 60, 18, c, i * 18); });
}

function loos(ctx: PaintCtx) {
  plaque(ctx, 'LOOS: PLOT YOUR ESCAPE', 'B', 260, 970, 1530, 198, rose, ivory, 32); cubicles(ctx, 290, 966, 'u', rose, ['busy', 'shut', 'party', 'open']); basins(ctx, 282, 1130, 180, 'v', burgundy);
  // Out of the window with a rope made of tablecloths
  hang(ctx, 'B', 260, 1350, 150, 62, 110, 'window', ivory); ctx.prop(depth(300, 1470), g => { const p = P(268, 1425, 92); for (const s of [0, 20]) { line(g, { x: p.x + s, y: p.y }, { x: p.x + s + 5, y: p.y + 40 }, 0x26201e, 19); line(g, { x: p.x + s, y: p.y }, { x: p.x + s + 5, y: p.y + 40 }, navy, 14); g.ellipse(p.x + s + 9, p.y + 46, 12, 7).fill(tomato).stroke(fine); } g.ellipse(p.x + 10, p.y - 5, 27, 17).fill(navy).stroke(ink); for (let i = 0; i < 5; i++) g.ellipse(p.x + 48 + i * 3, p.y + 10 + i * 17, 9, 11).fill(i % 2 ? ivory : 0xf7a8bb).stroke(fine); });
  signBoard(ctx, 420, 1470, 122, 'SHE SAID “BACK IN A SEC”', burgundy, ivory); lineUp(ctx, [[480, 1370], [780, 1430]], 50); for (const [u, v] of [[520, 1180], [660, 1240], [780, 1180]] as const) player(ctx, u, v, { pose: 'phone', flip: u > 600, expression: 'stressed' });
}

function lounge(ctx: PaintCtx) {
  plaque(ctx, 'THE LOVE SHACK-UP BAR', 'B', 260, 1600, 2320, 198, teal, gold, 36); for (const [i, v] of [1600, 1760, 1920, 2080, 2220].entries()) hang(ctx, 'B', 260, v, 124, 72, 92, i === 2 ? 'mirror' : 'shelf', suits[i]);
  serviceCounter(ctx, 370, 1620, 620, 'v', teal, 0xf0c98a, (g, u, v, z, i) => i % 5 === 4 ? tillPoint(g, u, v, z) : i % 2 ? bottles(g, u, v, z, i) : cocktails(g, u, v, z, i)); for (const v of [1720, 1950, 2140]) player(ctx, 325, v, { pose: 'carry', flip: false, expression: 'amused' });
  for (const [i, v] of [1660, 1760, 1860, 1990, 2090, 2190].entries()) { ctx.prop(depth(486, v), g => stool(g, 486, v, suits[i], 44)); if (i !== 2) seatGuest(ctx, 486, v, 50, i % 2 ? 'left' : 'right', depth(486, v) + 2); }
  for (const [i, [u, v]] of [[660, 1690], [740, 1900], [640, 2100], [760, 2260]].entries()) roundTable(ctx, u, v, { laid: 'drinks', seat: suits[i], top: walnut, seed: i + 40 }); signBoard(ctx, 600, 2270, 116, 'TABLE FOR ONE', burgundy, ivory);
}

function lobby(ctx: PaintCtx) {
  serviceCounter(ctx, 960, 1830, 400, 'u', burgundy, ivory, (g, u, v, z, i) => { if (i % 3 === 1) return tillPoint(g, u, v, z); const p = P(u, v, z); box(g, u - 15, v - 12, 28, 24, 4 + i % 2 * 5, ivory, z); heart(g, p.x, p.y - 16, 7, rose); }); for (const u of [1040, 1250]) player(ctx, u, 1795, { pose: 'gesture', flip: u > 1100, expression: 'amused' }); plaque(ctx, 'NAME BADGES (LIE IF YOU LIKE)', 'A', 1899, 980, 1340, 34, burgundy, gold, 24); lineUp(ctx, [[980, 1960], [1420, 1960], [1420, 2040], [980, 2040]], 50);
  // Rooms by the hour, for the optimists
  rug(ctx.ground.addChild(new Graphics()), 2300, 1820, 460, 300, rose); doubleBed(ctx, 2480, 1840, rose, 2); signBoard(ctx, 2380, 2060, 130, 'DEMO BED. PLEASE STOP.', burgundy, ivory); floorLamp(ctx, 2440, 1830, gold);
  coffin(ctx, 2560, 2200, 0x6b4630); signBoard(ctx, 2700, 2230, 118, 'TILL DEATH: SEE STEVE', navy, gold); inflatable(ctx, 2290, 2000, 'flamingo', 0xf58fb5); signBoard(ctx, 2170, 2060, 116, 'HIS PLUS ONE', rose, ivory);
  for (const [i, [u, v]] of [[1500, 1850], [1740, 1850], [1980, 1850], [1120, 2130]].entries()) { const { w, d } = sofaSize; object(ctx, u, v, w, d, g => sofa(g, u, v, suits[i])); for (const k of [38, 98]) seatGuest(ctx, u + 42, v + k, 42, 'right', depth(u + w, v + d) + 3); }
  for (const [i, [u, v]] of [[1370, 2210], [1620, 2150], [1880, 2170], [2080, 2250], [980, 2250], [2400, 2260]].entries()) roundTable(ctx, u, v, { laid: 'drinks', seat: suits[i + 1], top: ivory, seed: i + 60 }); faceDown(ctx, 1700, 2260, teal);
  signBoard(ctx, 1620, 2040, 126, 'MATCHES: 0. FIRES: 1.', gold, burgundy); for (const [u, v] of [[930, 1770], [2780, 1780], [2780, 2330], [930, 2330], [930, 330], [2780, 320]] as const) pottedPlant(ctx, u, v, 1.1, rose);
}

function outside(ctx: PaintCtx) {
  townEdge(ctx, { colors: suits, back: 'park', right: 'cars' }); acrossTheRoad(ctx, ['FLOWERS: SORRY AGAIN', 'SPARE KEYS CUT', 'DIVORCE LAWYER'], [0xc4487a, 0x7a5aa8, 0x3f5f95]); signBoard(ctx, 1920, 2480, 130, 'GETAWAY CARS THIS WAY', burgundy, gold); player(ctx, 2100, 2470, { pose: 'phone', flip: true, expression: 'stressed' });
  signBoard(ctx, 140, 1360, 118, 'LANDING ZONE', gold, burgundy); chat(ctx, 160, 1560, 2); for (const [i, u] of [480, 570].entries()) portaloo(ctx, u, 2470, suits[i], i ? 'party' : 'shut'); signBoard(ctx, 820, 2490, 126, 'MARRIED? WRONG QUEUE', rose, ivory); lineUp(ctx, [[860, 2600], [1250, 2610]], 48); faceDown(ctx, 2360, 2500, rose);
}

function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[950, 560, 3], [1240, 480, 4], [2250, 620, 3], [2700, 700, 3], [2040, 1980, 4], [2220, 1780, 3], [1460, 1780, 3], [2200, 2250, 3], [1500, 2280, 3], [440, 430, 2]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [[900, 620, 2790, 710, 14, 1, 0, ['walk', 'carry', 'gesture']], [900, 780, 2790, 1720, 12, 6, 0, ['walk', 'gesture', 'phone', 'carry']], [900, 1740, 2790, 2330, 15, 5, 0, ['walk', 'carry', 'phone', 'gesture']], [560, 1600, 840, 2330, 2, 6, 0, ['walk', 'carry']], [290, 300, 840, 900, 4, 3, 0, ['walk', 'carry']], [900, 330, 1460, 600, 6, 2, 0, ['walk', 'gesture', 'phone']]], ['stressed', 'annoyed', 'surprised', 'amused']); townCrowd(ctx);
}

export function speedDatingBlueprint(): SceneBlueprint {
  return {
    id: 'speed-dating', biome: 'speed-dating', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [shell, stage, dates, cloakroom, loos, lounge, lobby, outside, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return v > 2820 && v < 3140 ? 0x8c959c : u > 900 && u < 2820 && v > 620 && v < 1720 ? 0xc4506f : u > 260 && u < 2820 && v > 260 && v < 2360 ? 0xe3bd8c : paving; },
    targetTint: 0xfdf6f2, camouflageCount: 40, crowdIntensity: 0, pigeonWidth: 67,
    crowdConfig: { minPerSector: 0, maxCharacters: 680, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['carry', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('speed-dating', { u: 2170, v: 1860, z: 31 }, [{ u: 1786, v: 774, z: 47 }, { u: 404, v: 1900, z: 66 }, { u: 1170, v: 1864, z: 66 }], [{ u: 1262, v: 1298, z: 47 }, { u: 404, v: 2100, z: 66 }, { u: 1880, v: 2170, z: 47 }], 0xe0a9b0),
  };
}
