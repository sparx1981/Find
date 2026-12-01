import { Graphics } from 'pixi.js';
import { leafCluster } from '../engine/foliage';

/** Shared prop library (not engine): potted plant. */
export function drawPlant(g: Graphics, x: number, y: number, s = 1) {
  g.poly([x - 40 * s, y, x + 40 * s, y, x + 30 * s, y + 70 * s, x - 30 * s, y + 70 * s]).fill(0xc2410c).stroke({ width: 2.2, color: 0x26201e, join: 'round', cap: 'round' });
  g.rect(x - 44 * s, y - 6 * s, 88 * s, 12 * s).fill(0xea580c).stroke({ width: 2.2, color: 0x26201e, join: 'round', cap: 'round' });
  leafCluster(g, x, y - 70 * s, 78 * s, 14, Math.floor(x * 7 + y));
}

