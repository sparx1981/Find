import { Graphics } from 'pixi.js';
import { P, depth, unproject } from '../engine/iso';
import { floorBoundary } from '../engine/spatial';
import { bear, television } from './black-friday-props';
import { box, drum, fine, ink, ivory, line, navy, rust } from './iso-fittings';
import { object, signBoard } from './moving-props';
import { raisedDeck, stairs } from './public-interiors';
import { distributeCast, supportedHunt, tiledDeck } from './scene-details';
import { cakeStand, chat, floorLitter, hang, lineUp, lowWall, oak, pink, plaque, player, pottedPlant, roundTable, serviceCounter, sky, slate, steel, tillPoint, tomato, venueWall, walnut } from './venue-kit';
import { ambulance, carpet, checker, hospitalBed } from './venue-props';
import { chestFreezer, faceDown, gateway, townCrowd, townEdge, townGround } from './venue-attractions';
import { portaloo, toiletPan } from './venue-landmarks';
import { acrossTheRoad, bingoMachine, bingoTable, cone, cubicles, micStand, performer, pints, plum, slotMachine, speaker } from './venue-nightlife';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const cerise = 0xd8467c, aqua = 0x4aa8ac, custard = 0xf4d060, royal = 0x4b62a8, paving = 0xd3cdc0;
const dabs = [cerise, aqua, custard, royal, 0x74a857, 0xe58545, 0x8d6bb0];

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics()); townGround(g, paving); tiledDeck(g, { u0: 260, v0: 260, u1: 2820, v1: 2360 }, .5, 0xeccfa0, 62);
  carpet(g, { u0: 800, v0: 760, u1: 2820, v1: 1880 }, 0x5c78b8, 60); checker(g, { u0: 260, v0: 260, u1: 780, v1: 900 }, 0xf6f1e6, 0xf0b2c6, 52); checker(g, { u0: 260, v0: 900, u1: 780, v1: 1720 }, 0xfaf2da, 0x8cc9c4, 56); carpet(g, { u0: 260, v0: 1720, u1: 780, v1: 2360 }, 0x74a857, 54);
  floorLitter(g, { u0: 800, v0: 700, u1: 2800, v1: 2330 }, 380, [ivory, custard, pink, sky], 9);
  // Dabber ink: the first casualty
  for (const [u, v, c] of [[1120, 1990, cerise], [1640, 2060, royal], [2140, 1960, plum], [1420, 2210, cerise], [2420, 2100, royal], [980, 1470, plum]] as const) { const p = P(u, v); for (let i = 0; i < 8; i++) g.ellipse(p.x + Math.cos(i * 2.1) * 34, p.y + Math.sin(i * 1.8) * 16, 7 + i % 4 * 5, 4 + i % 3 * 2.5).fill(c); }
}

function shell(ctx: PaintCtx) {
  for (const [a, b, c, t, k] of [[260, 790, 0xf6c6d4, cerise, 'tile'], [790, 2820, 0xf2d98f, royal, 'panel']] as const) venueWall(ctx, 'A', 260, a, b, 214, c, t, k); for (const [a, b, c, t, k] of [[260, 900, 0xf6c6d4, cerise, 'tile'], [900, 1720, 0xc7e5df, aqua, 'stripe'], [1720, 2360, 0xb9d6a4, 0x4f7f3c, 'panel']] as const) venueWall(ctx, 'B', 260, a, b, 214, c, t, k);
  for (const [a, b] of [[260, 520], [720, 1060], [1300, 1560], [1760, 1980], [2180, 2360]] as const) lowWall(ctx, 'v', 784, a, b, 62, royal); for (const [v, a, b] of [[900, 260, 480], [900, 660, 780], [1720, 260, 500], [1720, 680, 780]] as const) lowWall(ctx, 'u', v, a, b, 62, royal);
  for (const [a, b] of [[260, 1420], [1780, 2836]] as const) lowWall(ctx, 'u', 2360, a, b, 42, cerise, true); lowWall(ctx, 'v', 2820, 260, 2360, 42, cerise, true); gateway(ctx, 'A', 2360, 1440, 1760, 'MEGA NAN BINGO', cerise, custard);
}

function stage(ctx: PaintCtx) {
  raisedDeck(ctx, { u0: 1360, v0: 290, u1: 2160, v1: 560 }, 46, cerise, 6); stairs(ctx, 1460, 560, 116, 66, 46, 0, 4); plaque(ctx, 'EYES DOWN. TEETH IN.', 'A', 260, 1260, 2280, 198, royal, custard, 44);
  // The number board: 69 is always lit
  ctx.prop(depth(1960, 280) + 6, g => { box(g, 1560, 280, 380, 12, 128, navy, 58); for (let i = 0; i < 40; i++) { const p = P(1582 + i % 10 * 37, 293, 168 - Math.floor(i / 10) * 29); g.circle(p.x, p.y, 9.5).fill(i === 26 ? cerise : i % 3 ? 0x5c678f : custard).stroke({ ...fine, width: 1.4 }); } }); for (const u of [1376, 2090]) speaker(ctx, u, 300, 'v', 46); bingoMachine(ctx, 1690, 370, 46, cerise); micStand(ctx, 1640, 470, 46);
  performer(ctx, 1600, 440, 46, 'gesture', 'stressed'); performer(ctx, 1850, 430, 46, 'phone', 'surprised', true); performer(ctx, 1970, 460, 46, 'gesture', 'surprised', true); signBoard(ctx, 1260, 620, 128, 'IT WAS 6. I HELD IT UPSIDE DOWN', custard, navy); signBoard(ctx, 1840, 640, 122, 'TWO FAT LADIES: HR SAY NO', cerise, ivory);
  for (const [i, u] of [830, 960, 1090, 2300, 2440, 2580, 2710].entries()) hang(ctx, 'A', 260, u, 92, 84, 88, i % 2 ? 'frame' : 'poster', dabs[i], custard);
  // Star prizes. The ham has bodyguards.
  object(ctx, 2300, 330, 330, 80, g => { box(g, 2300, 330, 330, 80, 50, royal); television(g, 2310, 340, 90, 56, 50); bear(g, 2450, 372, 50, .62, 0xd99a5b); const p = P(2580, 372, 58); g.ellipse(p.x, p.y - 9, 32, 21).fill(0xe28a86).stroke(ink).ellipse(p.x - 14, p.y - 13, 10, 7).fill(0xf6c3bd); line(g, { x: p.x + 27, y: p.y - 14 }, { x: p.x + 46, y: p.y - 25 }, ivory, 8); }); for (const u of [2540, 2690]) player(ctx, u, 480, { pose: 'stand', flip: u > 2600, expression: 'detached', archetype: 'stocky' }); signBoard(ctx, 2360, 560, 124, 'STAR PRIZE: THE HAM', royal, custard); lineUp(ctx, [[2280, 500], [2500, 510]], 46);
}

function hall(ctx: PaintCtx) {
  for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) { const flipped = (r === 4 && (c === 1 || c === 3)) || (r === 2 && c === 2); bingoTable(ctx, 850 + c * 490, 830 + r * 212, 390, dabs[(r + c) % 7], r * 4 + c, flipped); }
  for (const [i, [u, v, text]] of ([[820, 760, 'NON-SMOKING-ISH'], [1290, 960, 'LUCKY GNOME ZONE'], [2740, 980, 'DORIS: SEAT TAKEN SINCE 1974'], [1780, 1360, 'WAR ZONE'], [2760, 1620, 'NO DABBING THE STAFF']] as const).entries()) signBoard(ctx, u, v, 118, text, dabs[i], i === 2 ? navy : ivory);
  // Nans on tables, handbags at dawn
  for (const [u, v] of [[930, 1064], [1500, 1276], [2440, 852], [2000, 1064]] as const) performer(ctx, u, v, 48, 'gesture', 'annoyed', u > 1800); for (const [u, v, f] of [[1330, 1180, false], [1410, 1190, true], [1830, 1490, false], [1900, 1500, true], [2310, 1180, false], [2380, 1190, true]] as const) player(ctx, u, v, { pose: 'gesture', flip: f, expression: 'annoyed', archetype: 'elderly' }); faceDown(ctx, 1740, 1570, cerise);
}

function loos(ctx: PaintCtx) {
  plaque(ctx, 'LOOS: LEGS 11, QUEUE 47', 'A', 260, 290, 760, 198, cerise, ivory, 32); cubicles(ctx, 300, 280, 'u', cerise, ['busy', 'shut', 'busy', 'open']); lineUp(ctx, [[320, 460], [740, 470], [740, 560], [330, 570], [340, 660], [740, 670]], 52); object(ctx, 300, 760, 90, 80, g => toiletPan(g, 306, 764)); signBoard(ctx, 420, 830, 116, 'PRIZE LOO (NOT PLUMBED)', custard, navy); for (const [i, v] of [330, 480, 640].entries()) hang(ctx, 'B', 260, v, 100, 80, 90, 'mirror', dabs[i]);
}

function tea(ctx: PaintCtx) {
  plaque(ctx, 'TEA, CAKE & MENACE', 'B', 260, 950, 1680, 198, aqua, ivory, 40); for (const [i, v] of [940, 1090, 1240, 1390, 1540].entries()) hang(ctx, 'B', 260, v, 126, 76, 94, i === 2 ? 'menu' : 'shelf', dabs[i]);
  serviceCounter(ctx, 370, 950, 560, 'v', aqua, ivory, (g, u, v, z, i) => { if (i % 5 === 4) return tillPoint(g, u, v, z); if (i % 2) return cakeStand(g, u, v, z, i); for (const d of [-13, 6]) { const p = P(u, v + d, z); g.ellipse(p.x, p.y, 13, 7).fill(ivory).stroke(fine); drum(g, u, v + d, 6, 9, ivory, z); g.ellipse(p.x, p.y - 10, 5, 3).fill(rust); } }); for (const v of [1030, 1230, 1400]) player(ctx, 325, v, { pose: 'carry', flip: false, expression: 'stressed' }); lineUp(ctx, [[480, 980], [490, 1500]], 50);
  for (const [i, [u, v]] of [[640, 1020], [650, 1230], [640, 1440], [500, 1620], [700, 1640]].entries()) roundTable(ctx, u, v, { laid: 'brunch', seat: dabs[i], top: ivory, seed: i }); signBoard(ctx, 560, 1330, 112, 'CUSTARD CREAMS: ONE EACH', aqua, ivory);
}

function firstAid(ctx: PaintCtx) {
  plaque(ctx, 'FIRST AID: DABBER WOUNDS', 'B', 260, 1760, 2330, 198, 0x4f7f3c, ivory, 34); for (const [i, v] of [1790, 1990].entries()) hospitalBed(ctx, 310, v, dabs[i], true); hospitalBed(ctx, 310, 2190, custard, true); signBoard(ctx, 560, 2280, 116, 'REPETITIVE DAB INJURY', cerise, ivory); chat(ctx, 640, 1860, 3); chat(ctx, 680, 2130, 4); player(ctx, 560, 1980, { pose: 'carry', flip: true, expression: 'stressed' }); object(ctx, 700, 1760, 60, 50, g => { box(g, 700, 1760, 60, 50, 76, ivory); const p = P(730, 1811, 44); g.rect(p.x - 4, p.y - 13, 9, 27).rect(p.x - 13, p.y - 4, 27, 9).fill(tomato); });
}

/** Mobility scooter at full tilt. */
function scooter(ctx: PaintCtx, u: number, v: number, color: number, coat: number) {
  object(ctx, u, v, 104, 50, g => { for (const a of [16, 84]) for (const b of [4, 46]) { const p = P(u + a, v + b, 11); g.ellipse(p.x, p.y, 11, 12).fill(0x3b3a44).stroke(ink).circle(p.x, p.y, 4).fill(steel); } box(g, u, v + 6, 104, 38, 12, color, 12); box(g, u + 6, v + 10, 12, 30, 42, navy, 24); box(g, u + 8, v + 9, 38, 32, 10, navy, 24); box(g, u + 84, v + 14, 14, 24, 24, color, 24); const h = P(u + 88, v + 24, 48); line(g, h, { x: h.x - 9, y: h.y - 24 }, undefined, 5); const p = P(u + 28, v + 25, 36); g.ellipse(p.x, p.y - 17, 19, 23).fill(coat).stroke(ink); line(g, { x: p.x + 9, y: p.y - 22 }, { x: h.x - 8, y: h.y - 22 }, 0x26201e, 12); line(g, { x: p.x + 9, y: p.y - 22 }, { x: h.x - 9, y: h.y - 22 }, coat, 8); g.circle(p.x + 2, p.y - 50, 16).fill(0xf1cda9).stroke(ink); for (const [x, y] of [[-14, -54], [-8, -65], [3, -69], [13, -63], [17, -54]]) g.circle(p.x + x, p.y + y, 8).fill(0xd9dde2).stroke({ ...fine, width: 1.5 }); for (const x of [0, 11]) g.circle(p.x + x, p.y - 50, 5).fill(ivory).stroke({ ...fine, width: 1.6 }).circle(p.x + x + 1, p.y - 50, 1.8).fill(navy); g.moveTo(p.x - 1, p.y - 40).lineTo(p.x + 10, p.y - 41).stroke(fine); for (const y of [-4, -15, -26]) line(g, { x: p.x - 38, y: p.y + y }, { x: p.x - 58, y: p.y + y - 9 }, ivory, 3); });
}

function riot(ctx: PaintCtx) {
  // The barricade, built from chairs, a piano stool and somebody's husband
  for (const [i, [u, v]] of [[1010, 2050], [1090, 2080], [1180, 2050], [1270, 2080], [1980, 2070], [2070, 2050], [2160, 2080], [2250, 2055]].entries()) object(ctx, u, v, 74, 56, g => { box(g, u, v, 74, 56, 34 + i % 3 * 8, [oak, walnut, dabs[i % 7]][i % 3]); box(g, u + 10, v + 8, 52, 40, 26, dabs[(i + 2) % 7], 34 + i % 3 * 8); for (const k of [0, 1]) line(g, P(u + 14 + k * 30, v + 20, 60 + i % 3 * 8), P(u + 34 + k * 26, v + 10, 112), walnut, 6); }); signBoard(ctx, 1370, 2030, 126, 'WHAT DO WE WANT? A LINE!', cerise, ivory); signBoard(ctx, 1780, 2030, 126, 'NO HOUSE, NO PEACE', royal, custard);
  for (const [i, [u, v]] of [[1060, 2220], [1330, 2250], [1960, 2230], [2260, 2200], [2560, 2260], [2345, 1950], [880, 1960]].entries()) scooter(ctx, u, v, dabs[i], dabs[(i + 3) % 7]);
  for (let i = 0; i < 7; i++) { const u = 1440 + i * 52, v = 2250 - i % 2 * 26; player(ctx, u, v, { pose: 'stand', flip: i > 3, expression: 'stressed', archetype: 'stocky' }); ctx.prop(depth(u + 8, v + 16) + 4, g => { const p = P(u + 8, v + 18, 14); g.roundRect(p.x - 17, p.y - 56, 34, 54, 7).fill({ color: 0xbfe0ea, alpha: .82 }).stroke(ink).rect(p.x - 13, p.y - 36, 26, 10).fill(navy); }); }
  serviceCounter(ctx, 2460, 1960, 280, 'u', royal, ivory, pints); chestFreezer(ctx, 2560, 2110, 170, 'u'); signBoard(ctx, 2700, 2290, 118, 'MEAT RAFFLE: SUSPENDED', tomato, ivory); for (const [i, v] of [700, 778, 856].entries()) slotMachine(ctx, 2720, v, 'u', dabs[i]); for (const [u, v] of [[840, 330], [1230, 330], [2780, 320], [840, 2320], [2780, 1900], [1240, 2320]] as const) pottedPlant(ctx, u, v, 1.1, cerise); cone(ctx, 1700, 2320); cone(ctx, 1480, 2320); for (const [i, [u, v]] of [[900, 440], [1080, 520], [930, 620], [2600, 660]].entries()) roundTable(ctx, u, v, { laid: 'paper', seat: dabs[i], top: oak, seed: i + 30 }); object(ctx, 1190, 420, 60, 60, g => { box(g, 1190, 420, 60, 60, 36, slate); });
}

function outside(ctx: PaintCtx) {
  townEdge(ctx, { colors: dabs, back: 'cars', right: 'terrace' }); acrossTheRoad(ctx, ['WOOL & WAR CRIMES', 'DENTURE DOCTOR', 'THE TIN OF BUTTONS'], [0xc4487a, 0x2f8f86, 0x4b62a8]); ambulance(ctx, 1900, 2460); signBoard(ctx, 1160, 2480, 130, 'GETAWAY COACH: 10.15 SHARP', royal, custard); lineUp(ctx, [[1000, 2600], [1500, 2610]], 46); for (const [i, u] of [440, 530].entries()) portaloo(ctx, u, 2470, dabs[i], i ? 'party' : 'shut'); signBoard(ctx, 760, 2490, 122, 'HUSBANDS WAIT HERE', cerise, ivory); for (const u of [820, 880, 940]) player(ctx, u, 2540, { pose: 'phone', flip: false, expression: 'detached', archetype: 'elderly' }); scooter(ctx, 2380, 2480, tomato, royal);
}

function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[1160, 720, 3], [1600, 720, 4], [2140, 700, 3], [2480, 720, 3], [2300, 1920, 3], [960, 2280, 3], [1660, 1960, 4], [2380, 2310, 3], [600, 760, 3]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [[820, 640, 2790, 750, 17, 1, 0, ['walk', 'gesture', 'carry']], [810, 780, 2790, 1850, 13, 6, 0, ['gesture', 'walk', 'phone']], [820, 1890, 2790, 2040, 17, 1, 0, ['gesture', 'walk']], [820, 2110, 2790, 2330, 15, 2, 0, ['gesture', 'walk', 'carry']], [480, 930, 770, 1700, 2, 7, 0, ['walk', 'carry']], [500, 1740, 770, 2330, 2, 5, 0, ['walk', 'carry', 'phone']], [830, 340, 1320, 610, 5, 2, 0, ['walk', 'gesture']]], ['annoyed', 'stressed', 'surprised', 'focused']); townCrowd(ctx);
}

export function bingoBlueprint(): SceneBlueprint {
  return {
    id: 'bingo', biome: 'bingo', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [shell, stage, hall, loos, tea, firstAid, riot, outside, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return v > 2820 && v < 3140 ? 0x8c959c : u > 800 && u < 2820 && v > 760 && v < 1880 ? 0x5c78b8 : u > 260 && u < 2820 && v > 260 && v < 2360 ? 0xeccfa0 : paving; },
    targetTint: 0xfcf7ea, camouflageCount: 40, crowdIntensity: 0, pigeonWidth: 67,
    crowdConfig: { minPerSector: 0, maxCharacters: 680, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['carry', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('bingo', { u: 2700, v: 2200, z: 31 }, [{ u: 1560, v: 864, z: 48 }, { u: 404, v: 1200, z: 66 }, { u: 2580, v: 1994, z: 66 }], [{ u: 1080, v: 1288, z: 48 }, { u: 404, v: 1370, z: 66 }, { u: 2540, v: 1500, z: 48 }], 0xe6bd6a),
  };
}
