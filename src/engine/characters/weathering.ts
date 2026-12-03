import type { CharSpec } from './director';

const splashes = [
  [.29,.75,7], [.37,.83,13], [.48,.72,8], [.55,.88,15], [.65,.79,10],
  [.68,.68,6], [.79,.91,11], [.25,.91,7], [.53,.63,6], [.38,.55,3],
];

export function dressForWeather(canvas: HTMLCanvasElement | OffscreenCanvas, weathering: NonNullable<CharSpec['weathering']>) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { width, height } = canvas;
  if (weathering === 'marshal') {
    const pixels = ctx.getImageData(0, 0, width, height);
    for (let y = Math.round(height*.28); y < height*.55; y++) for (let x = Math.round(width*.24); x < width*.76; x++) {
      const index = 4 * (y * width + x);
      const data = pixels.data;
      const light = .22 * data[index] + .72 * data[index + 1] + .06 * data[index + 2];
      if (!data[index + 3] || light < 55) continue;
      const warm = data[index] - data[index + 2] > 39 && data[index] - data[index + 1] > 19;
      if (warm && (x < width*.33 || x > width*.67)) continue;
      const reflective = (y >= height*.36 && y < height*.382) || (y >= height*.48 && y < height*.506);
      const shift = (light - 100) * .43;
      data[index] = (reflective ? 207 : 214) + shift;
      data[index + 1] = (reflective ? 213 : 181) + shift;
      data[index + 2] = (reflective ? 196 : 70) + shift;
    }
    ctx.putImageData(pixels,0,0);
  }

  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  for (const [i, [x, y, radius]] of splashes.entries()) {
    if (weathering === 'marshal' && (i % 2 || y < .73)) continue;
    const px = x * width, py = y * height, r = radius * height / 256;
    ctx.fillStyle = i % 3 ? '#5d4739c9' : '#8b694bbb';
    ctx.beginPath();
    ctx.ellipse(px, py, r, r*.6, i%2 ? .65 : -.6, 0, 2*Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(px + r*1.07, py-r*.68, r*.31, r*.48, .6, 0, 2*Math.PI);
    ctx.fill();
  }
  ctx.restore();
}
