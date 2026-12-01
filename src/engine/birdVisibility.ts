import { Rectangle, type Application, type Container, type Graphics } from 'pixi.js';
import type { Hitbox } from '../types/level';
import type { Pt } from '../levels/schema';

/** Minimum fraction of a bird's painted silhouette visible during normal play. */
export const MIN_BIRD_VISIBILITY = 0.70;

const RESOLUTION = 2;
const SEARCH_RADIUS = 96;

function pixelFrame(node: Container) {
  const bounds = node.getLocalBounds();
  const x = Math.floor(bounds.minX), y = Math.floor(bounds.minY);
  return new Rectangle(x, y, Math.ceil(bounds.maxX) - x, Math.ceil(bounds.maxY) - y);
}

function fits(frame: Rectangle, p: Pt, world: { width: number; height: number }) {
  return p.x + frame.left >= 0 && p.y + frame.top >= 0
    && p.x + frame.right <= world.width && p.y + frame.bottom <= world.height;
}

function clampToWorld(frame: Rectangle, p: Pt, world: { width: number; height: number }): Pt {
  return {
    x: Math.max(-frame.left, Math.min(world.width - frame.right, Math.round(p.x))),
    y: Math.max(-frame.top, Math.min(world.height - frame.bottom, Math.round(p.y))),
  };
}

function overlaps(a: Rectangle, b: Rectangle) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

/** Try moving around the side of a hiding prop before changing the bird's authored height. */
function* nearby(origin: Pt, preserveHeight: boolean) {
  yield origin;
  if (preserveHeight) {
    for (let radius = 1; radius <= SEARCH_RADIUS; radius++) {
      yield { x: origin.x + radius, y: origin.y };
      yield { x: origin.x - radius, y: origin.y };
    }
  }
  for (let radius = 1; radius <= SEARCH_RADIUS; radius++) {
    const diagonal = Math.round(radius / Math.SQRT2);
    for (const [x, y] of [[radius, 0], [-radius, 0], [0, -radius], [0, radius],
      [diagonal, -diagonal], [-diagonal, -diagonal], [diagonal, diagonal], [-diagonal, diagonal]]) {
      if (!preserveHeight || y !== 0) yield { x: origin.x + x, y: origin.y + y };
    }
  }
}

interface BirdPlacement {
  point: Pt;
  visible: number;
  useOccluder: boolean;
  hit(x: number, y: number, padding: number): boolean;
}

/** Query the same silhouette used to validate concealment. Transparent canvas and the mask cannot score. */
export function createBirdLayout(renderer: Application['renderer'], world: { width: number; height: number }) {
  const occupied: Rectangle[] = [];

  return (bird: Container, hitbox: Hitbox, occluder?: Graphics): BirdPlacement => {
    const frame = pixelFrame(bird), origin = clampToWorld(frame, hitbox, world);
    const at = (point: Pt) => new Rectangle(point.x + frame.x, point.y + frame.y, frame.width, frame.height);
    const available = (p: Pt) => fits(frame, p, world) && !occupied.some(other => overlaps(at(p), other));
    const art = renderer.extract.pixels({ target: bird, frame, resolution: RESOLUTION, antialias: false });
    const maskFrame = new Rectangle(origin.x + frame.x - SEARCH_RADIUS, origin.y + frame.y - SEARCH_RADIUS,
      frame.width + SEARCH_RADIUS * 2, frame.height + SEARCH_RADIUS * 2);
    const mask = occluder && renderer.extract.pixels({ target: occluder, frame: maskFrame, resolution: RESOLUTION, antialias: false });
    const alphaAt = (x: number, y: number) => art.pixels[(y * art.width + x) * 4 + 3];
    const coveredAt = (point: Pt) => {
      const dx = (point.x + frame.x - maskFrame.x) * RESOLUTION;
      const dy = (point.y + frame.y - maskFrame.y) * RESOLUTION;
      return (x: number, y: number) => !!mask && mask.pixels[((y + dy) * mask.width + x + dx) * 4 + 3] > 0;
    };

    const visibleAt = (point: Pt) => {
      if (!mask) return 1;
      const covered = coveredAt(point);
      let totalAlpha = 0, hiddenAlpha = 0;
      for (let y = 0; y < art.height; y++) for (let x = 0; x < art.width; x++) {
        const alpha = alphaAt(x,y);
        totalAlpha += alpha;
        if (alpha && covered(x,y)) hiddenAlpha += alpha;
      }
      return totalAlpha ? 1 - hiddenAlpha / totalAlpha : 0;
    };

    const accept = (point: Pt, visible: number): BirdPlacement => {
      const useOccluder = !!mask && visible < 1;
      const covered = coveredAt(point);
      occupied.push(at(point));
      return { point, visible, useOccluder, hit(worldX, worldY, padding) {
        const x = (worldX - point.x - frame.x) * RESOLUTION;
        const y = (worldY - point.y - frame.y) * RESOLUTION;
        const r = Math.max(1, padding * RESOLUTION);
        const r2 = r * r;
        for (let iy = Math.max(0, Math.floor(y-r)); iy < Math.min(art.height, Math.ceil(y+r)); iy++) {
          for (let ix = Math.max(0, Math.floor(x-r)); ix < Math.min(art.width, Math.ceil(x+r)); ix++) {
            if ((ix-x)**2 + (iy-y)**2 <= r2 && alphaAt(ix,iy) >= 64 && (!useOccluder || !covered(ix,iy))) {
              return true;
            }
          }
        }
        return false;
      }};
    };

    let fallback: Pt | undefined;
    let bestPartial: { point: Pt; visible: number } | undefined;
    for (const point of nearby(origin, !!mask)) {
      if (!available(point)) continue;
      fallback ??= point;
      const visible = visibleAt(point);
      if (visible < MIN_BIRD_VISIBILITY) continue;
      if (!mask || visible <= 0.94) return accept(point, visible);
      if (!bestPartial || visible < bestPartial.visible) bestPartial = { point, visible };
    }

    if (bestPartial) return accept(bestPartial.point, bestPartial.visible);
    if (!fallback) throw new Error('The authored bird spot overlaps another target or the world edge.');
    return accept(fallback, 1);
  };
}
