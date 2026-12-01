import { floorBoundary, rectangleFootprint } from '../engine/spatial';
import { seatGuest } from './seating';
import { Graphics } from 'pixi.js';
import { label, pick } from '../engine/common';
import { depth, INK, INNER, LW, inkLineTo, isoBox, lit, P, shadowOval, unproject } from '../engine/iso';
import { wallLabel } from './signs';
import { bezierAt } from '../engine/zones';
import type { FloorZone, PaintCtx, Pt, SceneBlueprint, StoryTemplate } from './schema';

const WORLD = { width: 4096, height: 2732 };
const RED = 0xe63946, WHITE = 0xffffff, YELLOW = 0xffd166;
const GRASS = 0xa5af6c, MUD = 0xa37d60, TRACK = 0xc6a47b, ARENA = 0xb8b575;
const OUTLINE = { color: INK, width: LW, join: 'round' } as const;
const DETAIL = { ...OUTLINE, width: INNER };

const knots = (values: number[]): Pt[] => Array.from({ length: values.length / 2 }, (_, i) => ({
  x: values[i * 2], y: values[i * 2 + 1],
}));

const zones: FloorZone[] = [
  { tile: 'plain', colors: [MUD, 0x795f49], shape: knots([310,1720, 650,1510, 1040,1640, 1250,1910, 1050,2150, 490,2110, 200,1940]) },
  { tile: 'plain', colors: [MUD, 0x795f49], shape: knots([2260,2120, 2580,1950, 2890,2100, 3110,2400, 2810,2590, 2400,2540]) },
  { tile: 'plain', colors: [TRACK, 0xb2936b], shape: knots([2120,1180, 2580,1200, 3210,1510, 4030,1990, 4180,2200, 3710,2200, 3100,1830, 2510,1560, 2080,1430]) },
  { tile: 'tufts', colors: [ARENA, 0x939756], shape: knots([930,290, 1540,170, 2160,340, 2440,670, 2250,1040, 1900,1290, 1340,1230, 930,1040, 750,620]) },
  { tile: 'tufts', colors: [0x92a866, 0x738f50], shape: knots([90,430, 500,310, 740,540, 690,1010, 920,1270, 480,1440, 30,1180]) },
  { tile: 'tufts', colors: [GRASS, 0x809655] },
];

function line(g: Graphics, x: number, y: number, a: number, b: number) {
  g.moveTo(x, y);
  inkLineTo(g, x, y, a, b);
  g.stroke(DETAIL);
}

/** Shared festival fixtures are sorted by the front edge of their floor footprint. */
function fixture(ctx: PaintCtx, x: number, y: number, width: number, length: number, draw: (g: Graphics) => void, crowdClearance = 0) {
  const { u, v } = unproject(x, y);
  const halfW = width / 2 + crowdClearance, halfL = length / 2 + crowdClearance;
  ctx.obstacle(rectangleFootprint({ u0: u - halfW, u1: u + halfW, v0: v - halfL, v1: v + halfL }));
  ctx.prop(depth(u, v) + (width + length) / 2, draw);
}

function speaker(g: Graphics, x: number, y: number, w: number, h: number) {
  g.roundRect(x, y, w, h, 4).fill(0x33303b).stroke(OUTLINE);
  g.rect(x + 6, y + 6, w - 12, h - 12).stroke(DETAIL);
  for (let cy = y + 23; cy < y + h - 12; cy += 32) {
    g.circle(x + w / 2, cy, Math.min(w / 3, 13)).fill(0x5e5a64).stroke(DETAIL);
    g.circle(x + w / 2, cy, 4).fill(INK);
  }
}

function guitar(g: Graphics, x: number, y: number, color: number) {
  g.moveTo(x - 13, y + 5).bezierCurveTo(x - 22, y - 11, x - 5, y - 19, x + 1, y - 8)
    .bezierCurveTo(x + 14, y - 20, x + 22, y - 2, x + 9, y + 7)
    .quadraticCurveTo(x - 7, y + 19, x - 13, y + 5).closePath().fill(color).stroke(OUTLINE);
  g.poly([x + 1,y - 3, x + 33,y - 28, x + 38,y - 22, x + 6,y + 2]).fill(0xd2a97c).stroke(DETAIL);
  line(g, x - 7, y + 5, x + 36, y - 25);
}

function stage(ctx: PaintCtx) {
  const x = 1590, y = 505;
  const { u, v } = unproject(x, y);
  const front = depth(u, v) + 565;
  fixture(ctx, x, y, 720, 410, (g) => {
    shadowOval(g, x, y + 54, 340);
    isoBox(g, u - 360, v - 205, 720, 410, 76, lit(0x684e60));
    for (let du = -325; du < 350; du += 37) {
      const a = P(u + du, v - 198, 77), b = P(u + du, v + 199, 77);
      line(g, a.x, a.y, b.x, b.y);
    }
    g.rect(x - 375, y - 390, 750, 287).fill(0x403345).stroke(OUTLINE);
    for (let i = 0; i < 18; i++) {
      const px = x - 360 + i * 41;
      line(g, px, y - 385, px + 6, y - 119);
      g.poly([px,y - 340, px + 29,y - 252, px + 12,y - 270]).fill(i % 2 ? 0x594961 : 0x665465);
    }
    for (const px of [x - 385, x + 355]) {
      g.rect(px, y - 389, 30, 370).fill(0xb7b3af).stroke(OUTLINE);
      for (let i = 0; i < 10; i++) {
        const py = y - 389 + i * 36;
        line(g, px, py, px + 30, py + 18);
        line(g, px + 30, py + 18, px, py + 36);
      }
    }
    g.poly([x - 418,y - 388, x - 280,y - 460, x + 240,y - 460, x + 418,y - 388])
      .fill(0x783e59).stroke(OUTLINE);
    for (let i = 0; i < 14; i++) {
      line(g, x - 270 + i * 38, y - 458, x - 399 + i * 61, y - 390);
      g.circle(x - 350 + i * 53, y - 377, 8).fill(i % 2 ? YELLOW : 0xe88bab).stroke(DETAIL);
    }
    for (const dx of [-359, 300]) speaker(g, x + dx, y - 225, 58, 176);
    for (const dx of [-248, 180]) speaker(g, x + dx, y - 70, 55, 44);
    for (let i = 0; i < 5; i++) {
      g.roundRect(x - 250 + i * 110, y - 16 + i * 7, 26, 15, 3).fill(0x453848).stroke(DETAIL);
    }
  });
  label('THE MUDSLINGERS', x, y - 416, 32, WHITE, ctx.overlay);
  for (const [i, dx] of [-205, -73, 61, 207].entries()) {
    const feetY = y - 85 + i * 9;
    ctx.supportedChar(x + dx, feetY, ctx.director.next(x + dx, feetY, {
      poses: ['gesture'], modes: ['F'], scale: 1.07,
    }), front + i * 2);
  }
  ctx.prop(front + 10, (g) => {
    guitar(g, x - 196, y - 132, RED);
    guitar(g, x + 214, y - 105, 0x83c6bd);
    for (const dx of [41, 83]) {
      g.ellipse(x + dx, y - 116, 17, 7).fill(YELLOW).stroke(DETAIL);
      line(g, x + dx, y - 115, x + dx, y - 68);
    }
    g.circle(x + 61, y - 85, 22).fill(0xf1dfc0).stroke(OUTLINE);
    g.circle(x + 61, y - 85, 15).stroke(DETAIL);
    line(g, x - 61, y - 157, x - 61, y - 76);
    g.ellipse(x - 61, y - 159, 8, 4).fill(0x554a50).stroke(DETAIL);
  });
}

function looArt(g: Graphics, x: number, y: number, color: number, tipped: boolean) {
  shadowOval(g, x, y, tipped ? 81 : 55);
  if (tipped) {
    g.poly([x - 76,y - 12, x + 22,y - 65, x + 75,y - 46, x - 20,y + 12]).fill(color).stroke(OUTLINE);
    g.poly([x - 20,y + 12, x + 75,y - 46, x + 77,y - 20, x - 18,y + 35]).fill(0x397e7e).stroke(OUTLINE);
    g.ellipse(x - 48, y + 5, 36, 23).fill(0x4d6260).stroke(OUTLINE);
    for (let i = 0; i < 5; i++) line(g, x - 17 + i * 15, y + 6 - i * 9, x + 1 + i * 15, y + 17 - i * 9);
    return;
  }
  const { u, v } = unproject(x, y);
  isoBox(g, u - 48, v - 48, 96, 96, 145, lit(color));
  isoBox(g, u - 52, v - 52, 104, 104, 10, lit(0xe8dfca), 145);
  const door = [P(u - 36, v + 49, 14), P(u + 33, v + 49, 14), P(u + 33, v + 49, 127), P(u - 36, v + 49, 127)];
  g.poly(door.flatMap((p) => [p.x, p.y])).fill(color).stroke(OUTLINE);
  const latch = P(u + 20, v + 50, 65);
  g.roundRect(latch.x - 8, latch.y, 17, 7, 2).fill(RED).stroke(DETAIL);
  for (let i = 0; i < 4; i++) {
    const a = P(u - 20, v + 50, 113 - i * 5), b = P(u + 15, v + 50, 113 - i * 5);
    line(g, a.x, a.y, b.x, b.y);
  }
}

function toilets(ctx: PaintCtx) {
  for (let i = 0; i < 14; i++) {
    const x = 2190 + i * 129, y = 1240 + i * 70;
    const tipped = i === 8;
    fixture(ctx, x, y, tipped ? 132 : 95, 95, (g) => looArt(g, x, y, i % 3 === 0 ? 0x77b8ba : 0x6394b0, tipped));
    const puddle = unproject(x, y + 54);
    ctx.prop(depth(puddle.u, puddle.v), (g) => {
      g.moveTo(x - 24, y + 8).bezierCurveTo(x - 61, y + 11, x - 64, y + 35, x - 25, y + 43)
        .bezierCurveTo(x + 21, y + 44, x + 27, y + 24, x + 4, y + 21).closePath().fill(0x807747).stroke(DETAIL);
      g.ellipse(x - 28, y + 33, 11, 3).stroke(DETAIL);
      g.poly([x - 17,y + 25, x - 2,y + 29, x - 6,y + 39, x - 24,y + 33]).fill(0xe6dec0).stroke(DETAIL);
    });
  }
  const starts = [0, 3, 6, 9, 12];
  for (const i of starts) {
    const x = 2190 + i * 129, y = 1240 + i * 70;
    const curve: [Pt, Pt, Pt, Pt] = [
      { x: x - 60, y: y + 93 }, { x: x - 315, y: y + 147 },
      { x: x + 5, y: y + 245 }, { x: x - 250, y: y + 353 },
    ];
    for (let j = 0; j < 12; j++) {
      const p = bezierAt(curve, j / 11), { u, v } = unproject(p.x, p.y);
      if (ctx.isWalkable(u, v) && ctx.clear(p.x, p.y - 50, 45)) {
        ctx.crowdChar(p.x + (j % 2) * 14, p.y, { poses: ['stand', 'phone', 'gesture'] });
      }
    }
  }
}

function tent(g: Graphics, x: number, y: number, color: number) {
  shadowOval(g, x, y + 5, 97);
  const { u, v } = unproject(x, y);
  const w = 155, d = 160;
  const b = P(u + w / 2, v - d / 2);
  const c = P(u + w / 2, v + d / 2), f = P(u - w / 2, v + d / 2);
  const ridge = P(u, v - d / 2, 151), peak = P(u, v + d / 2, 151);
  g.poly([ridge.x,ridge.y, b.x,b.y, c.x,c.y, peak.x,peak.y]).fill(color).stroke(OUTLINE);
  g.poly([f.x,f.y, c.x,c.y, peak.x,peak.y]).fill(color).stroke(OUTLINE);
  const doorL = P(u - 48, v + d / 2, 5), doorR = P(u + 48, v + d / 2, 5);
  const doorTop = P(u, v + d / 2, 106);
  g.poly([doorL.x,doorL.y, doorTop.x,doorTop.y, doorR.x,doorR.y]).fill(0x4f484a).stroke(DETAIL);
  line(g, doorTop.x, doorTop.y, (doorL.x + doorR.x) / 2, (doorL.y + doorR.y) / 2);
  for (const offset of [31, 76, 121]) {
    const start = P(u, v - d / 2 + offset, 151), end = P(u + w / 2, v - d / 2 + offset);
    line(g, start.x, start.y, end.x, end.y);
  }
}

function gazebo(g: Graphics, x: number, y: number) {
  shadowOval(g, x, y, 100);
  const feet = [[x - 92, y - 15], [x + 2, y + 24], [x + 113, y - 20]];
  for (const [px, py] of feet) {
    g.rect(px - 3, py - 65, 6, 67).fill(0xddd5bd).stroke(DETAIL);
  }
  isoBox(g, unproject(x, y).u - 28, unproject(x, y).v - 30, 62, 55, 32, lit(0x8c6661));
  g.poly([x - 92,y - 80, x + 2,y - 41, x + 113,y - 85, x + 18,y - 142]).fill(WHITE).stroke(OUTLINE);
  g.poly([x + 2,y - 41, x + 113,y - 85, x + 18,y - 142]).fill(0xe0e2de).stroke(OUTLINE);
  for (let i = 1; i < 4; i++) {
    line(g, x + 18, y - 138, x - 92 + i * 46, y - 80 + i * 19);
    line(g, x + 18, y - 138, x + 2 + i * 27, y - 41 - i * 11);
  }
}

function campsite(ctx: PaintCtx) {
  const colors = [0xe77d6d, 0x7f88c3, 0xe2a955, 0x5ca7a7, 0xb37ba0];
  for (let row = 0; row < 5; row++) for (let col = 0; col < 4; col++) {
    const x = 205 + col * 245 + (row % 2) * 34, y = 423 + row * 198 + col * 34;
    const color = colors[(row + col * 2) % colors.length];
    fixture(ctx, x, y, 155, 160, (g) => tent(g, x, y, color), 45);
  }
  for (const [x, y] of [[2920,570], [3180,680], [3570,890], [1320,2250]]) {
    fixture(ctx, x, y, 126, 116, (g) => gazebo(g, x, y));
  }
}

function truck(ctx: PaintCtx) {
  const x = 3240, y = 826;
  const { u, v } = unproject(x, y);
  fixture(ctx, x + 40, y + 20, 344, 180, (g) => {
    shadowOval(g, x, y + 68, 169);
    for (const dx of [-157, 56, 162]) {
      g.ellipse(x + dx, y + 47, 19, 26).fill(0x3d3438).stroke(OUTLINE);
      g.ellipse(x + dx, y + 47, 8, 12).fill(0xc8b9a4).stroke(DETAIL);
    }
    isoBox(g, u - 130, v - 86, 260, 172, 126, lit(0xeeae62), 20);
    isoBox(g, u + 130, v - 86, 78, 172, 80, lit(0xb96a59), 20);
    const a = P(u - 112, v + 87, 58), b = P(u + 105, v + 87, 58);
    const c = P(u + 105, v + 87, 115), d = P(u - 112, v + 87, 115);
    g.poly([a.x,a.y,b.x,b.y,c.x,c.y,d.x,d.y]).fill(0x58464a).stroke(OUTLINE);
    for (let i = 0; i < 9; i++) {
      const p = P(u - 102 + i * 24, v + 90, 63);
      g.ellipse(p.x, p.y, 8, 4).fill(i % 2 ? WHITE : RED).stroke(DETAIL);
    }
    for (let i = 0; i < 5; i++) {
      const p = P(u - 92 + i * 40, v + 92, 124);
      g.poly([p.x,p.y,p.x + 32,p.y + 19,p.x + 16,p.y + 41,p.x - 16,p.y + 22]).fill(i % 2 ? WHITE : RED).stroke(DETAIL);
    }
  });
  // Lettering belongs on the visible truck face, above the window.
  wallLabel(ctx.overlay, 'OVERPRICED NOODLES', 'A', v + 88, u - 112, u + 107, 133, 15, INK);
}

function bunting(ctx: PaintCtx) {
  const strings = [[107,267, 820,355], [2590,432, 3710,579], [1120,1190, 1940,1042], [3160,2360, 3970,2412]];
  for (const [x, y, end, ey] of strings) {
    const anchor = unproject(x, Math.max(y, ey) + 160);
    ctx.prop(depth(anchor.u, anchor.v), (g) => {
      for (const [px, py] of [[x, y], [end, ey]]) {
        g.rect(px - 3, py, 6, 150).fill(0xc0a987).stroke(OUTLINE);
      }
      const curve: [Pt, Pt, Pt, Pt] = [
        { x, y }, { x: x + (end - x) / 3, y: y + 82 },
        { x: end - (end - x) / 3, y: ey + 82 }, { x: end, y: ey },
      ];
      g.moveTo(x, y).bezierCurveTo(curve[1].x, curve[1].y, curve[2].x, curve[2].y, end, ey).stroke(OUTLINE);
      for (let i = 1; i <= 15; i++) {
        const p = bezierAt(curve, i / 17);
        g.moveTo(p.x, p.y).quadraticCurveTo(p.x + 12, p.y + 5, p.x + 31, p.y)
          .quadraticCurveTo(p.x + 23, p.y + 24, p.x + 13, p.y + 29)
          .quadraticCurveTo(p.x + 5, p.y + 24, p.x, p.y).fill(i % 3 === 0 ? YELLOW : i % 2 ? WHITE : RED).stroke(DETAIL);
      }
    });
  }
}

function litter(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  for (let i = 0; i < 540; i++) {
    const x = ctx.r() * ctx.W, y = ctx.r() * ctx.H;
    const { u, v } = unproject(x, y);
    if (!ctx.isWalkable(u, v) || !ctx.clear(x, y, 6)) continue;
    if (i % 4 === 0) {
      g.poly([x,y, x + 12,y - 2, x + 17,y + 8, x + 3,y + 10])
        .fill(pick(ctx.r, [0xe5d3a9, 0x9e6862, 0xe4e2d5, 0x7f9c9a])).stroke(DETAIL);
      line(g, x + 3, y + 2, x + 13, y + 6);
    } else {
      g.ellipse(x, y, 6, 2.7).fill(0x8c795b);
      g.ellipse(x + 7, y + 6, 5, 2.2).fill(0x8c795b);
    }
  }
}

function festivalGags(ctx: PaintCtx) {
  for (const [x, y] of [[1285, 1048], [1340, 1985], [3006, 2420]]) {
    const { u, v } = unproject(x, y);
    ctx.reserveCrowdSpace(rectangleFootprint({ u0: u - 88, u1: u + 88, v0: v - 88, v1: v + 88 }));
  }
  // Camping neighbours pretend to meet for the first time; the witness holds their left-behind boots.
  for (const [x, y, flip] of [[1177, 1048, false], [1285, 1032, true]] as const) {
    ctx.crowdChar(x, y, { archetype: 'average', poses: ['gesture'], modes: ['F'], expression: 'surprised', flip });
  }
  ctx.crowdChar(1388, 1060, { archetype: 'average', poses: ['carry'], modes: ['F'], expression: 'amused', flip: true });
  const camp = unproject(1308, 1080);
  ctx.prop(depth(camp.u, camp.v), (g) => {
    for (const x of [1320, 1342]) g.poly([x,1008, x+13,1008, x+12,1032, x+22,1038, x+20,1043, x,1041]).fill(0x617663).stroke(DETAIL);
  });

  // The world's smallest memorial for a spilled pint.
  ctx.crowdChar(1250, 1985, { archetype: 'average', poses: ['lean'], modes: ['F'], expression: 'surprised', gaze: 'down' });
  ctx.crowdChar(1419, 1990, { archetype: 'average', poses: ['phone'], modes: ['F'], expression: 'amused', flip: true });
  const pint = unproject(1340, 1985);
  ctx.prop(depth(pint.u, pint.v), (g) => {
    g.ellipse(1340,1980,35,10).fill(0xbb843f).stroke(DETAIL);
    g.poly([1328,1965, 1341,1967, 1337,1977, 1326,1973]).fill(WHITE).stroke(DETAIL);
  });
  label('£9. Gone too soon.', 1345, 2011, 17, INK, ctx.overlay).style.stroke = { color: 0xeedcb0, width: 4 };

  // Someone has turned two camping chairs into a velvet-rope VIP zone.
  const seat = unproject(2920, 2410);
  fixture(ctx, 2920, 2410, 58, 54, (g) => {
    isoBox(g, seat.u - 18, seat.v - 16, 36, 32, 28, lit(0x49484e));
    isoBox(g, seat.u - 29, seat.v - 27, 58, 54, 9, lit(0x6a7987), 28);
  });
  seatGuest(ctx, seat.u, seat.v, 37, 'left', depth(seat.u, seat.v) + 57);
  ctx.crowdChar(3100, 2420, { archetype: 'average', poses: ['gesture'], modes: ['F'], expression: 'surprised', flip: true });
  const vip = unproject(3006, 2430);
  ctx.prop(depth(vip.u, vip.v), (g) => {
    for (const x of [2950, 3062]) g.rect(x, 2382, 8, 53).fill(0xd6a760).stroke(DETAIL);
    g.moveTo(2954,2388).quadraticCurveTo(3006,2422,3066,2388).stroke({ width: 6, color: 0x902c40 });
    g.roundRect(2977, 2393, 62, 25, 3).fill(0x46363b).stroke(DETAIL);
  });
  label('VIP', 3008, 2406, 17, WHITE, ctx.overlay);
}

const microStories: StoryTemplate[] = [
  { id: 'cheers', members: [{ du: -20, dv: 14, pose: 'phone' }, { du: 20, dv: -15, pose: 'phone' }, { du: 28, dv: 45, pose: 'gesture' }] },
  { id: 'chair-break', members: [{ du: -22, dv: 13, pose: 'carry' }, { du: 34, dv: -10, pose: 'lean' }, { du: 38, dv: 36, pose: 'stand' }],
    prop(g, x, y) {
      g.roundRect(x - 15, y - 25, 30, 23, 4).fill(0x637f80).stroke(DETAIL);
      line(g, x - 14, y - 24, x + 16, y + 11);
      line(g, x + 14, y - 24, x - 16, y + 11);
    } },
];

export const festivalBlueprint = (): SceneBlueprint => ({
  id: 'festival', targetTint: 0xf1f3da,
  environmentMode: 'open',
  style: {},
  world: WORLD,
  shadowTint: (x, y) => y > 1640 && x < 1200 ? MUD : x > 2120 && y > 1240 ? TRACK : GRASS,
  walkablePolygon: floorBoundary(4096, 2732),
  floorZones: zones,
  decor: litter,
  landmarks: [],
  props: [stage, toilets, campsite, truck, bunting, festivalGags],
  crowd: {
    archetypeWeights: { average: 7, stocky: 2.5, tall_lanky: 2, elderly: 0.6, child: 0.5 },
    wardrobe: {
      tops: ['#A95B69', '#718AA7', '#AA844D', '#356D69', '#855877', '#A79760', '#CD987B', '#516586', '#CFB5A4'],
      trousers: ['#473E50', '#685948', '#4C5A60', '#575746', '#71605E'],
      overlays: ['bucketHat', 'wellies', 'poncho', 'sunglasses', 'lanyard'],
      overlayRate: 0.68,
    },
    heldProps: ['pint', 'campChair', 'backpack'],
    camouflage: { rate: 0.015, colours: ['white', 'red', 'yellow'] },
  },
  queues: [],
  rings: [{ centre: unproject(1550, 715), count: 108, rmin: 195, rmax: 470, poses: ['gesture', 'phone', 'stand'] }],
  microStories,
  microStoryCount: 48,
  clusters: { count: 44, per: 6 },
  strays: 480,
  targetPlacement: {
    primary: unproject(2988, 1851),
    bonus: { 'bird-wing-wave': unproject(698, 1896), 'bird-parakeet': unproject(1875, 1054), 'bird-showoff': unproject(3653, 2114) },
    decoys: {},
  },
  visuals: {
    drawOccluder(g, x, y) {
      // A crate of paper cups partly covers the winged mascot, next to the toilet queues.
      g.poly([x + 42,y - 28, x + 97,y - 19, x + 101,y + 13, x + 48,y + 9]).fill(0xb58c60).stroke(OUTLINE);
      g.poly([x + 97,y - 19, x + 122,y - 32, x + 123,y, x + 101,y + 13]).fill(0x8f694e).stroke(OUTLINE);
      for (let i = 0; i < 5; i++) {
        g.ellipse(x + 50 + i * 12, y - 24 + (i % 2) * 4, 7, 4).fill(i % 2 ? WHITE : RED).stroke(DETAIL);
        line(g, x + 49 + i * 10, y - 13, x + 53 + i * 10, y + 5);
      }
    },
    drawBonus(id, g) {
      if (id === 'welly') {
        g.moveTo(-15,-17).quadraticCurveTo(-7,-21, 4,-16).lineTo(2,0)
          .quadraticCurveTo(8,5, 16,4).quadraticCurveTo(23,7, 20,15).lineTo(-14,14)
          .closePath().fill(0x697b46).stroke(OUTLINE);
        line(g, -12, -13, 1, -12); line(g, -12, 10, 17, 11);
      } else if (id === 'phone') {
        g.poly([-12,-15, 11,-9, 12,16, -13,11]).fill(0x4b475b).stroke(OUTLINE);
        g.poly([-9,-10, 8,-6, 8,11, -9,8]).fill(0x9aafb1).stroke(DETAIL);
        line(g, -5, -7, -1, 1);
      } else {
        g.poly([-12,-6, 9,-7, 17,8, -10,13]).fill(0xe7dfcf).stroke(DETAIL);
        g.roundRect(-14,-9, 22,16, 5).fill(WHITE).stroke(OUTLINE);
        g.ellipse(8,-1, 6,8).fill(0xe3dccb).stroke(DETAIL);
        g.ellipse(8,-1, 2.7,4).fill(0x90765f).stroke(DETAIL);
      }
    },
    drawDecoy() {},
  },
});
