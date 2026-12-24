import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, shade, unproject } from '../engine/iso';
import { ellipseFootprint, floorBoundary } from '../engine/spatial';
import { box, drum, fine, gold, ink, ivory, lamp, navy, rust } from './iso-fittings';
import { looseDog } from './black-friday-props';
import { object, refuseBin, signBoard } from './moving-props';
import { distributeCast, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { chat, floorLitter, hang, leaf, lineUp, longTable, lowWall, oak, plaque, player, roundTable, serviceCounter, sky, slate, steel, tillPoint, tomato, venueWall, walnut } from './venue-kit';
import { checker, crossing, parked, roadway } from './venue-props';
import { chestFreezer, faceDown } from './venue-attractions';
import { portaloo } from './venue-landmarks';
import { building, chipCones, cone, donerSpit, neon, performer, sleeperBench, slotMachine, taxi } from './venue-nightlife';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const paving = 0xa9adc4, tarmac = 0x5c6378, chilli = 0xc93a2b, violet = 0x7a5aa6;
const coats = [chilli, gold, 0x3f7fa8, leaf, neon, violet, 0xe07b39];

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics()); tiledDeck(g, { u0: -1300, v0: -1300, u1: 4700, v1: 4700 }, -2, paving, 84);
  roadway(g, { u0: -1300, v0: 2270, u1: 4700, v1: 2600 }, tarmac, 0xd4d5df); isoFloor(g, 2930, 2250, 330, 370, tarmac, 1, false);
  roadway(g, { u0: 2930, v0: -1300, u1: 3260, v1: 2256 }, tarmac, 0xd4d5df); roadway(g, { u0: 2930, v0: 2614, u1: 3260, v1: 4700 }, tarmac, 0xd4d5df);
  crossing(g, 2640, 2280, 250, 310, 'u'); crossing(g, 2940, 1960, 310, 250, 'v'); crossing(g, 900, 2280, 250, 310, 'u');
  // Street light on wet pavement
  for (const [i, [u, v]] of [[60, 3090], [500, 3090], [940, 3090], [1380, 3090], [1820, 3090], [240, 3560], [680, 3560], [1120, 3560]].entries()) building(ctx, { rect: { u0: u, v0: v, u1: u + 340, v1: v + 300 }, h: 150, wall: [0xe6d7bd, 0xcdd8e2, 0xdcd0e6, 0xe3ebe4][i % 4], roof: 0x5d6280, sign: ['HANGOVER CAFÉ', 'EMERGENCY TROUSERS', 'DENTIST: KEBAB TEETH', 'REGRET & SONS', 'MINICAB SCHOOL', 'MORE FLATS', 'DUVET HOSPITAL', 'CLOSED. OBVIOUSLY.'][i], plate: coats[i % 7], windows: i % 3 ? 'glass' : 'curtains' });
  for (const [i, [u, v]] of [[-240, 620], [-700, 1080], [-720, 1500], [-720, 1920], [760, -440], [1420, -860], [1840, -860], [330, 30], [-120, 200]].entries()) building(ctx, { rect: { u0: u, v0: v, u1: u + 320, v1: v + 300 }, h: i % 2 ? 232 : 150, wall: [0xcdd8e2, 0xe6d7bd, 0xdcd0e6][i % 3], roof: 0x5d6280, sign: ['SHUT', 'FLATS: SHUSH', 'BACHELOR PADS', 'YOGA (LOL)', 'ESTATE AGENTS', 'NAIL BAR', 'TOFU SHOP', 'THE OTHER KEBAB', 'WAX WORKS (OW)'][i], plate: coats[(i + 3) % 7], upstairs: i % 2 === 1, windows: i % 2 ? 'curtains' : 'glass' });
  for (const [u, v] of [[820, 1120], [820, 1700], [1300, 620], [2100, 620], [2720, 900], [2720, 1600], [1500, 2060], [2250, 2060], [600, 2100], [1300, 2760], [2200, 2760], [3400, 1500], [3400, 700]] as const) for (const [r, a] of [[190, .22], [120, .28]] as const) { const p = P(u, v); g.ellipse(p.x, p.y, r, r * .5).fill({ color: 0xffe9a8, alpha: a }); }
  tiledDeck(g, { u0: 1000, v0: 800, u1: 2500, v1: 1850 }, .5, 0xf1ece0, 66); checker(g, { u0: 1000, v0: 800, u1: 2500, v1: 1060 }, 0xf6f1e4, 0xd9564a, 52); checker(g, { u0: 2060, v0: 1240, u1: 2500, v1: 1850 }, 0xf3ead2, 0x6aa7a0, 56);
  floorLitter(g, { u0: 1020, v0: 1100, u1: 2480, v1: 1830 }, 120, [ivory, gold, chilli, leaf], 6); floorLitter(g, { u0: 760, v0: 520, u1: 2900, v1: 780 }, 90, [ivory, gold, chilli], 8); floorLitter(g, { u0: 200, v0: 1880, u1: 2880, v1: 2240 }, 150, [ivory, gold, chilli, sky], 4); floorLitter(g, { u0: 200, v0: 2640, u1: 2880, v1: 3200 }, 90, [ivory, gold], 3);
  for (const [u, v, r] of [[1840, 1470, 50], [2260, 2090, 36], [1190, 2110, 30]] as const) { const p = P(u, v); for (let i = 0; i < 9; i++) g.ellipse(p.x + Math.cos(i * 2.3) * r, p.y + Math.sin(i * 1.7) * r * .45, 8 + i % 4 * 6, 4 + i % 3 * 3).fill(chilli); }
}

function streets(ctx: PaintCtx) {
  const left = [['INFERNO’S', neon, 0x3b3352, 420, 520], ['A-ISH CABS', gold, 0xb9b0a0, 990, 330], ['COD ALMIGHTY', 0x3f7fa8, 0xd7e2ea, 1370, 330], ['CASH 4 PANTS', leaf, 0xd9cdb4, 1750, 330]] as const;
  for (const [i, [sign, plate, wall, v, d]] of left.entries()) building(ctx, { rect: { u0: 330, v0: v, u1: 690, v1: v + d }, h: i ? 150 : 236, wall, roof: shade(plate, .62), sign, plate, windows: i ? 'glass' : 'curtains', upstairs: !i, door: navy });
  const back = [['CHEMIST: MORNING AFTER', leaf, 0xe3ebe4, 900, 380], ['BET YOU WON’T', chilli, 0xe6d7bd, 1330, 360], ['PHONES UNLOCKED, WINK', 0x3f7fa8, 0xcdd8e2, 1740, 380], ['VAPE EXPECTATIONS', violet, 0xdcd0e6, 2170, 360], ['BARE NECESSITIES', neon, 0xf0cfdc, 2570, 300]] as const;
  for (const [i, [sign, plate, wall, u, w]] of back.entries()) building(ctx, { rect: { u0: u, v0: 170, u1: u + w, v1: 490 }, h: i % 2 ? 232 : 150, wall, roof: shade(plate, .62), sign, plate, upstairs: i % 2 === 1, windows: i === 4 ? 'curtains' : 'glass' });
  for (const [i, u] of [1180, 1600, 2020, 2440].entries()) building(ctx, { rect: { u0: u, v0: -440, u1: u + 330, v1: -130 }, h: 150, wall: [0xd9cdb4, 0xcdd8e2, 0xdcd0e6, 0xe6d7bd][i], roof: 0x5d6280, sign: ['SOLICITORS: STILL UP', 'SAD GYM', 'TANNING & TEARS', 'BED SHOP: TRY IT'][i], plate: coats[i] });
  for (const [i, v] of [1060, 1480, 1900].entries()) building(ctx, { rect: { u0: -300, v0: v, u1: 20, v1: v + 330 }, h: 150, wall: [0xdcd0e6, 0xe6d7bd, 0xcdd8e2][i], roof: 0x5d6280, sign: ['FLATS (THIN WALLS)', 'LAUNDRETTE 24HR', 'POLICE: ONE SEC'][i], plate: coats[i + 2] });
  for (const [u, v] of [[820, 1120], [820, 1700], [1300, 620], [2100, 620], [2720, 900], [2720, 1600], [1500, 2060], [2250, 2060], [600, 2100], [1300, 2760], [2200, 2760], [3400, 1500], [3400, 700]] as const) ctx.fixture(ellipseFootprint(u, v, 14, 14), g => lamp(g, u, v, 158));
  for (const [i, u] of [-100, 160, 420, 680, 1240, 1500, 1760].entries()) taxi(ctx, u, 2300, i % 3 === 2 ? 0x33363f : 0xf5c02e); parked(ctx, [[2120, 2300, 'bus', chilli], [380, 2450, 'hatch', sky], [1500, 2450, 'van', leaf], [2200, 2450, 'estate', violet], [3480, 2300, 'hatch', gold]]);
  signBoard(ctx, 700, 2180, 140, 'TAXIS: NO SICK, NO SINGING', gold, navy); lineUp(ctx, [[180, 2220], [1100, 2225]], 46); signBoard(ctx, 1940, 2190, 124, 'NIGHT BUS: ALLEGEDLY', chilli, ivory);
  // Fare dispute, payment offered in shoes
  player(ctx, 1220, 2170, { pose: 'gesture', flip: false, expression: 'annoyed' }); player(ctx, 1300, 2190, { pose: 'carry', flip: true, expression: 'stressed' }); signBoard(ctx, 1350, 2130, 116, 'WE DON’T TAKE SHOES', navy, ivory);
  // Cones: one police officer, one suspect, one hat
  for (const [u, v] of [[2560, 2140], [2620, 2150], [2590, 2200], [760, 640], [2780, 640], [2780, 1960]] as const) cone(ctx, u, v); player(ctx, 2500, 2110, { pose: 'gesture', flip: false, expression: 'annoyed', archetype: 'tall_lanky' }); player(ctx, 2440, 2130, { pose: 'stand', flip: false, expression: 'surprised' }); cone(ctx, 2441, 2131, 118); signBoard(ctx, 2590, 2050, 118, 'WHO’S THE KING NOW?', gold, navy);
  sleeperBench(ctx, 860, 2110, violet); sleeperBench(ctx, 1700, 2110, leaf); sleeperBench(ctx, 1560, 2700, chilli); sleeperBench(ctx, 3420, 1100, neon); faceDown(ctx, 2660, 1240, 0x3f7fa8); faceDown(ctx, 820, 1380, neon);
  for (const [i, v] of [620, 700, 780].entries()) portaloo(ctx, 800, v, coats[i + 2], i === 1 ? 'party' : 'open'); for (const [u, v] of [[960, 1900], [2640, 1900], [2620, 640], [760, 1940], [2380, 2700], [700, 2700], [3340, 1900]] as const) object(ctx, u, v, 36, 41, g => refuseBin(g, u, v, slate));
  // Bouncer versus fake ID versus fake moustache
  signBoard(ctx, 740, 420, 120, 'NO TRAINERS. NO TROUSERS?', neon, ivory); player(ctx, 740, 560, { pose: 'stand', flip: false, expression: 'detached', archetype: 'stocky' }); lineUp(ctx, [[760, 940], [900, 960]], 44);
  // Cash machine heartbreak
  object(ctx, 2640, 1010, 60, 60, g => { box(g, 2640, 1010, 60, 60, 118, 0x3f7fa8); const p = P(2670, 1071, 80); g.roundRect(p.x - 20, p.y - 16, 40, 27, 3).fill(0x9fe0c8).stroke(ink).rect(p.x - 13, p.y + 20, 26, 6).fill(navy); }); player(ctx, 2660, 1130, { pose: 'gesture', flip: true, expression: 'stressed' }); signBoard(ctx, 2720, 1180, 112, 'YOU HAVE £1.37', chilli, ivory);
  for (const [i, v] of [320, 620, 1000, 1360, 1720].entries()) longTable(ctx, 3420, v - 60, 160, 'v', { laid: 'drinks', bench: coats[i], top: oak });
  for (const [i, u] of [420, 900, 1840, 2560].entries()) longTable(ctx, u, 2820, 170, 'u', { laid: i % 2 ? 'brunch' : 'drinks', bench: coats[i + 1] }); looseDog(ctx, 1160, 2720); looseDog(ctx, 2560, 760);
  // Romance is a shared cheesy chip
  performer(ctx, 1000, 2700, 0, 'carry', 'amused'); performer(ctx, 1062, 2690, 0, 'gesture', 'amused', true); ctx.prop(depth(1062, 2700) + 200, g => { const p = P(1030, 2695, 138); g.moveTo(p.x, p.y + 14).bezierCurveTo(p.x - 32, p.y - 8, p.x - 14, p.y - 28, p.x, p.y - 12).bezierCurveTo(p.x + 14, p.y - 28, p.x + 32, p.y - 8, p.x, p.y + 14).fill(neon).stroke(ink); });
}

function shop(ctx: PaintCtx) {
  for (const [a, b, c, k] of [[1000, 1920, 0xf4ead4, 'tile'], [1920, 2500, 0x6aa7a0, 'panel']] as const) venueWall(ctx, 'A', 800, a, b, 214, c, chilli, k);
  venueWall(ctx, 'B', 1000, 800, 1300, 214, 0xf4ead4, chilli, 'tile'); venueWall(ctx, 'B', 1000, 1300, 1850, 214, 0xe6a24a, 0x9a4b2a, 'stripe');
  plaque(ctx, 'ABRA KEBABRA: OPEN TILL SOMEONE CRIES', 'A', 800, 1030, 1890, 198, chilli, gold, 36); plaque(ctx, 'GAMES & GRAVY', 'A', 800, 1950, 2470, 198, navy, gold, 34); plaque(ctx, 'EAT IN. PASS OUT.', 'B', 1000, 1330, 1820, 198, 0x9a4b2a, gold, 34);
  for (const [i, u] of [1050, 1260, 1470, 1680].entries()) hang(ctx, 'A', 800, u, 170, 90, 84, 'menu', coats[i], ivory); for (const [i, v] of [1330, 1480, 1640].entries()) hang(ctx, 'B', 1000, v, 110, 84, 90, i === 1 ? 'mirror' : 'poster', coats[i + 2], gold); hang(ctx, 'B', 1000, 880, 160, 70, 90, 'shelf', gold); hang(ctx, 'A', 800, 2320, 120, 90, 80, 'clock', ivory);
  for (const [v, a, b] of [[1850, 1000, 1500], [1850, 1860, 2500]] as const) lowWall(ctx, 'u', v, a, b, 48, chilli); lowWall(ctx, 'v', 2500, 800, 1850, 48, chilli); lowWall(ctx, 'v', 2050, 1240, 1420, 56, 0x3f7f78); lowWall(ctx, 'v', 2050, 1660, 1850, 56, 0x3f7f78);
  for (const u of [1490, 1850]) object(ctx, u, 1844, 18, 18, g => box(g, u, 1844, 18, 18, 156, ivory)); ctx.prop(depth(1868, 1890), g => box(g, 1460, 1836, 440, 44, 50, chilli, 156)); plaque(ctx, 'ABRA KEBABRA', 'A', 1881, 1474, 1886, 181, gold, chilli, 38);
  // Three spits, one of which has been here longer than the owner
  for (const u of [1090, 1230, 1370]) object(ctx, u, 850, 92, 66, g => { box(g, u, 850, 92, 66, 50, steel); donerSpit(g, u + 46, 883, 50); });
  object(ctx, 1520, 846, 150, 66, g => { box(g, 1520, 846, 150, 66, 54, steel); for (const u of [1530, 1602]) box(g, u, 854, 60, 48, 4, 0x3c4148, 54); for (let i = 0; i < 8; i++) { const p = P(1540 + i % 4 * 34, 866 + Math.floor(i / 4) * 24, 62); g.ellipse(p.x, p.y, 9, 5).fill(i % 3 ? rust : gold).stroke({ ...fine, width: 1.3 }); } }); chestFreezer(ctx, 1720, 846, 170, 'u');
  serviceCounter(ctx, 1080, 1010, 840, 'u', chilli, ivory, (g, u, v, z, i) => { if (i % 6 === 5) return tillPoint(g, u, v, z); if (i % 3 === 0) return chipCones(g, u, v, z, i); if (i % 3 === 1) { for (const [k, c] of [chilli, ivory, leaf].entries()) drum(g, u - 14 + k * 14, v, 5.5, 22, c, z); return; } const p = P(u, v, z); g.ellipse(p.x, p.y, 21, 11).fill(ivory).stroke(fine).ellipse(p.x, p.y - 6, 17, 9).fill(0xe2b877).stroke(fine); for (let k = 0; k < 6; k++) g.ellipse(p.x - 11 + k * 4.4, p.y - 10 - k % 2 * 3, 4, 3).fill([rust, leaf, tomato][k % 3]).stroke({ ...fine, width: 1 }); });
  for (const [i, u] of [1160, 1330, 1580, 1800].entries()) player(ctx, u, 965, { pose: i % 2 ? 'carry' : 'gesture', flip: i > 1, expression: i % 2 ? 'detached' : 'annoyed' });
  lineUp(ctx, [[1150, 1130], [1940, 1130], [1940, 1210], [1130, 1215], [1130, 1290], [1960, 1295]], 50); signBoard(ctx, 1960, 1020, 120, 'SALAD? DON’T BE DAFT', leaf, ivory);
  // A proposal, made to the kebab
  signBoard(ctx, 1080, 1360, 118, 'HE SAID YES TO CHILLI', neon, ivory); performer(ctx, 1190, 1400, 0, 'carry', 'amused');
  for (const [i, [u, v]] of [[1090, 1470], [1330, 1470], [1570, 1440], [1100, 1660], [1340, 1660]].entries()) longTable(ctx, u, v, 140, 'v', { laid: 'brunch', bench: coats[i], top: i % 2 ? oak : walnut, fill: .9 });
  for (const [i, [u, v]] of [[1760, 1420], [1920, 1540], [1740, 1640], [1960, 1740], [1580, 1760]].entries()) roundTable(ctx, u, v, { laid: i % 2 ? 'drinks' : 'brunch', seat: coats[i], top: oak, seed: i }); faceDown(ctx, 1640, 1560, gold);
  // Games end
  for (const [i, u] of [2090, 2164, 2238].entries()) slotMachine(ctx, u, 850, 'v', coats[i + 1]); for (const [i, [u, v]] of [[2180, 1320], [2380, 1360], [2180, 1560], [2390, 1600], [2260, 1760]].entries()) roundTable(ctx, u, v, { laid: i % 2 ? 'drinks' : 'cards', seat: coats[i + 2], top: walnut, seed: i + 20 });
  object(ctx, 2330, 870, 130, 60, g => { box(g, 2330, 870, 130, 60, 34, 0x3f7f78); box(g, 2330, 870, 130, 12, 40, 0x3f7f78, 34); }); for (const u of [2362, 2425]) seatGuest(ctx, u, 912, 40, 'left', depth(u, 930) + 12);
  signBoard(ctx, 2130, 1130, 120, 'TOILET: BUY SOMETHING FIRST', navy, gold); lineUp(ctx, [[2150, 1190], [2450, 1190]], 48);
}

function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[880, 1240, 3], [900, 1560, 4], [880, 1830, 3], [1560, 640, 4], [1900, 700, 3], [2420, 640, 3], [2680, 760, 3], [2660, 1440, 4], [2700, 1800, 3], [1000, 2030, 3], [1400, 2050, 3], [2100, 2120, 4], [2380, 2020, 3], [400, 2130, 3], [3340, 540, 3], [3360, 1300, 3], [3340, 1700, 3], [1700, 2840, 4], [2300, 2880, 3], [700, 2880, 3], [180, 1260, 3], [180, 1760, 3], [140, 860, 3], [1360, 60, 3], [1960, 60, 3], [2720, 60, 3]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [[760, 510, 2890, 780, 20, 3, 0, ['walk', 'carry', 'gesture', 'phone']], [720, 980, 980, 1900, 3, 9, 0, ['walk', 'gesture', 'phone']], [2530, 800, 2900, 2220, 4, 12, 0, ['walk', 'carry', 'gesture']], [120, 1890, 2520, 2230, 22, 3, 0, ['walk', 'gesture', 'carry', 'phone']], [1030, 1340, 2470, 1830, 9, 4, 0, ['carry', 'gesture', 'walk']], [200, 2650, 2880, 3000, 18, 4, 0, ['walk', 'carry', 'gesture', 'phone']], [3290, 200, 3560, 2200, 3, 15, 0, ['walk', 'phone']], [40, 700, 310, 2200, 3, 11, 0, ['walk', 'phone', 'gesture']], [900, -110, 2860, 150, 16, 2, 0, ['walk', 'phone']], [3300, 2660, 3700, 2960, 3, 2, 0, ['walk']], [100, 3420, 2000, 3530, 14, 1, 0, ['walk', 'phone']], [-360, 960, -320, 2300, 1, 8, 0, ['walk']], [60, -60, 280, 700, 2, 5, 0, ['walk', 'phone']], [2950, 1970, 3240, 2200, 3, 2, 0, ['walk']], [910, 2290, 1140, 2580, 2, 2, 0, ['walk']]], ['stressed', 'annoyed', 'amused', 'surprised']);
}

export function kebabBlueprint(): SceneBlueprint {
  return {
    id: 'kebab', biome: 'kebab', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [streets, shop, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return u > 1000 && u < 2500 && v > 800 && v < 1850 ? 0xf1ece0 : (v > 2270 && v < 2600) || (u > 2930 && u < 3260) ? tarmac : paving; },
    targetTint: 0xf6f3ee, camouflageCount: 40, crowdIntensity: 0, pigeonWidth: 67,
    crowdConfig: { minPerSector: 0, maxCharacters: 680, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['carry', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('kebab', { u: 2600, v: 1700, z: 31 }, [{ u: 1470, v: 1044, z: 66 }, { u: 1920, v: 1540, z: 47 }, { u: 850, v: 2040, z: 31 }], [{ u: 1750, v: 1044, z: 66 }, { u: 2180, v: 1560, z: 47 }, { u: 1660, v: 2660, z: 31 }], 0xd9a066),
  };
}
