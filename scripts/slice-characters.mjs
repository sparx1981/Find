import { mkdir, readdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join, resolve, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { transformWithEsbuild } from 'vite';

const project = fileURLToPath(new URL('../', import.meta.url));
const rawRoot = resolve(process.argv[2] ?? join(project, 'public/assets/raw-sheets'));
const outputRoot = resolve(process.argv[3] ?? join(project, 'public/sprites/characters'));
const tolerance = 24;
const referenceHeight = 256;
const anchor = { x: 0.5, y: 0.96 };

function visitNeighbours(index, width, height, visit, diagonals = false) {
  const x = index % width, y = (index / width) | 0;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if ((!dx && !dy) || (!diagonals && dx && dy)) continue;
      if (x + dx >= 0 && x + dx < width && y + dy >= 0 && y + dy < height) visit(index + dy * width + dx);
    }
  }
}

function removeBackground(rgba, width, height) {
  const exterior = new Uint8Array(width * height);
  const queue = new Int32Array(exterior.length);
  let size = 0;
  const enqueue = (i) => {
    if (exterior[i]) return;
    const p = i * 4;
    if (rgba[p + 3] && Math.min(rgba[p], rgba[p + 1], rgba[p + 2]) < 255 - tolerance) return;
    exterior[i] = 1;
    queue[size++] = i;
  };
  for (let x = 0; x < width; x++) { enqueue(x); enqueue((height - 1) * width + x); }
  for (let y = 1; y < height - 1; y++) { enqueue(y * width); enqueue(y * width + width - 1); }
  for (let i = 0; i < size; i++) visitNeighbours(queue[i], width, height, enqueue);

  const rgb = Buffer.from(rgba);
  for (let i = 0; i < exterior.length; i++) {
    const p = i * 4;
    if (exterior[i]) { rgba.fill(0, p, p + 4); continue; }
    const light = Math.min(rgb[p], rgb[p + 1], rgb[p + 2]);
    if (light < 150 || !rgb[p + 3]) continue;
    let edge = false, darkest = light;
    visitNeighbours(i, width, height, (j) => {
      if (exterior[j]) edge = true;
      else if (rgb[j * 4 + 3]) darkest = Math.min(darkest, rgb[j * 4], rgb[j * 4 + 1], rgb[j * 4 + 2]);
    }, true);
    if (!edge || darkest >= light - 16) continue;
    // Unmatte a one-pixel rim against white. Enclosed eyes and white shirts are outside this pass.
    const opacity = (255 - light) / (255 - darkest);
    for (let channel = 0; channel < 3; channel++) rgba[p + channel] = Math.max(0, Math.round(255 - (255 - rgb[p + channel]) / opacity));
    rgba[p + 3] = Math.round(rgb[p + 3] * opacity);
  }
}

function findComponents(data, width, height) {
  const seen = new Uint8Array(width * height), components = [];
  for (let start = 0; start < seen.length; start++) {
    if (seen[start] || data[start * 4 + 3] < 8) continue;
    const points = [start];
    seen[start] = 1;
    let left = width, right = 0, top = height, bottom = 0;
    for (let head = 0; head < points.length; head++) {
      const index = points[head], x = index % width, y = (index / width) | 0;
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
      visitNeighbours(index, width, height, (next) => {
        if (seen[next] || data[next * 4 + 3] < 8) return;
        seen[next] = 1;
        points.push(next);
      }, true);
    }
    if (points.length < Math.max(30, width * height * 0.00035)) continue;
    components.push({ points, left, right, top, bottom });
  }
  return components;
}

function insidePolygon(x, y, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [a, b] = [polygon[j], polygon[i]];
    if ((a[1] > y) !== (b[1] > y) && x < a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])) inside = !inside;
  }
  return inside;
}

async function writeSprite(data, sourceWidth, box, scale, file, omit = []) {
  const w = box.right - box.left + 1, h = box.bottom - box.top + 1;
  const raw = Buffer.alloc(w * h * 4);
  for (const index of box.points) {
    const x = index % sourceWidth, y = (index / sourceWidth) | 0;
    if (omit.some(polygon => insidePolygon(x + 0.5, y + 0.5, polygon))) continue;
    data.copy(raw, ((y - box.top) * w + x - box.left) * 4, index * 4, index * 4 + 4);
  }
  const scaledWidth = Math.max(1, Math.round(w * scale));
  const inkHeight = Math.max(1, Math.round(h * scale));
  const height = Math.round(inkHeight / anchor.y);
  const scaled = await sharp(raw, { raw: { width: w, height: h, channels: 4 } })
    .resize(scaledWidth, inkHeight, { fit: 'fill' }).raw().toBuffer();
  await sharp(scaled, { raw: { width: scaledWidth, height: inkHeight, channels: 4 } })
    .extend({ top: 0, bottom: height - inkHeight, left: 0, right: 0, background: '#00000000' })
    .webp({ lossless: true }).toFile(file);
  return { width: scaledWidth, height };
}

async function readSidecar(path) {
  try { return JSON.parse(await readFile(path, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return []; throw error; }
}

async function sliceSheet(path, destination, name) {
  const { data, info } = await sharp(path).rotate().ensureAlpha().toColourspace('srgb').raw().toBuffer({ resolveWithObject: true });
  removeBackground(data, info.width, info.height);
  const grid = Array.from({ length: 6 }, () => []);
  for (const piece of findComponents(data, info.width, info.height)) {
    const col = Math.min(2, Math.floor((piece.left + piece.right) / 2 * 3 / info.width));
    const row = Math.min(1, Math.floor((piece.top + piece.bottom) / 2 * 2 / info.height));
    grid[row * 3 + col].push(piece);
  }
  const notes = await readSidecar(join(path, '..', name + '.json'));
  const boxes = grid.map((candidates, i) => {
    const [main, ...rest] = candidates.sort((a, b) => b.points.length - a.points.length);
    if (!main || main.bottom - main.top < info.height * 0.12) throw new Error(`${path}: no character in cell ${i + 1}`);
    // Include large separated accessories, while ignoring letters and incidental small marks.
    const near = rest.filter(piece => piece.points.length >= main.points.length * 0.075
      && piece.right >= main.left - 12 && piece.left <= main.right + 12
      && piece.top >= main.top - 12 && piece.bottom <= main.bottom + 12);
    const parts = [main, ...near];
    return {
      points: parts.flatMap(component => component.points),
      left: Math.min(...parts.map(component => component.left)), right: Math.max(...parts.map(component => component.right)),
      top: Math.min(...parts.map(component => component.top)), bottom: Math.max(...parts.map(component => component.bottom)),
    };
  });
  const seated = note => note?.pose === 'seated' || note?.pose === 'sit' || Boolean(note?.hip);
  const adultStanding = note => !seated(note) && note?.archetype !== 'child';
  // Use the median of the tallest three adults to retain the natural height of seated and child sprites.
  const standing = boxes.filter((_, index) => adultStanding(notes[index]))
    .map(box => box.bottom - box.top + 1).sort((a, b) => b - a).slice(0, 3);
  if (standing.length < 3) throw new Error(`${path}: at least three standing adults are needed to normalize the sheet`);
  const sheetScale = referenceHeight / standing[1];

  const result = [];
  for (const [i, box] of boxes.entries()) {
    const stem = `${name}-${i + 1}`, filename = stem + '.webp';
    const inkHeight = box.bottom - box.top + 1;
    const scale = adultStanding(notes[i]) ? referenceHeight / inkHeight : sheetScale;
    const dimensions = await writeSprite(data, info.width, box, scale, join(destination, filename));
    const { omitForSeat, hip, ...tags } = notes[i] ?? {};
    const entry = { ...tags, filename, ...dimensions, anchor };
    if (seated(notes[i])) entry.pose = 'seated';
    if (hip) {
      entry.supportedFilename = omitForSeat ? stem + '-supported.webp' : filename;
      entry.seat = {
        x: (hip[0] - box.left) / (box.right - box.left + 1),
        y: (hip[1] - box.top) / (box.bottom - box.top + 1) * Math.round((box.bottom - box.top + 1) * scale) / dimensions.height,
      };
      if (omitForSeat) await writeSprite(data, info.width, box, scale, join(destination, entry.supportedFilename), omitForSeat);
    }
    result.push(entry);
  }
  return result;
}

for (const biome of (await readdir(rawRoot, { withFileTypes: true })).filter(entry => entry.isDirectory()).sort((a,b) => a.name.localeCompare(b.name))) {
  const folder = join(rawRoot, biome.name), destination = join(outputRoot, biome.name);
  await mkdir(destination, { recursive: true });
  const sprites = [];
  const sheets = [];
  const files = (await readdir(folder)).filter(file => /\.(png|jpe?g)$/i.test(file)).sort();
  const stems = files.map(file => basename(file, extname(file)).toLowerCase());
  if (new Set(stems).size !== files.length) throw new Error(`${folder}: duplicate sheet filenames`);
  for (const file of files) {
    const cutouts = await sliceSheet(join(folder, file), destination, basename(file, extname(file)));
    sprites.push(...cutouts);
    sheets.push({ file, sprites: cutouts.length });
  }
  const manifest = join(destination, 'manifest.json');
  await writeFile(manifest + '.tmp', JSON.stringify({ referenceHeight, sheets, sprites }, null, 2) + '\n');
  await rename(manifest + '.tmp', manifest);
  console.log(`${biome.name}: ${sprites.length} sprites from ${sheets.length} sheets`);
}

if (!process.argv[3]) {
  const source = await readFile(join(project, 'src/engine/spriteVariants.ts'), 'utf8');
  const { code } = await transformWithEsbuild(source, 'spriteVariants.ts', { loader: 'ts', format: 'esm', target: 'es2022' });
  await writeFile(join(project, 'public/sprites/character-variants.js'), '// Generated by scripts/slice-characters.mjs\n' + code);
}
