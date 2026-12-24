import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, shade, unproject, wallQuad } from '../engine/iso';
import { ellipseFootprint, floorBoundary } from '../engine/spatial';
import { looseDog } from './black-friday-props';
import { spill } from './conference-exhibits';
import { box, drum, fine, gold, ink, ivory, lamp, line, navy, plane } from './iso-fittings';
import { floorLamp, object, refuseBin, signBoard, sofa, sofaSize } from './moving-props';
import { house } from './moving-street';
import { distributeCast, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import type { PaintCtx, SceneBlueprint } from './schema';
import { bunting, butter, cakeStand, chat, floorLitter, hang, leaf, lineUp, longTable, lowWall, mint, namedHunt, oak, pink, plaque, player, pottedPlant, roundTable, serviceCounter, setting, sky, slate, steel, stool, tomato, venueWall, walnut } from './venue-kit';
import { carpet, checker, firTree, parked, roadway, seatRow, snowman } from './venue-props';

const world = { width: 4096, height: 2732 };
const snow = 0xeaf1f3, slush = 0xa9b8c0, holly = 0x3f7a5a, berry = 0xb53f49;

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  isoFloor(g, -1300, -1300, 5900, 5900, snow);
  // Drifts and footprints
  for (let i = 0; i < 240; i++) {
    const u = -400 + (i * 677) % 4600, v = -400 + (i * 397) % 4600, p = P(u, v);
    if (i % 3) { for (let k = 0; k < 5; k++) { const q = P(u + k * 17, v + (k % 2) * 11); g.ellipse(q.x, q.y, 4, 2.4).fill(0xc5d5dc); } }
    else g.moveTo(p.x - 34, p.y).bezierCurveTo(p.x - 16, p.y - 13, p.x + 13, p.y - 11, p.x + 36, p.y + 3).stroke({ ...fine, color: 0xb9ccd5, width: 2 });
  }
  roadway(g, { u0: -1300, v0: 2900, u1: 4600, v1: 3210 }, slush, 0xf9fbfa);
  roadway(g, { u0: 3080, v0: -1300, u1: 3390, v1: 2886 }, slush, 0xf9fbfa);
  for (const v of [2960, 3130]) for (let u = -200; u < 4000; u += 118) isoFloor(g, u, v, 92, 9, 0xe4ecee, 1, false);
  for (const u of [3140, 3310]) for (let v = -200; v < 2800; v += 118) isoFloor(g, u, v, 9, 92, 0xe4ecee, 1, false);
  // Cleared garden paths
  for (const r of [[1290, 2200, 190, 690], [2520, 1290, 550, 170]] as const) { isoFloor(g, r[0], r[1], r[2], r[3], 0xc9c2b4); tiledDeck(g, { u0: r[0] + 8, v0: r[1], u1: r[0] + r[2] - 8, v1: r[1] + r[3] }, .5, 0xd3cbbb, 46); }
  // Frozen pond
  { const p = P(2760, 2240); g.ellipse(p.x, p.y, 215, 118).fill(0xffffff).stroke(ink).ellipse(p.x, p.y, 198, 105).fill(0xb7dbe6).stroke(fine); for (const [x, y, w] of [[-80, -20, 90], [20, 32, 110], [40, -44, 70], [-120, 24, 60]]) line(g, { x: p.x + x, y: p.y + y }, { x: p.x + x + w, y: p.y + y + 14 }, 0xe9f6f8, 3); }
  checker(g, { u0: 400, v0: 400, u1: 1200, v1: 1010 }, 0xf0ead8, 0x9dbfae, 58);
  tiledDeck(g, { u0: 1220, v0: 400, u1: 2500, v1: 1010 }, .6, 0xc78f61, 62);
  carpet(g, { u0: 1330, v0: 540, u1: 2400, v1: 940 }, berry);
  tiledDeck(g, { u0: 400, v0: 1030, u1: 1560, v1: 2180 }, .6, 0xd3a06d, 62);
  carpet(g, { u0: 640, v0: 1270, u1: 1400, v1: 2000 }, holly, 58);
  tiledDeck(g, { u0: 1580, v0: 1030, u1: 2500, v1: 2180 }, .6, 0xdcb283, 66);
  carpet(g, { u0: 1700, v0: 1500, u1: 2400, v1: 2060 }, 0x5d79a8, 58);
  spill(g, 960, 900, 1, 90, 40, true); spill(g, 1900, 1290, 1, 90, 36, true);
  floorLitter(g, { u0: 420, v0: 1050, u1: 2480, v1: 2160 }, 150, [berry, gold, holly, sky, ivory], 3);
  floorLitter(g, { u0: 1240, v0: 420, u1: 2480, v1: 990 }, 70, [berry, gold, holly, ivory], 5);
}

function shell(ctx: PaintCtx) {
  venueWall(ctx, 'A', 400, 400, 1210, 214, 0xd6e4c9, holly, 'tile'); venueWall(ctx, 'A', 400, 1210, 2500, 214, 0xe3ae9d, berry, 'panel');
  venueWall(ctx, 'B', 400, 400, 1020, 214, 0xd6e4c9, holly, 'tile'); venueWall(ctx, 'B', 400, 1020, 2180, 214, 0xcbdac5, holly, 'stripe');
  for (const [a, b] of [[400, 640], [820, 1420], [1620, 1840], [2060, 2500]] as const) lowWall(ctx, 'u', 1014, a, b, 62, 0xb97864);
  for (const [a, b] of [[400, 560], [740, 1014]] as const) lowWall(ctx, 'v', 1204, a, b, 62, 0xb97864);
  for (const [a, b] of [[1030, 1240], [1440, 1800], [1990, 2180]] as const) lowWall(ctx, 'v', 1564, a, b, 62, 0xb97864);
  for (const [a, b] of [[400, 1270], [1500, 2516]] as const) lowWall(ctx, 'u', 2180, a, b, 40, berry, true);
  for (const [a, b] of [[400, 1280], [1470, 2180]] as const) lowWall(ctx, 'v', 2500, a, b, 40, berry, true);
  for (const u of [1262, 1500]) ctx.fixture({ u0: u, v0: 2178, u1: u + 16, v1: 2194 }, g => { box(g, u, 2178, 16, 16, 146, ivory); for (let z = 10; z < 140; z += 26) wallQuad(g, 'A', 2194.4, u, u + 16, z, z + 12, berry, 1, false); });
  ctx.prop(depth(1520, 2200), g => { box(g, 1246, 2170, 286, 32, 36, holly, 146); for (let a = 1250; a < 1530; a += 28) { const p = P(a, 2203, 143); g.poly([p.x - 5, p.y, p.x + 6, p.y + 4, p.x, p.y + 19]).fill(0xf8fbfa).stroke({ ...fine, width: 1 }); } });
  plaque(ctx, 'ABANDON HOPE, YE MERRY', 'A', 2202, 1258, 1520, 164, ivory, berry, 26);
}

function kitchen(ctx: PaintCtx) {
  for (const [a, w, k, c] of [[430, 140, 'shelf', tomato], [600, 120, 'window', sky], [760, 140, 'shelf', gold], [930, 80, 'clock', ivory], [1040, 130, 'menu', slate]] as const) hang(ctx, 'A', 400, a, w, 88, 92, k, c);
  for (const [v, w, k, c] of [[430, 120, 'window', sky], [590, 150, 'shelf', berry], [780, 80, 'poster', holly], [900, 90, 'frame', gold]] as const) hang(ctx, 'B', 400, v, w, 88, 92, k, c);
  ctx.structure({ u0: 420, v0: 424, u1: 1180, v1: 488 }, 'u', (g, { from, to, index }) => {
    const tall = index === 6, hot = index === 2 || index === 3; box(g, from, 424, to - from, 64, tall ? 134 : 58, hot ? tomato : tall ? steel : holly);
    if (hot) { wallQuad(g, 'A', 488.6, from + 8, to - 8, 10, 40, index === 3 ? 0xf08a3a : navy); line(g, P(from + 8, 489, 47), P(to - 8, 489, 47), ivory, 3); }
    if (!tall) { box(g, from - 1, 422, to - from + 2, 68, 5, ivory, 58); const m = (from + to) / 2; if (hot) { drum(g, m, 456, 17, 22, steel, 63); } else if (index % 2) cakeStand(g, m, 456, 63, index); else setting(g, m, 456, 63, 'brunch', index); }
  });
  // The cremated turkey
  ctx.prop(depth(820, 520) + 40, g => { const p = P(790, 500, 60); for (let i = 0; i < 9; i++) g.circle(p.x + Math.sin(i * 1.9) * 22, p.y - i * 22, 18 + i * 3.2).fill({ color: 0x6b6f73, alpha: .62 }).stroke({ ...fine, color: 0x4c5054 }); });
  object(ctx, 660, 640, 330, 110, g => { box(g, 660, 640, 330, 110, 52, holly); box(g, 654, 634, 342, 122, 6, ivory, 52); const p = P(820, 695, 58); g.ellipse(p.x, p.y, 62, 27).fill(steel).stroke(ink).ellipse(p.x, p.y - 15, 42, 27).fill(0x33292a).stroke(ink); for (const x of [-38, 38]) { g.ellipse(p.x + x, p.y - 15, 15, 10).fill(0x443537).stroke(ink); line(g, { x: p.x + x * 1.2, y: p.y - 18 }, { x: p.x + x * 1.65, y: p.y - 30 }, ivory, 6); } for (const u of [690, 730, 930, 965]) setting(g, u, 695, 58, 'brunch', u); });
  signBoard(ctx, 1010, 640, 110, 'GAS MARK: YES', tomato, ivory);
  for (const [u, v, p, f, e] of [[620, 560, 'carry', false, 'stressed'], [740, 590, 'gesture', false, 'surprised'], [900, 580, 'gesture', true, 'stressed'], [1050, 560, 'phone', true, 'detached'], [560, 720, 'gesture', false, 'annoyed'], [700, 810, 'lean', false, 'annoyed'], [900, 820, 'carry', true, 'stressed'], [1080, 820, 'stand', true, 'amused']] as const) player(ctx, u, v, { pose: p, flip: f, expression: e });
  serviceCounter(ctx, 424, 560, 380, 'v', holly, ivory, (g, u, v, z, i) => { if (i % 2) for (let k = 0; k < 7; k++) { const p = P(u - 12 + (k % 3) * 11, v - 10 + Math.floor(k / 3) * 10, z); g.circle(p.x, p.y - 4, 6).fill(0x7fae4d).stroke({ ...fine, width: .9 }); } else cakeStand(g, u, v, z, i); });
  signBoard(ctx, 530, 890, 120, 'SPROUTS: 4,000', holly, ivory);
}

function dining(ctx: PaintCtx) {
  for (const [a, w, k, c] of [[1240, 90, 'frame', berry], [1370, 140, 'window', sky], [1550, 90, 'frame', holly], [1680, 140, 'window', sky], [1860, 90, 'frame', gold], [1990, 140, 'window', sky], [2170, 90, 'frame', pink], [2300, 150, 'shelf', berry]] as const) hang(ctx, 'A', 400, a, w, 84, 98, k, c);
  plaque(ctx, 'NO POLITICS. NO BREXIT. NO KEVIN.', 'A', 400, 1520, 2080, 200, berry, butter, 26);
  longTable(ctx, 1440, 700, 850, 'u', { laid: ['brunch', 'brunch', 'drinks'], cloth: true, top: 0xf3ead8, bench: berry, fill: 1 });
  for (let i = 0; i < 7; i++) ctx.prop(depth(1500 + i * 122, 737) + 30, g => { const p = P(1500 + i * 122, 737, 48); if (i % 2) { for (const x of [-9, 0, 9]) { g.rect(p.x + x - 2, p.y - 26, 4, 24).fill(berry).stroke({ ...fine, width: .9 }); g.ellipse(p.x + x, p.y - 31, 2.6, 5).fill(gold); } g.ellipse(p.x, p.y, 20, 8).fill(holly).stroke(fine); } else { g.ellipse(p.x, p.y, 26, 11).fill(steel).stroke(fine).ellipse(p.x, p.y - 9, 18, 12).fill(0xb9713e).stroke(ink); } });
  player(ctx, 1400, 736, { pose: 'gesture', expression: 'annoyed', flip: false }); player(ctx, 2350, 736, { pose: 'gesture', expression: 'annoyed', flip: true });
  for (const [u, v, p] of [[1300, 640, 'carry'], [1520, 560, 'carry'], [1780, 540, 'phone'], [2060, 560, 'gesture'], [2280, 600, 'stand'], [2440, 720, 'carry'], [1640, 900, 'lean'], [1900, 910, 'gesture'], [2160, 900, 'phone'], [1370, 900, 'carry']] as const) player(ctx, u, v, { pose: p, flip: u % 3 > 0 });
  object(ctx, 2250, 440, 210, 60, g => { box(g, 2250, 440, 210, 60, 66, walnut); for (let i = 0; i < 6; i++) { drum(g, 2270 + i * 33, 470, 6, 20 + (i * 7) % 12, [holly, berry, gold][i % 3], 66); drum(g, 2270 + i * 33, 470, 2.4, 9, ivory, 86 + (i * 7) % 12); } });
  signBoard(ctx, 2250, 530, 130, 'GRAN’S SHERRY (EMPTY)', berry, ivory);
}

function living(ctx: PaintCtx) {
  // Fireplace, with a visitor halfway down
  ctx.fixture({ u0: 402, v0: 1340, u1: 470, v1: 1580 }, g => {
    box(g, 402, 1340, 68, 240, 116, 0xb96b55); box(g, 398, 1332, 80, 256, 9, ivory, 116); wallQuad(g, 'B', 470.6, 1398, 1524, 0, 84, 0x322a2d);
    for (let r = 0; r < 7; r++) line(g, P(471, 1342, 14 + r * 15), P(471, 1396, 14 + r * 15), shade(0xb96b55, .76));
    for (const v of [1440, 1482]) { const p = P(472, v, 84); g.rect(p.x - 9, p.y, 18, 38).fill(tomato).stroke(ink).rect(p.x - 10, p.y + 32, 20, 9).fill(ivory).stroke(fine).roundRect(p.x - 11, p.y + 40, 26, 15, 6).fill(slate).stroke(ink); }
    for (const [i, v] of [1352, 1380, 1534, 1560].entries()) { const p = P(480, v, 118); g.poly([p.x - 6, p.y, p.x + 6, p.y, p.x + 7, p.y + 22, p.x + 16, p.y + 30, p.x + 3, p.y + 36, p.x - 7, p.y + 27]).fill([berry, holly, sky, gold][i]).stroke(fine).rect(p.x - 7, p.y - 2, 14, 7).fill(ivory).stroke(fine); }
  });
  signBoard(ctx, 520, 1330, 120, 'HE’S EARLY (AND STUCK)', berry, ivory);
  player(ctx, 545, 1490, { pose: 'gesture', expression: 'surprised', flip: true }); player(ctx, 560, 1560, { pose: 'phone', expression: 'amused', flip: true });
  for (const [v, w, k, c] of [[1060, 130, 'window', sky], [1220, 80, 'frame', berry], [1620, 90, 'frame', gold], [1740, 130, 'window', sky], [1900, 90, 'mirror', gold], [2030, 120, 'shelf', holly]] as const) hang(ctx, 'B', 400, v, w, 84, 96, k, c);
  firTree(ctx, 560, 1170, 1.35, { baubles: true });
  for (let i = 0; i < 17; i++) { const u = 460 + (i * 67) % 250, v = 1220 + (i * 31) % 86 - (i % 4 === 0 ? 180 : 0), s = 24 + (i * 7) % 18; object(ctx, u, v, s, s, g => { const c = [berry, sky, gold, holly, pink][i % 5]; box(g, u, v, s, s, s * .8, c); wallQuad(g, 'A', v + s + .5, u + s * .42, u + s * .6, 0, s * .8, ivory, 1, false); wallQuad(g, 'B', u + s + .5, v + s * .42, v + s * .6, 0, s * .8, ivory, 1, false); const p = P(u + s / 2, v + s / 2, s * .8); for (const x of [-6, 6]) g.ellipse(p.x + x, p.y - 3, 6, 4).fill(ivory).stroke({ ...fine, width: 1 }); }); }
  for (const [i, [u, v]] of [[640, 1420], [640, 1640], [640, 1850]].entries()) { ctx.fixture({ u0: u, v0: v, u1: u + sofaSize.w, v1: v + sofaSize.d }, g => sofa(g, u, v, [berry, 0x5d79a8, gold][i])); for (const b of [v + 44, v + 104]) seatGuest(ctx, u + 38, b, 39, 'right', depth(u + 38, b) + 48); }
  object(ctx, 880, 1450, 110, 180, g => { box(g, 880, 1450, 110, 180, 34, oak); for (let i = 0; i < 3; i++) setting(g, 935, 1484 + i * 56, 34, i % 2 ? 'drinks' : 'cards', i); });
  // Joke: the present nobody should have opened downstairs
  object(ctx, 1100, 1540, 72, 66, g => { box(g, 1100, 1540, 72, 66, 38, gold); wallQuad(g, 'A', 1606.6, 1128, 1144, 0, 38, berry); const p = P(1136, 1573, 40); for (const x of [-15, 14]) g.ellipse(p.x + x, p.y - 7, 13, 11).stroke({ color: 0x26201e, width: 9 }).ellipse(p.x + x, p.y - 7, 13, 11).stroke({ color: 0xee7fb0, width: 6 }); line(g, { x: p.x - 3, y: p.y - 7 }, { x: p.x + 3, y: p.y - 7 }, steel, 4); });
  signBoard(ctx, 1190, 1520, 130, 'TO DAD, LOVE MUM', berry, ivory);
  player(ctx, 1050, 1600, { pose: 'gesture', expression: 'surprised', flip: false }); player(ctx, 1200, 1660, { pose: 'gesture', expression: 'surprised', flip: true, archetype: 'elderly' }); player(ctx, 1100, 1690, { pose: 'phone', expression: 'amused', flip: false });
  // Telly and the queue for the good chair
  object(ctx, 1190, 1180, 200, 48, g => { box(g, 1190, 1180, 200, 48, 34, walnut); box(g, 1200, 1194, 180, 10, 104, navy, 34); wallQuad(g, 'A', 1204.6, 1208, 1372, 44, 130, 0x9fd3e3); const p = P(1290, 1205, 62); g.circle(p.x, p.y - 26, 14).fill(0xf0c6a0).stroke(fine).ellipse(p.x, p.y - 38, 16, 9).fill(ivory).stroke(fine).roundRect(p.x - 19, p.y - 13, 38, 25, 8).fill(0x5d79a8).stroke(fine); });
  seatRow(ctx, 1010, 1900, 7, 'u', holly, { near: true, back: 22, fill: .95 }); seatRow(ctx, 960, 1300, 5, 'u', berry, { fill: .8 });
  for (const [u, v, c] of [[440, 1720, gold], [1500, 1100, berry], [600, 2100, sky]] as const) floorLamp(ctx, u, v, c);
  for (const [u, v] of [[1510, 2120], [450, 2120], [800, 1090]]) pottedPlant(ctx, u, v, 1, berry);
}

function games(ctx: PaintCtx) {
  // Joke: a twelve-hour board game
  for (const [i, [u, v]] of [[1760, 1590], [2060, 1640], [2300, 1560], [1830, 1890], [2130, 1920], [2380, 1860]].entries()) roundTable(ctx, u, v, { laid: i % 2 ? 'cards' : 'drinks', seat: [berry, holly, gold][i % 3], top: ivory, seed: i });
  signBoard(ctx, 1980, 1700, 140, 'MONOPOLY: DAY 3', berry, ivory);
  serviceCounter(ctx, 1640, 1130, 560, 'u', berry, ivory, (g, u, v, z, i) => i % 3 === 2 ? drum(g, u, v, 15, 14, 0x7a4c36, z) : cakeStand(g, u, v, z, i));
  plaque(ctx, 'BUFFET OF SHAME', 'A', 1199, 1760, 2060, 32, ivory, berry, 26);
  lineUp(ctx, [[1650, 1270], [2220, 1280], [2230, 1390], [1650, 1400]], 54);
  for (const u of [1690, 1830, 1970, 2110]) player(ctx, u, 1090, { pose: u % 4 ? 'carry' : 'phone', flip: u % 3 > 0 });
  // Mistletoe hanging over precisely the wrong pair
  ctx.prop(depth(2400, 1240) + 90, g => { const p = P(2390, 1230, 176), t = P(2390, 1230, 228); line(g, t, p, undefined, 1.6); for (const [x, y] of [[-15, 4], [0, 12], [15, 4], [-8, -4], [9, -5]]) g.ellipse(p.x + x, p.y + y, 10, 5.5).fill(leaf).stroke(fine); for (const x of [-6, 2, 9]) g.circle(p.x + x, p.y + 11, 4).fill(ivory).stroke(fine); });
  player(ctx, 2360, 1250, { pose: 'gesture', expression: 'surprised', flip: false }); player(ctx, 2430, 1210, { pose: 'gesture', expression: 'surprised', flip: true, archetype: 'elderly' });
  signBoard(ctx, 2310, 1300, 130, 'NOT YOU, UNCLE KEITH', holly, ivory);
  for (const [u, v] of [[1610, 2110], [2450, 2120], [2450, 1080]]) firTree(ctx, u, v, .62, { baubles: true });
  void stool;
}

function garden(ctx: PaintCtx) {
  for (const [i, [u0, v0, u1, v1, wall, roof]] of ([[-240, 420, 140, 880, 0xd99a86, 0xe9eff0], [-240, 1010, 140, 1460, 0xe5d1a1, 0xdfe8ea], [-240, 1590, 140, 2050, 0xa9c4c4, 0xe9eff0], [420, -260, 900, 120, 0xe5d1a1, 0xdfe8ea], [1040, -260, 1500, 120, 0xa9bccb, 0xe9eff0], [1640, -260, 2120, 120, 0xd99a86, 0xdfe8ea], [2260, -260, 2720, 120, 0xb7c4a2, 0xe9eff0]] as const).entries()) {
    house(ctx, { u0, v0, u1, v1 }, wall, roof, i);
    ctx.prop(depth(u1, v1) + 30, g => { for (let k = 0; k <= 9; k++) { const t = k / 9, a = P(u1 + 8, v0 + (v1 - v0) * t, 228 + Math.sin(t * Math.PI * 4) * 6), b = P(u0 + (u1 - u0) * t, v1 + 8, 228 + Math.sin(t * Math.PI * 4) * 6); for (const p of [a, b]) g.circle(p.x, p.y, 5.5).fill([tomato, gold, leaf, sky][k % 4]).stroke({ ...fine, width: 1 }); } });
  }
  // Joke: anatomically festive snow couple
  snowman(ctx, 780, 2430, 1.15, slate, berry); snowman(ctx, 880, 2400, 1, pink, holly); snowman(ctx, 2700, 1640, 1, holly, gold); snowman(ctx, 2860, 760, 1.05, slate, sky);
  ctx.prop(depth(800, 2460) + 30, g => { const p = P(780, 2430, 24); g.poly([p.x - 1, p.y - 7, p.x + 25, p.y + 2, p.x, p.y + 5]).fill(0xe8893d).stroke(ink); });
  signBoard(ctx, 930, 2420, 140, 'IT’S A LOW NOSE', tomato, ivory);
  for (const [u, v, f] of [[690, 2520, false], [830, 2540, false], [980, 2540, true]] as const) player(ctx, u, v, { pose: 'gesture', expression: f ? 'surprised' : 'amused', flip: f, archetype: f ? 'elderly' : undefined });
  // Carol singers with a rude hymn sheet
  for (let i = 0; i < 11; i++) { const u = 1620 + (i % 6) * 60, v = 2360 + Math.floor(i / 6) * 58; player(ctx, u, v, { pose: i % 2 ? 'carry' : 'gesture', flip: i % 3 === 0, expression: 'amused' }); ctx.prop(depth(u, v) + 5, g => { const p = P(u, v, 46); g.poly([p.x - 10, p.y - 7, p.x, p.y - 3, p.x + 11, p.y - 8, p.x + 11, p.y + 7, p.x, p.y + 12, p.x - 10, p.y + 8]).fill(ivory).stroke(fine); }); }
  signBoard(ctx, 1980, 2330, 150, 'JINGLE BALLS CHOIR', berry, ivory);
  ctx.prop(depth(1780, 2360) + 60, g => { for (let i = 0; i < 7; i++) { const p = P(1640 + i * 55, 2340, 138 + (i * 17) % 30); g.ellipse(p.x, p.y, 6, 4.5).fill(navy); line(g, { x: p.x + 5, y: p.y }, { x: p.x + 5, y: p.y - 21 }, undefined, 2.6); line(g, { x: p.x + 5, y: p.y - 21 }, { x: p.x + 14, y: p.y - 16 }, undefined, 2.6); } });
  // Pond skaters, one down
  for (const [u, v, f] of [[2660, 2190, false], [2800, 2150, true], [2720, 2320, true], [2880, 2270, false], [2770, 2230, false]] as const) player(ctx, u, v, { pose: 'gesture', expression: 'surprised', flip: f });
  signBoard(ctx, 2540, 2380, 130, 'ICE: PROBABLY FINE', sky, navy);
  for (const [u, v, s] of [[250, 700, .95], [250, 1220, 1.05], [250, 1760, .9], [230, 2260, 1.15], [430, 2660, 1.1], [1130, 2360, .9], [2230, 2600, 1.1], [2960, 2620, 1.15], [2960, 1080, 1], [2960, 1900, 1.05], [2640, 420, 1.1], [2920, 240, 1], [980, 250, .9], [1580, 260, 1], [2190, 250, .95], [520, 3390, 1.1], [1150, 3450, 1.2], [1800, 3380, 1.1], [2440, 3420, 1.2], [3520, 700, 1.1], [3560, 1250, 1.15], [3520, 1820, 1.1], [3480, 2300, 1.05]] as const) firTree(ctx, u, v, s, { snow: true });
  // Sledges and present delivery
  for (const [i, [u, v]] of [[500, 2360], [1080, 2660], [2720, 980], [1980, 2700]].entries()) object(ctx, u, v, 90, 40, g => { for (const e of [4, 34]) { line(g, P(u, v + e, 5), P(u + 84, v + e, 5), walnut, 5); line(g, P(u + 84, v + e, 5), P(u + 96, v + e, 19), walnut, 5); } box(g, u + 4, v, 78, 38, 6, [berry, sky, gold, holly][i], 14); box(g, u + 16, v + 6, 26, 24, 20, [gold, pink, tomato, sky][i], 20); box(g, u + 48, v + 8, 20, 20, 15, [holly, berry, sky, gold][i], 20); });
  parked(ctx, [[-150, 2940, 'hatch', berry], [330, 3080, 'van', holly], [800, 2940, 'estate', 0x6f8fc0], [1280, 3080, 'hatch', gold], [1900, 2940, 'bus', 0xcc4a42], [2420, 3080, 'camper', 0x8cc3ae], [3160, 420, 'hatch', 0x6f8fc0], [3160, 900, 'van', berry], [3160, 1720, 'estate', gold], [3160, 2220, 'hatch', holly]]);
  for (const [u, v] of [[560, 2850], [1560, 2850], [2560, 2850], [3040, 640], [3040, 1580], [3040, 2380]]) { ctx.fixture(ellipseFootprint(u, v, 14, 14), g => lamp(g, u, v, 158)); }
  for (const [u, v] of [[1200, 2560], [2580, 1220], [300, 2480]]) object(ctx, u, v, 36, 41, g => { refuseBin(g, u, v, slate); box(g, u - 2, v - 2, 42, 45, 9, 0xf8fbfa, 62); });
  for (const [u, v] of [[1380, 2560], [560, 2580], [2660, 1380], [2880, 1380]]) looseDog(ctx, u, v);
  bunting(ctx, P(1252, 2196, 178), P(400, 2190, 150), [berry, gold, holly, ivory]); bunting(ctx, P(1526, 2196, 178), P(2510, 2190, 150), [berry, gold, holly, ivory]); bunting(ctx, P(2508, 1470, 150), P(2510, 2190, 150), [berry, gold, holly, ivory]);
  // Snowballs in flight
  ctx.prop(depth(2800, 560) + 40, g => { for (const [u, v, z] of [[2680, 560, 80], [2740, 600, 112], [2830, 560, 90], [2790, 640, 70], [340, 2560, 92], [400, 2520, 118]] as const) { const p = P(u, v, z); g.circle(p.x, p.y, 8).fill(0xffffff).stroke(fine); line(g, { x: p.x - 13, y: p.y - 4 }, { x: p.x - 25, y: p.y - 7 }, 0x9db7c3, 2); } });
}

function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[1450, 1230, 3], [1470, 1720, 2], [780, 1190, 3], [1000, 1120, 2], [900, 1760, 3], [860, 2080, 2], [1230, 1480, 2], [1650, 1500, 2], [1960, 2110, 3], [2420, 1480, 2], [2280, 1740, 2], [1010, 930, 2], [1290, 470, 2], [1750, 450, 2], [2100, 480, 2], [1390, 2360, 3], [1380, 2720, 3], [420, 2480, 4], [640, 2700, 3], [1700, 2620, 4], [2300, 2360, 3], [2680, 580, 4], [2780, 1240, 3], [2820, 1500, 3], [2900, 1760, 3], [2640, 1960, 3], [2700, 2640, 3], [260, 940, 2], [260, 1480, 3]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [
    [430, 520, 1180, 990, 7, 4, 0, ['carry', 'walk', 'gesture']], [1240, 500, 2480, 990, 11, 3, 0, ['carry', 'walk', 'phone']], [430, 1050, 1540, 2160, 9, 8, 0, ['carry', 'walk', 'phone', 'gesture']], [1600, 1060, 2480, 2160, 8, 8, 0, ['carry', 'walk', 'phone', 'gesture']],
    [180, 2230, 2980, 2850, 20, 6, 0, ['walk', 'carry', 'gesture']], [2540, 200, 3050, 2200, 4, 16, 0, ['walk', 'carry', 'gesture']], [180, 420, 370, 2200, 2, 13, 0, ['walk', 'carry']], [400, 180, 2560, 360, 15, 2, 0, ['walk', 'carry', 'walkAway']],
    [200, 3240, 2600, 3480, 17, 3, 0, ['walk', 'walkAway', 'carry']], [3420, 480, 3640, 2100, 3, 11, 0, ['walk', 'walkAway']],
  ]);
}

export const christmasBlueprint = (): SceneBlueprint => ({
  id: 'christmas', biome: 'christmas', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
  style: {}, floorZones: [], decor: ground, landmarks: [], props: [shell, kitchen, dining, living, games, garden, crowd],
  shadowTint: (x, y) => { const { u, v } = unproject(x, y); return u > 400 && u < 2500 && v > 400 && v < 2180 ? 0xcfa47a : 0xdde8ec; },
  targetTint: 0xfff4ea, camouflageCount: 38, crowdIntensity: 0,
  crowdConfig: { minPerSector: 0, maxCharacters: 660, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 2 }, heldProps: ['coffee', 'phone', 'carry'] },
  queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
  ...namedHunt(['bird-jackdaw', 'bird-woodpigeon', 'bird-starling'], { u: 1420, v: 1820, z: 31 }, [{ u: 700, v: 700, z: 74 }, { u: 2100, v: 1160, z: 94 }, { u: 2766, v: 1000, z: 56 }], [{ u: 456, v: 740, z: 92 }, { u: 1840, v: 738, z: 78 }, { u: 1124, v: 2680, z: 56 }], berry),
});
void plane; void mint;
