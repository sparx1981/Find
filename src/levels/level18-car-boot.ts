import { Graphics } from 'pixi.js';
import { P, isoFloor, shade, unproject, wallQuad } from '../engine/iso';
import { ellipseFootprint } from '../engine/spatial';
import { box, drum, fine, glass, ink, ivory, line, navy, plane, rails, vehicle, vehicleSize } from './iso-fittings';
import type { Vehicle } from './iso-fittings';
import { carton, object, signBoard } from './moving-props';
import { shrub, tree } from './outdoor-details';
import { supportedHunt } from './scene-details';
import { dress } from './venue-dressing';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const walkable = ([[0, 0], [world.width, 0], [world.width, world.height], [0, world.height]] as const)
  .map(([x, y]) => unproject(x, y));
const mud = 0xd9b583;
const mudDark = 0x8a6a4c;
const wet = 0x73a9b6;
const grass = 0x8bae5f;
const green = 0x8dbf70;
const red = 0xd2492d;
const blue = 0x5da2c5;
const wood = 0xd29a5b;
const colors = [blue, 0xb9628b, red, green, 0xe4b265, 0xddd6a7, 0x64656a, 0xd88327];

function visible(u: number, v: number, padding: number) {
  const p = P(u, v);
  return p.x > padding && p.x < world.width - padding && p.y > padding && p.y < world.height - padding;
}

function puddle(g: Graphics, u: number, v: number, width: number, height: number, variant: number) {
  const p = P(u, v), w = width / 2, h = height / 2;
  g.moveTo(p.x - w, p.y + h * .1)
    .bezierCurveTo(p.x - w * 1.1, p.y - h, p.x - w * .27, p.y - h, p.x + w * .04, p.y - h * .81)
    .bezierCurveTo(p.x + w * .42, p.y - h * 1.32, p.x + w * 1.18, p.y - h * .26, p.x + w, p.y + h * .12)
    .bezierCurveTo(p.x + w * .95, p.y + h * 1.2, p.x - w * .75, p.y + h * 1.2, p.x - w, p.y + h * .1)
    .fill(variant % 2 ? wet : 0x9cb2a4).stroke({ ...fine, color: mudDark });
  for (const [i, [offset, y, length]] of [[-.66,-.31,.46],[.07,.29,.55],[-.25,.63,.49]].entries()) {
    g.moveTo(p.x + w * offset, p.y + h * y)
      .quadraticCurveTo(p.x + w * (offset + length * .47), p.y + h * (y - .27), p.x + w * (offset + length), p.y + h * y)
      .stroke({ ...fine, color: i % 2 ? 0xafb8af : 0x9bbec4, width: 1.7 });
  }
}

function ruts(g: Graphics, u: number, v: number, length: number, along: 'u' | 'v') {
  for (const offset of [-26, 25]) {
    const point = (t: number, s = 0) => along === 'u' ? P(u + t, v + offset + s) : P(u + offset + s, v + t);
    const a = point(0), b = point(length * .47, 13), c = point(length);
    for (const [width, color, dy] of [[15, 0xbd9668, 0], [5, 0x9c784f, 1.2], [2, 0xecd2a6, 5]]) {
      g.moveTo(a.x, a.y + dy).quadraticCurveTo(b.x, b.y + dy, c.x, c.y + dy)
        .stroke({ ...fine, width, color });
    }
    for (let t = 13; t < length - 12; t += 18) line(g, point(t, -5), point(t + 5, 7), 0xa98459, 2);
  }
}

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  g.rect(0, 0, ctx.W, ctx.H).fill(grass);
  const patches = [
    [{u:-460,v:736},{u:782,v:420},{u:2435,v:470},{u:2980,v:872},{u:3075,v:1700},{u:2730,v:2560},{u:1460,v:2810},{u:-245,v:2260}],
    [{u:40,v:2680},{u:640,v:2490},{u:2960,v:2490},{u:3370,v:2800},{u:2250,v:3130},{u:440,v:3170}],
    [{u:2240,v:421},{u:2650,v:240},{u:3060,v:420},{u:3290,v:1290},{u:3070,v:1440},{u:2740,v:1120}],
  ];
  for (const [i, shape] of patches.entries()) plane(g, shape, [mud, 0xe3c595, 0xe6d1a0][i], false);
  isoFloor(g, 180, 2780, 2900, 285, 0xe0c08d, .8, false);
  for (const v of [2840, 3010]) ruts(g, 155, v, 2850, 'u');
  ruts(g, 1480, 2220, 750, 'v');
  for (const [i, v] of [648, 866, 994, 1208, 1472, 1743, 2000, 2276].entries()) {
    for (let u = 383 + i % 3 * 68; u < 2800; u += 356) ruts(g, u, v, 165 + u % 92, 'u');
  }

  for (let i = 0; i < 2450; i++) {
    const x = ctx.r() * ctx.W, y = ctx.r() * ctx.H;
    const {u,v} = unproject(x,y);
    const pasture = (v < 450 && u > 980) || u < 50 || (v > 3200 && u < 2350);
    const color = pasture ? (i % 3 ? 0x9eba67 : 0x556749) : (i % 4 ? 0xb9834a : 0x625142);
    if (i % 3) {
      g.moveTo(x-5,y+3).quadraticCurveTo(x-3,y-2,x-9,y-5)
        .moveTo(x,y+3).quadraticCurveTo(x+1,y-2,x+5,y-8).stroke({ ...fine,color });
    } else {
      g.ellipse(x,y,4+i%7,1.9).fill(color);
    }
  }
  for (let i = 0; i < 74; i++) {
    const u = 330 + (i * 743) % 2660, v = 660 + (i * 413) % 1810;
    if (visible(u, v, 30)) puddle(g, u, v, 26 + i % 7 * 18, 11 + i % 5 * 10, i);
  }
  for (const [i,[u,v,w,h]] of [[795,2319,251,99],[1920,2231,293,116],[1062,596,216,102],[1902,553,204,82],
    [1392,2710,207,71],[475,2492,193,87],[2670,1322,226,98],[114,1186,210,100]].entries()) {
    puddle(g,u,v,w,h,i);
  }
  for (let i = 0; i < 99; i++) {
    const a = 405 + (i * 937) % 2550, b = 742 + (i * 593) % 2130;
    if (!visible(a, b, 24)) continue;
    const p = P(a,b);
    const c = [0xd4a66a, 0xe0d7ac, 0xc0885e, 0x594d48][i % 4];
    g.poly([p.x-5,p.y,p.x+5,p.y-2,p.x+9,p.y+2,p.x+1,p.y+5]).fill(c).stroke(fine);
  }
}

const moods = ['stressed', 'annoyed', 'detached', 'surprised'] as const;
type Behaviour = 'shop' | 'queue' | 'marshal' | 'push' | 'child';

function person(ctx: PaintCtx, u: number, v: number, kind: Behaviour = 'shop', lookLeft = false) {
  if (!visible(u, v, 74) || !ctx.isWalkable(u,v)) return;
  const p = P(u,v);
  if (!ctx.clear(p.x, p.y - 39, 15)) return;
  const seed = ctx.r();
  const poses = kind === 'child' ? ['gesture','walk'] as const
    : kind === 'push' || kind === 'marshal' ? ['gesture','lean'] as const
      : kind === 'queue' ? ['phone','carry','stand'] as const : ['carry','walk','gesture'] as const;
  const spec = ctx.director.next(p.x, p.y, {
    poses: [...poses], expression: kind === 'push' || kind === 'marshal' ? 'stressed' : moods[Math.floor(seed * moods.length)],
    scale: .8 + seed * .13, flip: lookLeft,
    ...(kind === 'child' ? { archetype: 'child' as const } : {}),
  });
  ctx.char(p.x,p.y,{...spec, weathering: kind === 'marshal' ? 'marshal' : seed > .72 ? 'mud' : undefined});
}

function stallTable(ctx: PaintCtx, u: number, v: number, variant: number) {
  object(ctx,u,v,97,44,g => {
    for (const a of [u + 8,u + 83]) for (const b of [v + 5,v + 35]) box(g,a,b,6,5,43,0x594e46);
    box(g,u,v,97,44,6,[0xc28c7a,wood,0x87baaa,0xd19b56][variant%4],42);
    for (let i=0;i<4;i++) {
      const a=u+12+i*20,b=v+14+i%2*7;
      if (variant % 3 === 0) {
        for(let layer=0;layer<2+i%2;layer++) box(g,a,b,15,18,4,colors[(i+variant+layer)%colors.length],48+4*layer);
      } else if (variant % 3 === 1) {
        drum(g,a+5,b+4,7,7,ivory,48);
        drum(g,a+5,b+4,4,2,colors[(i+variant)%colors.length],55);
      } else {
        box(g,a,b,14,13,5+3*i,colors[(i+variant)%colors.length],48);
        if(i%2) drum(g,a+5,b+3,5,12,red,52);
      }
    }
  });
}

function droppedGoods(ctx: PaintCtx, u: number, v: number, variant: number) {
  object(ctx,u,v,50,47,g => {
    carton(g,u+3,v+3,38,32,16,wood,0,true);
    for(const [i,[a,b]] of [[9,10],[23,18],[35,15],[35,41],[5,45]].entries()) {
      box(g,u+a,v+b,12,9,4,colors[(i+variant+2)%colors.length],i<3?15:0);
    }
  });
}

function marketVehicle(ctx: PaintCtx, u: number, v: number, kind: Vehicle, color: number, open: boolean, stuck: boolean) {
  const [w,d] = vehicleSize[kind];
  object(ctx,u-(open?15:0),v,w+(open?15:0),d,g => {
    vehicle(g,u,v,kind,color,open&&kind==='estate');
    if (open) {
      const top = kind === 'van' ? 113 : 80;
      box(g,u+1,v+7,34,d-13,13,mudDark,42);
      for(const [i,b] of [v+14,v+d-28].entries()) box(g,u+7,b,22,18,17,i?wood:ivory,51+i*2);
      plane(g,[{u:u+13,v:v+2,z:top},{u:u+13,v:v+d-2,z:top},
        {u:u-15,v:v+d-2,z:top+25},{u:u-15,v:v+2,z:top+25}], shade(color,1.13));
      plane(g,[{u:u+7,v:v+12,z:top+6},{u:u+7,v:v+d-12,z:top+6},
        {u:u-9,v:v+d-12,z:top+19},{u:u-9,v:v+12,z:top+19}], glass);
      line(g,P(u+8,v+d-2,top-17),P(u-8,v+d-2,top+17),navy,2);
    }
    for (const offset of [32, w-30]) {
      const a = P(u+offset,v+d+1,14), rim = stuck ? 12 : 7;
      g.ellipse(a.x+8,a.y+3,rim,5).fill({color:mudDark,alpha:.86});
      for(let j=0;j<4;j++) g.ellipse(a.x-8+j*7,a.y-8+(j%2)*6,2+j%2,1.8).fill(0xc48448);
      if (stuck) {
        g.moveTo(a.x-11,a.y+2).quadraticCurveTo(a.x-16,a.y-9,a.x-6,a.y-15).stroke({ ...fine,color:0xdba16a,width:2 });
        g.moveTo(a.x+6,a.y+2).quadraticCurveTo(a.x+14,a.y-7,a.x+29,a.y-10).stroke({ ...fine,color:0xc07f3d,width:3 });
        for (const [x,y,r] of [[21,-17,4],[28,-23,3],[11,-24,3],[31,-11,2]]) g.ellipse(a.x+x,a.y+y,r,r*.7).fill(0xc38447);
      }
    }
  });
}

function vendors(ctx: PaintCtx) {
  const layouts = [722, 978, 1237, 1502, 1770, 2032];
  for (const [row,v] of layouts.entries()) for (let col=0;col<11;col++) {
    const u = 495 + col*229 + row%3*37;
    if (!visible(u+82,v+52,96) || (row===0 && col===10) || (row===5 && col===3)) continue;
    const id=row*11+col;
    const kind= (['hatch','estate','van','estate','hatch'] as const)[id%5];
    const tint=colors[(row*3+col)%colors.length];
    const b=v+(id%3-1)*12;
    marketVehicle(ctx,u,b,kind,tint,id%6!==2,id%11===4);
    if(id%6!==3) stallTable(ctx,u+14,b+117,id);
    if(id%3===1) droppedGoods(ctx,u+119,b+103,id);
  }
  for (const [u,v] of [[1448,2130],[2220,1872],[935,1610],[1192,1147]]) {
    object(ctx,u,v,61,45,g=>{
      box(g,u+8,v+12,53,25,11,0xb18152);
      carton(g,u,v+19,34,25,17,wood,4,true);
      box(g,u+48,v+4,20,15,6,red);
      drum(g,u+51,v+34,9,11,ivory);
    });
  }
  signBoard(ctx, 1310, 2117, 157, 'WATER FEATURE £5', 0xac69a0, ivory);
  signBoard(ctx, 2089, 1906, 165, 'ONE CAREFUL OWNER', 0xad7c54, ivory);
  signBoard(ctx, 1010, 1193, 155, 'ALL SALES FINAL', red, ivory);
  for (const [u,v,tint] of [[1071,2286,blue],[2148,2183,red],[390,2190,0xc79873]]) {
    marketVehicle(ctx,u,v,'estate',tint,true,true);
    for(const [a,b] of [[u-39,v+25],[u-53,v+88],[u+22,v+113]]) person(ctx,a,b,'push',false);
  }
}

function salvage(ctx: PaintCtx) {
  const sites = [[2116,1760,27],[1420,1739,13],[534,2266,18],[2050,740,10],[1436,1101,40]] as const;
  for (const [i, [u, v, h]] of sites.entries()) {
    object(ctx,u-19,v-15,36,30,g => {
      carton(g,u-19,v-15,36,30,h,i%2 ? 0xba9465 : wood,0,i!==4);
      if (i===4) drum(g,u-9,v-5,9,19,0xb9c799,h);
    });
  }
  object(ctx, 1480, 2162, 142, 51, g => {
    line(g, P(1490,2172), P(1508,2172,50), 0xad7b51, 6);
    line(g, P(1581,2207), P(1616,2207,19), 0xad7b51, 5);
    plane(g, [{u:1480,v:2162,z:55},{u:1606,v:2162,z:17},{u:1620,v:2213,z:13},{u:1492,v:2213,z:51}], 0xbe8b64);
    for (const [u,v,z,color] of [[1510,2177,47,0xc7827c],[1540,2171,36,green],[1570,2190,25,ivory],[1630,2216,0,0xb7c488]]) {
      box(g,u,v,19,13,5,color,z);
    }
  });
}

function portaloo(g: Graphics, u: number, v: number, broken: boolean) {
  const w=60,d=58,h=132;
  box(g,u,v,w,d,h,blue);
  box(g,u-2,v-2,w+4,d+4,9,ivory,h);
  wallQuad(g,'B',u+w+.6,v+5,v+d-5,3,h-6,0x4a85b8);
  wallQuad(g,'B',u+w+1,v+9,v+d-10,7,h-13,0x67a6cb,1,false);
  wallQuad(g,'A',v+d+.7,u+8,u+w-8,94,117,0xbbddd3,1,false);
  for (const a of [u+18,u+30,u+42]) line(g,P(a,v+d+1,98),P(a,v+d+1,113),0x709ead,2);
  wallQuad(g,'B',u+w+1.4,v+14,v+31,65,84,broken?ivory:0xaacac5,1,false);
  if(broken) {
    line(g,P(u+w+2,v+17,68),P(u+w+2,v+27,80),red,2);
    line(g,P(u+w+2,v+17,80),P(u+w+2,v+27,68),red,2);
  }
  line(g,P(u+w+2,v+41,48),P(u+w+2,v+41,60),navy,3);
}

function foodTruck(ctx: PaintCtx, u:number,v:number, color:number,label:string, trailer = false) {
  object(ctx,u,v,193,105,g => {
    if (trailer) {
      line(g,P(u+126,v+12,17),P(u+178,v+42,15),0x443e39,6);
      line(g,P(u+126,v+80,17),P(u+178,v+42,15),0x443e39,6);
      box(g,u,v,139,84,16,0x56504a,13);
      box(g,u,v,139,84,81,color,29);
      box(g,u-2,v-2,144,88,7,0xd6ad67,110);
      for (const a of [u+31,u+94]) {
        const p=P(a,v+85,16);
        g.ellipse(p.x,p.y,10,13).fill(0x413a36).stroke(ink);
        g.ellipse(p.x,p.y,5,6).fill(0xc4a67c).stroke(fine);
      }
    } else vehicle(g,u,v,'van',color);
    wallQuad(g,'A',v+84.7,u+21,u+111,64,111,0xad7757);
    wallQuad(g,'A',v+85.2,u+30,u+103,70,106,0xefce91,1,false);
    box(g,u+15,v+83,103,11,6,wood,66);
    for(const a of [u+29,u+49,u+72,u+89]) drum(g,a,v+89,5,10,a%2?ivory:red,72);
    for(let i=0;i<7;i++) {
      const a=u+17+15*i;
      plane(g,[{u:a,v:v+83,z:112},{u:a+15,v:v+83,z:112},{u:a+15,v:v+105,z:101},{u:a,v:v+105,z:101}],i%2?ivory:color,false);
    }
  });
  signBoard(ctx,u+14,v+117,167,label,0x62554c,ivory);
}

function services(ctx:PaintCtx) {
  for(let i=0;i<10;i++) {
    const u=213+i%2*9,v=1620+i*70;
    object(ctx,u,v,60,58,g=>portaloo(g,u,v,i===2||i===4||i===5||i===9));
  }
  signBoard(ctx,248,2393,145,'PORTALOOS',blue,ivory);
  signBoard(ctx,221,1857,150,'OUT OF ORDER',red,ivory);
  signBoard(ctx,220,2130,150,'OUT OF ORDER',red,ivory);
  foodTruck(ctx,70,1420,0xe8e0bb,'REFRESHMENT VAN');
  foodTruck(ctx,314,1370,0xd67826,'BURGERS',true);
  for(const u of [335,434]) ctx.structure({u0:u-4,u1:u+4,v0:1580,v1:2310},'v',(g,{from,to})=>rails(g,u,from,u,to,0,44,0xb89170));
  for(const [u,v] of [[390,1692],[417,2180],[600,1536],[521,1590]]) person(ctx,u,v,'marshal',true);
}

function cow(ctx: PaintCtx,u:number,v:number,variant:number) {
  const headSide = variant%2 ? -1 : 1;
  ctx.fixture(ellipseFootprint(u,v,41,32),g=>{
    const p=P(u,v),f=headSide;
    const coat=variant%3===2?0xcb9867:0xe8daaf;
    const patch=variant%3===2?0xb3623f:0x554d49;
    g.ellipse(p.x+6,p.y+1,56,12).fill({color:0x344131,alpha:.23});
    for(const [x,y,b] of [[-24,-5,1],[21,-5,0],[-29,1,0],[29,2,1]]) {
      line(g,{x:p.x+x,y:p.y-36},{x:p.x+x+(b?3:-2),y:p.y+y},0x393637,10);
      line(g,{x:p.x+x,y:p.y-35},{x:p.x+x+(b?3:-2),y:p.y+y-5},shade(coat,.76),5.6);
    }
    g.ellipse(p.x,p.y-45,53,23).fill(coat).stroke(ink);
    for(const [x,y,w,h] of [[-29,-49,13,15],[3,-48,18,17],[26,-38,10,11]]) g.ellipse(p.x+f*x,p.y+y,w,h).fill(patch);
    g.moveTo(p.x-f*44,p.y-49).quadraticCurveTo(p.x-f*64,p.y-32,p.x-f*58,p.y-19).stroke(ink);
    g.ellipse(p.x+f*46,p.y-39,17,19).fill(coat).stroke(ink);
    g.ellipse(p.x+f*57,p.y-28,16,8).fill(0xd88572).stroke(fine);
    g.ellipse(p.x+f*39,p.y-53,11,4).fill(patch).stroke(fine);
    line(g,{x:p.x+f*45,y:p.y-53},{x:p.x+f*48,y:p.y-61},0xf7e1ae,4);
    g.circle(p.x+f*52,p.y-41,2.4).fill(0x322e2d);
    g.circle(p.x+f*63,p.y-28,1.8).fill(patch);
  });
}

function edges(ctx:PaintCtx) {
  const g=ctx.ground.addChild(new Graphics());
  isoFloor(g,1110,-340,1540,768,0x94b564,.92,false);
  for(let i=0;i<210;i++) {
    const p=P(1145+ctx.r()*1460,-320+ctx.r()*752);
    line(g,{x:p.x,y:p.y},{x:p.x-4,y:p.y-5},0xa2bf68);
  }
  for (const [u0,v0,u1,v1] of [[1130,431,1790,439],[1918,431,2590,439],[1130,-282,1138,431],[2582,-282,2590,430]]) {
    const along=u1-u0>v1-v0;
    ctx.structure({u0,v0,u1,v1},along?'u':'v',(h,{from,to})=>{
      if(along) rails(h,from,v0,to,v0,0,48,0xb9964c);
      else rails(h,u0,from,u0,to,0,48,0xb9964c);
    });
  }
  for(const [i,[u,v]] of [[1350,-80],[1545,100],[1722,-180],[1980,75],[2160,222],[2365,-30],
    [1857,558],[2268,1125],[1254,1428],[370,2036]].entries()) cow(ctx,u,v,i);
  for(const [i,[u,v,s]] of [[110,-72,116],[-210,773,94],[-318,1020,104],[-130,1310,104],[-90,1650,64],[-105,1950,98],
    [159,2435,91],[471,2554,94],[723,2672,105],[625,3150,90],[805,3277,104],[1190,3440,94],[1528,3415,97],
    [1923,3170,102],[2220,2910,106],[2771,2420,96],[2854,2010,102],[2825,753,110],[2580,225,87],[2330,-391,120],
    [2100,-434,107],[1840,-437,98],[1484,-428,114],[1197,-372,94]].entries()) {
    tree(ctx,u,v,s,i%2?green:grass,i);
  }
  for(const [i,[u,v,r]] of [[95,2385,35],[-50,1510,45],[183,1470,28],[1010,3270,39],[1360,3350,45],
    [2184,2690,39],[2800,2030,35],[2712,1510,43],[2640,693,40],[840,544,36],[1087,490,40]].entries()) {
    ctx.fixture(ellipseFootprint(u,v,r,r*.72),h=>shrub(h,u,v,r,grass,i%4===0));
  }
  signBoard(ctx,1765,392,135,'KEEP GATE SHUT',red,ivory);
  signBoard(ctx,1440,2555,155,'CAR BOOT ENTRY',blue,ivory);
  signBoard(ctx,1277,2826,147,'FULL. STILL FULL.',red,ivory);
}

function entrance(ctx:PaintCtx) {
  for (const v of [2775,2947]) {
    for(let i=0;i<12;i++) {
      const u=392+i*212+(v===2775?21:0);
      if(visible(u+73,v+44,55)) marketVehicle(ctx,u,v,i%4===0?'van':'hatch',colors[(i+v)%colors.length],false,false);
    }
  }
  for(const [i,v] of [555,880,1140,2209,473,2325,2650,3140].entries()) {
    for(let u=2470+i%2*90;u<3080;u+=218) {
      if(visible(u+73,v+32,57)) marketVehicle(ctx,u,v,i%3===0?'van':'estate',colors[(u+i)%colors.length],false,i%3===0);
    }
  }
  for(const [i,[u,v]] of [[1439,2502],[1586,2526],[1367,2761],[1598,2740],[1670,2282],[920,2921],[2030,2873],[2730,1540]].entries()) {
    object(ctx,u-9,v-9,18,18,g=>{
      box(g,u-8,v-8,16,16,3,mudDark);
      drum(g,u,v,8,14,i%2?0xdc6b28:red,3);
      drum(g,u,v,5,3,ivory,17);
      drum(g,u,v,3,6,red,20);
    });
  }
  for(const [u,v] of [[1530,2480],[1520,2681],[1730,2640],[1290,2670],[2110,2676],[2300,2370],[2026,1375],[1739,589]]) {
    person(ctx,u,v,'marshal',true);
  }
  for(const [u,v] of [[735,2274],[839,2368],[1887,2191],[1989,2279],[1014,621],[1107,626]]) person(ctx,u,v,'child');
}

function crowds(ctx:PaintCtx) {
  for(const v of [1551,1602,1654,1704,1754,1810,1863,1916,1970,2024,2078,2132,2186,2240,2290]) {
    person(ctx,389,v,'queue',true);
    person(ctx,490,v+21,'queue',true);
  }
  for(const v of [1446,1509,1568,2730,2804,2889,2999,3100]) {
    for(let u=225+(v%3)*21;u<2330;u+=67) person(ctx,u,v,'queue',true);
  }
  for(const [u0,v0,u1,v1] of [[478,505,2800,2369],[180,2378,2720,2700],[-136,657,490,1430],
    [423,3090,1845,3300],[2320,548,2990,1880],[280,775,1050,2510],[-265,530,300,1450],[2070,2400,2910,2970],[290,2680,1460,3040],[-116,1481,320,2380],[805,568,2200,765],[2270,1880,2830,2280]]) {
    for(let v=v0;v<v1;v+=96) for(let u=u0;u<u1;u+=96) {
      const a = u + ctx.r()*60, b = v + ctx.r()*58;
      person(ctx,a,b,(u+v)%7===0?'queue':'shop',ctx.r()>.51);
    }
  }
}

function dressing(ctx: PaintCtx) {
  dress(ctx, { colors: [0xe2583e, 0x2f7fa8, 0xf2b632, 0x6a9a4a, 0x8a5cc7], picnics: [[70, 66, 98, 98], [2, 72, 24, 98], [64, 4, 80, 20], [2, 14, 20, 34]], chats: [[64, 76, 98, 98]],
    gags: [[90, 74, 'CAR PARK FULL OF CRAP'], [10, 84, 'HAUNTED DOLL: FREE. PLEASE.'], [80, 90, 'NOT STOLEN. NOT VERY.'], [70, 12, 'EX’S GOLF CLUBS: £1'], [14, 26, 'USED PANTS: NO RETURNS'], [45, 60, 'GENUINE FAKE WATCHES']], stunts: [[86, 84, 'loo'], [16, 92, 'tub'], [74, 80, 'case'], [30, 24, 'bin']], stalls: [[92, 90, 'BURGER? PROBABLY', 'pies'], [10, 94, 'CIDER & BLACKOUT', 'drinks'], [78, 72, 'MYSTERY BOXES', 'boxes']] });
}

export function carBootBlueprint(): SceneBlueprint {
  return {
    id:'car-boot',biome:'car-boot',world,environmentMode:'open',style:{},walkablePolygon:walkable,
    floorZones:[],decor:ground,landmarks:[],props:[edges,vendors,salvage,services,entrance,dressing,crowds],
    shadowTint:()=>0xb08d63,targetTint:0xe6c795,camouflageCount:40,crowdIntensity:0,
    crowdConfig:{minPerSector:0,maxCharacters:820,spacingScale:.8,archetypeWeights:{average:7,stocky:3,elderly:2},heldProps:['carry','phone','coffee']},
    queues:[],rings:[],microStories:[],microStoryCount:0,clusters:{count:0,per:0},strays:0,
    ...supportedHunt('car-boot',{u:1230,v:2461,z:31},[
      {u:585,v:1358,z:61}, {u:2116,v:1760,z:41}, {u:1420,v:1739,z:27},
    ],[
      {u:534,v:2266,z:32}, {u:2050,v:740,z:24}, {u:1436,v:1101,z:54},
    ],0xc1a07b),
  };
}
