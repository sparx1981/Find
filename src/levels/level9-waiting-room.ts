import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, shade, unproject, wallQuad } from '../engine/iso';
import { ellipseFootprint, floorBoundary } from '../engine/spatial';
import { spill } from './conference-exhibits';
import { queueRails } from './black-friday-props';
import { box, drum, fine, glass, gold, ink, ivory, lamp, line, navy, plane } from './iso-fittings';
import { object, refuseBin, signBoard } from './moving-props';
import { tree } from './outdoor-details';
import { distributeCast, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import type { PaintCtx, SceneBlueprint } from './schema';
import { bicycle, butter, chat, floorLitter, hang, leaf, lineUp, lowWall, mint, oak, pink, plaque, player, pottedPlant, roundTable, serviceCounter, sky, slate, steel, stool, tillPoint, tomato, venueWall, walnut } from './venue-kit';
import { ambulance, carpet, checker, crossing, curtain, dripStand, hospitalBed, meadow, parked, roadway, seatRow } from './venue-props';

const world = { width: 4096, height: 2732 };
const mintWall = 0xcfe4d6, teal = 0x3f8f97, lilac = 0xc9bfe0, paving = 0xd3d6d0, road = 0x8b969b;

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  tiledDeck(g, { u0: -1300, v0: -1300, u1: 4600, v1: 4600 }, -4, paving, 90);
  // Lawns behind, ambulance apron in front, car park down the right side
  meadow(g, { u0: -900, v0: -1100, u1: 2900, v1: 250 }, 0xb7d19b); meadow(g, { u0: -1100, v0: 250, u1: 180, v1: 2500 }, 0xb7d19b);
  roadway(g, { u0: -1300, v0: 2640, u1: 4600, v1: 2990 }, road);
  crossing(g, 700, 2650, 260, 330, 'u'); crossing(g, 2020, 2650, 260, 330, 'u');
  isoFloor(g, 2960, -900, 1500, 3500, 0x9ba4a6);
  for (let v = 120; v < 2500; v += 150) for (const u of [3010, 3420]) isoFloor(g, u, v, 260, 6, ivory, 1, false);
  meadow(g, { u0: -1300, v0: 3010, u1: 4600, v1: 4300 }, 0xb7d19b);
  tiledDeck(g, { u0: 320, v0: 320, u1: 2840, v1: 2260 }, .4, 0xe8ece6, 70);
  for (const [r, a, b] of [
    [{ u0: 320, v0: 320, u1: 900, v1: 850 }, 0xd8e5e8, 0xbcd6dd], [{ u0: 920, v0: 320, u1: 1500, v1: 850 }, 0xd6eadb, 0xb7dac4],
    [{ u0: 320, v0: 1120, u1: 760, v1: 2260 }, 0xf2e3c7, 0xe6cda2], [{ u0: 2160, v0: 1120, u1: 2840, v1: 2260 }, 0xe8def0, 0xcfc0e2]] as const) checker(g, r, a, b, 62);
  tiledDeck(g, { u0: 1520, v0: 320, u1: 2840, v1: 850 }, .8, 0xf0dfe0, 62);
  carpet(g, { u0: 800, v0: 1460, u1: 2120, v1: 2150 }, 0x7fb9bd, 60);
  // Coloured wayfinding lines that all lead to the same queue
  for (const [i, c] of [tomato, gold, 0x4c9b6a, 0x6d6fb5].entries()) { isoFloor(g, 330, 930 + i * 22, 2500, 12, c, 1, false); isoFloor(g, 1040 + i * 22, 940 + i * 22, 12, 420 - i * 22, c, 1, false); }
  for (const [u, v, w, h, c] of [[1720, 1080, 120, 50, 0], [560, 780, 80, 36, 0], [2380, 1500, 90, 40, 1], [1320, 2200, 90, 38, 1]] as const) spill(g, u, v, 1, w, h, !!c);
  floorLitter(g, { u0: 340, v0: 900, u1: 2820, v1: 2240 }, 120, [ivory, sky, pink, mint, butter], 3);
  floorLitter(g, { u0: -100, v0: 2290, u1: 2920, v1: 2620 }, 90, [ivory, walnut, gold, 0xd9d9cc], 17);
  floorLitter(g, { u0: 2980, v0: 100, u1: 3700, v1: 2600 }, 60, [ivory, walnut, gold], 23);
}

function shell(ctx: PaintCtx) {
  for (const [a, b, c, t] of [[320, 910, 0xc3dbe2, 0x5a8ea0], [910, 1510, mintWall, 0x5b9c7c], [1510, 2840, 0xf2d8da, 0xc27f8c]] as const) venueWall(ctx, 'A', 320, a, b, 214, c, t, 'tile');
  venueWall(ctx, 'B', 320, 320, 870, 214, 0xc3dbe2, 0x5a8ea0, 'tile');
  venueWall(ctx, 'B', 320, 870, 2260, 214, mintWall, teal, 'panel');
  for (const u of [904, 1504]) lowWall(ctx, 'v', u, 320, 760, 66, teal);
  for (const [a, b] of [[320, 560], [720, 1140], [1310, 1560], [1740, 2120], [2280, 2840]] as const) lowWall(ctx, 'u', 860, a, b, 58, teal);
  for (const [a, b] of [[1120, 1400], [1560, 1800], [1960, 2260]] as const) lowWall(ctx, 'v', 764, a, b, 58, teal);
  for (const [a, b] of [[1120, 1420], [1580, 1860], [2030, 2260]] as const) lowWall(ctx, 'v', 2140, a, b, 58, teal);
  for (const v of [1500, 1880]) { lowWall(ctx, 'u', v, 320, 620, 58, 0xd3a860); lowWall(ctx, 'u', v, 2290, 2840, 58, 0x9a86bf); }
  for (const [a, b] of [[320, 1240], [1660, 2856]] as const) lowWall(ctx, 'u', 2260, a, b, 40, teal, true);
  for (const [a, b] of [[320, 900], [1130, 2260]] as const) lowWall(ctx, 'v', 2840, a, b, 40, teal, true);
  for (const u of [1226, 1660]) ctx.fixture({ u0: u, v0: 2258, u1: u + 18, v1: 2276 }, g => box(g, u, 2258, 18, 18, 146, ivory));
  ctx.prop(depth(1680, 2290), g => { box(g, 1206, 2246, 492, 50, 44, 0xc93f45, 146); });
  plaque(ctx, 'ACCIDENT & EMBARRASSMENT', 'A', 2296, 1222, 1682, 168, 0xc93f45, ivory, 34);
}

function departments(ctx: PaintCtx) {
  // X-ray: things people "fell on"
  plaque(ctx, 'X-RAY', 'B', 320, 420, 640, 190, 0x5a8ea0, ivory, 30);
  const film = (a: number, kind: number) => ctx.prop(depth(a + 50, 320) + 55, g => {
    wallQuad(g, 'A', 321, a, a + 108, 70, 176, ivory); wallQuad(g, 'A', 321.4, a + 6, a + 102, 76, 170, 0x23414f);
    const p = P(a + 54, 322, 122), bone = 0xd9edf0;
    g.moveTo(p.x - 34, p.y - 30).bezierCurveTo(p.x - 40, p.y + 6, p.x - 20, p.y + 22, p.x - 6, p.y + 18).lineTo(p.x + 6, p.y + 24).bezierCurveTo(p.x + 22, p.y + 34, p.x + 38, p.y + 22, p.x + 34, p.y + 4).stroke({ color: bone, width: 7, cap: 'round' });
    for (let i = 0; i < 4; i++) g.roundRect(p.x - 5, p.y - 42 + i * 10, 11, 7, 2).fill(bone);
    if (kind === 0) g.roundRect(p.x - 7, p.y - 8, 14, 34, 5).fill(gold).rect(p.x - 3, p.y - 19, 6, 12).fill(gold); // bottle
    else if (kind === 1) { g.circle(p.x, p.y + 8, 11).fill(tomato); for (let i = 0; i < 4; i++) line(g, { x: p.x, y: p.y - 3 }, { x: p.x - 10 + i * 7, y: p.y - 15 }, leaf, 3); } // tomato
    else { g.ellipse(p.x + 1, p.y + 7, 14, 9).fill(pink); g.poly([p.x + 13, p.y + 7, p.x + 24, p.y, p.x + 24, p.y + 15]).fill(pink); g.circle(p.x - 6, p.y + 5, 1.8).fill(navy); } // fish
  });
  film(360, 0); film(490, 1); film(620, 2);
  plaque(ctx, '“I FELL ON IT”', 'A', 320, 370, 720, 194, tomato, ivory, 24);
  hang(ctx, 'A', 320, 770, 92, 70, 108, 'menu', slate); hang(ctx, 'B', 320, 350, 60, 80, 80, 'poster', sky); hang(ctx, 'B', 320, 690, 120, 76, 96, 'shelf', sky);
  hospitalBed(ctx, 420, 560, sky); object(ctx, 560, 470, 80, 60, g => { box(g, 560, 470, 80, 60, 20, steel); box(g, 590, 490, 16, 16, 128, steel, 20); box(g, 520, 486, 90, 26, 24, ivory, 118); drum(g, 536, 500, 16, 26, slate, 92); });
  serviceCounter(ctx, 700, 600, 170, 'u', teal, ivory, (g, u, v, z, i) => i ? tillPoint(g, u, v, z) : drum(g, u, v, 7, 24, gold, z), 56, 50);
  player(ctx, 380, 520, { pose: 'gesture', expression: 'surprised', flip: false }); player(ctx, 700, 460, { pose: 'phone', expression: 'amused', flip: true }); player(ctx, 780, 480, { pose: 'gesture', expression: 'amused', flip: true }); player(ctx, 560, 740, { pose: 'lean', expression: 'annoyed', flip: true }); player(ctx, 680, 760, { pose: 'stand', expression: 'detached', flip: false });
  // Plaster room
  plaque(ctx, 'PLASTER & REGRET', 'A', 320, 1010, 1380, 194, 0x5b9c7c, ivory, 28);
  for (const [a, w, k, c] of [[940, 104, 'shelf', mint], [1060, 90, 'poster', tomato], [1170, 116, 'window', sky], [1306, 76, 'board', steel], [1396, 100, 'shelf', sky]] as const) hang(ctx, 'A', 320, a, w, 74, 98, k, c);
  hospitalBed(ctx, 960, 470, mint); hospitalBed(ctx, 1130, 470, butter);
  for (const u of [960, 1130]) ctx.prop(depth(u + 70, 610) + 12, g => { const p = P(u + 36, 590, 58), top = P(u + 36, 610, 176); line(g, P(u + 4, 610, 0), P(u + 4, 610, 178), steel, 4); line(g, P(u + 70, 610, 0), P(u + 70, 610, 178), steel, 4); line(g, P(u + 4, 610, 178), P(u + 70, 610, 178), steel, 4); line(g, top, p, slate, 1.6); g.poly([p.x - 13, p.y + 6, p.x - 6, p.y - 44, p.x + 9, p.y - 42, p.x + 11, p.y + 10]).fill(ivory).stroke(ink).ellipse(p.x + 7, p.y - 46, 15, 9).fill(ivory).stroke(ink); for (const y of [-30, -14]) line(g, { x: p.x - 8, y: p.y + y }, { x: p.x + 5, y: p.y + y + 4 }, tomato, 2); });
  for (const [u, v, p, f] of [[1080, 640, 'carry', true], [1260, 560, 'gesture', true], [1330, 700, 'phone', true], [1430, 560, 'stand', true], [1240, 760, 'carry', false], [980, 720, 'gesture', false]] as const) player(ctx, u, v, { pose: p, flip: f });
  object(ctx, 1380, 610, 90, 54, g => { box(g, 1380, 610, 90, 54, 44, steel); for (let i = 0; i < 4; i++) drum(g, 1394 + i * 20, 636, 8, 9 + i * 3, ivory, 44); });
  // Ward
  plaque(ctx, 'STAG NIGHT WARD', 'A', 320, 1960, 2320, 194, 0xc27f8c, ivory, 30);
  for (let i = 0; i < 6; i++) {
    const u = 1560 + i * 214;
    hang(ctx, 'A', 320, u + 4, 84, 84, 84, i % 2 ? 'window' : 'board', [sky, pink][i % 2]);
    hospitalBed(ctx, u, 380, [sky, pink, butter, mint, lilac, tomato][i]); dripStand(ctx, u + 96, 410);
    if (i < 5) curtain(ctx, 'v', u + 140, 350, 590, [0x8dc4b7, 0xe0a3ad][i % 2]);
    object(ctx, u + 88, 520, 38, 34, g => { box(g, u + 88, 520, 38, 34, 38, ivory); drum(g, u + 100, 536, 5, 12, [tomato, gold, leaf][i % 3], 38); drum(g, u + 115, 536, 6, 7, sky, 38); });
    player(ctx, u + 60, 610, { pose: (['gesture', 'phone', 'carry'] as const)[i % 3], flip: i % 2 > 0, expression: i % 2 ? 'amused' : 'annoyed' });
  }
  serviceCounter(ctx, 1900, 700, 390, 'u', 0xc27f8c, ivory, (g, u, v, z, i) => i % 3 === 1 ? tillPoint(g, u, v, z) : box(g, u - 14, v - 12, 28, 22, 7 + i * 3, i % 2 ? sky : butter, z), 58, 56);
  for (const u of [1950, 2080, 2220]) player(ctx, u, 670, { pose: 'phone', flip: u % 4 > 1, expression: 'detached' });
}

function pharmacy(ctx: PaintCtx) {
  for (const [i, v] of [1150, 1290].entries()) hang(ctx, 'B', 320, v, 128, 72, 108, 'shelf', [sky, tomato][i], ivory);
  plaque(ctx, 'PHARMACY: PLEASE DON’T SHOUT IT', 'B', 320, 1130, 1470, 198, 0x3f9465, ivory, 24);
  serviceCounter(ctx, 430, 1150, 310, 'v', 0x3f9465, ivory, (g, u, v, z, i) => i === 1 ? tillPoint(g, u, v, z) : [-10, 6].forEach((a, k) => drum(g, u + a, v + a, 6, 13 + k * 5, [tomato, sky, gold][(i + k) % 3], z)));
  for (const v of [1200, 1380]) player(ctx, 390, v, { pose: v > 1300 ? 'gesture' : 'carry', flip: false, expression: 'surprised' });
  lineUp(ctx, [[560, 1200], [560, 1440], [690, 1440], [690, 1180]], 56);
  signBoard(ctx, 620, 1140, 120, 'CREAM? SAY IT LOUDER', tomato, ivory);
  // Loos
  for (const [i, v] of [1540, 1640, 1740].entries()) hang(ctx, 'B', 320, v, 80, 0, 154, 'door', [0x5a8ea0, 0xc27f8c, 0xd3a860][i]);
  plaque(ctx, 'SAMPLES THIS WAY', 'B', 320, 1560, 1820, 186, gold, navy, 26);
  for (let i = 0; i < 3; i++) object(ctx, 560, 1550 + i * 100, 60, 64, g => { box(g, 560, 1550 + i * 100, 60, 64, 46, ivory); for (let k = 0; k < 4; k++) drum(g, 576 + (k % 2) * 26, 1568 + i * 100 + Math.floor(k / 2) * 24, 7, 12, [0xf2d65b, 0xe9b83b, 0xf6e48b][(i + k) % 3], 46); });
  player(ctx, 480, 1620, { pose: 'carry', expression: 'stressed', flip: false }); player(ctx, 690, 1660, { pose: 'gesture', expression: 'annoyed', flip: true }); player(ctx, 460, 1780, { pose: 'phone', flip: true });
  // Vending corner
  for (const [i, v] of [1920, 2010, 2100].entries()) object(ctx, 340, v, 66, 74, g => { box(g, 340, v, 66, 74, 150, [tomato, teal, 0x6d6fb5][i]); wallQuad(g, 'B', 406.6, v + 8, v + 52, 46, 138, 0xd8eef0); for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) wallQuad(g, 'B', 407, v + 12 + k * 13, v + 20 + k * 13, 52 + r * 21, 65 + r * 21, [gold, pink, leaf, sky][(r + k + i) % 4]); wallQuad(g, 'B', 406.8, v + 10, v + 62, 16, 34, navy); });
  signBoard(ctx, 480, 1930, 120, 'CRISPS £8.50', gold, navy);
  player(ctx, 470, 2060, { pose: 'gesture', expression: 'annoyed', flip: true }); player(ctx, 460, 2150, { pose: 'phone', flip: true });
  roundTable(ctx, 620, 2030, { seat: mint, laid: 'cards' }); roundTable(ctx, 640, 2170, { seat: tomato, laid: 'paper' });
}

function waiting(ctx: PaintCtx) {
  serviceCounter(ctx, 1080, 1130, 740, 'u', teal, ivory, (g, u, v, z, i) => i % 3 === 0 ? tillPoint(g, u, v, z) : i % 3 === 1 ? box(g, u - 15, v - 14, 30, 24, 14 + i * 2, [butter, sky, pink][i % 3], z) : drum(g, u, v, 7, 13, ivory, z));
  for (const [i, u] of [1140, 1300, 1460, 1620, 1760].entries()) player(ctx, u, 1090, { pose: (['phone', 'gesture', 'stand'] as const)[i % 3], flip: i % 2 > 0, expression: 'detached' });
  plaque(ctx, 'RECEPTION. YES, WE CAN ALL HEAR YOU.', 'A', 1199, 1120, 1780, 32, ivory, teal, 26);
  // Hanging queue screen
  ctx.fixture({ u0: 1900, v0: 1180, u1: 2080, v1: 1200 }, g => { for (const u of [1904, 2066]) box(g, u, 1184, 10, 10, 190, slate); box(g, 1896, 1182, 188, 14, 84, navy, 112); });
  plaque(ctx, 'NOW SEEING: 004', 'A', 1197, 1906, 2074, 176, tomato, ivory, 28); plaque(ctx, 'YOU ARE: 9,847', 'A', 1197, 1906, 2074, 138, navy, gold, 28);
  queueRails(ctx, [[1090, 1260], [1720, 1260], [1720, 1370], [1090, 1370]]);
  lineUp(ctx, [[1100, 1310], [1690, 1310]], 54); lineUp(ctx, [[1780, 1250], [1790, 1410], [840, 1415]], 54);
  for (let r = 0; r < 4; r++) for (const u of [840, 1500]) seatRow(ctx, u, 1510 + r * 168, 9, 'u', [0xef9b4a, 0x4aa3a8, 0xe07184, 0x7d86c9][(r + (u > 1000 ? 2 : 0)) % 4], { near: r % 2 > 0, fill: .82, back: r % 2 ? 24 : 34 });
  // Joke: cone, saucepan and a couple who are stuck
  const heads = [[930, 1465, 0], [1460, 1650, 1], [1470, 1980, 0]] as const;
  for (const [u, v, kind] of heads) {
    player(ctx, u, v, { pose: 'gesture', expression: 'stressed', flip: false });
    ctx.prop(depth(u, v) + 8, g => { const p = P(u, v, 82); if (kind) { g.ellipse(p.x, p.y - 1, 17, 7).fill(steel).stroke(ink).roundRect(p.x - 16, p.y - 25, 32, 24, 5).fill(steel).stroke(ink); line(g, { x: p.x + 16, y: p.y - 14 }, { x: p.x + 42, y: p.y - 19 }, undefined, 7); line(g, { x: p.x + 16, y: p.y - 14 }, { x: p.x + 41, y: p.y - 19 }, slate, 4); } else { g.ellipse(p.x, p.y + 2, 24, 9).fill(0xe9792f).stroke(ink).poly([p.x - 16, p.y, p.x - 4, p.y - 50, p.x + 5, p.y - 50, p.x + 17, p.y]).fill(0xf08a3a).stroke(ink).poly([p.x - 11, p.y - 17, p.x - 7, p.y - 31, p.x + 8, p.y - 31, p.x + 12, p.y - 17]).fill(ivory).stroke(fine); } });
  }
  signBoard(ctx, 800, 1460, 110, 'CONE QUEUE', tomato, ivory);
  object(ctx, 1160, 2170, 110, 60, g => { box(g, 1160, 2170, 110, 60, 34, oak); for (let i = 0; i < 4; i++) box(g, 1168 + i * 24, 2180 + (i % 2) * 16, 26, 20, 4 + i * 2, [pink, sky, butter, mint][i], 34); });
  signBoard(ctx, 1290, 2160, 110, 'MAGAZINES: 1994', walnut, ivory);
  for (const [u, v] of [[800, 1400], [2090, 1460], [2100, 2200], [810, 2200], [1420, 1460]]) pottedPlant(ctx, u, v, 1.05, teal);
  // Trolleys abandoned down the corridor
  for (const [i, u] of [430, 1220, 1960, 2460].entries()) hospitalBed(ctx, u, 890 + (i % 2) * 20, [pink, sky, butter, mint][i]);
  for (const [u, v] of [[540, 1000], [1330, 960], [2070, 980], [2570, 1000]]) dripStand(ctx, u, v);
}

function triage(ctx: PaintCtx) {
  const boards = ['BUM NOTES', 'SUPERGLUE UNIT', 'IT WAS LIKE THAT'];
  for (const [i, v] of [1130, 1530, 1910].entries()) {
    hospitalBed(ctx, 2590, v + 30, [butter, sky, pink][i]); hospitalBed(ctx, 2360, v + 40, [mint, tomato, lilac][i]);
    curtain(ctx, 'v', 2520, v + 10, v + 250, [0xa58cc9, 0x7dbcae, 0xe2a0ad][i]);
    dripStand(ctx, 2700, v + 60); dripStand(ctx, 2470, v + 80);
    signBoard(ctx, 2230, v + 40, 130, boards[i], [tomato, 0x6d6fb5, teal][i], ivory);
    object(ctx, 2740, v + 160, 60, 80, g => { box(g, 2740, v + 160, 60, 80, 46, steel); for (let k = 0; k < 3; k++) drum(g, 2760 + (k % 2) * 18, v + 178 + k * 20, 6, 12 + k * 4, [tomato, sky, gold][k], 46); });
    for (const [u, dv, p, f] of [[2470, 210, 'gesture', false], [2700, 270, 'phone', true], [2300, 260, 'carry', false]] as const) player(ctx, u, v + dv, { pose: p, flip: f, expression: i === 1 ? 'surprised' : 'annoyed' });
  }
  // One patient still attached to a cistern lid
  ctx.fixture(ellipseFootprint(2250, 1700, 26, 26), g => { const p = P(2250, 1700); g.ellipse(p.x, p.y - 34, 30, 17).fill(ivory).stroke(ink).ellipse(p.x, p.y - 36, 18, 9).fill(glass).stroke(fine).poly([p.x - 20, p.y - 24, p.x + 20, p.y - 24, p.x + 12, p.y, p.x - 12, p.y]).fill(ivory).stroke(ink); });
  seatGuest(ctx, 2250, 1700, 42, 'left', depth(2250, 1700) + 20);
}

function outside(ctx: PaintCtx) {
  ambulance(ctx, 180, 2690); ambulance(ctx, 1080, 2700); ambulance(ctx, 1660, 2830); ambulance(ctx, 2480, 2700);
  parked(ctx, [[-200, 2830, 'hatch', 0xd9654f], [560, 2840, 'hatch', 0x6f8fc0], [3120, 2840, 'bus', 0xcc4a42], [2160, 2850, 'hatch', 0xe7b04a]]);
  const paint = [0xd9654f, 0x5aa09c, 0xe7b04a, 0x6f8fc0, 0xf0dfc0, 0x9b7fb8, 0x8cc3ae];
  parked(ctx, Array.from({ length: 16 }, (_, i) => [3040, 142 + i * 150, i % 5 === 3 ? 'estate' : 'hatch', paint[(i * 3) % 7]] as const));
  parked(ctx, Array.from({ length: 13 }, (_, i) => [3460, 442 + i * 150, i % 4 === 2 ? 'estate' : 'hatch', paint[(i * 5 + 2) % 7]] as const));
  object(ctx, 2900, 1260, 44, 40, g => { box(g, 2900, 1260, 44, 40, 116, 0xf0c33c); wallQuad(g, 'B', 2944.6, 1266, 1294, 60, 104, navy); wallQuad(g, 'B', 2945, 1270, 1290, 70, 98, sky); });
  signBoard(ctx, 2900, 1330, 150, 'PARKING: 1 KIDNEY/HR', gold, navy); lineUp(ctx, [[2990, 1270], [2990, 1700]], 54);
  // Smokers gathered beneath the sign
  ctx.fixture({ u0: 1880, v0: 2350, u1: 2180, v1: 2450 }, g => { for (const [u, v] of [[1884, 2354], [2168, 2354], [1884, 2440], [2168, 2440]]) box(g, u, v, 8, 8, 128, steel); box(g, 1890, 2356, 280, 24, 30, oak); box(g, 1874, 2344, 312, 112, 8, 0x9ed0d3, 128); });
  plaque(ctx, 'STRICTLY NO SMOKING', 'A', 2457, 1900, 2160, 112, tomato, ivory, 28);
  for (const [i, [u, v]] of [[1920, 2500], [1990, 2520], [2060, 2490], [2130, 2520], [2210, 2480], [2230, 2400], [1840, 2440]].entries()) { player(ctx, u, v, { pose: i % 2 ? 'lean' : 'phone', flip: i % 2 > 0, expression: 'detached' }); if (i % 2 === 0) dripStand(ctx, u + 34, v - 20); ctx.prop(depth(u, v) + 70, g => { const p = P(u, v, 104); for (let k = 0; k < 3; k++) g.circle(p.x + 14 + k * 9, p.y - k * 13, 6 + k * 3).fill({ color: 0xf2f3ee, alpha: .85 }).stroke({ ...fine, color: 0x9aa6a6, width: 1 }); }); }
  signBoard(ctx, 1090, 2350, 150, 'WAIT TIME: YES', 0xc93f45, ivory);
  queueRails(ctx, [[1700, 2330], [1700, 2560]]); lineUp(ctx, [[1420, 2300], [1420, 2600]], 54); lineUp(ctx, [[1540, 2600], [1540, 2300]], 54);
  for (const [u, v] of [[360, 2330], [620, 2350], [880, 2340], [2440, 2350], [2680, 2340]]) roundTable(ctx, u, v, { seat: [tomato, mint, butter][u % 3], laid: 'paper', top: 0xd6dedb });
  for (const [i, u] of [470, 540, 610].entries()) bicycle(ctx, u, 2480 + i * 34, [tomato, sky, gold][i]);
  for (const [i, u] of [2350, 2500, 2650, 2800].entries()) object(ctx, u, 2480, 66, 58, g => { const w1 = P(u + 12, 2538, 22), w2 = P(u + 58, 2530, 22); for (const w of [w1, w2]) g.ellipse(w.x, w.y, 14, 17).fill(slate).stroke(fine).ellipse(w.x, w.y, 9, 12).fill(steel).stroke(fine); box(g, u + 6, 2488, 48, 44, 8, [teal, tomato, 0x6d6fb5, gold][i], 27); box(g, u + 6, 2486, 48, 7, 36, [teal, tomato, 0x6d6fb5, gold][i], 30); });
  for (const [u, v, s] of [[40, 380, 88], [80, 800, 94], [60, 1240, 86], [90, 1700, 92], [50, 2150, 88], [420, 90, 90], [880, 60, 96], [1340, 100, 88], [1800, 60, 94], [2280, 90, 90], [2700, 60, 92], [330, 3160, 98], [860, 3240, 92], [1480, 3200, 98], [2060, 3240, 94], [2620, 3140, 96], [2890, 470, 76], [2890, 1800, 80], [2900, 2210, 78]]) tree(ctx, u, v, s, [0x7fae6b, 0x92b56a, 0x6d9f72][Math.round(u / 10) % 3], v % 2);
  for (const [u, v] of [[1190, 2540], [2300, 2570], [300, 2560], [2920, 900], [3370, 1000], [3370, 1900]]) ctx.fixture(ellipseFootprint(u, v, 14, 14), g => lamp(g, u, v, 158));
  for (const [u, v] of [[1760, 2560], [980, 2480], [2900, 1020], [250, 2360]]) object(ctx, u, v, 36, 41, g => refuseBin(g, u, v, slate));
  for (const [u, v] of [[700, 3130], [1220, 3150], [1780, 3130], [2360, 3130]]) { ctx.fixture({ u0: u, v0: v, u1: u + 120, v1: v + 34 }, g => { box(g, u, v, 120, 34, 7, oak, 26); box(g, u, v - 2, 120, 7, 28, oak, 32); for (const a of [8, 104]) box(g, u + a, v + 6, 8, 22, 26, slate); }); for (const a of [34, 88]) seatGuest(ctx, u + a, v + 18, 36, 'left', depth(u + a, v + 18) + 13); }
  void plane; void stool;
}

function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[1960, 1330, 3], [1960, 1060, 2], [680, 960, 2], [900, 1040, 3], [2260, 1000, 3], [2700, 940, 2], [2010, 1440, 2], [1400, 1800, 2], [2200, 1440, 2], [780, 2440, 3], [1240, 2480, 3], [1100, 2590, 2], [2560, 2560, 3], [2890, 700, 3], [2900, 2050, 3], [160, 2420, 4], [2680, 780, 3], [1640, 770, 3], [1000, 3100, 3], [2200, 3120, 3], [240, 1400, 3], [230, 640, 2]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [
    [340, 890, 2820, 1100, 20, 3, 0, ['walk', 'carry', 'walkAway']], [800, 1480, 2130, 2240, 11, 6, 0, ['walk', 'phone', 'lean']], [2160, 1140, 2340, 2240, 2, 9, 0, ['stand', 'phone']],
    [1540, 620, 2820, 850, 10, 2, 0, ['walk', 'carry']], [340, 1520, 740, 2240, 4, 6, 0, ['stand', 'phone', 'lean']],
    [80, 2290, 2900, 2610, 18, 4, 0, ['walk', 'carry', 'phone', 'gesture']], [2870, 330, 3000, 2500, 2, 16, 0, ['walk', 'phone', 'carry']], [3310, 200, 3420, 2100, 1, 15, 0, ['walk', 'carry']],
    [180, 3020, 2700, 3280, 19, 3, 0, ['walk', 'walkAway', 'phone']], [120, 420, 300, 2200, 2, 14, 0, ['walk', 'phone']], [380, 140, 2820, 300, 18, 2, 0, ['walk', 'phone', 'walkAway']], [720, 2670, 940, 2970, 3, 4, 0, ['walk']], [2040, 2670, 2260, 2820, 3, 2, 0, ['walkAway']],
  ]);
}

export function waitingRoomBlueprint(): SceneBlueprint {
  return {
    id: 'waiting-room', biome: 'waiting-room', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [shell, departments, pharmacy, waiting, triage, outside, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return u > 800 && u < 2120 && v > 1460 && v < 2150 ? 0x7fb9bd : v > 3010 || v < 250 || u < 180 ? 0xb7d19b : u > 2960 || v > 2640 ? road : shade(0xe8ece6, .95); },
    targetTint: 0xf4fbf6, camouflageCount: 38, crowdIntensity: 0,
    crowdConfig: { minPerSector: 0, maxCharacters: 640, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 2 }, heldProps: ['phone', 'coffee'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('waiting-room', { u: 1470, v: 1800, z: 31 }, [{ u: 1590, v: 1160, z: 92 }, { u: 2780, v: 1360, z: 76 }, { u: 2030, v: 2410, z: 154 }], [{ u: 460, v: 1300, z: 88 }, { u: 2100, v: 728, z: 88 }, { u: 590, v: 1582, z: 74 }], 0xc9a26a),
  };
}
