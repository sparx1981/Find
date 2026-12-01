import type { Graphics } from 'pixi.js';
import { style } from './style';

/** Small hand-drawn comic marks in warm ink: '!', '?', motion arcs, steam squiggles and sweat drops. */
export function actionMark(g: Graphics, x: number, y: number, kind: '!' | '?' | 'arc' | 'steam' | 'sweat', s = 1, f = 1) {
  const ink = style.ink.color, w = style.ink.inner + 0.5;
  const rnd = { join: 'round', cap: 'round' } as const;
  if (kind === '!') { g.moveTo(x, y - 14 * s).lineTo(x, y - 3 * s).stroke({ width: w + 1, color: ink, ...rnd }); g.circle(x, y + 3 * s, 1.9 * s).fill(ink); }
  else if (kind === '?') { g.moveTo(x - 5 * s, y - 11 * s).quadraticCurveTo(x - 5 * s, y - 17 * s, x, y - 17 * s).quadraticCurveTo(x + 6 * s, y - 17 * s, x + 5 * s, y - 10 * s).quadraticCurveTo(x + 3 * s, y - 6 * s, x, y - 4 * s).stroke({ width: w + 1, color: ink, ...rnd }); g.circle(x, y + 2 * s, 1.9 * s).fill(ink); }
  else if (kind === 'arc') { for (const k of [0, 1]) g.moveTo(x + k * 7 * s * f, y - 9 * s).quadraticCurveTo(x + (7 + k * 7) * s * f, y, x + k * 7 * s * f, y + 9 * s).stroke({ width: w, color: ink, ...rnd }); }
  else if (kind === 'steam') { for (const dx of [-3, 4]) g.moveTo(x + dx * s, y).bezierCurveTo(x + (dx - 5) * s, y - 6 * s, x + (dx + 5) * s, y - 11 * s, x + dx * s, y - 17 * s).stroke({ width: w, color: ink, alpha: 0.8, ...rnd }); }
  else { g.poly([x, y - 7 * s, x + 4 * s, y, x, y + 4 * s, x - 4 * s, y]).fill(0x7dd3fc).stroke({ width: w, color: ink, ...rnd }); }
}
