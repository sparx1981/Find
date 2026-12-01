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

interface BirdPlacement { point: Pt; visible: number; useOccluder: boolean }

/** Layout birds before scenery and hitboxes are placed, using the same geometry that renders in Pixi. */
export function createBirdLayout(renderer: Application['renderer'], world: { width: number; height: number }) {
  const occupied: Rectangle[] = [];

  function measure(bird: Container, frame: Rectangle, occluder: Graphics, origin: Pt) {
    const art = renderer.extract.pixels({ target: bird, frame, resolution: RESOLUTION, antialias: false });
    const maskFrame = new Rectangle(origin.x + frame.x - SEARCH_RADIUS, origin.y + frame.y - SEARCH_RADIUS,
      frame.width + SEARCH_RADIUS * 2, frame.height + SEARCH_RADIUS * 2);
    const mask = renderer.extract.pixels({ target: occluder, frame: maskFrame, resolution: RESOLUTION, antialias: false });
    const silhouette: { x: number; y: number; alpha: number }[] = [];
    let totalAlpha = 0;
    for (let i = 3; i < art.pixels.length; i += 4) {
      const alpha = art.pixels[i];
      if (!alpha) continue;
      const pixel = (i - 3) / 4;
      silhouette.push({ x: pixel % art.width, y: Math.floor(pixel / art.width), alpha });
      totalAlpha += alpha;
    }
    return (point: Pt) => {
      const dx = (point.x + frame.x - maskFrame.x) * RESOLUTION;
      const dy = (point.y + frame.y - maskFrame.y) * RESOLUTION;
      let covered = 0;
      for (const { x, y, alpha } of silhouette) {
        if (mask.pixels[((y + dy) * mask.width + x + dx) * 4 + 3]) covered += alpha;
      }
      return totalAlpha ? 1 - covered / totalAlpha : 0;
    };
  }

  return (bird: Container, hitbox: Hitbox, occluder?: Graphics): BirdPlacement => {
    const frame = pixelFrame(bird), origin = clampToWorld(frame, hitbox, world);
    const at = (point: Pt) => new Rectangle(point.x + frame.x, point.y + frame.y, frame.width, frame.height);
    const available = (p: Pt) => fits(frame, p, world) && !occupied.some(other => overlaps(at(p), other));
    const visibleAt = occluder ? measure(bird, frame, occluder, origin) : () => 1;
    let fallback: Pt | undefined;
    let bestPartialFallback: BirdPlacement | undefined;
    for (const point of nearby(origin, !!occluder)) {
      if (!available(point)) continue;
      fallback ??= point;
      const visible = visibleAt(point);
      if (visible < MIN_BIRD_VISIBILITY) continue;
      const placement = { point, visible, useOccluder: !!occluder && visible < 1 };
      if (!occluder || visible <= 0.94) {
        occupied.push(at(point));
        return placement;
      }
      if (!bestPartialFallback || visible < bestPartialFallback.visible) bestPartialFallback = placement;
    }

    if (bestPartialFallback) {
      occupied.push(at(bestPartialFallback.point));
      return bestPartialFallback;
    }
    // Keep the fallback at the authored spot even if the cover cannot be used.
    if (!fallback) throw new Error('The authored bird spot overlaps another target or the world edge.');
    occupied.push(at(fallback));
    return { point: fallback, visible: 1, useOccluder: false };
  };
}
