import { Graphics } from 'pixi.js';
import { label, pick, type Theme } from '../../engine/common';
import { drawCommonBonus, drawPerson, scatterCrowd } from './oldCommon';

function suitcase(g: Graphics, x: number, y: number, w: number, h: number, col: number) {
  g.roundRect(x, y, w, h, 10).fill(col).stroke({ width: 4, color: 0x1c1917 });
  g.roundRect(x + w * 0.35, y - 16, w * 0.3, 18, 6).stroke({ width: 4, color: 0x1c1917 });
  g.moveTo(x + w * 0.3, y).lineTo(x + w * 0.3, y + h).moveTo(x + w * 0.7, y).lineTo(x + w * 0.7, y + h).stroke({ width: 3, color: 0x1c1917, alpha: 0.5 });
}

export const airportTheme: Theme = {
  drawBase(c) {
    const { world, W, H, r } = c;
    const g = new Graphics();
    world.addChild(g);
    g.rect(0, 0, W, H).fill(0xe2e8f0);
    for (let x = 0; x < W; x += 160) g.moveTo(x, 400).lineTo(x, H);
    for (let y = 400; y < H; y += 160) g.moveTo(0, y).lineTo(W, y);
    g.stroke({ width: 2, color: 0xcbd5e1 });
    // windows onto the apron with planes
    g.rect(0, 0, W, 400).fill(0xbfdbfe);
    g.rect(0, 300, W, 100).fill(0x94a3b8);
    for (const px of [400, 1500, 2700, 3600]) {
      g.roundRect(px, 200, 360, 70, 35).fill(0xffffff).stroke({ width: 4, color: 0x1c1917 });
      g.poly([px + 60, 200, px + 20, 120, px + 100, 200]).fill(0xef4444);
      g.poly([px + 140, 255, px + 230, 330, px + 190, 255]).fill(0xcbd5e1).stroke({ width: 3, color: 0x1c1917 });
    }
    g.rect(0, 392, W, 20).fill(0x64748b).stroke({ width: 3, color: 0x1c1917 });
    // departures board frame (decoy draws the screen)
    g.roundRect(1760, 360, 576, 250, 14).fill(0x111827).stroke({ width: 8, color: 0x1c1917 });
    label('DEPARTURES', 2048, 335, 34, 0x1c1917, world);
    label('GATE 47 · BUDGET AIR · DELAYED 4 HRS', 2048, 575, 22, 0xfbbf24, world);
    for (let i = 0; i < 6; i++) label(['LGW 06:10 DELAYED', 'STN 07:25 DELAYED', 'LTN 09:00 DELAYED', 'BHX 10:15 CANCELLED', 'MAN 11:00 DELAYED', 'EDI 12:30 DELAYED'][i], 2048, 440 + i * 22, 18, 0xfbbf24, world);
    // gate desks
    for (let i = 0; i < 4; i++) { g.roundRect(300 + i * 940, 700, 400, 90, 10).fill(0x1d4ed8).stroke({ width: 5, color: 0x1c1917 }); label(`GATE ${44 + i * 2}`, 500 + i * 940, 745, 34, 0xffffff, world); }
    // seat blocks with passengers
    const seats = new Graphics(), crowd = new Graphics();
    world.addChild(seats, crowd);
    for (const sy of [950, 1350, 1750, 2150]) for (let sx = 220; sx < W - 700; sx += 520) {
      seats.roundRect(sx, sy, 440, 40, 8).fill(0x475569).stroke({ width: 4, color: 0x1c1917 });
      for (let k = 0; k < 4; k++) {
        const px = sx + 55 + k * 110;
        if (c.clear(px, sy - 30, 60) && r() < 0.8) drawPerson(crowd, px, sy - 60, r, 0.8, true);
        if (r() < 0.5) suitcase(seats, px - 30, sy + 50, 50, 70, pick(r, [0xef4444, 0x3b82f6, 0x22c55e, 0xf59e0b, 0x8b5cf6]));
      }
    }
    scatterCrowd(c, crowd, [[150, 1200, 3950, 1290], [150, 1600, 3950, 1690], [150, 2000, 3950, 2090], [150, 2400, 3950, 2600]], 70);
    // duty-free + cafe to the right
    g.rect(3200, 900, 800, 1100).fill({ color: 0xfef3c7, alpha: 0.8 }).stroke({ width: 8, color: 0x1c1917 });
    label('DUTY FREE · £9 WATER', 3600, 940, 36, 0x1c1917, world);
    for (let i = 0; i < 6; i++) g.rect(3260, 1000 + i * 120, 680, 24).fill(0x9a3412).stroke({ width: 3, color: 0x1c1917 });
  },

  drawBonus(id, g, r) { drawCommonBonus(id, g, r); },

  drawDecoy(id, g, r) {
    switch (id) {
      case 'board':
        g.rect(-1, -1, 2, 2).fill({ color: 0x000000, alpha: 0 }); // the board itself is drawn in the base layer
        break;
      case 'vending':
        g.roundRect(-70, -110, 140, 220, 10).fill(0xdc2626).stroke({ width: 5, color: 0x1c1917 });
        g.rect(-52, -90, 104, 130).fill(0x0f172a);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.rect(-44 + j * 32, -80 + i * 40, 24, 30).fill(pick(r, [0xfacc15, 0x38bdf8, 0x22c55e, 0xf472b6]));
        g.rect(-30, 60, 60, 30).fill(0x1c1917);
        break;
      case 'wetfloor':
        g.poly([-45, 60, 45, 60, 25, -60, -25, -60]).fill(0xfacc15).stroke({ width: 5, color: 0x1c1917 });
        g.circle(0, -10, 14).fill(0x1c1917);
        g.rect(-3, -20, 6, 14).fill(0xfacc15); g.circle(0, 0, 3).fill(0xfacc15);
        drawPerson(g, 110, -10, r, 0.9, false, 0x0ea5e9);
        break;
      case 'luggage':
        suitcase(g, -80, -40, 120, 110, 0x7c3aed); suitcase(g, 20, -10, 80, 80, 0xf59e0b);
        break;
      case 'speaker':
        g.roundRect(-50, -40, 100, 80, 12).fill(0x374151).stroke({ width: 5, color: 0x1c1917 });
        g.circle(0, 0, 26).fill(0x111827).circle(0, 0, 10).fill(0x6b7280);
        break;
    }
  },

  drawOccluder(g, x, y) {
    suitcase(g, x - 80, y - 10, 130, 100, 0x7c3aed);
    suitcase(g, x - 20, y - 120, 110, 100, 0x0ea5e9);
    suitcase(g, x - 100, y - 100, 90, 90, 0xf59e0b);
  },
};
