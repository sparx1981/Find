import { Container, Sprite, Texture } from 'pixi.js';
import { darken } from '../style';
import { shadowTint } from '../common';
import { renderCharacter, type CharSpec } from './director';

let shadowTex: Texture | null = null;

/** Flat, floor-tinted directional shadow (ellipse swept ~35 degrees down-right) as a tinted sprite. */
export function makeShadow(x: number, y: number, scale: number): Sprite {
  if (!shadowTex) {
    const c = document.createElement('canvas'); c.width = 160; c.height = 70;
    const cx = c.getContext('2d')!; cx.fillStyle = '#fff'; cx.translate(80, 35); cx.rotate((20 * Math.PI) / 180); cx.beginPath(); cx.ellipse(0, 0, 66, 15, 0, 0, Math.PI * 2); cx.fill();
    shadowTex = Texture.from(c);
  }
  const sp = new Sprite(shadowTex);
  sp.anchor.set(0.5, 0.5);
  sp.position.set(x + 9 * scale, y + 3 * scale);
  sp.scale.set(0.44 * scale);
  sp.tint = darken(shadowTint(x, y), 0.75);
  return sp;
}

/** A uniquely generated character sprite with its feet at (x, y). Pass `shadow = false` for tiny scenery figures. */
export function makeCharSprite(spec: CharSpec, x: number, y: number): Sprite {
  const { canvas, ax, ay } = renderCharacter(spec);
  const sp = new Sprite(Texture.from(canvas));
  sp.anchor.set(ax / canvas.width, ay / canvas.height);
  sp.position.set(x, y);
  if (spec.rot) sp.angle = spec.rot;
  return sp;
}

/** Live (non-baked) character: shadow + sprite in a container. */
export function liveChar(spec: CharSpec, x: number, y: number): Container {
  const c = new Container();
  c.addChild(makeShadow(x, y, spec.scale), makeCharSprite(spec, x, y));
  return c;
}
