import { Sprite, Texture } from 'pixi.js';
import { darken } from '../style';
import { shadowTint } from '../common';

let shadowTex: Texture | null = null;

/** Flat, floor-tinted directional shadow (ellipse swept ~35 degrees down-right) as a tinted sprite. */
export function makeShadow(x: number, y: number, scale: number): Sprite {
  if (!shadowTex) {
    const c = document.createElement('canvas'); c.width = 160; c.height = 70;
    const cx = c.getContext('2d')!; cx.fillStyle = '#fff'; cx.translate(80, 35); cx.rotate((35 * Math.PI) / 180); cx.beginPath(); cx.ellipse(0, 0, 66, 15, 0, 0, Math.PI * 2); cx.fill();
    shadowTex = Texture.from(c);
  }
  const sp = new Sprite(shadowTex);
  sp.anchor.set(0.5, 0.5);
  sp.position.set(x + 9 * scale, y + 6.3 * scale);
  sp.scale.set(0.44 * scale);
  sp.tint = darken(shadowTint(x, y), 0.75);
  return sp;
}
