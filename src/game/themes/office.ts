import { Container, Graphics } from 'pixi.js';
import { drawLeaf, drawPlant, label, leafCluster, pick, seeded, type Rnd, type Theme, type ThemeCtx } from '../common';
import { OFFICE_PALETTE, drawChar, type CharOpts, type Pose } from '../characters';
import { INK, INNER, LW, P, depth, isoBox, isoFloor, lit, shade, shadowOval, unproject, wallQuad, type Shades } from '../iso';

/**
 * Level 1: Monday Morning All-Hands, drawn in 30-degree axonometric (docs/ART_DIRECTION_SPEC.md).
 * Floor axes: u -> down-right, v -> down-left. Back walls: A (v = WALL, spans u) and B (u = WALL, spans v).
 * Layers: sky + floor + walls, then y-sorted entities (desks, crowd, props), then foreground framing.
 */
const WALL = 60;
const WALL_H = 420;
const stroke = { width: LW, color: INK, join: 'round', cap: 'round' } as const;

interface Item { k: number; draw: (g: Graphics) => void }
interface Rect { u0: number; v0: number; u1: number; v1: number }

const COUNTER: Shades = { top: 0xeee8dc, left: 0x8f9aa8, right: 0x717c8a };
const WOOD: Shades = { top: 0xf5a54e, left: 0xdf7f2a, right: 0xb35f1c };

const inside = (u: number, v: number, r: Rect, pad = 0) => u > r.u0 - pad && u < r.u1 + pad && v > r.v0 - pad && v < r.v1 + pad;

const KITCHEN: Rect = { u0: 560, v0: 0, u1: 1620, v1: 520 };
const MEETING: Rect = { u0: 60, v0: 400, u1: 960, v1: 1400 };
const LOUNGE: Rect = { u0: 1950, v0: 260, u1: 3150, v1: 1750 };

/** Screen-space "visible" test with margin. */
const onScreen = (x: number, y: number, W: number, H: number, m = 60) => x > -m && x < W + m && y > -m && y < H + m;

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

function skylineWavers(g: Graphics, r: Rnd) {
  for (let i = 0; i < 16; i++) { const x = 100 + r() * 3900, y = 260 + r() * 520; drawChar(g, x, y, seeded(300 + i), 0.3, { pose: i % 2 ? 'wave' : 'cheer', palette: OFFICE_PALETTE }); }
}

const KITCHEN_FLOOR: Rect = { u0: 400, v0: 0, u1: 1700, v1: 760 };
const PRINT_FLOOR: Rect = { u0: 2000, v0: 740, u1: 2520, v1: 1200 };

/** Three colour-blocked zones: ochre bullpen (carpet tufts), checkerboard kitchen/print area, terracotta+teal lounge rug. */
function drawFloor(g: Graphics, W: number, H: number, r: Rnd) {
  const T = 160;
  for (let iu = 0; iu < 40; iu++) for (let iv = 0; iv < 40; iv++) {
    const u = WALL + iu * T, v = WALL + iv * T;
    const c = P(u + T / 2, v + T / 2);
    if (!onScreen(c.x, c.y, W, H, 200)) continue;
    const mu = u + T / 2, mv = v + T / 2;
    const tileEdge = { width: INNER, color: INK, join: 'round', cap: 'round', alpha: 0.35 } as const;
    if (inside(mu, mv, KITCHEN_FLOOR) || inside(mu, mv, PRINT_FLOOR)) {
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { // 80px checkerboard
        const qu = u + a * 80, qv = v + b * 80;
        isoFloor(g, qu, qv, 80, 80, (a + b + iu + iv) % 2 ? 0xf5efe0 : 0x7fb8b1, 1, false);
        const q = [P(qu, qv), P(qu + 80, qv), P(qu + 80, qv + 80), P(qu, qv + 80)];
        g.poly(q.flatMap((p) => [p.x, p.y])).stroke(tileEdge);
      }
    } else if (inside(mu, mv, LOUNGE)) {
      isoFloor(g, u, v, T, T, (iu + iv) % 2 ? 0xc9684a : 0xbd5c40, 1, false);
      const q = [P(u, v), P(u + T, v), P(u + T, v + T), P(u, v + T)];
      g.poly(q.flatMap((p) => [p.x, p.y])).stroke(tileEdge);
      const m = [P(u + T / 2, v + 30), P(u + T - 30, v + T / 2), P(u + T / 2, v + T - 30), P(u + 30, v + T / 2)];
      g.poly(m.flatMap((p) => [p.x, p.y])).fill(0x2f8f8a).stroke({ width: INNER, color: INK, join: 'round', cap: 'round', alpha: 0.6 });
    } else {
      isoFloor(g, u, v, T, T, (iu + iv) % 2 ? 0xe3c987 : 0xdcc07b, 1, false);
      const q = [P(u, v), P(u + T, v), P(u + T, v + T), P(u, v + T)];
      g.poly(q.flatMap((p) => [p.x, p.y])).stroke(tileEdge);
      for (let k = 0; k < 7; k++) { const a = P(u + 10 + r() * 140, v + 10 + r() * 140); g.moveTo(a.x, a.y).lineTo(a.x + 5, a.y - 8).moveTo(a.x + 6, a.y).lineTo(a.x + 10, a.y - 7).stroke({ width: INNER, color: INK, alpha: 0.28, join: 'round', cap: 'round' }); } // carpet tufts
    }
    if (r() < 0.3) { const a = P(u + 20 + r() * 100, v + 20 + r() * 100); g.moveTo(a.x, a.y).lineTo(a.x + 16 + r() * 22, a.y + 8 + r() * 10).lineTo(a.x + 30 + r() * 20, a.y + 2).stroke({ width: INNER, color: INK, alpha: 0.45, join: 'round', cap: 'round' }); }
  }
}

function drawLitter(g: Graphics, W: number, H: number, r: Rnd, clear: ThemeCtx['clear']) {
  for (let i = 0; i < 520; i++) {
    const x = r() * W, y = 330 + r() * (H - 330);
    const { u, v } = unproject(x, y);
    if (u < WALL + 40 || v < WALL + 40 || !clear(x, y, 50)) continue;
    const k = Math.floor(r() * 6);
    if (k === 0) g.circle(x, y, 8).fill(0xffffff).stroke({ width: INNER, color: INK, join: 'round' }); // paper ball
    else if (k === 1) g.roundRect(x, y - 14, 15, 18, 3).fill(0xfef3c7).stroke({ width: INNER, color: INK, join: 'round' }); // cup
    else if (k === 2) g.ellipse(x, y, 26, 9).fill({ color: 0x8b5a2b, alpha: 0.5 }).stroke({ width: INNER, color: INK, join: 'round', alpha: 0.7 }); // spill
    else if (k === 3) g.rect(x, y, 12, 7).fill(pick(r, [0xef4444, 0xfacc15, 0x22c55e, 0x3b82f6, 0xec4899])).stroke({ width: INNER, color: INK, join: 'round' }); // confetti
    else if (k === 4) g.moveTo(x, y).quadraticCurveTo(x + 14, y + 12, x + 30, y).stroke({ width: 3.5, color: INK, join: 'round', cap: 'round' }); // cable
    else { g.ellipse(x, y, 8, 4).fill(0x6b7280).stroke({ width: INNER, color: INK }); g.ellipse(x + 14, y + 6, 8, 4).fill(0x6b7280).stroke({ width: INNER, color: INK }); } // footprints
  }
}

function drawWalls(g: Graphics, r: Rnd) {
  // wall A (v = WALL, faces viewer's right) and wall B (u = WALL, faces left); flat lit / shaded
  wallQuad(g, 'A', WALL, WALL, 3800, 0, WALL_H, 0x8fd3c9);
  wallQuad(g, 'B', WALL, WALL, 3800, 0, WALL_H, shade(0x8fd3c9, 0.8));
  for (let u = WALL; u < 3800; u += 120) { wallQuad(g, 'A', WALL, u, u + 6, 36, 160, 0x6dbab0, 1, false); wallQuad(g, 'B', WALL, u, u + 6, 36, 160, shade(0x6dbab0, 0.8), 1, false); } // wainscot slats
  wallQuad(g, 'A', WALL, WALL, 3800, 160, 176, 0xf4efe0); wallQuad(g, 'B', WALL, WALL, 3800, 160, 176, shade(0xf4efe0, 0.8)); // rail
  wallQuad(g, 'A', WALL, WALL, 3800, 396, 416, 0x9ca3af); wallQuad(g, 'B', WALL, WALL, 3800, 396, 416, shade(0x9ca3af, 0.8)); // ceiling pipe
  for (let u = 200; u < 3800; u += 360) { wallQuad(g, 'A', WALL, u, u + 20, 380, 420, 0x6b7280); wallQuad(g, 'B', WALL, u, u + 20, 380, 420, shade(0x6b7280, 0.8)); } // pipe brackets
  wallQuad(g, 'A', WALL, WALL, 3800, 0, 36, 0x4b8f86);
  wallQuad(g, 'B', WALL, WALL, 3800, 0, 36, shade(0x4b8f86, 0.8));
  // wall A: kitchen upper cabinets, posters
  wallQuad(g, 'A', WALL, 600, 1420, 215, 345, 0xe7e5e4);
  for (let u = 600; u < 1420; u += 164) wallQuad(g, 'A', WALL, u, u + 164, 215, 345, 0xe7e5e4);
  // wall B: big presentation screen + windows
  wallQuad(g, 'B', WALL, 520, 1040, 150, 400, 0xffffff);
  for (let i = 0; i < 5; i++) wallQuad(g, 'B', WALL, 600 + i * 90, 660 + i * 90, 170, 200 + (i % 3) * 55 + (i * 17) % 60, pick(r, [0xf87171, 0x60a5fa, 0xfacc15, 0x34d399]));
  // five wide windows (4 on wall B, 1 on wall A) that look into neighbouring flats: tiny 40px vignettes inside
  const wins: { plane: 'A' | 'B'; a: number; w: number; fill: number }[] = [
    { plane: 'B', a: 1060, w: 360, fill: 0xfde68a }, { plane: 'B', a: 1470, w: 360, fill: 0xbae6fd }, { plane: 'B', a: 1880, w: 360, fill: 0xfbcfe8 },
    { plane: 'B', a: 2290, w: 360, fill: 0xd9f99d }, { plane: 'A', a: 2150, w: 300, fill: 0xfed7aa },
  ];
  wins.forEach((w, i) => {
    wallQuad(g, w.plane, WALL, w.a - 10, w.a + w.w + 10, 110, 130, 0xa8a29e); // sill
    wallQuad(g, w.plane, WALL, w.a, w.a + w.w, 130, 370, w.fill);
    wallQuad(g, w.plane, WALL, w.a + w.w / 2 - 3, w.a + w.w / 2 + 3, 130, 370, 0x78716c, 1, false);
    const c = w.plane === 'B' ? P(WALL, w.a + w.w / 2, 190) : P(w.a + w.w / 2, WALL, 190);
    vignette(g, c.x, c.y, i, 500 + i);
  });
}

/** Tiny (about 40px) story inside a window: keeps people busy even in the background. */
function vignette(g: Graphics, x: number, y: number, kind: number, seed: number) {
  const o = { palette: OFFICE_PALETTE, facing: 'FL' as const };
  const ground = y + 26;
  g.rect(x - 70, ground, 140, 6).fill(0x8b6f47).stroke({ width: INNER, color: INK, join: 'round' });
  switch (kind % 5) {
    case 0: drawChar(g, x - 22, ground, seeded(seed), 0.3, { ...o, pose: 'wave' }); drawChar(g, x + 24, ground, seeded(seed + 1), 0.3, { ...o, pose: 'cheer' }); break; // neighbours waving
    case 1: drawChar(g, x - 16, ground, seeded(seed), 0.3, { ...o, pose: 'stand' }); g.roundRect(x + 4, ground - 18, 22, 18, 3).fill(0xc2410c).stroke({ width: INNER, color: INK, join: 'round' }); drawLeaf(g, x + 15, ground - 16, 22, 6, -Math.PI / 2, 0x22c55e); drawLeaf(g, x + 15, ground - 16, 18, 6, -Math.PI / 2 - 0.7, 0x16a34a); break; // watering plants
    case 2: drawChar(g, x - 12, ground, seeded(seed), 0.3, { ...o, pose: 'carry' }); drawChar(g, x + 14, ground, seeded(seed + 1), 0.3, { ...o, pose: 'carry', flip: true }); break; // slow dance
    case 3: g.ellipse(x, ground - 12, 18, 12).fill(0xf59e0b).stroke({ width: INNER, color: INK, join: 'round' }); g.circle(x + 16, ground - 20, 8).fill(0xf59e0b).stroke({ width: INNER, color: INK, join: 'round' }); g.poly([x + 11, ground - 26, x + 14, ground - 34, x + 17, ground - 27]).fill(0xf59e0b).stroke({ width: INNER, color: INK, join: 'round' }); drawChar(g, x - 30, ground, seeded(seed), 0.3, { ...o, pose: 'point' }); break; // cat + owner
    default: g.rect(x - 22, ground - 16, 44, 16).fill(0xd6a45f).stroke({ width: INNER, color: INK, join: 'round' }); for (let k = 0; k < 3; k++) drawChar(g, x - 30 + k * 30, ground - 16, seeded(seed + k), 0.26, { ...o, pose: 'sit' }); break; // tiny meeting
  }
}

/* ---------------- entities ---------------- */

function chair(g: Graphics, x: number, y: number) {
  shadowOval(g, x, y + 4, 36);
  g.ellipse(x, y - 14, 30, 24).fill(0x475569).stroke(stroke);
}

function seatedAt(items: Item[], u: number, v: number, seed: number, pose: Pose = 'sit', extra: CharOpts = {}) {
  const f = P(u, v);
  items.push({ k: depth(u, v) - 1, draw: (g) => { chair(g, f.x, f.y); drawChar(g, f.x, f.y + 16, seeded(seed), 1, { pose, outfit: 'shirt', palette: OFFICE_PALETTE, lanyard: true, ...extra }); } });
}

function deskAt(items: Item[], u0: number, v0: number, r: Rnd) {
  const sx = P(u0 + 130, v0 + 55);
  items.push({
    k: depth(u0 + 260, v0 + 110),
    draw: (g) => {
      shadowOval(g, sx.x + 10, sx.y + 16, 190);
      isoBox(g, u0, v0, 260, 110, 74, WOOD);
      isoBox(g, u0 + 100, v0 + 14, 56, 14, 52, lit(0x4b5563), 74); // monitor, seen from behind
      isoBox(g, u0 + 118, v0 + 14, 20, 8, 18, lit(0x6b7280), 74);
      for (let i = 0; i < 4; i++) { // mugs, plants, notes
        const u = u0 + 20 + r() * 220, v = v0 + 30 + r() * 60;
        if (Math.abs(u - (u0 + 128)) < 60) continue;
        const k = i % 3;
        isoBox(g, u, v, k === 0 ? 14 : 20, k === 0 ? 14 : 20, k === 0 ? 20 : 10, lit(pick(r, [0xfde047, 0xf472b6, 0x7dd3fc, 0xffffff, 0x86efac])), 74);
      }
    },
  });
}

function crowdAt(c: ThemeCtx, items: Item[], count: number, pred: (u: number, v: number, x: number, y: number) => boolean, opts: CharOpts = {}) {
  const { r, W, H } = c;
  let placed = 0, guard = 0;
  while (placed < count && guard++ < count * 80) {
    const x = 40 + r() * (W - 80), y = 330 + r() * (H - 330 + 40);
    const { u, v } = unproject(x, y);
    if (u < WALL + 60 || v < WALL + 60 || !pred(u, v, x, y) || !c.clear(x, y - 50, 60)) continue;
    const s = 0.82 + r() * 0.26 + (y / H) * 0.18;
    const o: CharOpts = { palette: OFFICE_PALETTE, lanyard: r() < 0.5, flip: r() < 0.5, holding: r() < 0.28 ? 'cup' : r() < 0.1 ? 'paper' : r() < 0.05 ? 'box' : 'none', ...opts };
    const seed = Math.floor(r() * 1e9);
    items.push({ k: depth(u, v), draw: (g) => drawChar(g, x, y, seeded(seed), s, o) });
    placed++;
  }
}

/* ---------------- landmarks, queues, stories, clusters ---------------- */

/** Oversized props (3-5x a person) in floor coordinates; desks and crowd keep clear of them. */
const LANDMARKS: Rect[] = [
  { u0: 820, v0: 2200, u1: 1300, v1: 2420 },   // giant stapler
  { u0: 2150, v0: 2780, u1: 2450, v1: 3020 },  // giant potted tree
  { u0: 3000, v0: 2300, u1: 3250, v1: 2520 },  // giant water cooler
  { u0: 2600, v0: 2120, u1: 2820, v1: 2320 },  // giant filing-cabinet tower
  { u0: 1480, v0: 3250, u1: 2040, v1: 3360 },  // video wall
];

function landmarkItems(items: Item[], r: Rnd) {
  // giant stapler
  items.push({ k: depth(1300, 2420), draw: (g) => { shadowOval(g, P(1060, 2310).x, P(1060, 2310).y + 24, 330); isoBox(g, 840, 2230, 440, 160, 64, lit(0xdc2626)); isoBox(g, 870, 2250, 360, 120, 56, lit(0xb91c1c), 64); isoBox(g, 1190, 2236, 80, 148, 12, lit(0xcbd5e1), 64); for (let i = 0; i < 5; i++) isoBox(g, 920 + i * 60, 2370, 36, 8, 14, lit(0x9ca3af), 4); } });
  // giant potted tree
  items.push({ k: depth(2450, 3020), draw: (g) => {
    const b = P(2300, 2900); shadowOval(g, b.x, b.y + 30, 260);
    isoBox(g, 2170, 2790, 260, 220, 110, lit(0xc2410c)); isoBox(g, 2270, 2870, 60, 60, 330, lit(0x92400e), 110);
    const c0 = P(2300, 2900, 460);
    leafCluster(g, c0.x, c0.y, 250, 34, 11); leafCluster(g, c0.x - 130, c0.y + 50, 170, 20, 12); leafCluster(g, c0.x + 140, c0.y + 40, 170, 20, 13);
    for (let i = 0; i < 9; i++) { const a = r() * Math.PI * 2, d = 60 + r() * 150; g.circle(c0.x + Math.cos(a) * d, c0.y + Math.sin(a) * d * 0.6, 14).fill(pick(r, [0xef4444, 0xfacc15, 0xf472b6])).stroke(stroke); }
  } });
  // giant water cooler
  items.push({ k: depth(3250, 2520), draw: (g) => { const b = P(3120, 2410); shadowOval(g, b.x, b.y + 20, 170); isoBox(g, 3040, 2330, 180, 160, 200, lit(0xe0f2fe)); isoBox(g, 3100, 2380, 60, 60, 70, lit(0x38bdf8), 200); const j = P(3130, 2410, 360); g.ellipse(j.x, j.y, 74, 100).fill(0x7dd3fc).stroke(stroke); g.ellipse(j.x - 18, j.y - 24, 18, 30).fill(0xffffff); const t = P(3220, 2410, 130); g.circle(t.x, t.y, 12).fill(0xef4444).stroke(stroke); } });
  // filing-cabinet tower
  items.push({ k: depth(2820, 2320), draw: (g) => { const b = P(2710, 2220); shadowOval(g, b.x, b.y + 20, 150); for (let i = 0; i < 3; i++) { isoBox(g, 2620, 2140, 180, 160, 150, lit([0x64748b, 0x94a3b8, 0x475569][i]), i * 150); const d = P(2800, 2280, i * 150 + 75); g.roundRect(d.x - 30, d.y - 8, 60, 14, 5).fill(0xe2e8f0).stroke(stroke); } } });
  // video wall
  items.push({ k: depth(2040, 3360), draw: (g) => { const b = P(1760, 3300); shadowOval(g, b.x, b.y + 16, 330); isoBox(g, 1500, 3270, 520, 40, 330, lit(0x1f2937)); for (let c = 0; c < 4; c++) for (let rr = 0; rr < 2; rr++) wallQuad(g, 'A', 3310, 1520 + c * 124, 1630 + c * 124, 30 + rr * 150, 170 + rr * 150, pick(r, [0x38bdf8, 0xf472b6, 0xfacc15, 0x22c55e, 0xa855f7, 0xef4444])); } });
}

function put(items: Item[], u: number, v: number, seed: number, o: CharOpts = {}, s = 1) {
  const f = P(u, v);
  items.push({ k: depth(u, v), draw: (g) => drawChar(g, f.x, f.y, seeded(seed), s, { palette: OFFICE_PALETTE, ...o }) });
}

function queue(items: Item[], u: number, v: number, du: number, dv: number, n: number, seed: number, o: CharOpts) {
  for (let i = 0; i < n; i++) put(items, u + du * i + (i % 2) * 12, v + dv * i, seed + i, { pose: i === 0 ? 'stand' : pick(() => (i * 0.37) % 1, ['stand', 'phone', 'walk'] as Pose[]), ...o });
}

/** Tiny two-to-four person scenes. */
function story(items: Item[], kind: number, u: number, v: number, seed: number) {
  switch (kind % 8) {
    case 0: put(items, u, v, seed, { pose: 'wave', flip: false }); put(items, u + 90, v - 20, seed + 1, { pose: 'wave', flip: true }); break; // high five
    case 1: put(items, u, v, seed, { pose: 'phone' }); put(items, u + 70, v + 10, seed + 1, { pose: 'point', flip: true }); break; // gossip
    case 2: put(items, u, v, seed, { pose: 'carry', holding: 'box' }); put(items, u + 80, v - 30, seed + 1, { pose: 'point', outfit: 'suit', flip: true }); break; // boss watches
    case 3: for (let i = 0; i < 4; i++) put(items, u + i * 60, v + i * 20, seed + i, { pose: 'cheer' }); break; // conga
    case 4: put(items, u, v, seed, { pose: 'stand', outfit: 'dress' }); put(items, u + 66, v - 6, seed + 1, { pose: 'stand', outfit: 'suit', flip: true }); break; // romance
    case 5: put(items, u, v, seed, { pose: 'point' }); put(items, u + 100, v - 10, seed + 1, { pose: 'point', flip: true }); break; // argument
    case 6: put(items, u, v, seed, { pose: 'stand', accessory: 'party', holding: 'cup', outfit: 'jumper' }); break; // last night's party hat
    default: put(items, u, v, seed, { pose: 'cheer', cape: 0xdc2626, accessory: 'none', outfit: 'shirt' }); put(items, u + 70, v + 14, seed + 1, { pose: 'wave', accessory: 'clown' }); break; // superhero + clown
  }
}

function clusterCrowd(c: ThemeCtx, items: Item[], clusters: number, per: number, pred: (u: number, v: number) => boolean) {
  const { r, W, H } = c;
  let made = 0, guard = 0;
  while (made < clusters && guard++ < clusters * 60) {
    const cx = 120 + r() * (W - 240), cy = 380 + r() * (H - 380);
    const { u, v } = unproject(cx, cy);
    if (u < WALL + 100 || v < WALL + 100 || !pred(u, v)) continue;
    const n = per - 2 + Math.floor(r() * 5);
    for (let i = 0; i < n; i++) {
      const x = cx + (r() - 0.5) * 210, y = cy + (r() - 0.5) * 120;
      const q = unproject(x, y);
      if (!onScreen(x, y, W, H, 20) || q.u < WALL + 60 || q.v < WALL + 60 || !pred(q.u, q.v) || !c.clear(x, y - 50, 55)) continue;
      const seed = Math.floor(r() * 1e9), s = 0.86 + r() * 0.26 + (y / H) * 0.16;
      const o: CharOpts = { palette: OFFICE_PALETTE, lanyard: r() < 0.5, flip: (cx - x) < 0 ? true : r() < 0.2, holding: r() < 0.25 ? 'cup' : 'none' };
      items.push({ k: depth(q.u, q.v), draw: (g) => drawChar(g, x, y, seeded(seed), s, o) });
    }
    made++;
  }
}


/** Mid-sized walkway clutter: swivel chairs, open boxes, paper stacks, floor plants, cable tangles. */
function clutterItems(c: ThemeCtx, items: Item[], free: (u: number, v: number) => boolean, count: number) {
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
        for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; g.moveTo(f.x, f.y - 14).lineTo(f.x + Math.cos(a) * 30, f.y - 4 + Math.sin(a) * 9).stroke({ width: 5, color: INK, join: 'round', cap: 'round' }); g.circle(f.x + Math.cos(a) * 30, f.y - 4 + Math.sin(a) * 9, 4).fill(0x6b7280).stroke({ width: INNER, color: INK }); }
        g.rect(f.x - 4, f.y - 50, 8, 38).fill(0x6b7280).stroke({ width: INNER, color: INK, join: 'round' });
        g.ellipse(f.x, f.y - 52, 28, 14).fill(pick(rr, [0x1f2937, 0xdc2626, 0x2563eb])).stroke(stroke);
        g.roundRect(f.x - 24, f.y - 100, 48, 46, 12).fill(pick(rr, [0x1f2937, 0xdc2626, 0x2563eb])).stroke(stroke);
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
function camouflageItems(c: ThemeCtx, items: Item[], free: (u: number, v: number) => boolean, count: number) {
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
        g.moveTo(f.x - 40 * sc, f.y + 4).lineTo(f.x - 6 * sc, f.y - 4 * sc).stroke({ width: INNER, color: INK, join: 'round', cap: 'round' });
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

export const officeTheme: Theme = {
  absolute: true,

  drawBase(c: ThemeCtx) {
    const { world, W, H, r, clear } = c;
    const ground = new Graphics();
    world.addChild(ground);
    drawSkyline(ground, W, r);
    skylineWavers(ground, r);
    drawFloor(ground, W, H, r);
    drawWalls(ground, r);
    drawLitter(ground, W, H, r, clear);

    const items: Item[] = [];
    const blocked: Rect[] = [];

    // ---- kitchenette along wall A ----
    items.push({ k: depth(1400, 230), draw: (g) => { shadowOval(g, P(1000, 190).x, P(1000, 190).y + 10, 420); isoBox(g, 600, 70, 800, 160, 110, COUNTER); isoBox(g, 1000, 100, 90, 90, 60, lit(0x1f2937), 110); isoBox(g, 1010, 100, 50, 80, 36, lit(0x0f172a), 120); for (let i = 0; i < 6; i++) isoBox(g, 1120 + i * 40, 120, 18, 18, 22, lit(pick(r, [0xffffff, 0xf472b6, 0x38bdf8, 0xfacc15])), 110); } });
    items.push({ k: depth(1570, 230), draw: (g) => isoBox(g, 1430, 70, 140, 160, 330, lit(0xf1f5f9)) });
    label('KITCHEN', P(1000, 40, 360).x, P(1000, 40, 360).y, 38, 0x6b5f4e, world);
    blocked.push({ u0: 560, v0: 0, u1: 1620, v1: 330 });

    // ---- meeting room (glass) ----
    isoFloor(ground, MEETING.u0, MEETING.v0 + 0, 900, 1000, 0xc7a97e);
    for (let v = MEETING.v0 + 100; v < MEETING.v1; v += 100) { const a = P(MEETING.u0, v), b = P(MEETING.u1, v); ground.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ width: INNER, color: INK, alpha: 0.35, join: 'round' }); }
    items.push({ k: depth(700, 1100), draw: (g) => { shadowOval(g, P(520, 900).x, P(520, 900).y + 20, 300); isoBox(g, 330, 560, 380, 560, 66, lit(0xb45309)); for (let i = 0; i < 6; i++) isoBox(g, 380 + (i % 2) * 190, 620 + Math.floor(i / 2) * 150, 40, 30, 5, lit(0xffffff), 66); } });
    const seatPts: [number, number][] = [[250, 640], [250, 820], [250, 1000], [800, 640], [800, 820], [800, 1000], [520, 500], [520, 1180]];
    seatPts.forEach(([u, v], i) => { if (u === 250 && v === 1000) return; seatedAt(items, u, v, 700 + i, 'sit', { outfit: 'suit' }); });
    items.push({ k: depth(300, 520), draw: (g) => { const f = P(190, 520); drawChar(g, f.x, f.y, seeded(5), 1.15, { pose: 'point', outfit: 'suit' }); } }); // presenter
    // glass front walls (translucent), drawn late in depth order
    items.push({ k: depth(960, 1400), draw: (g) => { wallQuad(g, 'B', 960, 400, 1400, 0, 250, 0xbae6fd, 0.22); wallQuad(g, 'A', 1400, 60, 960, 0, 250, 0xbae6fd, 0.22); for (let v = 400; v <= 1400; v += 250) wallQuad(g, 'B', 960, v - 3, v + 3, 0, 250, 0xe0f2fe, 0.9); for (let u = 60; u <= 960; u += 225) wallQuad(g, 'A', 1400, u - 3, u + 3, 0, 250, 0xe0f2fe, 0.9); } });
    label('MEETING ROOM 3', P(960, 1400, 280).x, P(960, 1400, 280).y, 34, 0x0369a1, world);
    blocked.push({ u0: 60, v0: 400, u1: 960, v1: 1400 });

    // ---- lounge: sofa, vending, ping-pong, cake landmark, recycling corner ----
    items.push({ k: depth(2520, 1620), draw: (g) => { shadowOval(g, P(2250, 1560).x, P(2250, 1560).y + 10, 260); isoBox(g, 2000, 1470, 520, 150, 70, lit(0x7c3aed)); isoBox(g, 2000, 1440, 520, 40, 130, lit(0x6d28d9)); } });
    items.push({ k: depth(2620, 460), draw: (g) => isoBox(g, 2500, 340, 120, 120, 250, lit(0x94a3b8)) });
    items.push({ k: depth(2800, 640), draw: (g) => { shadowOval(g, P(2560, 590).x, P(2560, 590).y + 12, 260); isoBox(g, 2330, 520, 460, 120, 70, lit(0x16a34a)); isoBox(g, 2554, 520, 12, 120, 22, lit(0xffffff), 70); } });
    items.push({ k: depth(2470, 1710), draw: (g) => { shadowOval(g, P(2400, 1650).x, P(2400, 1650).y + 14, 140); isoBox(g, 2290, 1560, 220, 150, 60, lit(0xf9a8d4)); isoBox(g, 2340, 1590, 120, 90, 55, lit(0xfef3c7), 60); for (let i = 0; i < 6; i++) { const p = P(2350 + i * 22, 1600 + (i % 2) * 40, 118); g.rect(p.x - 3, p.y - 22, 6, 24).fill(0x38bdf8).stroke({ width: INNER, color: INK }); g.poly([p.x, p.y - 40, p.x + 6, p.y - 24, p.x - 6, p.y - 24]).fill(0xf97316); } } });
    for (let i = 0; i < 9; i++) { const a = Math.PI * 2 * (i / 9); const u = 2400 + Math.cos(a) * 230, v = 1650 + Math.sin(a) * 200; const f = P(u, v); items.push({ k: depth(u, v), draw: (g) => drawChar(g, f.x, f.y, seeded(90 + i), 0.95, { pose: i % 2 ? 'cheer' : 'wave', palette: OFFICE_PALETTE }) }); }
    label('HAPPY BIRTHDAY KAREN', P(2400, 1650, 180).x, P(2400, 1650, 180).y, 28, 0xdb2777, world);
    label('(nobody knows who Karen is)', P(2400, 1650, 150).x, P(2400, 1650, 150).y, 18, 0x57534e, world);
    for (const [u, v] of [[2900, 1300], [2900, 1420], [2900, 1540]] as const) items.push({ k: depth(u + 100, v + 90), draw: (g) => { shadowOval(g, P(u + 50, v + 45).x, P(u + 50, v + 45).y + 8, 90); isoBox(g, u, v, 100, 90, 120, lit(pick(r, [0x16a34a, 0x2563eb, 0x64748b]))); } });
    label('RECYCLING (LOL)', P(2950, 1620, 40).x, P(2950, 1620, 40).y, 22, 0x57534e, world);
    blocked.push({ u0: 1950, v0: 260, u1: 3150, v1: 1750 });

    // ---- desk lattice (jittered so it doesn't read as a tidy grid) ----
    const sleepers = new Set([3, 8, 15, 22]);
    let di = 0;
    for (let bu = 340; bu < 4200; bu += 600) for (let bv = 700; bv < 4200; bv += 560) {
      const u0 = bu + (((bv / 560) | 0) % 2 ? 160 : 0) + (r() - 0.5) * 50, v0 = bv + (r() - 0.5) * 50;
      const c0 = P(u0 + 130, v0 + 55);
      if (!onScreen(c0.x, c0.y, W, H, 120)) continue;
      if (inside(u0 + 130, v0 + 55, KITCHEN, 120) || inside(u0 + 130, v0 + 55, MEETING, 160) || inside(u0 + 130, v0 + 55, LOUNGE, 140) || LANDMARKS.some((l) => inside(u0 + 130, v0 + 55, l, 200))) continue;
      if (!c.clear(c0.x, c0.y, 130)) continue;
      const idx = di++;
      deskAt(items, u0, v0, r);
      seatedAt(items, u0 + 70, v0 - 36, 1000 + idx * 2, sleepers.has(idx) ? 'sleep' : 'sit');
      seatedAt(items, u0 + 190, v0 - 36, 1001 + idx * 2);
      blocked.push({ u0: u0 - 40, v0: v0 - 120, u1: u0 + 300, v1: v0 + 150 });
    }

    // ---- gags ----
    const cryF = P(240, 2250); items.push({ k: depth(240, 2250), draw: (g) => drawChar(g, cryF.x, cryF.y, seeded(11), 1.05, { pose: 'cry', outfit: 'suit' }) });
    const bossF = P(1250, 1500); items.push({ k: depth(1250, 1500), draw: (g) => drawChar(g, bossF.x, bossF.y, seeded(21), 1.15, { pose: 'cheer', outfit: 'suit', holding: 'megaphone' }) });
    const l1 = P(2090, 1200), l2 = P(2160, 1185); items.push({ k: depth(2125, 1195), draw: (g) => { drawChar(g, l1.x, l1.y, seeded(31), 1, { pose: 'stand', outfit: 'dress' }); drawChar(g, l2.x, l2.y, seeded(32), 1, { pose: 'stand', flip: true, outfit: 'suit' }); g.circle(l1.x + 34, l1.y - 150, 9).fill(0xef4444).stroke(stroke); g.circle(l1.x + 52, l1.y - 150, 9).fill(0xef4444).stroke(stroke); g.poly([l1.x + 28, l1.y - 144, l1.x + 58, l1.y - 144, l1.x + 43, l1.y - 120]).fill(0xef4444).stroke(stroke); } });
    items.push({ k: depth(1900, 1900), draw: (g) => void g }); // keeps ordering stable near the laptop decoy

    // ---- crowd: seated + standing, clustered in aisles ----
    const free = (u: number, v: number) => !blocked.some((b) => inside(u, v, b, 30));
    landmarkItems(items, r);
    for (const l of LANDMARKS) blocked.push({ u0: l.u0 - 20, v0: l.v0 - 20, u1: l.u1 + 20, v1: l.v1 + 20 });
    // queues and crowds gathered around the landmarks
    queue(items, 900, 330, 0, 70, 6, 4000, { holding: 'cup', lanyard: true }); // kitchen queue for the coffee machine
    queue(items, 2200, 1010, 0, 70, 5, 4100, { holding: 'paper' }); // printer queue
    queue(items, 3150, 2560, -60, -12, 4, 4200, { holding: 'cup' }); // water cooler queue
    for (const [cu, cv] of [[1060, 2480], [2300, 3080], [2710, 2400], [3130, 2640], [1760, 3400]] as const) { const f = P(cu, cv); for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI + Math.PI * 0.15; const x = f.x + Math.cos(a) * 260 - 130, y = f.y + Math.sin(a) * 40 + 20; const q = unproject(x, y); if (!onScreen(x, y, W, H, 10)) continue; const seed = 5000 + i * 13 + Math.floor(cu); items.push({ k: depth(q.u, q.v), draw: (g) => drawChar(g, x, y, seeded(seed), 0.95, { pose: i % 2 ? 'cheer' : 'point', palette: OFFICE_PALETTE, lanyard: true }) }); } }
    // micro-stories scattered through the aisles
    for (let i = 0, placed = 0, guard = 0; placed < 26 && guard++ < 600; i++) {
      const x = 120 + r() * (W - 240), y = 420 + r() * (H - 520), q = unproject(x, y);
      if (q.u < WALL + 120 || q.v < WALL + 120 || !free(q.u, q.v) || !c.clear(x, y - 50, 120)) continue;
      story(items, placed, q.u, q.v, 7000 + placed * 17); placed++;
    }
    clutterItems(c, items, free, 150);
    camouflageItems(c, items, free, 42);
    clusterCrowd(c, items, 105, 8, (u, v) => free(u, v));
    crowdAt(c, items, 120, (u, v) => free(u, v));
    items.sort((a, b) => a.k - b.k);
    const scene = new Graphics();
    world.addChild(scene);
    for (const it of items) it.draw(scene);

    // ---- foreground framing: oversized plants and a cut-off desk along the bottom edge ----
    const fg = new Graphics();
    world.addChild(fg);
    for (const [x, y, s] of [[170, H - 40, 1.7], [W - 200, H - 30, 1.8], [W - 520, 360, 1.1]] as const) { shadowOval(fg, x, y + 90 * s, 90 * s); drawPlant(fg, x, y, s); }
    const fd = P(1500, 3700); isoBox(fg, 1500, 3700, 300, 120, 74, WOOD); void fd;
  },

  drawBonus(id, g, _r, hit) {
    if (id === 'terms-reader') {
      drawChar(g, hit.x, hit.y + 40, seeded(99), 0.62, { pose: 'carry', holding: 'paper', outfit: 'jumper' });
      g.roundRect(hit.x - 14, hit.y + 4, 28, 80, 3).fill(0xffffff).stroke(stroke);
      for (let i = 0; i < 7; i++) g.moveTo(hit.x - 9, hit.y + 14 + i * 10).lineTo(hit.x + 9, hit.y + 14 + i * 10).stroke({ width: INNER, color: 0x6b7280, join: 'round', cap: 'round' });
    } else drawOffset(id, g, hit.x, hit.y);
  },

  drawDecoy(id, g, r, hit) {
    const f = unproject(hit.x, hit.y + (id === 'coffee' ? 150 : id === 'tv' ? 290 : id === 'pigeon' ? 150 : 60));
    switch (id) {
      case 'coffee': {
        isoBox(g, f.u - 50, f.v - 40, 100, 80, 110, lit(0x374151), 110);
        isoBox(g, f.u - 36, f.v + 38, 72, 4, 56, lit(0x0f172a), 130);
        isoBox(g, f.u - 18, f.v + 20, 36, 30, 20, lit(0xffffff), 110);
        const t = P(f.u, f.v, 230); g.circle(t.x, t.y, 9).fill(0xef4444).stroke(stroke);
        break;
      }
      case 'laptop-guy': {
        shadowOval(g, hit.x + 10, hit.y + 80, 50);
        drawChar(g, hit.x, hit.y + 70, seeded(7), 1.15, { pose: 'stand', outfit: 'suit' });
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
      case 'pigeon': {
        const s = 1.4;
        g.ellipse(hit.x, hit.y, 30 * s, 20 * s).fill(0x94a3b8).stroke(stroke);
        g.circle(hit.x + 26 * s, hit.y - 14 * s, 12 * s).fill(0x64748b).stroke(stroke);
        g.poly([hit.x + 36 * s, hit.y - 14 * s, hit.x + 48 * s, hit.y - 11 * s, hit.x + 36 * s, hit.y - 8 * s]).fill(0xf59e0b).stroke({ width: INNER, color: INK, join: 'round' });
        g.circle(hit.x + 29 * s, hit.y - 17 * s, 3).fill(0xffffff).stroke({ width: INNER, color: INK });
        g.poly([hit.x, hit.y - 6, hit.x - 26 * s, hit.y - 32 * s, hit.x - 10 * s, hit.y]).fill(0x64748b).stroke(stroke);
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
