import { Texture, type Graphics } from 'pixi.js';
import manifest from './prop-art.json';
import type { Pt } from './schema';

export type PropArtName = keyof typeof manifest;

// The vehicles are painted red; other colours are made from that paintwork.
const PAINT_HUE = 6, PAINT_VALUE = 200;
const images = new Map<string, HTMLImageElement>();
const textures = new Map<string, Texture>();

/** Decode every sprite before a level paints, so drawing stays synchronous. */
export async function loadPropArt(): Promise<void> {
  await Promise.all(Object.keys(manifest).filter((name) => !images.has(name)).map(async (name) => {
    const image = new Image();
    image.src = `${import.meta.env.BASE_URL}assets/props/${name}.webp`;
    await image.decode();
    images.set(name, image);
  }));
}

/** Free the GPU copies once a level has been baked into tiles. */
export function releasePropArt(): void {
  for (const texture of textures.values()) texture.destroy(true);
  textures.clear();
}

const ramp = (value: number, from: number, to: number) => Math.min(1, Math.max(0, (value - from) / (to - from)));

/** Recolour the red paintwork only: ink, glass, tyres, chrome and cream keep their colours. */
function repaint(canvas: HTMLCanvasElement, color: number) {
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  const data = image.data;
  const target = [(color >> 16) & 255, (color >> 8) & 255, color & 255];
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    if (!data[i + 3] || max !== r || max === min) continue;
    const hue = 60 * (g - b) / (max - min);
    const weight = (1 - ramp(Math.abs(hue - PAINT_HUE), 12, 20)) * ramp((max - min) / max, 0.36, 0.5) * ramp(max, 70, 110);
    if (!weight) continue;
    const light = max / PAINT_VALUE;
    for (let channel = 0; channel < 3; channel++) {
      const painted = light <= 1 ? target[channel] * light : target[channel] + (255 - target[channel]) * Math.min(1, (light - 1) * 1.6);
      data[i + channel] += (painted - data[i + channel]) * weight;
    }
  }
  context.putImageData(image, 0, 0);
}

function textureFor(name: PropArtName, paint?: number): Texture {
  const key = paint === undefined ? name : `${name}:${paint}`;
  let texture = textures.get(key);
  if (!texture) {
    const image = images.get(name)!;
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    canvas.getContext('2d', { willReadFrequently: paint !== undefined })!.drawImage(image, 0, 0);
    if (paint !== undefined) repaint(canvas, paint);
    texture = Texture.from(canvas, true);
    texture.source.autoGenerateMipmaps = true;
    textures.set(key, texture);
  }
  return texture;
}

/** Draw a painted sprite where its manifest places it, relative to the screen point `at`. */
export function drawProp(g: Graphics, name: PropArtName, at: Pt, paint?: number): void {
  const { x, y, w, h } = manifest[name];
  g.texture(textureFor(name, paint), 0xffffff, at.x + x, at.y + y, w, h);
}
