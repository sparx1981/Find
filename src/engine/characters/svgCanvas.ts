/**
 * Renders the Bezier character library's SVG output straight onto a 2D canvas (Path2D), with no image decoding,
 * so hundreds of UNIQUE characters can be generated at level load quickly.
 * Supports exactly what the library emits: <g transform clip-path>, <path d fill stroke ...>, <clipPath>.
 */
export interface ViewBox { x: number; y: number; w: number; h: number }

const parser = new DOMParser();

function applyTransform(ctx: CanvasRenderingContext2D, t: string | null) {
  if (!t) return;
  const re = /(translate|rotate|scale)\(([^)]*)\)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(t))) {
    const a = m[2].trim().split(/[\s,]+/).map(Number);
    if (m[1] === 'translate') ctx.translate(a[0], a[1] ?? 0);
    else if (m[1] === 'scale') ctx.scale(a[0], a[1] ?? a[0]);
    else { const rad = (a[0] * Math.PI) / 180; if (a.length >= 3) { ctx.translate(a[1], a[2]); ctx.rotate(rad); ctx.translate(-a[1], -a[2]); } else ctx.rotate(rad); }
  }
}

function drawNode(ctx: CanvasRenderingContext2D, n: Element, clips: Map<string, string>) {
  const tag = n.tagName;
  if (tag === 'defs' || tag === 'clipPath') return;
  if (tag === 'g') {
    ctx.save();
    applyTransform(ctx, n.getAttribute('transform'));
    const cp = n.getAttribute('clip-path');
    if (cp) { const id = /#([^)]+)/.exec(cp)?.[1]; const d = id ? clips.get(id) : undefined; if (d) ctx.clip(new Path2D(d)); }
    for (const c of Array.from(n.children)) drawNode(ctx, c, clips);
    ctx.restore();
    return;
  }
  if (tag === 'path') {
    const p = new Path2D(n.getAttribute('d') ?? '');
    const fill = n.getAttribute('fill') ?? '#000', stroke = n.getAttribute('stroke') ?? 'none';
    const op = Number(n.getAttribute('opacity') ?? 1);
    if (fill !== 'none') { ctx.globalAlpha = op * Number(n.getAttribute('fill-opacity') ?? 1); ctx.fillStyle = fill; ctx.fill(p); }
    if (stroke !== 'none') {
      ctx.globalAlpha = op; ctx.strokeStyle = stroke; ctx.lineWidth = Number(n.getAttribute('stroke-width') ?? 1);
      ctx.lineJoin = (n.getAttribute('stroke-linejoin') as CanvasLineJoin) ?? 'round'; ctx.lineCap = (n.getAttribute('stroke-linecap') as CanvasLineCap) ?? 'round';
      ctx.stroke(p);
    }
    ctx.globalAlpha = 1;
  }
}

/** Draw `svgInner` (library output) into a fresh canvas at `scale` px per SVG unit; `flip` mirrors horizontally. */
export function renderSvgCanvas(svgInner: string, vb: ViewBox, scale: number, flip: boolean): HTMLCanvasElement {
  const doc = parser.parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${svgInner}</svg>`, 'image/svg+xml');
  const root = doc.documentElement;
  const clips = new Map<string, string>();
  root.querySelectorAll('clipPath').forEach((c) => { const d = c.querySelector('path')?.getAttribute('d'); if (d) clips.set(c.getAttribute('id') ?? '', d); });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(vb.w * scale)); canvas.height = Math.max(1, Math.ceil(vb.h * scale));
  const ctx = canvas.getContext('2d')!;
  if (flip) ctx.setTransform(-scale, 0, 0, scale, (vb.x + vb.w) * scale, -vb.y * scale);
  else ctx.setTransform(scale, 0, 0, scale, -vb.x * scale, -vb.y * scale);
  for (const c of Array.from(root.children)) drawNode(ctx, c, clips);
  return canvas;
}
