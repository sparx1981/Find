import { floorBoundary, rectangleFootprint } from '../engine/spatial';
import type { Graphics } from 'pixi.js';
import { pick } from '../engine/common';
import { depth, INK, INNER, LW, isoBox, lit, P, shadowOval, unproject } from '../engine/iso';
import { drawPlant } from './props';
import type { PaintCtx, SceneBlueprint } from './schema';
import type { CharacterExpression, CharacterGaze, PoseKind } from '../engine/characters/director';

const WORLD = { width: 4096, height: 2732 };
const ink = { color: INK, width: LW, join: 'round' } as const;
const detail = { ...ink, width: INNER };
const scarlet = 0xb74852, pine = 0x537775, cream = 0xf5e2b8;

function furniture(ctx: PaintCtx, x: number, y: number, width: number, length: number, paint: (g: Graphics, u: number, v: number) => void) {
  const { u, v } = unproject(x, y);
  const u0 = u - width / 2, v0 = v - length / 2;
  ctx.obstacle(rectangleFootprint({ u0, v0, u1: u + width / 2, v1: v + length / 2 }));
  ctx.prop(depth(u, v) + (width + length) / 2, (g) => paint(g, u0, v0));
}

function placeSetting(g: Graphics, x: number, y: number, color: number) {
  g.ellipse(x, y, 22, 12).fill(cream).stroke(detail);
  g.ellipse(x, y, 16, 8).stroke(detail);
  g.ellipse(x - 2, y + 1, 7, 4).fill(color).stroke(detail);
  g.moveTo(x + 25, y - 9).lineTo(x + 25, y + 8).stroke(detail);
  g.roundRect(x - 27, y - 10, 5, 15, 2).fill(0xe5c2a0).stroke(detail);
}

function present(g: Graphics, u: number, v: number, size: number, color: number) {
  isoBox(g, u, v, size, size * 0.85, size * 0.62, lit(color));
  const a = P(u + size * 0.5, v, size * 0.62), b = P(u + size * 0.5, v + size * 0.85, size * 0.62);
  const c = P(u, v + size * 0.43, size * 0.62), d = P(u + size, v + size * 0.43, size * 0.62);
  g.moveTo(a.x, a.y).lineTo(b.x, b.y).moveTo(c.x, c.y).lineTo(d.x, d.y)
    .stroke({ width: 4, color: cream, cap: 'round' });
}

function tree(g: Graphics, x: number, y: number, scale = 1) {
  shadowOval(g, x, y + 8, 85 * scale);
  g.rect(x - 13 * scale, y - 55 * scale, 26 * scale, 58 * scale).fill(0x886044).stroke(ink);
  for (let i = 0; i < 5; i++) {
    const cy = y - (40 + i * 43) * scale, w = (135 - i * 22) * scale;
    g.moveTo(x, cy - 126 * scale).quadraticCurveTo(x + w * 0.45, cy - 48 * scale, x + w, cy - 4)
      .quadraticCurveTo(x + w * 0.3, cy + 20 * scale, x, cy + 7 * scale)
      .quadraticCurveTo(x - w * 0.6, cy + 19 * scale, x - w, cy + 1)
      .quadraticCurveTo(x - w * 0.45, cy - 51 * scale, x, cy - 126 * scale)
      .fill(i % 2 ? 0x557656 : 0x678768).stroke(ink);
    for (let n = -2; n <= 2; n++) {
      g.circle(x + (n * w) / 3, cy - (12 + Math.abs(n) * 4) * scale, 7 * scale)
        .fill([0xffffff, 0xe63946, 0xffd166][(n + i + 3) % 3]).stroke(detail);
    }
  }
  g.star(x, y - 334 * scale, 5, 15 * scale, 8 * scale).fill(0xffd166).stroke(ink);
}

function rooms(ctx: PaintCtx) {
  furniture(ctx, 2020, 971, 520, 245, (g, u, v) => {
    isoBox(g, u, v, 520, 245, 82, lit(0x9f575a));
    isoBox(g, u + 18, v + 18, 484, 209, 3, lit(0xceb98e), 82);
    for (let i = 0; i < 9; i++) for (const offset of [36, 119, 207]) {
      const p = P(u + 36 + i * 54, v + offset, 86);
      placeSetting(g, p.x, p.y, i % 2 ? scarlet : pine);
    }
    for (const offset of [130, 252, 380]) {
      const p = P(u + offset, v + 119, 94);
      g.ellipse(p.x, p.y, 29, 13).fill(0x97634c).stroke(ink);
      for (let i = -1; i <= 1; i++) g.ellipse(p.x + i * 13, p.y - 3, 8, 5).fill(0xc99a59).stroke(detail);
    }
  });
  for (const [x, y] of [[2540, 1270], [1760, 1160], [2400, 1050], [1830, 810]]) {
    furniture(ctx, x, y, 90, 80, (g, u, v) => {
      isoBox(g, u, v, 90, 80, 32, lit(0x956d55));
      isoBox(g, u, v, 90, 12, 55, lit(0x9d6e50), 32);
    });
  }
  for (const [x, y] of [[2970, 750], [3210, 900], [3450, 1050]]) {
    furniture(ctx, x, y, 250, 145, (g, u, v) => {
      isoBox(g, u, v, 250, 145, 92, lit(pine));
      isoBox(g, u - 4, v - 3, 258, 151, 12, lit(0xdac6a5), 92);
      for (let i = 0; i < 4; i++) {
        const p = P(u + 32 + i * 61, v + 60, 105);
        placeSetting(g, p.x, p.y, 0x86734e);
      }
    });
  }
  for (const [x, y] of [[710, 1090], [1060, 1260], [920, 1690], [730, 1890]]) {
    furniture(ctx, x, y, 220, 138, (g, u, v) => {
      isoBox(g, u, v, 220, 138, 48, lit(pine));
      isoBox(g, u, v, 220, 25, 76, lit(pine), 48);
      for (let i = 0; i < 3; i++) isoBox(g, u + 12 + 68 * i, v + 37, 59, 66, 12, lit(i % 2 ? 0xe0b080 : 0xb75d67), 48);
    });
  }
  furniture(ctx, 1040, 765, 140, 130, (g) => tree(g, 1040, 765));
  furniture(ctx, 3140, 1800, 115, 110, (g) => tree(g, 3140, 1800, 0.74));

  const colors = [0x9e5254, 0x749283, 0xb98a58, 0xb89ba5, 0xcac0a6];
  for (const [cx, cy] of [[1090, 835], [510, 1550], [2840, 1830], [3430, 2040], [1750, 2340], [2690, 2500]]) {
    for (let i = 0; i < 12; i++) {
      const x = cx + (ctx.r() - 0.5) * 260, y = cy + (ctx.r() - 0.5) * 170;
      const { u, v } = unproject(x, y);
      if (!ctx.isWalkable(u, v) || !ctx.clear(x, y - 30, 45)) continue;
      const size = 27 + ctx.r() * 48, color = pick(ctx.r, colors);
      const a = u - size / 2, b = v - size * 0.425;
      ctx.floorProp({ u0: a, v0: b, u1: u + size / 2, v1: v + size * 0.425 }, (g) => present(g, a, b, size, color));
    }
  }
}

function vignettes(ctx: PaintCtx) {
  const group = (x: number, y: number, people: [number, number, PoseKind, CharacterExpression, CharacterGaze, boolean][]) => {
    for (const [dx, dy, pose, expression, gaze, flip] of people) {
      ctx.crowdChar(x + dx, y + dy, { poses: [pose], modes: ['F'], archetype: 'average', expression, gaze, flip });
    }
  };
  const stageProp = (x: number, y: number, paint: (g: Graphics) => void) => {
    const { u, v } = unproject(x, y);
    ctx.prop(depth(u, v), paint);
  };

  // One guest angles the scorched turkey away. Another frantically adds garnish.
  group(3180, 1180, [[-82, 0, 'carry', 'focused', 'down', false], [54, -17, 'gesture', 'surprised', 'down', true], [110, 25, 'phone', 'amused', 'ahead', true]]);
  stageProp(3180, 1180, (g) => {
    g.ellipse(3180, 1150, 49, 19).fill(cream).stroke(ink);
    g.ellipse(3180, 1145, 31, 14).fill(0x433738).stroke(ink);
    g.ellipse(3183, 1149, 16, 7).fill(0x5d4c3e).stroke(detail);
    for (let i = 0; i < 5; i++) g.ellipse(3151 + i * 14, 1159, 6, 3).fill(0x7c9758).stroke(detail);
    g.moveTo(3170, 1130).quadraticCurveTo(3159, 1119, 3170, 1107).moveTo(3189, 1126).quadraticCurveTo(3178, 1118, 3194, 1104).stroke(detail);
  });

  // The couple under the mistletoe look up as a relative walks in.
  group(1400, 1750, [[-27, 0, 'lean', 'surprised', 'ahead', false], [25, -5, 'lean', 'surprised', 'back', true], [128, 23, 'gesture', 'amused', 'ahead', true]]);
  stageProp(1400, 1730, (g) => {
    g.moveTo(1403, 1542).lineTo(1400, 1587).stroke(detail);
    for (const dx of [-12, 0, 12]) g.ellipse(1400 + dx, 1591, 9, 5).fill(pine).stroke(detail);
    g.circle(1400, 1593, 4).fill(0xffffff).stroke(detail);
  });

  // An aunt pours a private top-up beside a stack of presents.
  group(2350, 2220, [[-59, -4, 'gesture', 'focused', 'down', false], [91, 31, 'stand', 'smile', 'ahead', true]]);
  stageProp(2350, 2216, (g) => {
    const { u, v } = unproject(2369, 2239);
    present(g, u, v, 88, scarlet);
    present(g, u + 9, v + 7, 52, pine);
    g.poly([2330,2134, 2364,2149, 2362,2161, 2325,2148]).fill(0x8e6057).stroke(ink);
    g.moveTo(2363, 2156).quadraticCurveTo(2370, 2159, 2365, 2174).stroke({ width: 2.5, color: 0x9a5b40 });
    g.poly([2358,2174, 2374,2174, 2371,2191, 2361,2191]).fill(cream).stroke(ink);
  });
}

function floorDetail(ctx: PaintCtx) {
  for (let i = 0; i < 260; i++) {
    const u = 100 + ctx.r() * 4300, v = 100 + ctx.r() * 4350, p = P(u, v);
    if (p.x < 0 || p.x > ctx.W || p.y < 220 || p.y > ctx.H || !ctx.clear(p.x, p.y, 15)) continue;
    const c = pick(ctx.r, [0x995857, 0xc79253, 0x607e73, 0xded3af]);
    ctx.prop(depth(u, v) - 25, (inked) => {
      inked.poly([p.x - 8,p.y, p.x + 1,p.y - 6, p.x + 11,p.y + 1, p.x + 2,p.y + 6]).fill(c).stroke(detail);
    });
  }
}

export const christmasBlueprint = (): SceneBlueprint => ({
  id: 'christmas', targetTint: 0xffefdc,
  environmentMode: 'walled',
  world: WORLD,
  style: {},
  shadowTint: (x) => x < 1250 ? 0xbd847b : x > 2860 ? 0xc5c0a5 : 0xbb956d,
  walkablePolygon: floorBoundary(4096, 2732, 60),
  floorZones: [
    { rect: { u0: 160, u1: 2180, v0: 1280, v1: 5200 }, tile: 'rug', colors: [0xbd847b, 0xc48d81], accent: 0xcf9f90 },
    { rect: { u0: 2070, u1: 4770, v0: 60, v1: 1200 }, tile: 'checker', colors: [0xd0c7aa, 0xa6afa2] },
    { rect: { u0: 2760, u1: 4650, v0: 2240, v1: 4800 }, tile: 'tufts', colors: [0xbe9e78, 0xc7a482] },
    { tile: 'plain', colors: [0xc39d76, 0xb99067] },
  ],
  walls: [
    { plane: 'A', at: 60, from: 60, to: 3800, height: 335, face: 0xc98480, base: 0xe9c9a3, cap: true },
    { plane: 'B', at: 60, from: 60, to: 3800, height: 335, face: 0x82978c, base: 0xe9c9a3, cap: true },
  ],
  landmarks: [],
  props: [rooms, vignettes],
  decor: floorDetail,
  crowd: {
    archetypeWeights: { average: 7, stocky: 2, tall_lanky: 1.2, elderly: 1.2, child: 0.45 },
    wardrobe: {
      tops: ['#9E535C', '#C08D5F', '#6A826E', '#78607D', '#6E839C', '#BA795D', '#D8BDA4'],
      trousers: ['#534751', '#696152', '#414E5D', '#574D52'],
    },
    heldProps: ['coffee', 'phone', 'carry'],
    camouflage: { rate: 0.025, colours: ['white', 'red', 'yellow'] },
  },
  microStories: [{ id: 'family-catch-up', members: [{ du: -35, dv: 25, pose: 'gesture' }, { du: 38, dv: -12, pose: 'stand' }] }],
  microStoryCount: 30,
  strays: 480,
  clusters: { count: 50, per: 5 },
  rings: [],
  queues: [],
  targetPlacement: {
    primary: unproject(2700, 1510),
    bonus: {
      'bird-jackdaw': unproject(800, 1470),
      'bird-woodpigeon': unproject(1750, 2505),
      'bird-starling': unproject(3280, 1350),
    },
    decoys: {},
  },
  visuals: {
    drawBonus() {},
    drawDecoy() {},
    drawOccluder(g, x, y) { drawPlant(g, x + 38, y + 12, 0.69); },
  },
});
