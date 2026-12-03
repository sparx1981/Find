import type { Graphics } from 'pixi.js';
import { P, shade } from '../engine/iso';
import { ellipseFootprint } from '../engine/spatial';
import { fine, ink, line } from './iso-fittings';
import type { PaintCtx } from './schema';

/** A small grouped canopy with an independently sorted ground footprint. */
export function tree(ctx: PaintCtx, u: number, v: number, size: number, color: number, variant = 0) {
  ctx.fixture(ellipseFootprint(u, v, size * .43, size * .41), g => {
    const foot = P(u, v);
    const fork = P(u, v, size * .74);
    g.ellipse(foot.x + size * .19, foot.y + size * .05, size * .61, size * .18)
      .fill({ color: 0x222e30, alpha: .19 });
    line(g, foot, fork, 0x453e37, size * .13);
    line(g, { x: foot.x - size * .024, y: foot.y - 4 }, fork, 0x72604a, size * .055);
    const crown = variant % 2 ? [[-.38, .41, .40], [.39, .38, .38], [.05, .60, .51]]
      : [[-.41, .33, .36], [.42, .36, .38], [-.17, .65, .41], [.29, .62, .31], [.04, .36, .42]];
    for (const [i, [x, y, r]] of crown.entries()) {
      const px = fork.x + x * size, py = fork.y - y * size;
      const radius = r * size;
      g.ellipse(px, py, radius, radius * .88).fill(shade(color, .77 + i % 3 * .14)).stroke(ink);
      g.moveTo(px - radius * .57, py - radius * .09)
        .quadraticCurveTo(px - radius * .39, py - radius * .57, px + radius * .09, py - radius * .55)
        .stroke({ ...fine, color: shade(color, 1.15) });
      for (const [dx, dy] of [[-.28, .09], [.17, -.24], [.31, .05]]) {
        g.ellipse(px + dx * radius, py + dy * radius, radius * .085, radius * .046).fill(shade(color, 1.11));
      }
    }
  });
}

export function shrub(g: Graphics, u: number, v: number, radius: number, color: number, blooms = false) {
  const p = P(u, v);
  g.ellipse(p.x + 4, p.y, radius * 1.23, radius * .45).fill({ color: 0x1d2c2d, alpha: .21 });
  for (const [dx, dy, r] of [[-.47, -.38, .61], [.33, -.52, .68], [-.05, -.68, .60]]) {
    const x = p.x + radius * dx, y = p.y + radius * dy;
    g.ellipse(x, y, r * radius, r * radius * .77).fill(shade(color, 1 - dx * .23)).stroke(fine);
    for (const [a, b] of [[-.18, -.12], [.23, .05], [.01, -.28]]) {
      g.circle(x + a * radius, y + b * radius, Math.max(1.3, .061 * radius))
        .fill(blooms && a > 0 ? 0xe3b395 : shade(color, 1.22));
    }
  }
}
