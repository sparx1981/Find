import { Graphics } from 'pixi.js';
import { label, pick, type Theme } from '../../engine/common';
import { unproject } from '../../engine/iso';
import { drawCommonBonus, drawPerson, scatterCrowd } from './oldCommon';

const FEST_SHIRTS = [0xf472b6, 0xfacc15, 0x34d399, 0xa78bfa, 0xfb923c, 0x38bdf8];

function cabin(g: Graphics, x: number, y: number, col = 0x2563eb) {
  g.roundRect(x - 60, y - 140, 120, 280, 8).fill(col).stroke({ width: 5, color: 0x1c1917 });
  g.rect(x - 42, y - 110, 84, 190).fill(0xdbeafe).stroke({ width: 3, color: 0x1c1917 });
  g.circle(x + 26, y - 10, 6).fill(0x1c1917);
  g.rect(x - 14, y - 128, 28, 14).fill(0xef4444);
}

function bale(g: Graphics, x: number, y: number) {
  g.roundRect(x - 60, y - 40, 120, 80, 14).fill(0xeab308).stroke({ width: 4, color: 0x1c1917 });
  for (let i = -2; i <= 2; i++) g.moveTo(x + i * 22, y - 36).lineTo(x + i * 22, y + 36).stroke({ width: 2, color: 0x854d0e });
}

export const portalooTheme: Theme = {
  drawBase(c) {
    const { world, W, H, r } = c;
    // This older overhead level draws in screen coordinates. Register its ground
    // fixtures in the same inverse-projected floor units used by the modern levels.
    const exclude = (left: number, top: number, right: number, bottom: number) => {
      c.obstacle([unproject(left, top), unproject(right, top), unproject(right, bottom), unproject(left, bottom)]);
    };
    exclude(1400, 100, 2700, 700);
    for (const [x, y] of [[300, 300], [820, 360], [3200, 300], [3700, 360]]) exclude(x - 200, y + 150, x + 200, y + 260);
    for (const x of [3500, 3350]) exclude(x - 130, 1700, x + 130, 1900);
    for (let i = 0; i < 12; i++) {
      const x = 1300 + i * 140, fence = 1180 + i * 210;
      exclude(x - 60, 1050, x + 60, 1200);
      exclude(fence, 1320, fence + 160, 1330);
      exclude(fence, 1384, fence + 160, 1394);
    }
    const g = new Graphics();
    world.addChild(g);
    g.rect(0, 0, W, H).fill(0x86a35a);
    for (let i = 0; i < 40; i++) g.ellipse(r() * W, 500 + r() * (H - 500), 80 + r() * 160, 30 + r() * 50).fill({ color: 0x6b4f2a, alpha: 0.5 }); // mud
    // main stage backdrop
    g.rect(1400, 100, 1300, 600).fill(0x1f2937).stroke({ width: 10, color: 0x1c1917 });
    g.rect(1400, 100, 1300, 70).fill(0xdc2626);
    label('THE HEADLINERS (PROBABLY)', 2048, 135, 40, 0xffffff, world);
    for (const lx of [1500, 1800, 2300, 2600]) g.poly([lx, 170, lx + 40, 170, lx + 200, 700, lx - 160, 700]).fill({ color: 0xfef08a, alpha: 0.2 });
    // bunting
    for (let i = 0; i < 30; i++) g.poly([60 + i * 135, 20, 120 + i * 135, 20, 90 + i * 135, 80]).fill(pick(r, [0xef4444, 0xfacc15, 0x22c55e, 0x3b82f6, 0xec4899]));
    // tents left & right
    for (const [tx, ty, col] of [[300, 300, 0xf97316], [820, 360, 0x8b5cf6], [3200, 300, 0x14b8a6], [3700, 360, 0xec4899]] as const) {
      g.poly([tx - 200, ty + 260, tx, ty, tx + 200, ty + 260]).fill(col).stroke({ width: 6, color: 0x1c1917 });
      g.rect(tx - 40, ty + 150, 80, 110).fill(0x1c1917);
    }
    // portaloo row
    const row = new Graphics(); world.addChild(row);
    for (let i = 0; i < 12; i++) cabin(row, 1300 + i * 140, 1060, pick(r, [0x2563eb, 0x16a34a, 0x2563eb, 0x0891b2]));
    label('THE LOOS', 2000, 810, 44, 0x1c1917, world);
    // fences + snaking queue
    const crowd = new Graphics(); world.addChild(crowd);
    for (let i = 0; i < 12; i++) { g.rect(1180 + i * 210, 1320, 160, 10).fill(0x78716c); g.rect(1180 + i * 210, 1380 + 4, 160, 10).fill(0x78716c); }
    scatterCrowd(c, crowd, [[1250, 1400, 3050, 1520], [1250, 1640, 3050, 1760], [1250, 1880, 3050, 2000]], 70, FEST_SHIRTS);
    scatterCrowd(c, crowd, [[150, 900, 1150, 2600], [3200, 900, 3980, 2600], [1250, 2100, 3050, 2650]], 80, FEST_SHIRTS);
    // food row
    for (const [fx, col, name] of [[3500, 0xef4444, 'BURGERS £14'], [3350, 0xfacc15, 'ARTISAN CHIPS']] as const) { g.roundRect(fx - 130, 1700, 260, 200, 12).fill(col).stroke({ width: 5, color: 0x1c1917 }); label(name, fx, 1680, 24, 0x1c1917, world); }
    // wellies and sleeping bags
    for (let i = 0; i < 18; i++) { const x = 150 + r() * 3700, y = 900 + r() * 1700; const { u, v } = unproject(x + 25, y + 11); if (c.isWalkable(u, v) && c.clear(x, y, 60)) g.roundRect(x, y, 50, 22, 10).fill(pick(r, [0x16a34a, 0xdc2626, 0x2563eb])).stroke({ width: 3, color: 0x1c1917 }); }
  },

  drawBonus(id, g, r) {
    if (drawCommonBonus(id, g, r)) return;
    // the last sheet of loo roll
    g.circle(0, 0, 24).fill(0xffffff).stroke({ width: 3, color: 0x1c1917 });
    g.circle(0, 0, 9).fill(0xa8a29e).stroke({ width: 2, color: 0x1c1917 });
    g.rect(-6, 22, 30, 4).fill(0xffffff).stroke({ width: 1.5, color: 0x6b7280 });
    void r;
  },

  drawDecoy(id, g, r) {
    switch (id) {
      case 'door': cabin(g, 0, 0, 0x16a34a); break;
      case 'occupied':
        g.roundRect(-70, -26, 140, 52, 8).fill(0xffffff).stroke({ width: 4, color: 0x1c1917 });
        g.circle(-40, 0, 10).fill(0xef4444);
        g.rect(-20, -6, 70, 12).fill(0xef4444);
        break;
      case 'queue-guy':
        drawPerson(g, 0, -30, r, 1.15, false, 0xf472b6);
        g.moveTo(-14, 30).lineTo(-6, 60).moveTo(14, 30).lineTo(6, 60).stroke({ width: 4, color: 0x1c1917 });
        break;
      case 'stage':
        for (let i = 0; i < 4; i++) drawPerson(g, -150 + i * 100, -40, r, 1.0, false, pick(r, [0xdc2626, 0x7c3aed, 0x1f2937, 0xfacc15]));
        g.rect(-200, 60, 400, 24).fill(0x78716c).stroke({ width: 4, color: 0x1c1917 });
        break;
      case 'burger':
        g.roundRect(-70, -50, 140, 100, 12).fill(0xf59e0b).stroke({ width: 5, color: 0x1c1917 });
        g.roundRect(-60, -30, 120, 20, 10).fill(0xdc2626); g.roundRect(-60, 0, 120, 16, 8).fill(0x22c55e);
        break;
    }
  },

  drawOccluder(g, x, y) { bale(g, x - 10, y + 40); bale(g, x - 30, y + 15); bale(g, x + 40, y + 50); },
};
