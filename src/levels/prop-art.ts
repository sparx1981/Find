import { Texture, type Graphics } from 'pixi.js';
import manifest from './prop-art.json';
import type { Pt } from './schema';

export type PropArtName = keyof typeof manifest;

type Art = { x: number; y: number; w: number; h: number; hue?: number; value?: number };
const art: Record<PropArtName, Art> = manifest;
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

/** Recolour one paint colour only: ink, glass, tyres, chrome and cream keep their colours. */
function repaint(canvas: HTMLCanvasElement, color: number, paintHue: number, paintValue: number) {
  const context = canvas.getContext('2d', { willReadFrequently: true })!;
  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  const data = image.data;
  const target = [(color >> 16) & 255, (color >> 8) & 255, color & 255];
  // Greens drift more than reds between light and shade.
  const near = paintHue > 60 && paintHue < 180 ? 30 : 12;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    if (!data[i + 3] || max === min) continue;
    const sector = max === r ? (g - b) / (max - min) : max === g ? 2 + (b - r) / (max - min) : 4 + (r - g) / (max - min);
    const away = Math.abs(((sector * 60 - paintHue + 540) % 360) - 180);
    const weight = (1 - ramp(away, near, near + 8)) * ramp((max - min) / max, 0.3, 0.46) * ramp(max, paintValue * 0.34, paintValue * 0.55);
    if (!weight) continue;
    const light = max / paintValue;
    for (let channel = 0; channel < 3; channel++) {
      const painted = light <= 1 ? target[channel] * light : target[channel] + (255 - target[channel]) * Math.min(1, (light - 1) * 1.6);
      data[i + channel] += (painted - data[i + channel]) * weight;
    }
  }
  context.putImageData(image, 0, 0);
}

export type PropStyle = {
  /** New colour for the sprite's paintwork; sprites without paintwork ignore it. */
  paint?: number;
  scale?: number;
  /** Multiply the whole sprite by a colour, e.g. to gild white marble. */
  tint?: number;
  /** Flip left to right, which swaps the u and v axes. */
  mirror?: boolean;
};

function textureFor(name: PropArtName, { paint, mirror }: PropStyle): Texture {
  const { hue, value } = art[name];
  const color = hue === undefined ? undefined : paint;
  const key = `${name}:${color ?? ''}:${mirror ? 'm' : ''}`;
  let texture = textures.get(key);
  if (!texture) {
    const image = images.get(name)!;
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d', { willReadFrequently: color !== undefined })!;
    if (mirror) context.setTransform(-1, 0, 0, 1, canvas.width, 0);
    context.drawImage(image, 0, 0);
    if (color !== undefined) repaint(canvas, color, hue!, value!);
    texture = Texture.from(canvas, true);
    texture.source.autoGenerateMipmaps = true;
    textures.set(key, texture);
  }
  return texture;
}

/** Draw a painted sprite where its manifest places it, relative to the screen point `at`. */
export function drawProp(g: Graphics, name: PropArtName, at: Pt, style: PropStyle = {}): void {
  const { x, y, w, h } = art[name];
  const scale = style.scale ?? 1;
  const left = style.mirror ? -(x + w) : x;
  // Pixi paints a texture with the last fill's alpha, so a soft shadow drawn first would ghost the sprite.
  g.setFillStyle({ color: 0xffffff, alpha: 1 });
  g.texture(textureFor(name, style), style.tint ?? 0xffffff, at.x + left * scale, at.y + y * scale, w * scale, h * scale);
}
