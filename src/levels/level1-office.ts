import { Container, Graphics } from 'pixi.js';
import { pick, label, seeded, type LiveVisuals, type Rnd } from '../engine/common';
import { INK, INNER, LW, P, depth, hash, inkLine, inkLineTo, inkPath, isoBox, isoFloor, lit, shade, shadowOval, unproject, wallQuad, type Shades } from '../engine/iso';
import { actionMark } from '../engine/marks';
import { drawLeaf, leafCluster } from '../engine/foliage';
import { charSpec, POSE_SETS } from '../engine/characters/director';
import { liveChar } from '../engine/characters/live';
import { DEFAULT_STYLE } from '../engine/style';
import { drawPlant } from './props';
import type { PaintCtx, Rect, SceneBlueprint } from './schema';

/**
 * Level 1: Monday Morning All-Hands, a pure SceneBlueprint (data + office painters).
 * Everything generic (floor tiling, walls, crowd director, density pass, tile baking) lives in src/engine/.
 * Floor axes: u -> down-right, v -> down-left. Back walls: A (v = WALL, spans u) and B (u = WALL, spans v).
 */
const WALL = 60;
const WALL_H = 420;
const stroke = { width: LW, color: INK, join: 'round', cap: 'round' } as const;

interface Item { k: number; draw: (g: Graphics) => void }
type Sink = { push: (it: Item) => void };
const sinkOf = (ctx: PaintCtx): Sink => ({ push: (it) => ctx.prop(it.k, it.draw) });

const COUNTER: Shades = { top: 0xeee8dc, left: 0x8f9aa8, right: 0x717c8a };
const WOOD: Shades = { top: 0xf5a54e, left: 0xdf7f2a, right: 0xb35f1c };

const inside = (u: number, v: number, r: Rect, pad = 0) => u > r.u0 - pad && u < r.u1 + pad && v > r.v0 - pad && v < r.v1 + pad;
const onScreen = (x: number, y: number, W: number, H: number, m = 60) => x > -m && x < W + m && y > -m && y < H + m;

const KITCHEN: Rect = { u0: 560, v0: 0, u1: 1620, v1: 520 };
const MEETING: Rect = { u0: 60, v0: 400, u1: 960, v1: 1400 };
const LOUNGE: Rect = { u0: 1950, v0: 260, u1: 3150, v1: 1750 };
const KITCHEN_FLOOR: Rect = { u0: 400, v0: 0, u1: 1700, v1: 760 };
const PRINT_FLOOR: Rect = { u0: 2000, v0: 740, u1: 2520, v1: 1200 };


/* ---------------- backdrop, decor ---------------- */

function drawSkyline(g: Graphics, W: number, r: Rnd) {
  g.rect(0, 0, W, 1300).fill(0xbfe3f5);
  for (const [cx, cy, rx] of [[500, 140, 150], [1500, 330, 190], [2600, 90, 160], [3500, 250, 200], [3950, 560, 130], [250, 560, 140]] as const) {
    g.ellipse(cx, cy, rx, rx * 0.36).fill(0xffffff).stroke(stroke);
    g.ellipse(cx + rx * 0.45, cy - rx * 0.18, rx * 0.55, rx * 0.3).fill(0xffffff).stroke(stroke);
  }
  const cols = [0x9fb3c8, 0x8fa3ba, 0xb4c3d3, 0x7f93aa, 0xc6b4a0];
  for (let x = -40; x < W; x += 110 + r() * 80) {
    const h = 200 + r() * 520, w = 120 + r() * 90, y = 1000 - h;
    g.roundRect(x, y, w, h, 6).fill(pick(r, cols)).stroke(stroke);
    for (let wy = y + 24; wy < 990; wy += 44) for (let wx = x + 14; wx < x + w - 24; wx += 34) g.rect(wx, wy, 16, 22).fill(r() < 0.3 ? 0xfde68a : 0xdbe8f3).stroke({ width: INNER, color: INK, join: 'round' });
  }
}

function drawLitter(g: Graphics, W: number, H: number, r: Rnd, clear: PaintCtx['clear']) {
  for (let i = 0; i < 520; i++) {
    const x = r() * W, y = 330 + r() * (H - 330);
    const { u, v } = unproject(x, y);
    if (u < WALL + 40 || v < WALL + 40 || !clear(x, y, 50)) continue;
    const k = Math.floor(r() * 6);
    if (k === 0) g.circle(x, y, 8).fill(0xffffff).stroke({ width: INNER, color: INK, join: 'round' }); // paper ball
    else if (k === 1) g.roundRect(x, y - 14, 15, 18, 3).fill(0xfef3c7).stroke({ width: INNER, color: INK, join: 'round' }); // cup
    else if (k === 2) g.ellipse(x, y, 26, 9).fill({ color: 0x8b5a2b, alpha: 0.5 }).stroke({ width: INNER, color: INK, join: 'round', alpha: 0.7 }); // spill
    else if (k === 3) g.rect(x, y, 12, 7).fill(pick(r, [0xef4444, 0xfacc15, 0x22c55e, 0x3b82f6, 0xec4899])).stroke({ width: INNER, color: INK, join: 'round' }); // confetti
    else if (k === 4) g.moveTo(x, y).quadraticCurveTo(x + 14, y + 12, x + 30, y).stroke({ width: LW, color: INK, join: 'round', cap: 'round' }); // cable
    else { g.ellipse(x, y, 8, 4).fill(0x6b7280).stroke({ width: INNER, color: INK }); g.ellipse(x + 14, y + 6, 8, 4).fill(0x6b7280).stroke({ width: INNER, color: INK }); } // footprints
  }
}

/** Tiny (about 40px) scenes inside the windows, built from the engine's character system. */
function vignette(ctx: PaintCtx, g: Graphics, x: number, y: number, kind: number) {
  const ground = y + 26;
  g.rect(x - 70, ground, 140, 6).fill(0x8b6f47).stroke({ width: INNER, color: INK, join: 'round' });
  const mini = (dx: number, dy: number, scale: number, poses: ('stand' | 'gesture' | 'carry' | 'sit')[]) => ctx.miniChar(ctx.ground, x + dx, ground + dy, scale, { poses, modes: ['F'] });
  switch (kind % 5) {
    case 0: mini(-22, 0, 0.3, ['gesture']); mini(24, 0, 0.3, ['gesture']); break; // neighbours waving
    case 1: mini(-16, 0, 0.3, ['stand']); g.roundRect(x + 4, ground - 18, 22, 18, 3).fill(0xc2410c).stroke({ width: INNER, color: INK, join: 'round' }); drawLeaf(g, x + 15, ground - 16, 22, 6, -Math.PI / 2, 0x22c55e); drawLeaf(g, x + 15, ground - 16, 18, 6, -Math.PI / 2 - 0.7, 0x16a34a); break; // watering plants
    case 2: mini(-12, 0, 0.3, ['carry']); mini(14, 0, 0.3, ['carry']); break; // slow dance
    case 3: g.ellipse(x, ground - 12, 18, 12).fill(0xf59e0b).stroke({ width: INNER, color: INK, join: 'round' }); g.circle(x + 16, ground - 20, 8).fill(0xf59e0b).stroke({ width: INNER, color: INK, join: 'round' }); g.poly([x + 11, ground - 26, x + 14, ground - 34, x + 17, ground - 27]).fill(0xf59e0b).stroke({ width: INNER, color: INK, join: 'round' }); mini(-30, 0, 0.3, ['gesture']); break; // cat + owner
    default: g.rect(x - 22, ground - 16, 44, 16).fill(0xd6a45f).stroke({ width: INNER, color: INK, join: 'round' }); for (let k = 0; k < 3; k++) mini(-30 + k * 30, -16, 0.26, ['sit']); break; // tiny meeting
  }
}

function backdrop(ctx: PaintCtx) {
  const g = new Graphics();
  ctx.backdrop.addChild(g);
  drawSkyline(g, ctx.W, ctx.r);
  for (let i = 0; i < 16; i++) ctx.miniChar(ctx.backdrop, 100 + ctx.r() * 3900, 260 + ctx.r() * 520, 0.3, { poses: ['gesture'], modes: ['F'] }); // tiny waving neighbours
}

/** Wall furniture and windows (walls themselves, wainscot, caps and pillars come from the blueprint's wall specs). */
function decor(ctx: PaintCtx) {
  const g = new Graphics();
  ctx.ground.addChild(g);
  const { r } = ctx;
  wallQuad(g, 'A', WALL, WALL, 3800, 396, 416, 0x9ca3af); wallQuad(g, 'B', WALL, WALL, 3800, 396, 416, shade(0x9ca3af, 0.8)); // ceiling pipes
  for (let u = 200; u < 3800; u += 360) { wallQuad(g, 'A', WALL, u, u + 20, 380, 420, 0x6b7280); wallQuad(g, 'B', WALL, u, u + 20, 380, 420, shade(0x6b7280, 0.8)); } // pipe brackets
  for (let u = 600; u < 1420; u += 164) wallQuad(g, 'A', WALL, u, u + 164, 215, 345, 0xe7e5e4); // kitchen upper cabinets
  wallQuad(g, 'B', WALL, 520, 1040, 150, 400, 0xffffff); // presentation screen
  for (let i = 0; i < 5; i++) wallQuad(g, 'B', WALL, 600 + i * 90, 660 + i * 90, 170, 200 + (i % 3) * 55 + (i * 17) % 60, pick(r, [0xf87171, 0x60a5fa, 0xfacc15, 0x34d399]));
  const wins: { plane: 'A' | 'B'; a: number; w: number; fill: number }[] = [
    { plane: 'B', a: 1060, w: 360, fill: 0xfde68a }, { plane: 'B', a: 1470, w: 360, fill: 0xbae6fd }, { plane: 'B', a: 1880, w: 360, fill: 0xfbcfe8 },
    { plane: 'B', a: 2290, w: 360, fill: 0xd9f99d }, { plane: 'A', a: 2150, w: 300, fill: 0xfed7aa },
  ];
  wins.forEach((w, i) => {
    wallQuad(g, w.plane, WALL, w.a - 10, w.a + w.w + 10, 110, 130, 0xa8a29e); // sill
    wallQuad(g, w.plane, WALL, w.a, w.a + w.w, 130, 370, w.fill);
    wallQuad(g, w.plane, WALL, w.a + w.w / 2 - 3, w.a + w.w / 2 + 3, 130, 370, 0x78716c, 1, false);
    const c = w.plane === 'B' ? P(WALL, w.a + w.w / 2, 190) : P(w.a + w.w / 2, WALL, 190);
    vignette(ctx, g, c.x, c.y, i);
  });
  drawLitter(g, ctx.W, ctx.H, ctx.r, ctx.clear);
}

/* ---------------- entities ---------------- */

function chair(g: Graphics, x: number, y: number) {
  shadowOval(g, x, y + 4, 36);
  g.ellipse(x, y - 14, 30, 24).fill(0x475569).stroke(stroke);
}

function seatedAt(ctx: PaintCtx, items: Sink, u: number, v: number, sleeper: boolean) {
  void sleeper;
  const f = P(u, v);
  items.push({ k: depth(u, v) - 1, draw: (g) => chair(g, f.x, f.y) });
  ctx.crowdChar(f.x, f.y + 16, { poses: ['sit'], modes: ['F', 'P'] }, depth(u, v));
}

function deskAt(items: Sink, u0: number, v0: number, r: Rnd) {
  const sx = P(u0 + 130, v0 + 55);
  items.push({
    k: depth(u0 + 260, v0 + 110),
    draw: (g) => {
      shadowOval(g, sx.x + 10, sx.y + 16, 190);
      isoBox(g, u0, v0, 260, 110, 74, WOOD);
      const top = (u: number, v: number) => P(u, v, 74);
      for (let k = 1; k <= 4; k++) { const a = top(u0 + 12, v0 + k * 20), b = top(u0 + 248, v0 + k * 20 + (k % 2 ? 3 : -3)); inkLine(g, a.x, a.y, b.x, b.y); g.stroke({ width: INNER, color: INK, alpha: 0.28, join: 'round', cap: 'round' }); } // woodgrain
      for (const du of [70, 150]) { const a = P(u0 + du, v0 + 110, 6), b = P(u0 + du, v0 + 110, 68); inkLine(g, a.x, a.y, b.x, b.y); g.stroke({ width: INNER, color: INK, join: 'round', cap: 'round' }); } // drawer seams
      for (const du of [35, 110, 205]) { const h = P(u0 + du, v0 + 110, 40); g.roundRect(h.x - 8, h.y - 2, 16, 4, 2).fill(0xe5e7eb).stroke({ width: INNER, color: INK, join: 'round' }); } // handles
      const ring = top(u0 + 205, v0 + 78); g.ellipse(ring.x, ring.y, 9, 5).stroke({ width: INNER, color: 0x6b3f1d, alpha: 0.7 }); // coffee ring
      // dual angled monitors (seen from behind), keyboard, mug and a folder stack
      isoBox(g, u0 + 62, v0 + 18, 56, 10, 50, lit(0x4b5563), 74); isoBox(g, u0 + 126, v0 + 26, 56, 10, 46, lit(0x4b5563), 74);
      isoBox(g, u0 + 88, v0 + 64, 80, 24, 4, lit(0x9ca3af), 74);
      isoBox(g, u0 + 214, v0 + 60, 18, 18, 20, lit(pick(r, [0xe63946, 0xffffff, 0xffd166, 0x7dd3fc])), 74);
      for (let i = 0; i < 3; i++) isoBox(g, u0 + 20, v0 + 62 + i * 3, 46, 30, 6, lit(pick(r, [0xfde047, 0x86efac, 0xf9a8d4, 0x93c5fd])), 74 + i * 6);
    },
  });
}

/* ---------------- landmarks ---------------- */

/** Oversized props (3-5x a person) in floor coordinates; desks and crowd keep clear of them. */
const LANDMARKS: Rect[] = [
  { u0: 880, v0: 1600, u1: 1320, v1: 1760 },   // giant stapler (Town Hall arena)
  { u0: 1140, v0: 1100, u1: 1360, v1: 1260 },  // birthday cake (Town Hall arena)
  { u0: 2150, v0: 2780, u1: 2450, v1: 3020 },  // giant potted tree
  { u0: 3000, v0: 2300, u1: 3250, v1: 2520 },  // giant water cooler
  { u0: 2600, v0: 2120, u1: 2820, v1: 2320 },  // giant filing-cabinet tower
  { u0: 1480, v0: 3250, u1: 2040, v1: 3360 },  // video wall
];
/** Town Hall arena centre (floor coords): glass meeting room + cake + giant stapler, ringed by spectators. */
const ARENA = { u: 1150, v: 1400 };

function landmarkItems(items: Sink, r: Rnd) {
  // giant stapler (arena): body, arm, anvil plate, staple strip
  items.push({ k: depth(1320, 1760), draw: (g) => { const b = P(1100, 1680); shadowOval(g, b.x, b.y + 24, 330); isoBox(g, 880, 1600, 440, 160, 64, lit(0xdc2626)); isoBox(g, 910, 1620, 360, 120, 56, lit(0xb91c1c), 64); isoBox(g, 1230, 1606, 80, 148, 12, lit(0xcbd5e1), 64); for (let i = 0; i < 5; i++) isoBox(g, 960 + i * 60, 1740, 36, 8, 14, lit(0x9ca3af), 4); for (let i = 0; i < 4; i++) { const a = P(950 + i * 80, 1720, 64); inkLine(g, a.x, a.y, a.x + 22, a.y - 8); g.stroke({ width: INNER, color: INK, join: 'round', cap: 'round' }); } // arm seams
    for (let i = 0; i < 9; i++) { const q = P(930 + i * 42, 1760, 22); for (const [w, col] of [[3, 0xcbd5e1], [INNER, INK]] as const) { g.moveTo(q.x - 9, q.y); inkLineTo(g, q.x - 9, q.y, q.x - 9, q.y - 13); inkLineTo(g, q.x - 9, q.y - 13, q.x + 9, q.y - 13); inkLineTo(g, q.x + 9, q.y - 13, q.x + 9, q.y); g.stroke({ width: w, color: col, join: 'round', cap: 'round' }); } } // metallic staples sticking out
    const st = P(1040, 1640, 124); g.poly([st.x - 44, st.y - 10, st.x + 44, st.y - 14, st.x + 44, st.y + 12, st.x - 44, st.y + 16]).fill(0xfacc15).stroke({ width: INNER + 0.5, color: INK, join: 'round' }); for (let k = 0; k < 3; k++) { inkLine(g, st.x - 30, st.y - 5 + k * 7, st.x + 30 - k * 8, st.y - 7 + k * 7); g.stroke({ width: 1.2, color: INK, join: 'round', cap: 'round' }); } g.circle(st.x - 34, st.y + 1, 5).fill(0xe63946).stroke({ width: 1.2, color: INK }); // brand stamp
    const pj = P(1290, 1700, 58); g.poly([pj.x - 4, pj.y + 6, pj.x + 6, pj.y - 26, pj.x + 22, pj.y - 12, pj.x + 30, pj.y - 34, pj.x + 44, pj.y - 6, pj.x + 52, pj.y - 20, pj.x + 54, pj.y + 12]).fill(0xffffff).stroke({ width: INNER + 0.5, color: INK, join: 'round' }); inkLine(g, pj.x + 8, pj.y - 12, pj.x + 40, pj.y); g.stroke({ width: 1.2, color: INK, alpha: 0.6, cap: 'round' }); } }); // paper jam
  // birthday cake (arena)
  items.push({ k: depth(1360, 1260), draw: (g) => { const b = P(1250, 1180); shadowOval(g, b.x, b.y + 14, 150); isoBox(g, 1140, 1100, 220, 160, 60, lit(0xf9a8d4)); isoBox(g, 1190, 1130, 120, 100, 55, lit(0xfef3c7), 60); for (let i = 0; i < 6; i++) { const p = P(1200 + i * 20, 1140 + (i % 2) * 40, 118); g.rect(p.x - 3, p.y - 22, 6, 24).fill(0x38bdf8).stroke({ width: INNER, color: INK }); g.poly([p.x, p.y - 40, p.x + 6, p.y - 24, p.x - 6, p.y - 24]).fill(0xf97316).stroke({ width: INNER, color: INK, join: 'round' }); } for (let i = 0; i < 6; i++) { const a = P(1146 + i * 36, 1260, 30); g.circle(a.x, a.y, 7).fill(0xffffff).stroke({ width: INNER, color: INK }); } } });
  // giant potted tree
  items.push({ k: depth(2450, 3020), draw: (g) => {
    const b = P(2300, 2900); shadowOval(g, b.x, b.y + 30, 260);
    isoBox(g, 2170, 2790, 260, 220, 110, lit(0xc2410c)); isoBox(g, 2270, 2870, 60, 60, 330, lit(0x92400e), 110);
    for (let i = 0; i < 4; i++) { const a = P(2280 + i * 14, 2930, 150 + i * 60); g.moveTo(a.x - 10, a.y).quadraticCurveTo(a.x - 4, a.y - 12, a.x - 12, a.y - 26).stroke({ width: INNER, color: INK, join: 'round', cap: 'round' }); } // bark grain
    const c0 = P(2300, 2900, 460);
    leafCluster(g, c0.x, c0.y, 250, 34, 11); leafCluster(g, c0.x - 130, c0.y + 50, 170, 20, 12); leafCluster(g, c0.x + 140, c0.y + 40, 170, 20, 13);
    for (let i = 0; i < 9; i++) { const a = r() * Math.PI * 2, d = 60 + r() * 150; g.circle(c0.x + Math.cos(a) * d, c0.y + Math.sin(a) * d * 0.6, 14).fill(pick(r, [0xe63946, 0xffd166, 0xf472b6])).stroke(stroke); }
  } });
  // giant water cooler: vented base + warning sticker
  items.push({ k: depth(3250, 2520), draw: (g) => {
    const b = P(3120, 2410); shadowOval(g, b.x, b.y + 20, 170);
    isoBox(g, 3040, 2330, 180, 160, 200, lit(0xe0f2fe)); isoBox(g, 3100, 2380, 60, 60, 70, lit(0x38bdf8), 200);
    for (let i = 0; i < 6; i++) { const a = P(3060, 2490, 20 + i * 12), c2 = P(3200, 2490, 20 + i * 12); inkLine(g, a.x, a.y, c2.x, c2.y); g.stroke({ width: INNER, color: INK, alpha: 0.7, join: 'round', cap: 'round' }); } // vents
    const w = P(3220, 2410, 150); g.poly([w.x, w.y - 22, w.x + 18, w.y + 10, w.x - 18, w.y + 10]).fill(0xfacc15).stroke({ width: INNER + 0.5, color: INK, join: 'round' }); inkLine(g, w.x, w.y - 10, w.x, w.y + 1); g.stroke({ width: INNER + 0.5, color: INK, cap: 'round' }); // warning sticker
    const j = P(3130, 2410, 360); g.ellipse(j.x, j.y, 74, 100).fill(0x7dd3fc).stroke(stroke); g.ellipse(j.x - 18, j.y - 24, 18, 30).fill(0xffffff); g.moveTo(j.x - 60, j.y + 10).quadraticCurveTo(j.x, j.y + 24, j.x + 60, j.y + 10).stroke({ width: INNER, color: INK, alpha: 0.6, join: 'round', cap: 'round' });
    const t = P(3220, 2410, 130); g.circle(t.x, t.y, 12).fill(0xe63946).stroke(stroke);
  } });
  // filing-cabinet tower: pulls, labels, papers sticking out
  items.push({ k: depth(2820, 2320), draw: (g) => {
    const b = P(2710, 2220); shadowOval(g, b.x, b.y + 20, 150);
    for (let i = 0; i < 3; i++) {
      isoBox(g, 2620, 2140, 180, 160, 150, lit([0x64748b, 0x94a3b8, 0x475569][i]), i * 150);
      const d = P(2800, 2280, i * 150 + 75); g.roundRect(d.x - 30, d.y - 8, 60, 14, 5).fill(0xe2e8f0).stroke(stroke);
      const l = P(2800, 2230, i * 150 + 110); g.rect(l.x - 22, l.y - 8, 44, 16).fill(0xffffff).stroke({ width: INNER, color: INK, join: 'round' }); inkLine(g, l.x - 15, l.y, l.x + 15, l.y); g.stroke({ width: INNER, color: INK, alpha: 0.6, cap: 'round' });
      const p = P(2740 + i * 20, 2300, i * 150 + 150); g.poly([p.x, p.y, p.x + 30, p.y - 8, p.x + 36, p.y - 30, p.x + 4, p.y - 22]).fill(0xffffff).stroke({ width: INNER + 0.5, color: INK, join: 'round' }); // papers sticking out
    }
  } });
  // video wall: 3x2 video-call grid with tiny outlined workers and pets
  items.push({ k: depth(2040, 3360), draw: (g) => {
    const b = P(1760, 3300); shadowOval(g, b.x, b.y + 16, 330);
    isoBox(g, 1500, 3270, 520, 40, 330, lit(0x1f2937));
    const bgs = [0xc4b5fd, 0xfde68a, 0xa7f3d0, 0xfbcfe8, 0xbae6fd, 0xfed7aa];
    for (let c = 0; c < 3; c++) for (let rr = 0; rr < 2; rr++) {
      const u0 = 1520 + c * 165, z0 = 24 + rr * 150, i = c * 2 + rr;
      wallQuad(g, 'A', 3310, u0, u0 + 150, z0, z0 + 136, bgs[i]);
      const ctr = P(u0 + 75, 3310, z0 + 60), sk = pick(seeded(i + 40), SKIN_TONES);
      if (i % 3 === 2) { // pet: cat ears
        g.circle(ctr.x, ctr.y, 20).fill(0xf59e0b).stroke({ width: INNER + 0.5, color: INK }); g.poly([ctr.x - 18, ctr.y - 10, ctr.x - 14, ctr.y - 28, ctr.x - 4, ctr.y - 17]).fill(0xf59e0b).stroke({ width: INNER, color: INK, join: 'round' }); g.poly([ctr.x + 18, ctr.y - 10, ctr.x + 14, ctr.y - 28, ctr.x + 4, ctr.y - 17]).fill(0xf59e0b).stroke({ width: INNER, color: INK, join: 'round' });
      } else {
        g.poly([ctr.x - 30, ctr.y + 40, ctr.x - 22, ctr.y + 18, ctr.x + 22, ctr.y + 18, ctr.x + 30, ctr.y + 40]).fill(pick(seeded(i + 60), OFFICE_PALETTE)).stroke({ width: INNER + 0.5, color: INK, join: 'round' });
        g.circle(ctr.x, ctr.y, 18).fill(sk).stroke({ width: INNER + 0.5, color: INK }); g.circle(ctr.x - 6, ctr.y - 2, 2).fill(INK).circle(ctr.x + 6, ctr.y - 2, 2).fill(INK);
        g.moveTo(ctr.x - 5, ctr.y + 7).quadraticCurveTo(ctr.x, ctr.y + 11, ctr.x + 5, ctr.y + 7).stroke({ width: INNER, color: INK, cap: 'round' });
      }
    }
  } });
}

const OFFICE_PALETTE = [0xffffff, 0x93c5fd, 0xfca5a5, 0x86efac, 0xfde68a, 0xc4b5fd, 0x1f2937, 0x64748b, 0xf9a8d4, 0xfdba74];
const SKIN_TONES = [0xf5d0b0, 0xe0ac82, 0xc68642, 0x8d5524, 0xffdbac, 0x6b4423];

/** Swivel office chair: five-star base with casters, gas stem, seat and curved back. */
function swivelChair(g: Graphics, x: number, y: number, col = 0x1f2937) {
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; inkLine(g, x, y - 14, x + Math.cos(a) * 30, y - 4 + Math.sin(a) * 9); g.stroke({ width: 4, color: INK, join: 'round', cap: 'round' }); g.circle(x + Math.cos(a) * 30, y - 4 + Math.sin(a) * 9, 4).fill(0x6b7280).stroke({ width: INNER, color: INK }); }
  g.rect(x - 4, y - 50, 8, 38).fill(0x6b7280).stroke({ width: INNER, color: INK, join: 'round' });
  g.ellipse(x, y - 52, 28, 14).fill(col).stroke(stroke);
  g.roundRect(x - 24, y - 100, 48, 46, 12).fill(col).stroke(stroke);
}

/** Outlined sign mounted on a stick / stand so text never floats over heads. Drawn last (above the crowd); text added via `late`. */
function signBoard(items: Sink, late: (fn: () => void) => void, world: Container, text: string, sub: string | null, cx: number, cy: number, w: number, kind: 'wood' | 'card', foot: { x: number; y: number } | null, cords = false) {
  const h = sub ? 70 : 52, face = kind === 'wood' ? 0xc89a5b : 0xe2c08d, dark = kind === 'wood' ? 0x8a5a2b : 0xb08a52;
  items.push({ k: 1e9, draw: (g) => {
    if (foot) { for (const dx of kind === 'wood' ? [-w * 0.35, w * 0.35] : [0]) { g.moveTo(cx + dx, cy + h / 2); inkLineTo(g, cx + dx, cy + h / 2, cx + dx * 1.15, foot.y); g.stroke({ width: 6, color: dark, join: 'round', cap: 'round' }); g.moveTo(cx + dx, cy + h / 2); inkLineTo(g, cx + dx, cy + h / 2, cx + dx * 1.15, foot.y); g.stroke({ width: 2, color: INK, alpha: 0.9, join: 'round', cap: 'round' }); } }
    if (cords) for (const dx of [-w / 2 + 20, w / 2 - 20]) inkLine(g, cx + dx, cy - h / 2 - 40, cx + dx, cy - h / 2), g.stroke({ width: INNER + 0.5, color: INK, join: 'round', cap: 'round' });
    const pts = [{ x: cx - w / 2, y: cy - h / 2 }, { x: cx + w / 2, y: cy - h / 2 + 4 }, { x: cx + w / 2, y: cy + h / 2 + 4 }, { x: cx - w / 2, y: cy + h / 2 }];
    inkPath(g, pts, 1.5, 4); g.fill(face).stroke({ width: LW, color: INK, join: 'round', cap: 'round' });
    for (let k = 1; k < 4; k++) { inkLine(g, cx - w / 2 + 10, cy - h / 2 + (h / 4) * k, cx + w / 2 - 10, cy - h / 2 + (h / 4) * k + 3); g.stroke({ width: INNER, color: dark, alpha: 0.55, join: 'round', cap: 'round' }); } // grain / corrugation
    if (kind === 'card') g.poly([cx - 10, cy - h / 2 - 6, cx + 14, cy - h / 2 - 4, cx + 12, cy - h / 2 + 8, cx - 12, cy - h / 2 + 6]).fill({ color: 0xfde68a, alpha: 0.9 }).stroke({ width: INNER, color: INK, join: 'round' }); // tape
    for (const dx of [-w / 2 + 8, w / 2 - 8]) g.circle(cx + dx, cy - h / 2 + 8, 2.4).fill(0x6b7280).stroke({ width: 1, color: INK }); // screws
  } });
  late(() => { label(text, cx, cy - (sub ? 10 : 0) + 2, sub ? 24 : 26, 0x26201e, world); if (sub) label(sub, cx, cy + 18, 15, 0x4a3b2a, world); });
}

/** Mid-sized walkway clutter: swivel chairs, open boxes, paper stacks, floor plants, cable tangles. */
function clutterItems(c: PaintCtx, items: Sink, free: (u: number, v: number) => boolean, count: number) {
  const { r, W, H } = c;
  let placed = 0, guard = 0;
  while (placed < count && guard++ < count * 60) {
    const x = 80 + r() * (W - 160), y = 400 + r() * (H - 440), q = unproject(x, y);
    if (q.u < WALL + 100 || q.v < WALL + 100 || !free(q.u, q.v) || !c.clear(x, y, 80)) continue;
    const k = placed % 5, u = q.u, v = q.v, seed = Math.floor(r() * 1e9);
    items.push({ k: depth(u, v), draw: (g) => {
      const rr = seeded(seed), f = P(u, v);
      shadowOval(g, f.x, f.y + 6, 44);
      if (k === 0) { // swivel chair
        swivelChair(g, f.x, f.y, pick(rr, [0x1f2937, 0xdc2626, 0x2563eb]));
      } else if (k === 1) { // open box with flaps and paper
        isoBox(g, u - 30, v - 24, 60, 48, 36, lit(0xd9a35f));
        const a = P(u - 30, v - 24, 36), b = P(u + 30, v - 24, 36);
        g.poly([a.x, a.y, a.x - 12, a.y - 22, b.x - 12, b.y - 22, b.x, b.y]).fill(0xe6b877).stroke({ width: INNER + 0.5, color: INK, join: 'round' });
        const t = P(u, v, 40); g.rect(t.x - 12, t.y - 18, 24, 22).fill(0xffffff).stroke({ width: INNER, color: INK, join: 'round' });
      } else if (k === 2) { for (let i = 0; i < 4; i++) isoBox(g, u - 26 + (i % 2) * 4, v - 20, 52, 40, 12, lit(0xffffff), i * 12); // paper stack
      } else if (k === 3) { drawPlant(g, f.x, f.y - 40, 0.5); // floor plant
      } else { for (let i = 0; i < 3; i++) { const o = i * 14; g.moveTo(f.x - 36, f.y + o - 8).bezierCurveTo(f.x - 10, f.y + o - 30, f.x + 20, f.y + o + 14, f.x + 40, f.y + o - 6).stroke({ width: 4, color: [0x111827, 0xdc2626, 0x2563eb][i], join: 'round', cap: 'round' }); } } // cables
    } });
    placed++;
  }
}

/** Props that echo the mascot's palette (white / red / yellow) and winged silhouette, so it camouflages fairly. */
function camouflageItems(c: PaintCtx, items: Sink, free: (u: number, v: number) => boolean, count: number) {
  const { r, W, H } = c;
  let placed = 0, guard = 0;
  while (placed < count && guard++ < count * 80) {
    const x = 80 + r() * (W - 160), y = 420 + r() * (H - 460), q = unproject(x, y);
    if (q.u < WALL + 80 || q.v < WALL + 80 || !free(q.u, q.v) || !c.clear(x, y, 70)) continue;
    const k = placed % 3, air = k === 0 && placed % 2 === 0 ? 50 + r() * 70 : 0, u = q.u, v = q.v, sc = 0.8 + r() * 0.5;
    items.push({ k: depth(u, v) + (air ? 3 : 0), draw: (g) => {
      const f = P(u, v, air);
      if (k === 0) { // folded white paper airplane (wing silhouette)
        if (air) shadowOval(g, f.x + 6, f.y + air + 4, 26 * sc);
        g.poly([f.x - 40 * sc, f.y + 4, f.x + 40 * sc, f.y - 8, f.x - 8 * sc, f.y + 20 * sc]).fill(0xffffff).stroke(stroke);
        g.poly([f.x - 8 * sc, f.y + 20 * sc, f.x + 40 * sc, f.y - 8, f.x - 6 * sc, f.y - 4 * sc]).fill(0xe5e7eb).stroke(stroke);
        inkLine(g, f.x - 40 * sc, f.y + 4, f.x - 6 * sc, f.y - 4 * sc); g.stroke({ width: INNER, color: INK, join: 'round', cap: 'round' });
        g.poly([f.x - 40 * sc, f.y + 4, f.x - 46 * sc, f.y - 8 * sc, f.x - 30 * sc, f.y]).fill(0xdc2626).stroke({ width: INNER + 0.5, color: INK, join: 'round' });
      } else if (k === 1) { // red / white mug
        shadowOval(g, f.x, f.y + 6, 22 * sc);
        g.roundRect(f.x - 16 * sc, f.y - 30 * sc, 32 * sc, 34 * sc, 6).fill(placed % 2 ? 0xdc2626 : 0xffffff).stroke(stroke);
        g.rect(f.x - 16 * sc, f.y - 20 * sc, 32 * sc, 8 * sc).fill(placed % 2 ? 0xffffff : 0xdc2626);
        g.ellipse(f.x, f.y - 30 * sc, 16 * sc, 6 * sc).fill(0x6b3f1d).stroke({ width: INNER + 0.5, color: INK });
        g.circle(f.x + 20 * sc, f.y - 14 * sc, 8 * sc).stroke({ width: 4, color: INK, join: 'round' });
      } else { // yellow sticky-note burst
        shadowOval(g, f.x, f.y + 4, 26 * sc);
        for (let i = 0; i < 5; i++) { const a = -0.6 + i * 0.3; const px = f.x + Math.cos(a - 1.57) * 22 * sc, py = f.y - 10 * sc + Math.sin(a - 1.57) * 10 * sc; g.poly([px - 12 * sc, py - 12 * sc, px + 12 * sc, py - 12 * sc + a * 8, px + 12 * sc, py + 12 * sc + a * 8, px - 12 * sc, py + 12 * sc]).fill(0xfde047).stroke({ width: INNER + 0.75, color: INK, join: 'round' }); }
      }
    } });
    placed++;
  }
}

/** Large monstera leaf: heart-shaped, with notches and veins, 3.5px silhouette + 1.75px veins. */
function monstera(g: Graphics, x: number, y: number, size: number, ang: number, col: number) {
  const pts: number[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = (i / 40) * Math.PI * 2, rr = size * (0.75 + 0.25 * Math.cos(t * 2)) * (1 - 0.18 * Math.max(0, Math.sin(t - Math.PI / 2) * 0.5)) * (i % 5 === 2 ? 0.78 : 1); // notches
    const px = Math.cos(t) * rr * 0.9, py = Math.sin(t) * rr * 0.75 - rr * 0.1;
    pts.push(x + px * Math.cos(ang) - py * Math.sin(ang), y + px * Math.sin(ang) + py * Math.cos(ang));
  }
  g.poly(pts).fill(col).stroke({ width: LW, color: INK, join: 'round', cap: 'round' });
  for (let k = -3; k <= 3; k++) { const a = ang + k * 0.35 - Math.PI / 2 * 0; inkLine(g, x, y, x + Math.cos(a) * size * 0.8, y + Math.sin(a) * size * 0.65); g.stroke({ width: INNER, color: INK, alpha: 0.7, join: 'round', cap: 'round' }); }
}

function drawForeground(g: Graphics, W: number, H: number, r: Rnd) {
  const k = 1.4;
  // cut-off cubicle wall (bottom-left) with sticky notes
  isoBox(g, 1450, 3820, 560, 40, 230 * k * 0.8, lit(0x9fb7c9));
  for (let i = 0; i < 9; i++) { const u = 1470 + i * 58, z = 80 + ((i * 53) % 150); const a = P(u, 3860, z), b = P(u + 40, 3860, z), c2 = P(u + 40, 3860, z + 38), d = P(u, 3860, z + 38); g.poly([a.x, a.y, b.x, b.y, c2.x, c2.y, d.x, d.y]).fill([0xffd166, 0xf9a8d4, 0xa7f3d0, 0xbae6fd][i % 4]).stroke({ width: INNER + 0.25, color: INK, join: 'round' }); inkLine(g, a.x + 6, a.y - 12, b.x - 6, b.y - 12); g.stroke({ width: 1.2, color: INK, alpha: 0.6, cap: 'round' }); }
  // hanging cable trays with drooping cables (bottom-right)
  isoBox(g, 3000, 2800, 760, 40, 18, lit(0x64748b), 360);
  for (let i = 0; i < 6; i++) { const a = P(3040 + i * 120, 2840, 360); g.moveTo(a.x, a.y).bezierCurveTo(a.x + 10, a.y + 60, a.x - 20, a.y + 110, a.x + 6, a.y + 170 + (i % 3) * 30).stroke({ width: 5, color: [0x111827, 0xe63946, 0x2563eb][i % 3], join: 'round', cap: 'round' }); g.moveTo(a.x, a.y).bezierCurveTo(a.x + 10, a.y + 60, a.x - 20, a.y + 110, a.x + 6, a.y + 170 + (i % 3) * 30).stroke({ width: INNER, color: 0xffffff, alpha: 0.35, join: 'round', cap: 'round' }); }
  // large monstera leaves in both bottom corners
  for (const [x, y, sz, ang, col] of [[130, H - 60, 210 * k * 0.8, -0.5, 0x22a04b], [320, H - 30, 170 * k * 0.8, -1.1, 0x166534], [W - 140, H - 50, 220 * k * 0.8, Math.PI + 0.4, 0x22a04b], [W - 330, H - 20, 170 * k * 0.8, Math.PI + 1.0, 0x166534], [W - 90, H - 330, 150 * k * 0.8, Math.PI + 0.1, 0x4ade80]] as const) monstera(g, x, y, sz, ang, col);
  void r;
}

/** Ceiling-hung banner: two cords, a flat panel and printed text. */
function banner(g: Graphics, world: Container, text: string, x: number, y: number, col: number) {
  const w = Math.max(240, text.length * 17), h = 62;
  for (const dx of [-w / 2 + 20, w / 2 - 20]) inkLine(g, x + dx, 0, x + dx, y - h / 2); g.stroke({ width: INNER + 0.5, color: INK, join: 'round', cap: 'round' });
  g.poly([x - w / 2, y - h / 2, x + w / 2, y - h / 2 + 6, x + w / 2, y + h / 2 + 6, x - w / 2, y + h / 2]).fill(col).stroke({ width: LW, color: INK, join: 'round', cap: 'round' });
  label(text, x, y + 2, 26, 0x26201e, world);
}

/* ---------------- static props: kitchen, Town Hall, lounge, desks, gags ---------------- */

function paintProps(ctx: PaintCtx) {
  const items = sinkOf(ctx);
  const { W, H, r } = ctx;
  const blocked = ctx.blocked;
  const ground = new Graphics();
  ctx.ground.addChild(ground);
    // ---- kitchenette along wall A ----
    items.push({ k: depth(1400, 230), draw: (g) => {
      shadowOval(g, P(1000, 190).x, P(1000, 190).y + 10, 420);
      isoBox(g, 600, 70, 800, 160, 110, COUNTER);
      for (let i = 1; i < 8; i++) { const a = P(600 + i * 100, 230, 8), b = P(600 + i * 100, 230, 104); inkLine(g, a.x, a.y, b.x, b.y); g.stroke({ width: INNER, color: INK, join: 'round', cap: 'round' }); } // cabinet doors
      for (let i = 0; i < 8; i++) { const h = P(640 + i * 100, 230, 60); g.roundRect(h.x - 6, h.y - 2, 12, 4, 2).fill(0xe5e7eb).stroke({ width: INNER, color: INK }); }
      isoBox(g, 1000, 100, 90, 90, 60, lit(0x1f2937), 110); isoBox(g, 1010, 100, 50, 80, 36, lit(0x0f172a), 120);
      for (let i = 0; i < 6; i++) isoBox(g, 1120 + i * 40, 120, 18, 18, 22, lit(pick(r, [0xffffff, 0xe63946, 0xffd166, 0x38bdf8])), 110); // mugs
      for (const [u, v] of [[700, 180], [800, 120]] as const) { const q = P(u, v, 110); g.ellipse(q.x, q.y, 16, 7).fill({ color: 0x8b5a2b, alpha: 0.55 }).stroke({ width: INNER, color: INK, alpha: 0.7 }); } // coffee spills
    } });
    items.push({ k: depth(1570, 230), draw: (g) => { isoBox(g, 1430, 70, 140, 160, 330, lit(0xf1f5f9)); const h = P(1570, 190, 200); g.roundRect(h.x - 3, h.y - 30, 6, 60, 3).fill(0x9ca3af).stroke({ width: INNER, color: INK }); const m = P(1570, 130, 260); g.rect(m.x - 8, m.y - 8, 16, 16).fill(0xffd166).stroke({ width: INNER, color: INK, join: 'round' }); } });
    label('KITCHEN', P(1000, 40, 360).x, P(1000, 40, 360).y, 38, 0x6b5f4e, ctx.overlay);
    blocked.push({ u0: 560, v0: 0, u1: 1620, v1: 330 });

    // ---- All-Hands Town Hall: open-cutaway glass meeting room (no opaque roof) ----
    isoFloor(ground, MEETING.u0, MEETING.v0, 900, 1000, 0xc7a97e);
    for (let v = MEETING.v0 + 100; v < MEETING.v1; v += 100) { const a = P(MEETING.u0, v), b = P(MEETING.u1, v); inkLine(ground, a.x, a.y, b.x, b.y); ground.stroke({ width: INNER, color: INK, alpha: 0.35, join: 'round' }); }
    const tCu = 520, tCv = 900;
    const SEATS = 12;
    const seatA = (i: number) => (i / SEATS) * Math.PI * 2 + 0.15;
    items.push({ k: depth(tCu, tCv), draw: (g) => {
      const base = P(tCu, tCv); shadowOval(g, base.x, base.y + 16, 250);
      const ring = (z: number) => Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * Math.PI * 2, q = P(tCu + Math.cos(a) * 190, tCv + Math.sin(a) * 330, z); return [q.x + (hash(i, z) - 0.5) * 2.4, q.y + (hash(z, i) - 0.5) * 2.4]; }).flat();
      for (let z = 0; z <= 62; z += 6) g.poly(ring(z)).fill(shade(0xe39a54, 0.7)); // extruded rim (flat shade)
      g.poly(ring(66)).fill(0xf2b36a).stroke(stroke); // open table top
      for (let k = 1; k < 5; k++) { const a = P(tCu - 150, tCv - 250 + k * 100, 66), b = P(tCu + 150, tCv - 250 + k * 100 + 12, 66); inkLine(g, a.x, a.y, b.x, b.y); g.stroke({ width: INNER, color: INK, alpha: 0.2, join: 'round', cap: 'round' }); } // woodgrain
      for (let i = 0; i < SEATS; i++) { // laptops, mugs, charts and papers in front of every seat
        const a = seatA(i), u = tCu + Math.cos(a) * 120, v = tCv + Math.sin(a) * 215, kind = i % 4;
        if (kind === 0 || kind === 2) { isoBox(g, u - 24, v - 16, 48, 32, 4, lit(0x9ca3af), 66); isoBox(g, u - 24, v - 16 - (Math.sin(a) > 0 ? 0 : 0), 48, 5, 34, lit(i % 3 ? 0x38bdf8 : 0xfacc15), 70); }
        else if (kind === 1) { const q = P(u, v, 66); g.poly([q.x - 22, q.y - 8, q.x + 22, q.y - 12, q.x + 22, q.y + 8, q.x - 22, q.y + 12]).fill(0xffffff).stroke({ width: INNER + 0.25, color: INK, join: 'round' }); for (let b = 0; b < 4; b++) g.rect(q.x - 16 + b * 9, q.y + 6 - (b * 5 + 4), 6, b * 5 + 4).fill([0xe63946, 0x38bdf8, 0xffd166, 0x34d399][b]).stroke({ width: 1, color: INK }); } // bar chart
        else { const q = P(u, v, 66); g.poly([q.x - 18, q.y - 8, q.x + 18, q.y - 10, q.x + 16, q.y + 8, q.x - 20, q.y + 10]).fill(0xffffff).stroke({ width: INNER + 0.25, color: INK, join: 'round' }); inkLine(g, q.x - 12, q.y - 2, q.x + 10, q.y - 3); g.stroke({ width: 1.2, color: INK, alpha: 0.6, cap: 'round' }); }
        isoBox(g, u + 36, v + 14, 14, 14, 16, lit([0xe63946, 0xffffff, 0xffd166, 0x7dd3fc][i % 4]), 66); // mug
      }
      const m = P(tCu, tCv, 66); g.circle(m.x, m.y, 10).fill(0x1f2937).stroke({ width: INNER, color: INK }); // speakerphone
    } });
    for (let i = 0; i < SEATS; i++) {
      const a = seatA(i), u = tCu + Math.cos(a) * 275, v = tCv + Math.sin(a) * 430, f = P(u, v);
      items.push({ k: depth(u, v) - 0.5, draw: (g) => swivelChair(g, f.x, f.y, [0x1f2937, 0x2563eb, 0x6d28d9, 0xe63946][i % 4]) });
      ctx.crowdChar(f.x, f.y + 14, { poses: ['sit'], modes: i % 2 ? ['F'] : ['P', 'F'] });
      if (i === 8 || i === 9 || i === 3) items.push({ k: depth(u, v) + 0.4, draw: (g) => {
        if (i === 8) actionMark(g, f.x + 44, f.y - 118, '!', 1.1);
        if (i === 9) actionMark(g, f.x - 44, f.y - 118, '?', 1.1);
        if (i === 3) for (let z = 0; z < 3; z++) { const zx = f.x + 36 + z * 12, zy = f.y - 120 - z * 16, zs = 6 + z * 2; g.moveTo(zx - zs, zy - zs); inkLineTo(g, zx - zs, zy - zs, zx + zs, zy - zs); inkLineTo(g, zx + zs, zy - zs, zx - zs, zy + zs); inkLineTo(g, zx - zs, zy + zs, zx + zs, zy + zs); g.stroke({ width: INNER + 0.25, color: INK, join: 'round', cap: 'round' }); } // snoring Zs
      } });
    }
    // presenter at a free-standing whiteboard with a scribbled chart
    items.push({ k: depth(260, 770), draw: (g) => {
      const b = P(150, 790); shadowOval(g, b.x, b.y + 12, 120);
      for (const v of [655, 905]) isoBox(g, 130, v, 12, 12, 70, lit(0x6b7280)); // legs
      isoBox(g, 126, 640, 20, 290, 200, lit(0xf8fafc), 70); // board
      for (let k = 0; k < 5; k++) { const bar = 30 + ((k * 47) % 90); wallQuad(g, 'B', 146, 700 + k * 40, 718 + k * 40, 100, 100 + bar, [0xe63946, 0x38bdf8, 0xffd166, 0x34d399, 0xa855f7][k], 1, true); }
      const a1 = P(146, 690, 230), a2 = P(146, 910, 250); inkLine(g, a1.x, a1.y, a2.x, a2.y); g.stroke({ width: INNER + 0.5, color: 0xe63946, join: 'round', cap: 'round' }); // trend line
    } });
    { const pf = P(260, 770); ctx.crowdChar(pf.x, pf.y, { poses: ['gesture'], modes: ['F', 'P'], scale: 1.15 }); } // presenter
    // translucent glass walls and an open top rim with mullions
    items.push({ k: depth(960, 1400), draw: (g) => {
      wallQuad(g, 'B', 960, 400, 1400, 0, 250, 0xbae6fd, 0.22); wallQuad(g, 'A', 1400, 60, 960, 0, 250, 0xbae6fd, 0.22);
      for (let v = 400; v <= 1400; v += 250) wallQuad(g, 'B', 960, v - 3, v + 3, 0, 250, 0xe0f2fe, 0.9);
      for (let u = 60; u <= 960; u += 225) wallQuad(g, 'A', 1400, u - 3, u + 3, 0, 250, 0xe0f2fe, 0.9);
      wallQuad(g, 'B', 960, 400, 1400, 244, 256, 0x9bd6f2); wallQuad(g, 'A', 1400, 60, 960, 244, 256, 0x9bd6f2); // open cutaway rim
    } });
    { const sp = P(960, 1400, 300); signBoard(items, ctx.late, ctx.overlay, 'MEETING ROOM 3', null, sp.x, sp.y, 280, 'card', null, true); }
    blocked.push({ u0: 60, v0: 400, u1: 960, v1: 1400 });

    // ---- lounge: cushioned sofa, ping-pong, vending, beanbags and a cluttered coffee table on the terracotta rug ----
    items.push({ k: depth(2520, 1480), draw: (g) => isoBox(g, 2000, 1440, 520, 40, 130, lit(0x6d28d9)) }); // sofa back
    items.push({ k: depth(2520, 1700), draw: (g) => {
      shadowOval(g, P(2250, 1560).x, P(2250, 1560).y + 10, 260);
      isoBox(g, 2000, 1480, 520, 140, 70, lit(0x7c3aed));
      for (let i = 1; i < 4; i++) { const a = P(2000 + i * 130, 1620, 4), b = P(2000 + i * 130, 1620, 66); inkLine(g, a.x, a.y, b.x, b.y); g.stroke({ width: INNER, color: INK, join: 'round', cap: 'round' }); const bt = P(2000 + i * 130, 1620, 36); g.circle(bt.x, bt.y, 3).fill(0x5b21b6).stroke({ width: INNER, color: INK }); } // cushion seams + buttons
      for (let i = 0; i < 4; i++) { const a = P(2000 + i * 130 + 10, 1440, 40), b = P(2000 + i * 130 + 120, 1440, 40); inkLine(g, a.x, a.y, b.x, b.y); g.stroke({ width: INNER, color: INK, alpha: 0.5, join: 'round', cap: 'round' }); }
    } });
    for (let i = 0; i < 3; i++) { const f = P(2350 + i * 80, 1560, 41); ctx.crowdChar(f.x, f.y, { poses: ['sit'], modes: ['F', 'P'] }, depth(2520, 1700) + 0.5); } // seated on the cushions
    { const n = P(2190, 1560, 41); ctx.crowdChar(n.x, n.y, { poses: ['sit'], modes: ['F'] }, depth(2520, 1700) + 1); } // slumped napper (normal 124px character)
    items.push({ k: depth(2520, 1700) + 1, draw: (g) => { // slumped napper (normal 124px character), throw pillows, fabric wrinkles, snoring Zs
      for (const [u, col] of [[2330, 0xffd166], [2500, 0x2dd4bf]] as const) { const q = P(u, 1500, 70); g.poly([q.x - 26, q.y - 4, q.x + 22, q.y - 10, q.x + 26, q.y - 40, q.x - 22, q.y - 34]).fill(col).stroke({ width: LW, color: INK, join: 'round', cap: 'round' }); inkLine(g, q.x - 16, q.y - 20, q.x + 16, q.y - 24); g.stroke({ width: INNER, color: INK, alpha: 0.6, cap: 'round' }); }
      for (let k = 0; k < 7; k++) { const a = P(2030 + k * 70, 1500 + (k % 2) * 40, 70); g.moveTo(a.x, a.y).quadraticCurveTo(a.x + 12, a.y - 6, a.x + 26, a.y + 2).stroke({ width: INNER, color: INK, alpha: 0.45, join: 'round', cap: 'round' }); }
      const n = P(2190, 1560, 41);
      for (let z = 0; z < 3; z++) { const zx = n.x + 34 + z * 12, zy = n.y - 104 - z * 16, zs = 6 + z * 2; g.moveTo(zx - zs, zy - zs); inkLineTo(g, zx - zs, zy - zs, zx + zs, zy - zs); inkLineTo(g, zx + zs, zy - zs, zx - zs, zy + zs); inkLineTo(g, zx - zs, zy + zs, zx + zs, zy + zs); g.stroke({ width: INNER + 0.25, color: INK, join: 'round', cap: 'round' }); }
    } });
    items.push({ k: depth(2620, 460), draw: (g) => { isoBox(g, 2500, 340, 120, 120, 250, lit(0x94a3b8)); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const q = P(2500 + 20 + j * 30, 460, 60 + i * 55); g.rect(q.x - 10, q.y - 14, 20, 28).fill(pick(r, [0xe63946, 0xffd166, 0xffffff, 0x38bdf8])).stroke({ width: INNER, color: INK, join: 'round' }); } } });
    items.push({ k: depth(2800, 640), draw: (g) => { shadowOval(g, P(2560, 590).x, P(2560, 590).y + 12, 260); isoBox(g, 2330, 520, 460, 120, 70, lit(0x16a34a)); isoBox(g, 2554, 520, 12, 120, 22, lit(0xffffff), 70); const n = P(2560, 640, 70); inkLine(g, n.x - 120, n.y, n.x + 120, n.y - 4); g.stroke({ width: INNER, color: 0xffffff, join: 'round', cap: 'round' }); } });
    for (const [u, v, col] of [[2750, 1250, 0xe63946], [2860, 1350, 0xffd166], [2640, 1390, 0x38bdf8]] as const) items.push({ k: depth(u + 80, v + 80), draw: (g) => { // stitched beanbags
      const c0 = P(u, v, 30); shadowOval(g, c0.x, c0.y + 40, 90);
      g.ellipse(c0.x, c0.y + 10, 80, 56).fill(col).stroke(stroke); g.ellipse(c0.x - 10, c0.y - 6, 60, 34).fill(shade(col, 0.9)).stroke({ width: INNER, color: INK });
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; inkLine(g, c0.x + Math.cos(a) * 50, c0.y - 6 + Math.sin(a) * 28, c0.x + Math.cos(a) * 58 + 3, c0.y - 6 + Math.sin(a) * 33); g.stroke({ width: INNER, color: INK, join: 'round', cap: 'round' }); } // stitches
    } });
    items.push({ k: depth(2420, 1330), draw: (g) => { // cluttered coffee table
      const c0 = P(2330, 1280); shadowOval(g, c0.x, c0.y + 14, 100);
      isoBox(g, 2280, 1230, 140, 90, 34, lit(0xb45309));
      for (let i = 0; i < 3; i++) isoBox(g, 2290 + i * 38, 1245 + (i % 2) * 20, 22, 22, 18, lit(pick(r, [0xe63946, 0xffffff, 0xffd166])), 34); // mugs
      isoBox(g, 2330, 1280, 60, 34, 4, lit(0x93c5fd), 34); isoBox(g, 2336, 1284, 48, 26, 3, lit(0xfbcfe8), 38); // magazines
    } });
    blocked.push({ u0: 1950, v0: 260, u1: 3150, v1: 1750 });

    // ---- landmarks incl. the cake + giant stapler arena ----
    const free = (u: number, v: number) => ctx.free(u, v);
    { const cs = P(1250, 1180, 220), ct = P(1250, 1180, 118); signBoard(items, ctx.late, ctx.overlay, 'HAPPY BIRTHDAY KAREN', '(nobody knows who Karen is)', cs.x, cs.y, 330, 'card', { x: ct.x, y: ct.y }); }
    { const ws = P(1190, 1500, 170), wf = P(1190, 1500); signBoard(items, ctx.late, ctx.overlay, 'ALL-HANDS TOWN HALL', null, ws.x, ws.y, 340, 'wood', { x: wf.x, y: wf.y }); }

    // ---- desk lattice (jittered, leaves the walkway clear) ----
    const sleepers = new Set([3, 8, 15, 22]);
    let di = 0;
    for (let bu = 340; bu < 4200; bu += 600) for (let bv = 700; bv < 4200; bv += 560) {
      const u0 = bu + (((bv / 560) | 0) % 2 ? 160 : 0) + (r() - 0.5) * 50, v0 = bv + (r() - 0.5) * 50;
      const c0 = P(u0 + 130, v0 + 55);
      if (!onScreen(c0.x, c0.y, W, H, 120)) continue;
      if (inside(u0 + 130, v0 + 55, KITCHEN, 120) || inside(u0 + 130, v0 + 55, MEETING, 160) || inside(u0 + 130, v0 + 55, LOUNGE, 140) || LANDMARKS.some((l) => inside(u0 + 130, v0 + 55, l, 220))) continue;
      if (ctx.nearWalkway(c0.x, c0.y, 170) || !ctx.clear(c0.x, c0.y, 130)) continue;
      const idx = di++;
      deskAt(items, u0, v0, r);
      seatedAt(ctx, items, u0 + 70, v0 - 36, sleepers.has(idx));
      seatedAt(ctx, items, u0 + 190, v0 - 36, false);
      blocked.push({ u0: u0 - 40, v0: v0 - 120, u1: u0 + 300, v1: v0 + 150 });
    }

    // ---- gags ----
    { const f = P(240, 2250); ctx.crowdChar(f.x, f.y, { poses: ['lean'], modes: ['F'], scale: 1.05 }); } // man crying by the window
    { const f = P(1450, 1480); items.push({ k: depth(1450, 1480) + 0.3, draw: (g) => { g.poly([f.x + 20, f.y - 112, f.x + 66, f.y - 134, f.x + 66, f.y - 92, f.x + 20, f.y - 104]).fill(0xe63946).stroke(stroke); } }); ctx.crowdChar(f.x, f.y, { poses: ['gesture'], modes: ['F'], scale: 1.15 }); } // boss with a megaphone
    // A printer-side kiss interrupted by someone who suddenly needs the stapler.
    const left = P(2090, 1200), right = P(2118, 1184), coworker = P(2196, 1167);
    ctx.crowdChar(left.x, left.y, { poses: ['lean'], modes: ['P'], archetype: 'average', expression: 'surprised', flip: false });
    ctx.crowdChar(right.x, right.y, { poses: ['lean'], modes: ['P'], archetype: 'average', expression: 'surprised', flip: true });
    ctx.crowdChar(coworker.x, coworker.y, { poses: ['gesture'], modes: ['F'], archetype: 'average', expression: 'amused', flip: true });
    const heart = { x: (left.x + right.x) / 2, y: left.y - 137 };
    items.push({ k: depth(2125, 1195) + 0.3, draw: (g) => {
      const { x, y } = heart;
      g.moveTo(x, y + 13).bezierCurveTo(x - 30,y - 2, x - 14,y - 20, x,y - 8)
        .bezierCurveTo(x + 14,y - 20, x + 30,y - 2, x,y + 13).fill(0xc96069).stroke(stroke);
    } });
    clutterItems(ctx, items, (u, v) => free(u, v), 150);
    camouflageItems(ctx, items, (u, v) => free(u, v), 44);
}


/* ---------------- the blueprint ---------------- */

const TOPS = ['#FFFFFF', '#93C5FD', '#FCA5A5', '#86EFAC', '#FDE68A', '#C4B5FD', '#1F2937', '#64748B', '#F9A8D4', '#FDBA74', '#3E8E8B', '#C45D3E', '#2F4B6E', '#8DA37B', '#E0A93B', '#9A7B9C', '#4F6D8F'];
const TROUSERS = ['#4F6D8F', '#3B3F4A', '#B9A07A', '#2B2D35', '#7A4B3A', '#5B6B54'];

const officeVisuals: LiveVisuals = {
  absolute: true,
  drawBonus(id, g, _r, hit) {
    if (id === 'terms-reader') {
      g.roundRect(hit.x - 14, hit.y + 4, 28, 80, 3).fill(0xffffff).stroke(stroke);
      for (let i = 0; i < 7; i++) inkLine(g, hit.x - 9, hit.y + 14 + i * 10, hit.x + 9, hit.y + 14 + i * 10); g.stroke({ width: INNER, color: 0x6b7280, join: 'round', cap: 'round' });
    } else drawOffset(id, g, hit.x, hit.y);
  },

  extra(id, r, hit) {
    if (id === 'terms-reader') return liveChar(charSpec(99, POSE_SETS.carry[0], 'F', { scale: 0.62, archetype: 'elderly', top: '#4F6D8F' }), hit.x, hit.y + 40);
    if (id === 'laptop-guy') return liveChar(charSpec(7, POSE_SETS.stand[0], 'F', { scale: 1.15, top: '#1F2937' }), hit.x, hit.y + 70);
    void r;
    return null;
  },

  drawDecoy(id, g, r, hit) {
    const f = unproject(hit.x, hit.y + (id === 'coffee' ? 150 : id === 'tv' ? 290 : id === 'paper-plane' ? 150 : 60));
    switch (id) {
      case 'coffee': {
        isoBox(g, f.u - 50, f.v - 40, 100, 80, 110, lit(0x374151), 110);
        isoBox(g, f.u - 36, f.v + 38, 72, 4, 56, lit(0x0f172a), 130);
        isoBox(g, f.u - 18, f.v + 20, 36, 30, 20, lit(0xffffff), 110);
        const t = P(f.u, f.v, 230); g.circle(t.x, t.y, 9).fill(0xef4444).stroke(stroke);
        break;
      }
      case 'laptop-guy': {
        isoBox(g, f.u + 20, f.v - 10, 46, 30, 6, lit(0x9ca3af), 60);
        isoBox(g, f.u + 20, f.v - 10, 46, 6, 40, lit(0x38bdf8), 66);
        break;
      }
      case 'printer': {
        shadowOval(g, hit.x + 10, hit.y + 100, 120);
        isoBox(g, f.u - 80, f.v - 50, 160, 100, 110, lit(0xe5e7eb), 0);
        isoBox(g, f.u - 60, f.v - 40, 120, 60, 16, lit(0xf9fafb), 110);
        break;
      }
      case 'paper-plane': {
        const { x, y } = hit;
        g.poly([x - 37,y - 10, x + 34,y - 20, x + 4,y + 17, x - 5,y + 4])
          .fill(0xebe3cd).stroke(stroke);
        g.moveTo(x - 5, y + 4).lineTo(x + 34, y - 20).stroke({ width: INNER, color: INK });
        break;
      }
      case 'tv': {
        wallQuad(g, 'A', WALL, f.u - 220, f.u + 220, 170, 410, 0x111827);
        wallQuad(g, 'A', WALL, f.u - 200, f.u + 200, 190, 390, 0x0f172a, 1, false);
        for (let i = 0; i < 6; i++) { const h = 20 + ((i * 37) % 130); wallQuad(g, 'A', WALL, f.u - 170 + i * 60, f.u - 135 + i * 60, 205, 205 + h, i % 2 ? 0x22c55e : 0xef4444, 1, false); }
        break;
      }
    }
    void r;
  },

  drawOccluder(g, x, y) { shadowOval(g, x, y + 90, 110); drawPlant(g, x, y, 1.3); },

  ambient(c) {
    const { world, r, fxLayer } = c;
    const pigeons: { wing: Graphics; phase: number }[] = [];
    for (const v of [1250, 2070, 2480]) {
      const p = P(WALL + 20, v, 150), cont = new Container(); cont.position.set(p.x, p.y);
      const body = new Graphics(), wing = new Graphics(); wing.position.set(0, -6);
      body.ellipse(0, 0, 30, 20).fill(0x94a3b8).stroke(stroke); body.circle(26, -14, 12).fill(0x64748b).stroke(stroke);
      body.poly([36, -14, 48, -11, 36, -8]).fill(0xf59e0b).stroke({ width: INNER, color: INK, join: 'round' });
      wing.poly([0, 0, -26, -26, -10, 6]).fill(0x64748b).stroke(stroke);
      cont.addChild(body, wing); world.addChild(cont);
      pigeons.push({ wing, phase: r() * 6 });
    }
    const smoke: { g: Graphics; life: number }[] = [];
    let smokeT = 0;
    const sp = P(1295, 140, 175);
    return (dt, now) => {
      for (const pg of pigeons) pg.wing.rotation = Math.sin(now * 2 + pg.phase) > 0.92 ? Math.sin(now * 40) * 0.6 : 0;
      smokeT += dt;
      if (smokeT > 0.2) { smokeT = 0; const g = new Graphics().circle(0, 0, 14 + r() * 10).fill({ color: 0xcbd5e1, alpha: 0.7 }).stroke({ width: INNER, color: INK, alpha: 0.5 }); g.position.set(sp.x + (r() - 0.5) * 24, sp.y); fxLayer.addChild(g); smoke.push({ g, life: 0 }); }
      for (let i = smoke.length - 1; i >= 0; i--) { const s = smoke[i]; s.life += dt; s.g.y -= 55 * dt; s.g.x += Math.sin(s.life * 3) * 0.6; s.g.alpha = Math.max(0, 0.9 - s.life * 0.5); s.g.scale.set(1 + s.life * 0.8); if (s.life > 1.8) { s.g.destroy(); smoke.splice(i, 1); } }
    };
  },
};

export function officeBlueprint(): SceneBlueprint {
  return {
    id: 'office',
    environmentMode: 'walled',
    camouflageCount: 0,
    style: { ...DEFAULT_STYLE },
    world: { width: 4096, height: 2732 },
    shadowTint(x, y) {
      const { u, v } = unproject(x, y);
      if (inside(u, v, KITCHEN_FLOOR) || inside(u, v, PRINT_FLOOR)) return 0xd8e2e8;
      if (inside(u, v, LOUNGE)) return 0xc9684a;
      if (inside(u, v, MEETING)) return 0xc7a97e;
      return 0xe3c987;
    },
    floorOrigin: WALL,
    backdrop,
    floorZones: [
      { rect: KITCHEN_FLOOR, tile: 'checker', colors: [0xf5efe0, 0x7fb8b1] },
      { rect: PRINT_FLOOR, tile: 'checker', colors: [0xf5efe0, 0x7fb8b1] },
      { rect: LOUNGE, tile: 'rug', colors: [0xbd5c40, 0xc9684a], accent: 0x2f8f8a },
      { tile: 'tufts', colors: [0xdcc07b, 0xe3c987] },
    ],
    walls: [
      { plane: 'A', at: WALL, from: WALL, to: 3800, height: WALL_H, face: 0x8fd3c9, base: 0x4b8f86, wainscot: { color: 0x6dbab0, height: 160 }, trim: 0xf4efe0, cap: true, pillars: [{ pos: 1590, w: 60, d: 50 }] },
      { plane: 'B', at: WALL, from: WALL, to: 3800, height: WALL_H, face: 0x8fd3c9, base: 0x4b8f86, wainscot: { color: 0x6dbab0, height: 160 }, trim: 0xf4efe0, cap: true, pillars: [1420, 1830, 2240, 2650].map((pos) => ({ pos, w: 50, d: 50 })) },
    ],
    walkwaySpline: { points: [{ x: 180, y: 2500 }, { x: 1800, y: 2650 }, { x: 2300, y: 700 }, { x: 3900, y: 650 }], walkers: 44, decoration: 'footprints' },
    decor,
    landmarks: LANDMARKS.map((rect, i) => ({ id: ['stapler', 'cake', 'tree', 'cooler', 'filing-tower', 'video-wall'][i], rect, paint: i === 0 ? (ctx: PaintCtx) => landmarkItems(sinkOf(ctx), ctx.r) : () => {} })),
    props: [paintProps],
    crowd: {
      archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1.5, elderly: 1, child: 0.35 },
      wardrobe: { tops: TOPS, trousers: TROUSERS },
      heldProps: ['coffee', 'phone', 'carry'],
      camouflage: { rate: 0.05, colours: ['white', 'red', 'yellow'] },
      inkScale: 1.7,
    },
    queues: [
      { u: 900, v: 330, du: 0, dv: 70, n: 9 },
      { u: 2200, v: 1010, du: 0, dv: 70, n: 5 },
      { u: 3150, v: 2560, du: -60, dv: -12, n: 5 },
    ],
    rings: [
      { centre: ARENA, count: 130, rmin: 380, rmax: 820 },
      { centre: { u: 2560, v: 580 }, count: 25, rmin: 210, rmax: 330 },
    ],
    microStories: [
      { id: 'high-five', members: [{ du: 0, dv: 0, pose: 'gesture' }, { du: 90, dv: -20, pose: 'gesture', flip: true }] },
      { id: 'gossip', members: [{ du: 0, dv: 0, pose: 'phone' }, { du: 70, dv: 10, pose: 'gesture' }] },
      { id: 'boss-watches', members: [{ du: 0, dv: 0, pose: 'carry' }, { du: 80, dv: -30, pose: 'stand' }] },
      { id: 'conga', members: [0, 1, 2, 3].map((i) => ({ du: i * 60, dv: i * 20, pose: 'gesture' as const })) },
      { id: 'romance', members: [{ du: 0, dv: 0, pose: 'stand' }, { du: 66, dv: -6, pose: 'stand' }] },
      { id: 'argument', members: [{ du: 0, dv: 0, pose: 'gesture' }, { du: 100, dv: -10, pose: 'gesture' }] },
      { id: 'hangover', members: [{ du: 0, dv: 0, pose: 'lean' }] },
      { id: 'coffee-run', members: [{ du: 0, dv: 0, pose: 'stand' }, { du: 70, dv: 14, pose: 'phone' }] },
    ],
    microStoryCount: 30,
    clusters: { count: 62, per: 8 },
    strays: 70,
    foreground(ctx) {
      ctx.prop(1e9, (g) => drawForeground(g, ctx.W, ctx.H, ctx.r));
      const dummy = new Graphics();
      ctx.overlay.addChild(dummy);
      for (const [txt, x, y, col] of [['SYNERGY ZONE', 900, 336, 0xfde68a], ['Q4 PANIC', 1740, 306, 0xfecaca], ['BRING YOUR OWN STAPLER', 3000, 346, 0xbbf7d0], ['WE ARE A FAMILY (LEGALLY)', 3500, 300, 0xbfdbfe]] as const) banner(dummy, ctx.overlay, txt, x, y, col);
    },
    targetPlacement: {
      primary: { u: 300, v: 1280, z: 50 },
      bonus: { 'bird-commuter': { u: 900, v: 2850 }, 'bird-robin': { u: 3000, v: 1450 }, 'bird-comic': { u: 1500, v: 1700, z: 50 } },
      decoys: { coffee: { u: 900, v: 150, z: 150 }, 'laptop-guy': { u: 1900, v: 1900, z: 60 }, printer: { u: 2200, v: 900, z: 60 }, 'paper-plane': { u: 80, v: 1650, z: 150 }, tv: { u: 1950, v: 60, z: 290 } },
    },
    visuals: officeVisuals,
  };
}

/** Shared bonus items drawn around an absolute hit point (the shared drawers assume local (0,0)). */
function drawOffset(id: string, g: Graphics, ox: number, oy: number) {
  if (id === 'dignity') {
    g.poly([-22, -10, 8, -18, 24, -4, 18, 14, -4, 20, -20, 12].map((v, i) => v + (i % 2 ? oy : ox))).fill(0xfbcfe8).stroke(stroke);
    g.circle(ox - 6, oy - 2, 2.8).fill(INK).circle(ox + 8, oy - 2, 2.8).fill(INK);
    g.moveTo(ox - 6, oy + 9).quadraticCurveTo(ox + 1, oy + 3, ox + 8, oy + 9).stroke({ width: INNER, color: INK, join: 'round', cap: 'round' });
    g.circle(ox + 14, oy + 6, 2.5).fill(0x38bdf8);
  } else if (id === 'dumpster-fire') {
    const f = unproject(ox, oy + 20);
    isoBox(g, f.u - 40, f.v - 28, 80, 56, 40, lit(0x15803d));
    g.poly([ox - 14, oy - 8, ox - 6, oy - 34, ox, oy - 18, ox + 8, oy - 40, ox + 14, oy - 8]).fill(0xf97316).stroke(stroke);
    g.poly([ox - 4, oy - 8, ox + 2, oy - 26, ox + 8, oy - 8]).fill(0xfde047);
  }
}
