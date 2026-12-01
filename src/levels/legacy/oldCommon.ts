import { Graphics } from 'pixi.js';
import { pick, type LegacyTerrainCtx } from '../../engine/common';
import { unproject } from '../../engine/iso';
import { crowdScale } from '../../engine/spriteVariants';

/** Scatter standing people over rectangular regions, skipping spots near targets/decoys. */
export function scatterCrowd(c: LegacyTerrainCtx, regions: [number, number, number, number][], count: number) {
  let placed = 0, guard = 0;
  while (placed < count && guard++ < count * 40) {
    const [x0, y0, x1, y1] = pick(c.r, regions);
    const x = x0 + c.r() * (x1 - x0), y = y0 + c.r() * (y1 - y0);
    if (!c.clear(x, y, 70)) continue;
    const scale = crowdScale(c.r());
    const feetY = y + 105 * scale;
    const feet = unproject(x, feetY);
    if (!c.isWalkable(feet.u, feet.v)) continue;
    c.crowdChar(x, feetY, scale);
    placed++;
  }
}

/** Common "tiny" bonus visuals used by several levels. */
export function drawCommonBonus(id: string, g: Graphics): boolean {
  if (id === 'dignity') {
    g.poly([-22, -10, 8, -18, 24, -4, 18, 14, -4, 20, -20, 12]).fill(0xfbcfe8).stroke({ width: 3, color: 0x1c1917 });
    g.circle(-6, -2, 2.5).fill(0x1c1917).circle(8, -2, 2.5).fill(0x1c1917);
    g.moveTo(-6, 9).quadraticCurveTo(1, 3, 8, 9).stroke({ width: 2.5, color: 0x1c1917 });
    g.circle(14, 6, 2).fill(0x38bdf8);
    return true;
  }
  if (id === 'dumpster-fire') {
    g.roundRect(-30, -4, 60, 38, 5).fill(0x15803d).stroke({ width: 3, color: 0x1c1917 });
    g.rect(-34, -10, 68, 8).fill(0x166534).stroke({ width: 3, color: 0x1c1917 });
    g.poly([-14, -10, -6, -34, 0, -18, 8, -40, 14, -12]).fill(0xf97316).stroke({ width: 2, color: 0x7c2d12 });
    g.poly([-4, -10, 2, -26, 8, -10]).fill(0xfde047);
    return true;
  }
  if (id === 'terms-reader') {
    g.roundRect(-12, -2, 24, 70, 3).fill(0xffffff).stroke({ width: 2.5, color: 0x1c1917 });
    for (let i = 0; i < 6; i++) g.moveTo(-8, 6 + i * 10).lineTo(8, 6 + i * 10).stroke({ width: 1.5, color: 0x6b7280 });
    g.roundRect(-14, -38, 28, 8, 3).stroke({ width: 2, color: 0x111827 });
    return true;
  }
  return false;
}

/** Oblique 3-D block: front face, lit top face and darker right side. (x, y) = top-left of the front face. */
export function block(g: Graphics, x: number, y: number, w: number, h: number, d: number, front: number, top: number, side: number) {
  g.poly([x, y, x + w, y, x + w + d, y - d, x + d, y - d]).fill(top).stroke({ width: 3, color: 0x1c1917, join: 'round' });
  g.poly([x + w, y, x + w + d, y - d, x + w + d, y + h - d, x + w, y + h]).fill(side).stroke({ width: 3, color: 0x1c1917, join: 'round' });
  g.rect(x, y, w, h).fill(front).stroke({ width: 3, color: 0x1c1917, join: 'round' });
}

