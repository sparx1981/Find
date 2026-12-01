import { Container } from 'pixi.js';
import { label } from '../engine/common';
import { wallPlane } from '../engine/planes';

/** Paint lettering in the same local coordinates as its supporting wall. */
export function wallLabel(parent: Container, text: string, plane: 'A' | 'B', at: number, start: number, end: number, z: number, size: number, color: number) {
  const panel = parent.addChild(new Container());
  panel.setFromMatrix(wallPlane(plane, at, (start + end) / 2, z));
  const sign = label(text, 0, 0, size, color, panel);
  sign.scale.set(Math.min(1, (end - start) * 0.9 / sign.width));
  return sign;
}
