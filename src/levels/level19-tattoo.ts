import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, unproject, wallQuad } from '../engine/iso';
import { ellipseFootprint, floorBoundary } from '../engine/spatial';
import { looseDog } from './black-friday-props';
import { box, drum, fine, gold, ink, ivory, line, navy } from './iso-fittings';
import { signBoard } from './moving-props';
import { raisedDeck } from './public-interiors';
import { distributeCast, supportedHunt } from './scene-details';
import { seatGuest } from './seating';
import { chat, floorLitter, hang, lineUp, longTable, lowWall, plaque, player, pottedPlant, roundTable, serviceCounter, sky, slate, stall, steel, tillPoint, tomato, venueWall, walnut } from './venue-kit';
import { carpet, checker, curtain, garmentRail, seatRow } from './venue-props';
import { flash, gateway, inkBooth, motorbike, townCrowd, townEdge, townGround } from './venue-attractions';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const plum = 0x6f4a86, teal = 0x3f8a8a, rust = 0xc6583f, paving = 0xc9c6c4;
const inks = [rust, teal, plum, gold, 0x3f6fa8, 0xd76b92, 0x6f9b4a];
function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics()); townGround(g, paving);
  checker(g, { u0: 260, v0: 260, u1: 2820, v1: 2360 }, 0xf0e8dc, 0xd9cdc0, 88); carpet(g, { u0: 1960, v0: 260, u1: 2820, v1: 1120 }, 0x9b3f55, 66); checker(g, { u0: 260, v0: 1560, u1: 860, v1: 2360 }, 0xf1dcae, 0xd28a45, 60); isoFloor(g, 1180, 1240, 150, 1120, 0xc43f4c); isoFloor(g, 1192, 1240, 126, 1120, 0xdc5a62, 1, false); carpet(g, { u0: 2160, v0: 1660, u1: 2820, v1: 2360 }, teal, 60);
  floorLitter(g, { u0: 280, v0: 280, u1: 2800, v1: 2340 }, 210, inks, 5);
}
function shell(ctx: PaintCtx) {
  for (const [a, b, c, t, k] of [[260, 1100, 0xe7d8e6, plum, 'panel'], [1100, 1940, 0xd6e6e1, teal, 'panel'], [1940, 2820, 0xe3b3aa, 0x8c3448, 'brick']] as const) venueWall(ctx, 'A', 260, a, b, 224, c, t, k); for (const [a, b, c, t, k] of [[260, 1540, 0xe7d8e6, plum, 'panel'], [1540, 2360, 0xf3d9a0, 0xb9702e, 'brick']] as const) venueWall(ctx, 'B', 260, a, b, 224, c, t, k);
  for (const [a, b] of [[260, 480], [680, 860]] as const) lowWall(ctx, 'u', 1540, a, b, 62, 0xb9702e); for (const [a, b] of [[1560, 1760], [1960, 2360]] as const) lowWall(ctx, 'v', 870, a, b, 62, 0xb9702e); for (const [a, b] of [[1660, 1860], [2060, 2360]] as const) lowWall(ctx, 'v', 2140, a, b, 62, teal); lowWall(ctx, 'u', 1640, 2360, 2820, 62, teal);
  for (const [a, b] of [[260, 1090], [1410, 2836]] as const) lowWall(ctx, 'u', 2360, a, b, 42, plum, true); lowWall(ctx, 'v', 2820, 260, 2360, 42, plum, true); gateway(ctx, 'A', 2360, 1110, 1390, 'TATTOO REGRETS EXPO', plum, gold);
}
function booths(ctx: PaintCtx) {
  plaque(ctx, 'NO REGERTS', 'A', 260, 430, 960, 200, plum, gold, 38); plaque(ctx, 'THINK BEFORE YOU INK', 'B', 260, 520, 1300, 200, plum, gold, 38); plaque(ctx, 'FLASH SALE: 2 ARMS FOR 1', 'A', 260, 1180, 1860, 200, teal, ivory, 34);
  for (let i = 0; i < 12; i++) flash(ctx, 'B', 260, 290 + i * 102, 78, 74, 92, i, inks[i % 7]); for (let i = 0; i < 15; i++) flash(ctx, 'A', 260, 300 + i * 107, 80, 74, 92, i + 2, inks[(i + 3) % 7]);
  const list = [[360, 400, rust, 'INK & DRINK', 'chair'], [740, 400, teal, 'BUM NOTES', 'bed'], [1120, 400, gold, 'SPEL CHEK', 'chair'], [1500, 400, 0xd76b92, 'MUM (SORRY)', 'chair'], [360, 760, 0x3f6fa8, 'EX COVER-UPS', 'bed'], [740, 760, plum, 'TRIBAL (WHY)', 'chair'], [1120, 760, 0x6f9b4a, 'CHEAP. DEEP.', 'bed'], [1500, 760, rust, 'NECK? BOLD.', 'chair'], [360, 1130, gold, 'DRUNK DISCOUNT', 'chair'], [740, 1130, 0xd76b92, 'TRAMP STAMPS', 'bed'], [1430, 1190, teal, 'PIGEON SLEEVES', 'chair'], [1430, 1560, plum, 'GERALD, 8 YRS OLD (ME)', 'bed'], [1790, 1190, 0x3f6fa8, 'PIERCED WHERE?!', 'chair'], [1790, 1560, rust, 'LASER: SORRY SHARON', 'bed'], [1430, 1930, gold, 'WRONG NAME CLINIC', 'chair'], [1790, 1930, 0x6f9b4a, 'FAINTING CORNER', 'bed']] as const;
  for (const [u, v, c, t, k] of list) { inkBooth(ctx, u, v, c, t, k); player(ctx, u + 190, v + 205, { pose: 'gesture', flip: true, expression: (u + v) % 3 ? 'surprised' : 'amused' }); }
}
function stage(ctx: PaintCtx) {
  plaque(ctx, 'WORST TATTOO: THE FINAL', 'A', 260, 2010, 2570, 200, 0x8c3448, gold, 36); raisedDeck(ctx, { u0: 2010, v0: 310, u1: 2760, v1: 560 }, 54, 0x8a4c5e, 6); curtain(ctx, 'u', 290, 2020, 2600, 0xb23a4c, 150, 44);
  for (const [i, u] of [2100, 2250, 2400, 2550].entries()) { ctx.prop(depth(u, 440), g => { box(g, u - 40, 400, 80, 70, [34, 58, 22, 14][i], [ivory, gold, steel, rust][i], 54); const p = P(u, 470.6, 54 + [34, 58, 22, 14][i] / 2); g.star(p.x, p.y, 5, 9, 4).fill(tomato).stroke(fine); }); player(ctx, u, 432, { pose: 'gesture', flip: i > 1, expression: i === 1 ? 'amused' : 'annoyed' }, 54 + [34, 58, 22, 14][i], 50); } player(ctx, 2690, 480, { pose: 'gesture', flip: true, expression: 'surprised' }, 54); signBoard(ctx, 2620, 620, 140, 'WINNER: PORTRAIT OF WIFE (OR HORSE)', gold, navy);
  serviceCounter(ctx, 2060, 620, 400, 'u', 0x8c3448, ivory, (g, u, v, z, i) => { const p = P(u, v, z); wallQuad(g, 'A', v + 14, u - 17, u + 17, z, z + 32, ivory); const q = P(u, v + 15, z + 16); g.moveTo(q.x - 5, q.y).lineTo(q.x + 5, q.y).stroke(ink); if (i % 2) g.moveTo(q.x, q.y - 5).lineTo(q.x, q.y + 5).stroke(ink); void p; }); for (let i = 0; i < 4; i++) seatGuest(ctx, 2120 + i * 94, 606, 38, 'right', depth(2120 + i * 94, 606)); for (let r = 0; r < 4; r++) { seatRow(ctx, 2010, 770 + r * 88, 5, 'u', gold, { fill: .94 }); seatRow(ctx, 2420, 770 + r * 88, 5, 'u', gold, { fill: .94 }); }
}
function food(ctx: PaintCtx) {
  plaque(ctx, 'LIQUID COURAGE', 'B', 260, 1650, 2210, 200, 0xb9702e, gold, 36); for (const v of [1580, 1740, 1900, 2060, 2210]) hang(ctx, 'B', 260, v, 124, 78, 94, 'shelf', inks[(v / 160 | 0) % 7]); serviceCounter(ctx, 350, 1600, 560, 'v', 0xb9702e, walnut, (g, u, v, z, i) => { if (i % 3 === 1) { box(g, u - 7, v - 20, 14, 40, 26, steel, z); for (const b of [-12, 0, 12]) line(g, P(u + 8, v + b, z + 22), P(u + 18, v + b, z + 32), inks[i % 7], 5); } else for (const a of [-14, 0, 14]) { drum(g, u + a, v, 7, 17, gold, z); drum(g, u + a, v, 7, 5, ivory, z + 15); } }); for (const v of [1680, 1850, 2030]) player(ctx, 310, v, { pose: 'carry', flip: false }); for (let i = 0; i < 6; i++) { const v = 1640 + i * 86; ctx.fixture(ellipseFootprint(460, v, 14, 14), g => drum(g, 460, v, 15, 36, rust)); seatGuest(ctx, 460, v, 46, 'left', depth(460, v) + 13); }
  for (const [i, [u, v]] of [[620, 1640], [760, 1780], [620, 1900], [770, 2030], [600, 2140], [440, 2280], [740, 2270]].entries()) roundTable(ctx, u, v, { laid: 'drinks', seat: inks[i], top: walnut, seed: i }); signBoard(ctx, 560, 2290, 130, 'NO INK AFTER 6 PINTS. OK, 8.', rust, ivory);
  // Merch and removal waiting room
  plaque(ctx, 'AFTERCARE: MUM’S HERE', 'A', 1657, 2400, 2800, 34, gold, navy, 26); for (const [i, v] of [1700, 1850, 2000, 2150].entries()) seatRow(ctx, 2230, v, 6, 'u', inks[i], { fill: .92 }); garmentRail(ctx, 2640, 1720, 260, 'v', [navy, slate, rust, plum]); serviceCounter(ctx, 2660, 2010, 300, 'v', teal, ivory, (g, u, v, z, i) => i % 2 ? tillPoint(g, u, v, z) : [-12, 8].forEach((a, k) => drum(g, u + a, v, 7, 15, [ivory, sky][k], z))); player(ctx, 2630, 2110, { pose: 'carry', flip: false }); signBoard(ctx, 2220, 2280, 130, 'CLING FILM: NOT FOR LUNCH', teal, ivory);
}
function hall(ctx: PaintCtx) {
  for (const [u, v] of [[290, 330], [1900, 330], [900, 1480], [1140, 1300], [1350, 2310], [2090, 1600], [960, 2320]] as const) pottedPlant(ctx, u, v, 1.2, plum);
  serviceCounter(ctx, 920, 1980, 190, 'u', plum, ivory, (g, u, v, z) => tillPoint(g, u, v, z)); plaque(ctx, 'WRISTBANDS & WAIVERS', 'A', 2049, 930, 1100, 34, gold, navy, 24); player(ctx, 1010, 1950, { pose: 'phone', flip: false }); lineUp(ctx, [[930, 2110], [1130, 2120], [1140, 2200], [940, 2200], [940, 2290], [1140, 2290]], 50); longTable(ctx, 920, 1620, 200, 'u', { laid: 'paper', bench: plum }); longTable(ctx, 920, 1790, 200, 'u', { laid: 'drinks', bench: rust });
  looseDog(ctx, 1240, 1900);
}
function outside(ctx: PaintCtx) {
  townEdge(ctx, { colors: inks, back: 'cars', right: 'terrace' }); for (let i = 0; i < 7; i++) motorbike(ctx, 1480 + (i > 3 ? 230 : 0), 2420 + (i % 4) * 76, inks[i]); signBoard(ctx, 1440, 2690, 140, 'BIKERS: HUGS £1', plum, gold); stall(ctx, 560, 2490, 220, 'HOT DOG, WARM INK', rust, (g, u, v, z) => { const p = P(u, v, z + 5); g.ellipse(p.x, p.y, 17, 8).fill(0xe0ab63).stroke(fine).ellipse(p.x, p.y - 4, 18, 5).fill(rust).stroke(fine); }); lineUp(ctx, [[540, 2630], [900, 2640]], 48);
}
function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[680, 1080, 2], [1060, 1080, 2], [1420, 1110, 3], [1840, 740, 2], [2200, 1240, 3], [2480, 1240, 3], [2700, 1300, 3], [2240, 1480, 3], [2560, 1500, 3], [1250, 1500, 3], [1250, 1720, 3], [1250, 2080, 3], [1250, 2300, 4], [1250, 2480, 4], [2700, 700, 2], [1060, 1520, 3]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [[290, 660, 1900, 750, 15, 1, 0, ['walk', 'phone', 'gesture']], [290, 1020, 1380, 1120, 10, 1, 0, ['walk', 'phone']], [660, 380, 730, 1500, 1, 9, 0, ['walk', 'phone']], [1040, 380, 1110, 1500, 1, 9, 0, ['walk', 'gesture']], [1130, 1230, 1400, 2340, 3, 10, 0, ['walk', 'phone', 'carry']], [1980, 1140, 2800, 1630, 9, 5, 0, ['walk', 'carry', 'gesture', 'phone']], [1780, 380, 1950, 1140, 1, 7, 0, ['walk', 'phone']], [900, 1440, 1160, 1600, 3, 2, 0, ['walk', 'gesture']], [480, 1580, 850, 2340, 3, 5, 0, ['carry', 'gesture']]], ['surprised', 'annoyed', 'amused', 'stressed', 'detached']); townCrowd(ctx);
}

export function tattooBlueprint(): SceneBlueprint {
  return {
    id: 'tattoo', biome: 'tattoo', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [shell, booths, stage, food, hall, outside, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return v > 2820 && v < 3140 ? 0x8c959c : u > 260 && u < 2820 && v > 260 && v < 2360 ? 0xdfd4c6 : paving; },
    targetTint: 0xfbf9f2, camouflageCount: 40, crowdIntensity: 0, pigeonWidth: 67,
    crowdConfig: { minPerSector: 0, maxCharacters: 680, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['carry', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('tattoo', { u: 2240, v: 1380, z: 31 }, [{ u: 384, v: 1780, z: 66 }, { u: 587, v: 480, z: 52 }, { u: 2690, v: 2130, z: 66 }], [{ u: 2240, v: 654, z: 66 }, { u: 1010, v: 2012, z: 66 }, { u: 1660, v: 1270, z: 52 }], 0xd9b77a),
  };
}
