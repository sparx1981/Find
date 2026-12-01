import type { Container } from 'pixi.js';
import { label } from '../engine/common';
import { P } from '../engine/iso';

/** Align type to the projected baseline of a vertical sign face, keeping the letters upright. */
export function wallLabel(parent: Container, text: string, plane: 'A' | 'B', at: number, start: number, end: number, z: number, size: number, color: number) {
  const project = (a: number) => plane === 'A' ? P(a, at, z) : P(at, a, z);
  const left = project(plane === 'A' ? start : end);
  const right = project(plane === 'A' ? end : start);
  const mid = project((start + end) / 2);
  const sign = label(text, mid.x, mid.y, size, color, parent);
  const width = right.x - left.x;
  const scale = Math.min(1, width * 0.9 / sign.width);
  sign.scale.set(scale);
  sign.skew.y = Math.atan2(right.y - left.y, width);
  sign.scale.x /= Math.cos(sign.skew.y);
  return sign;
}
