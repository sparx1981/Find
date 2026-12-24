import { Graphics } from 'pixi.js';
import { P, depth, unproject, wallQuad } from '../engine/iso';
import { ellipseFootprint, floorBoundary } from '../engine/spatial';
import { looseDog, queueRails } from './black-friday-props';
import { box, drum, fine, gold, ink, ivory, line, navy } from './iso-fittings';
import { object, signBoard } from './moving-props';
import { raisedDeck } from './public-interiors';
import { distributeCast, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { bicycle, cakeStand, chat, espressoMachine, floorLitter, hang, lineUp, longTable, lowWall, mint, oak, picnic, pink, plaque, player, pottedPlant, roundTable, serviceCounter, sky, slate, stall, steel, tillPoint, tomato, venueWall, walnut } from './venue-kit';
import { carpet, checker, garmentRail, meadow, seatRow } from './venue-props';
import { gateway, painting, sculpture, townCrowd, townEdge, townGround } from './venue-attractions';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const wine = 0x8d4560, teal = 0x3f7f86, lilac = 0xb9a5d3, paving = 0xdcd8cc;
const paint = [tomato, sky, gold, pink, mint, 0x7d66a8, 0xf39a3a];
function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics()); townGround(g, paving); meadow(g, { u0: 2840, v0: 260, u1: 4600, v1: 2360 }, 0xb4d38e); tiledDeck(g, { u0: 2840, v0: 1100, u1: 3700, v1: 1260 }, .3, 0xe6dcc2, 62);
  tiledDeck(g, { u0: 260, v0: 260, u1: 2820, v1: 2360 }, .5, 0xe9d8b6, 82); carpet(g, { u0: 260, v0: 260, u1: 960, v1: 960 }, 0xc65e63, 64); checker(g, { u0: 980, v0: 260, u1: 1700, v1: 960 }, 0xf1ede2, 0xc9d9d6, 78); carpet(g, { u0: 1720, v0: 260, u1: 2280, v1: 960 }, 0x5f86b0, 64); checker(g, { u0: 2300, v0: 260, u1: 2820, v1: 1180 }, 0xf6e3bd, 0xe7b968, 62);
  carpet(g, { u0: 260, v0: 1000, u1: 840, v1: 1660 }, lilac, 60); checker(g, { u0: 260, v0: 1700, u1: 840, v1: 2360 }, 0xf3e6cf, 0x9fc7bd, 58); carpet(g, { u0: 2020, v0: 1300, u1: 2820, v1: 2360 }, wine, 66);
  for (const [i, [u, v, w, h]] of [[1180, 1500, 120, 52], [1300, 1580, 90, 36], [1110, 1610, 70, 30]].entries()) { const p = P(u, v); g.ellipse(p.x, p.y, w, h).fill([tomato, sky, gold][i]).stroke(fine); }
  floorLitter(g, { u0: 280, v0: 980, u1: 2800, v1: 2340 }, 120, paint, 5);
}
function shell(ctx: PaintCtx) {
  for (const [a, b, c, t] of [[260, 970, 0xf3d8d2, 0xa9474d], [970, 1710, 0xf2efe5, slate], [1710, 2290, 0xd5e3ee, 0x46719c], [2290, 2820, 0xf9e7bd, 0xc98a31]] as const) venueWall(ctx, 'A', 260, a, b, 236, c, t, 'panel');
  for (const [a, b, c, t] of [[260, 980, 0xf3d8d2, 0xa9474d], [980, 1680, 0xe4daf0, 0x7d66a8], [1680, 2360, 0xd9ebe5, teal]] as const) venueWall(ctx, 'B', 260, a, b, 236, c, t, 'panel');
  for (const [u, a, b, c] of [[966, 260, 620, 0xe9b5b0], [1706, 260, 620, 0xc3cfd3], [2286, 260, 760, 0xe9c987], [846, 1000, 1210, lilac], [846, 1420, 1780, lilac], [846, 1960, 2360, 0x9fc7bd], [2006, 1300, 1560, 0xb77487], [2006, 1820, 2360, 0xb77487]] as const) lowWall(ctx, 'v', u, a, b, 66, c);
  for (const [v, a, b, c] of [[976, 260, 500, lilac], [976, 700, 1160, 0xc3cfd3], [976, 1440, 1880, 0xc3cfd3], [976, 2060, 2300, 0xc3cfd3], [1676, 260, 660, 0x9fc7bd], [1290, 2020, 2300, 0xb77487], [1290, 2520, 2820, 0xb77487]] as const) lowWall(ctx, 'u', v, a, b, 66, c);
  for (const [a, b] of [[260, 1290], [1610, 2836]] as const) lowWall(ctx, 'u', 2360, a, b, 42, teal, true); for (const [a, b] of [[260, 1080], [1270, 2360]] as const) lowWall(ctx, 'v', 2820, a, b, 42, teal, true); gateway(ctx, 'A', 2360, 1310, 1590, 'MUSEUM OF MODERN FART', teal, ivory);
}
function rooms(ctx: PaintCtx) {
  // Old masters, moderns, blue period
  for (const [i, [u, w, k]] of ([[300, 110, 'portrait'], [450, 150, 'landscape'], [640, 100, 'pigeon'], [780, 140, 'portrait'], [1010, 140, 'blocks'], [1190, 110, 'dots'], [1340, 130, 'blank'], [1510, 150, 'drip'], [1750, 110, 'pigeon'], [1900, 150, 'landscape'], [2090, 130, 'portrait']] as const).entries()) painting(ctx, 'A', 260, u, w, 78, 104, k, [0x92704f, 0x8ab6c9, 0xe5c27b, 0x4d6a5f, ivory, 0xf5dce3, ivory, navy, 0x3d6794, 0x7fa9c9, 0x4c7ca8][i], i > 3 && i < 8 ? slate : gold);
  for (const [i, [v, w, k]] of ([[300, 130, 'pigeon'], [470, 130, 'portrait'], [640, 130, 'landscape'], [810, 120, 'portrait']] as const).entries()) painting(ctx, 'B', 260, v, w, 78, 104, k, [0x6d8f7b, 0x8e5a48, 0x9ec5cc, 0x54667f][i]);
  plaque(ctx, 'OLD MASTERS, OLDER JOKES', 'A', 260, 330, 880, 212, 0xa9474d, gold, 28); plaque(ctx, 'MY FIVE-YEAR-OLD COULD', 'A', 260, 1040, 1640, 212, slate, ivory, 28); plaque(ctx, 'BLUE PERIOD (WE DON’T ASK)', 'A', 260, 1760, 2240, 212, 0x46719c, ivory, 28);
  signBoard(ctx, 1380, 340, 110, 'SOLD: £2 MILLION', tomato, ivory); for (const [u, v, f, p] of [[1330, 420, false, 'gesture'], [1430, 430, true, 'phone'], [1270, 380, false, 'stand']] as const) player(ctx, u, v, { pose: p, flip: f, expression: 'surprised' });
  for (const [u, v, k, c] of [[480, 520, 'bust', 0xe9e6dc], [760, 560, 'bust', 0xd9c7a5], [480, 760, 'nude', 0xe9e6dc], [1120, 540, 'balloon', 0xf06f9a], [1360, 640, 'finger', 0xf0ece0], [1580, 520, 'bean', steel], [1580, 780, 'balloon', 0x3e9be0], [1120, 800, 'bin', slate], [1900, 560, 'bust', 0x8fb2d4], [2110, 720, 'bean', 0x4c7ca8]] as const) sculpture(ctx, u, v, k, c);
  signBoard(ctx, 1160, 860, 140, 'ART? OR THE BIN?', gold, navy); player(ctx, 1200, 780, { pose: 'carry', flip: true, expression: 'annoyed', archetype: 'elderly' }); player(ctx, 1050, 880, { pose: 'gesture', flip: false, expression: 'surprised' });
  for (const [u, v, f] of [[400, 830, false], [560, 840, true], [600, 760, true], [400, 720, false]] as const) player(ctx, u, v, { pose: u > 590 ? 'phone' : 'gesture', flip: f, expression: 'amused', archetype: u < 450 ? 'elderly' : undefined }); signBoard(ctx, 600, 860, 130, 'PLEASE DON’T PICK THE LEAF', 0xa9474d, ivory);
  queueRails(ctx, [[1290, 710], [1440, 710], [1440, 560]]); queueRails(ctx, [[320, 380], [900, 380]]);
}
function central(ctx: PaintCtx) {
  // A giant finger gets the grand hall it deserves
  sculpture(ctx, 1460, 1300, 'nude'); sculpture(ctx, 1680, 1180, 'finger', 0xf5c95b); sculpture(ctx, 1760, 1500, 'balloon', 0xf06f9a); sculpture(ctx, 1000, 1180, 'bean'); sculpture(ctx, 1500, 1740, 'bust'); sculpture(ctx, 1780, 1840, 'bin'); sculpture(ctx, 1000, 1880, 'balloon', 0x8a5cc7);
  signBoard(ctx, 1340, 1420, 140, 'IT’S COLD MARBLE, OK?', teal, ivory); for (const [u, v, f] of [[1370, 1350, false], [1540, 1370, true], [1570, 1290, true]] as const) player(ctx, u, v, { pose: 'gesture', flip: f, expression: 'amused' });
  // Performance art, or a man having a bad day
  signBoard(ctx, 1000, 1480, 140, 'PERFORMANCE (OR IS HE OK?)', tomato, ivory); ctx.prop(depth(1210, 1590), g => { const p = P(1210, 1560, 4); g.moveTo(p.x - 20, p.y).lineTo(p.x + 34, p.y + 16).stroke({ color: 0x26201e, width: 29, cap: 'round' }).moveTo(p.x - 20, p.y).lineTo(p.x + 34, p.y + 16).stroke({ color: navy, width: 24, cap: 'round' }); g.circle(p.x - 36, p.y - 10, 15).fill(sky).stroke(ink); for (const [x, y, c] of [[-10, -9, gold], [12, 2, tomato], [30, 9, pink]] as const) g.circle(p.x + x, p.y + y, 6).fill(c); for (const y of [-4, 10]) { line(g, { x: p.x + 42, y: p.y + 15 + y }, { x: p.x + 82, y: p.y + 26 + y }, 0x26201e, 14); line(g, { x: p.x + 42, y: p.y + 15 + y }, { x: p.x + 82, y: p.y + 26 + y }, 0x4d6fa8, 10); } });
  for (const [u, v, f, p] of [[1060, 1660, false, 'phone'], [1130, 1700, false, 'gesture'], [1250, 1700, true, 'phone'], [1340, 1620, true, 'stand'], [1360, 1540, true, 'gesture'], [1060, 1580, false, 'stand']] as const) player(ctx, u, v, { pose: p, flip: f, expression: 'focused' });
  serviceCounter(ctx, 1180, 2090, 420, 'u', teal, ivory, (g, u, v, z, i) => i % 2 ? tillPoint(g, u, v, z) : [0, 1, 2].forEach(k => box(g, u - 18 + k * 2, v - 14, 34, 24, 4, [ivory, tomato, sky][k], z + k * 4))); plaque(ctx, 'TICKETS: FREE. GUILT: £15', 'A', 2159, 1200, 1580, 34, tomato, ivory, 28); for (const u of [1260, 1480]) player(ctx, u, 2060, { pose: 'phone', flip: u > 1400, expression: 'detached' }); lineUp(ctx, [[1180, 2230], [1620, 2240], [1640, 2310], [1180, 2310]], 54);
  for (const [u, v] of [[1240, 1080], [1560, 1020], [1880, 1080], [900, 1500], [1900, 1700], [900, 2280], [1900, 2300]] as const) pottedPlant(ctx, u, v, 1.15, teal);
}
function studios(ctx: PaintCtx) {
  // Life drawing. The model has negotiated a blanket.
  plaque(ctx, 'LIFE DRAWING: HEATING BROKEN', 'B', 260, 1060, 1600, 212, 0x7d66a8, ivory, 28); for (const [v, k] of [[1020, 'window'], [1190, 'poster'], [1360, 'window'], [1520, 'poster']] as const) hang(ctx, 'B', 260, v, 120, 80, 100, k, sky);
  ctx.fixture({ u0: 340, v0: 1240, u1: 480, v1: 1400 }, g => { box(g, 340, 1240, 140, 160, 30, walnut); box(g, 352, 1252, 112, 134, 14, tomato, 30); }); ctx.prop(depth(480, 1400) + 8, g => { const p = P(412, 1322, 44); g.moveTo(p.x - 46, p.y + 14).bezierCurveTo(p.x - 52, p.y - 18, p.x - 30, p.y - 60, p.x - 2, p.y - 62).bezierCurveTo(p.x + 26, p.y - 60, p.x + 50, p.y - 20, p.x + 52, p.y + 16).quadraticCurveTo(p.x, p.y + 36, p.x - 46, p.y + 14).fill(sky).stroke(ink); for (const x of [-28, -9, 12, 31]) g.moveTo(p.x + x * .35, p.y - 50).quadraticCurveTo(p.x + x * .8, p.y - 18, p.x + x, p.y + 18).stroke({ ...fine, color: 0x4f87a5 }); for (const x of [-13, 12]) g.ellipse(p.x + x, p.y + 25, 11, 7).fill(0xe0ab84).stroke(fine); g.circle(p.x, p.y - 74, 16).fill(0xe0ab84).stroke(ink).ellipse(p.x - 1, p.y - 88, 18, 9).fill(walnut).stroke(fine); for (const x of [-6, 6]) g.circle(p.x + x, p.y - 74, 2).fill(navy); line(g, { x: p.x - 5, y: p.y - 65 }, { x: p.x + 6, y: p.y - 66 }); line(g, { x: p.x + 14, y: p.y - 72 }, { x: p.x + 31, y: p.y - 70 }, ivory, 4); });
  for (const [i, [u, v]] of [[610, 1130], [660, 1240], [690, 1360], [650, 1470], [560, 1560]].entries()) { object(ctx, u - 34, v - 8, 14, 50, g => { for (const b of [2, 44]) line(g, P(u - 28, v - 8 + b, 0), P(u - 28, v + 17, 104), walnut, 5); wallQuad(g, 'B', u - 24, v - 10, v + 46, 44, 100, ivory); const p = P(u - 23, v + 18, 72); if (i % 2) g.circle(p.x, p.y - 8, 7).stroke(ink).moveTo(p.x, p.y).lineTo(p.x, p.y + 15).stroke(ink); else g.ellipse(p.x, p.y, 10, 7).fill(slate).circle(p.x + 9, p.y - 8, 5).fill(slate); }); ctx.fixture(ellipseFootprint(u + 24, v + 16, 14, 14), g => drum(g, u + 24, v + 16, 15, 28, paint[i])); seatGuest(ctx, u + 24, v + 16, 39, 'left', depth(u + 24, v + 16) + 14); }
  // Gift shop
  plaque(ctx, 'EXIT THROUGH YOUR OVERDRAFT', 'B', 260, 1760, 2300, 212, teal, ivory, 28); for (const v of [1710, 1880, 2050, 2210]) hang(ctx, 'B', 260, v, 130, 84, 92, 'shelf', paint[(v / 170 | 0) % 7]);
  serviceCounter(ctx, 330, 1760, 300, 'v', teal, ivory, (g, u, v, z, i) => i % 2 ? tillPoint(g, u, v, z) : [-14, 6].forEach((a, k) => drum(g, u + a, v, 8, 14, paint[(i + k) % 7], z))); player(ctx, 300, 1860, { pose: 'carry', flip: false }); garmentRail(ctx, 500, 1790, 240, 'v', paint); garmentRail(ctx, 640, 1790, 240, 'v', [ivory, wine, teal]); serviceCounter(ctx, 380, 2170, 380, 'u', gold, ivory, (g, u, v, z, i) => { for (let k = 0; k < 4; k++) { const p = P(u - 24 + k * 16, v, z + 2); g.roundRect(p.x - 6, p.y - 19, 12, 19, 3).fill(paint[(i + k) % 7]).stroke(fine); } });
}
function auction(ctx: PaintCtx) {
  plaque(ctx, 'AUCTION: SCRATCH YOUR NOSE, BUY A HOUSE', 'A', 1307, 2540, 2810, 38, gold, navy, 24); raisedDeck(ctx, { u0: 2070, v0: 1340, u1: 2760, v1: 1500 }, 34, 0xa8755a, 6); ctx.prop(depth(2300, 1470), g => { box(g, 2240, 1420, 64, 42, 58, walnut, 34); box(g, 2234, 1414, 76, 54, 6, oak, 92); }); player(ctx, 2262, 1400, { pose: 'gesture', flip: false, expression: 'surprised' }, 34, 4);
  ctx.prop(depth(2560, 1470), g => { for (const a of [2440, 2580]) line(g, P(a, 1450, 34), P(2510, 1430, 170), walnut, 6); wallQuad(g, 'A', 1452, 2420, 2600, 70, 170, gold); wallQuad(g, 'A', 1453, 2430, 2590, 80, 160, sky); const p = P(2510, 1454, 114); g.ellipse(p.x, p.y, 36, 21).fill(0x7d8794).stroke(ink).circle(p.x + 28, p.y - 22, 14).fill(0x5f7f74).stroke(ink).poly([p.x + 40, p.y - 25, p.x + 56, p.y - 18, p.x + 38, p.y - 14]).fill(gold).stroke(fine).circle(p.x + 31, p.y - 25, 3).fill(navy); });
  player(ctx, 2660, 1430, { pose: 'carry', flip: true, expression: 'focused' }, 34, 4); for (let r = 0; r < 5; r++) { seatRow(ctx, 2080, 1590 + r * 104, 5, 'u', wine, { fill: .95 }); seatRow(ctx, 2460, 1590 + r * 104, 5, 'u', wine, { fill: .95 }); } for (const [u, v] of [[2410, 1640], [2420, 1850], [2770, 1560]] as const) player(ctx, u, v, { pose: 'gesture', flip: true, expression: 'surprised' }); signBoard(ctx, 2060, 2190, 140, 'SOLD! TO THE MAN WITH THE ITCH', tomato, ivory); longTable(ctx, 2300, 2230, 400, 'u', { top: walnut, laid: 'paper', bench: slate });
}
function cafe(ctx: PaintCtx) {
  plaque(ctx, 'CAKE: £14 (IT’S CONCEPTUAL)', 'A', 260, 2320, 2590, 212, 0xc98a31, ivory, 28); for (const [u, k] of [[2320, 'menu'], [2460, 'shelf']] as const) hang(ctx, 'A', 260, u, 116, 82, 90, k, slate); serviceCounter(ctx, 2330, 400, 440, 'u', 0xc98a31, ivory, (g, u, v, z, i) => i % 2 ? cakeStand(g, u, v, z, i) : espressoMachine(g, u, v, z)); for (const u of [2400, 2600]) player(ctx, u, 355, { pose: 'carry', flip: u > 2500 }); lineUp(ctx, [[2330, 530], [2760, 540]], 50);
  for (const [i, [u, v]] of [[2400, 690], [2600, 660], [2740, 800], [2440, 890], [2620, 930], [2400, 1090], [2700, 1100]].entries()) roundTable(ctx, u, v, { laid: 'brunch', seat: [teal, gold, pink][i % 3], top: ivory, seed: i });
}
function garden(ctx: PaintCtx) {
  townEdge(ctx, { colors: [wine, teal, gold, 0x9b7fb8, tomato, 0x6f8fc0], back: 'park', right: 'bare' });
  for (const [u, v, k, c] of [[3000, 520, 'finger', 0xe8e3d4], [3260, 700, 'nude', 0xe9e6dc], [3010, 900, 'balloon', 0xf5c95b], [3300, 1020, 'bean', steel], [3010, 1420, 'bust', 0xe9e6dc], [3260, 1420, 'balloon', 0xf06f9a], [3040, 1740, 'bin', slate], [3290, 1760, 'finger', 0xf06f9a], [3040, 2080, 'nude', 0xd9c7a5]] as const) sculpture(ctx, u, v, k, c);
  signBoard(ctx, 2960, 620, 140, 'SCULPTURE GARDEN: NO HUGGING', teal, ivory); for (const [i, [u, v]] of [[3150, 560], [3140, 880], [3140, 1580], [3180, 1960], [3340, 2100], [3420, 1300]].entries()) picnic(ctx, u, v, paint[i], i); looseDog(ctx, 3080, 1300);
  stall(ctx, 560, 2490, 220, 'CRITICS’ GIN', wine, (g, u, v, z, i) => { for (const a of [-10, 6]) drum(g, u + a, v, 5, 13, [ivory, pink, mint][(i + a + 10) % 3], z); }); lineUp(ctx, [[540, 2630], [820, 2640]], 50); for (const [i, u] of [1760, 1830, 1900].entries()) bicycle(ctx, u, 2440 + i * 12, paint[i]);
}
function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[620, 420, 2], [860, 700, 3], [1280, 500, 2], [1500, 890, 3], [1800, 420, 2], [2040, 520, 3], [1860, 860, 3], [1200, 1300, 3], [1880, 1280, 3], [1620, 1600, 3], [1280, 1860, 3], [1620, 1960, 3], [1120, 2020, 2], [780, 2280, 2], [560, 1080, 2], [2240, 1130, 2], [3130, 1160, 3], [3400, 1560, 2], [3160, 720, 2]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [[280, 400, 950, 950, 6, 4, 0, ['stand', 'phone', 'lean']], [990, 400, 1690, 950, 6, 4, 0, ['stand', 'gesture', 'phone']], [1730, 380, 2270, 950, 5, 4, 0, ['stand', 'lean', 'phone']], [880, 1000, 1980, 2060, 9, 9, 0, ['walk', 'stand', 'phone', 'gesture']], [870, 2170, 1980, 2340, 9, 2, 0, ['walk', 'phone']], [2040, 1520, 2800, 2340, 4, 5, 0, ['stand', 'phone']], [2300, 560, 2800, 1260, 4, 5, 0, ['carry', 'walk']], [440, 1720, 830, 2340, 3, 5, 0, ['carry', 'stand']]], ['focused', 'neutral', 'surprised', 'detached', 'amused']); townCrowd(ctx);
}

export function galleryBlueprint(): SceneBlueprint {
  return {
    id: 'gallery', biome: 'gallery', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [shell, rooms, central, studios, auction, cafe, garden, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return v > 2820 && v < 3140 ? 0x8c959c : u > 260 && u < 2820 && v > 260 && v < 2360 ? 0xdccba8 : u > 2840 ? 0xb4d38e : paving; },
    targetTint: 0xfbf9f2, camouflageCount: 40, crowdIntensity: 0, pigeonWidth: 67,
    crowdConfig: { minPerSector: 0, maxCharacters: 680, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['carry', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('gallery', { u: 2110, v: 1130, z: 31 }, [{ u: 1580, v: 540, z: 104 }, { u: 460, v: 2204, z: 78 }, { u: 2210, v: 1450, z: 38 }], [{ u: 1000, v: 1200, z: 104 }, { u: 2490, v: 434, z: 66 }, { u: 3040, v: 1760, z: 112 }], 0xd9b77a),
  };
}
