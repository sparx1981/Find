import { Container, Graphics } from 'pixi.js';
import { drawCommonBonus, drawPerson, drawPlant, label, pick, scatterCrowd, type Rnd, type Theme, type ThemeCtx } from '../common';

function drawDesk(g: Graphics, x: number, y: number, r: Rnd) {
  g.roundRect(x - 150, y, 300, 40, 8).fill(0xb08968).stroke({ width: 3, color: 0x1c1917 });
  g.roundRect(x - 140, y + 40, 280, 52, 6).fill(0x9c7650).stroke({ width: 3, color: 0x1c1917 });
  g.roundRect(x - 62, y - 70, 124, 76, 8).fill(0x374151).stroke({ width: 3, color: 0x111827 });
  g.roundRect(x - 12, y + 4, 24, 14, 3).fill(0x4b5563);
  g.circle(x, y - 32, 9).fill(0x9ca3af);
  const items = [0xfde047, 0xf472b6, 0x7dd3fc, 0xffffff];
  for (let i = 0; i < 4; i++) {
    const ix = x - 125 + r() * 250, kind = Math.floor(r() * 3);
    if (kind === 0) g.roundRect(ix, y - 18, 20, 24, 4).fill(pick(r, items)).stroke({ width: 2, color: 0x1c1917 });
    else if (kind === 1) g.rect(ix, y + 4, 28, 14).fill(pick(r, items)).stroke({ width: 2, color: 0x1c1917 });
    else g.circle(ix + 8, y + 2, 9).fill(0x22c55e).stroke({ width: 2, color: 0x1c1917 });
  }
}

export const officeTheme: Theme = {
  drawBase(c: ThemeCtx) {
    const { world, W, H, r, level, clear } = c;
    const base = new Graphics();
    world.addChild(base);
    base.rect(0, 0, W, H).fill(0xcfd8dc);
    for (let x = 0; x < W; x += 128) base.moveTo(x, 380).lineTo(x, H);
    for (let y = 380; y < H; y += 128) base.moveTo(0, y).lineTo(W, y);
    base.stroke({ width: 2, color: 0xb0bec5 });
    base.rect(0, 0, W, 380).fill(0xf1efe9);
    base.rect(0, 340, W, 40).fill(0xd6d3d1).stroke({ width: 3, color: 0x1c1917 });
    for (let i = 0; i < 6; i++) {
      const wx = 150 + i * 640;
      base.roundRect(wx, 50, 440, 230, 10).fill(0x93c5fd).stroke({ width: 8, color: 0x78716c });
      let bx = wx + 12;
      while (bx < wx + 420) { const bw = 28 + r() * 40, bh = 40 + r() * 120; base.rect(bx, 270 - bh, bw, bh).fill(0x64748b); bx += bw + 4; }
      base.rect(wx + 218, 50, 8, 230).fill(0x78716c);
      base.rect(wx - 14, 276, 468, 20).fill(0xa8a29e).stroke({ width: 3, color: 0x1c1917 });
    }
    base.circle(2048, 160, 70).fill(0xffffff).stroke({ width: 8, color: 0x1c1917 });
    base.moveTo(2048, 160).lineTo(2048, 112).moveTo(2048, 160).lineTo(2080, 176).stroke({ width: 6, color: 0x1c1917 });
    label('MONDAY', 2048, 24, 30, 0xb91c1c, world);
    const posters: [number, string, number][] = [[1130, 'HANG IN THERE', 0xfde68a], [2700, 'SYNERGY', 0xbbf7d0], [3420, 'WE ARE A FAMILY', 0xfbcfe8]];
    for (const [px, txt, col] of posters) { base.roundRect(px - 120, 70, 240, 170, 6).fill(col).stroke({ width: 5, color: 0x1c1917 }); label(txt, px, 155, 26, 0x1c1917, world); }
    // kitchenette
    base.roundRect(100, 430, 940, 120, 10).fill(0xe7e5e4).stroke({ width: 5, color: 0x1c1917 });
    base.rect(100, 650, 940, 200).fill(0x78716c).stroke({ width: 5, color: 0x1c1917 });
    base.rect(100, 600, 940, 50).fill(0xe7e5e4).stroke({ width: 5, color: 0x1c1917 });
    base.roundRect(130, 480, 160, 420, 10).fill(0xf8fafc).stroke({ width: 5, color: 0x1c1917 });
    for (let i = 0; i < 9; i++) base.rect(145 + r() * 120, 500 + r() * 340, 28, 28).fill(pick(r, [0xfde047, 0xf9a8d4, 0x86efac]));
    label('KITCHEN', 560, 470, 40, 0x78716c, world);
    label('WHO STOLE MY YOGHURT??', 850, 700, 22, 0xfef08a, world);
    const tvH = level.decoys.find((d) => d.id === 'tv')!.hitbox;
    base.roundRect(tvH.x - 220, tvH.y - 120, 440, 240, 12).fill(0x111827).stroke({ width: 8, color: 0x1c1917 });
    base.roundRect(2100, 430, 460, 260, 8).fill(0xffffff).stroke({ width: 8, color: 0x9ca3af });
    label('Q3 SYNERGY', 2330, 480, 30, 0x2563eb, world);
    for (let i = 0; i < 5; i++) base.moveTo(2140, 520 + i * 32).lineTo(2140 + 120 + r() * 260, 520 + i * 32).stroke({ width: 4, color: i % 2 ? 0xdc2626 : 0x16a34a });
    // meeting room
    const MR = { x: 2880, y: 430, w: 1080, h: 790 };
    base.rect(MR.x, MR.y, MR.w, MR.h).fill({ color: 0xbae6fd, alpha: 0.35 }).stroke({ width: 8, color: 0x7dd3fc });
    base.roundRect(MR.x + 60, MR.y + 20, 420, 180, 8).fill(0xffffff).stroke({ width: 6, color: 0x1c1917 });
    base.circle(MR.x + 200, MR.y + 110, 62).fill(0xf87171);
    base.moveTo(MR.x + 200, MR.y + 110).arc(MR.x + 200, MR.y + 110, 62, 0, 1.6).closePath().fill(0x60a5fa);
    label('MEETING ROOM 3', MR.x + MR.w / 2, MR.y + MR.h - 40, 36, 0x0369a1, world);
    base.ellipse(MR.x + 540, MR.y + 440, 360, 150).fill(0x92400e).stroke({ width: 6, color: 0x1c1917 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, cx = MR.x + 540 + Math.cos(a) * 430, cy = MR.y + 440 + Math.sin(a) * 215;
      base.circle(cx, cy, 38).fill(0x475569).stroke({ width: 4, color: 0x1c1917 });
      if (i !== 6) drawPerson(base, cx, cy - 20, r, 0.7, true);
    }
    // desks
    const people = new Graphics(), desks = new Graphics();
    world.addChild(people, desks);
    for (const ry of [1000, 1500, 2000, 2480]) {
      for (const cx of [260, 800, 1340, 1880, 2420]) {
        for (const dx of [-135, 135]) {
          const px = cx + dx;
          if (!clear(px, ry - 60, 60)) continue;
          people.circle(px, ry - 20, 40).fill(0x334155).stroke({ width: 4, color: 0x1c1917 });
          drawPerson(people, px, ry - 70, r, 1, true);
        }
        drawDesk(desks, cx, ry, r);
      }
    }
    const crowd = new Graphics();
    world.addChild(crowd);
    scatterCrowd(c, crowd, [[150, 1290, 2800, 1430], [150, 1790, 2800, 1930], [150, 2260, 2800, 2330], [2900, 1300, 4000, 2600]], 110);
    // lounge
    const lounge = new Graphics();
    world.addChild(lounge);
    lounge.roundRect(3000, 2300, 420, 140, 22).fill(0x7c3aed).stroke({ width: 5, color: 0x1c1917 });
    lounge.roundRect(3000, 2250, 420, 70, 22).fill(0x6d28d9).stroke({ width: 5, color: 0x1c1917 });
    lounge.roundRect(3550, 2140, 140, 240, 12).fill(0x94a3b8).stroke({ width: 5, color: 0x1c1917 });
    label('SNACKS', 3620, 2190, 24, 0xffffff, lounge);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) lounge.rect(3566 + j * 28, 2215 + i * 42, 20, 28).fill(pick(r, [0xef4444, 0xfacc15, 0x22c55e, 0x3b82f6]));
    label('RECYCLING (LOL)', 3760, 2300, 26, 0x57534e, lounge);
    for (const [px, py, s] of [[3050, 1400, 1.0], [2850, 2550, 0.9], [3950, 1350, 1.1], [180, 1200, 0.8], [2780, 1230, 0.9]] as const) drawPlant(lounge, px, py, s);
  },

  drawBonus(id, g, r) { drawCommonBonus(id, g, r); },

  drawDecoy(id, g, r) {
    switch (id) {
      case 'coffee':
        g.roundRect(-55, -60, 110, 120, 10).fill(0x1f2937).stroke({ width: 5, color: 0x111827 });
        g.rect(-30, -20, 60, 50).fill(0x0f172a);
        g.roundRect(-18, 30, 36, 28, 4).fill(0xffffff).stroke({ width: 3, color: 0x1c1917 });
        g.circle(0, -42, 9).fill(0xef4444);
        break;
      case 'laptop-guy':
        drawPerson(g, 0, -20, r, 1.1, false, 0x1e293b);
        g.rect(-10, 4, 20, 50).fill(0xdc2626);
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
