import { Application, Assets, Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import type { Viewport } from 'pixi-viewport';
import type { Decoy, LevelSchema, Target } from '../types/level';

const MASCOT_URL = `${import.meta.env.BASE_URL}assets/mascots/mascot-a-winged-word.svg`;

function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

const SHIRTS = [0xef4444, 0x3b82f6, 0x22c55e, 0xf59e0b, 0xa855f7, 0xec4899, 0x14b8a6, 0x64748b, 0xf97316, 0x0ea5e9, 0x84cc16, 0x1e293b];
const SKINS = [0xf5d0b0, 0xe0ac82, 0xc68642, 0x8d5524, 0xffdbac, 0x6b4423];
const HAIRS = [0x1c1917, 0x78350f, 0xfacc15, 0xb45309, 0x9ca3af, 0xdc2626, 0x0f172a];

type Rnd = () => number;
const pick = <T,>(r: Rnd, a: T[]): T => a[Math.floor(r() * a.length)];

function label(text: string, x: number, y: number, size = 40, color = 0x57534e, parent?: Container) {
  const t = new Text({ text, style: { fontFamily: 'Arial Black, Impact, sans-serif', fontSize: size, fill: color, fontWeight: '900' }, resolution: 3 });
  t.anchor.set(0.5);
  t.position.set(x, y);
  parent?.addChild(t);
  return t;
}

function drawPerson(g: Graphics, x: number, y: number, r: Rnd, s = 1, sitting = false, shirt?: number) {
  const skin = pick(r, SKINS), hair = pick(r, HAIRS), col = shirt ?? pick(r, SHIRTS);
  const bodyH = sitting ? 56 : 90;
  // legs (standing)
  if (!sitting) g.roundRect(x - 20 * s, y + bodyH * s - 8, 16 * s, 60 * s, 5).fill(0x334155).roundRect(x + 4 * s, y + bodyH * s - 8, 16 * s, 60 * s, 5).fill(0x334155);
  // torso
  g.roundRect(x - 28 * s, y, 56 * s, bodyH * s, 14 * s).fill(col).stroke({ width: 3, color: 0x1c1917 });
  // arms
  g.roundRect(x - 38 * s, y + 6, 14 * s, 46 * s, 7).fill(col).stroke({ width: 2.5, color: 0x1c1917 });
  g.roundRect(x + 24 * s, y + 6, 14 * s, 46 * s, 7).fill(col).stroke({ width: 2.5, color: 0x1c1917 });
  // head
  g.circle(x, y - 24 * s, 26 * s).fill(skin).stroke({ width: 3, color: 0x1c1917 });
  const hs = r();
  if (hs < 0.75) g.moveTo(x - 27 * s, y - 28 * s).arc(x, y - 28 * s, 27 * s, Math.PI, 0).closePath().fill(hair); // hair cap
  g.circle(x - 9 * s, y - 24 * s, 3 * s).fill(0x1c1917).circle(x + 9 * s, y - 24 * s, 3 * s).fill(0x1c1917);
  g.moveTo(x - 8 * s, y - 12 * s).quadraticCurveTo(x, y - 6 * s + (r() - 0.5) * 12, x + 8 * s, y - 12 * s).stroke({ width: 2.5, color: 0x1c1917 });
  if (r() < 0.25) g.roundRect(x - 14 * s, y - 29 * s, 28 * s, 9 * s, 3).stroke({ width: 2.5, color: 0x111827 }); // glasses
}

function drawDesk(g: Graphics, x: number, y: number, r: Rnd) {
  g.roundRect(x - 150, y, 300, 40, 8).fill(0xb08968).stroke({ width: 3, color: 0x1c1917 });
  g.roundRect(x - 140, y + 40, 280, 52, 6).fill(0x9c7650).stroke({ width: 3, color: 0x1c1917 });
  // monitor (back)
  g.roundRect(x - 62, y - 70, 124, 76, 8).fill(0x374151).stroke({ width: 3, color: 0x111827 });
  g.roundRect(x - 12, y + 4, 24, 14, 3).fill(0x4b5563);
  g.circle(x, y - 32, 9).fill(0x9ca3af);
  // clutter
  const items = [0xfde047, 0xf472b6, 0x7dd3fc, 0xffffff];
  for (let i = 0; i < 4; i++) {
    const ix = x - 125 + r() * 250, kind = Math.floor(r() * 3);
    if (kind === 0) g.roundRect(ix, y - 18, 20, 24, 4).fill(pick(r, items)).stroke({ width: 2, color: 0x1c1917 }); // mug
    else if (kind === 1) g.rect(ix, y + 4, 28, 14).fill(pick(r, items)).stroke({ width: 2, color: 0x1c1917 }); // sticky/pad
    else g.circle(ix + 8, y + 2, 9).fill(0x22c55e).stroke({ width: 2, color: 0x1c1917 }); // tiny plant
  }
}

function drawPlant(g: Graphics, x: number, y: number, s = 1) {
  g.poly([x - 40 * s, y, x + 40 * s, y, x + 30 * s, y + 70 * s, x - 30 * s, y + 70 * s]).fill(0xc2410c).stroke({ width: 4, color: 0x1c1917 });
  const leaves: [number, number, number, number, number][] = [
    [-45, -50, 34, 78, -0.6], [-10, -80, 32, 86, -0.15], [30, -52, 32, 78, 0.5], [-70, -10, 28, 64, -1.1], [66, -8, 28, 60, 1.05], [10, -30, 30, 66, 0.2],
  ];
  for (const [dx, dy, rx, ry, rot] of leaves) {
    g.ellipse(x + dx * s, y + dy * s, rx * s, ry * s).fill(0x16a34a).stroke({ width: 4, color: 0x14532d });
    void rot;
  }
}

interface Fx { t: number; dur: number; step: (p: number) => void; done?: () => void }

export interface OfficeScene {
  destroy: () => void;
  ripple: (x: number, y: number) => void;
  shake: () => void;
  triggerDecoy: (id: string) => void;
  markBonus: (id: string) => void;
  /** Spotlight zoom + fanfare visuals; resolves when finished. */
  celebrate: () => Promise<void>;
  /** Shows a sonar ring; radius in world px. Returns the ring centre. */
  radar: (radius: number) => { x: number; y: number };
}

export function buildOffice(app: Application, world: Container, viewport: Viewport, level: LevelSchema): OfficeScene {
  const W = level.world.width, H = level.world.height;
  const r = seeded(1337);
  const fx: Fx[] = [];
  const addFx = (dur: number, step: (p: number) => void, done?: () => void) => fx.push({ t: 0, dur, step, done });
  const decoyById = new Map<string, Decoy>(level.decoys.map((d) => [d.id, d]));
  const avoid = [level.primary, ...level.bonus].map((t) => t.hitbox).concat(level.decoys.map((d) => d.hitbox));
  const clear = (x: number, y: number, pad = 90) => avoid.every((h) => Math.hypot(h.x - x, h.y - y) > h.radius + pad);

  // ---------- static base ----------
  const base = new Graphics();
  world.addChild(base);
  base.rect(0, 0, W, H).fill(0xcfd8dc);
  for (let x = 0; x < W; x += 128) base.moveTo(x, 380).lineTo(x, H);
  for (let y = 380; y < H; y += 128) base.moveTo(0, y).lineTo(W, y);
  base.stroke({ width: 2, color: 0xb0bec5 });
  // back wall
  base.rect(0, 0, W, 380).fill(0xf1efe9);
  base.rect(0, 340, W, 40).fill(0xd6d3d1).stroke({ width: 3, color: 0x1c1917 });
  // windows + skyline
  for (let i = 0; i < 6; i++) {
    const wx = 150 + i * 640;
    base.roundRect(wx, 50, 440, 230, 10).fill(0x93c5fd).stroke({ width: 8, color: 0x78716c });
    let bx = wx + 12;
    while (bx < wx + 420) {
      const bw = 28 + r() * 40, bh = 40 + r() * 120;
      base.rect(bx, 270 - bh, bw, bh).fill(0x64748b);
      bx += bw + 4;
    }
    base.rect(wx + 218, 50, 8, 230).fill(0x78716c);
    base.rect(wx - 14, 276, 468, 20).fill(0xa8a29e).stroke({ width: 3, color: 0x1c1917 });
  }
  // wall clock
  base.circle(2048, 160, 70).fill(0xffffff).stroke({ width: 8, color: 0x1c1917 });
  base.moveTo(2048, 160).lineTo(2048, 112).moveTo(2048, 160).lineTo(2080, 176).stroke({ width: 6, color: 0x1c1917 });
  label('MONDAY', 2048, 24, 30, 0xb91c1c, world);
  // poster row
  const posters: [number, string, number][] = [[1130, 'HANG IN THERE', 0xfde68a], [2700, 'SYNERGY', 0xbbf7d0], [3420, 'WE ARE A FAMILY', 0xfbcfe8]];
  for (const [px, txt, col] of posters) { base.roundRect(px - 120, 70, 240, 170, 6).fill(col).stroke({ width: 5, color: 0x1c1917 }); label(txt, px, 155, 26, 0x1c1917, world); }

  // kitchenette (top-left)
  base.roundRect(100, 430, 940, 120, 10).fill(0xe7e5e4).stroke({ width: 5, color: 0x1c1917 }); // upper cabinets
  base.rect(100, 650, 940, 200).fill(0x78716c).stroke({ width: 5, color: 0x1c1917 }); // counter front
  base.rect(100, 600, 940, 50).fill(0xe7e5e4).stroke({ width: 5, color: 0x1c1917 });
  base.roundRect(130, 480, 160, 420, 10).fill(0xf8fafc).stroke({ width: 5, color: 0x1c1917 }); // fridge
  for (let i = 0; i < 9; i++) base.rect(145 + r() * 120, 500 + r() * 340, 28, 28).fill(pick(r, [0xfde047, 0xf9a8d4, 0x86efac])); // fridge notes
  label('KITCHEN', 560, 470, 40, 0x78716c, world);
  label('WHO STOLE MY YOGHURT??', 850, 700, 22, 0xfef08a, world);
  // wall TV frame, whiteboard
  const tvH = level.decoys.find((d) => d.id === 'tv')!.hitbox;
  base.roundRect(tvH.x - 220, tvH.y - 120, 440, 240, 12).fill(0x111827).stroke({ width: 8, color: 0x1c1917 });
  base.roundRect(2100, 430, 460, 260, 8).fill(0xffffff).stroke({ width: 8, color: 0x9ca3af });
  label('Q3 SYNERGY', 2330, 480, 30, 0x2563eb, world);
  for (let i = 0; i < 5; i++) base.moveTo(2140, 520 + i * 32).lineTo(2140 + 120 + r() * 260, 520 + i * 32).stroke({ width: 4, color: i % 2 ? 0xdc2626 : 0x16a34a });

  // meeting room (glass) top-right
  const MR = { x: 2880, y: 430, w: 1080, h: 790 };
  base.rect(MR.x, MR.y, MR.w, MR.h).fill({ color: 0xbae6fd, alpha: 0.35 }).stroke({ width: 8, color: 0x7dd3fc });
  base.roundRect(MR.x + 60, MR.y + 20, 420, 180, 8).fill(0xffffff).stroke({ width: 6, color: 0x1c1917 }); // presentation screen
  base.circle(MR.x + 200, MR.y + 110, 62).fill(0xf87171);
  base.moveTo(MR.x + 200, MR.y + 110).arc(MR.x + 200, MR.y + 110, 62, 0, 1.6).closePath().fill(0x60a5fa);
  label('MEETING ROOM 3', MR.x + MR.w / 2, MR.y + MR.h - 40, 36, 0x0369a1, world);
  base.ellipse(MR.x + 540, MR.y + 440, 360, 150).fill(0x92400e).stroke({ width: 6, color: 0x1c1917 }); // table
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, cx = MR.x + 540 + Math.cos(a) * 430, cy = MR.y + 440 + Math.sin(a) * 215;
    base.circle(cx, cy, 38).fill(0x475569).stroke({ width: 4, color: 0x1c1917 });
    if (i !== 6) { drawPerson(base, cx, cy - 20, r, 0.7, true); }
  }

  // desk clusters
  const rows = [1000, 1500, 2000, 2480];
  const cols = [260, 800, 1340, 1880, 2420];
  const people = new Graphics();
  const desks = new Graphics();
  world.addChild(people, desks);
  for (const ry of rows) {
    for (const cx of cols) {
      for (const dx of [-135, 135]) {
        const px = cx + dx;
        if (!clear(px, ry - 60, 60)) continue;
        people.circle(px, ry - 20, 40).fill(0x334155).stroke({ width: 4, color: 0x1c1917 }); // chair
        drawPerson(people, px, ry - 70, r, 1, true);
      }
      drawDesk(desks, cx, ry, r);
    }
  }
  // standing / wandering crowd (aisles + lounge)
  const crowd = new Graphics();
  world.addChild(crowd);
  const aisles: [number, number, number, number][] = [[150, 1290, 2800, 1430], [150, 1790, 2800, 1930], [150, 2260, 2800, 2330], [2900, 1300, 4000, 2600]];
  let placed = 0, guard = 0;
  while (placed < 110 && guard++ < 4000) {
    const [x0, y0, x1, y1] = pick(r, aisles);
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0);
    if (!clear(x, y, 70)) continue;
    drawPerson(crowd, x, y, r, 0.85 + r() * 0.25, false);
    placed++;
  }
  // lounge dressing
  const lounge = new Graphics();
  world.addChild(lounge);
  lounge.roundRect(3000, 2300, 420, 140, 22).fill(0x7c3aed).stroke({ width: 5, color: 0x1c1917 });
  lounge.roundRect(3000, 2250, 420, 70, 22).fill(0x6d28d9).stroke({ width: 5, color: 0x1c1917 });
  lounge.roundRect(3550, 2140, 140, 240, 12).fill(0x94a3b8).stroke({ width: 5, color: 0x1c1917 }); // vending machine
  label('SNACKS', 3620, 2190, 24, 0xffffff, lounge);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) lounge.rect(3566 + j * 28, 2215 + i * 42, 20, 28).fill(pick(r, [0xef4444, 0xfacc15, 0x22c55e, 0x3b82f6]));
  label('RECYCLING (LOL)', 3760, 2300, 26, 0x57534e, lounge);
  for (const [px, py, s] of [[3050, 1400, 1.0], [2850, 2550, 0.9], [3950, 1350, 1.1], [180, 1200, 0.8], [2780, 1230, 0.9]] as const) drawPlant(lounge, px, py, s);

  // ---------- targets & decoys (positions come from the level JSON) ----------
  const mp = level.primary.hitbox;
  const mascotLayer = new Container();
  world.addChild(mascotLayer);
  let mascot: Sprite | null = null;
  let destroyed = false;
  Assets.load<Texture>({ src: MASCOT_URL, data: { resolution: 4 } }).then((tex) => {
    if (destroyed) return;
    mascot = new Sprite(tex);
    mascot.anchor.set(0.5);
    mascot.width = 84; mascot.scale.y = mascot.scale.x;
    mascot.position.set(mp.x, mp.y);
    mascotLayer.addChild(mascot);
  }).catch(() => {
    const g = new Graphics().circle(mp.x, mp.y, 24).fill(0xff3b30);
    mascotLayer.addChild(g);
  });
  // plant occluder hides the left of the mascot, wing-tip peeks out right
  const occ = new Graphics();
  drawPlant(occ, mp.x - 78, mp.y + 34, 0.95);
  world.addChild(occ);

  const bonusLayer = new Container();
  world.addChild(bonusLayer);
  const bonusNodes = new Map<string, Container>();
  for (const b of level.bonus) {
    const c = new Container();
    c.position.set(b.hitbox.x, b.hitbox.y);
    const g = new Graphics();
    if (b.id === 'dignity') {
      // a tiny sad torn scrap of cloth with a face
      g.poly([-22, -10, 8, -18, 24, -4, 18, 14, -4, 20, -20, 12]).fill(0xfbcfe8).stroke({ width: 3, color: 0x1c1917 });
      g.circle(-6, -2, 2.5).fill(0x1c1917).circle(8, -2, 2.5).fill(0x1c1917);
      g.moveTo(-6, 9).quadraticCurveTo(1, 3, 8, 9).stroke({ width: 2.5, color: 0x1c1917 });
      g.circle(14, 6, 2).fill(0x38bdf8); // tear
    } else if (b.id === 'dumpster-fire') {
      g.roundRect(-30, -4, 60, 38, 5).fill(0x15803d).stroke({ width: 3, color: 0x1c1917 });
      g.rect(-34, -10, 68, 8).fill(0x166534).stroke({ width: 3, color: 0x1c1917 });
      g.poly([-14, -10, -6, -34, 0, -18, 8, -40, 14, -12]).fill(0xf97316).stroke({ width: 2, color: 0x7c2d12 });
      g.poly([-4, -10, 2, -26, 8, -10]).fill(0xfde047);
    } else {
      // someone reading a very long scroll of T&Cs
      drawPerson(g, 0, -30, r, 0.55, false, 0x0ea5e9);
      g.roundRect(-12, -2, 24, 70, 3).fill(0xffffff).stroke({ width: 2.5, color: 0x1c1917 });
      for (let i = 0; i < 6; i++) g.moveTo(-8, 6 + i * 10).lineTo(8, 6 + i * 10).stroke({ width: 1.5, color: 0x6b7280 });
      g.roundRect(-14, -38, 28, 8, 3).stroke({ width: 2, color: 0x111827 });
    }
    c.addChild(g);
    bonusLayer.addChild(c);
    bonusNodes.set(b.id, c);
  }

  // decoys are individual containers so they can animate
  const decoyLayer = new Container();
  world.addChild(decoyLayer);
  const decoyNodes = new Map<string, Container>();
  const mkDecoy = (d: Decoy) => {
    const c = new Container();
    c.position.set(d.hitbox.x, d.hitbox.y);
    decoyLayer.addChild(c);
    decoyNodes.set(d.id, c);
    return c;
  };
  // coffee machine
  {
    const d = decoyById.get('coffee')!, c = mkDecoy(d), g = new Graphics();
    g.roundRect(-55, -60, 110, 120, 10).fill(0x1f2937).stroke({ width: 5, color: 0x111827 });
    g.rect(-30, -20, 60, 50).fill(0x0f172a);
    g.roundRect(-18, 30, 36, 28, 4).fill(0xffffff).stroke({ width: 3, color: 0x1c1917 });
    g.circle(0, -42, 9).fill(0xef4444);
    c.addChild(g);
  }
  // toaster + ambient smoke
  const toaster = new Graphics();
  toaster.roundRect(760, 560, 120, 70, 12).fill(0xcbd5e1).stroke({ width: 5, color: 0x1c1917 });
  toaster.rect(790, 556, 60, 8).fill(0x1c1917);
  world.addChild(toaster);
  // laptop guy
  const laptopGuy = (() => {
    const d = decoyById.get('laptop-guy')!, c = mkDecoy(d), g = new Graphics();
    drawPerson(g, 0, -20, r, 1.1, false, 0x1e293b);
    g.rect(-10, 4, 20, 50).fill(0xdc2626); // tie
    c.addChild(g);
    const lap = new Graphics();
    lap.roundRect(-26, 0, 52, 8, 2).fill(0x9ca3af).stroke({ width: 2.5, color: 0x1c1917 });
    lap.roundRect(-22, -30, 44, 30, 3).fill(0x38bdf8).stroke({ width: 2.5, color: 0x1c1917 });
    lap.position.set(44, 22);
    c.addChild(lap);
    return { c, lap };
  })();
  // printer
  {
    const d = decoyById.get('printer')!, c = mkDecoy(d), g = new Graphics();
    g.roundRect(-85, -40, 170, 90, 10).fill(0xe5e7eb).stroke({ width: 5, color: 0x1c1917 });
    g.rect(-65, -56, 130, 20).fill(0xf9fafb).stroke({ width: 4, color: 0x1c1917 });
    g.rect(-60, 22, 120, 10).fill(0x111827);
    g.circle(60, -8, 7).fill(0xef4444);
    g.rect(-70, 50, 140, 60).fill(0x78716c).stroke({ width: 5, color: 0x1c1917 });
    c.addChild(g);
  }
  // pigeons (ambient) + the decoy pigeon
  const pigeons: { c: Container; wing: Graphics; phase: number }[] = [];
  const mkPigeon = (c: Container, flip = 1) => {
    const g = new Graphics();
    g.ellipse(0, 0, 30, 20).fill(0x94a3b8).stroke({ width: 3, color: 0x1c1917 });
    g.circle(26 * flip, -14, 12).fill(0x64748b).stroke({ width: 3, color: 0x1c1917 });
    g.poly([36 * flip, -14, 48 * flip, -11, 36 * flip, -8]).fill(0xf59e0b);
    g.circle(29 * flip, -17, 2.5).fill(0xffffff);
    const wing = new Graphics();
    wing.poly([0, 0, -26 * flip, -26, -10 * flip, 6]).fill(0x64748b).stroke({ width: 2, color: 0x1c1917 });
    wing.position.set(0, -6);
    c.addChild(g, wing);
    pigeons.push({ c, wing, phase: r() * 6 });
  };
  for (const px of [420, 1060, 1700, 2900, 3600]) {
    const c = new Container(); c.position.set(px, 262); decoyLayer.addChild(c); mkPigeon(c, r() < 0.5 ? 1 : -1);
  }
  { const d = decoyById.get('pigeon')!; mkPigeon(mkDecoy(d), 1); }
  // TV (decoy) screen
  const tv = decoyById.get('tv')!.hitbox;
  const tvScreen = new Graphics();
  const drawTv = (blue: boolean) => {
    tvScreen.clear();
    tvScreen.rect(tv.x - 200, tv.y - 100, 400, 200).fill(blue ? 0x1d4ed8 : 0x0f172a);
    if (!blue) {
      for (let i = 0; i < 6; i++) tvScreen.rect(tv.x - 170 + i * 56, tv.y + 70 - (20 + ((i * 37) % 90)), 36, 20 + ((i * 37) % 90)).fill(i % 2 ? 0x22c55e : 0xef4444);
      tvScreen.moveTo(tv.x - 180, tv.y - 60).lineTo(tv.x + 180, tv.y - 90).stroke({ width: 5, color: 0xf59e0b });
    }
  };
  drawTv(false);
  world.addChild(tvScreen);
  const tvText = label(':(  A PROBLEM HAS BEEN DETECTED', tv.x, tv.y, 20, 0xffffff, world);
  tvText.visible = false;

  // flickering ambient screens
  const flickers: { g: Graphics; speed: number; phase: number }[] = [];
  for (const [sx, sy] of [[1180, 1790], [2300, 1790], [700, 1290], [1650, 2300]] as const) {
    const g = new Graphics().roundRect(sx - 36, sy - 24, 72, 48, 5).fill(0x38bdf8).stroke({ width: 3, color: 0x111827 });
    world.addChild(g);
    flickers.push({ g, speed: 3 + r() * 5, phase: r() * 6 });
  }

  // ---------- effect layers ----------
  const fxLayer = new Container();
  world.addChild(fxLayer);
  const smoke: { g: Graphics; life: number }[] = [];
  let smokeT = 0;

  const pop = (parent: Container, x: number, y: number, color: number, n: number, speed: number, gravity: number, dur: number, size = 10) => {
    for (let i = 0; i < n; i++) {
      const g = new Graphics().circle(0, 0, size * (0.5 + r())).fill(color);
      g.position.set(x, y); parent.addChild(g);
      const vx = (r() - 0.5) * speed, vy = -r() * speed - speed * 0.3;
      addFx(dur, (p) => { const t = p * dur; g.x = x + vx * t; g.y = y + vy * t + gravity * t * t; g.alpha = 1 - p; }, () => g.destroy());
    }
  };

  const markers = new Map<string, Graphics>();

  // ---------- public API ----------
  let shakeT = 0;
  let radarRing: Graphics | null = null;
  let radarT = 0;
  let radarDur = 0;
  let spotlight: Graphics | null = null;

  const onTick = (tk: { deltaMS: number }) => {
    const dt = tk.deltaMS / 1000;
    const now = performance.now() / 1000;
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i]; f.t += dt;
      const p = Math.min(1, f.t / f.dur);
      f.step(p);
      if (p >= 1) { f.done?.(); fx.splice(i, 1); }
    }
    for (const fl of flickers) fl.g.alpha = 0.55 + 0.45 * Math.abs(Math.sin(now * fl.speed + fl.phase));
    for (const pg of pigeons) { if (pg.c.visible) { pg.wing.rotation = Math.sin(now * 2 + pg.phase) > 0.92 ? Math.sin(now * 40) * 0.6 : 0; pg.c.y += 0; } }
    if (mascot) { mascot.y = mp.y + Math.sin(now * 2.2) * 2; mascot.scale.x = Math.abs(mascot.scale.y) * (1 + Math.sin(now * 9) * 0.03); }
    // toaster smoke
    smokeT += dt;
    if (smokeT > 0.18) {
      smokeT = 0;
      const g = new Graphics().circle(0, 0, 14 + r() * 10).fill({ color: 0x9ca3af, alpha: 0.55 });
      g.position.set(800 + (r() - 0.5) * 30, 550); fxLayer.addChild(g); smoke.push({ g, life: 0 });
    }
    for (let i = smoke.length - 1; i >= 0; i--) {
      const s = smoke[i]; s.life += dt; s.g.y -= 55 * dt; s.g.x += Math.sin(s.life * 3) * 0.6; s.g.alpha = Math.max(0, 0.55 - s.life * 0.3); s.g.scale.set(1 + s.life * 0.8);
      if (s.life > 1.8) { s.g.destroy(); smoke.splice(i, 1); }
    }
    if (shakeT > 0) {
      shakeT -= dt;
      const k = 7 / viewport.scaled;
      world.position.set(shakeT > 0 ? (Math.random() - 0.5) * k : 0, shakeT > 0 ? (Math.random() - 0.5) * k : 0);
    }
    if (radarRing) {
      radarT += dt;
      const p = radarT / radarDur;
      radarRing.alpha = p > 0.8 ? Math.max(0, (1 - p) / 0.2) : 0.55 + 0.35 * Math.sin(radarT * 5);
      radarRing.scale.set(1 + 0.03 * Math.sin(radarT * 5));
      if (p >= 1) { radarRing.destroy(); radarRing = null; }
    }
    if (spotlight) spotlight.alpha = Math.min(1, spotlight.alpha + dt * 2);
  };
  app.ticker.add(onTick);

  const api: OfficeScene = {
    destroy() { destroyed = true; app.ticker.remove(onTick); spotlight?.destroy(); },
    ripple(x, y) {
      const g = new Graphics(); fxLayer.addChild(g);
      const s = 1 / viewport.scaled;
      addFx(0.6, (p) => { g.clear().circle(x, y, (10 + p * 70) * s).stroke({ width: 5 * s, color: 0xef4444, alpha: 1 - p }).circle(x, y, (6 + p * 24) * s).fill({ color: 0xef4444, alpha: 0.35 * (1 - p) }); }, () => g.destroy());
    },
    shake() { shakeT = 0.22; },
    markBonus(id) {
      const b = level.bonus.find((t) => t.id === id) as Target | undefined; if (!b || markers.has(id)) return;
      const g = new Graphics(); fxLayer.addChild(g); markers.set(id, g);
      const s = 1 / viewport.scaled;
      g.circle(b.hitbox.x, b.hitbox.y, b.hitbox.radius + 14).stroke({ width: 6, color: 0x22c55e });
      g.moveTo(b.hitbox.x - 14, b.hitbox.y - 62 * 0.2 - 50).lineTo(b.hitbox.x - 4, b.hitbox.y - 40).lineTo(b.hitbox.x + 16, b.hitbox.y - 70).stroke({ width: 7, color: 0x22c55e });
      void s;
      pop(fxLayer, b.hitbox.x, b.hitbox.y, 0xfde047, 14, 260, 500, 0.8, 6);
    },
    triggerDecoy(id) {
      const d = decoyById.get(id), c = decoyNodes.get(id); if (!d || !c) return;
      const { x, y } = d.hitbox;
      switch (d.animation) {
        case 'foam':
          pop(fxLayer, x, y - 40, 0xffffff, 40, 520, 700, 1.3, 16);
          addFx(0.5, (p) => c.scale.set(1 + Math.sin(p * Math.PI * 6) * 0.06));
          break;
        case 'drop-laptop': {
          const { lap } = laptopGuy; lap.position.set(44, 22); lap.rotation = 0; lap.alpha = 1;
          addFx(0.7, (p) => { lap.y = 22 + p * p * 110; lap.rotation = p * 2.2; lap.x = 44 + p * 18; }, () => { pop(fxLayer, x + 62, y + 130, 0xcbd5e1, 10, 220, 400, 0.6, 5); });
          addFx(0.5, (p) => { c.x = x + Math.sin(p * 40) * 4 * (1 - p); });
          label('CRASH', x + 40, y - 90, 34, 0xdc2626, fxLayer);
          addFx(1, (p) => { const t = fxLayer.children[fxLayer.children.length - 1]; if (t) t.alpha = 1 - p; });
          break;
        }
        case 'paper-jam':
          for (let i = 0; i < 14; i++) {
            const g = new Graphics().rect(-14, -18, 28, 36).fill(0xffffff).stroke({ width: 2, color: 0x6b7280 }); fxLayer.addChild(g);
            const vx = (r() - 0.2) * 520, vy = -200 - r() * 260, rot = (r() - 0.5) * 10, delay = i * 0.04;
            addFx(1.4 + delay, (p) => { const t = Math.max(0, p * (1.4 + delay) - delay); g.position.set(x + vx * t, y - 30 + vy * t + 600 * t * t); g.rotation = rot * t; g.alpha = 1 - p * 0.5; }, () => g.destroy());
          }
          addFx(0.6, (p) => c.scale.set(1 + Math.sin(p * Math.PI * 10) * 0.05));
          break;
        case 'fly-away':
          addFx(1.6, (p) => { c.x = x + p * 900; c.y = y - p * 520 - Math.sin(p * 20) * 14; c.alpha = 1 - p * p; });
          addFx(4, (p) => { if (p >= 1) { c.position.set(x, y); c.alpha = 1; } });
          break;
        case 'bsod':
          drawTv(true); tvText.visible = true;
          addFx(2.4, (p) => { if (p >= 1) { drawTv(false); tvText.visible = false; } });
          break;
      }
    },
    celebrate() {
      return new Promise<void>((resolve) => {
        const fit = Math.min(viewport.screenWidth / W, viewport.screenHeight / H);
        viewport.plugins.pause('drag'); viewport.plugins.pause('pinch'); viewport.plugins.pause('wheel'); viewport.plugins.pause('decelerate');
        viewport.animate({ time: 800, scale: Math.max(viewport.scaled, fit * 3.2), position: { x: mp.x, y: mp.y }, ease: 'easeInOutSine' });
        setTimeout(() => {
          const sp = new Graphics(); sp.alpha = 0;
          const c = viewport.toScreen(mp.x, mp.y);
          sp.rect(0, 0, viewport.screenWidth, viewport.screenHeight).fill({ color: 0x000000, alpha: 0.65 }).circle(c.x, c.y, 130).cut();
          app.stage.addChild(sp); spotlight = sp;
          const burst = new Container(); fxLayer.addChild(burst);
          const s = 1 / viewport.scaled;
          addFx(1.4, (p) => {
            const g = (burst.children[0] as Graphics) ?? burst.addChild(new Graphics());
            g.clear();
            for (let i = 0; i < 3; i++) { const q = (p + i / 3) % 1; g.circle(mp.x, mp.y, (30 + q * 150) * s).stroke({ width: 5 * s, color: 0xffd23f, alpha: 1 - q }); }
            for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + p * 2; g.moveTo(mp.x + Math.cos(a) * 40 * s, mp.y + Math.sin(a) * 40 * s).lineTo(mp.x + Math.cos(a) * (60 + p * 60) * s, mp.y + Math.sin(a) * (60 + p * 60) * s).stroke({ width: 4 * s, color: 0xfff3a0, alpha: 1 - p }); }
          }, () => { burst.destroy(); });
          pop(fxLayer, mp.x, mp.y, 0xffd23f, 40, 500, 500, 1.6, 7 * s);
          setTimeout(() => { sp.destroy(); spotlight = null; resolve(); }, 1500);
        }, 850);
      });
    },
    radar(radius) {
      radarRing?.destroy();
      const ang = r() * Math.PI * 2, dist = Math.sqrt(Math.random()) * radius * 0.7;
      let cx = mp.x + Math.cos(ang) * dist, cy = mp.y + Math.sin(ang) * dist;
      cx = Math.min(Math.max(cx, radius * 0.3), W - radius * 0.3); cy = Math.min(Math.max(cy, radius * 0.3), H - radius * 0.3);
      const g = new Graphics();
      g.circle(cx, cy, radius).fill({ color: 0x22d3ee, alpha: 0.12 }).stroke({ width: 10, color: 0x22d3ee });
      g.circle(cx, cy, radius * 0.66).stroke({ width: 4, color: 0x22d3ee, alpha: 0.6 });
      g.circle(cx, cy, radius * 0.33).stroke({ width: 4, color: 0x22d3ee, alpha: 0.4 });
      g.pivot.set(cx, cy); g.position.set(cx, cy);
      fxLayer.addChild(g); radarRing = g; radarT = 0; radarDur = 7;
      return { x: cx, y: cy };
    },
  };
  return api;
}
