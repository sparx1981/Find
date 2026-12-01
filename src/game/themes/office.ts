import { Container, Graphics } from 'pixi.js';
import { drawLeaf, drawPlant, label, leafCluster, pick, seeded, setShadowTint, type Rnd, type Theme, type ThemeCtx } from '../common';
import { OFFICE_PALETTE, actionMark, drawChar, type CharOpts, type Pose } from '../characters';
import { OFFICE_STYLE, applyStyle, style } from '../style';
import { INK, INNER, LW, P, depth, hash, inkLine, inkLineTo, inkPath, isoBox, isoFloor, lit, shade, shadowOval, unproject, wallQuad, type Shades } from '../iso';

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
    else if (k === 4) g.moveTo(x, y).quadraticCurveTo(x + 14, y + 12, x + 30, y).stroke({ width: LW, color: INK, join: 'round', cap: 'round' }); // cable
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
  // 20px extruded wall caps and protruding pillars (between windows / fridge and TV)
  isoBox(g, WALL, WALL - 40, 3740, 40, 20, lit(0xf4efe0), WALL_H);
  isoBox(g, WALL - 40, WALL, 40, 3740, 20, lit(0xf4efe0), WALL_H);
  for (const v of [1420, 1830, 2240, 2650]) isoBox(g, WALL, v, 50, 50, WALL_H, lit(0x8fd3c9));
  isoBox(g, 1590, WALL, 60, 50, WALL_H, lit(0x8fd3c9));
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
  census.push({ x: f.x, y: f.y });
  items.push({ k: depth(u, v) - 1, draw: (g) => { chair(g, f.x, f.y); drawChar(g, f.x, f.y + 16, seeded(seed), 1, { pose, outfit: 'shirt', palette: OFFICE_PALETTE, lanyard: true, ...extra }); } });
}

function deskAt(items: Item[], u0: number, v0: number, r: Rnd) {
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

function crowdAt(c: ThemeCtx, items: Item[], count: number, pred: (u: number, v: number, x: number, y: number) => boolean, opts: CharOpts = {}) {
  const { r, W, H } = c;
  let placed = 0, guard = 0;
  while (placed < count && guard++ < count * 80) {
    const x = 40 + r() * (W - 80), y = 330 + r() * (H - 330 + 40);
    const { u, v } = unproject(x, y);
    if (u < WALL + 60 || v < WALL + 60 || !pred(u, v, x, y) || !c.clear(x, y - 50, 60)) continue;
    const s = style.character.scaleMin + r() * (style.character.scaleMax - style.character.scaleMin);
    census.push({ x, y });
    const o: CharOpts = { palette: OFFICE_PALETTE, lanyard: r() < 0.5, flip: r() < 0.5, holding: r() < 0.28 ? 'cup' : r() < 0.1 ? 'paper' : r() < 0.05 ? 'box' : 'none', ...opts };
    const seed = Math.floor(r() * 1e9);
    items.push({ k: depth(u, v), draw: (g) => drawChar(g, x, y, seeded(seed), s, o) });
    placed++;
  }
}

/* ---------------- landmarks, queues, stories, clusters ---------------- */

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

function landmarkItems(items: Item[], r: Rnd, late: (() => void)[]) {
  // giant stapler (arena): body, arm, anvil plate, staple strip
  items.push({ k: depth(1320, 1760), draw: (g) => { const b = P(1100, 1680); shadowOval(g, b.x, b.y + 24, 330); isoBox(g, 880, 1600, 440, 160, 64, lit(0xdc2626)); isoBox(g, 910, 1620, 360, 120, 56, lit(0xb91c1c), 64); isoBox(g, 1230, 1606, 80, 148, 12, lit(0xcbd5e1), 64); for (let i = 0; i < 5; i++) isoBox(g, 960 + i * 60, 1740, 36, 8, 14, lit(0x9ca3af), 4); for (let i = 0; i < 4; i++) { const a = P(950 + i * 80, 1720, 64); inkLine(g, a.x, a.y, a.x + 22, a.y - 8); g.stroke({ width: INNER, color: INK, join: 'round', cap: 'round' }); } // arm seams
    for (let i = 0; i < 9; i++) { const q = P(930 + i * 42, 1760, 22); for (const [w, col] of [[3, 0xcbd5e1], [INNER, INK]] as const) { g.moveTo(q.x - 9, q.y); inkLineTo(g, q.x - 9, q.y, q.x - 9, q.y - 13); inkLineTo(g, q.x - 9, q.y - 13, q.x + 9, q.y - 13); inkLineTo(g, q.x + 9, q.y - 13, q.x + 9, q.y); g.stroke({ width: w, color: col, join: 'round', cap: 'round' }); } } // metallic staples sticking out
    const st = P(1040, 1640, 124); g.poly([st.x - 44, st.y - 10, st.x + 44, st.y - 14, st.x + 44, st.y + 12, st.x - 44, st.y + 16]).fill(0xfacc15).stroke({ width: INNER + 0.5, color: INK, join: 'round' }); for (let k = 0; k < 3; k++) { inkLine(g, st.x - 30, st.y - 5 + k * 7, st.x + 30 - k * 8, st.y - 7 + k * 7); g.stroke({ width: 1.2, color: INK, join: 'round', cap: 'round' }); } g.circle(st.x - 34, st.y + 1, 5).fill(0xe63946).stroke({ width: 1.2, color: INK }); // brand stamp
    const pj = P(1290, 1700, 58); g.poly([pj.x - 4, pj.y + 6, pj.x + 6, pj.y - 26, pj.x + 22, pj.y - 12, pj.x + 30, pj.y - 34, pj.x + 44, pj.y - 6, pj.x + 52, pj.y - 20, pj.x + 54, pj.y + 12]).fill(0xffffff).stroke({ width: INNER + 0.5, color: INK, join: 'round' }); inkLine(g, pj.x + 8, pj.y - 12, pj.x + 40, pj.y); g.stroke({ width: 1.2, color: INK, alpha: 0.6, cap: 'round' }); } }); // paper jam
  // birthday cake (arena)
  items.push({ k: depth(1360, 1260), draw: (g) => { const b = P(1250, 1180); shadowOval(g, b.x, b.y + 14, 150); isoBox(g, 1140, 1100, 220, 160, 60, lit(0xf9a8d4)); isoBox(g, 1190, 1130, 120, 100, 55, lit(0xfef3c7), 60); for (let i = 0; i < 6; i++) { const p = P(1200 + i * 20, 1140 + (i % 2) * 40, 118); g.rect(p.x - 3, p.y - 22, 6, 24).fill(0x38bdf8).stroke({ width: INNER, color: INK }); g.poly([p.x, p.y - 40, p.x + 6, p.y - 24, p.x - 6, p.y - 24]).fill(0xf97316).stroke({ width: INNER, color: INK, join: 'round' }); } for (let i = 0; i < 6; i++) { const a = P(1146 + i * 36, 1260, 30); g.circle(a.x, a.y, 7).fill(0xffffff).stroke({ width: INNER, color: INK }); } } });
  late.push(() => {});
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

const SKIN_TONES = [0xf5d0b0, 0xe0ac82, 0xc68642, 0x8d5524, 0xffdbac, 0x6b4423];

/** Every placed character is recorded here so the density pass can find sparse 256x256 sectors. */
const census: { x: number; y: number }[] = [];

/** S-curve walkway (screen space) from bottom-left to top-right: a cubic Bezier the crowd leaves clear. */
const SPLINE = [{ x: 180, y: 2500 }, { x: 1800, y: 2650 }, { x: 2300, y: 700 }, { x: 3900, y: 650 }];
const bez = (t: number) => { const m = 1 - t, a = m * m * m, b = 3 * m * m * t, c = 3 * m * t * t, d = t * t * t; return { x: a * SPLINE[0].x + b * SPLINE[1].x + c * SPLINE[2].x + d * SPLINE[3].x, y: a * SPLINE[0].y + b * SPLINE[1].y + c * SPLINE[2].y + d * SPLINE[3].y }; };
const SPLINE_PTS = Array.from({ length: 121 }, (_, i) => bez(i / 120));
const nearSpline = (x: number, y: number, d: number) => SPLINE_PTS.some((q) => Math.hypot(q.x - x, q.y - y) < d);

/** Static decoration along the walkway: scuffed footprints and dropped papers. */
function drawWalkway(g: Graphics, r: Rnd) {
  let acc = 0, n = 0;
  for (let i = 1; i < SPLINE_PTS.length; i++) {
    const a = SPLINE_PTS[i - 1], b = SPLINE_PTS[i], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy);
    acc += l;
    if (acc < 80) continue;
    acc = 0; n++;
    const nx = -dy / l, ny = dx / l, side = n % 2 ? 1 : -1, ang = Math.atan2(dy, dx);
    const x = b.x + nx * 14 * side + (r() - 0.5) * 8, y = b.y + ny * 14 * side + (r() - 0.5) * 8;
    const pts: number[] = [];
    for (let k = 0; k < 12; k++) { const t = (k / 12) * Math.PI * 2, px = Math.cos(t) * 11, py = Math.sin(t) * 5; pts.push(x + px * Math.cos(ang) - py * Math.sin(ang), y + px * Math.sin(ang) + py * Math.cos(ang)); }
    g.poly(pts).fill({ color: 0x6b5a3c, alpha: 0.35 }).stroke({ width: INNER, color: INK, alpha: 0.55, join: 'round', cap: 'round' });
    if (n % 3 === 0) { const px = x + nx * 30 * side, py = y + ny * 30 * side, a2 = r() * 3; g.poly([px - 10, py - 7, px + 10, py - 7 + a2, px + 10, py + 7 + a2, px - 10, py + 7]).fill(0xffffff).stroke({ width: INNER + 0.25, color: INK, join: 'round' }); g.moveTo(px - 6, py - 2).lineTo(px + 6, py - 2).moveTo(px - 6, py + 2).lineTo(px + 3, py + 2).stroke({ width: 1.2, color: INK, alpha: 0.5, cap: 'round' }); }
  }
}

function put(items: Item[], u: number, v: number, seed: number, o: CharOpts = {}, s = 1) {
  const f = P(u, v);
  census.push({ x: f.x, y: f.y });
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

function clusterCrowd(c: ThemeCtx, items: Item[], clusters: number, per: number, pred: (u: number, v: number, x: number, y: number) => boolean) {
  const { r, W, H } = c;
  let made = 0, guard = 0;
  while (made < clusters && guard++ < clusters * 60) {
    const cx = 120 + r() * (W - 240), cy = 380 + r() * (H - 380);
    const { u, v } = unproject(cx, cy);
    if (u < WALL + 100 || v < WALL + 100 || !pred(u, v, cx, cy)) continue;
    const n = per - 2 + Math.floor(r() * 5);
    for (let i = 0; i < n; i++) {
      const x = cx + (r() - 0.5) * 210, y = cy + (r() - 0.5) * 120;
      const q = unproject(x, y);
      if (!onScreen(x, y, W, H, 20) || q.u < WALL + 60 || q.v < WALL + 60 || !pred(q.u, q.v, x, y) || !c.clear(x, y - 50, 55)) continue;
      const seed = Math.floor(r() * 1e9), s = style.character.scaleMin + r() * (style.character.scaleMax - style.character.scaleMin);
      census.push({ x, y });
      const o: CharOpts = { palette: OFFICE_PALETTE, lanyard: r() < 0.5, flip: (cx - x) < 0 ? true : r() < 0.2, holding: r() < 0.25 ? 'cup' : 'none' };
      items.push({ k: depth(q.u, q.v), draw: (g) => drawChar(g, x, y, seeded(seed), s, o) });
    }
    made++;
  }
}


/** Swivel office chair: five-star base with casters, gas stem, seat and curved back. */
function swivelChair(g: Graphics, x: number, y: number, col = 0x1f2937) {
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; inkLine(g, x, y - 14, x + Math.cos(a) * 30, y - 4 + Math.sin(a) * 9); g.stroke({ width: 4, color: INK, join: 'round', cap: 'round' }); g.circle(x + Math.cos(a) * 30, y - 4 + Math.sin(a) * 9, 4).fill(0x6b7280).stroke({ width: INNER, color: INK }); }
  g.rect(x - 4, y - 50, 8, 38).fill(0x6b7280).stroke({ width: INNER, color: INK, join: 'round' });
  g.ellipse(x, y - 52, 28, 14).fill(col).stroke(stroke);
  g.roundRect(x - 24, y - 100, 48, 46, 12).fill(col).stroke(stroke);
}

/** Outlined sign mounted on a stick / stand so text never floats over heads. Drawn last (above the crowd); text added via `late`. */
function signBoard(items: Item[], late: (() => void)[], world: Container, text: string, sub: string | null, cx: number, cy: number, w: number, kind: 'wood' | 'card', foot: { x: number; y: number } | null, cords = false) {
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
  late.push(() => { label(text, cx, cy - (sub ? 10 : 0) + 2, sub ? 24 : 26, 0x26201e, world); if (sub) label(sub, cx, cy + 18, 15, 0x4a3b2a, world); });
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

export const officeTheme: Theme = {
  absolute: true,

  drawBase(c: ThemeCtx) {
    const { world, W, H, r, clear } = c;
    applyStyle(OFFICE_STYLE);
    census.length = 0;
    setShadowTint((x, y) => {
      const { u, v } = unproject(x, y);
      if (inside(u, v, KITCHEN_FLOOR) || inside(u, v, PRINT_FLOOR)) return style.zones.service.colors[1];
      if (inside(u, v, LOUNGE)) return style.zones.lounge.colors[0];
      if (inside(u, v, MEETING)) return 0xc7a97e;
      return style.zones.primary.colors[0];
    });
    const ground = new Graphics();
    world.addChild(ground);
    drawSkyline(ground, W, r);
    skylineWavers(ground, r);
    drawFloor(ground, W, H, r);
    drawWalls(ground, r);
    drawLitter(ground, W, H, r, clear);
    drawWalkway(ground, r);

    const items: Item[] = [];
    const blocked: Rect[] = [];
    const late: (() => void)[] = [];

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
    label('KITCHEN', P(1000, 40, 360).x, P(1000, 40, 360).y, 38, 0x6b5f4e, world);
    blocked.push({ u0: 560, v0: 0, u1: 1620, v1: 330 });

    // ---- All-Hands Town Hall: open-cutaway glass meeting room (no opaque roof) ----
    isoFloor(ground, MEETING.u0, MEETING.v0, 900, 1000, 0xc7a97e);
    for (let v = MEETING.v0 + 100; v < MEETING.v1; v += 100) { const a = P(MEETING.u0, v), b = P(MEETING.u1, v); inkLine(ground, a.x, a.y, b.x, b.y); ground.stroke({ width: INNER, color: INK, alpha: 0.35, join: 'round' }); }
    const tCu = 520, tCv = 900;
    const seatA = (i: number) => (i / 14) * Math.PI * 2 + 0.15;
    items.push({ k: depth(tCu, tCv), draw: (g) => {
      const base = P(tCu, tCv); shadowOval(g, base.x, base.y + 16, 250);
      const ring = (z: number) => Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * Math.PI * 2, q = P(tCu + Math.cos(a) * 190, tCv + Math.sin(a) * 330, z); return [q.x + (hash(i, z) - 0.5) * 2.4, q.y + (hash(z, i) - 0.5) * 2.4]; }).flat();
      for (let z = 0; z <= 62; z += 6) g.poly(ring(z)).fill(shade(0xe39a54, 0.7)); // extruded rim (flat shade)
      g.poly(ring(66)).fill(0xf2b36a).stroke(stroke); // open table top
      for (let k = 1; k < 5; k++) { const a = P(tCu - 150, tCv - 250 + k * 100, 66), b = P(tCu + 150, tCv - 250 + k * 100 + 12, 66); inkLine(g, a.x, a.y, b.x, b.y); g.stroke({ width: INNER, color: INK, alpha: 0.2, join: 'round', cap: 'round' }); } // woodgrain
      for (let i = 0; i < 14; i++) { // laptops, mugs, charts and papers in front of every seat
        const a = seatA(i), u = tCu + Math.cos(a) * 120, v = tCv + Math.sin(a) * 215, kind = i % 4;
        if (kind === 0 || kind === 2) { isoBox(g, u - 24, v - 16, 48, 32, 4, lit(0x9ca3af), 66); isoBox(g, u - 24, v - 16 - (Math.sin(a) > 0 ? 0 : 0), 48, 5, 34, lit(i % 3 ? 0x38bdf8 : 0xfacc15), 70); }
        else if (kind === 1) { const q = P(u, v, 66); g.poly([q.x - 22, q.y - 8, q.x + 22, q.y - 12, q.x + 22, q.y + 8, q.x - 22, q.y + 12]).fill(0xffffff).stroke({ width: INNER + 0.25, color: INK, join: 'round' }); for (let b = 0; b < 4; b++) g.rect(q.x - 16 + b * 9, q.y + 6 - (b * 5 + 4), 6, b * 5 + 4).fill([0xe63946, 0x38bdf8, 0xffd166, 0x34d399][b]).stroke({ width: 1, color: INK }); } // bar chart
        else { const q = P(u, v, 66); g.poly([q.x - 18, q.y - 8, q.x + 18, q.y - 10, q.x + 16, q.y + 8, q.x - 20, q.y + 10]).fill(0xffffff).stroke({ width: INNER + 0.25, color: INK, join: 'round' }); inkLine(g, q.x - 12, q.y - 2, q.x + 10, q.y - 3); g.stroke({ width: 1.2, color: INK, alpha: 0.6, cap: 'round' }); }
        isoBox(g, u + 36, v + 14, 14, 14, 16, lit([0xe63946, 0xffffff, 0xffd166, 0x7dd3fc][i % 4]), 66); // mug
      }
      const m = P(tCu, tCv, 66); g.circle(m.x, m.y, 10).fill(0x1f2937).stroke({ width: INNER, color: INK }); // speakerphone
    } });
    for (let i = 0; i < 14; i++) {
      const a = seatA(i), u = tCu + Math.cos(a) * 275, v = tCv + Math.sin(a) * 430, f = P(u, v);
      census.push(f);
      items.push({ k: depth(u, v), draw: (g) => {
        swivelChair(g, f.x, f.y, [0x1f2937, 0x2563eb, 0x6d28d9, 0xe63946][i % 4]);
        drawChar(g, f.x, f.y + 14, seeded(700 + i), 0.95, { pose: i === 3 ? 'sleep' : 'sit', outfit: i % 3 ? 'suit' : 'shirt', facing: i % 2 ? 'FL' : 'FR', expression: i === 8 || i === 9 ? 4 : undefined, palette: OFFICE_PALETTE });
        if (i === 8) actionMark(g, f.x + 44, f.y - 118, '!', 1.1);
        if (i === 9) actionMark(g, f.x - 44, f.y - 118, '?', 1.1);
        if (i === 3) { for (let z = 0; z < 3; z++) { const zx = f.x + 36 + z * 12, zy = f.y - 120 - z * 16, zs = 6 + z * 2; g.moveTo(zx - zs, zy - zs); inkLineTo(g, zx - zs, zy - zs, zx + zs, zy - zs); inkLineTo(g, zx + zs, zy - zs, zx - zs, zy + zs); inkLineTo(g, zx - zs, zy + zs, zx + zs, zy + zs); g.stroke({ width: INNER + 0.25, color: INK, join: 'round', cap: 'round' }); } } // snoring Zs
      } });
    }
    // presenter at a free-standing whiteboard with a scribbled chart
    items.push({ k: depth(260, 770), draw: (g) => {
      const b = P(150, 790); shadowOval(g, b.x, b.y + 12, 120);
      for (const v of [655, 905]) isoBox(g, 130, v, 12, 12, 70, lit(0x6b7280)); // legs
      isoBox(g, 126, 640, 20, 290, 200, lit(0xf8fafc), 70); // board
      for (let k = 0; k < 5; k++) { const bar = 30 + ((k * 47) % 90); wallQuad(g, 'B', 146, 700 + k * 40, 718 + k * 40, 100, 100 + bar, [0xe63946, 0x38bdf8, 0xffd166, 0x34d399, 0xa855f7][k], 1, true); }
      const a1 = P(146, 690, 230), a2 = P(146, 910, 250); inkLine(g, a1.x, a1.y, a2.x, a2.y); g.stroke({ width: INNER + 0.5, color: 0xe63946, join: 'round', cap: 'round' }); // trend line
      const pf = P(260, 770); drawChar(g, pf.x, pf.y, seeded(5), 1.15, { pose: 'point', outfit: 'suit', facing: 'FR', expression: 1 });
    } });
    // translucent glass walls and an open top rim with mullions
    items.push({ k: depth(960, 1400), draw: (g) => {
      wallQuad(g, 'B', 960, 400, 1400, 0, 250, 0xbae6fd, 0.22); wallQuad(g, 'A', 1400, 60, 960, 0, 250, 0xbae6fd, 0.22);
      for (let v = 400; v <= 1400; v += 250) wallQuad(g, 'B', 960, v - 3, v + 3, 0, 250, 0xe0f2fe, 0.9);
      for (let u = 60; u <= 960; u += 225) wallQuad(g, 'A', 1400, u - 3, u + 3, 0, 250, 0xe0f2fe, 0.9);
      wallQuad(g, 'B', 960, 400, 1400, 244, 256, 0x9bd6f2); wallQuad(g, 'A', 1400, 60, 960, 244, 256, 0x9bd6f2); // open cutaway rim
    } });
    { const sp = P(960, 1400, 300); signBoard(items, late, world, 'MEETING ROOM 3', null, sp.x, sp.y, 280, 'card', null, true); }
    blocked.push({ u0: 60, v0: 400, u1: 960, v1: 1400 });

    // ---- lounge: cushioned sofa, ping-pong, vending, beanbags and a cluttered coffee table on the terracotta rug ----
    items.push({ k: depth(2520, 1480), draw: (g) => isoBox(g, 2000, 1440, 520, 40, 130, lit(0x6d28d9)) }); // sofa back
    items.push({ k: depth(2520, 1700), draw: (g) => {
      shadowOval(g, P(2250, 1560).x, P(2250, 1560).y + 10, 260);
      isoBox(g, 2000, 1480, 520, 140, 70, lit(0x7c3aed));
      for (let i = 1; i < 4; i++) { const a = P(2000 + i * 130, 1620, 4), b = P(2000 + i * 130, 1620, 66); inkLine(g, a.x, a.y, b.x, b.y); g.stroke({ width: INNER, color: INK, join: 'round', cap: 'round' }); const bt = P(2000 + i * 130, 1620, 36); g.circle(bt.x, bt.y, 3).fill(0x5b21b6).stroke({ width: INNER, color: INK }); } // cushion seams + buttons
      for (let i = 0; i < 4; i++) { const a = P(2000 + i * 130 + 10, 1440, 40), b = P(2000 + i * 130 + 120, 1440, 40); inkLine(g, a.x, a.y, b.x, b.y); g.stroke({ width: INNER, color: INK, alpha: 0.5, join: 'round', cap: 'round' }); }
    } });
    for (let i = 0; i < 3; i++) { const u = 2340 + i * 90, v = 1530, f = P(u, v); census.push({ x: f.x, y: f.y }); items.push({ k: depth(2520, 1590), draw: (g) => drawChar(g, f.x, f.y + 4, seeded(800 + i), 1, { pose: 'sit', palette: OFFICE_PALETTE, outfit: i % 2 ? 'hoodie' : 'jumper' }) }); } // people lounging on the sofa
    items.push({ k: depth(2520, 1700) + 1, draw: (g) => { // someone napping across the sofa, plus throw pillows and fabric wrinkles
      for (const [u, col] of [[2340, 0xffd166], [2500, 0x2dd4bf]] as const) { const q = P(u, 1500, 70); g.poly([q.x - 26, q.y - 4, q.x + 22, q.y - 10, q.x + 26, q.y - 40, q.x - 22, q.y - 34]).fill(col).stroke({ width: LW, color: INK, join: 'round', cap: 'round' }); inkLine(g, q.x - 16, q.y - 20, q.x + 16, q.y - 24); g.stroke({ width: INNER, color: INK, alpha: 0.6, cap: 'round' }); }
      for (let k = 0; k < 7; k++) { const a = P(2030 + k * 70, 1500 + (k % 2) * 40, 70); g.moveTo(a.x, a.y).quadraticCurveTo(a.x + 12, a.y - 6, a.x + 26, a.y + 2).stroke({ width: INNER, color: INK, alpha: 0.45, join: 'round', cap: 'round' }); }
      const h0 = P(2050, 1545, 92), f0 = P(2280, 1545, 84);
      g.poly([h0.x, h0.y - 16, f0.x, f0.y - 22, f0.x + 6, f0.y + 14, h0.x + 4, h0.y + 24]).fill(0x6366f1).stroke({ width: LW, color: INK, join: 'round', cap: 'round' });
      for (let k = 1; k < 4; k++) { inkLine(g, h0.x + k * 55, h0.y - 12 + k * 4, h0.x + k * 55 + 4, h0.y + 22 + k * 3); g.stroke({ width: INNER, color: INK, alpha: 0.4, cap: 'round' }); }
      g.ellipse(f0.x + 18, f0.y + 8, 15, 8).fill(0xf3f4f6).stroke({ width: LW, color: INK }); g.ellipse(f0.x + 16, f0.y - 10, 14, 8).fill(0x2b2b2b).stroke({ width: LW, color: INK }); // sneakers over the arm
      g.circle(h0.x - 10, h0.y, 22).fill(0xe0ac82).stroke({ width: LW, color: INK }); g.moveTo(h0.x - 28, h0.y - 6).quadraticCurveTo(h0.x - 10, h0.y - 30, h0.x + 8, h0.y - 8).fill(0x3b2a20).stroke({ width: LW, color: INK, join: 'round' });
      for (const dx of [-17, -3]) g.moveTo(h0.x + dx - 4, h0.y + 2).quadraticCurveTo(h0.x + dx, h0.y + 6, h0.x + dx + 4, h0.y + 2).stroke({ width: INNER, color: INK, cap: 'round' }); // closed eyes
      for (let z = 0; z < 3; z++) { const zx = h0.x - 40 - z * 14, zy = h0.y - 40 - z * 18, zs = 6 + z * 2; g.moveTo(zx - zs, zy - zs); inkLineTo(g, zx - zs, zy - zs, zx + zs, zy - zs); inkLineTo(g, zx + zs, zy - zs, zx - zs, zy + zs); inkLineTo(g, zx - zs, zy + zs, zx + zs, zy + zs); g.stroke({ width: INNER + 0.25, color: INK, join: 'round', cap: 'round' }); }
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
    landmarkItems(items, r, late);
    for (const l of LANDMARKS) blocked.push({ u0: l.u0 - 20, v0: l.v0 - 20, u1: l.u1 + 20, v1: l.v1 + 20 });
    const free = (u: number, v: number) => !blocked.some((b) => inside(u, v, b, 30));
    { const cs = P(1250, 1180, 220), ct = P(1250, 1180, 118); signBoard(items, late, world, 'HAPPY BIRTHDAY KAREN', '(nobody knows who Karen is)', cs.x, cs.y, 330, 'card', { x: ct.x, y: ct.y }); }
    { const ws = P(1190, 1500, 170), wf = P(1190, 1500); signBoard(items, late, world, 'ALL-HANDS TOWN HALL', null, ws.x, ws.y, 340, 'wood', { x: wf.x, y: wf.y }); }

    // ---- desk lattice (jittered, leaves the walkway clear) ----
    const sleepers = new Set([3, 8, 15, 22]);
    let di = 0;
    for (let bu = 340; bu < 4200; bu += 600) for (let bv = 700; bv < 4200; bv += 560) {
      const u0 = bu + (((bv / 560) | 0) % 2 ? 160 : 0) + (r() - 0.5) * 50, v0 = bv + (r() - 0.5) * 50;
      const c0 = P(u0 + 130, v0 + 55);
      if (!onScreen(c0.x, c0.y, W, H, 120)) continue;
      if (inside(u0 + 130, v0 + 55, KITCHEN, 120) || inside(u0 + 130, v0 + 55, MEETING, 160) || inside(u0 + 130, v0 + 55, LOUNGE, 140) || LANDMARKS.some((l) => inside(u0 + 130, v0 + 55, l, 220))) continue;
      if (nearSpline(c0.x, c0.y, 170) || !c.clear(c0.x, c0.y, 130)) continue;
      const idx = di++;
      deskAt(items, u0, v0, r);
      seatedAt(items, u0 + 70, v0 - 36, 1000 + idx * 2, sleepers.has(idx) ? 'sleep' : 'sit');
      seatedAt(items, u0 + 190, v0 - 36, 1001 + idx * 2);
      blocked.push({ u0: u0 - 40, v0: v0 - 120, u1: u0 + 300, v1: v0 + 150 });
    }

    // ---- gags ----
    const cryF = P(240, 2250); census.push(cryF); items.push({ k: depth(240, 2250), draw: (g) => drawChar(g, cryF.x, cryF.y, seeded(11), 1.05, { pose: 'cry', outfit: 'suit' }) });
    const bossF = P(1450, 1480); census.push(bossF); items.push({ k: depth(1450, 1480), draw: (g) => drawChar(g, bossF.x, bossF.y, seeded(21), 1.15, { pose: 'cheer', outfit: 'suit', holding: 'megaphone' }) });
    const l1 = P(2090, 1200), l2 = P(2160, 1185); census.push(l1, l2); items.push({ k: depth(2125, 1195), draw: (g) => { drawChar(g, l1.x, l1.y, seeded(31), 1, { pose: 'stand', outfit: 'dress', facing: 'FR' }); drawChar(g, l2.x, l2.y, seeded(32), 1, { pose: 'stand', flip: true, outfit: 'suit', facing: 'FL' }); g.circle(l1.x + 34, l1.y - 150, 9).fill(0xe63946).stroke(stroke); g.circle(l1.x + 52, l1.y - 150, 9).fill(0xe63946).stroke(stroke); g.poly([l1.x + 28, l1.y - 144, l1.x + 58, l1.y - 144, l1.x + 43, l1.y - 120]).fill(0xe63946).stroke(stroke); } });

    // ---- Town Hall arena: 130 spectators ringed around the cake, stapler and glass room ----
    const arenaScreen = P(ARENA.u, ARENA.v);
    for (let placed = 0, guard = 0; placed < 130 && guard++ < 9000;) {
      const a = r() * Math.PI * 2, rad = 380 + r() * 440, u = ARENA.u + Math.cos(a) * rad, v = ARENA.v + Math.sin(a) * rad * 0.9;
      if (u < WALL + 90 || v < WALL + 90 || inside(u, v, MEETING, 20) || !free(u, v)) continue;
      const f = P(u, v);
      if (!onScreen(f.x, f.y, W, H, 10) || !c.clear(f.x, f.y - 50, 55)) continue;
      const seed = 9000 + placed * 7, pose = pick(r, ['cheer', 'wave', 'cheer', 'point', 'phone'] as Pose[]);
      census.push(f);
      items.push({ k: depth(u, v), draw: (g) => drawChar(g, f.x, f.y, seeded(seed), 0.9 + r() * 0.2, { pose, palette: OFFICE_PALETTE, lanyard: true, flip: f.x < arenaScreen.x, facing: seed % 2 ? 'FL' : 'FR' }) });
      placed++;
    }
    // ping-pong spectators and queues
    for (let placed = 0, guard = 0; placed < 25 && guard++ < 3000;) {
      const a = r() * Math.PI * 2, rad = 210 + r() * 120, u = 2560 + Math.cos(a) * rad * 1.3, v = 580 + Math.sin(a) * rad * 0.8;
      if (inside(u, v, { u0: 2330, v0: 520, u1: 2790, v1: 640 }, 20) || u < WALL + 90 || v < WALL + 90) continue;
      const f = P(u, v); if (!onScreen(f.x, f.y, W, H, 10) || !c.clear(f.x, f.y - 50, 55)) continue;
      put(items, u, v, 9500 + placed * 5, { pose: pick(r, ['cheer', 'wave', 'point'] as Pose[]), flip: f.x < P(2560, 580).x }); placed++;
    }
    queue(items, 900, 330, 0, 70, 9, 4000, { holding: 'cup', lanyard: true }); // kitchen queue for the coffee machine
    queue(items, 2200, 1010, 0, 70, 5, 4100, { holding: 'paper' }); // printer queue
    queue(items, 3150, 2560, -60, -12, 5, 4200, { holding: 'cup' }); // water cooler queue
    for (const [cu, cv] of [[2300, 3080], [2710, 2400], [3130, 2640], [1760, 3400]] as const) { const f = P(cu, cv); for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI + Math.PI * 0.15; const x = f.x + Math.cos(a) * 260 - 130, y = f.y + Math.sin(a) * 40 + 20; const q = unproject(x, y); if (!onScreen(x, y, W, H, 10)) continue; const seed = 5000 + i * 13 + Math.floor(cu); census.push({ x, y }); items.push({ k: depth(q.u, q.v), draw: (g) => drawChar(g, x, y, seeded(seed), 0.95, { pose: i % 2 ? 'cheer' : 'point', palette: OFFICE_PALETTE, lanyard: true }) }); } }

    // ---- S-curve walkway: directional walkers heading up-right (away) and down-left (toward us) ----
    for (let i = 0; i < 44; i++) {
      const t = 0.03 + (i / 44) * 0.94 + (r() - 0.5) * 0.01, p = bez(t), p2 = bez(Math.min(1, t + 0.01)), dx = p2.x - p.x, dy = p2.y - p.y, l = Math.hypot(dx, dy) || 1;
      const off = (r() - 0.5) * 36, x = p.x + (-dy / l) * off, y = p.y + (dx / l) * off, q = unproject(x, y);
      if (!onScreen(x, y, W, H, 10) || !c.clear(x, y - 50, 45) || !free(q.u, q.v)) continue;
      census.push({ x, y });
      const seed = 6000 + i * 11, away = i % 2 === 0;
      items.push({ k: depth(q.u, q.v), draw: (g) => drawChar(g, x, y, seeded(seed), 0.95 + r() * 0.15, { pose: 'walk', palette: OFFICE_PALETTE, facing: away ? 'BR' : 'FL', holding: seed % 3 === 0 ? 'paper' : seed % 3 === 1 ? 'clipboard' : 'none', flip: !away }) });
    }

    // ---- micro-stories where hands and props overlap ----
    for (let placed = 0, guard = 0; placed < 30 && guard++ < 700;) {
      const x = 120 + r() * (W - 240), y = 420 + r() * (H - 520), q = unproject(x, y);
      if (q.u < WALL + 120 || q.v < WALL + 120 || !free(q.u, q.v) || nearSpline(x, y, 80) || !c.clear(x, y - 50, 120)) continue;
      story(items, placed, q.u, q.v, 7000 + placed * 17); placed++;
    }
    clutterItems(c, items, (u, v) => free(u, v), 150);
    camouflageItems(c, items, (u, v) => free(u, v), 44);
    const away = (u: number, v: number, x: number, y: number) => free(u, v) && !nearSpline(x, y, style.perspective.walkwayClear);
    clusterCrowd(c, items, 62, 8, away);
    crowdAt(c, items, 70, (u, v, x, y) => away(u, v, x, y));

    // ---- 256x256 density guarantee: any sparse sector gets a local micro-story cluster ----
    const sec = style.density.sector;
    for (let sy = 340; sy < H; sy += sec) for (let sx = 0; sx < W; sx += sec) {
      const cx = sx + sec / 2, cy = sy + sec / 2, q = unproject(cx, cy);
      if (q.u < WALL + 140 || q.v < WALL + 140 || !free(q.u, q.v) || nearSpline(cx, cy, 40)) continue;
      const have = census.filter((p) => p.x >= sx && p.x < sx + sec && p.y >= sy && p.y < sy + sec).length;
      if (have >= style.density.minPerSector) continue;
      let need = style.density.minPerSector - have + 2;
      for (let guard = 0; need > 0 && guard < need * 50; guard++) {
        const x = sx + 14 + r() * (sec - 28), y = sy + 14 + r() * (sec - 28), w = unproject(x, y);
        if (!free(w.u, w.v) || !c.clear(x, y - 50, 45) || nearSpline(x, y, 30)) continue;
        census.push({ x, y }); need--;
        const seed = Math.floor(r() * 1e9), pose = pick(r, ['stand', 'wave', 'cheer', 'phone', 'point', 'carry'] as Pose[]);
        items.push({ k: depth(w.u, w.v), draw: (g) => drawChar(g, x, y, seeded(seed), 0.85 + r() * 0.3, { pose, palette: OFFICE_PALETTE, lanyard: seed % 2 === 0 }) });
      }
    }

    items.sort((a, b) => a.k - b.k);
    const scene = new Graphics();
    world.addChild(scene);
    for (const it of items) it.draw(scene);
    late.forEach((f) => f());

    // ---- Layer 4: foreground framing at 1.4x (cut-off cubicle wall, cable trays, monstera leaves, banners) ----
    const fg = new Graphics();
    world.addChild(fg);
    drawForeground(fg, W, H, r);
    for (const [txt, x, y, col] of [['SYNERGY ZONE', 900, 336, 0xfde68a], ['Q4 PANIC', 1740, 306, 0xfecaca], ['BRING YOUR OWN STAPLER', 3000, 346, 0xbbf7d0], ['WE ARE A FAMILY (LEGALLY)', 3500, 300, 0xbfdbfe]] as const) banner(fg, world, txt, x, y, col);
  },

  drawBonus(id, g, _r, hit) {
    if (id === 'terms-reader') {
      drawChar(g, hit.x, hit.y + 40, seeded(99), 0.62, { pose: 'carry', holding: 'paper', outfit: 'jumper' });
      g.roundRect(hit.x - 14, hit.y + 4, 28, 80, 3).fill(0xffffff).stroke(stroke);
      for (let i = 0; i < 7; i++) inkLine(g, hit.x - 9, hit.y + 14 + i * 10, hit.x + 9, hit.y + 14 + i * 10); g.stroke({ width: INNER, color: 0x6b7280, join: 'round', cap: 'round' });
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
