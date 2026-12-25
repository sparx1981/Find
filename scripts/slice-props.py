#!/usr/bin/env python3
"""Cut painted prop sheets (art/props-raw) into game sprites.

Each item says where it lands in the world, relative to the screen point P(u, v, 0):
  ref  [scale, offsetX, offsetY]  the reference sheet transform; used when the painting kept the layout
  box  [x, y, w, h]               fit the painted shape into this box, sitting on its bottom centre
Writes public/assets/props/<name>.webp and src/levels/prop-art.json.
"""
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PX_PER_UNIT = 2  # characters are baked at about the same density


def keep_main_shapes(cell):
    """Drop stray specks that sit away from the object in a cell."""
    step = 4
    mask = cell.getchannel('A').resize((cell.width // step, cell.height // step), Image.BOX)
    w, h = mask.size
    solid = [a > 24 for a in mask.getdata()]
    label, sizes = [0] * (w * h), [0]
    for start in range(w * h):
        if not solid[start] or label[start]:
            continue
        n, stack = len(sizes), [start]
        label[start] = n
        sizes.append(0)
        while stack:
            i = stack.pop()
            sizes[n] += 1
            x, y = i % w, i // w
            for nx, ny in ((x - 2, y), (x - 1, y), (x + 1, y), (x + 2, y), (x, y - 2), (x, y - 1), (x, y + 1), (x, y + 2)):
                j = ny * w + nx
                if 0 <= nx < w and 0 <= ny < h and solid[j] and not label[j]:
                    label[j] = n
                    stack.append(j)
    big = max(sizes)
    keep = {n for n, size in enumerate(sizes) if n and size >= big * 0.02}
    stray = Image.new('L', (w, h), 0)
    stray.putdata([255 if label[i] and label[i] not in keep else 0 for i in range(w * h)])
    if stray.getbbox():
        cell.paste((0, 0, 0, 0), (0, 0), stray.resize(cell.size, Image.NEAREST))
    return cell


def main():
    manifest = {}
    out = ROOT / 'public/assets/props'
    for sheet in json.loads((ROOT / 'scripts/prop-sheets.json').read_text()):
        image = Image.open(ROOT / sheet['file']).convert('RGBA')
        cols, rows = sheet['cols'], sheet['rows']
        cw, ch = image.width / cols, image.height / rows
        zoom = image.width / sheet.get('refWidth', image.width)
        for i, item in enumerate(sheet['items']):
            if not item:
                continue
            left, top = round((i % cols) * cw), round((i // cols) * ch)
            cell = keep_main_shapes(image.crop((left, top, round(left + cw), round(top + ch))))
            x0, y0, x1, y1 = cell.getchannel('A').point(lambda a: 255 if a > 16 else 0).getbbox()
            sprite = cell.crop((x0, y0, x1, y1))
            if 'ref' in item:
                scale, ox, oy = item['ref']
                x = ((left + x0) / zoom - ox) / scale
                y = ((top + y0) / zoom - oy) / scale
                w, h = sprite.width / zoom / scale, sprite.height / zoom / scale
            else:
                bx, by, bw, bh = item['box']
                fit = min(bw / sprite.width, bh / sprite.height)
                w, h = sprite.width * fit, sprite.height * fit
                x, y = bx + (bw - w) / 2, by + bh - h
            size = (max(1, round(w * PX_PER_UNIT)), max(1, round(h * PX_PER_UNIT)))
            if size[0] < sprite.width:
                sprite = sprite.resize(size, Image.LANCZOS)
            sprite.save(out / f"{item['name']}.webp", quality=90, method=6)
            manifest[item['name']] = {k: round(v, 2) for k, v in (('x', x), ('y', y), ('w', w), ('h', h))}
    (ROOT / 'src/levels/prop-art.json').write_text(json.dumps(manifest, indent=1, sort_keys=True) + '\n')
    print(len(manifest), 'sprites')


if __name__ == '__main__':
    main()
