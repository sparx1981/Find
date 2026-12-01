import { Container, Rectangle, Sprite, type Application } from 'pixi.js';
import { style } from './style';

export const TILE = 1024;

/**
 * Bake a fully assembled static scene (floor, walls, furniture and every y-sorted character) into a grid of
 * 1024x1024 textures (4x3 for a 4096x2732 world), each with mipmaps. The returned container holds one Sprite per tile,
 * so the whole static world costs ~12 draw calls per frame and nothing in it is a reused/cloned sprite.
 */
export function bakeTiles(app: Application, source: Container, W: number, H: number): Container {
  const out = new Container();
  const cols = Math.ceil(W / TILE), rows = Math.ceil(H / TILE);
  for (let ty = 0; ty < rows; ty++) for (let tx = 0; tx < cols; tx++) {
    const tex = app.renderer.generateTexture({
      target: source, resolution: 1, antialias: true, frame: new Rectangle(tx * TILE, ty * TILE, TILE, TILE),
      textureSourceOptions: { autoGenerateMipmaps: style.mipmaps, scaleMode: 'linear' },
    });
    const sp = new Sprite(tex);
    sp.position.set(tx * TILE, ty * TILE);
    out.addChild(sp);
  }
  return out;
}
