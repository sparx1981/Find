import type { PaintCtx } from './schema';
import { P, depth } from '../engine/iso';

/** Place the character's hip on the cushion and point their knees toward the opening. */
export function seatGuest(ctx: PaintCtx, u: number, v: number, height: number, facing: 'left' | 'right', order = depth(u, v) + 0.1) {
  const cushion = P(u, v, height);
  const spec = ctx.director.next(cushion.x, cushion.y, {
    poses: ['sit'], modes: ['P'], archetype: 'average', scale: 0.95, flip: facing === 'left',
  });
  ctx.supportedChar(cushion.x, cushion.y, { ...spec, supported: true, noShadow: true }, order);
}
