import { Graphics } from 'pixi.js';
import { P, depth, unproject } from '../engine/iso';
import { floorBoundary } from '../engine/spatial';
import { box, drum, fine, gold, ivory, line, rust } from './iso-fittings';
import { floorLamp, object, signBoard, sofa, sofaSize } from './moving-props';
import { raisedDeck, stairs } from './public-interiors';
import { distributeCast, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { chat, floorLitter, hang, lineUp, longTable, lowWall, oak, plaque, player, pottedPlant, roundTable, serviceCounter, sky, stool, tillPoint, tomato, venueWall, walnut } from './venue-kit';
import { carpet, checker } from './venue-props';
import { faceDown, gateway, townCrowd, townEdge, townGround } from './venue-attractions';
import { portaloo } from './venue-landmarks';
import { acrossTheRoad, arcadeCabinet, basins, cubicles, dartboard, micStand, poolTable, slotMachine, speaker, urinals } from './venue-nightlife';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const bottle = 0x2f6b4f, claret = 0x9c3b45, mustard = 0xe0a93a, cream = 0xf3e3c3, paving = 0xd2cbbd;
const teams = [bottle, claret, mustard, 0x3f6f9f, 0xc76a3a, 0x7a5490, 0x5a9a8a];

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics()); townGround(g, paving);
  tiledDeck(g, { u0: 260, v0: 260, u1: 2820, v1: 2360 }, .5, 0xb98556, 62);
  carpet(g, { u0: 820, v0: 760, u1: 2060, v1: 1760 }, 0xa8434d, 58); carpet(g, { u0: 260, v0: 1780, u1: 1020, v1: 2360 }, 0x3f7a62, 56);
  checker(g, { u0: 260, v0: 260, u1: 780, v1: 1000 }, 0xf0eee4, 0x9cc7bd, 52); checker(g, { u0: 2160, v0: 260, u1: 2820, v1: 960 }, 0xefe2c6, 0xd98a5f, 60);
  floorLitter(g, { u0: 820, v0: 700, u1: 2780, v1: 2330 }, 130, [cream, mustard, 0xffffff, sky], 9);
}

function shell(ctx: PaintCtx) {
  for (const [a, b, c, t, k] of [[260, 790, 0xd7ebe4, bottle, 'tile'], [790, 2150, 0xc98d5a, 0x6d432b, 'panel'], [2150, 2820, 0xe9c98c, claret, 'stripe']] as const) venueWall(ctx, 'A', 260, a, b, 214, c, t, k);
  for (const [a, b, c, t, k] of [[260, 1000, 0xd7ebe4, bottle, 'tile'], [1000, 1770, 0xd9a86a, 0x6d432b, 'panel'], [1770, 2360, 0x86b39a, bottle, 'stripe']] as const) venueWall(ctx, 'B', 260, a, b, 214, c, t, k);
  for (const [u, a, b, c] of [[786, 260, 560, bottle], [786, 760, 1000, bottle], [2130, 260, 560, claret], [2130, 760, 960, claret], [1030, 1790, 1960, bottle], [1030, 2180, 2360, bottle]] as const) lowWall(ctx, 'v', u, a, b, 62, c);
  for (const [v, a, b, c] of [[1000, 260, 480, bottle], [1000, 680, 790, bottle], [1772, 260, 660, bottle], [1772, 860, 1030, bottle], [962, 2130, 2400, claret], [962, 2620, 2820, claret]] as const) lowWall(ctx, 'u', v, a, b, 62, c);
  for (const [a, b] of [[260, 1420], [1760, 2836]] as const) lowWall(ctx, 'u', 2360, a, b, 42, claret, true); lowWall(ctx, 'v', 2820, 260, 2360, 42, claret, true);
  gateway(ctx, 'A', 2360, 1440, 1740, 'THE COCK & BOTTLE', bottle, mustard);
}

function stage(ctx: PaintCtx) {
  // The quizmaster, drunk on power
  raisedDeck(ctx, { u0: 1160, v0: 290, u1: 1790, v1: 560 }, 44, 0x8d5a3a, 6); stairs(ctx, 1420, 560, 120, 70, 44, 0, 4);
  plaque(ctx, 'QUIZ NIGHT: NO PHONES, NO PRISONERS', 'A', 260, 1010, 1940, 198, claret, mustard, 34);
  for (const [i, u] of [830, 930, 1920, 2030].entries()) hang(ctx, 'A', 260, u, 86, 78, 88, i % 2 ? 'frame' : 'poster', teams[i], cream);
  hang(ctx, 'A', 260, 1180, 150, 84, 88, 'board', bottle); hang(ctx, 'A', 260, 1590, 150, 84, 88, 'board', bottle); hang(ctx, 'A', 260, 1410, 110, 88, 80, 'clock', ivory);
  for (const u of [1175, 1720]) speaker(ctx, u, 300, 'v', 44);
  ctx.prop(depth(1520, 450) + 10, g => { box(g, 1430, 400, 110, 44, 58, walnut, 44); box(g, 1424, 396, 122, 54, 6, mustard, 102); for (const [i, u] of [1440, 1470, 1500].entries()) box(g, u, 408, 24, 26, 4 + i * 3, [ivory, sky, tomato][i], 108); });
  micStand(ctx, 1385, 470, 44); player(ctx, 1350, 420, { pose: 'gesture', flip: false, expression: 'amused', archetype: 'stocky' }, 44, 90); player(ctx, 1620, 440, { pose: 'phone', flip: true, expression: 'detached' }, 44, 90);
  signBoard(ctx, 1850, 520, 130, 'ROUND 6: RUDE CAPITALS', claret, cream); signBoard(ctx, 1080, 610, 130, 'SCORES: ALL DISPUTED', bottle, cream);
}

function quizFloor(ctx: PaintCtx) {
  // Teams, in rough order of ability
  const names = ['QUIZ IN MY PANTS', 'LES QUIZERABLES', 'AGATHA QUIZTEAM', 'NORFOLK & CHANCE', 'BEER REVIEWED'];
  for (const [i, [u, v]] of [[930, 850], [1240, 800], [1560, 850], [1880, 810], [900, 1130], [1210, 1100], [1530, 1140], [1850, 1110], [940, 1420], [1240, 1400], [1560, 1440], [1880, 1410], [1130, 1650], [1450, 1690], [1760, 1680]].entries()) roundTable(ctx, u, v, { laid: i % 3 === 1 ? 'paper' : 'drinks', seat: teams[i % 7], top: i % 2 ? oak : walnut, seed: i });
  for (const [i, [u, v]] of [[1050, 930], [1690, 940], [1050, 1250], [1700, 1250], [1370, 1520]].entries()) signBoard(ctx, u, v, 108, names[i], teams[i], cream);
  // Checking the answers on a phone, behind everyone's back
  player(ctx, 1300, 1200, { pose: 'phone', flip: false, expression: 'stressed' });
  for (const [u, v] of [[1080, 780], [1420, 960], [1740, 1000], [1080, 1330], [1380, 1290], [1700, 1540]] as const) player(ctx, u, v, { pose: 'gesture', flip: u % 3 === 0, expression: u % 200 ? 'annoyed' : 'surprised' });
}

function bar(ctx: PaintCtx) {
  plaque(ctx, 'LAST ORDERS: WHENEVER LINDA SAYS', 'B', 260, 1050, 1730, 198, 0x6d432b, mustard, 32);
  for (const [i, v] of [1040, 1190, 1340, 1490, 1630].entries()) hang(ctx, 'B', 260, v, 122, 74, 96, i === 2 ? 'mirror' : 'shelf', teams[i + 1]);
  serviceCounter(ctx, 380, 1040, 660, 'v', walnut, 0xd99b5b, (g, u, v, z, i) => { if (i % 4 === 3) return tillPoint(g, u, v, z); if (i % 2) { for (const d of [-16, 0, 16]) { drum(g, u - 6, v + d, 5, 26, [bottle, claret, mustard][(d + 16) / 16], z); const p = P(u - 6, v + d, z + 26); g.roundRect(p.x - 4, p.y - 15, 8, 16, 3).fill(ivory).stroke({ ...fine, width: 1 }); } } else for (const d of [-14, 2, 18]) { drum(g, u + 6, v + d, 6.5, 17, 0xd68b2e, z); drum(g, u + 6, v + d, 6.5, 5, ivory, z + 17); } });
  for (const v of [1120, 1330, 1560]) player(ctx, 330, v, { pose: 'carry', flip: false, expression: 'annoyed' }); for (const [i, v] of [1080, 1170, 1260, 1420, 1510, 1600].entries()) { ctx.prop(depth(490, v), g => stool(g, 490, v, teams[i], 44)); if (i !== 3) seatGuest(ctx, 490, v, 50, i % 2 ? 'left' : 'right', depth(490, v) + 2); }
  lineUp(ctx, [[560, 1060], [590, 1330], [570, 1700]], 52); lineUp(ctx, [[650, 1120], [690, 1640]], 60); signBoard(ctx, 740, 1500, 116, 'NO TABS. NOT AFTER 1998, KEITH', claret, cream);
}

function toilets(ctx: PaintCtx) {
  // Where all the right answers come from
  plaque(ctx, 'TOILETS: 4G ONLY', 'A', 260, 300, 760, 198, bottle, cream, 34); cubicles(ctx, 330, 282, 'u', 0x5d9a86, ['busy', 'party', 'busy', 'open']);
  urinals(ctx, 'B', 262, 470, 3); basins(ctx, 280, 760, 220, 'v', bottle);
  for (const [u, v, f] of [[470, 520, false], [560, 560, true], [660, 520, false], [620, 680, true], [500, 720, false], [710, 830, true], [420, 900, false]] as const) player(ctx, u, v, { pose: 'phone', flip: f, expression: f ? 'surprised' : 'focused' });
  signBoard(ctx, 560, 900, 124, 'WE CAN HEAR YOU GOOGLING', claret, cream); lineUp(ctx, [[850, 620], [980, 700]], 46);
}

function games(ctx: PaintCtx) {
  plaque(ctx, 'DARTS: MIND KEN', 'A', 260, 2240, 2740, 198, claret, cream, 34); dartboard(ctx, 'A', 260, 2300, 132); dartboard(ctx, 'A', 260, 2640, 132); hang(ctx, 'A', 260, 2410, 150, 78, 94, 'board', bottle);
  // Ken, who did not mind
  player(ctx, 2310, 350, { pose: 'gesture', flip: false, expression: 'surprised', archetype: 'elderly' }); ctx.prop(depth(2310, 350) + 60, g => { const p = P(2310, 350, 100); line(g, { x: p.x + 4, y: p.y }, { x: p.x + 26, y: p.y - 15 }, gold, 4); g.poly([p.x + 24, p.y - 22, p.x + 36, p.y - 20, p.x + 30, p.y - 9]).fill(tomato).stroke(fine); });
  player(ctx, 2360, 560, { pose: 'gesture', flip: true, expression: 'amused' }); player(ctx, 2650, 540, { pose: 'gesture', flip: true, expression: 'focused' });
  poolTable(ctx, 2360, 680, 0x3f9a6c); poolTable(ctx, 2620, 760, 0x4a78b0); for (const [u, v, f] of [[2330, 830, false], [2530, 640, true], [2790, 900, true], [2590, 900, false]] as const) player(ctx, u, v, { pose: 'gesture', flip: f, expression: 'focused' });
  for (const [i, v] of [300, 372, 444].entries()) slotMachine(ctx, 2170, v, 'u', [claret, 0x3f6f9f, mustard][i]); arcadeCabinet(ctx, 2740, 290, 0x7a5490); arcadeCabinet(ctx, 2740, 372, bottle, 'claw'); signBoard(ctx, 2230, 900, 110, 'WINNER BUYS THE PLASTERS', claret, cream);
}

function snug(ctx: PaintCtx) {
  plaque(ctx, 'THE SNUG: WHISPER IT', 'B', 260, 1820, 2320, 198, bottle, mustard, 32);
  for (const [i, v] of [1800, 1960, 2120, 2260].entries()) hang(ctx, 'B', 260, v, 90, 76, 90, i % 2 ? 'window' : 'frame', teams[i]);
  for (const [i, [u, v]] of [[300, 1800], [300, 1990], [300, 2180], [640, 1980]].entries()) { const { w, d } = sofaSize; object(ctx, u, v, w, d, g => sofa(g, u, v, teams[i])); for (const k of [38, 98]) seatGuest(ctx, u + 42, v + k, 42, 'right', depth(u + w, v + d) + 3); }
  for (const [i, [u, v]] of [[460, 1880], [470, 2080], [460, 2270], [860, 1880], [880, 2110], [640, 2290]].entries()) roundTable(ctx, u, v, { laid: i % 2 ? 'cards' : 'drinks', seat: teams[i + 2], top: oak, seed: i + 4 });
  floorLamp(ctx, 300, 2340, mustard); signBoard(ctx, 760, 1870, 118, 'FIRST DATE. SEND HELP.', claret, cream); faceDown(ctx, 820, 2260, claret);
}

function lounge(ctx: PaintCtx) {
  // Food hatch, the losers' bench and a very long bar bill
  serviceCounter(ctx, 2250, 1080, 460, 'u', bottle, ivory, (g, u, v, z, i) => { if (i % 3 === 2) return tillPoint(g, u, v, z); const p = P(u, v, z); g.ellipse(p.x, p.y, 20, 11).fill(ivory).stroke(fine).ellipse(p.x - 5, p.y - 5, 10, 6).fill(i % 2 ? 0xa8683a : 0xe0a040).stroke({ ...fine, width: 1 }); for (let k = 0; k < 4; k++) line(g, { x: p.x + 3 + k * 3, y: p.y - 1 }, { x: p.x + 5 + k * 4, y: p.y - 9 }, gold, 3); });
  plaque(ctx, 'PIE, CHIPS OR LEAVE', 'A', 1149, 2280, 2680, 34, bottle, mustard, 28); for (const u of [2330, 2540]) player(ctx, u, 1050, { pose: 'carry', flip: u > 2400, expression: 'annoyed' }); lineUp(ctx, [[2260, 1210], [2740, 1220], [2750, 1310], [2280, 1320]], 52);
  for (const [i, [u, v]] of [[2160, 1450], [2420, 1480], [2680, 1450]].entries()) longTable(ctx, u, v, 190, 'v', { laid: i % 2 ? 'brunch' : 'drinks', bench: teams[i + 1], top: oak, fill: .85 });
  for (const [i, [u, v]] of [[2180, 1860], [2440, 1900], [2690, 1870], [2200, 2140], [2470, 2180], [2710, 2150], [1240, 1930], [1520, 1980], [1830, 1920], [1290, 2200], [1900, 2200]].entries()) roundTable(ctx, u, v, { laid: i % 2 ? 'drinks' : 'paper', seat: teams[i % 7], top: i % 2 ? walnut : oak, seed: i + 11 });
  signBoard(ctx, 2570, 2020, 122, 'LAST PLACE WINS THE MEAT RAFFLE', claret, cream); signBoard(ctx, 1660, 2130, 116, 'HUSBAND CRECHE', bottle, cream);
  // The meat raffle itself
  object(ctx, 2060, 1990, 92, 60, g => { box(g, 2060, 1990, 92, 60, 40, walnut); for (const [i, u] of [2074, 2100, 2126].entries()) { const p = P(u, 2020, 48); g.ellipse(p.x, p.y, 14, 9).fill([rust, 0xd98077, 0xb75a4c][i]).stroke(fine); line(g, { x: p.x + 10, y: p.y - 3 }, { x: p.x + 20, y: p.y - 10 }, ivory, 5); } });
  for (const [u, v] of [[840, 740], [2080, 740], [2080, 1740], [1080, 2320], [2790, 1000], [2790, 2330]] as const) pottedPlant(ctx, u, v, 1.1, claret);
}

function street(ctx: PaintCtx) {
  townEdge(ctx, { colors: teams, back: 'cars', right: 'terrace' }); acrossTheRoad(ctx, ['THE OTHER PUB', 'KEBABS & REGRETS', 'ENCYCLOPAEDIA EXCHANGE'], [0xb8473c, 0x3f7f63, 0x3f5f95]);
  for (const [i, u] of [420, 520, 620].entries()) portaloo(ctx, u, 2470, teams[i], i === 1 ? 'party' : i ? 'open' : 'shut'); lineUp(ctx, [[470, 2620], [860, 2630]], 46); signBoard(ctx, 760, 2480, 120, 'QUEUE FOR THE ANSWERS', bottle, cream);
  signBoard(ctx, 1950, 2480, 130, 'TAXI FOR QUIZZLY BEARS', claret, cream); player(ctx, 2140, 2500, { pose: 'phone', flip: true, expression: 'stressed' }); faceDown(ctx, 2300, 2480, mustard);
  for (const [i, v] of [560, 960, 1340, 1720].entries()) signBoard(ctx, 3420, v, 116, ['BEER GARDEN (NO GARDEN)', 'SMOKERS’ PARLIAMENT', 'DOG WON ROUND TWO', 'APPEALS: BEHIND THE BIN'][i], teams[i], cream);
}

function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[1010, 1960, 3], [2070, 1280, 3], [2080, 1590, 4], [1120, 700, 3], [1960, 690, 3], [2560, 1370, 3], [1640, 2280, 3], [2320, 2310, 3], [740, 1380, 2], [2600, 440, 3]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [[820, 660, 2080, 760, 10, 1, 0, ['walk', 'carry', 'gesture']], [820, 950, 2080, 1760, 9, 6, 0, ['walk', 'phone', 'carry', 'gesture']], [1080, 1780, 2780, 2330, 13, 5, 0, ['walk', 'carry', 'phone', 'gesture']], [2150, 1330, 2800, 1420, 6, 1, 0, ['walk', 'carry']], [2200, 480, 2780, 940, 4, 3, 0, ['stand', 'gesture']], [540, 1820, 1000, 2330, 4, 3, 0, ['walk', 'phone']], [620, 1020, 820, 1740, 2, 6, 0, ['walk', 'carry']]], ['stressed', 'annoyed', 'amused', 'focused']); townCrowd(ctx);
}

export function pubQuizBlueprint(): SceneBlueprint {
  return {
    id: 'pub-quiz', biome: 'pub-quiz', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [shell, stage, quizFloor, bar, toilets, games, snug, lounge, street, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return v > 2820 && v < 3140 ? 0x8c959c : u > 820 && u < 2060 && v > 760 && v < 1760 ? 0xa8434d : u > 260 && u < 2820 && v > 260 && v < 2360 ? 0xb98556 : paving; },
    targetTint: 0xfbf5ea, camouflageCount: 40, crowdIntensity: 0, pigeonWidth: 67,
    crowdConfig: { minPerSector: 0, maxCharacters: 680, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['carry', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('pub-quiz', { u: 1130, v: 1990, z: 31 }, [{ u: 2420, v: 1114, z: 66 }, { u: 400, v: 1390, z: 66 }, { u: 1560, v: 850, z: 47 }], [{ u: 2620, v: 1114, z: 66 }, { u: 400, v: 1660, z: 66 }, { u: 2440, v: 1900, z: 47 }], 0xc98d4f),
  };
}

