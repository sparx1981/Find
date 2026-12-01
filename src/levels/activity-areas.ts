import { Graphics } from 'pixi.js';
import { INK, INNER, P, isoBox, isoCylinder, isoFloor, lit, shade, shadowOval, unproject, wallQuad } from '../engine/iso';
import { fixtureDimensions, paintFixture } from './campaign-fixtures';
import type { FixtureKind } from './campaign-data';
import type { ActivityArea, StationKind } from './activity-plans';
import type { PaintCtx, SceneBlueprint } from './schema';
import { seatGuest } from './seating';

type Solid = Pick<Graphics, 'moveTo' | 'lineTo' | 'stroke'>;
type Palette = readonly [number, number];
type Article = 'papers' | 'cart' | 'chair' | 'crate' | 'tote' | 'cloth' | 'tray' | 'tools'
  | 'cones' | 'bollard' | 'luggage' | 'plants' | 'toys' | 'display' | 'barrier';

interface Station {
  fixture: FixtureKind;
  size: number;
  articles: readonly [Article, Article, Article, Article];
  colors: Palette;
}

const stations: Record<StationKind, Station> = {
  office: { fixture: 'papers', size: 0.75, articles: ['papers', 'cart', 'chair', 'plants'], colors: [0x758c89, 0xc19267] },
  stock: { fixture: 'groceries', size: 0.72, articles: ['cart', 'crate', 'display', 'display'], colors: [0xa49a63, 0xcb895b] },
  meal: { fixture: 'bistro', size: 1.16, articles: ['chair', 'chair', 'tray', 'plants'], colors: [0x9d625e, 0xe0ac66] },
  camp: { fixture: 'barrier', size: 0.75, articles: ['cloth', 'tote', 'crate', 'tray'], colors: [0x6b8271, 0xbb715b] },
  luggage: { fixture: 'laundry', size: 0.77, articles: ['luggage', 'luggage', 'cart', 'barrier'], colors: [0x5e8189, 0xc28d61] },
  parcel: { fixture: 'moving-crates', size: 1.1, articles: ['cart', 'crate', 'papers', 'tools'], colors: [0xa97e56, 0xc39558] },
  costume: { fixture: 'wardrobe', size: 0.68, articles: ['cloth', 'tote', 'tools', 'display'], colors: [0x856681, 0xbc825d] },
  medical: { fixture: 'beds', size: 0.79, articles: ['cart', 'chair', 'cloth', 'tools'], colors: [0x688f8d, 0x96aeb4] },
  demo: { fixture: 'electronics', size: 0.65, articles: ['display', 'papers', 'chair', 'cart'], colors: [0x536d7b, 0xb47465] },
  folding: { fixture: 'laundry', size: 0.81, articles: ['tote', 'cloth', 'cloth', 'cart'], colors: [0x7e9097, 0xb98594] },
  reef: { fixture: 'jellyfish', size: 1.07, articles: ['display', 'plants', 'barrier', 'barrier'], colors: [0x437d8d, 0xd29b6c] },
  exhibit: { fixture: 'sculpture', size: 0.86, articles: ['display', 'barrier', 'display', 'chair'], colors: [0x7c8883, 0xb58681] },
  exercise: { fixture: 'weights', size: 0.84, articles: ['tools', 'cloth', 'tray', 'display'], colors: [0x658e83, 0xb97e61] },
  market: { fixture: 'trestle', size: 0.84, articles: ['display', 'tote', 'crate', 'cart'], colors: [0x8b7d59, 0xc58855] },
  ink: { fixture: 'ink', size: 0.79, articles: ['tools', 'display', 'cart', 'chair'], colors: [0x78667d, 0xba7b83] },
  service: { fixture: 'airlock', size: 0.72, articles: ['barrier', 'tools', 'cart', 'crate'], colors: [0x526e83, 0xc39056] },
  play: { fixture: 'playroom', size: 0.83, articles: ['toys', 'toys', 'tote', 'cloth'], colors: [0x6d8f7f, 0xb27c7e] },
  pit: { fixture: 'barrier', size: 0.9, articles: ['cones', 'cones', 'tools', 'barrier'], colors: [0x687f75, 0xcd8662] },
  dock: { fixture: 'barrier', size: 0.98, articles: ['bollard', 'luggage', 'bollard', 'cart'], colors: [0x5e8089, 0xc79658] },
};

const cream = 0xead8b7;
const iron = 0x544843;
const glass = 0x8dabb0;
const ink = { color: INK, width: INNER, cap: 'round', join: 'round' } as const;
// Echo one clue feature at a time through believable signs, fabrics and stock.
const accents = [0xd6c7ae, 0xad5756, 0xc59754] as const;

const dims: Record<Article, readonly [number, number]> = {
  papers: [68, 52], cart: [88, 59], chair: [40, 37], crate: [66, 55], tote: [69, 57], cloth: [75, 46],
  tray: [78, 53], tools: [76, 57], cones: [70, 48], bollard: [56, 42], luggage: [76, 52],
  plants: [68, 63], toys: [75, 62], display: [76, 56], barrier: [93, 35],
};

const box = (g: Graphics, u: number, v: number, w: number, d: number, h: number, c: number, z = 0) =>
  isoBox(g, u, v, w, d, h, lit(c), z);
const tube = (g: Graphics, u: number, v: number, r: number, h: number, c: number, z = 0) =>
  isoCylinder(g, u, v, r, h, lit(c), z);

function floorLine(g: Solid, u: number, v: number, endU: number, endV: number, color: number) {
  const a = P(u,v), b = P(endU,endV);
  g.moveTo(a.x,a.y).lineTo(b.x,b.y).stroke({ ...ink, color });
}

function article(g: Graphics, kind: Article, u: number, v: number, [a,b]: Palette, variation: number) {
  const accent = accents[variation % accents.length];
  const mark = (du: number, dv: number, z: number) => {
    const p = P(u + du, v + dv, z);
    g.moveTo(p.x-8,p.y+1).quadraticCurveTo(p.x+3,p.y-10,p.x+12,p.y-5)
      .quadraticCurveTo(p.x+7,p.y+5,p.x-8,p.y+1).fill(accent).stroke(ink);
  };
  switch (kind) {
    case 'papers':
      for (const [du,dv,color] of [[0, 0, a], [32, 25,b], [12, 16,cream]]) box(g,u+du,v+dv,33,24,4,color,du%3);
      floorLine(g,u+17,v+20,u+31,v+20,iron);
      floorLine(g,u+19,v+26,u+39,v+26,iron);
      mark(20,33,6);
      return;
    case 'cart':
      box(g,u,v,88,57,7,iron,10);
      for (const du of [7,73]) for (const dv of [6,44]) box(g,u+du,v+dv,9,9,12,iron);
      box(g,u+4,v+36,8,15,50,iron,16); box(g,u+5,v+36,14,15,6,b,62);
      box(g,u+24,v+7,48,40,23,a,17);
      for (const du of [31,43,55]) tube(g,u+du,v+20,5,13,cream,40);
      return;
    case 'chair':
      for (const du of [1,30]) for (const dv of [2,27]) box(g,u+du,v+dv,6,6,33,iron);
      box(g,u,v,38,35,7,variation%3===0?accent:b,30);
      box(g,u,v+1,6,34,37,a,36);
      return;
    case 'crate':
      box(g,u,v,64,52,20,a);
      box(g,u+4,v+3,56,45,3,shade(a,0.72),19);
      for (const du of [11,23,35,47]) tube(g,u+du,v+23,6,23,du%2?cream:b,21);
      wallQuad(g,'A',v+52,u+21,u+45,8,15,accent,1,false);
      return;
    case 'tote':
      tube(g,u+32,v+26,23,24,a);
      tube(g,u+32,v+26,20,3,iron,24);
      for (const [du,dv,color] of [[25,13,b],[39,30,cream],[15,26,0x947c9a]]) {
        const p=P(u+du,v+dv,28);
        g.ellipse(p.x,p.y,12,7).fill(color).stroke(ink);
      }
      return;
    case 'cloth':
      for (const [du,dv,width,color] of [[0,2,27,b],[24,6,32,cream],[36,19,28,a]]) {
        box(g,u+du,v+dv,width,23,5,color);
        const p=P(u+du+4,v+dv+9,5), q=P(u+du+width-6,v+dv+9,5);
        g.moveTo(p.x,p.y).lineTo(q.x,q.y).stroke({...ink,color:shade(color,0.68)});
      }
      return;
    case 'tray': {
      box(g,u,v,76,51,4,a);
      for (const [du,dv,color] of [[17,19,b],[37,33,cream],[55,14,cream]]) {
        tube(g,u+du,v+dv,8,12,color,4);
        tube(g,u+du,v+dv,6,1,shade(color,0.71),16);
      }
      mark(26,12,5);
      const p=P(u+57,v+33,5);
      g.ellipse(p.x,p.y,10,6).fill(cream).stroke(ink).ellipse(p.x,p.y,4,2).fill(b).stroke(ink);
      return;
    }
    case 'tools':
      box(g,u,v,72,55,24,iron);
      box(g,u+3,v+3,66,48,4,a,24);
      for(const du of [13,29,47]) {
        box(g,u+du,v+10,7,27,4,cream,28);
        tube(g,u+du+3,v+16,5,5,b,29);
      }
      return;
    case 'cones':
      for(const du of [4,43]) {
        box(g,u+du,v+7,24,24,4,iron);
        isoCylinder(g,u+du+12,v+19,3,38,lit(0xd18555),4,11);
        isoCylinder(g,u+du+12,v+19,5,7,lit(cream),22,7);
      }
      return;
    case 'bollard':
      for(const du of [12,43]) {
        tube(g,u+du,v+20,10,24,iron);
        tube(g,u+du,v+20,13,4,a,24);
      }
      for (const offset of [9,14,19]) {
        const p=P(u+34,v+30);
        g.ellipse(p.x,p.y,offset,offset*0.49).stroke({...ink,color:b,width:2.2});
      }
      return;
    case 'luggage':
      box(g,u,v,35,41,45,a);
      box(g,u+17,v+14,12,8,4,iron,45);
      box(g,u+39,v+7,33,39,29,b);
      box(g,u+49,v+14,12,8,4,iron,29);
      wallQuad(g,'A',v+41,u+8,u+24,24,34,accent,1,false);
      return;
    case 'plants':
      for(const [du,dv,r] of [[17,19,12],[44,26,16]]) {
        tube(g,u+du,v+dv,r,23,b);
        const p=P(u+du,v+dv,31);
        for (const [dx,dy] of [[-9,-9],[12,-15],[-1,-24]]) {
          g.moveTo(p.x,p.y+5).quadraticCurveTo(p.x+dx*1.9,p.y+dy+4,p.x+dx,p.y+dy)
            .quadraticCurveTo(p.x+dx*0.4,p.y+dy-4,p.x,p.y+5).fill(0x65856a).stroke(ink);
        }
      }
      return;
    case 'toys': {
      box(g,u+5,v+12,48,16,9,a);
      box(g,u+13,v+13,14,13,12,b,9);
      tube(g,u+44,v+20,5,13,cream,9);
      const p=P(u+51,v+41,6);
      g.circle(p.x,p.y,10).fill(b).stroke(ink).moveTo(p.x-9,p.y).quadraticCurveTo(p.x,p.y-5,p.x+9,p.y).stroke(ink);
      return;
    }
    case 'display':
      box(g,u,v,76,54,25,a);
      for (const [du,dv,height,color] of [[13,14,14,cream],[31,24,13,b],[58,12,23,glass]]) {
        tube(g,u+du,v+dv,7,height,color,25);
        tube(g,u+du,v+dv,6,3,shade(color,0.8),25+height);
      }
      wallQuad(g,'A',v+54,u+11,u+62,10,16,cream,1,false);
      return;
    case 'barrier':
      for(const du of [8,80]) {
        tube(g,u+du,v+19,8,4,iron);
        tube(g,u+du,v+19,3,40,iron,4);
      }
      box(g,u+8,v+17,72,5,7,b,32);
      return;
  }
}

function floorMarkings(ground: Graphics, u: number, v: number, w: number, d: number, kind: StationKind, [a,b]: Palette) {
  if (kind === 'pit' || kind === 'service' || kind === 'dock') {
    isoFloor(ground,u-11,v-10,w+22,d+20,shade(a,0.76),0.45,false);
    isoFloor(ground,u-14,v+d+15,w+28,4,cream,0.83,false);
    for (let i=0;i<Math.floor(w/18);i++) isoFloor(ground,u+i*18,v+d+18,9,19,b,0.72,false);
  } else if (kind === 'stock' || kind === 'office' || kind === 'folding') {
    isoFloor(ground,u-17,v-11,w+34,d+22,shade(a,0.80),0.32,false);
    isoFloor(ground,u-17,v+d+11,w+34,5,cream,0.70,false);
  } else if (kind === 'meal' || kind === 'play' || kind === 'exercise' || kind === 'exhibit') {
    isoFloor(ground,u-21,v-24,w+42,d+48,shade(a,1.22),0.54,false);
    isoFloor(ground,u-14,v-16,w+28,d+32,shade(a,0.95),0.58,false);
  }
}

export interface ActivityStats { stations: number; satellites: number }

/** Place the major fixture first, then give it nearby support and a clear side to approach. */
export function paintActivityAreas(ctx: PaintCtx, areas: ActivityArea[], blueprint: SceneBlueprint): ActivityStats {
  const stats = { stations: 0, satellites: 0 };
  const ground = ctx.ground.addChild(new Graphics());
  const compact = blueprint.biome === 'bedtime';
  for (const [index, area] of areas.entries()) {
    const source = stations[area.kind];
    const [width, length, height] = fixtureDimensions[source.fixture];
    const size = source.size * area.scale;
    const w = width * size, d = length * size;
    const [a,b] = source.colors;
    const palette: Palette = [shade(a, index % 2 ? 1.08 : 0.94),b];
    let centre: { u: number; v: number } | undefined;

    for (const [dx,dy] of [[0,0],[-100,40],[100,40],[-153,-36],[153,-36],[0,119]]) {
      const x = area.x+dx, y = area.y+dy;
      if (!ctx.clear(x,y-height*size*0.53,Math.max(69, w*0.53)) || ctx.nearWalkway(x,y,Math.min(113,w*0.43))) continue;
      const {u,v} = unproject(x,y);
      const u0 = u-w/2, v0=v-d/2;
      if (!ctx.floorProp({u0,v0,u1:u0+w,v1:v0+d}, g => {
        shadowOval(g,x,y+5,Math.max(w,d)*0.54);
        paintFixture(g,source.fixture,u0,v0,size,...palette);
      })) continue;
      centre = { u,v };
      floorMarkings(ground,u0,v0,w,d,area.kind,palette);
      stats.stations++;
      break;
    }
    if (!centre) continue;
    const { u,v } = centre;
    const flip = index % 2 ? 1 : -1;
    const edges = [[flip,0],[0,-1],[-flip,0],[0,1]];
    for (const [i, item] of source.articles.entries()) {
      const [ww,dd] = dims[item], [du,dv] = edges[i];
      const pu=u+du*(w/2+ww/2+36)+(du===0 ? -37 * flip : 0);
      const pv=v+dv*(d/2+dd/2+36)+(dv===0 ? (i===0 ? 24 : -26) : 0);
      const p=P(pu,pv), x=pu-ww/2, y=pv-dd/2;
      if (!ctx.clear(p.x,p.y-20,62) || ctx.nearWalkway(p.x,p.y,54)) continue;
      if (!ctx.floorProp({u0:x,v0:y,u1:x+ww,v1:y+dd},g => article(g,item,x,y,palette,index+i))) continue;
      stats.satellites++;
      if (!compact && item === 'chair' && area.kind === 'meal' && du < 0) {
        seatGuest(ctx,pu,pv,37,'right');
      }
    }
    if (!compact && index < 3 && area.kind !== 'meal') {
      const stageU = u + flip * (w / 2 + 66), stageV = v + d / 2 + 77;
      const p = P(stageU,stageV);
      if (ctx.isWalkable(stageU,stageV) && ctx.clear(p.x,p.y-55,85) && !ctx.nearWalkway(p.x,p.y,54)) {
        ctx.crowdChar(p.x,p.y,{
          poses: ['stock','parcel','luggage','camp','dock'].includes(area.kind) ? ['carry'] : ['lean','gesture'],
          modes: ['F','P'], expression: index ? 'focused' : 'annoyed', flip: flip > 0,
        });
      }
    }
  }
  return stats;
}

/**
 * Give open walk-up vignettes a believable object at the edge. Treat vacant
 * scene areas and both search routes alike, so a prop does not announce a bird.
 */
export function paintSearchDetails(ctx: PaintCtx, areas: ActivityArea[], sites: readonly {x:number;y:number}[]) {
  if (!areas.length) return;
  const spare = areas.map(({x,y}, index)=>({x:x+(index%2 ? 245 : -245),y:y+120}));
  for (const { x, y } of [...sites, ...spare]) {
    const nearby = areas.reduce((best, area) => Math.hypot(area.x-x,area.y-y)<Math.hypot(best.x-x,best.y-y) ? area : best);
    const station = stations[nearby.kind];
    const styles = station.articles.filter(kind=>kind!=='chair' && kind!=='barrier');
    const variation = Math.abs(Math.floor(x+y*2));
    const kind = styles[variation%styles.length];
    const [w,d] = dims[kind];
    for(const [dx,dy] of [[57,22],[-62,20],[58,-26],[-62,-25],[23,53],[-25,53]]) {
      const q=unproject(x+dx,y+dy), u=q.u-w/2, v=q.v-d/2;
      if (ctx.nearWalkway(x+dx,y+dy,36)) continue;
      if (ctx.floorProp({u0:u,v0:v,u1:u+w,v1:v+d},
        g=>article(g,kind,u,v,station.colors,variation))) break;
    }
  }
}
