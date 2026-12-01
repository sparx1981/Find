import type { Graphics } from 'pixi.js';
import { pick, type LiveVisuals } from '../../engine/common';

function suitcase(g: Graphics, x: number, y: number, w: number, h: number, col: number) {
  g.roundRect(x, y, w, h, 10).fill(col).stroke({ width: 4, color: 0x1c1917 });
  g.roundRect(x + w * 0.35, y - 16, w * 0.3, 18, 6).stroke({ width: 4, color: 0x1c1917 });
  g.moveTo(x + w * 0.3, y).lineTo(x + w * 0.3, y + h).moveTo(x + w * 0.7, y).lineTo(x + w * 0.7, y + h).stroke({ width: 3, color: 0x1c1917, alpha: 0.5 });
}

export const airportVisuals: LiveVisuals = {
  drawBonus() {},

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
    suitcase(g, x - 50, y - 100, 110, 100, 0x0ea5e9);
    suitcase(g, x - 100, y - 100, 90, 90, 0xf59e0b);
  },
};
