import { Container, Graphics, Matrix } from 'pixi.js';
import { P } from './iso';
import type { Pt } from '../levels/schema';

/** Affine basis of the projected wall face. The local x-axis always reads left to right. */
export function wallPlane(plane: 'A' | 'B', at: number, along: number, height: number) {
  const p = (a: number, z: number) => plane === 'A' ? P(a, at, z) : P(at, a, z);
  const origin = p(along, height), right = p(along + (plane === 'A' ? 1 : -1), height);
  const down = p(along, height - 1);
  return new Matrix(right.x - origin.x, right.y - origin.y, down.x - origin.x, down.y - origin.y, origin.x, origin.y);
}

export function maskedPanel(parent: Container, polygon: readonly Pt[]) {
  const group = parent.addChild(new Container());
  const mask = group.addChild(new Graphics().poly(polygon.flatMap(({ x, y }) => [x, y])).fill(0xffffff));
  const contents = group.addChild(new Container());
  contents.mask = mask;
  return contents;
}
