import type { Graphics } from 'pixi.js';
import { leafCluster } from '../engine/foliage';
import { isoCylinder, lit, P, unproject } from '../engine/iso';

const MAX_ROOM_PLANT_SCALE = 0.9;

/** Room plant with a tapered pot; keep the ground contact fixed when bounding the scale. */
export function drawPlant(g: Graphics, x: number, rimY: number, scale = 1) {
  const { u, v } = unproject(x, rimY + 70 * scale);
  const s = Math.min(MAX_ROOM_PLANT_SCALE, Math.max(0.1, scale));
  isoCylinder(g, u, v, 38 * s, 63 * s, lit(0xc2410c), 0, 27 * s);
  isoCylinder(g, u, v, 43 * s, 9 * s, lit(0xea580c), 63 * s);
  const crown = P(u, v, 131 * s);
  leafCluster(g, crown.x, crown.y, 78 * s, 14, Math.floor(x * 7 + rimY));
}
