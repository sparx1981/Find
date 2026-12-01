import { Graphics } from 'pixi.js';
import type { PaintCtx } from '../levels/schema';
import { unproject } from './iso';
import { INK, INNER, LW } from './ink';
import { style } from './style';

/** Rounded-wing silhouette (a tote / cushion / sign echo of the mascot's wing) with two interior feather lines. */
function wing(g: Graphics, x: number, y: number, s: number, fill: number, flip: boolean) {
  const f = flip ? -1 : 1;
  g.moveTo(x - 14 * s * f, y)
    .bezierCurveTo(x - 16 * s * f, y - 16 * s, x - 2 * s * f, y - 26 * s, x + 14 * s * f, y - 20 * s)
    .bezierCurveTo(x + 20 * s * f, y - 12 * s, x + 12 * s * f, y - 2 * s, x + 4 * s * f, y + 1 * s)
    .bezierCurveTo(x - 2 * s * f, y + 4 * s, x - 10 * s * f, y + 3 * s, x - 14 * s * f, y)
    .closePath().fill(fill).stroke({ width: LW, color: INK, join: 'round' });
  g.moveTo(x - 6 * s * f, y - 3 * s).quadraticCurveTo(x + 2 * s * f, y - 10 * s, x + 10 * s * f, y - 12 * s).stroke({ width: INNER, color: INK });
  g.moveTo(x - 8 * s * f, y - 9 * s).quadraticCurveTo(x, y - 16 * s, x + 8 * s * f, y - 17 * s).stroke({ width: INNER, color: INK });
}

/** Scatter 35-45 camouflage echoes (white / red / yellow) across free floor; static, y-sorted, baked with the world. */
export function injectCamouflage(ctx: PaintCtx, count: number) {
  if (count <= 0) return;
  const { r, W, H } = ctx, cols = [style.mascot.white, style.mascot.red, style.mascot.yellow], n = count + Math.floor(r() * 6);
  for (let placed = 0, guard = 0; placed < n && guard++ < n * 40;) {
    const x = 150 + r() * (W - 300), y = 420 + r() * (H - 520), q = unproject(x, y);
    if (!ctx.isWalkable(q.u, q.v) || ctx.nearWalkway(x, y, 40) || !ctx.clear(x, y - 40, 90)) continue;
    const col = cols[placed % 3], s = 0.8 + r() * 0.5, flip = r() < 0.5;
    const { u, v } = q, half = 12 * s;
    if (!ctx.floorProp({ u0: u - half, v0: v - half, u1: u + half, v1: v + half },
      (g) => wing(g, x, y, s, col, flip))) continue;
    placed++;
  }
}
