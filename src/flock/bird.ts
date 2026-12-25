/** A wing drawn from its shoulder at 0,0, sized for a bird 100 units across. */
export const WING_PATH = 'M0 0C-4-24-20-50-45-62Q-41-50-50-46Q-39-36-46-28Q-33-22-38-12Q-20-8-18 6Q-6 10 0 0Z';
export const INK = '#26201E';

/** The commonest colour in the folded-wing area, so a drawn wing matches the painted bird. */
export function wingColour(img: HTMLImageElement) {
  const size = 40;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const { naturalWidth: w, naturalHeight: h } = img;
  ctx.drawImage(img, w * 0.2, h * 0.35, w * 0.35, h * 0.4, 0, 0, size, size);
  const { data } = ctx.getImageData(0, 0, size, size);
  const groups = new Map<number, [count: number, r: number, g: number, b: number]>();
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b, a] = data.subarray(i, i + 4);
    if (a < 200 || r + g + b < 120) continue; // see-through, or outline ink
    const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
    const group = groups.get(key) ?? [0, 0, 0, 0];
    groups.set(key, [group[0] + 1, group[1] + r, group[2] + g, group[3] + b]);
  }
  const best = [...groups.values()].sort((a, b) => b[0] - a[0])[0];
  return best ? `rgb(${best.slice(1).map(sum => Math.round(sum / best[0])).join(',')})` : '#8a8078';
}
