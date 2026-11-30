import { Graphics } from 'pixi.js';
import { drawCommonBonus, drawPerson, label, pick, scatterCrowd, type Theme } from '../common';

const BLUE = 0x0058a3, YELLOW = 0xffda1a;

function box(g: Graphics, x: number, y: number, w: number, h: number, col: number) {
  g.rect(x, y, w, h).fill(col).stroke({ width: 3, color: 0x1c1917 });
  g.moveTo(x + w / 2, y).lineTo(x + w / 2, y + h).stroke({ width: 2, color: 0x78350f });
}

export const ikeaTheme: Theme = {
  drawBase(c) {
    const { world, W, H, r } = c;
    const g = new Graphics();
    world.addChild(g);
    g.rect(0, 0, W, H).fill(0xd6d3d1);
    // the Long Winding Path
    g.moveTo(0, 900).lineTo(W, 900).moveTo(0, 1900).lineTo(W, 1900).stroke({ width: 110, color: 0xfde68a, alpha: 0.5 });
    for (let x = 100; x < W; x += 220) { g.poly([x, 890, x + 50, 900, x, 910]).fill(0xca8a04); g.poly([x + 60, 1890, x + 10, 1900, x + 60, 1910]).fill(0xca8a04); }
    // top: showroom wall with banners
    g.rect(0, 0, W, 300).fill(BLUE);
    label('IKEA-ISH', 2048, 150, 130, YELLOW, world);
    label('SATURDAY 14:07 · ESTIMATED WAIT TO LEAVE: 3 HOURS', 2048, 250, 36, 0xffffff, world);
    // showroom room-sets
    const rooms: [number, number, number, number, number, string][] = [
      [120, 360, 900, 440, 0xfef3c7, 'LIVING ROOM'], [1100, 360, 900, 440, 0xe0f2fe, 'KITCHEN'], [2080, 360, 900, 440, 0xfce7f3, 'KIDS ROOM'], [3060, 360, 900, 440, 0xede9fe, 'BEDROOM'],
    ];
    for (const [x, y, w, h, col, name] of rooms) {
      g.rect(x, y, w, h).fill(col).stroke({ width: 8, color: 0x1c1917 });
      label(name, x + w / 2, y + 40, 34, 0x57534e, world);
    }
    g.roundRect(200, 560, 440, 150, 20).fill(0x2563eb).stroke({ width: 5, color: 0x1c1917 });  // sofa
    g.roundRect(700, 600, 200, 100, 10).fill(0x92400e).stroke({ width: 5, color: 0x1c1917 }); // coffee table
    for (let i = 0; i < 4; i++) { g.rect(1140 + i * 210, 520, 180, 200).fill(0xffffff).stroke({ width: 4, color: 0x1c1917 }); g.circle(1230 + i * 210, 620, 14).fill(0x9ca3af); }
    g.roundRect(2200, 560, 300, 160, 12).fill(0xf472b6).stroke({ width: 5, color: 0x1c1917 }); // kid bed
    g.roundRect(3150, 540, 520, 200, 16).fill(0xffffff).stroke({ width: 5, color: 0x1c1917 }); // big bed
    g.roundRect(3170, 520, 160, 80, 20).fill(0xa5b4fc).stroke({ width: 4, color: 0x1c1917 });
    // shelving aisles (middle band)
    const shelves = new Graphics(); world.addChild(shelves);
    for (const sy of [1000, 1360]) for (let sx = 200; sx < W - 400; sx += 420) {
      shelves.rect(sx, sy, 360, 260).fill(0xfacc15).stroke({ width: 5, color: 0x1c1917 });
      for (let k = 0; k < 3; k++) {
        shelves.rect(sx, sy + 86 * k, 360, 6).fill(0x1c1917);
        for (let b = 0; b < 4; b++) box(shelves, sx + 10 + b * 86, sy + 86 * k + 16, 70, 60, pick(r, [0xd97706, 0xb45309, 0x2563eb, 0xfef3c7, 0xdc2626]));
      }
    }
    // checkout + lower hall
    const hall = new Graphics(); world.addChild(hall);
    for (let i = 0; i < 6; i++) { hall.rect(200 + i * 360, 2020, 260, 70).fill(0x64748b).stroke({ width: 5, color: 0x1c1917 }); hall.rect(250 + i * 360, 1990, 60, 30).fill(0x1c1917); }
    label('CHECKOUT (ABANDON HOPE)', 1300, 1960, 34, 0x0f172a, world);
    // hot dog corner
    hall.rect(3200, 2150, 780, 460).fill(YELLOW).stroke({ width: 6, color: 0x1c1917 });
    label('RESTAURANT · MEATBALLS · 50p HOT DOG', 3590, 2190, 30, BLUE, world);
    for (let i = 0; i < 4; i++) { hall.roundRect(3260 + i * 180, 2420, 140, 70, 8).fill(0xa16207).stroke({ width: 4, color: 0x1c1917 }); }
    // trolleys of flat-packs
    for (let i = 0; i < 14; i++) { const x = 150 + r() * 2900, y = 2150 + r() * 400; if (!c.clear(x, y, 80)) continue; box(hall, x, y, 120, 50 + r() * 30, 0xd97706); hall.circle(x + 20, y + 90, 12).fill(0x1c1917).circle(x + 100, y + 90, 12).fill(0x1c1917); }
    // crowd with flat-pack boxes
    const crowd = new Graphics(); world.addChild(crowd);
    scatterCrowd(c, crowd, [[150, 860, 3950, 960], [150, 1700, 3950, 1860], [150, 2200, 3100, 2560], [3200, 2250, 3980, 2560]], 120);
    scatterCrowd(c, crowd, [[150, 820, 3950, 1000], [150, 1620, 3950, 1880]], 20, [BLUE, YELLOW]);
    for (let i = 0; i < 24; i++) { const x = 250 + r() * 3500, y = [940, 1760][i % 2] + r() * 80; if (c.clear(x, y, 80)) box(crowd, x + 36, y + 20, 70, 140, 0xd97706); }
  },

  drawBonus(id, g, r) {
    if (drawCommonBonus(id, g, r)) return;
    if (id === 'allen-key') {
      g.moveTo(-22, -22).lineTo(-22, 20).lineTo(24, 20).stroke({ width: 7, color: 0x6b7280, join: 'round', cap: 'round' });
      g.moveTo(-22, -22).lineTo(-22, 20).lineTo(24, 20).stroke({ width: 3, color: 0xd1d5db, join: 'round', cap: 'round' });
    } else { // meatball
      g.circle(0, 0, 22).fill(0x92400e).stroke({ width: 3, color: 0x1c1917 });
      g.circle(-6, -6, 4).fill(0xb45309).circle(8, 6, 3).fill(0x78350f);
      g.rect(-2, -34, 4, 16).fill(0xfef3c7).stroke({ width: 1.5, color: 0x1c1917 }); // toothpick
      g.circle(0, 0, 22).stroke({ width: 3, color: 0x1c1917 });
    }
  },

  drawDecoy(id, g, r) {
    switch (id) {
      case 'hotdog':
        g.rect(-70, -10, 140, 90).fill(0xdc2626).stroke({ width: 5, color: 0x1c1917 });
        g.roundRect(-60, -50, 120, 36, 18).fill(0xf59e0b).stroke({ width: 4, color: 0x1c1917 });
        g.roundRect(-52, -40, 104, 16, 8).fill(0xdc2626);
        break;
      case 'couple':
        drawPerson(g, -40, -30, r, 1, false, 0xdc2626); drawPerson(g, 44, -30, r, 1, false, 0x2563eb);
        g.moveTo(-6, -20).lineTo(10, -40).stroke({ width: 4, color: 0x1c1917 });
        break;
      case 'bed':
        g.roundRect(-110, -30, 220, 90, 14).fill(0xbfdbfe).stroke({ width: 5, color: 0x1c1917 });
        g.roundRect(-100, -50, 70, 30, 12).fill(0xffffff).stroke({ width: 4, color: 0x1c1917 });
        g.circle(40, -36, 18).fill(0xfcd9b6).stroke({ width: 3, color: 0x1c1917 });
        break;
      case 'shelf':
        g.rect(-70, -90, 140, 180).fill(0xfacc15).stroke({ width: 5, color: 0x1c1917 });
        for (let k = 0; k < 3; k++) { g.rect(-70, -90 + 60 * k, 140, 6).fill(0x1c1917); box(g, -60, -76 + 60 * k, 50, 44, 0xd97706); box(g, 0, -76 + 60 * k, 56, 44, 0xb45309); }
        break;
      case 'lamp':
        g.rect(-6, -10, 12, 120).fill(0x57534e).stroke({ width: 3, color: 0x1c1917 });
        g.poly([-50, -10, 50, -10, 30, -70, -30, -70]).fill(0xfef08a).stroke({ width: 4, color: 0x1c1917 });
        break;
    }
  },

  drawOccluder(g, x, y) {
    // a stack of unassembled wardrobe boxes
    box(g, x - 70, y - 10, 150, 90, 0xd97706); box(g, x - 40, y - 100, 120, 90, 0xb45309); box(g, x - 90, y - 190, 140, 90, 0xd97706);
    g.rect(x - 60, y + 20, 70, 14).fill(0x0058a3);
  },
};
