import { Graphics } from 'pixi.js';
import { P, depth, unproject, wallQuad } from '../engine/iso';
import { ellipseFootprint, floorBoundary } from '../engine/spatial';
import { basketCart, looseDog } from './black-friday-props';
import { spill } from './conference-exhibits';
import { box, drum, fine, gold, ink, ivory, line, navy } from './iso-fittings';
import { object, signBoard } from './moving-props';
import { distributeCast, supportedHunt, tiledDeck } from './scene-details';
import type { PaintCtx, SceneBlueprint } from './schema';
import { butter, cakeStand, chat, espressoMachine, floorLitter, hang, leaf, lineUp, lowWall, mint, oak, pink, plaque, player, pram, roundTable, serviceCounter, sky, slate, steel, tillPoint, tomato, venueWall } from './venue-kit';
import { chestFreezer, gateway, gondola, produceStand, townCrowd, townEdge, townGround } from './venue-attractions';
import { carpet, checker, seatRow } from './venue-props';

const world = { width: 4096, height: 2732 };
const brand = 0x2f9160, yellow = 0xf8cf33, tarmac = 0xa2a9ab;
const stock = [tomato, yellow, 0x3e8fd0, ivory, leaf, pink, 0xf39a3a, 0x8a5cc7];

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics()); townGround(g, tarmac);
  tiledDeck(g, { u0: 260, v0: 260, u1: 2820, v1: 2360 }, .5, 0xf3eedd, 76); tiledDeck(g, { u0: 200, v0: 2360, u1: 2880, v1: 2540 }, .3, 0xded8c8, 62);
  checker(g, { u0: 260, v0: 260, u1: 900, v1: 860 }, 0xe5efd4, 0xb8d89a, 60); checker(g, { u0: 920, v0: 260, u1: 1560, v1: 700 }, 0xf5e4c5, 0xe0b880, 58); checker(g, { u0: 1580, v0: 260, u1: 2200, v1: 700 }, 0xdceff3, 0x9ed0df, 58); checker(g, { u0: 2220, v0: 260, u1: 2820, v1: 700 }, 0xf4d8d5, 0xdf8f86, 58);
  checker(g, { u0: 260, v0: 1000, u1: 780, v1: 1660 }, 0xf6ead0, 0xe9a85c, 60); carpet(g, { u0: 260, v0: 1700, u1: 780, v1: 2360 }, 0x8fc7b4); tiledDeck(g, { u0: 1960, v0: 1880, u1: 2820, v1: 2360 }, .7, 0xcfe0d8, 70);
  for (const [u, v, w, h] of [[1500, 1330, 120, 50], [1090, 1800, 90, 36], [2560, 900, 90, 40]] as const) spill(g, u, v, 1, w, h, u < 1200);
  floorLitter(g, { u0: 280, v0: 280, u1: 2800, v1: 2340 }, 190, [yellow, ivory, tomato, leaf], 5);
}
function shell(ctx: PaintCtx) {
  for (const [a, b, c, t, k] of [[260, 910, 0xd8ebc4, brand, 'panel'], [910, 1570, 0xf4d9aa, 0xb97839, 'brick'], [1570, 2210, 0xcfe8ef, 0x3f8ea6, 'tile'], [2210, 2820, 0xf3cfc9, 0xb84d48, 'tile']] as const) venueWall(ctx, 'A', 260, a, b, 214, c, t, k);
  for (const [a, b, c, t, k] of [[260, 930, 0xd8ebc4, brand, 'panel'], [930, 1680, 0xf7dda8, 0xcf7b32, 'stripe'], [1680, 2360, 0xc6e6da, 0x3c8c78, 'panel']] as const) venueWall(ctx, 'B', 260, a, b, 214, c, t, k);
  for (const [a, b] of [[260, 480], [640, 780]] as const) lowWall(ctx, 'u', 984, a, b, 58, 0xe9a85c); lowWall(ctx, 'u', 1676, 260, 620, 58, 0x3c8c78); for (const [a, b] of [[1000, 1230], [1440, 1880], [2060, 2360]] as const) lowWall(ctx, 'v', 786, a, b, 58, a < 1300 ? 0xe9a85c : 0x3c8c78);
  for (const [a, b] of [[260, 1310], [1610, 2836]] as const) lowWall(ctx, 'u', 2360, a, b, 42, brand, true); lowWall(ctx, 'v', 2820, 260, 2360, 42, brand, true); gateway(ctx, 'A', 2360, 1330, 1590, 'ALWAYS OPEN. NEVER OK.', brand, yellow);
}
function fresh(ctx: PaintCtx) {
  plaque(ctx, 'STOP SQUEEZING THE MELONS', 'A', 260, 310, 860, 196, brand, yellow, 28); plaque(ctx, 'FRUIT & VEG: 1 OF YOUR 5', 'B', 260, 330, 860, 196, brand, ivory, 28); for (const v of [300, 460, 620, 780]) hang(ctx, 'B', 260, v, 116, 78, 88, v % 320 ? 'poster' : 'window', [leaf, yellow][(v / 160 | 0) % 2]); for (const u of [320, 520, 720]) hang(ctx, 'A', 260, u, 116, 78, 88, 'menu', brand);
  produceStand(ctx, 330, 330, ['apples', 'oranges', 'lettuce', 'bananas', 'apples', 'lettuce']); produceStand(ctx, 330, 540, ['aubergines', 'aubergines', 'aubergines', 'oranges']); produceStand(ctx, 330, 740, ['lettuce', 'apples', 'oranges', 'bananas', 'lettuce']);
  signBoard(ctx, 660, 560, 140, 'AUBERGINES: STOP TEXTING', 0x70447e, ivory); for (const [u, v, f] of [[420, 660, false], [500, 670, true], [580, 680, true], [790, 610, true]] as const) player(ctx, u, v, { pose: u < 450 ? 'phone' : 'gesture', flip: f, expression: 'amused' });
  // Bakery
  plaque(ctx, 'NICE BUNS', 'A', 260, 1040, 1420, 196, 0xb97839, ivory, 34); for (const u of [940, 1100, 1260, 1420]) hang(ctx, 'A', 260, u, 120, 78, 88, 'shelf', [gold, oak, tomato][(u / 160 | 0) % 3]); serviceCounter(ctx, 940, 430, 580, 'u', 0xb97839, ivory, (g, u, v, z, i) => { if (i % 2) cakeStand(g, u, v, z, i); else for (let k = 0; k < 6; k++) { const p = P(u - 20 + (k % 3) * 20, v - 12 + Math.floor(k / 3) * 22, z + 4); g.ellipse(p.x, p.y, 12, 7).fill([0xc98747, 0xe0ab63][k % 2]).stroke(fine); } }); for (const u of [1000, 1180, 1380]) player(ctx, u, 385, { pose: 'carry', flip: u > 1200, expression: 'focused' }); lineUp(ctx, [[940, 550], [1530, 560]], 54);
  // Fish
  plaque(ctx, 'FISH: LOOKS BACK AT YOU', 'A', 260, 1650, 2140, 196, 0x3f8ea6, ivory, 28); for (const u of [1600, 1760, 1920, 2070]) hang(ctx, 'A', 260, u, 116, 78, 88, u % 320 ? 'poster' : 'window', sky); serviceCounter(ctx, 1600, 430, 570, 'u', 0x3f8ea6, 0xe7f6f8, (g, u, v, z, i) => { for (let k = 0; k < 3; k++) { const p = P(u - 26 + k * 26, v + (k % 2) * 12 - 6, z + 4); g.poly([p.x - 23, p.y - 9, p.x - 11, p.y, p.x - 23, p.y + 9]).fill([0x7fa9b8, 0xf08a72, 0xb7c7c9][(i + k) % 3]).stroke(fine).ellipse(p.x + 3, p.y, 18, 8).fill([0x7fa9b8, 0xf08a72, 0xb7c7c9][(i + k) % 3]).stroke(fine).circle(p.x + 13, p.y - 2, 2.4).fill(navy); } }); for (const u of [1680, 1900, 2080]) player(ctx, u, 385, { pose: 'gesture', flip: u > 1800, expression: 'surprised' });
  // Meat
  plaque(ctx, 'MEET YOUR MEAT', 'A', 260, 2290, 2570, 196, 0xb84d48, ivory, 30); serviceCounter(ctx, 2250, 430, 520, 'u', 0xb84d48, ivory, (g, u, v, z) => { for (let k = 0; k < 6; k++) { const p = P(u - 28 + k * 11, v, z + 5); g.ellipse(p.x, p.y, 7, 13).fill(0xc96a56).stroke({ ...fine, width: 1 }); } }); ctx.prop(depth(2700, 262), g => { for (let i = 0; i < 7; i++) { const p = P(2260 + i * 48, 270, 132); line(g, { x: p.x, y: p.y - 22 }, p, steel, 3); g.ellipse(p.x, p.y + 20, 9, 23).fill(i % 2 ? 0xc96a56 : 0xa64f43).stroke(ink); } }); for (const u of [2320, 2480, 2640]) player(ctx, u, 385, { pose: 'carry', flip: u > 2400, expression: 'focused' }); lineUp(ctx, [[1620, 555], [2740, 560]], 60);
}
function aisles(ctx: PaintCtx) {
  const names = ['TINS & SADNESS', 'LOO ROLL: MAX 2', 'WINE O’CLOCK', 'CRISPS: SHARING (LOL)', 'BABY. NEXT TO CONDOMS.'];
  for (let i = 0; i < 5; i++) { const v = 800 + i * 212; gondola(ctx, 900, v, 830, 'u', [brand, slate, 0x7b3f55, 0xcf7b32, 0x3f8ea6][i], i === 1 ? [ivory, 0xf2f6f6, pink] : i === 2 ? [0x3c7a52, 0x8f3050, 0xd9c26a] : stock, (['tins', 'rolls', 'bottles', 'boxes', 'boxes'] as const)[i]); plaque(ctx, names[i], 'A', v + 72, 930, 1310, 142, [yellow, sky, gold, tomato, pink][i], navy, 28); }
  for (let i = 0; i < 3; i++) { chestFreezer(ctx, 1850, 800 + i * 250, 640, 'u'); }
  // Somebody has gone in for the last Viennetta
  ctx.prop(depth(2270, 1140), g => { const p = P(2200, 1092, 50); for (const x of [-12, 10]) { g.moveTo(p.x + x, p.y).quadraticCurveTo(p.x + x * 1.8, p.y - 28, p.x + x * 2.6, p.y - 58).stroke({ color: 0x26201e, width: 19 }).moveTo(p.x + x, p.y).quadraticCurveTo(p.x + x * 1.8, p.y - 28, p.x + x * 2.6, p.y - 58).stroke({ color: 0x4d6fa8, width: 14 }); g.ellipse(p.x + x * 3, p.y - 65, 14, 9).fill(tomato).stroke(ink); } g.ellipse(p.x, p.y, 27, 16).fill(0x4d6fa8).stroke(ink); }); signBoard(ctx, 2290, 1160, 130, 'LAST ONE. WORTH IT.', 0x3f8ea6, ivory); for (const [u, v, f] of [[2120, 1190, false], [2250, 1210, true], [2360, 1200, true]] as const) player(ctx, u, v, { pose: u > 2300 ? 'phone' : 'gesture', flip: f, expression: 'surprised' });
  // Yellow-sticker brawl
  object(ctx, 2580, 860, 150, 86, g => { box(g, 2580, 860, 150, 86, 46, yellow); for (let i = 0; i < 12; i++) { box(g, 2588 + (i % 4) * 35, 868 + Math.floor(i / 4) * 25, 27, 18, 9 + i % 3 * 5, stock[i % 8], 46); } }); signBoard(ctx, 2590, 800, 140, 'REDUCED: 9P. MAY BITE.', tomato, yellow); for (const [u, v, f] of [[2540, 880, false], [2550, 960, false], [2620, 980, false], [2700, 980, true], [2770, 940, true], [2770, 860, true], [2600, 1040, false], [2720, 1050, true]] as const) player(ctx, u, v, { pose: 'gesture', flip: f, expression: 'annoyed', archetype: u > 2690 ? 'elderly' : undefined });
  // Collapsed tin pyramid
  for (let r = 0; r < 4; r++) ctx.fixture(ellipseFootprint(2600, 1360 + r * 30, 66 - r * 5, 14), g => { for (let k = 0; k < 6 - r; k++) for (let z = 0; z < 4 - r; z++) if ((k + z + r) % 5 !== 4) drum(g, 2540 + k * 24 + z * 9, 1360 + r * 30, 10, 20, k % 2 ? tomato : ivory, z * 20); }); { const g = ctx.ground.addChild(new Graphics()); for (let i = 0; i < 16; i++) { const p = P(2510 + (i * 47) % 240, 1500 + (i * 31) % 120); g.ellipse(p.x, p.y, 12, 7).fill(i % 2 ? tomato : ivory).stroke(fine).ellipse(p.x + 7, p.y, 4, 6).fill(steel).stroke({ ...fine, width: 1 }); } } signBoard(ctx, 2720, 1340, 120, 'WASN’T ME', tomato, ivory); player(ctx, 2500, 1560, { pose: 'gesture', flip: false, expression: 'surprised' });
}
function front(ctx: PaintCtx) {
  // Staffed tills and self-checkout purgatory
  for (let i = 0; i < 5; i++) { const u = 880 + i * 172; serviceCounter(ctx, u, 1960, 230, 'v', i % 2 ? yellow : brand, ivory, (g, a, v, z, k) => k ? [0, 1, 2].forEach(q => box(g, a - 24 + q * 17, v - 12, 13, 22, 10 + ((q + i) % 3) * 6, stock[(q + i * 2 + k) % 8], z)) : tillPoint(g, a, v, z), 50, 54); player(ctx, u + 84, 2010, { pose: 'phone', flip: true, expression: 'detached' }); lineUp(ctx, [[u + 104, 1895], [u + 104, 1960]], 50); } plaque(ctx, 'TILLS: PICK THE SLOW ONE', 'A', 1945, 900, 1300, 70, brand, yellow, 30);
  for (let i = 0; i < 8; i++) { const u = 2010 + (i % 4) * 190, v = 1960 + Math.floor(i / 4) * 190; object(ctx, u, v, 80, 58, g => { box(g, u, v, 80, 58, 52, slate); box(g, u + 4, v + 4, 32, 46, 5, steel, 52); box(g, u + 44, v + 8, 30, 12, 46, navy, 52); wallQuad(g, 'A', v + 20.6, u + 47, u + 71, 64, 94, i % 3 === 1 ? tomato : mint); line(g, P(u + 74, v + 8, 98), P(u + 74, v + 8, 128), slate, 3); const p = P(u + 74, v + 8, 132); g.circle(p.x, p.y, 7).fill(i % 3 === 1 ? tomato : leaf).stroke(ink); }); player(ctx, u + 34, v + 92, { pose: i % 2 ? 'gesture' : 'carry', flip: i % 2 > 0, expression: i % 3 === 1 ? 'annoyed' : 'stressed' }); } signBoard(ctx, 1990, 1860, 170, 'UNEXPECTED ITEM: YOUR LIFE CHOICES', tomato, ivory);
  // Café and pharmacy
  plaque(ctx, 'CAFÉ: YESTERDAY’S', 'B', 260, 1060, 1580, 196, 0xcf7b32, ivory, 28); for (const [v, k] of [[1010, 'menu'], [1170, 'menu'], [1330, 'clock'], [1490, 'window']] as const) hang(ctx, 'B', 260, v, 110, 78, 88, k, slate); serviceCounter(ctx, 330, 1040, 260, 'v', 0xcf7b32, ivory, (g, u, v, z, i) => i % 2 ? cakeStand(g, u, v, z, i) : espressoMachine(g, u, v, z)); player(ctx, 300, 1130, { pose: 'carry', flip: false }); for (const [i, [u, v]] of [[540, 1100], [680, 1290], [480, 1420], [660, 1540], [370, 1560]].entries()) roundTable(ctx, u, v, { laid: 'brunch', seat: [tomato, yellow][i % 2], seed: i });
  plaque(ctx, 'PHARMACY: SPEAK UP, DEAR', 'B', 260, 1760, 2300, 196, 0x3c8c78, ivory, 28); for (const v of [1710, 1880, 2050, 2210]) hang(ctx, 'B', 260, v, 130, 78, 88, 'shelf', [ivory, tomato, sky, pink][(v / 170 | 0) % 4]); serviceCounter(ctx, 370, 1790, 420, 'v', 0x3c8c78, ivory, (g, u, v, z, i) => i % 2 ? tillPoint(g, u, v, z) : [-14, 0, 14].forEach((a, k) => drum(g, u + a, v, 5, 14, [ivory, sky, tomato][k], z))); for (const v of [1850, 2090]) player(ctx, 325, v, { pose: 'gesture', flip: false, expression: 'amused' }); lineUp(ctx, [[490, 1780], [490, 2300]], 52); signBoard(ctx, 590, 1790, 130, 'CREAM? WHERE EXACTLY?', 0x3c8c78, ivory); seatRow(ctx, 590, 2230, 3, 'u', yellow, { fill: 1 });
  for (const [i, [u, v]] of [[1790, 740], [2600, 1700], [1800, 1560], [830, 1880], [2700, 640], [860, 700], [1760, 2110]].entries()) basketCart(ctx, u, v, 0, i % 4 + 1); for (const [u, v] of [[1330, 2160], [1530, 2160]] as const) object(ctx, u, v, 90, 90, g => { for (let i = 0; i < 4; i++) { const p = P(u + 20 + (i % 2) * 40, v + 20 + Math.floor(i / 2) * 40, 0); g.poly([p.x - 21, p.y - 23, p.x + 21, p.y - 23, p.x + 15, p.y + 3, p.x - 15, p.y + 3]).fill([tomato, sky, pink, butter][i]).stroke(ink); for (let k = 0; k < 5; k++) { g.circle(p.x - 14 + k * 7, p.y - 34 - (k % 2) * 10, 8).fill(stock[(k + i) % 8]).stroke({ ...fine, width: 1 }); } } });
}
function outside(ctx: PaintCtx) {
  townEdge(ctx, { colors: [tomato, 0x5aa09c, yellow, 0x9b7fb8, brand, 0x6f8fc0], back: 'cars', right: 'cars' });
  for (const [u, v] of [[640, 2430], [2100, 2430]] as const) { for (let i = 0; i < 5; i++) basketCart(ctx, u + i * 46, v, 0, 0); signBoard(ctx, u - 60, v + 50, 130, 'WONKY WHEEL RETURNS', brand, yellow); }
  // One trolley has seen the canal
  signBoard(ctx, 1020, 2480, 130, 'FLOWERS: YOU FORGOT, DIDN’T YOU', tomato, ivory); for (let i = 0; i < 6; i++) ctx.fixture(ellipseFootprint(1060 + i * 38, 2430, 14, 14), g => { drum(g, 1060 + i * 38, 2430, 12, 24, sky); const p = P(1060 + i * 38, 2430, 26); for (let k = 0; k < 6; k++) g.circle(p.x - 12 + k * 5, p.y - 11 - (k % 2) * 9, 7).fill([tomato, pink, yellow, ivory][(i + k) % 4]).stroke({ ...fine, width: 1 }); }); looseDog(ctx, 1770, 2480); pram(ctx, 2560, 2430, 0x6f8fc0);
}
function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[850, 900, 2], [1120, 720, 3], [1780, 640, 3], [2480, 660, 3], [1790, 1000, 2], [1800, 1290, 2], [2560, 1150, 2], [2430, 1560, 3], [2060, 1740, 3], [1450, 2280, 3], [680, 1130, 2], [700, 1980, 2], [2700, 1800, 3]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [[890, 700, 2760, 790, 16, 1, 0, ['walk', 'carry']], [900, 890, 1750, 1000, 9, 1, 0, ['carry', 'walk', 'phone']], [900, 1100, 1750, 1210, 9, 1, 0, ['carry', 'gesture', 'walk']], [900, 1312, 1750, 1420, 9, 1, 0, ['carry', 'walk', 'phone']], [900, 1524, 1750, 1640, 9, 1, 0, ['carry', 'walk']], [840, 1740, 2780, 1930, 17, 2, 0, ['carry', 'walk', 'phone']], [1850, 900, 2520, 1040, 7, 1, 0, ['carry', 'walk']], [1850, 1390, 2480, 1680, 7, 3, 0, ['carry', 'walk', 'gesture']], [2540, 1100, 2800, 1300, 3, 2, 0, ['walk', 'carry']], [280, 880, 860, 970, 6, 1, 0, ['walk', 'carry']], [840, 2210, 2780, 2340, 17, 1, 0, ['walk', 'carry']], [480, 1040, 770, 1650, 3, 5, 0, ['carry', 'walk']], [540, 1880, 770, 2340, 2, 5, 0, ['stand', 'phone']], [640, 330, 880, 960, 2, 5, 0, ['carry', 'gesture']]]); townCrowd(ctx);
}

export function supermarketBlueprint(): SceneBlueprint {
  return {
    id: 'supermarket', biome: 'supermarket', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [shell, fresh, aisles, front, outside, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return v > 2820 && v < 3140 && true ? 0x8c959c : u > 260 && u < 2820 && v > 260 && v < 2360 ? 0xe9e4d2 : tarmac; },
    targetTint: 0xfbf9f2, camouflageCount: 40, crowdIntensity: 0, pigeonWidth: 67,
    crowdConfig: { minPerSector: 0, maxCharacters: 680, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['carry', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('supermarket', { u: 2470, v: 1770, z: 31 }, [{ u: 480, v: 575, z: 62 }, { u: 2070, v: 840, z: 56 }, { u: 1080, v: 2060, z: 54 }], [{ u: 1780, v: 464, z: 66 }, { u: 404, v: 1990, z: 66 }, { u: 1300, v: 1030, z: 140 }], 0xd9b77a),
  };
}
