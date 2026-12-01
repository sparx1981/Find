import type { Graphics } from 'pixi.js';
import type { PaintCtx, SceneBlueprint } from '../levels/schema';
import { INK, INNER, P, isoBox, isoCylinder, isoFloor, lit, shade, unproject } from './iso';

/** Place useful small objects in pockets between activity areas, leaving aisles and bird spots clear. */
export function dressFloor(ctx: PaintCtx, blueprint: SceneBlueprint) {
  const { W, H, r } = ctx;
  const atHome = blueprint.biome === 'bedtime';
  const colors = [0xa16b53, 0x997d51, 0x738f82, 0x54768c, 0xa57b83, 0xd2c4a8];
  for (let i = 0; i < (atHome ? 31 : 24); i++) {
    const cx = 120 + r() * (W - 240);
    const cy = 470 + r() * (H - 555);
    for (let j = 0; j < (atHome ? 10 : 6); j++) {
      const x = cx + (r() - 0.5) * 285, y = cy + (r() - 0.5) * 180;
      if (x < 50 || x > W - 50 || y > H - 36 || !ctx.clear(x, y - 25, 62) || ctx.nearWalkway(x, y, 81)) continue;
      const { u, v } = unproject(x, y);
      const kind = Math.floor(r() * 6);
      const base = colors[Math.floor(r() * colors.length)];
      const floor = blueprint.shadowTint(x, y);
      const tinted = (base & 0xfefefe) / 2 + (floor & 0xfefefe) / 2;
      const size = kind === 5 ? 52 : 34 + Math.floor(r() * 10);
      ctx.floorProp({ u0: u-size/2, v0: v-size/2, u1: u+size/2, v1: v+size/2 }, g => {
        const a = u - size/2, b = v - size/2;
        if (atHome) {
          homeMess(g, u, v, size, base, kind);
          return;
        }
        switch (kind) {
          case 0: // scattered books or brochures
            isoBox(g, a, b, size, size*0.68, 5, lit(base));
            isoBox(g, a+5, b+3, size*0.72, size*0.58, 2, lit(0xe1d4bd), 5);
            break;
          case 1: // basket with soft contents
            isoCylinder(g,u,v,size*0.44,20,lit(tinted),0,size*0.36);
            isoCylinder(g,u,v,size*0.33,4,lit(shade(base,0.84)),20);
            isoBox(g,u-9,v-8,16,13,10,lit(0xcaa098),21);
            break;
          case 2: // open pieces of a kit or toy
            isoBox(g,a,b,size*0.47,size*0.6,9,lit(base));
            isoBox(g,u+3,v+3,size*0.37,size*0.32,15,lit(tinted));
            isoCylinder(g,u+8,v-10,7,9,lit(0xc59d62));
            break;
          case 3: // folded cloths or flattened bags
            isoFloor(g,a,b,size*0.9,size,shade(tinted,0.88));
            isoBox(g,a+5,b+3,size*0.65,size*0.7,4,lit(0xcab593));
            break;
          case 4: // drinks tray and spare cup
            isoBox(g,a,b,size,size*0.72,4,lit(tinted));
            isoCylinder(g,u-4,v-5,8,12,lit(0xd4bd9a),4);
            isoCylinder(g,u+10,v+4,6,16,lit(base),4);
            break;
          case 5: // small crate with a bright handle
            isoBox(g,a,b,size,size*0.8,28,lit(base));
            isoBox(g,u-8,b+3,16,size*0.66,3,lit(tinted),28);
            break;
        }
      });
    }
  }
}


function homeMess(g: Graphics, u: number, v: number, size: number, color: number, kind: number) {
  const p = P(u, v);
  const ink = { width: INNER, color: INK, join: 'round' } as const;
  const a = u-size/2, b = v-size/2;
  switch (kind) {
    case 0: // open picture book
      isoBox(g,a,b,size,size*0.74,3,lit(color));
      for (const side of [0, 1]) {
        isoFloor(g,a+2+side*size/2,b+2,size/2-3,size*0.65,0xf2e3c0);
        const left = P(a+6+side*size/2,b+7,4);
        const right = P(a+size/2-4+side*size/2,b+7,4);
        g.moveTo(left.x,left.y).lineTo(right.x,right.y).stroke(ink);
      }
      break;
    case 1: // slippers and an ankle sock on the rug
      g.ellipse(p.x-10,p.y,8,4).fill(0x917484).stroke(ink);
      g.ellipse(p.x+10,p.y+3,8,4).fill(0x917484).stroke(ink);
      g.moveTo(p.x-11,p.y-1).lineTo(p.x-3,p.y-2).moveTo(p.x+6,p.y+2).lineTo(p.x+12,p.y+1).stroke(ink);
      break;
    case 2: // a little wooden train
      isoBox(g,a,b,size,12,8,lit(color));
      isoBox(g,a+2,b+1,12,10,11,lit(0xcbac63),8);
      isoCylinder(g,a+size-8,b+6,4,8,lit(0xa16756),8);
      for(const at of [a+8,a+size-7]) {
        const wheel=P(at,b+12,3);
        g.ellipse(wheel.x,wheel.y,3.8,4.6).fill(0x4c4038).stroke(ink);
      }
      break;
    case 3: // abandoned soft toy, flopped on the boards
      g.ellipse(p.x+3,p.y+4,15,8).fill({ color: 0x5c4738, alpha: 0.22 });
      g.ellipse(p.x+1,p.y-2,11,8).fill(0xa17c59).stroke(ink);
      g.ellipse(p.x-10,p.y-6,7,6).fill(0xc09870).stroke(ink);
      g.circle(p.x-14,p.y-11,3).fill(0xc09870).stroke(ink);
      g.circle(p.x-7,p.y-10,3).fill(0xc09870).stroke(ink);
      g.circle(p.x-12,p.y-5,1.5).fill(INK);
      break;
    case 4: // scattered building bricks
      for (const [du,dv,c] of [[-7,-7,0xb36660],[7,0,0xc3a663],[-2,9,0x68918a]]) {
        isoBox(g,u+du,v+dv,10,8,4,lit(c));
        isoCylinder(g,u+du+3,v+dv+3,1.8,1.8,lit(c),4);
        isoCylinder(g,u+du+7,v+dv+3,1.8,1.8,lit(c),4);
      }
      break;
    case 5: // clothes spilling out of a shallow basket
      isoCylinder(g,u,v,size*0.4,18,lit(0xac8871),0,size*0.34);
      for (const [dx,dy,c] of [[-9,0,0xb5868f],[6,0,0xd7c5a1],[1,-7,color]]) {
        g.ellipse(p.x+dx,p.y-19+dy,11,6).fill(c).stroke(ink);
      }
      g.ellipse(p.x+15,p.y-10,6,11).fill(color).stroke(ink);
      break;
  }
}
