import { Graphics } from 'pixi.js';
import { P, isoFloor, unproject, wallQuad } from '../engine/iso';
import { ellipseFootprint } from '../engine/spatial';
import { box, drum, fine, glassPane, gold, ink, ivory, line, plane } from './iso-fittings';
import { carton, object } from './moving-props';
import { shrub, tree } from './outdoor-details';
import type { PaintCtx } from './schema';

const lawn = 0x3e5660;
const leaf = 0x46685e;
const blue = 0x799b9f;
const red = 0xb97871;
const sand = 0x9d9a7f;

export function nightGardenFloor(ctx: PaintCtx, g: Graphics) {
  const horizon = ctx.H * .48;
  g.rect(0, 0, ctx.W, ctx.H).fill(0x202b43);
  for (const [i, c] of [0x24304a, 0x29364f, 0x303d54, 0x34445a].entries()) {
    const y = horizon * (.24 + i * .185);
    g.moveTo(0, y + 19).quadraticCurveTo(ctx.W * .42, y - 47, ctx.W, y + 5)
      .lineTo(ctx.W, ctx.H).lineTo(0, ctx.H).closePath().fill(c);
  }
  const mx = ctx.W * .865, my = horizon * .20;
  for (const [r, alpha] of [[132,.047],[105,.072],[84,.095]]) g.circle(mx, my, r).fill({ color: 0xe5d4ad, alpha });
  g.circle(mx, my, 60).fill(0xf7e3af).stroke(fine);
  for (const [a, b, w, h] of [[-25, -22, 13, 8], [14, 16, 19, 11], [20, -28, 8, 6], [-16, 25, 10, 7]]) {
    g.ellipse(mx + a, my + b, w, h).fill({ color: 0xbeb18e, alpha: .64 });
  }
  for (let i = 0; i < 156; i++) {
    const x = 39 + (i * 467 + i * i * 29) % (ctx.W - 78);
    const y = 27 + (i * 97 + i * i * 19) % Math.round(horizon * .86);
    if (Math.hypot(x - mx, y - my) < 92) continue;
    const c = i % 5 ? 0xadb9c6 : ivory;
    g.circle(x, y, i % 8 ? 1.5 : 2.6).fill(c);
    if (i % 19 === 0) {
      line(g, { x: x - 6, y }, { x: x + 6, y }, c);
      line(g, { x, y: y - 6 }, { x, y: y + 6 }, c);
    }
  }
  for (const [i, color] of [0x314858, 0x354d59, lawn].entries()) {
    g.moveTo(0, horizon + 50 + i * 69);
    for (let x = 0; x < ctx.W; x += 200) {
      const y = horizon + 38 + i * 69 + Math.sin(x * .0044 + i * 1.4) * 49;
      g.quadraticCurveTo(x + 90, y - 31, x + 200, y + 4);
    }
    g.lineTo(ctx.W, ctx.H).lineTo(0, ctx.H).closePath().fill(color);
  }
  for (let y = horizon + 255; y < ctx.H; y += 32) for (let x = 13; x < ctx.W; x += 46) {
    const { u, v } = unproject(x, y);
    if (u > 260 && u < 1870 && v > 725 && v < 2190) continue;
    const px = x + (y * x) % 29;
    const py = y - (x * 13) % 17;
    g.moveTo(px - 5, py + 3).quadraticCurveTo(px - 5, py - 1, px - 10, py - 2)
      .moveTo(px, py + 4).quadraticCurveTo(px + 2, py - 1, px + 4, py - 5)
      .stroke({ ...fine, color: (px + py) % 2 < 1 ? 0x52716c : 0x344d55 });
  }

  isoFloor(g, 580, 2325, 400, 188, 0x67716d, .84, false);
  for (let i = 0; i < 8; i++) {
    const p = P(1040 + i * 97, 2400 - i * 17);
    g.ellipse(p.x, p.y, 34 - i % 2 * 7, 12).fill(i % 2 ? 0x6c7878 : 0x636e71).stroke(fine);
    g.ellipse(p.x - 4, p.y - 2, 16, 4).fill(0x788482);
  }
  for (let i = 0; i < 10; i++) {
    const p = P(1941 + i % 2 * 20, 895 + i * 94);
    g.ellipse(p.x, p.y, 23, 11).fill(0x6a7476).stroke(fine);
  }
  pond(ctx, g, 2148, 1772);
}

function pond(ctx: PaintCtx, g: Graphics, u: number, v: number) {
  ctx.obstacle(ellipseFootprint(u, v, 167, 130));
  const p = P(u, v);
  g.moveTo(p.x - 157, p.y + 11)
    .bezierCurveTo(p.x - 195, p.y - 44, p.x - 62, p.y - 76, p.x + 18, p.y - 61)
    .bezierCurveTo(p.x + 85, p.y - 65, p.x + 169, p.y - 27, p.x + 162, p.y + 8)
    .bezierCurveTo(p.x + 156, p.y + 61, p.x - 109, p.y + 81, p.x - 157, p.y + 11)
    .fill(0x50615e).stroke(ink);
  g.moveTo(p.x - 144, p.y + 10)
    .bezierCurveTo(p.x - 174, p.y - 30, p.x - 62, p.y - 65, p.x + 20, p.y - 52)
    .bezierCurveTo(p.x + 92, p.y - 54, p.x + 158, p.y - 20, p.x + 149, p.y + 11)
    .bezierCurveTo(p.x + 126, p.y + 53, p.x - 100, p.y + 67, p.x - 144, p.y + 10)
    .fill(0x37566c).stroke(fine);
  for (const [i, [x, y, w]] of [[-49, -34, 62], [28, -25, 58], [-30, -5, 91], [10, 10, 103], [-58, 27, 42], [49, 37, 56]].entries()) {
    g.moveTo(p.x + x, p.y + y).quadraticCurveTo(p.x + x + w / 2, p.y + y - 5, p.x + x + w, p.y + y + 1)
      .stroke({ ...fine, color: i % 2 ? 0x92a5ae : 0x658b9d, width: 2 });
  }
  for (const [x, y, r] of [[-111, 11, 16], [-95, 31, 14], [94, 8, 13], [110, 24, 12]]) {
    g.ellipse(p.x + x, p.y + y, r, r * .43).fill(leaf).stroke(fine);
    line(g, { x: p.x + x, y: p.y + y }, { x: p.x + x + r - 2, y: p.y + y + 2 }, 0x324e4e);
  }
  for (const [x, y, r] of [[-133, 40, 12], [-97, 54, 13], [80, 52, 12], [126, 36, 13], [149, 21, 11]]) {
    g.ellipse(p.x + x, p.y + y, r, r * .54).fill(0x778880).stroke(fine);
    for (let i = -1; i <= 1; i++) {
      line(g, { x: p.x + x + i * 5, y: p.y + y - 4 },
        { x: p.x + x + i * 9, y: p.y + y - 22 - Math.abs(i) * 6 }, 0x7c8b66, 2);
    }
  }
  // The toy sailboat abandoned in the pond is too angular to read as a bird.
  const sail = P(u + 12, v - 27);
  g.poly([sail.x - 21, sail.y, sail.x + 24, sail.y, sail.x + 15, sail.y + 8, sail.x - 12, sail.y + 8]).fill(red).stroke(fine);
  g.poly([sail.x - 2, sail.y - 28, sail.x - 2, sail.y - 3, sail.x + 17, sail.y - 3]).fill(0xd1c6ad).stroke(fine);
}

function shed(ctx: PaintCtx, u: number, v: number) {
  const w = 142, d = 126, eaves = 123, ridge = 174;
  object(ctx, u, v, w, d, g => {
    box(g, u, v, w, d, eaves, 0x7e7161);
    for (let a = u + 9; a < u + w; a += 12) line(g, P(a, v + d + .6, 3), P(a, v + d + .6, eaves - 6), 0x544e48);
    for (let b = v + 12; b < v + d; b += 12) line(g, P(u + w + .6, b, 3), P(u + w + .6, b, eaves - 6), 0x574f4a);
    const middle = u + w / 2;
    plane(g, [{u,v:v+d,z:eaves},{u:middle,v:v+d,z:ridge},{u:u+w,v:v+d,z:eaves}], 0x7c7367);
    for (const [a, b, za, zb, color] of [[u - 7, middle, eaves, ridge, 0x546775], [middle, u + w + 7, ridge, eaves, 0x465963]]) {
      plane(g, [{u:a,v:v-8,z:za},{u:b,v:v-8,z:zb},{u:b,v:v+d+8,z:zb},{u:a,v:v+d+8,z:za}], color);
      for (let y = v + 7; y < v + d; y += 19) line(g, P(a, y, za + .5), P(b, y, zb + .5), 0x3c4b58);
    }
    wallQuad(g, 'A', v + d + 1, u + 33, u + 99, 1, 98, 0x524c4c);
    wallQuad(g, 'A', v + d + 2, u + 39, u + 94, 4, 94, 0x6a6a63, 1, false);
    line(g, P(u + 39, v + d + 2.5, 11), P(u + 94, v + d + 2.5, 88), 0x514c49, 4);
    glassPane(g, u + 109, v + d + 2, 25, 60, 25);
    drum(g, u + 89, v + d + 4, 3, 3, gold, 49);
  });
}

function playStructure(ctx: PaintCtx) {
  const u = 2110, v = 1195;
  object(ctx, u, v, 116, 166, g => {
    for (const b of [v + 20, v + 116]) {
      line(g, P(u + 7, b, 0), P(u + 53, b, 103), 0x826364, 7);
      line(g, P(u + 100, b, 0), P(u + 53, b, 103), 0x826364, 7);
    }
    line(g, P(u + 53, v + 14, 104), P(u + 53, v + 126, 104), red, 6);
    for (const b of [v + 37, v + 70]) line(g, P(u + 53, b, 103), P(u + 71, b + 7, 43), 0xadab8b, 2);
    box(g, u + 59, v + 40, 26, 42, 5, blue, 42);
  });
  object(ctx, 1955, 1425, 111, 93, g => {
    for (const b of [1439, 1482]) {
      line(g, P(1970, b, 0), P(1970, b, 83), 0xa57e6e, 6);
      line(g, P(2010, b, 0), P(2010, b, 83), 0xa57e6e, 6);
    }
    for (const z of [17, 38, 59, 80]) line(g, P(1970, 1439, z), P(1970, 1482, z), 0xb5a078, 4);
    plane(g, [{u:1977,v:1440,z:81},{u:2007,v:1440,z:81},{u:2058,v:1515,z:8},{u:2028,v:1515,z:8}], blue);
    for (const a of [0,30]) line(g, P(1977+a,1440,85),P(2028+a,1515,12),0xaab8ad,3);
  });
}

export function bedtimeGardenProps(ctx: PaintCtx) {
  shed(ctx, 582, 2354);
  playStructure(ctx);
  for (const [i, [u, v, size]] of [[450, 2555, 85], [758, 2675, 110], [1240, 2775, 91], [1700, 2460, 96],
    [2034, 2060, 83], [2359, 1598, 104], [2310, 1210, 94], [2290, 995, 96], [1954, 786, 71]].entries()) {
    tree(ctx, u, v, size, i % 2 ? 0x4b6c65 : leaf, i);
  }
  for (const [i, [u, v, r]] of [[448, 2390, 34], [978, 2620, 40], [1080, 2680, 39], [1422, 2532, 39], [1550, 2440, 36],
    [2005, 2120, 28], [2220, 1915, 34], [2370, 1320, 33], [2138, 900, 36], [2315, 1050, 29]].entries()) {
    ctx.fixture(ellipseFootprint(u, v, r, r * .86), g => shrub(g, u, v, r, leaf, i % 3 === 0));
  }
  const g = ctx.ground.addChild(new Graphics());
  const hose = P(892, 2550);
  g.moveTo(hose.x - 88, hose.y + 3).bezierCurveTo(hose.x + 29, hose.y - 70, hose.x - 28, hose.y + 48, hose.x + 40, hose.y + 29)
    .bezierCurveTo(hose.x + 73, hose.y + 21, hose.x + 67, hose.y - 13, hose.x + 25, hose.y - 19)
    .stroke({ ...ink, color: 0x77977a, width: 4 });
  for (const [u, v, radius, color] of [[1128, 2464, 27, red], [2089, 1536, 32, gold], [1912, 2190, 27, blue]]) {
    const p = P(u, v);
    g.ellipse(p.x, p.y, radius, radius * .48).stroke({ ...fine, color, width: 4 });
  }
  object(ctx, 1002, 2502, 80, 66, h => {
    carton(h, 1002, 2502, 70, 54, 25, 0x8e8476, 0, true);
    box(h, 1029, 2515, 14, 27, 11, blue, 24);
    box(h, 1015, 2535, 14, 17, 14, red, 24);
  });
  object(ctx, 1175, 2487, 110, 90, h => {
    box(h, 1175, 2487, 110, 90, 14, 0x8f765e);
    box(h, 1183, 2495, 94, 74, 2, sand, 14);
    drum(h, 1235, 2524, 14, 16, 0xc0b28b, 16);
    for (const [a,b] of [[1208,2544],[1256,2515],[1250,2557]]) drum(h,a,b,9,7,sand,16);
  });
  object(ctx, 1460, 2358, 65, 55, h => {
    for (const [a,b] of [[1470,2370],[1470,2403],[1514,2386]]) {
      h.ellipse(P(a,b).x,P(a,b,7).y,9,11).fill(0x313d45).stroke(fine);
    }
    line(h,P(1469,2386,10),P(1513,2387,16),red,6);
    line(h,P(1505,2387,12),P(1498,2387,39),red,4);
    line(h,P(1497,2373,40),P(1498,2400,40),blue,4);
    box(h,1476,2378,22,16,5,0x505d66,25);
  });
  for (const [i, [u, v]] of [[797, 2524], [942, 2465], [1085, 2580], [1290, 2430], [1374, 2509], [1555, 2368],
    [1620, 2270], [1919, 2100], [2250, 1510], [2220, 1406], [1990, 1306], [2180, 1111], [2030, 1010]].entries()) {
    object(ctx, u, v, 29, 27, h => {
      const color = [red, blue, gold, 0x8d8294][i % 4];
      if (i % 3 === 0) {
        const p = P(u + 12, v + 13, 11);
        h.circle(p.x, p.y, 12).fill(color).stroke(ink);
        h.moveTo(p.x - 10, p.y - 2).quadraticCurveTo(p.x, p.y - 9, p.x + 8, p.y + 7).stroke(fine);
      } else if (i % 3 === 1) {
        drum(h,u+12,v+11,11,16,color);
        drum(h,u+12,v+11,8,2,0x56666c,16);
        line(h,P(u+20,v+16,4),P(u+34,v+24,4),0xb4a977,3);
      } else {
        box(h,u,v,11,13,11,color);
        box(h,u+11,v+16,15,11,8,0xac9075);
        drum(h,u+5,v+5,3,2,ivory,11);
      }
    });
  }
}
