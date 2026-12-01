import { P, unproject } from './iso';
import type { Rect } from '../levels/schema';

export interface FloorVertex { u: number; v: number }
export type Footprint = readonly FloorVertex[];
export const OBSTACLE_PADDING = 28;
const MAX_SEGMENT = 48; // Half the long-axis segment fits inside the obstacle clearance.

export function asFootprint(shape: Rect | Footprint): Footprint {
  return 'u0' in shape ? rectangleFootprint(shape) : shape;
}

export function rectangleFootprint({ u0, v0, u1, v1 }: Rect): Footprint {
  return [{ u: u0, v: v0 }, { u: u1, v: v0 }, { u: u1, v: v1 }, { u: u0, v: v1 }];
}

export function floorBoundary(width: number, height: number, wall?: number): Footprint {
  let polygon = [unproject(0, 0), unproject(width, 0), unproject(width, height), unproject(0, height)];
  if (wall === undefined) return polygon;
  for (const axis of ['u', 'v'] as const) {
    const clipped: FloorVertex[] = [];
    for (let i = 0; i < polygon.length; i++) {
      const a = polygon[i], b = polygon[(i + 1) % polygon.length];
      const inside = a[axis] >= wall;
      if (inside) clipped.push(a);
      if (inside !== (b[axis] >= wall)) {
        const t = (wall - a[axis]) / (b[axis] - a[axis]);
        clipped.push({ u: a.u + t * (b.u - a.u), v: a.v + t * (b.v - a.v) });
      }
    }
    polygon = clipped;
  }
  return polygon;
}

function distanceToEdge(p: FloorVertex, a: FloorVertex, b: FloorVertex) {
  const du = b.u - a.u, dv = b.v - a.v;
  const length = du ** 2 + dv ** 2;
  const t = length ? Math.max(0, Math.min(1, ((p.u - a.u) * du + (p.v - a.v) * dv) / length)) : 0;
  return (p.u - a.u - t * du) ** 2 + (p.v - a.v - t * dv) ** 2;
}

function inPolygon(p: FloorVertex, polygon: Footprint, padding = 0) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[j], b = polygon[i];
    if ((a.v > p.v) !== (b.v > p.v) && p.u < a.u + (b.u - a.u) * (p.v - a.v) / (b.v - a.v)) inside = !inside;
    if (padding && distanceToEdge(p, a, b) <= padding ** 2) return true;
  }
  return inside;
}

function edges(polygon: Footprint) {
  return polygon.map((vertex, i) => [vertex, polygon[(i + 1) % polygon.length]] as const);
}

function intersect(a: FloorVertex, b: FloorVertex, c: FloorVertex, d: FloorVertex) {
  const side = (p: FloorVertex, q: FloorVertex, r: FloorVertex) => (q.u - p.u) * (r.v - p.v) - (q.v - p.v) * (r.u - p.u);
  if (Math.max(a.u, b.u) < Math.min(c.u, d.u) || Math.max(c.u, d.u) < Math.min(a.u, b.u)
    || Math.max(a.v, b.v) < Math.min(c.v, d.v) || Math.max(c.v, d.v) < Math.min(a.v, b.v)) return false;
  return side(a, b, c) * side(a, b, d) <= 0 && side(c, d, a) * side(c, d, b) <= 0;
}

function boundsOf(polygon: Footprint): Rect {
  return {
    u0: Math.min(...polygon.map(p => p.u)), u1: Math.max(...polygon.map(p => p.u)),
    v0: Math.min(...polygon.map(p => p.v)), v1: Math.max(...polygon.map(p => p.v)),
  };
}

export function createWalkability(boundary: Footprint) {
  if (boundary.length < 3 || boundary.some(p => !Number.isFinite(p.u) || !Number.isFinite(p.v))) {
    throw new Error('Walkable polygons must have at least three finite floor vertices.');
  }
  const obstacles: { polygon: Footprint; bounds: Rect }[] = [];
  const boundaryEdges = edges(boundary);
  const register = (polygon: Footprint) => {
    if (polygon.length < 3 || polygon.some(p => !Number.isFinite(p.u) || !Number.isFinite(p.v))) {
      throw new Error('Obstacle footprints must have at least three finite floor vertices.');
    }
    obstacles.push({ polygon, bounds: boundsOf(polygon) });
  };
  const isWalkable = (u: number, v: number, extraPadding = 0) => {
    const point = { u, v };
    if (!inPolygon(point, boundary)) return false;
    const pad = Math.max(OBSTACLE_PADDING, extraPadding);
    return !obstacles.some(({ polygon, bounds: b }) =>
      u >= b.u0 - pad && u <= b.u1 + pad && v >= b.v0 - pad && v <= b.v1 + pad && inPolygon(point, polygon, pad));
  };
  const canPlace = (footprint: Footprint) => {
    if (!footprint.every(({ u, v }) => isWalkable(u, v))) return false;
    const sides = edges(footprint), a = boundsOf(footprint);
    if (sides.some(([p, q]) => boundaryEdges.some(([r, s]) => intersect(p, q, r, s)))) return false;
    const pad = OBSTACLE_PADDING;
    return !obstacles.some(({ polygon, bounds: b }) => {
      if (a.u1 < b.u0 - pad || b.u1 < a.u0 - pad || a.v1 < b.v0 - pad || b.v1 < a.v0 - pad) return false;
      return polygon.some(vertex => inPolygon(vertex, footprint, pad))
        || edges(polygon).some(([p, q]) => sides.some(([r, s]) => intersect(p, q, r, s)));
    });
  };
  return { register, isWalkable, canPlace };
}

/** Draw independent local sections, ordered at the midpoint of each section's near edge. */
export function* structureSections(rect: Rect, axis: 'u' | 'v') {
  const first = axis === 'u' ? rect.u0 : rect.v0, last = axis === 'u' ? rect.u1 : rect.v1;
  const count = Math.ceil((last - first) / MAX_SEGMENT);
  for (let index = 0; index < count; index++) {
    const from = first + (last - first) * index / count;
    const to = first + (last - first) * (index + 1) / count;
    yield { from, to, index, count, depth: (from + to) / 2 + (axis === 'u' ? rect.v1 : rect.u1) };
  }
}

/** Polygon matching a projected circular or elliptical floor footprint. */
export function ellipseFootprint(u: number, v: number, radiusU: number, radiusV: number): Footprint {
  return Array.from({ length: 32 }, (_, i) => {
    const angle = i * Math.PI / 16;
    return { u: u + radiusU * Math.cos(angle), v: v + radiusV * Math.sin(angle) };
  });
}

/** A curved prop uses narrow screen strips, each sorted at the local near edge of its footprint. */
export function* silhouetteSections(footprint: Footprint) {
  const outline = footprint.map(({ u, v }) => P(u, v));
  const left = Math.min(...outline.map(p => p.x)), right = Math.max(...outline.map(p => p.x));
  const count = Math.max(1, Math.ceil((right - left) / 64));
  for (let i = 0; i < count; i++) {
    const from = left + (right - left) * i / count, to = left + (right - left) * (i + 1) / count;
    const x = (from + to) / 2;
    let y = -Infinity;
    for (let j = 0; j < outline.length; j++) {
      const a = outline[j], b = outline[(j + 1) % outline.length];
      if (x < Math.min(a.x, b.x) || x > Math.max(a.x, b.x)) continue;
      y = Math.max(y, a.x === b.x ? Math.max(a.y, b.y) : a.y + (b.y - a.y) * (x - a.x) / (b.x - a.x));
    }
    const floor = unproject(x, y);
    yield { from, to, depth: floor.u + floor.v };
  }
}
