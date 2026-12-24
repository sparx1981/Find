import { Graphics } from 'pixi.js';
import { P, depth, unproject } from '../engine/iso';
import { floorBoundary } from '../engine/spatial';
import { box, drum, fine, gold, ink, ivory, line, navy } from './iso-fittings';
import { object, refuseBin, signBoard, sofa, sofaSize } from './moving-props';
import { distributeCast, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { chat, floorLitter, hang, leaf, lineUp, longTable, lowWall, mint, oak, plaque, player, roundTable, serviceCounter, sky, slate, steel, stool, tillPoint, tomato, venueWall, walnut } from './venue-kit';
import { carpet, checker, garmentRail } from './venue-props';
import { faceDown } from './venue-attractions';
import { portaloo, toiletPan } from './venue-landmarks';
import { basins, bottles, building, cocktails, cone, cubicles, djBooth, glitterBall, inflatable, neon, performer, pints, plum, sleeperBench, speaker, urinals } from './venue-nightlife';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const powder = 0xf5c9d6, cobalt = 0x3d6fa8, dusk = 0x4a3a6e, brick = 0xa66a56, yard = 0x9b9aa8;
const glam = [neon, gold, 0x46b5b0, tomato, 0x8f6cc4, sky, mint];

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics()); tiledDeck(g, { u0: -1300, v0: -1300, u1: 4700, v1: 4700 }, -2, yard, 80);
  checker(g, { u0: 180, v0: 180, u1: 1500, v1: 1200 }, 0xfbf1f0, powder, 58); checker(g, { u0: 1500, v0: 180, u1: 3000, v1: 1200 }, 0xeef4f5, 0x9fc3da, 58);
  carpet(g, { u0: 180, v0: 1200, u1: 3000, v1: 1580 }, 0x6f4a94, 52); carpet(g, { u0: 180, v0: 1580, u1: 900, v1: 2720 }, 0xa83f64, 54); tiledDeck(g, { u0: 2280, v0: 1580, u1: 3000, v1: 2720 }, .5, 0xc08a5c, 60);
  tiledDeck(g, { u0: 900, v0: 1580, u1: 2280, v1: 2720 }, .5, dusk, 60);
  // The dance floor lights up, unlike anybody on it
  const lit = [0xff6fb5, 0xffd45c, 0x57cfd0, 0x9b7be0, 0xff8a5c]; for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { const u = 1080 + i * 118, v = 1790 + j * 118; box(g, u, v, 112, 112, 3, lit[(i * 2 + j * 3) % 5], 0); }
  floorLitter(g, { u0: 200, v0: 200, u1: 2980, v1: 2700 }, 330, [ivory, gold, neon, sky], 7); floorLitter(g, { u0: 200, v0: 2800, u1: 3600, v1: 3500 }, 130, [ivory, gold], 5);
  for (const [u, v, r] of [[1100, 760, 60], [2280, 700, 70], [1980, 920, 44], [640, 930, 40]] as const) { const p = P(u, v); g.ellipse(p.x, p.y, r, r * .45).fill({ color: 0x7cc3dc, alpha: .75 }).ellipse(p.x - r * .3, p.y - 3, r * .35, r * .12).fill(0xc9ecf3); }
}

function shell(ctx: PaintCtx) {
  venueWall(ctx, 'A', 180, 180, 1500, 214, powder, neon, 'tile'); venueWall(ctx, 'A', 180, 1500, 3000, 214, 0xbcd6e4, cobalt, 'tile'); venueWall(ctx, 'B', 180, 180, 1200, 214, powder, neon, 'tile'); venueWall(ctx, 'B', 180, 1200, 1580, 214, 0x8a68b0, plum, 'panel'); venueWall(ctx, 'B', 180, 1580, 2720, 214, 0xc9607f, 0x6e2742, 'stripe');
  for (const [a, b, c] of [[180, 760, neon], [1000, 1500, neon], [1500, 1700, cobalt], [1900, 3000, cobalt], ] as const) lowWall(ctx, 'u', 1200, a, b, 62, c); for (const [a, b] of [[180, 420], [640, 1160], [1420, 1960], [2200, 2600]] as const) lowWall(ctx, 'u', 1580, a, b, 62, plum);
  lowWall(ctx, 'v', 1500, 180, 1200, 100, 0xe9e4ea); for (const [a, b] of [[1580, 1900], [2140, 2720]] as const) lowWall(ctx, 'v', 900, a, b, 62, 0x6e2742); for (const [a, b] of [[180, 1240], [1540, 2720]] as const) lowWall(ctx, 'v', 3000, a, b, 48, brick);
  for (const [a, b] of [[180, 1440], [1760, 3016]] as const) lowWall(ctx, 'u', 2720, a, b, 48, brick);
}

function ladies(ctx: PaintCtx) {
  plaque(ctx, 'LADIES: CRYING ON THE LEFT', 'A', 180, 480, 1420, 198, neon, ivory, 38); cubicles(ctx, 330, 196, 'u', 0x46b5b0, ['busy', 'party', 'busy', 'shut', 'open', 'busy', 'party', 'busy', 'shut', 'busy']);
  basins(ctx, 200, 420, 620, 'v', plum); for (const [i, v] of [430, 640, 850].entries()) hang(ctx, 'B', 180, v, 170, 88, 92, 'mirror', glam[i]); hang(ctx, 'B', 180, 1060, 90, 80, 90, 'poster', neon);
  basins(ctx, 700, 700, 440, 'u', neon); basins(ctx, 700, 900, 440, 'u', neon);
  // A toilet attendant who has heard all of it
  serviceCounter(ctx, 1290, 700, 300, 'v', plum, ivory, (g, u, v, z, i) => { for (const [k, d] of [-14, 0, 14].entries()) { if ((i + k) % 2) { drum(g, u, v + d, 5, 18, glam[(i + k) % 7], z); const p = P(u, v + d, z + 18); g.circle(p.x, p.y - 3, 4).fill(gold).stroke({ ...fine, width: 1 }); } else { const p = P(u, v + d, z); line(g, p, { x: p.x, y: p.y - 18 }, ivory, 3); g.circle(p.x, p.y - 23, 7).fill(glam[(i + k) % 7]).stroke(fine); } } }); player(ctx, 1240, 830, { pose: 'gesture', flip: false, expression: 'amused', archetype: 'elderly' }); signBoard(ctx, 1380, 1080, 122, 'NO SPRAY, NO LAY', gold, plum);
  // The summit meeting about Darren
  for (const [u, v, e, f] of [[520, 760, 'stressed', false], [590, 800, 'stressed', true], [470, 830, 'surprised', false], [560, 880, 'annoyed', true], [440, 700, 'amused', false]] as const) player(ctx, u, v, { pose: 'gesture', flip: f, expression: e }); signBoard(ctx, 400, 940, 122, 'HE’S NOT WORTH IT, BABE', neon, ivory);
  lineUp(ctx, [[430, 380], [1420, 390]], 58); lineUp(ctx, [[880, 1120], [880, 1010], [1180, 1010]], 46); lineUp(ctx, [[430, 470], [1240, 500]], 66); cone(ctx, 1000, 640); signBoard(ctx, 1060, 600, 110, 'THAT’S NOT WATER', gold, navy);
  sleeperBench(ctx, 300, 1090, neon); signBoard(ctx, 520, 1110, 116, 'SHOES OFF. MISTAKE.', plum, ivory); chat(ctx, 1010, 560, 3); chat(ctx, 640, 600, 3); chat(ctx, 1330, 560, 3);
}

function gents(ctx: PaintCtx) {
  plaque(ctx, 'GENTS: AIM, PLEASE', 'A', 180, 1640, 2840, 198, cobalt, ivory, 38); urinals(ctx, 'A', 180, 1560, 7, 92); for (const [i, u] of [1580, 1672, 1856, 1948, 2132].entries()) player(ctx, u, 262, { pose: 'walkAway', flip: i % 2 === 0, expression: 'focused' });
  signBoard(ctx, 1764, 330, 104, 'LEAVE A GAP, GARY', tomato, ivory); cubicles(ctx, 2250, 196, 'u', cobalt, ['shut', 'open', 'party', 'busy', 'busy', 'open']);
  basins(ctx, 1640, 640, 420, 'u', cobalt); basins(ctx, 1640, 860, 420, 'u', cobalt);
  // One hand dryer. Two uses.
  object(ctx, 2160, 560, 44, 60, g => { box(g, 2160, 560, 44, 60, 92, steel); box(g, 2166, 566, 34, 48, 10, ivory, 92); const p = P(2205, 590, 64); g.circle(p.x, p.y, 10).fill(slate).stroke(fine); for (const s of [-8, 0, 8]) line(g, { x: p.x + 10, y: p.y + s }, { x: p.x + 40, y: p.y + s + 14 }, 0xd8eef3, 3); }); player(ctx, 2250, 640, { pose: 'gesture', flip: true, expression: 'surprised' }); signBoard(ctx, 2280, 760, 118, 'HANDS ONLY, BRIAN', tomato, ivory);
  // A stag party plumbing incident
  object(ctx, 2500, 700, 90, 90, g => toiletPan(g, 2510, 710)); ctx.prop(depth(2560, 780) + 30, g => { const p = P(2545, 745, 44); for (let i = 0; i < 9; i++) { const a = -Math.PI * (.12 + i * .095), r = 58 + i % 3 * 18; g.moveTo(p.x, p.y).quadraticCurveTo(p.x + Math.cos(a) * r * .5, p.y + Math.sin(a) * r * 1.5, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * .5).stroke({ color: i % 2 ? 0x7cc3dc : 0xc9ecf3, width: 6, cap: 'round' }); } }); for (const [u, v, f] of [[2440, 830, false], [2620, 720, true], [2580, 850, true]] as const) player(ctx, u, v, { pose: 'gesture', flip: f, expression: 'surprised' }); signBoard(ctx, 2660, 900, 122, 'PLUMBER: MONDAY', cobalt, ivory);
  inflatable(ctx, 2360, 960, 'ring', neon); signBoard(ctx, 1600, 1060, 116, 'NO QUEUE. SMUG.', cobalt, ivory); faceDown(ctx, 1980, 1040, cobalt); chat(ctx, 1860, 760, 3); chat(ctx, 2140, 940, 2); chat(ctx, 2800, 560, 3);
}

function corridor(ctx: PaintCtx) {
  lineUp(ctx, [[860, 1270], [240, 1280], [240, 1360], [1460, 1370]], 48); lineUp(ctx, [[1460, 1450], [260, 1470]], 52); signBoard(ctx, 1040, 1270, 130, 'LADIES: 47 MINUTES', neon, ivory); signBoard(ctx, 1860, 1290, 124, 'GENTS: WALK RIGHT IN', cobalt, ivory);
  hang(ctx, 'B', 180, 1240, 130, 84, 86, 'poster', gold); hang(ctx, 'B', 180, 1420, 120, 84, 86, 'exit', leaf);
  for (const [i, [u, v]] of [[2140, 1280], [2420, 1290], [2700, 1280]].entries()) { const { w, d } = sofaSize; object(ctx, u, v, w, d, g => sofa(g, u, v, glam[i + 1])); for (const k of [38, 98]) seatGuest(ctx, u + 42, v + k, 42, 'right', depth(u + w, v + d) + 3); } chat(ctx, 1980, 1430, 3); chat(ctx, 2580, 1460, 3); chat(ctx, 2880, 1420, 3); chat(ctx, 1680, 1380, 3);
}

function vip(ctx: PaintCtx) {
  plaque(ctx, 'VERY IMPORTANT PRATS', 'B', 180, 1640, 2660, 198, 0x6e2742, gold, 40); for (const [i, v] of [1620, 1800, 1980, 2160, 2340, 2520].entries()) hang(ctx, 'B', 180, v, 120, 80, 88, i % 2 ? 'mirror' : 'frame', glam[i], gold);
  for (const [i, v] of [1640, 1840, 2040, 2240, 2440].entries()) { const { w, d } = sofaSize; object(ctx, 220, v, w, d, g => sofa(g, 220, v, glam[(i + 2) % 7])); for (const k of [38, 98]) seatGuest(ctx, 262, v + k, 42, 'right', depth(220 + w, v + d) + 3); roundTable(ctx, 420, v + 70, { laid: 'drinks', seat: glam[i], top: walnut, seed: i }); }
  for (const [i, v] of [1660, 2000, 2250, 2500].entries()) garment(ctx, 620, v, i); signBoard(ctx, 760, 1760, 118, 'COATS: £3. DIGNITY: £5', 0x6e2742, gold); signBoard(ctx, 700, 2380, 118, 'HE’S “IN MUSIC”', gold, navy);
}
function garment(ctx: PaintCtx, u: number, v: number, i: number) { if (i % 3 === 0) garmentRail(ctx, u, v, 200, 'u', [glam[i], navy, glam[i + 2], ivory]); else roundTable(ctx, u + 80, v + 30, { laid: 'drinks', seat: glam[i + 1], top: ivory, seed: i + 9 }); }

function club(ctx: PaintCtx) {
  djBooth(ctx, 1480, 1620, plum); for (const u of [1330, 1760]) speaker(ctx, u, 1620); glitterBall(ctx, 1610, 2180, 330, 38);
  for (const [i, u] of [1120, 1340, 1560, 1780, 2000].entries()) for (const v of [1850, 2060, 2280, 2480]) performer(ctx, u + v % 100, v + i * 11, 3, i % 3 ? 'gesture' : 'carry', i % 2 ? 'amused' : 'focused', (i + v) % 3 === 0);
  signBoard(ctx, 960, 1660, 120, 'DAD DANCING: ZONE B', gold, plum); faceDown(ctx, 1500, 2640, neon); inflatable(ctx, 2170, 1700, 'cucumber', leaf);
  serviceCounter(ctx, 2660, 1680, 860, 'v', plum, 0xf0c98a, (g, u, v, z, i) => i % 6 === 5 ? tillPoint(g, u, v, z) : i % 3 === 0 ? bottles(g, u, v, z, i) : i % 3 === 1 ? pints(g, u, v, z, i) : cocktails(g, u, v, z, i)); for (const v of [1760, 2020, 2300]) player(ctx, 2800, v, { pose: 'carry', flip: true, expression: 'detached' });
  for (const [i, v] of [1760, 1870, 1980, 2100, 2210, 2330, 2440].entries()) { ctx.prop(depth(2590, v), g => stool(g, 2590, v, glam[i], 44)); if (i % 3) seatGuest(ctx, 2590, v, 50, i % 2 ? 'left' : 'right', depth(2590, v) + 2); } lineUp(ctx, [[2510, 1680], [2500, 2600]], 60); signBoard(ctx, 2400, 1640, 124, 'TAP WATER: £8', tomato, ivory);
  for (const [i, v] of [1720, 2020, 2320, 2580].entries()) object(ctx, 2900, v, 60, 90, g => { box(g, 2900, v, 60, 90, 118, i % 2 ? steel : cobalt); for (const k of [20, 48, 76]) { const p = P(2961, v + k, 70); g.roundRect(p.x - 5, p.y - 26, 10, 40, 3).fill(glam[(i + k) % 7]).stroke({ ...fine, width: 1 }); } });
}

function yardLife(ctx: PaintCtx) {
  const walls = [0xb7b1c8, 0xc8b3b8, 0xb3bfcb], spot = (i: number, u: number, v: number, sign: string) => building(ctx, { rect: { u0: u, v0: v, u1: u + 330, v1: v + 290 }, h: i % 2 ? 232 : 150, wall: walls[i % 3], roof: [0x5f5a78, 0x6b5668, 0x56657a][i % 3], sign, plate: glam[i % 7], ink: i % 7 === 1 || i % 7 === 6 ? navy : ivory, upstairs: i % 2 === 1, windows: i % 2 ? 'curtains' : 'glass' });
  for (const [i, sign] of ['CHIP SHOP', 'KIPPING ROOMS', 'A&E (POP IN)', 'KEBAB. OBVIOUSLY.', 'LOST KEYS CUT', 'HEEL HIRE'].entries()) { spot(i, -470, 330 + i * 400, sign); spot(i + 3, 380 + i * 420, -460, ['TAXIS-ISH', 'ANOTHER CLUB', 'TATTOO: SOBER UP', 'FLATS: PIPE DOWN', 'WIGS & FIGS', 'CRISPS 24HR'][i]); }
  for (const [i, [u, v, sign]] of ([[40, 3480, 'POLICE: WE KNOW'], [480, 3480, 'CASHPOINT'], [920, 3480, 'BREAKFAST, EVENTUALLY'], [1360, 3480, 'THE NEIGHBOURS'], [3560, 700, 'HOTEL NO-TELL'], [3560, 1120, 'BED SHOP'], [3560, 1540, 'EAR DOCTOR'], [3560, 1960, 'BINS & SONS']] as const).entries()) spot(i, u, v, sign);
  signBoard(ctx, 1800, 2820, 130, 'SMOKERS, VAPERS & SULKERS', plum, gold); for (const [i, [u, v]] of [[420, 2860], [760, 2880], [1120, 2860], [2080, 2860], [2420, 2880], [2780, 2860], [1300, 3120], [1700, 3140], [2140, 3120], [900, 3140], [3240, 420], [3260, 820], [3260, 1700], [3240, 2100]].entries()) longTable(ctx, u, v, 170, i > 9 ? 'v' : 'u', { laid: 'drinks', bench: glam[i % 7], top: oak });
  for (const [u, v] of [[300, 2800], [3060, 1300], [3060, 2500], [1600, 3020], [2500, 3060]] as const) object(ctx, u, v, 36, 41, g => refuseBin(g, u, v, slate)); for (const [i, u] of [240, 330, 420].entries()) portaloo(ctx, u, 3080, glam[i + 2], i === 2 ? 'party' : 'open'); signBoard(ctx, 560, 3060, 124, 'EMERGENCY OVERFLOW', tomato, ivory);
  faceDown(ctx, 3080, 1060, gold); sleeperBench(ctx, 2720, 3080, 0x8f6cc4); for (const [u, v] of [[3080, 1500], [3140, 1460]]) cone(ctx, u, v); for (const [u, v] of [[1420, 2790], [1420 + 400, 2960], [3080, 700], [3100, 1960]] as const) ctx.fixture({ u0: u, v0: v, u1: u + 22, v1: v + 22 }, g => { drum(g, u + 11, v + 11, 16, 8, slate); drum(g, u + 11, v + 11, 4, 150, steel, 8); const p = P(u + 11, v + 11, 158); g.poly([p.x - 36, p.y + 8, p.x + 36, p.y + 8, p.x + 12, p.y - 12, p.x - 12, p.y - 12]).fill(tomato).stroke(ink); });
  for (const [u, v, n] of [[600, 2960, 4], [1580, 2900, 4], [2240, 2980, 3], [2960, 2960, 4], [1100, 3060, 3], [1960, 3020, 3], [3160, 620, 4], [3400, 1060, 3], [3160, 1880, 4], [3180, 2440, 3], [100, 420, 3], [90, 1000, 3], [90, 1600, 3], [90, 2300, 3], [700, 90, 3], [1300, 80, 3], [2000, 80, 3], [2600, 90, 2]] as const) chat(ctx, u, v, n);
}

function crowd(ctx: PaintCtx) {
  distributeCast(ctx, [[380, 540, 1240, 690, 9, 2, 0, ['walk', 'gesture', 'phone']], [700, 1000, 1460, 1180, 7, 2, 0, ['walk', 'phone']], [1560, 420, 2140, 1180, 6, 6, 0, ['walk', 'gesture', 'phone']], [2200, 420, 2960, 1180, 7, 6, 0, ['walk', 'gesture', 'stand']], [1520, 1230, 2970, 1560, 14, 3, 0, ['walk', 'carry', 'phone', 'gesture']], [560, 1620, 880, 2690, 3, 9, 0, ['walk', 'carry', 'gesture']], [920, 1620, 1070, 2700, 1, 10, 0, ['walk', 'carry']], [1090, 1800, 2130, 2600, 9, 6, 3, ['gesture', 'carry']], [2170, 1780, 2580, 2700, 4, 9, 0, ['walk', 'carry', 'gesture']], [200, 2780, 3300, 3420, 26, 6, 0, ['walk', 'phone', 'carry', 'gesture']], [3040, 200, 3420, 2700, 4, 20, 0, ['walk', 'phone', 'gesture']], [-90, 300, 150, 2900, 3, 18, 0, ['walk', 'phone', 'gesture']], [300, -110, 2700, 150, 18, 3, 0, ['walk', 'phone', 'gesture']]], ['stressed', 'surprised', 'amused', 'annoyed']);
}

export function clubToiletsBlueprint(): SceneBlueprint {
  return {
    id: 'club-toilets', biome: 'club-toilets', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [shell, ladies, gents, corridor, vip, club, yardLife, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return u < 180 || v < 180 || u > 3000 || v > 2720 ? yard : v < 1200 ? (u < 1500 ? powder : 0x9fc3da) : v < 1580 ? 0x6f4a94 : u < 900 ? 0xa83f64 : u < 2280 ? dusk : 0xc08a5c; },
    targetTint: 0xf8f3f8, camouflageCount: 40, crowdIntensity: 0, pigeonWidth: 67,
    crowdConfig: { minPerSector: 0, maxCharacters: 680, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['carry', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('club-toilets', { u: 2060, v: 1130, z: 31 }, [{ u: 1324, v: 900, z: 66 }, { u: 420, v: 2110, z: 47 }, { u: 2694, v: 2060, z: 66 }], [{ u: 1324, v: 760, z: 66 }, { u: 420, v: 1710, z: 47 }, { u: 2694, v: 2360, z: 66 }], 0xd5b7c9),
  };
}
