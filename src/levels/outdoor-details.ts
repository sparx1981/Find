import { drawProp } from './prop-art';
import type { Graphics } from 'pixi.js';
import { P } from '../engine/iso';
import { ellipseFootprint } from '../engine/spatial';
import type { PaintCtx } from './schema';

/** A small grouped canopy with an independently sorted ground footprint. */
export function tree(ctx: PaintCtx, u: number, v: number, size: number, color: number, variant = 0) {
  ctx.fixture(ellipseFootprint(u, v, size * .43, size * .41), g => {
    const foot = P(u, v);
    g.ellipse(foot.x + size * .19, foot.y + size * .05, size * .61, size * .18)
      .fill({ color: 0x222e30, alpha: .19 });
    drawProp(g, variant % 2 ? 'tree-b' : 'tree-a', foot, { paint: color, scale: size / 100 });
  });
}

export function shrub(g: Graphics, u: number, v: number, radius: number, color: number, blooms = false) {
  const p = P(u, v);
  g.ellipse(p.x + 4, p.y, radius * 1.23, radius * .45).fill({ color: 0x1d2c2d, alpha: .21 });
  drawProp(g, 'shrub', p, { paint: color, scale: radius / 100 });
  if (blooms) for (const [x, y] of [[-.55, -.6], [.1, -.85], [.5, -.45], [-.1, -.35]]) g.circle(p.x + x * radius, p.y + y * radius, Math.max(1.6, .08 * radius)).fill(0xe3b395);
}
