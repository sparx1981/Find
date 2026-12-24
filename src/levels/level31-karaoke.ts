import { Graphics } from 'pixi.js';
import { P, depth, unproject } from '../engine/iso';
import { floorBoundary } from '../engine/spatial';
import { box, drum, fine, gold, ink, ivory, navy } from './iso-fittings';
import { floorLamp, object, signBoard, sofa, sofaSize } from './moving-props';
import { raisedDeck, stairs } from './public-interiors';
import { distributeCast, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { bunting, chat, floorLitter, hang, lineUp, longTable, lowWall, mint, oak, plaque, player, pottedPlant, roundTable, serviceCounter, sky, stool, tillPoint, tomato, venueWall, walnut } from './venue-kit';
import { carpet, checker } from './venue-props';
import { faceDown, gateway, townCrowd, townEdge, townGround } from './venue-attractions';
import { portaloo } from './venue-landmarks';
import { acrossTheRoad, arcadeCabinet, bottles, chipCones, cocktails, glitterBall, inflatable, lyricScreen, micStand, neon, performer, pints, plum, speaker } from './venue-nightlife';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const indigo = 0x3f4a8f, violet = 0x7b5bb0, coral = 0xf0705a, lagoon = 0x3aa6a0, paving = 0xd3cfd6;
const lights = [neon, gold, lagoon, coral, violet, sky, mint];

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics()); townGround(g, paving);
  tiledDeck(g, { u0: 260, v0: 260, u1: 2820, v1: 2360 }, .5, 0xd39a6a, 60); carpet(g, { u0: 760, v0: 780, u1: 2140, v1: 2100 }, indigo, 56);
  const tones = [0xe88bb8, 0xf0c063, 0x69bdb6, 0xef9079, 0xa68bd0]; for (let i = 0; i < 5; i++) carpet(g, { u0: 760 + i * 412, v0: 260, u1: 760 + (i + 1) * 412, v1: 640 }, tones[i], 48);
  checker(g, { u0: 2140, v0: 1500, u1: 2820, v1: 2360 }, 0xf5ead9, 0x57a9a5, 58);
  // Stars on the carpet for people who aren't
  for (let i = 0; i < 90; i++) { const p = P(800 + (i * 337) % 1300, 820 + (i * 211) % 1240); g.star(p.x, p.y, 5, 9, 4).fill(i % 3 ? 0x6673bf : gold); }
  floorLitter(g, { u0: 300, v0: 700, u1: 2780, v1: 2330 }, 170, [ivory, gold, neon, sky], 11);
}

function shell(ctx: PaintCtx) {
  venueWall(ctx, 'A', 260, 260, 760, 214, 0x5c67b0, indigo, 'panel'); for (const [i, c] of [0xf5c6dc, 0xf8e0a6, 0xb9e0da, 0xf7c8bb, 0xd3c5ea].entries()) venueWall(ctx, 'A', 260, 760 + i * 412, 760 + (i + 1) * 412, 214, c, lights[i], i % 2 ? 'stripe' : 'panel');
  venueWall(ctx, 'B', 260, 260, 1660, 214, 0x5c67b0, indigo, 'panel'); venueWall(ctx, 'B', 260, 1660, 2360, 214, 0xf0b28c, coral, 'stripe');
  for (let i = 0; i < 5; i++) { const u = 760 + i * 412; lowWall(ctx, 'v', u, 260, 640, 84, lights[i]); lowWall(ctx, 'u', 640, u, u + 130, 62, lights[i]); lowWall(ctx, 'u', 640, u + 290, u + 412, 62, lights[i]); }
  for (const [a, b] of [[1500, 1740], [1960, 2360]] as const) lowWall(ctx, 'v', 2140, a, b, 56, lagoon); for (const [a, b] of [[260, 1400], [1740, 2836]] as const) lowWall(ctx, 'u', 2360, a, b, 42, violet, true); lowWall(ctx, 'v', 2820, 260, 2360, 42, violet, true); gateway(ctx, 'A', 2360, 1420, 1720, 'THE WAILING BANSHEE', indigo, gold);
}

function stage(ctx: PaintCtx) {
  raisedDeck(ctx, { u0: 290, v0: 660, u1: 700, v1: 1560 }, 46, violet, 6); stairs(ctx, 420, 1560, 116, 70, 46, 0, 4); plaque(ctx, 'EVERYONE’S A STAR (NO REFUNDS)', 'B', 260, 700, 1620, 198, indigo, gold, 40);
  lyricScreen(ctx, 305, 850, '♪ I WILL ALWAYS LOVE STEWWWW ♪', 0x4b57b8, 46); for (const v of [690, 1450]) speaker(ctx, 320, v, 'u', 46); for (const [i, v] of [700, 1130, 1280, 1420].entries()) hang(ctx, 'B', 260, v, 80, 90, 84, i % 2 ? 'heart' : 'frame', lights[i], gold);
  // Linda, song five, both arms up, one shoe missing
  micStand(ctx, 600, 1080, 46); performer(ctx, 560, 1080, 46, 'gesture', 'focused'); for (const [i, v] of [860, 960, 1210, 1310, 1420].entries()) performer(ctx, 440 + i % 2 * 90, v, 46, i % 2 ? 'gesture' : 'carry', i % 2 ? 'stressed' : 'amused', i % 2 === 0); signBoard(ctx, 740, 700, 128, 'LINDA: SONG 5 OF 5 (LIES)', neon, ivory); signBoard(ctx, 740, 1560, 124, 'APPLAUSE OPTIONAL', gold, indigo);
  // Knickers have been thrown. By Keith. They are his.
  ctx.prop(depth(640, 1240) + 80, g => { for (const [i, [u, v]] of [[640, 1240], [610, 1380], [650, 940]].entries()) { const p = P(u, v, 48); g.poly([p.x - 20, p.y - 8, p.x + 20, p.y - 8, p.x + 16, p.y + 3, p.x + 5, p.y + 5, p.x, p.y + 11, p.x - 5, p.y + 5, p.x - 16, p.y + 3]).fill([ivory, neon, sky][i]).stroke(fine); for (const x of [-9, 0, 9]) g.circle(p.x + x, p.y - 2, 2).fill(tomato); } }); signBoard(ctx, 760, 1290, 116, 'KEITH! PUT THEM BACK ON', coral, ivory);
  for (let i = 0; i < 9; i++) performer(ctx, 800 + i % 3 * 62, 850 + i * 74, 0, i % 3 ? 'gesture' : 'phone', i % 2 ? 'amused' : 'surprised', true); glitterBall(ctx, 1450, 1420, 360, 40);
}

function booths(ctx: PaintCtx) {
  const names = ['HEN BOOTH', 'STAG BOOTH', 'EX BOOTH', 'HR BOOTH', 'SOLO SOBBING'], songs = ['♪ GIRLS JUST WANNA HAVE RUM ♪', '♪ WONDERWALL (AGAIN) ♪', '♪ I WILL SURVIVE, GARY ♪', '♪ NINE TO FIVE (UNPAID) ♪', '♪ ALL BY MYSEEEELF ♪'];
  for (let i = 0; i < 5; i++) { const u = 760 + i * 412; plaque(ctx, names[i], 'A', 260, u + 40, u + 380, 198, lights[i], i === 1 ? navy : ivory, 34); lyricScreen(ctx, u + 40, 300, songs[i], lights[(i + 3) % 7]);
    const { w, d } = sofaSize; object(ctx, u + 34, 440, w, d, g => sofa(g, u + 34, 440, lights[(i + 2) % 7])); for (const k of [38, 98]) seatGuest(ctx, u + 76, 440 + k, 42, 'right', depth(u + 34 + w, 440 + d) + 3);
    if (i < 4) { roundTable(ctx, u + 190, 540, { laid: 'drinks', seat: lights[(i + 1) % 7], top: walnut, seed: i, guests: 1 }); performer(ctx, u + 270, 430, 0, 'gesture', 'amused', true); performer(ctx, u + 340, 470, 0, 'gesture', i === 3 ? 'stressed' : 'focused', true); performer(ctx, u + 330, 570, 0, 'carry', 'surprised', true); } else { object(ctx, u + 200, 520, 60, 60, g => { box(g, u + 200, 520, 60, 60, 38, oak); for (let k = 0; k < 6; k++) { const p = P(u + 212 + k % 3 * 17, 535 + Math.floor(k / 3) * 22, 40); g.circle(p.x, p.y - 4, 8).fill(ivory).stroke({ ...fine, width: 1.4 }); } }); floorLamp(ctx, u + 350, 330, gold); }
  }
}

function floorShow(ctx: PaintCtx) {
  for (const [i, [u, v]] of [[1120, 860], [1380, 900], [1650, 860], [1920, 900], [1160, 1130], [1420, 1160], [1700, 1130], [1960, 1170], [1120, 1420], [1380, 1470], [1660, 1420], [1930, 1450], [1000, 1700], [1260, 1740], [1530, 1700], [1800, 1740], [2040, 1690], [900, 1950], [1160, 2010], [1430, 1970], [1720, 2020], [1980, 1960]].entries()) roundTable(ctx, u, v, { laid: 'drinks', seat: lights[i % 7], top: i % 3 ? walnut : oak, seed: i });
  for (const [i, [u, v, text]] of ([[1260, 1010, 'DUET? DO IT, COWARD'], [1810, 1010, 'EARPLUGS £2'], [1540, 1300, 'JUDGES (SELF-APPOINTED)'], [1050, 1560, 'TAMBOURINE BANNED SINCE MAY'], [1900, 1580, 'FREEBIRD = £50 FINE']] as const).entries()) signBoard(ctx, u, v, 124, text, lights[i], i === 1 ? navy : ivory);
  // Three judges with score cards nobody asked for
  object(ctx, 1480, 1560, 260, 54, g => { box(g, 1480, 1560, 260, 54, 50, plum); for (const [i, u] of [1510, 1600, 1690].entries()) { const p = P(u, 1590, 50); g.roundRect(p.x - 13, p.y - 30, 26, 30, 3).fill(ivory).stroke(ink); if (i === 0) g.ellipse(p.x, p.y - 15, 6, 9).stroke({ color: tomato, width: 3.5 }); else if (i === 1) g.moveTo(p.x, p.y - 24).lineTo(p.x, p.y - 7).stroke({ color: tomato, width: 4 }); else g.moveTo(p.x - 6, p.y - 22).lineTo(p.x + 6, p.y - 8).moveTo(p.x + 6, p.y - 22).lineTo(p.x - 6, p.y - 8).stroke({ color: tomato, width: 3.5 }); } }); for (const u of [1510, 1600, 1690]) player(ctx, u, 1535, { pose: 'gesture', flip: true, expression: 'annoyed' });
  faceDown(ctx, 1240, 1290, lagoon); inflatable(ctx, 2080, 820, 'flamingo', 0xf58fb5); bunting(ctx, P(780, 720, 200), P(1500, 720, 200), lights, 34); bunting(ctx, P(1520, 720, 200), P(2140, 720, 200), lights, 34);
}

function bar(ctx: PaintCtx) {
  plaque(ctx, 'LIQUID COURAGE', 'B', 260, 1700, 2320, 198, coral, ivory, 40); for (const [i, v] of [1690, 1850, 2010, 2170].entries()) hang(ctx, 'B', 260, v, 132, 74, 94, 'shelf', lights[i]);
  serviceCounter(ctx, 370, 1710, 600, 'v', coral, 0xf6d7a0, (g, u, v, z, i) => i % 5 === 4 ? tillPoint(g, u, v, z) : [cocktails, pints, bottles][i % 3](g, u, v, z, i)); for (const v of [1790, 1990, 2200]) player(ctx, 325, v, { pose: 'carry', flip: false, expression: 'annoyed' }); for (const [i, v] of [1750, 1850, 1950, 2070, 2170, 2260].entries()) { ctx.prop(depth(486, v), g => stool(g, 486, v, lights[i], 44)); if (i !== 3) seatGuest(ctx, 486, v, 50, i % 2 ? 'left' : 'right', depth(486, v) + 2); } lineUp(ctx, [[570, 1720], [590, 2300]], 54); signBoard(ctx, 660, 1780, 118, 'SHOTS FIRST, SONGS AFTER', coral, ivory);
  // Late kitchen and the throat clinic
  serviceCounter(ctx, 2230, 1080, 480, 'u', lagoon, ivory, (g, u, v, z, i) => i % 4 === 3 ? tillPoint(g, u, v, z) : chipCones(g, u, v, z, i)); plaque(ctx, 'CHIPS & THROAT SWEETS', 'A', 1149, 2270, 2690, 34, lagoon, ivory, 26); for (const u of [2320, 2560]) player(ctx, u, 1045, { pose: 'carry', flip: u > 2400, expression: 'detached' }); lineUp(ctx, [[2250, 1220], [2740, 1230], [2740, 1310], [2260, 1310]], 52);
  for (const [i, [u, v]] of [[2230, 760], [2440, 780], [2660, 760]].entries()) roundTable(ctx, u + 40, v + 40, { laid: 'brunch', seat: lights[i + 2], top: oak, seed: i + 30 });
  for (const [i, u] of [2170, 2252, 2334].entries()) arcadeCabinet(ctx, u, 1520, lights[i], i === 1 ? 'claw' : 'screen'); for (const [i, [u, v]] of [[2500, 1600], [2700, 1640], [2260, 1850], [2520, 1880], [2720, 1920], [2280, 2130], [2540, 2160], [2720, 2240]].entries()) roundTable(ctx, u, v, { laid: i % 2 ? 'cards' : 'drinks', seat: lights[i % 7], top: ivory, seed: i + 50 }); signBoard(ctx, 2360, 2280, 122, 'QUIET CORNER (FAILED)', violet, ivory);
  object(ctx, 1080, 2180, 120, 60, g => { box(g, 1080, 2180, 120, 60, 44, walnut); for (let i = 0; i < 4; i++) drum(g, 1096 + i * 28, 2210, 9, 14 + i % 2 * 6, lights[i], 44); }); signBoard(ctx, 1240, 2230, 116, 'SONG LIST: ALL THE SAME', indigo, gold); for (const [u, v] of [[720, 1660], [2180, 700], [2780, 680], [2780, 1440], [2780, 2330], [300, 2330], [560, 330]] as const) pottedPlant(ctx, u, v, 1.1, violet);
  longTable(ctx, 340, 420, 180, 'u', { laid: 'drinks', bench: neon, top: oak }); signBoard(ctx, 560, 540, 112, 'WARM-UP ROOM: LA LA NO', indigo, gold);
}

function outside(ctx: PaintCtx) {
  townEdge(ctx, { colors: lights, back: 'cars', right: 'terrace' }); acrossTheRoad(ctx, ['EARPLUG EMPORIUM', 'LATE NIGHT NOODLES', 'SOUNDPROOF FLATS'], [0xc4487a, 0x2f8f86, 0x5a4a9e]); signBoard(ctx, 1840, 2480, 136, 'NOISE COMPLAINTS: 214', coral, ivory); player(ctx, 2020, 2470, { pose: 'gesture', flip: true, expression: 'annoyed', archetype: 'elderly' }); player(ctx, 2090, 2490, { pose: 'phone', flip: true, expression: 'stressed' });
  for (const [i, u] of [440, 530].entries()) portaloo(ctx, u, 2470, lights[i + 1], i ? 'party' : 'shut'); signBoard(ctx, 760, 2490, 122, 'NEXT DOOR: LIGHT SLEEPERS', indigo, gold); lineUp(ctx, [[820, 2590], [1300, 2600]], 48); faceDown(ctx, 2360, 2490, coral);
}

function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[1000, 730, 3], [1560, 730, 4], [2000, 740, 3], [1000, 2220, 3], [1500, 2230, 4], [1900, 2240, 3], [2200, 1440, 3], [2600, 1440, 3], [700, 2100, 3], [2440, 640, 3]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [[1020, 800, 2130, 2090, 9, 9, 0, ['walk', 'gesture', 'phone', 'carry']], [720, 1640, 1000, 2330, 3, 7, 0, ['walk', 'carry']], [1000, 2100, 2110, 2330, 10, 2, 0, ['walk', 'gesture', 'carry']], [2170, 680, 2790, 1010, 6, 3, 0, ['walk', 'carry']], [2170, 1380, 2790, 2330, 6, 8, 0, ['walk', 'gesture', 'carry']], [290, 300, 720, 620, 4, 3, 0, ['walk', 'gesture']], [760, 660, 2130, 760, 13, 1, 0, ['walk', 'carry', 'gesture']]], ['stressed', 'amused', 'annoyed', 'surprised']); townCrowd(ctx);
}

export function karaokeBlueprint(): SceneBlueprint {
  return {
    id: 'karaoke', biome: 'karaoke', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [shell, stage, booths, floorShow, bar, outside, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return v > 2820 && v < 3140 ? 0x8c959c : u > 760 && u < 2140 && v > 780 && v < 2100 ? indigo : u > 260 && u < 2820 && v > 260 && v < 2360 ? 0xd39a6a : paving; },
    targetTint: 0xf9f6fc, camouflageCount: 40, crowdIntensity: 0, pigeonWidth: 67,
    crowdConfig: { minPerSector: 0, maxCharacters: 680, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['carry', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('karaoke', { u: 2100, v: 2240, z: 31 }, [{ u: 404, v: 1990, z: 66 }, { u: 2470, v: 1114, z: 66 }, { u: 1380, v: 1470, z: 47 }], [{ u: 404, v: 2140, z: 66 }, { u: 2650, v: 1114, z: 66 }, { u: 1720, v: 2020, z: 47 }], 0xb9a3d4),
  };
}
