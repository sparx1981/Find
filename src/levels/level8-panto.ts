import { Graphics } from 'pixi.js';
import { P, depth, shade, unproject, wallQuad } from '../engine/iso';
import { ellipseFootprint, floorBoundary } from '../engine/spatial';
import { queueRails } from './black-friday-props';
import { box, drum, fine, gold, ink, ivory, lamp, line, navy, plane } from './iso-fittings';
import { carton, lampStand, object, signBoard, sofa, sofaSize } from './moving-props';
import { house } from './moving-street';
import { tree } from './outdoor-details';
import { raisedDeck } from './public-interiors';
import { distributeCast, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import type { PaintCtx, SceneBlueprint } from './schema';
import { bunting, butter, cakeStand, chat, floorLitter, hang, leaf, lineUp, lowWall, mint, oak, pink, plaque, player, pottedPlant, roundTable, serviceCounter, sky, slate, stall, steel, stool, tillPoint, tomato, venueWall, walnut } from './venue-kit';
import { backcloth, carpet, checker, crossing, curtain, garmentRail, parked, roadway, seatRow } from './venue-props';

const world = { width: 4096, height: 2732 };
const velvet = 0xa63d4c, plum = 0x6d4a7c, cream = 0xf0dcb8, stageWood = 0xc98f5c, paving = 0xcfc3cf, road = 0x858a99;
const stage = { u0: 800, v0: 330, u1: 2060, v1: 900 };

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  tiledDeck(g, { u0: -1300, v0: -1300, u1: 4600, v1: 4600 }, -4, paving, 88);
  roadway(g, { u0: -1300, v0: 2980, u1: 4600, v1: 3300 }, road);
  roadway(g, { u0: 3130, v0: -1300, u1: 3450, v1: 2966 }, road);
  crossing(g, 1240, 2990, 320, 300, 'u'); crossing(g, 3140, 1240, 300, 300, 'v');
  tiledDeck(g, { u0: 300, v0: 300, u1: 2740, v1: 2560 }, .4, 0xb8aeb4, 74);
  carpet(g, { u0: 780, v0: 1080, u1: 2070, v1: 2190 }, velvet, 58);
  tiledDeck(g, { u0: 1360, v0: 1080, u1: 1470, v1: 2190 }, .8, 0xd4a64f, 55);
  tiledDeck(g, { u0: 300, v0: 300, u1: 760, v1: 1000 }, .8, 0xe6bfc4, 46);
  tiledDeck(g, { u0: 300, v0: 1020, u1: 760, v1: 1590 }, .8, 0xd9bd8e, 60);
  carpet(g, { u0: 300, v0: 1610, u1: 760, v1: 2190 }, 0x6f9a8d);
  tiledDeck(g, { u0: 2090, v0: 300, u1: 2740, v1: 1010 }, .8, 0xb79a7b, 64);
  checker(g, { u0: 2090, v0: 1030, u1: 2740, v1: 2560 }, 0xf0e3cf, 0xb78b9a, 65);
  checker(g, { u0: 300, v0: 2210, u1: 2090, v1: 2560 }, 0xf0e3cf, 0xb78b9a, 65);
  carpet(g, { u0: 1300, v0: 2220, u1: 1540, v1: 2960 }, 0xc84d55, 60);
  floorLitter(g, { u0: 800, v0: 1090, u1: 2050, v1: 2180 }, 80, [ivory, butter, pink, mint], 5);
  floorLitter(g, { u0: 320, v0: 330, u1: 750, v1: 2170 }, 70, [gold, pink, sky, ivory], 9);
  floorLitter(g, { u0: 2100, v0: 330, u1: 3080, v1: 2700 }, 90, [gold, pink, sky, ivory], 13);
  floorLitter(g, { u0: 100, v0: 2230, u1: 2700, v1: 2950 }, 80, [ivory, tomato, gold, plum], 3);
}

function shell(ctx: PaintCtx) {
  venueWall(ctx, 'A', 300, 300, 780, 226, 0xe7b8bf, 0xa75a75, 'stripe');
  venueWall(ctx, 'A', 300, 780, 2080, 300, 0x75618d, velvet, 'panel');
  venueWall(ctx, 'A', 300, 2080, 2740, 226, 0xb6765f, 0x5f4653);
  venueWall(ctx, 'B', 300, 300, 1010, 226, 0xe7b8bf, 0xa75a75, 'stripe');
  venueWall(ctx, 'B', 300, 1010, 1600, 226, 0xb6765f, 0x5f4653);
  venueWall(ctx, 'B', 300, 1600, 2560, 226, 0x86aa9d, 0x4f7169, 'panel');
  for (const [v, a, b] of [[1002, 300, 640], [1592, 300, 640]] as const) lowWall(ctx, 'u', v, a, b, 66, 0x8f6d86);
  for (const [a, b] of [[930, 1560], [1740, 2200]] as const) lowWall(ctx, 'v', 764, a, b, 66, 0x8f6d86);
  for (const [a, b] of [[930, 1080], [1290, 1890], [2060, 2200]] as const) lowWall(ctx, 'v', 2074, a, b, 66, 0x8f6d86);
  lowWall(ctx, 'u', 1012, 2240, 2740, 66, 0x8f6d86);
  for (const [a, b] of [[764, 1290], [1560, 2090]] as const) lowWall(ctx, 'u', 2194, a, b, 66, 0x8f6d86);
  for (const [a, b] of [[300, 1270], [1570, 2756]] as const) lowWall(ctx, 'u', 2560, a, b, 42, velvet, true);
  for (const [a, b] of [[300, 1240], [1500, 2560]] as const) lowWall(ctx, 'v', 2740, a, b, 42, velvet, true);
  // Marquee over the front doors
  for (const u of [1256, 1570]) ctx.fixture({ u0: u, v0: 2556, u1: u + 18, v1: 2574 }, g => box(g, u, 2556, 18, 18, 150, gold));
  ctx.prop(depth(1590, 2590), g => {
    box(g, 1230, 2540, 384, 60, 62, velvet, 150);
    for (let a = 1240; a < 1612; a += 17) for (const z of [157, 205]) { const p = P(a, 2600.8, z); g.circle(p.x, p.y, 4.4).fill(0xffe9a3).stroke({ ...fine, width: .9 }); }
  });
  plaque(ctx, 'JACK & THE MASSIVE STALK', 'A', 2600, 1246, 1598, 181, ivory, velvet, 32);
}

function dressing(ctx: PaintCtx) {
  // Mirrors with bulbs along the left wall
  for (const [i, v] of [350, 500, 650, 800].entries()) {
    hang(ctx, 'B', 300, v, 104, 78, 88, 'mirror', gold);
    ctx.prop(depth(300, v + 60) + 58, g => {
      for (let k = 0; k < 6; k++) for (const e of [-3, 107]) { const p = P(303, v + e, 82 + k * 16); g.circle(p.x, p.y, 4.6).fill(0xfff0b0).stroke({ ...fine, width: .9 }); }
    });
    object(ctx, 312, v, 56, 104, g => {
      box(g, 312, v, 56, 104, 50, 0xd58ca0); box(g, 309, v - 2, 61, 108, 5, ivory, 50);
      for (let k = 0; k < 4; k++) { drum(g, 332 + (k % 2) * 18, v + 14 + k * 23, 5, 9 + k * 3, [tomato, sky, gold, pink][(k + i) % 4], 55); }
      const w = P(350, v + 80, 55); g.ellipse(w.x, w.y - 12, 12, 13).fill([0xf1c94f, 0xd05f8a, 0x8b63ad, 0xe77f3c][i]).stroke(fine); for (const x of [-10, 10]) g.circle(w.x + x, w.y - 6, 6).fill([0xf1c94f, 0xd05f8a, 0x8b63ad, 0xe77f3c][i]).stroke(fine);
    });
    ctx.fixture(ellipseFootprint(402, v + 52, 15, 15), g => stool(g, 402, v + 52, velvet, 38));
    if (i !== 2) seatGuest(ctx, 402, v + 52, 40, 'left', depth(402, v + 52) + 14);
  }
  for (const [a, w, z, h, kind, c] of [[330, 78, 88, 88, 'poster', plum], [430, 110, 78, 100, 'shelf', pink], [560, 78, 88, 88, 'frame', gold], [660, 90, 0, 158, 'door', plum]] as const) hang(ctx, 'A', 300, a, w, z, h, kind, c);
  plaque(ctx, 'STAR DRESSING ROOM (SHARED BY 19)', 'A', 300, 330, 640, 204, plum, gold, 26);
  garmentRail(ctx, 500, 350, 210, 'u', [pink, gold, plum, tomato, mint]);
  garmentRail(ctx, 650, 460, 330, 'v', [sky, tomato, gold, pink, leaf]);
  // Changing screen: three pairs of boots, one cubicle.
  curtain(ctx, 'u', 880, 470, 620, plum, 118, 24);
  ctx.prop(depth(620, 880) + 3, g => { for (const [i, u] of [488, 502, 532, 546, 580, 594].entries()) { const p = P(u, 880, 3); g.roundRect(p.x - 5, p.y - 18, 10, 18, 3).fill([tomato, tomato, slate, slate, gold, gold][i]).stroke(fine); } });
  signBoard(ctx, 610, 800, 130, 'WARMING UP', plum, gold);
  player(ctx, 560, 950, { pose: 'gesture', expression: 'surprised', flip: true });
  player(ctx, 470, 960, { pose: 'phone', expression: 'amused', flip: false });
}

function workshop(ctx: PaintCtx) {
  plaque(ctx, 'PROPS (DO NOT LICK)', 'B', 300, 1090, 1340, 200, 0x4d4654, butter, 28);
  for (const [i, v] of [1040, 1160, 1290, 1420].entries()) hang(ctx, 'B', 300, v, 108, 74, 100, i % 2 ? 'shelf' : 'board', [tomato, gold, sky, pink][i], ivory);
  for (const [i, v] of [1050, 1200, 1350].entries()) object(ctx, 314, v, 74, 116, g => {
    box(g, 314, v, 74, 116, 48, oak);
    for (let k = 0; k < 3; k++) carton(g, 322, v + 8 + k * 35, 44, 28, 18 + k * 7, [0xc99b6e, plum, tomato][(k + i) % 3], 48);
  });
  // Pantomime horse, swords, giant beans
  for (let i = 0; i < 9; i++) object(ctx, 540 + (i % 3) * 44, 1230 + Math.floor(i / 3) * 40, 30, 30, g => { const p = P(555 + (i % 3) * 44, 1245 + Math.floor(i / 3) * 40, 12); g.ellipse(p.x, p.y, 19, 13).fill([0x7fb45a, 0xe0b23c, 0xc65b92][i % 3]).stroke(ink); line(g, { x: p.x - 8, y: p.y - 5 }, { x: p.x, y: p.y - 8 }, ivory, 2.6); });
  signBoard(ctx, 700, 1230, 120, 'MAGIC BEANS £9', 0x4f7a46, ivory);
  object(ctx, 460, 1430, 220, 74, g => { box(g, 460, 1430, 220, 74, 44, oak); for (let i = 0; i < 5; i++) { const p = P(485 + i * 42, 1466, 44); g.star(p.x, p.y - 12, 5, 14, 6).fill(i % 2 ? gold : pink).stroke(fine); } });
  for (const [u, v, pose] of [[440, 1090, 'carry'], [520, 1140, 'gesture'], [450, 1300, 'walk'], [660, 1130, 'phone'], [700, 1430, 'carry'], [440, 1540, 'lean']] as const) player(ctx, u, v, { pose, flip: u > 550 });
  // Green room
  plaque(ctx, 'GREEN ROOM: IT IS GREEN', 'B', 300, 1690, 1960, 200, 0x3f7a62, ivory, 28);
  for (const [i, v] of [1660, 1860].entries()) { ctx.fixture({ u0: 318, v0: v, u1: 318 + sofaSize.w, v1: v + sofaSize.d }, g => sofa(g, 318, v, i ? tomato : plum)); for (const b of [v + 44, v + 104]) seatGuest(ctx, 356, b, 39, 'right', depth(356, b) + 48); }
  for (const [i, v] of [1640, 1760, 1880, 2020].entries()) hang(ctx, 'B', 300, v, 76, 86, 86, i % 2 ? 'poster' : 'frame', [tomato, sky, gold, pink][i]);
  roundTable(ctx, 540, 1760, { laid: 'cards', seat: butter }); roundTable(ctx, 600, 1960, { laid: 'drinks', seat: pink }); roundTable(ctx, 420, 2110, { laid: 'cards', seat: mint });
  ctx.fixture(ellipseFootprint(330, 2140, 15, 15), g => lampStand(g, 330, 2140, gold));
  pottedPlant(ctx, 700, 2130, 1); pottedPlant(ctx, 420, 1650, .9);
}

function theatre(ctx: PaintCtx) {
  raisedDeck(ctx, stage, 60, stageWood, 6);
  // Painted sky, castle and hills on the backcloth
  backcloth(ctx, { u0: 780, v0: 290, u1: 2080, v1: 300 }, g => {
    wallQuad(g, 'A', 312, 880, 1980, 60, 270, 0x9fd3e3);
    for (const [u, w, h, c] of [[900, 300, 72, 0x8bbd73], [1130, 420, 95, 0x6fa866], [1480, 360, 70, 0x8bbd73], [1720, 240, 100, 0x6fa866]] as const) {
      const a = P(u, 313, 62), b = P(u + w, 313, 62), m = P(u + w / 2, 313, 62 + h); g.moveTo(a.x, a.y).quadraticCurveTo(m.x, m.y - h * .7, b.x, b.y).closePath().fill(c).stroke(fine);
    }
    for (const [u, w, h] of [[1560, 60, 142], [1630, 120, 98], [1760, 60, 158]] as const) {
      wallQuad(g, 'A', 314, u, u + w, 62, 62 + h, 0xe6cfe0);
      for (let a = u + 3; a < u + w - 8; a += 18) wallQuad(g, 'A', 314.2, a, a + 10, 62 + h, 72 + h, 0xe6cfe0);
      for (let a = u + 14; a < u + w - 10; a += 34) wallQuad(g, 'A', 314.4, a, a + 12, 62 + h * .5, 62 + h * .5 + 24, plum);
    }
    for (const [u, z] of [[980, 235], [1300, 245], [1480, 222]]) { const p = P(u, 314, z); for (const [x, y, r] of [[-20, 2, 13], [0, -5, 18], [21, 3, 14]]) g.circle(p.x + x, p.y + y, r).fill(ivory); }
  });
  // Curtains and pelmet
  curtain(ctx, 'v', 830, 340, 560, velvet, 300, 60); curtain(ctx, 'v', 2040, 340, 420, velvet, 300, 60);
  curtain(ctx, 'u', 322, 800, 900, velvet, 300, 60); curtain(ctx, 'u', 322, 1950, 2050, velvet, 300, 60);
  backcloth(ctx, { u0: 780, v0: 290, u1: 2080, v1: 301 }, g => { for (let a = 800; a < 2060; a += 70) { const l = P(a, 326, 300), r = P(a + 70, 326, 300); g.moveTo(l.x, l.y).quadraticCurveTo((l.x + r.x) / 2, (l.y + r.y) / 2 + 58, r.x, r.y).closePath().fill(velvet).stroke(ink); line(g, { x: l.x + 6, y: l.y + 10 }, { x: r.x - 6, y: r.y + 10 }, gold, 3); } });
  // Joke 1: the enormous beanstalk
  ctx.prop(depth(1290, 560) + 6, g => {
    const p = P(1290, 560, 60);
    g.ellipse(p.x, p.y, 52, 24).fill(walnut).stroke(ink);
    g.moveTo(p.x - 24, p.y).bezierCurveTo(p.x - 48, p.y - 90, p.x + 8, p.y - 150, p.x - 16, p.y - 250).bezierCurveTo(p.x - 18, p.y - 292, p.x + 26, p.y - 292, p.x + 22, p.y - 246).bezierCurveTo(p.x + 38, p.y - 150, p.x - 4, p.y - 90, p.x + 24, p.y).closePath().fill(0x6ba852).stroke(ink);
    for (const [y, d] of [[-50, 1], [-92, -1], [-140, 1], [-190, -1], [-222, 1]]) { const x = p.x + d * 14; g.moveTo(x, p.y + y).bezierCurveTo(x + d * 18, p.y + y - 34, x + d * 62, p.y + y - 28, x + d * 66, p.y + y - 4).bezierCurveTo(x + d * 46, p.y + y + 14, x + d * 18, p.y + y + 12, x, p.y + y).fill(0x86c062).stroke(fine); line(g, { x, y: p.y + y }, { x: x + d * 52, y: p.y + y - 8 }, 0x4d7f3d); }
  });
  signBoard(ctx, 1210, 560, 110, 'ACTUAL SIZE', 0x4f7a46, ivory);
  // Joke 2: the cow has separated
  ctx.prop(depth(1640, 650) + 30, g => {
    for (const [u, head] of [[1570, 1], [1700, 0]] as const) {
      const p = P(u, 640, 60);
      for (const x of [-20, 16]) g.roundRect(p.x + x - 6, p.y - 32, 13, 34, 4).fill(ivory).stroke(fine).rect(p.x + x - 6, p.y - 6, 13, 8).fill(slate);
      g.roundRect(p.x - 38, p.y - 82, 76, 56, 22).fill(ivory).stroke(ink);
      for (const [x, y, a, b] of [[-16, -64, 14, 10], [14, -46, 12, 9], [22, -70, 8, 6]]) g.ellipse(p.x + x, p.y + y, a, b).fill(slate);
      if (head) { g.roundRect(p.x - 78, p.y - 112, 48, 42, 15).fill(ivory).stroke(ink).ellipse(p.x - 71, p.y - 82, 17, 12).fill(pink).stroke(fine); for (const x of [-64, -46]) g.circle(p.x + x, p.y - 99, 3).fill(navy); }
      else { g.ellipse(p.x - 4, p.y - 24, 14, 9).fill(pink).stroke(fine); for (const x of [-10, 0]) line(g, { x: p.x + x, y: p.y - 18 }, { x: p.x + x, y: p.y - 9 }, 0xc76a83, 4); line(g, { x: p.x + 36, y: p.y - 66 }, { x: p.x + 56, y: p.y - 40 }, undefined, 4); }
    }
  });
  signBoard(ctx, 1790, 690, 130, 'REAR END: HR CASE', tomato, ivory);
  // Joke 3: inflating the Dame
  ctx.prop(depth(1010, 700) + 20, g => {
    const p = P(1010, 700, 60);
    g.moveTo(p.x - 22, p.y - 78).bezierCurveTo(p.x - 48, p.y - 40, p.x - 72, p.y - 14, p.x - 66, p.y).quadraticCurveTo(p.x, p.y + 27, p.x + 66, p.y).bezierCurveTo(p.x + 72, p.y - 14, p.x + 48, p.y - 40, p.x + 22, p.y - 78).closePath().fill(0xd95f98).stroke(ink);
    for (let i = -3; i <= 3; i++) g.circle(p.x + i * 18, p.y - 8 + Math.abs(i) * -3, 8).fill(i % 2 ? gold : ivory).stroke(fine);
    for (const x of [-19, 19]) { g.circle(p.x + x, p.y - 91, 25).fill(0xe880ae).stroke(ink); line(g, { x: p.x + x - 11, y: p.y - 101 }, { x: p.x + x - 5, y: p.y - 108 }, ivory, 3); }
    g.circle(p.x, p.y - 128, 17).fill(0xe9b893).stroke(ink); g.ellipse(p.x, p.y - 144, 26, 18).fill(0xf1c94f).stroke(ink); for (const x of [-24, 24]) g.circle(p.x + x, p.y - 131, 9).fill(0xf1c94f).stroke(fine);
    for (const x of [-6, 6]) g.circle(p.x + x, p.y - 129, 2.4).fill(navy); g.ellipse(p.x, p.y - 119, 6, 4).fill(tomato).stroke(fine);
    const pump = P(1112, 700, 60); g.moveTo(p.x + 38, p.y - 86).bezierCurveTo(p.x + 76, p.y - 100, pump.x - 28, pump.y + 10, pump.x, pump.y - 6).stroke({ ...ink, width: 4 }); g.rect(pump.x - 6, pump.y - 44, 12, 44).fill(tomato).stroke(fine); line(g, { x: pump.x - 15, y: pump.y - 54 }, { x: pump.x + 15, y: pump.y - 54 }, slate, 5);
  });
  player(ctx, 1128, 730, { pose: 'gesture', expression: 'stressed', flip: true }, 60);
  signBoard(ctx, 1130, 770, 120, 'THE DAME: 38 PSI', plum, gold);
  // Joke 4: trapdoor
  ctx.prop(depth(1830, 480), g => {
    plane(g, [{ u: 1800, v: 450, z: 60.5 }, { u: 1880, v: 450, z: 60.5 }, { u: 1880, v: 530, z: 60.5 }, { u: 1800, v: 530, z: 60.5 }], 0x3b2d33);
    const p = P(1840, 495, 60); for (const x of [-11, 9]) { g.poly([p.x + x - 6, p.y, p.x + x - 9 + x * .6, p.y - 52, p.x + x + 5 + x * .6, p.y - 52, p.x + x + 6, p.y]).fill(0x3f8c88).stroke(fine); g.ellipse(p.x + x * 1.7, p.y - 56, 13, 7).fill(tomato).stroke(fine); }
  });
  player(ctx, 1770, 560, { pose: 'gesture', expression: 'surprised', flip: false }, 60);
  for (const [i, [u, v]] of [[930, 480], [1090, 440], [1180, 640], [1400, 720], [1460, 520], [1560, 540], [1900, 700], [1960, 800], [880, 820], [1700, 400]].entries())
    player(ctx, u, v, { pose: (['gesture', 'stand', 'carry', 'phone'] as const)[i % 4], flip: i % 2 === 0, expression: (['amused', 'annoyed', 'surprised', 'stressed'] as const)[i % 4] }, 60);
  // Footlights and stage steps
  ctx.structure({ u0: 840, v0: 880, u1: 2040, v1: 898 }, 'u', (g, { from, to }) => { for (let a = from + 10; a < to; a += 40) { drum(g, a, 890, 9, 9, slate, 60); const p = P(a, 890, 70); g.ellipse(p.x, p.y, 8, 5).fill(0xfff0b0).stroke(fine); } });
  for (let i = 0; i < 4; i++) object(ctx, 1930, 900 + i * 22, 96, 22, g => box(g, 1930, 900 + i * 22, 96, 22, 48 - i * 12, stageWood));
  // Village set, chorus line and a hoofer who missed the cue
  for (const [i, [u, v]] of [[900, 390], [1920, 380], [1960, 600]].entries()) ctx.prop(depth(u + 70, v + 50), g => {
    const c = [0xf1c9a0, 0xb8d3b0, 0xe9b8c8][i]; box(g, u, v, 70, 50, 78, c, 60); wallQuad(g, 'A', v + 50.6, u + 8, u + 28, 60, 100, plum); wallQuad(g, 'A', v + 50.6, u + 38, u + 60, 88, 112, sky); wallQuad(g, 'B', u + 70.6, v + 14, v + 36, 88, 112, sky);
    plane(g, [{ u: u - 6, v: v + 56, z: 138 }, { u: u + 76, v: v + 56, z: 138 }, { u: u + 76, v: v + 24, z: 176 }, { u: u - 6, v: v + 24, z: 176 }], tomato);
    plane(g, [{ u: u + 76, v: v - 6, z: 138 }, { u: u + 76, v: v + 56, z: 138 }, { u: u + 76, v: v + 24, z: 176 }], shade(c, .85));
    for (const t of [.33, .66]) line(g, P(u - 6, v + 56 - 32 * t, 138 + 38 * t), P(u + 76, v + 56 - 32 * t, 138 + 38 * t), shade(tomato, .75));
  });
  for (let i = 0; i < 9; i++) player(ctx, 1190 + i * 62, 828, { pose: i === 6 ? 'phone' : i % 2 ? 'gesture' : 'walk', flip: i === 6, expression: i === 6 ? 'detached' : 'amused' }, 60);
  // Pit orchestra
  for (let i = 0; i < 9; i++) {
    const u = 880 + i * 118, v = 990;
    ctx.fixture(ellipseFootprint(u, v, 15, 15), g => stool(g, u, v, slate, 34));
    seatGuest(ctx, u, v, 36, i % 2 ? 'left' : 'right', depth(u, v) + 14);
    object(ctx, u + 28, v + 18, 28, 14, g => { line(g, P(u + 42, v + 25, 2), P(u + 42, v + 25, 46), slate, 3); wallQuad(g, 'A', v + 26, u + 27, u + 58, 44, 66, ivory); for (const z of [50, 55, 60]) line(g, P(u + 31, v + 26.4, z), P(u + 54, v + 26.4, z), slate, 1); });
    if (i % 3 === 0) object(ctx, u + 26, v - 34, 44, 40, g => { drum(g, u + 48, v - 14, 20, 32, tomato, 4); drum(g, u + 48, v - 14, 21, 4, ivory, 36); });
    if (i % 3 === 1) ctx.prop(depth(u, v) + 26, g => { const p = P(u + 4, v + 10, 54); g.moveTo(p.x - 16, p.y).lineTo(p.x + 14, p.y - 5).lineTo(p.x + 26, p.y - 15).lineTo(p.x + 27, p.y + 9).lineTo(p.x + 14, p.y).lineTo(p.x - 16, p.y + 4).closePath().fill(gold).stroke(fine); });
  }
  // Stalls: the viewer sees over the seat backs
  for (let row = 0; row < 7; row++) for (const [u, n] of [[806, 9], [1486, 9]] as const)
    seatRow(ctx, u, 1130 + row * 150, n, 'u', row % 2 ? 0xb8424f : 0xc9525d, { near: true, fill: .74, back: 24 });
  for (const v of [1210, 1510, 1810, 2110]) player(ctx, 1410, v, { pose: v % 200 ? 'walk' : 'phone', flip: v % 400 > 200, expression: 'detached' });
  plaque(ctx, 'OH NO IT ISN’T: ROW A', 'A', 2210, 800, 1060, 34, gold, plum, 22);
}

function foyer(ctx: PaintCtx) {
  // Scene dock
  for (const [i, u] of [2130, 2280, 2430, 2580].entries()) hang(ctx, 'A', 300, u, 110, 76, 100, i % 2 ? 'shelf' : 'board', [tomato, sky, gold, pink][i], ivory);
  plaque(ctx, 'SCENE DOCK: MIND THE HORSE', 'A', 300, 2140, 2500, 204, 0x4d4654, butter, 28);
  for (const [i, v] of [370, 520, 680].entries()) object(ctx, 2150, v, 210, 22, g => {
    box(g, 2150, v, 210, 14, 142, oak); const c = [0x6fa866, 0x9fd3e3, 0xe6cfe0][i]; wallQuad(g, 'A', v + 14.5, 2156, 2354, 6, 136, c);
    for (let k = 0; k < 4; k++) { const p = P(2180 + k * 48, v + 15, 30 + (k * 29) % 60); if (i === 0) { g.rect(p.x - 5, p.y - 8, 10, 38).fill(walnut).stroke(fine).circle(p.x, p.y - 22, 20).fill(0x4f8757).stroke(fine); } else g.roundRect(p.x - 13, p.y - 20, 26, 34, i === 2 ? 12 : 4).fill(i === 2 ? plum : ivory).stroke(fine); }
  });
  object(ctx, 2480, 420, 150, 70, g => { for (const a of [0, 136]) { line(g, P(2490 + a * .3, 450, 2), P(2555, 450, 190), gold, 6); line(g, P(2540 + a * .5, 450, 2), P(2560, 450, 190), gold, 6); } for (let z = 22; z < 180; z += 24) line(g, P(2495 + z * .3, 450, z), P(2612 - z * .27, 450, z), gold, 4); });
  signBoard(ctx, 2660, 420, 130, 'LADDER: CURSED', tomato, ivory);
  garmentRail(ctx, 2430, 620, 250, 'u', [tomato, gold, plum, mint, sky]);
  for (const [u, v] of [[2430, 780], [2520, 820], [2620, 770], [2180, 860], [2300, 900]]) object(ctx, u, v, 62, 50, g => { carton(g, u, v, 62, 50, 44, [0xc99b6e, plum, tomato][u % 3]); box(g, u + 6, v + 6, 50, 38, 5, gold, 44); });
  // Bar, sweets and box office
  serviceCounter(ctx, 2620, 1080, 520, 'v', plum, cream, (g, u, v, z, i) => { if (i % 4 === 1) tillPoint(g, u, v, z); else for (const [k, a] of [-12, 2, 15].entries()) { drum(g, u + 4 - k * 8, v + a, 4.6, 20 + k * 4, [leaf, tomato, gold][(i + k) % 3], z); drum(g, u + 4 - k * 8, v + a, 2, 7, ivory, z + 20 + k * 4); } });
  for (const v of [1120, 1240, 1370, 1500]) player(ctx, 2580, v, { pose: v % 3 ? 'gesture' : 'carry', flip: false, expression: 'annoyed' });
  mallPlates(ctx);
  serviceCounter(ctx, 2130, 1100, 330, 'u', 0x4d8f91, ivory, (g, u, v, z, i) => cakeStand(g, u, v, z, i));
  plaque(ctx, 'ICE CREAM £11', 'A', 1169, 2170, 2400, 34, ivory, tomato, 24);
  for (const [u, v] of [[2280, 1380], [2210, 1560], [2430, 1620], [2260, 1760], [2470, 1810], [2620, 1770], [2210, 1970], [2400, 2010], [2590, 1990], [2230, 2380], [2440, 2330], [2620, 2420], [440, 2380], [640, 2400], [860, 2370], [1080, 2390]] as const) roundTable(ctx, u, v, { laid: 'drinks', top: cream, seat: [velvet, gold, plum][u % 3] });
  serviceCounter(ctx, 1690, 2290, 300, 'u', velvet, gold, (g, u, v, z, i) => i % 2 ? tillPoint(g, u, v, z) : drum(g, u, v, 14, 10, ivory, z));
  plaque(ctx, 'BOX OFFICE. NO REFUNDS. EVER.', 'A', 2359, 1700, 1980, 34, ivory, velvet, 20);
  for (const u of [1740, 1850, 1950]) player(ctx, u, 2255, { pose: 'phone', expression: 'detached', flip: u % 4 > 1 });
  for (const [i, v] of [2260, 2360, 2460].entries()) hang(ctx, 'B', 300, v, 76, 84, 88, i % 2 ? 'poster' : 'frame', [tomato, sky, pink][i]);
  for (const [u, v] of [[2700, 1080], [2130, 1290], [2700, 2510], [340, 2510], [1220, 2490], [1620, 2490], [2130, 2140]]) pottedPlant(ctx, u, v, 1.05, plum);
}

function mallPlates(ctx: PaintCtx) { plaque(ctx, 'INTERVAL GIN', 'B', 2689, 1110, 1400, 34, ivory, plum, 26); }

function street(ctx: PaintCtx) {
  for (const [i, [u0, v0, u1, v1, wall, roof]] of ([[-300, 350, 80, 800, 0xc7a6b7, 0x5d5f7c], [-300, 900, 80, 1340, 0xe1c596, 0x7a5d68], [-300, 1440, 80, 1880, 0xa9bccb, 0x5d5f7c], [-300, 1980, 80, 2420, 0xd99a86, 0x7a5d68],
    [320, -320, 780, 60, 0xe1c596, 0x5d5f7c], [880, -320, 1340, 60, 0xa9bccb, 0x7a5d68], [1440, -320, 1900, 60, 0xd99a86, 0x5d5f7c], [2000, -320, 2460, 60, 0xb7c4a2, 0x7a5d68]] as const).entries()) house(ctx, { u0, v0, u1, v1 }, wall, roof, i);
  queueRails(ctx, [[1600, 2640], [1600, 2790], [2780, 2790]]);
  lineUp(ctx, [[1650, 2700], [2860, 2720]], 50); lineUp(ctx, [[2860, 2860], [1640, 2860]], 52);
  signBoard(ctx, 1190, 2640, 150, 'MATINEE: HUNGOVER CAST', velvet, ivory);
  // Stage door fans
  signBoard(ctx, 2860, 820, 150, 'STAGE DOOR', plum, gold);
  queueRails(ctx, [[2830, 880], [2830, 1230]]);
  lineUp(ctx, [[2900, 480], [2890, 1220]], 54); lineUp(ctx, [[2990, 1240], [2990, 460]], 56);
  stall(ctx, 700, 2700, 230, 'HOT NUTS', tomato, (g, u, v, z, i) => { drum(g, u, v, 14, 12, steel, z); for (let k = 0; k < 5; k++) { const p = P(u - 7 + k * 3.5, v + (k % 2) * 6 - 3, z + 14); g.circle(p.x, p.y, 4.5).fill(i % 2 ? 0xb87a43 : 0xd39a57).stroke({ ...fine, width: .8 }); } });
  stall(ctx, 260, 2700, 230, 'GLOW STICKS', plum, (g, u, v, z, i) => { for (let k = 0; k < 6; k++) { const p = P(u - 11 + k * 5, v, z); line(g, p, { x: p.x + (k - 3) * 2, y: p.y - 30 }, [0x7fe08b, 0xf37fb8, 0xffe26b, 0x7fc8f0][(k + i) % 4], 4); } });
  stall(ctx, 2900, 1820, 170, 'PROGRAMMES £15', 0x4d8f91, (g, u, v, z, i) => box(g, u - 14, v - 14, 28, 28, 18 + i * 3, ivory, z));
  parked(ctx, [[-160, 3020, 'hatch', 0xe7b04a], [180, 3180, 'van', 0x7a6da6], [560, 3030, 'hatch', 0xcf5b63], [900, 3180, 'estate', 0x5aa09c], [1680, 3030, 'bus', 0x7a6da6], [2120, 3180, 'hatch', 0xf0dfc0], [2460, 3030, 'camper', 0xe58aa4],
    [3210, 300, 'hatch', 0x5aa09c], [3210, 610, 'van', 0xcf5b63], [3220, 930, 'hatch', 0xe7b04a], [3210, 1660, 'estate', 0x7a6da6], [3220, 2010, 'hatch', 0xf0dfc0], [3210, 2360, 'hatch', 0xcf5b63]]);
  for (const [u, v, s] of [[160, 2620, 82], [1080, 2900, 78], [2560, 2920, 80], [3060, 1010, 78], [3060, 1640, 80], [3060, 2260, 78], [160, 700, 74], [2620, 180, 78], [840, 180, 72], [160, 1920, 74], [600, 3420, 88], [1500, 3440, 90], [2260, 3400, 88], [3560, 700, 86], [3560, 1500, 86], [3540, 2100, 82]]) tree(ctx, u, v, s, [0xd99a4e, 0x8fae66, 0xc97752][Math.round(u / 10) % 3], u % 2);
  for (const [u, v] of [[540, 2930], [1620, 2930], [2220, 2930], [3080, 620], [3080, 1950]]) ctx.fixture(ellipseFootprint(u, v, 14, 14), g => lamp(g, u, v, 158));
  bunting(ctx, P(1236, 2596, 200), P(320, 2570, 150), [tomato, gold, plum, mint]); bunting(ctx, P(1610, 2596, 200), P(2740, 2570, 150), [tomato, gold, plum, mint]);
}

function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[2370, 1500, 3], [2560, 1660, 3], [2330, 1880, 2], [2330, 2160, 4], [2560, 2180, 3], [560, 2280, 2], [960, 2290, 3], [1420, 2420, 2], [1420, 2700, 3], [480, 2620, 3], [1040, 2660, 4], [2900, 1420, 3], [2960, 1600, 2], [2900, 2160, 4], [2920, 2420, 3], [2900, 2600, 3], [620, 660, 2], [500, 640, 3], [2400, 960, 2], [600, 1650, 2]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [
    [420, 420, 730, 980, 4, 5, 0, ['carry', 'walk', 'gesture']], [420, 1030, 740, 1570, 4, 5, 0, ['carry', 'walk']], [430, 1640, 740, 2170, 3, 4, 0, ['stand', 'phone']],
    [2110, 900, 2700, 1000, 5, 1, 0, ['carry', 'walk']], [2110, 1230, 2560, 2520, 5, 10, 0, ['walk', 'carry', 'phone', 'gesture']],
    [330, 2230, 2080, 2540, 15, 3, 0, ['walk', 'carry', 'phone']], [100, 2600, 1220, 2950, 10, 3, 0, ['walk', 'phone', 'gesture']],
    [2770, 260, 3090, 2920, 3, 20, 0, ['walk', 'phone', 'carry']], [120, 420, 270, 2500, 2, 14, 0, ['walk', 'walkAway']], [380, 90, 2700, 270, 16, 2, 0, ['walk', 'walkAway', 'phone']],
    [160, 3330, 2400, 3560, 17, 3, 0, ['walk', 'walkAway', 'carry']], [3480, 500, 3720, 2200, 3, 12, 0, ['walk', 'walkAway']], [1260, 3010, 1540, 3280, 4, 2, 0, ['walk']], [3150, 1260, 3430, 1510, 3, 3, 0, ['walkAway', 'walk']],
  ]);
}

export function pantoBlueprint(): SceneBlueprint {
  return {
    id: 'panto', biome: 'panto', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [shell, dressing, workshop, theatre, foyer, street, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return u > 780 && u < 2070 && v > 1080 && v < 2190 ? velvet : u > 300 && u < 2740 && v > 300 && v < 2560 ? 0xb8a9a4 : shade(paving, .97); },
    targetTint: 0xfff0e8, camouflageCount: 38, crowdIntensity: 0,
    crowdConfig: { minPerSector: 0, maxCharacters: 660, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['carry', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('panto', { u: 1450, v: 640, z: 91 }, [{ u: 360, v: 1258, z: 78 }, { u: 2660, v: 1300, z: 90 }, { u: 820, v: 2756, z: 84 }], [{ u: 580, v: 1462, z: 72 }, { u: 2330, v: 1130, z: 98 }, { u: 2470, v: 850, z: 50 }], plum),
  };
}
