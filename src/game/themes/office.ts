import { Container, Graphics } from 'pixi.js';
import { block, drawCommonBonus, drawPlant, label, pick, seeded, type Rnd, type Theme, type ThemeCtx } from '../common';
import { OFFICE_PALETTE, drawChar, type CharOpts } from '../characters';

interface Item { y: number; draw: (g: Graphics) => void }

function deskItem(x: number, y: number, r: Rnd): Item {
  return {
    y: y + 70,
    draw: (g) => {
      block(g, x - 150, y + 10, 300, 62, 22, 0xa16207, 0xd6a45f, 0x854d0e); // desk
      g.rect(x - 130, y + 40, 80, 28).fill(0x92400e).stroke({ width: 2.5, color: 0x1c1917 }); // drawer
      block(g, x - 62, y - 54, 124, 64, 12, 0x374151, 0x6b7280, 0x1f2937); // monitor (back)
      g.circle(x, y - 22, 8).fill(0x9ca3af);
      const items = [0xfde047, 0xf472b6, 0x7dd3fc, 0xffffff, 0xa3e635];
      for (let i = 0; i < 5; i++) {
        const ix = x - 135 + r() * 270, kind = Math.floor(r() * 4);
        if (Math.abs(ix - x) < 70) continue;
        if (kind === 0) g.roundRect(ix, y - 8, 18, 22, 4).fill(pick(r, items)).stroke({ width: 2, color: 0x1c1917 });
        else if (kind === 1) g.rect(ix, y + 2, 26, 12).fill(pick(r, items)).stroke({ width: 2, color: 0x1c1917 });
        else if (kind === 2) g.circle(ix + 8, y, 9).fill(0x22c55e).stroke({ width: 2, color: 0x1c1917 });
        else g.rect(ix, y - 18, 8, 28).fill(0xdc2626).stroke({ width: 2, color: 0x1c1917 });
      }
    },
  };
}

function cakeItem(x: number, y: number): Item {
  return {
    y: y + 60,
    draw: (g) => {
      block(g, x - 130, y - 10, 260, 70, 30, 0xf9a8d4, 0xfbcfe8, 0xec4899);
      block(g, x - 90, y - 70, 180, 60, 24, 0xfef3c7, 0xffffff, 0xfcd34d);
      for (let i = 0; i < 7; i++) { g.rect(x - 70 + i * 26, y - 104, 5, 30).fill(pick(() => 0.3, [0x38bdf8, 0xf472b6])).stroke({ width: 1.5, color: 0x1c1917 }); g.poly([x - 67 + i * 26, y - 128, x - 62 + i * 26, y - 108, x - 72 + i * 26, y - 108]).fill(0xf97316); }
    },
  };
}

const people = (c: ThemeCtx, items: Item[], count: number, regions: [number, number, number, number][], opts: CharOpts = {}) => {
  const { r } = c;
  let placed = 0, guard = 0;
  while (placed < count && guard++ < count * 60) {
    const [x0, y0, x1, y1] = pick(r, regions);
    const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0);
    if (!c.clear(x, y - 40, 60)) continue;
    const s = 0.78 + r() * 0.3 + (y / 2732) * 0.2; // slightly bigger lower down = depth
    const o: CharOpts = { palette: OFFICE_PALETTE, lanyard: r() < 0.5, flip: r() < 0.5, holding: r() < 0.28 ? 'cup' : r() < 0.1 ? 'paper' : r() < 0.05 ? 'box' : 'none', ...opts };
    const seed = Math.floor(r() * 1e9);
    items.push({ y, draw: (g) => drawChar(g, x, y, seeded(seed), s, o) });
    placed++;
  }
};

function litter(g: Graphics, c: ThemeCtx) {
  const { r, W, H } = c;
  for (let i = 0; i < 700; i++) { const x = r() * W, y = 400 + r() * (H - 400); g.circle(x, y, 2 + r() * 3).fill({ color: 0x8294ab, alpha: 0.45 }); }
  for (let i = 0; i < 360; i++) {
    const x = r() * W, y = 400 + r() * (H - 400); if (!c.clear(x, y, 40)) continue;
    const k = Math.floor(r() * 5);
    if (k === 0) g.circle(x, y, 7).fill(0xffffff).stroke({ width: 2, color: 0x6b7280 });
    else if (k === 1) g.roundRect(x, y, 14, 16, 3).fill(0xfef3c7).stroke({ width: 2, color: 0x1c1917 });
    else if (k === 2) g.ellipse(x, y, 22, 9).fill({ color: 0x92400e, alpha: 0.35 });
    else if (k === 3) g.rect(x, y, 10, 6).fill(pick(r, [0xef4444, 0xfacc15, 0x22c55e, 0x3b82f6, 0xec4899]));
    else g.moveTo(x, y).quadraticCurveTo(x + 15, y + 12, x + 30, y).stroke({ width: 3, color: 0x111827 });
  }
}

export const officeTheme: Theme = {
  drawBase(c: ThemeCtx) {
    const { world, W, H, r, level, clear } = c;
    const base = new Graphics();
    world.addChild(base);
    // carpet
    base.rect(0, 0, W, H).fill(0xaebbd0);
    for (let x = 0; x < W; x += 128) base.moveTo(x, 380).lineTo(x, H);
    for (let y = 380; y < H; y += 128) base.moveTo(0, y).lineTo(W, y);
    base.stroke({ width: 2, color: 0x97a6bf });
    for (let x = 0; x < W; x += 256) for (let y = 384; y < H; y += 256) base.rect(x, y, 128, 128).fill({ color: 0xa2b1c8, alpha: 0.55 });
    litter(base, c);
    // back wall
    base.rect(0, 0, W, 380).fill(0xf5efe3);
    base.rect(0, 336, W, 44).fill(0xc7b9a3).stroke({ width: 4, color: 0x1c1917 });
    for (let i = 0; i < 6; i++) {
      const wx = 150 + i * 640;
      base.roundRect(wx, 50, 440, 230, 10).fill(0x93c5fd).stroke({ width: 8, color: 0x78716c });
      let bx = wx + 12;
      while (bx < wx + 420) { const bw = 28 + r() * 40, bh = 40 + r() * 120; base.rect(bx, 270 - bh, bw, bh).fill(pick(r, [0x64748b, 0x7c8fa8, 0x475569])); for (let k = 0; k < 6; k++) base.rect(bx + 6 + (k % 2) * 14, 270 - bh + 10 + Math.floor(k / 2) * 22, 7, 9).fill(0xfde68a); bx += bw + 4; }
      base.rect(wx + 218, 50, 8, 230).fill(0x78716c);
      for (let k = 0; k < 4; k++) base.rect(wx + 4, 56 + k * 18, 432, 7).fill({ color: 0xffffff, alpha: 0.5 }); // blinds
      base.rect(wx - 14, 276, 468, 20).fill(0xa8a29e).stroke({ width: 3, color: 0x1c1917 });
    }
    base.circle(2048, 160, 70).fill(0xffffff).stroke({ width: 8, color: 0x1c1917 });
    base.moveTo(2048, 160).lineTo(2048, 112).moveTo(2048, 160).lineTo(2080, 176).stroke({ width: 6, color: 0x1c1917 });
    label('MONDAY', 2048, 24, 30, 0xb91c1c, world);
    const posters: [number, string, number][] = [[1130, 'HANG IN THERE', 0xfde68a], [2700, 'SYNERGY', 0xbbf7d0], [3420, 'WE ARE A FAMILY', 0xfbcfe8], [680, 'THIS MEETING COULD HAVE BEEN AN EMAIL', 0xbae6fd]];
    for (const [px, txt, col] of posters) { base.roundRect(px - 120, 70, 240, 170, 6).fill(col).stroke({ width: 5, color: 0x1c1917 }); const t = label(txt, px, 155, 24, 0x1c1917, world); t.style.wordWrap = true; t.style.wordWrapWidth = 210; t.style.align = 'center'; }

    // kitchenette
    block(base, 100, 650, 940, 200, 28, 0x78716c, 0xe7e5e4, 0x57534e);
    base.roundRect(100, 430, 940, 120, 10).fill(0xe7e5e4).stroke({ width: 5, color: 0x1c1917 });
    for (let i = 0; i < 6; i++) base.rect(115 + i * 153, 442, 138, 96).stroke({ width: 3, color: 0x1c1917 });
    block(base, 130, 480, 160, 420, 24, 0xf8fafc, 0xffffff, 0xcbd5e1); // fridge
    for (let i = 0; i < 9; i++) base.rect(145 + r() * 120, 500 + r() * 340, 28, 28).fill(pick(r, [0xfde047, 0xf9a8d4, 0x86efac]));
    for (let i = 0; i < 7; i++) base.roundRect(340 + i * 38, 576, 22, 26, 4).fill(pick(r, [0xffffff, 0xf472b6, 0x38bdf8, 0xfacc15])).stroke({ width: 2, color: 0x1c1917 });
    base.roundRect(900, 560, 110, 80, 8).fill(0x1f2937).stroke({ width: 4, color: 0x1c1917 }); // microwave
    base.rect(912, 572, 62, 56).fill(0x0f172a);
    label('KITCHEN', 560, 470, 40, 0x78716c, world);
    label('WHO STOLE MY YOGHURT??', 850, 740, 22, 0xfef08a, world);
    const tvH = level.decoys.find((d) => d.id === 'tv')!.hitbox;
    block(base, tvH.x - 220, tvH.y - 120, 440, 240, 14, 0x111827, 0x374151, 0x030712);
    // whiteboard with giant pie chart (landmark)
    block(base, 2100, 430, 560, 300, 14, 0xffffff, 0xf1f5f9, 0xcbd5e1);
    label('Q3 SYNERGY', 2380, 462, 30, 0x2563eb, world);
    base.circle(2300, 590, 100).fill(0xf87171).stroke({ width: 4, color: 0x1c1917 });
    base.moveTo(2300, 590).arc(2300, 590, 100, -0.3, 2.2).closePath().fill(0x60a5fa).stroke({ width: 4, color: 0x1c1917 });
    base.moveTo(2300, 590).arc(2300, 590, 100, 2.2, 3.4).closePath().fill(0xfacc15).stroke({ width: 4, color: 0x1c1917 });
    for (let i = 0; i < 5; i++) base.moveTo(2450, 520 + i * 36).lineTo(2450 + 60 + r() * 120, 520 + i * 36).stroke({ width: 4, color: i % 2 ? 0xdc2626 : 0x16a34a });

    // meeting room
    const MR = { x: 2880, y: 430, w: 1080, h: 790 };
    base.rect(MR.x, MR.y, MR.w, MR.h).fill({ color: 0xbae6fd, alpha: 0.4 }).stroke({ width: 8, color: 0x7dd3fc });
    block(base, MR.x + 60, MR.y + 30, 440, 190, 14, 0xffffff, 0xf1f5f9, 0xcbd5e1);
    base.circle(MR.x + 200, MR.y + 125, 62).fill(0xf87171);
    base.moveTo(MR.x + 200, MR.y + 125).arc(MR.x + 200, MR.y + 125, 62, 0, 1.6).closePath().fill(0x60a5fa);
    for (let i = 0; i < 3; i++) base.moveTo(MR.x + 300, MR.y + 90 + i * 34).lineTo(MR.x + 470, MR.y + 90 + i * 34).stroke({ width: 4, color: 0x64748b });
    label('MEETING ROOM 3', MR.x + MR.w / 2, MR.y + MR.h - 40, 36, 0x0369a1, world);
    base.ellipse(MR.x + 540, MR.y + 470, 380, 150).fill(0x92400e).stroke({ width: 6, color: 0x1c1917 });
    base.ellipse(MR.x + 540, MR.y + 450, 380, 150).fill(0xb45309).stroke({ width: 6, color: 0x1c1917 });
    for (let i = 0; i < 6; i++) base.roundRect(MR.x + 300 + i * 80, MR.y + 440 + (i % 2) * 20, 42, 28, 4).fill(0xffffff).stroke({ width: 2, color: 0x1c1917 });

    // ---- y-sorted scene: desks, seated workers, standing crowd, gags ----
    const items: Item[] = [];
    const sleepDesks = new Set([2, 9, 17, 25]);
    let deskIndex = 0;
    for (const ry of [1000, 1500, 2000, 2480]) {
      for (const cx of [260, 800, 1340, 1880, 2420]) {
        const idx = deskIndex++;
        for (const dx of [-135, 135]) {
          const px = cx + dx;
          if (!clear(px, ry - 40, 50)) continue;
          const seed = Math.floor(r() * 1e9), sleeper = sleepDesks.has(idx) && dx < 0;
          items.push({ y: ry - 10, draw: (g) => { g.circle(px, ry - 34, 36).fill(0x334155).stroke({ width: 4, color: 0x1c1917 }); drawChar(g, px, ry + 10, seeded(seed), 1, { pose: sleeper ? 'sleep' : 'sit', outfit: 'shirt', palette: OFFICE_PALETTE, lanyard: true }); } });
        }
        items.push(deskItem(cx, ry, r));
      }
    }
    // meeting room attendees
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, cx = MR.x + 540 + Math.cos(a) * 450, cy = MR.y + 450 + Math.sin(a) * 215;
      if (i === 6) continue;
      const seed = Math.floor(r() * 1e9);
      items.push({ y: cy + 60, draw: (g) => drawChar(g, cx, cy + 70, seeded(seed), 0.85, { pose: 'sit', outfit: 'suit', palette: OFFICE_PALETTE }) });
    }
    // presenter at the screen
    items.push({ y: MR.y + 330, draw: (g) => drawChar(g, MR.x + 300, MR.y + 340, seeded(5), 1.15, { pose: 'point', outfit: 'suit', flip: false }) });

    // landmark: birthday cake with cheering crowd
    items.push(cakeItem(2950, 2610));
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.15 + i * 0.1) + Math.PI; const seed = i * 77; const px = 2950 + Math.cos(a) * 220, py = 2640 - Math.sin(a) * 90; items.push({ y: py, draw: (g) => drawChar(g, px, py, seeded(seed), 0.95, { pose: i % 2 ? 'cheer' : 'wave', palette: OFFICE_PALETTE }) }); }

    // gags
    items.push({ y: 1500, draw: (g) => drawChar(g, 190, 1500, seeded(11), 1, { pose: 'cry', outfit: 'suit' }) });
    items.push({ y: 1510, draw: (g) => { g.rect(120, 1500, 140, 36).fill({ color: 0x38bdf8, alpha: 0.5 }); } });
    items.push({ y: 1360, draw: (g) => drawChar(g, 1000, 1360, seeded(21), 1.1, { pose: 'cheer', outfit: 'suit', holding: 'megaphone' }) });
    items.push({ y: 1910, draw: (g) => { drawChar(g, 3130, 1910, seeded(31), 1, { pose: 'stand', flip: false, outfit: 'dress' }); drawChar(g, 3200, 1910, seeded(32), 1, { pose: 'stand', flip: true, outfit: 'suit' }); g.poly([3166, 1790, 3150, 1772, 3182, 1772]).fill(0xef4444); g.circle(3158, 1772, 9).fill(0xef4444).circle(3174, 1772, 9).fill(0xef4444); } });
    items.push({ y: 1600, draw: (g) => { block(g, 3500, 1560, 340, 40, 26, 0x15803d, 0x22c55e, 0x14532d); drawChar(g, 3480, 1640, seeded(41), 0.95, { pose: 'wave' }); drawChar(g, 3900, 1640, seeded(42), 0.95, { pose: 'cheer' }); g.circle(3670, 1545, 7).fill(0xffffff).stroke({ width: 2, color: 0x1c1917 }); } });
    items.push({ y: 2060, draw: (g) => { g.ellipse(3870, 2000, 70, 50).fill(0x16a34a).stroke({ width: 4, color: 0x1c1917 }); g.circle(3940, 1960, 36).fill(0x22c55e).stroke({ width: 4, color: 0x1c1917 }); g.circle(3950, 1952, 5).fill(0x1c1917); for (let k = 0; k < 4; k++) g.poly([3800 + k * 30, 1960, 3815 + k * 30, 1925, 3830 + k * 30, 1960]).fill(0xdc2626); drawChar(g, 3840, 2060, seeded(51), 0.7, { pose: 'stand' }); } });
    // lounge furniture
    items.push({ y: 2440, draw: (g) => { block(g, 3000, 2310, 420, 130, 30, 0x7c3aed, 0xa78bfa, 0x5b21b6); block(g, 3000, 2250, 420, 60, 26, 0x6d28d9, 0xa78bfa, 0x4c1d95); } });
    items.push({ y: 2380, draw: (g) => { block(g, 3550, 2150, 140, 240, 18, 0x94a3b8, 0xcbd5e1, 0x64748b); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) g.rect(3566 + j * 28, 2215 + i * 42, 20, 28).fill(pick(r, [0xef4444, 0xfacc15, 0x22c55e, 0x3b82f6])); } });
    for (const [px, py, sc] of [[3050, 1400, 1.0], [2850, 2550, 0.9], [3950, 1350, 1.1], [180, 1200, 0.8], [2780, 1230, 0.9], [160, 2000, 0.9], [2700, 2100, 0.8]] as const) items.push({ y: py + 70, draw: (g) => drawPlant(g, px, py, sc) });
    people(c, items, 330, [[150, 1290, 2800, 1440], [150, 1790, 2800, 1940], [150, 2260, 2750, 2400], [150, 2560, 2800, 2700], [2900, 1300, 4000, 2650], [1100, 430 + 260, 2000, 900]]);
    people(c, items, 70, [[100, 760, 1060, 960]], { pose: 'stand' }); // kitchen queue
    items.sort((a, b) => a.y - b.y);
    const scene = new Graphics();
    world.addChild(scene);
    for (const it of items) it.draw(scene);
    label('HAPPY BIRTHDAY KAREN', 2950, 2500, 28, 0xdb2777, world);
    label('(NOBODY KNOWS WHO KAREN IS)', 2950, 2530, 18, 0x57534e, world);
    label('TEAM BUILDING DAY', 3870, 1900, 20, 0x14532d, world);
    label('SNACKS', 3620, 2185, 24, 0xffffff, world);
    label('RECYCLING (LOL)', 3760, 2330, 24, 0x57534e, world);
  },

  drawBonus(id, g, r) { if (id === 'terms-reader') { drawChar(g, 0, 40, seeded(99), 0.62, { pose: 'carry', holding: 'paper', outfit: 'jumper' }); g.roundRect(-14, 4, 28, 80, 3).fill(0xffffff).stroke({ width: 2.5, color: 0x1c1917 }); for (let i = 0; i < 7; i++) g.moveTo(-9, 12 + i * 10).lineTo(9, 12 + i * 10).stroke({ width: 1.5, color: 0x6b7280 }); } else drawCommonBonus(id, g, r); },

  drawDecoy(id, g) {
    switch (id) {
      case 'coffee':
        g.roundRect(-55, -60, 110, 120, 10).fill(0x1f2937).stroke({ width: 5, color: 0x111827 });
        g.rect(-30, -20, 60, 50).fill(0x0f172a);
        g.roundRect(-18, 30, 36, 28, 4).fill(0xffffff).stroke({ width: 3, color: 0x1c1917 });
        g.circle(0, -42, 9).fill(0xef4444);
        break;
      case 'laptop-guy':
        drawChar(g, 0, 70, seeded(7), 1.15, { pose: 'stand', outfit: 'suit', holding: 'none' });
        g.roundRect(18, 22, 52, 8, 2).fill(0x9ca3af).stroke({ width: 2.5, color: 0x1c1917 });
        g.roundRect(22, -8, 44, 30, 3).fill(0x38bdf8).stroke({ width: 2.5, color: 0x1c1917 });
        break;
      case 'printer':
        g.roundRect(-85, -40, 170, 90, 10).fill(0xe5e7eb).stroke({ width: 5, color: 0x1c1917 });
        g.rect(-65, -56, 130, 20).fill(0xf9fafb).stroke({ width: 4, color: 0x1c1917 });
        g.rect(-60, 22, 120, 10).fill(0x111827);
        g.circle(60, -8, 7).fill(0xef4444);
        g.rect(-70, 50, 140, 60).fill(0x78716c).stroke({ width: 5, color: 0x1c1917 });
        break;
      case 'pigeon': drawPigeon(g, 1); break;
      case 'tv':
        g.rect(-200, -100, 400, 200).fill(0x0f172a);
        for (let i = 0; i < 6; i++) { const h = 20 + ((i * 37) % 90); g.rect(-170 + i * 56, 70 - h, 36, h).fill(i % 2 ? 0x22c55e : 0xef4444); }
        g.moveTo(-180, -60).lineTo(180, -90).stroke({ width: 5, color: 0xf59e0b });
        break;
    }
  },

  drawOccluder(g, x, y) { drawPlant(g, x, y, 0.95); },

  ambient(c) {
    const { world, r, fxLayer } = c;
    const toaster = new Graphics();
    toaster.roundRect(760, 560, 120, 70, 12).fill(0xcbd5e1).stroke({ width: 5, color: 0x1c1917 });
    toaster.rect(790, 556, 60, 8).fill(0x1c1917);
    world.addChild(toaster);
    const flickers: { g: Graphics; speed: number; phase: number }[] = [];
    for (const [sx, sy] of [[1180, 1790], [2300, 1790], [700, 1290], [1650, 2300]] as const) {
      const g = new Graphics().roundRect(sx - 36, sy - 24, 72, 48, 5).fill(0x38bdf8).stroke({ width: 3, color: 0x111827 });
      world.addChild(g);
      flickers.push({ g, speed: 3 + r() * 5, phase: r() * 6 });
    }
    const pigeons: { wing: Graphics; phase: number }[] = [];
    for (const px of [420, 1060, 1700, 2900, 3600]) {
      const cont = new Container(); cont.position.set(px, 262);
      const g = new Graphics(), wing = new Graphics();
      wing.position.set(0, -6);
      drawPigeon(g, r() < 0.5 ? 1 : -1, wing);
      pigeons.push({ wing, phase: r() * 6 });
      cont.addChild(g, wing); world.addChild(cont);
    }
    const smoke: { g: Graphics; life: number }[] = [];
    let smokeT = 0;
    return (dt, now) => {
      for (const fl of flickers) fl.g.alpha = 0.55 + 0.45 * Math.abs(Math.sin(now * fl.speed + fl.phase));
      for (const pg of pigeons) pg.wing.rotation = Math.sin(now * 2 + pg.phase) > 0.92 ? Math.sin(now * 40) * 0.6 : 0;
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
    };
  },
};

/** Draws a pigeon body; the wing goes in `wing` (animated) or, if absent, straight into the body. */
function drawPigeon(g: Graphics, flip: number, wing?: Graphics) {
  g.ellipse(0, 0, 30, 20).fill(0x94a3b8).stroke({ width: 3, color: 0x1c1917 });
  g.circle(26 * flip, -14, 12).fill(0x64748b).stroke({ width: 3, color: 0x1c1917 });
  g.poly([36 * flip, -14, 48 * flip, -11, 36 * flip, -8]).fill(0xf59e0b);
  g.circle(29 * flip, -17, 2.5).fill(0xffffff);
  const w = wing ?? g;
  const oy = wing ? 0 : -6;
  w.poly([0, oy, -26 * flip, oy - 26, -10 * flip, oy + 6]).fill(0x64748b).stroke({ width: 2, color: 0x1c1917 });
}
