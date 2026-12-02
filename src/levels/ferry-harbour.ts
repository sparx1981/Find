import { Graphics } from 'pixi.js';
import { P, shade, unproject, wallQuad } from '../engine/iso';
import type { Footprint } from '../engine/spatial';
import { wallLabel } from './signs';
import {
  box, caseBag, drum, fine, freight, glass, glassPane, gold, ink, ivory, lifebuoy, line,
  navy, pallet, pennant, plane, rails, red, rope, rust, vehicle,
} from './ferry-fittings';
import type { FloorPt, PaintCtx, Rect } from './schema';

export const quayStone = 0xd8cbb0;
export const laneGrey = 0x8c9390;
export const water = 0xa7ccd1;

const edge = [
  { u:-1000, v:1000 }, { u:510, v:1000 }, { u:510, v:480 },
  { u:1380, v:480 }, { u:1380, v:1000 }, { u:5200, v:1000 },
];
export const dockBoundary: Footprint = [...edge, {u:5200,v:5600}, {u:-1000,v:5600}];

const colourBand = 0x50839a;

function scratches(g: Graphics, ctx: PaintCtx, onWater: boolean) {
  const W = ctx.W, H = ctx.H;
  for (let y = 9; y < H; y += 30) for (let x = 15; x < W; x += 55) {
    const px = x + ctx.r() * 48, py = y + ctx.r() * 25;
    if (onWater) {
      const w = 8 + ctx.r() * 34;
      const color = ctx.r() < 0.49 ? 0xc1dedc : 0x82b8c4;
      g.moveTo(px - w / 2, py).bezierCurveTo(px - w * 0.18, py - 4, px + 3, py + 4, px + w / 2, py - 2)
        .stroke({ ...fine, color, alpha: 0.66 });
    } else {
      const q = unproject(px, py);
      const shore = q.u > 510 && q.u < 1380 ? 480 : 1000;
      if (q.v < shore + 18 || (q.v > 2020 && q.v < 3040)) continue;
      line(g, { x:px,y:py }, { x:px+3+ctx.r()*16,y:py+ctx.r()*5 }, 0xb7ac97);
    }
  }
}

export function harbourGround(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  const { W, H } = ctx;
  g.rect(0, 0, W, H).fill(water);
  scratches(g,ctx,true);
  for(let y=12;y<H;y+=107) for(let x=35;x<W;x+=175) {
    const start=x+ctx.r()*110, at=y+ctx.r()*83, w=38+ctx.r()*64;
    g.moveTo(start,at).bezierCurveTo(start+w*.29,at-7,start+w*.61,at+3,start+w,at-3)
      .stroke({...fine,color:ctx.r()<.5?0xd5e7db:0x79abb7,alpha:.72,width:2.7});
    if(ctx.r()<.55) {
      g.moveTo(start+w*.21,at+7).quadraticCurveTo(start+w*.48,at+1,start+w*.69,at+5)
        .stroke({...fine,color:0xe3eddf,alpha:.77});
    }
  }

  // The same outline defines the artwork and where ground actors can stand.
  for (let i=0;i<edge.length-1;i++) {
    const a = edge[i], b = edge[i+1];
    plane(g,[a,b,{...b,z:-71},{...a,z:-71}],0x897e69);
    for (let j=0, n=Math.ceil(Math.hypot(a.u-b.u,a.v-b.v)/72);j<n;j++) {
      const u=a.u+(b.u-a.u)*j/n, v=a.v+(b.v-a.v)*j/n;
      line(g,P(u,v,-6),P(u,v,-69),0x665f56,2);
      if (j%2===0) {
        const p=P(u,v,-72);
        g.moveTo(p.x-28,p.y+6).quadraticCurveTo(p.x-12,p.y-3,p.x+11,p.y+2)
          .quadraticCurveTo(p.x+19,p.y+2,p.x+29,p.y+7).stroke({ ...fine,color:0xe7f0dc,width:3 });
      }
    }
  }

  plane(g,dockBoundary,quayStone);
  // Retaining wall coping, pedestrian strip and painted curb.
  for (const [start,end,at] of [[-1000,510,1000],[510,1380,480],[1380,5200,1000]]) {
    plane(g,[{u:start,v:at},{u:end,v:at},{u:end,v:at+29},{u:start,v:at+29}],0xece1c8);
    for (let u=start+18;u<end-10;u+=84) line(g,P(u,at),P(u,at+29),0x8d8370);
  }
  for (const [fixed, direction] of [[510,1],[1380,-1]]) {
    const inside=fixed+direction*29;
    plane(g,[{u:fixed,v:480},{u:fixed,v:1000},{u:inside,v:1000},{u:inside,v:480}],0xece1c8);
    for (let v=500;v<980;v+=82) line(g,P(fixed,v),P(inside,v),0x8d8370);
  }
  for (const [u,v,w,d,col] of [
    [-650,1920,5000,104,0xcbc9ae], [-580,2024,5000,1012,laneGrey],
    [-580,3036,5000,140,0xc2c4ab], [-580,3176,5000,700,0xa7a796],
    [1470,1030,3950,92,0xbcbda4], [620,560,655,343,0xb3b0a0],
  ]) plane(g,[{u,v},{u:u+w,v},{u:u+w,v:v+d},{u,v:v+d}],col);
  for (let u=-470;u<4420;u+=147) {
    for (const v of [2044,2260,2480,2700,2920,3054]) {
      line(g,P(u,v),P(u+66,v),v===2044||v===3054?gold:0xeee7cd,3);
    }
    for (const v of [1945,3090,3250,3400]) line(g,P(u,v),P(u+120,v),0x8e907c);
    for (const v of [1945,3090,3250]) line(g,P(u,v-11),P(u-11,v+36),0x8e907c);
  }
  for (const u of [810,2450,3140]) {
    for (let v=2065;v<3000;v+=63) {
      plane(g,[{u,v},{u:u+37,v},{u:u+37,v:v+21},{u,v:v+21}],0xd6d5be,false);
    }
  }
  for (const v of [2134,2348,2570,2790,2970]) for (const u of [615,1510,2920,3630]) {
    plane(g,[{u,v:v-17},{u:u+66,v:v-17},{u:u+66,v:v-34},{u:u+108,v},
      {u:u+66,v:v+34},{u:u+66,v:v+17},{u,v:v+17}],0xc9cbb3,false);
  }
  scratches(g,ctx,false);
  // Repair seams and storm drains along the usable lanes.
  for (let u=-420;u<4170;u+=195) {
    const v=2010+ctx.r()*20;
    plane(g,[{u,v},{u:u+38,v},{u:u+38,v:v+14},{u,v:v+14}],0x656b63);
    for (let j=4;j<37;j+=5) line(g,P(u+j,v+1),P(u+j,v+12),0xa8a58f);
  }
}

function layeredHull(g: Graphics, from: number, v: number, length: number, span: number, z: number, color: number, band: number, waterline = -59) {
  const outline = [
    [0,0.5],[.021,.35],[.069,.18],[.15,.058],[.27,0],[.925,0],[.975,.07],[1,.17],
    [1,.83],[.975,.93],[.925,1],[.27,1],[.15,.942],[.069,.82],[.021,.65],
  ];
  const level = (h: number, s: number): FloorPt[] => outline.map(([x,y]) => ({
    u:from+length*(0.5+(x-0.5)*s),v:v+span*(0.5+(y-0.5)*s), z:h,
  }));
  const bottom=level(waterline,0.94), stripe=level(waterline+(z-waterline)*.43,0.985), rim=level(z,1);
  for (let i=7;i<rim.length;i++) {
    const next=(i+1)%rim.length;
    plane(g,[bottom[i],bottom[next],stripe[next],stripe[i]],shade(band,0.84));
    plane(g,[stripe[i],stripe[next],rim[next],rim[i]],shade(color,0.88));
  }
  plane(g,rim,color);
  return rim;
}

function boat(g: Graphics, u: number, v: number, size: number, color: number, sail: boolean) {
  const w=171*size,d=53*size;
  const waterline = P(u+w*0.57,v+d*0.51,-65);
  for(const a of [-1,1]) {
    g.moveTo(waterline.x-35*size,waterline.y+a*20*size)
      .bezierCurveTo(waterline.x+54*size,waterline.y-4,waterline.x+80*size,waterline.y+a*31*size,waterline.x+149*size,waterline.y+a*33*size)
      .stroke({...fine,color:0xe3f1df,width:3});
  }
  const deck=-63+size*15;
  layeredHull(g,u,v,w,d,deck,ivory,color,-65);
  box(g,u+w*.29,v+d*.18,w*.44,d*.66,22*size,color,deck);
  for(const x of [.10,.8,.9]) line(g,P(u+w*x,v+d*.25,deck+.4),P(u+w*x,v+d*.74,deck+.4),ivory);
  if (sail) {
    const mast = P(u+w*.5,v+d*.51,deck+103*size);
    const foot = P(u+w*.5,v+d*.51,deck+14*size);
    const clew = P(u+w*.87,v+d*.51,deck+24*size);
    line(g,mast,foot,navy,3);
    g.moveTo(mast.x,mast.y).quadraticCurveTo(mast.x+6*size,mast.y+41*size,clew.x,clew.y)
      .lineTo(foot.x,foot.y-12*size).closePath().fill(ivory).stroke(ink);
  } else {
    const at=v+d*.79;
    glassPane(g,u+w*.35,at,w*.23,deck+5*size,12*size);
    drum(g,u+w*.63,v+d*.52,3*size,28*size,navy,deck+22*size);
    rails(g,u+w*.73,at,u+w*.96,at,deck,15*size);
    lifebuoy(g,u+w*.68,at,deck+11*size,6*size);
  }
}

export function channelFerry(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  for (const [u,v,s,c,m] of [
    [274,102,.93,red,false],[675,207,1.12,0x568f94,true],[1110,73,.88,0x4f8584,false],
    [1775,88,1.02,0xb67757,true],[2705,698,1.18,red,false],
    [2834,887,1.05,0x518591,true],[225,426,.86,gold,false],
  ] as const) boat(g,u,v,s,c,m);
  for(const [bu,bv,color] of [[452,377,red],[984,329,gold],[1545,728,red],[2940,860,gold],[1655,203,red]]) {
    drum(g,bu,bv,14,8,navy,-63);
    drum(g,bu,bv,10,22,color,-55);
    drum(g,bu,bv,9,7,ivory,-46);
    drum(g,bu,bv,3,7,navy,-30);
    const p=P(bu,bv,-65);
    g.ellipse(p.x,p.y,23,9).stroke({...fine,color:0xe4eddf,width:2});
  }

  const u=1380,v=265, length=1262, span=456, deck=108;
  const outline=layeredHull(g,u,v,length,span,deck,ivory,colourBand);
  for (let i=0;i<outline.length-1;i++) {
    const a=outline[i],b=outline[i+1];
    if (i===10) continue;
    rails(g,a.u,a.v,b.u,b.v,deck,34);
  }
  rails(g,1700,v+span,2320,v+span,deck,34);
  rails(g,2509,v+span,u+length*.925,v+span,deck,34);
  for (let a=1670;a<2580;a+=33) {
    const p=P(a,v+span+0.4,15);
    g.roundRect(p.x-6,p.y-4,12,8,3).fill(navy).stroke(fine);
  }
  wallLabel(ctx.overlay,'M.V. TOMORROW','A',v+span+1,1790,2310,58,43,navy);

  const near=668;
  box(g,1590,324,727,near-324,84,0xe5dcc3,deck);
  wallQuad(g,'A',near+.7,1594,2312,126,146,colourBand,1,false);
  for(let a=1604;a<=2260;a+=44) glassPane(g,a,near+1,34,150,29);
  box(g,1622,346,526,294,57,ivory,190);
  wallQuad(g,'A',641,1626,2142,196,207,colourBand,1,false);
  for(let a=1640;a<2110;a+=47) glassPane(g,a,641,38,209,28);
  for(let a=373;a<621;a+=44) {
    wallQuad(g,'B',2149,a,a+33,210,237,navy);
    wallQuad(g,'B',2150,a+3,a+30,213,234,glass,1,false);
  }
  box(g,1605,328,568,329,10,0x9dadab,247);
  rails(g,1612,650,2160,650,257,29);
  for (const [a,b] of [[1665,414],[2060,428],[1900,374],[2130,523]]) {
    box(g,a,b,41,47,9,0xc4ccc0,257);
    for(let t=6;t<=40;t+=8) line(g,P(a+t,b+2,266.5),P(a+t,b+42,266.5),navy);
  }
  box(g,1715,402,130,91,90,red,257);
  box(g,1707,395,146,105,13,navy,347);
  for(const a of [1740,1781,1820]) drum(g,a,447,10,18,0x535d59,360);
  wallQuad(g,'A',494,1740,1816,282,318,ivory);
  wallLabel(ctx.overlay,'T','A',495,1740,1816,299,31,navy);
  drum(g,2024,527,8,122,0x6f8385,257);
  line(g,P(1981,527,343),P(2067,527,343),navy,4);
  line(g,P(2009,537,357),P(2041,512,357),navy,3);
  pennant(g,2024,527,371,red);
  for(const a of [1680,1995,2200]) {
    // Davit, launch and lashings.
    for(const offset of [0,86]) {
      line(g,P(a+offset,650,190),P(a+offset,650,238),navy,4);
      line(g,P(a+offset,650,238),P(a+offset,683,233),navy,4);
    }
    plane(g,[{u:a-10,v:652,z:196},{u:a-3,v:686,z:196},{u:a+96,v:686,z:196},
      {u:a+105,v:670,z:203},{u:a+89,v:650,z:203}],gold);
    for(const offset of [6,25,45,65,84]) line(g,P(a+offset,657,202),P(a+offset,682,200),rust);
  }
  for(const a of [1590,2295,2570]) lifebuoy(g,a,719,132);
  for(const a of [2326,2452,2514]) {
    for(let b=454;b<663;b+=31) line(g,P(a,b,deck+.8),P(a,b+19,deck+.8),gold,3);
  }

  // Rounded safety gear and tied-down crates break up the working deck.
  for(const [a,b,c] of [[2324,500,0x739998],[2490,454,red],[2508,635,0xb69862],[2370,663,0x879686]]) {
    box(g,a,b,40,34,19,c,deck);
    for(const du of [7,28]) box(g,a+du,b+1,5,32,2,ivory,deck+19);
  }
  for(const [a,b] of [[2367,549],[2440,622],[2525,520],[1522,462]]) {
    const p=P(a,b,deck+2);
    for(let i=0;i<3;i++) g.ellipse(p.x+i,p.y-i*.5,16+i*2,7+i*1.5).stroke({...fine,color:0xa99263,width:2.2});
  }
  for(const [a,b] of [[2534,595],[2308,676],[1505,475]]) caseBag(g,a,b,ivory,false,deck);
  for (const [a,b] of [[1540,477],[2540,549]]) {
    box(g,a,b,33,53,7,0xa09e8c,deck);
    for(let i=6;i<46;i+=7) line(g,P(a+4,b+i,deck+7.5),P(a+30,b+i,deck+7.5),navy);
  }

  const ramp = [{u:2335,v:717,z:108},{u:2507,v:717,z:108},{u:2507,v:1084},{u:2335,v:1084}];
  plane(g,ramp,0x8b9290);
  for(let a=2349;a<2507;a+=18) line(g,P(a,725,106),P(a,1080,.5),0xb4b4a2);
  for(const a of [2339,2503]) {
    for(let b=726;b<1090;b+=32) {
      const h=(1084-b)/367*108;
      line(g,P(a,b,h),P(a,b,h+28),navy,3);
    }
    line(g,P(a,720,137),P(a,1084,28),navy,2.7);
  }
  rope(g,P(1610,719,104),P(1610,1041,30),80);
  rope(g,P(2572,709,103),P(2649,1041,30),89);
  for (const [a,b] of [[2400,550],[2500,630],[2245,505],[2305,576]]) {
    const p=P(a,b,deck);
    if (!ctx.clear(p.x,p.y-45,35)) continue;
    ctx.supportedChar(p.x,p.y, { ...ctx.director.next(p.x,p.y,{poses:['stand','lean'],scale:0.84}),noShadow:true }, a+b);
  }
}

export function cargoPier(ctx: PaintCtx) {
  const stack = (u:number,v:number,w:number,c:number,upper?:number) => ctx.fixture({u0:u,v0:v,u1:u+w,v1:v+99},g => {
    freight(g,u,v,w,c);
    if(upper!==undefined) freight(g,u+4,v+2,w-9,upper,102);
  });
  stack(554,528,218,0x73989b,gold);
  stack(809,528,218,0x797a65);
  stack(1031,655,222,rust,0x709e9b);
  for(const [u,v,c] of [[562,780,red],[689,777,0x97a583],[1133,905,gold],[1200,806,0xa2a175]]) {
    ctx.fixture({u0:u,v0:v,u1:u+68,v1:v+58},g=>pallet(g,u,v,c));
  }
  const van={u0:498,v0:1070,u1:691,v1:1154};
  ctx.fixture(van,g=>vehicle(g,van.u0,van.v0,'van',0x648b8a));

  const crane: Rect={u0:887,v0:794,u1:1045,v1:958};
  ctx.fixture(crane,g=>{
    const color=0xd8a14c;
    const top=330;
    for(const x of [crane.u0,crane.u1-18]) for(const y of [crane.v0,crane.v1-18]) {
      box(g,x-4,y-4,28,28,18,0x777362);
      box(g,x,y,18,18,top,color,18);
    }
    for(const v of [crane.v0+9,crane.v1-9]) {
      line(g,P(crane.u0+8,v,124),P(crane.u1-9,v,275),navy,7);
      line(g,P(crane.u1-9,v,124),P(crane.u0+8,v,275),navy,7);
    }
    box(g,crane.u0-18,crane.v0-12,203,191,23,color,top+17);
    box(g,crane.u0+77,crane.v0+117,75,65,58,ivory,top+39);
    glassPane(g,crane.u0+84,crane.v0+183,52,top+54,34);
    box(g,crane.u0-12,crane.v0+56,353,29,24,color,top+51);
    for(let a=crane.u0;a<crane.u0+310;a+=38) {
      line(g,P(a,crane.v0+85,top+75),P(a+32,crane.v0+85,top+52),navy,2.5);
    }
    const hoist = crane.u0+312;
    line(g,P(hoist,crane.v0+75,top+50),P(hoist,crane.v0+75,119),navy,2.5);
    drum(g,hoist,crane.v0+75,8,16,navy,112);
    for(let z=36;z<308;z+=18) line(g,P(crane.u0-13,crane.v1+1,z),P(crane.u0+11,crane.v1+1,z),navy,2);
  });
}

export function harbourEdge(ctx: PaintCtx) {
  for(const u of [70,370,1515,1800,2110,2650,2900,3180,3480]) {
    ctx.fixture({u0:u-13,v0:1024,u1:u+13,v1:1052},g=>{
      drum(g,u,1040,14,7,navy);
      drum(g,u,1040,9,25,gold,7);
      drum(g,u,1040,13,6,gold,31);
    });
  }
  for(const u of [300,889,1470,2220,2840,3540]) {
    ctx.fixture({u0:u-10,v0:1918,u1:u+10,v1:1942},g=>{
      drum(g,u,1930,9,33,navy);
      drum(g,u,1930,9,9,ivory,21);
    });
  }
  for(const [start,end] of [[-260,430],[1465,2188],[2687,3530]]) {
    const v=1030;
    ctx.structure({u0:start,v0:v-5,u1:end,v1:v+5},'u',(g,{from,to})=>rails(g,from,v,to,v,0,48,0x79887e));
  }
}
