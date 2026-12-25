import { CHARACTER_HEIGHT } from './spriteVariants';
import type { Pt } from '../levels/schema';

const HALF_BODY = 24;

function convexHull(points: Pt[]): Pt[] {
  const sorted = [...points].sort((a, b) => a.x - b.x || a.y - b.y);
  const turn = (o: Pt, a: Pt, b: Pt) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const half = (list: Pt[]) => {
    const out: Pt[] = [];
    for (const p of list) {
      while (out.length > 1 && turn(out[out.length - 2], out[out.length - 1], p) <= 0) out.pop();
      out.push(p);
    }
    return out.slice(0, -1);
  };
  return [...half(sorted), ...half([...sorted].reverse())];
}

/** Screen-space areas where a standing person's feet would put their body across a sign. */
export function createSightlines() {
  const zones: Pt[][] = [];
  return {
    /** `board` is the outline of the sign face in screen coordinates. */
    keep(board: readonly Pt[]) {
      zones.push(convexHull(board.flatMap(({ x, y }) => [-HALF_BODY, HALF_BODY].flatMap(dx =>
        [6, CHARACTER_HEIGHT * .92].map(dy => ({ x: x + dx, y: y + dy }))))));
    },
    blocks(x: number, y: number) {
      return zones.some(zone => zone.every((a, i) => {
        const b = zone[(i + 1) % zone.length];
        return (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x) >= 0;
      }));
    },
  };
}
