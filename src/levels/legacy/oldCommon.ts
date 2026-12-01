import { Graphics } from 'pixi.js';
import { pick, type Rnd, type LegacyTerrainCtx } from '../../engine/common';
import { unproject } from '../../engine/iso';

export const SHIRTS = [0xef4444, 0x3b82f6, 0x22c55e, 0xf59e0b, 0xa855f7, 0xec4899, 0x14b8a6, 0x64748b, 0xf97316, 0x0ea5e9, 0x84cc16, 0x1e293b];
export const SKINS = [0xf5d0b0, 0xe0ac82, 0xc68642, 0x8d5524, 0xffdbac, 0x6b4423];
export const HAIRS = [0x1c1917, 0x78350f, 0xfacc15, 0xb45309, 0x9ca3af, 0xdc2626, 0x0f172a];

export function drawPerson(g: Graphics, x: number, y: number, r: Rnd, s = 1, sitting = false, shirt?: number) {
  const skin = pick(r, SKINS), hair = pick(r, HAIRS), col = shirt ?? pick(r, SHIRTS);
  const bodyH = sitting ? 56 : 90;
  if (!sitting) g.roundRect(x - 20 * s, y + bodyH * s - 8, 16 * s, 60 * s, 5).fill(0x334155).roundRect(x + 4 * s, y + bodyH * s - 8, 16 * s, 60 * s, 5).fill(0x334155);
  g.roundRect(x - 28 * s, y, 56 * s, bodyH * s, 14 * s).fill(col).stroke({ width: 3, color: 0x1c1917 });
  g.roundRect(x - 38 * s, y + 6, 14 * s, 46 * s, 7).fill(col).stroke({ width: 2.5, color: 0x1c1917 });
  g.roundRect(x + 24 * s, y + 6, 14 * s, 46 * s, 7).fill(col).stroke({ width: 2.5, color: 0x1c1917 });
  g.circle(x, y - 24 * s, 26 * s).fill(skin).stroke({ width: 3, color: 0x1c1917 });
  if (r() < 0.75) g.moveTo(x - 27 * s, y - 28 * s).arc(x, y - 28 * s, 27 * s, Math.PI, 0).closePath().fill(hair);
  g.circle(x - 9 * s, y - 24 * s, 3 * s).fill(0x1c1917).circle(x + 9 * s, y - 24 * s, 3 * s).fill(0x1c1917);
  g.moveTo(x - 8 * s, y - 12 * s).quadraticCurveTo(x, y - 6 * s + (r() - 0.5) * 12, x + 8 * s, y - 12 * s).stroke({ width: 2.5, color: 0x1c1917 });
  if (r() < 0.25) g.roundRect(x - 14 * s, y - 29 * s, 28 * s, 9 * s, 3).stroke({ width: 2.5, color: 0x111827 });
}

/** Scatter standing people over rectangular regions, skipping spots near targets/decoys. */
export function scatterCrowd(c: LegacyTerrainCtx, g: Graphics, regions: [number, number, number, number][], count: number, shirtPool?: readonly number[]) {
  let placed = 0, guard = 0;
  while (placed < count && guard++ < count * 40) {
    const [x0, y0, x1, y1] = pick(c.r, regions);
    const x = x0 + c.r() * (x1 - x0), y = y0 + c.r() * (y1 - y0);
    if (!c.clear(x, y, 70)) continue;
    const scale = 0.85 + c.r() * 0.25;
    const feet = unproject(x, y + 150 * scale - 8);
    if (!c.isWalkable(feet.u, feet.v)) continue;
    drawPerson(g, x, y, c.r, scale, false, shirtPool ? pick(c.r, shirtPool) : undefined);
    placed++;
  }
}

/** Common "tiny" bonus visuals used by several levels. */
export function drawCommonBonus(id: string, g: Graphics, r: Rnd): boolean {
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
    drawPerson(g, 0, -30, r, 0.55, false, 0x0ea5e9);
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

