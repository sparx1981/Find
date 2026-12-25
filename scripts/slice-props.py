#!/usr/bin/env python3
"""Cut painted prop sheets (art/props-raw) into game sprites.

Each item says where it lands in the world, relative to the screen point P(u, v, 0):
  ref  [scale, offsetX, offsetY]  the reference sheet transform; used when the painting kept the layout
  box  [x, y, w, h]               fit the painted shape into this box, sitting on its bottom centre
  paint  the hue (degrees) of the paintwork the game may recolour
  cell   which grid cell to cut, when it is not the item's own position
  snow   lay snow over the foliage
  face   a flat window or door the game lays onto a wall
  crop   [x0, y0, x1, y1] on the reference sheet, when the pictures are not on a grid
  trim   share of the painted height to cut off the bottom
  grow   largest scale the game draws it at, to keep enough pixels
Writes public/assets/props/<name>.webp and src/levels/prop-art.json.
"""
import colorsys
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
    solid = [a > 24 for a in (mask.get_flattened_data() if hasattr(mask, 'get_flattened_data') else mask.getdata())]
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


def paint_value(sprite, hue):
    """The usual brightness of the paintwork: the midpoint the game recolours around."""
    small = sprite.resize((max(1, sprite.width // 3), max(1, sprite.height // 3)))
    values = []
    for r, g, b, a in (small.get_flattened_data() if hasattr(small, 'get_flattened_data') else small.getdata()):
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        if a > 200 and s > 0.45 and v > 0.3 and abs((h * 360 - hue + 180) % 360 - 180) < 20:
            values.append(v * 255)
    return round(sorted(values)[len(values) // 2]) if values else 200


def add_snow(sprite):
    """Lay snow along the top of each tier: green pixels just under an outline or the sky."""
    sprite = sprite.copy()
    px = sprite.load()
    depth = max(6, sprite.height // 26)
    for x in range(sprite.width):
        under = 0  # green pixels counted since the last edge above
        for y in range(sprite.height):
            r, g, b, a = px[x, y]
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if a < 120 or v < 0.3:
                under = 0
                continue
            if 0.18 < h < 0.45 and s > 0.25:
                reach = depth * (0.7 + 0.3 * ((x // 9) % 3 != 1))
                if under < reach:
                    px[x, y] = (244, 248, 250, a) if under < reach * 0.7 else (206, 224, 232, a)
                under += 1
    return sprite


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
            index = item.get('cell', i)
            left, top = round((index % cols) * cw), round((index // cols) * ch)
            right, bottom = left + cw, top + ch
            if 'crop' in item:  # sheets whose pictures are not on an even grid
                left, top, right, bottom = (round(v * zoom) for v in item['crop'])
            cell = keep_main_shapes(image.crop((left, top, round(right), round(bottom))))
            x0, y0, x1, y1 = cell.getchannel('A').point(lambda a: 255 if a > 16 else 0).getbbox()
            sprite = cell.crop((x0, y0, x1, y1))
            if 'trim' in item:
                y1 -= round((y1 - y0) * item['trim'])
                sprite = cell.crop((x0, y0, x1, y1))
            if 'ref' in item:
                scale, ox, oy = item['ref']
                x = ((left + x0) / zoom - ox) / scale
                y = ((top + y0) / zoom - oy) / scale
                w, h = sprite.width / zoom / scale, sprite.height / zoom / scale
            elif item.get('face'):
                # A flat front elevation; the game stretches it over a wall opening.
                x, y, w, h = 0, 0, sprite.width / 5, sprite.height / 5
            else:
                bx, by, bw, bh = item['box']
                fit = min(bw / sprite.width, bh / sprite.height)
                w, h = sprite.width * fit, sprite.height * fit
                x, y = bx + (bw - w) / 2, by + bh - h
            if item.get('snow'):
                sprite = add_snow(sprite)
            density = PX_PER_UNIT * item.get('grow', 1)
            size = (max(1, round(w * density)), max(1, round(h * density)))
            if size[0] < sprite.width:
                sprite = sprite.resize(size, Image.LANCZOS)
            sprite.save(out / f"{item['name']}.webp", quality=90, method=6)
            manifest[item['name']] = {k: round(v, 2) for k, v in (('x', x), ('y', y), ('w', w), ('h', h))}
            if 'paint' in item:
                manifest[item['name']].update(hue=item['paint'], value=paint_value(sprite, item['paint']))
    (ROOT / 'src/levels/prop-art.json').write_text(json.dumps(manifest, indent=1, sort_keys=True) + '\n')
    print(len(manifest), 'sprites')


if __name__ == '__main__':
    main()
