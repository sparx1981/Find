import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, shade, unproject, wallQuad } from '../engine/iso';
import { seeded } from '../engine/common';
import { rectangleFootprint } from '../engine/spatial';
import type { CharacterExpression, PoseKind } from '../engine/characters/director';
import { box, caseBag, drum, fine, glass, glassPane, gold, ink, ivory, lamp, lifebuoy, line, navy,
  pallet, plane, red, rope, rust, vehicle, vehicleSize, type Vehicle } from './iso-fittings';
import { cargoPier, channelFerry, dockBoundary, harbourEdge, harbourGround, laneGrey, quayStone } from './ferry-harbour';
import { dress } from './venue-dressing';
import type { PaintCtx, SceneBlueprint } from './schema';
import { seatGuest } from './seating';
import { wallLabel } from './signs';

const world = { width:4096, height:2732 };
const terminal = { u0:310, v0:1195, u1:1295, v1:1885 };
const roomGreen = 0xb8d5a1;
const aqua = 0x6ebcba;
const cedar = 0xd8933a;
const colors = [0x84c4c0,0xd54529,0xeba72a,0x9d7bc7,0xc8c863,0xe0d3a2,0x4999bc,0xd17343];

const cover = { u:2555, v:1438, z:31 };
const coverCase = { u0:2545,v0:1459,u1:2588,v1:1479 };
const ticketSide = {u:802,v:1336};
const utility = {u:1742,v:1090};
const picnic = {u:2940,v:1665};
const lostProperty = {u:1138,v:1768};
const loadingV = 2380;
const roofRack = {u:2224,v:loadingV+28};
const canonical = [
  {u:519,v:1520,z:73}, {u:2390,v:589,z:139}, {u:lostProperty.u+27,v:lostProperty.v+20,z:74},
] as const;
const alternate = [
  {u:594,v:803,z:68}, {u:utility.u+27,v:utility.v+20,z:70}, {u:roofRack.u,v:roofRack.v,z:128},
] as const;

function visibleFloor(ctx: PaintCtx, u: number, v: number) {
  const p=P(u,v);
  return p.x>44 && p.y>228 && p.x<ctx.W-44 && p.y<ctx.H-35 && ctx.isWalkable(u,v);
}

function passenger(ctx: PaintCtx, u: number, v: number, pose: PoseKind, expression: CharacterExpression, flip?: boolean) {
  const p=P(u,v);
  if (!visibleFloor(ctx,u,v) || !ctx.clear(p.x,p.y-48,46)) return;
  ctx.crowdChar(p.x,p.y,{poses:[pose],modes:pose==='walkAway'?['B']:['P','F'],expression,flip});
}

function bench(ctx: PaintCtx, u: number, v: number, color: number, occupied: readonly number[] = []) {
  const w=150,d=45,h=36;
  ctx.fixture({u0:u,v0:v,u1:u+w,v1:v+d},g=>{
    for(const at of [11,134]) for(const side of [5,36]) box(g,u+at,v+side,7,7,h,navy);
    box(g,u,v,w,d,5,color,h-5);
    box(g,u,v,w,7,31,shade(color,0.89),h);
    for(const at of [49,100]) {
      line(g,P(u+at,v+8,h+.5),P(u+at,v+d,h+.5),navy);
      line(g,P(u+at,v+8,h),P(u+at,v+8,64),navy);
    }
    for (const at of [4,143]) line(g,P(u+at,v+9,62),P(u+at,v+43,57),navy,4);
  });
  for(const at of occupied) seatGuest(ctx,u+at,v+27,h,'left',depth(u+at,v+d)+0.1);
}

function caféTable(ctx: PaintCtx, u: number, v: number, ring: number) {
  ctx.fixture({u0:u-49,v0:v-51,u1:u+49,v1:v+51},g=>{
    drum(g,u,v,26,7,navy);
    drum(g,u,v,8,53,navy,7);
    drum(g,u,v,48,8,cedar,59);
    for(const [du,dv,offset] of [[-19,10,0],[20,-12,1],[18,14,2]]) {
      drum(g,u+du,v+dv,9,3,ivory,67);
      drum(g,u+du,v+dv,5,10,(du<0?red:gold),70);
      drum(g,u+du,v+dv,4,1,0x604338,80);
      if((ring+offset)%2===0) box(g,u+du+4,v+dv+4,14,12,3,ivory,67);
    }
  });
}

function backWall(ctx: PaintCtx, g: Graphics) {
  const {u0,v0,u1,v1}=terminal;
  for(const [at,start,end,color] of [[v0,u0,u1,0xf0dfb3]]) {
    wallQuad(g,'A',at,start,end,0,196,color);
    wallQuad(g,'A',at+0.4,start,end,0,48,0x7ebcaf);
    for(let u=start+30;u<end-100;u+=129) glassPane(g,u,at+0.8,100,74,98);
    for(let u=start+13;u<end-25;u+=62) line(g,P(u,at+1,8),P(u,at+1,43),0xc6cea1);
    box(g,start,at-11,end-start,19,12,0xf6e2b6,196);
  }
  wallQuad(g,'B',u0,v0,v1,0,192,0xeacf96);
  wallQuad(g,'B',u0+0.6,v0,v1,0,48,0x87b7a2);
  for(let v=v0+34;v<v1-91;v+=119) {
    wallQuad(g,'B',u0+0.8,v,v+86,73,161,navy);
    wallQuad(g,'B',u0+1.3,v+4,v+82,77,157,glass,1,false);
    line(g,P(u0+1.8,v+12,77),P(u0+1.8,v+27,156),ivory);
    line(g,P(u0+1.8,v+39,77),P(u0+1.8,v+56,156),ivory);
  }
  box(g,u0-11,v0,19,v1-v0,12,0xf6e2b6,192);
  ctx.obstacle(rectangleFootprint({u0:u0-11,v0,u1:u0+13,v1}));
  ctx.obstacle(rectangleFootprint({u0,v0:v0-11,u1,v1:v0+13}));
}

function terminalRooms(ctx: PaintCtx) {
  const g=ctx.ground.addChild(new Graphics());
  for(const [a,b,color] of [[310,690,roomGreen],[690,990,0xdece8d],[990,1295,0xebc586]]) {
    isoFloor(g,a,1195,b-a,690,color);
    for(let u=a+13;u<b-13;u+=37) {
      line(g,P(u,1206),P(u,1878),shade(color,.77));
      for(let v=1250+u%58;v<1870;v+=92) line(g,P(u,v),P(Math.min(b,u+36),v),shade(color,.75));
    }
  }
  backWall(ctx,g);
  for(const u of [690,990]) {
    ctx.structure({u0:u-4,v0:1195,u1:u+10,v1:1455},'v',(part,{from,to})=>{
      box(part,u-4,from,14,to-from,35,0xeacf99);
      box(part,u-3,from,12,to-from,4,aqua,35);
    });
  }
  for(const u of [337,666,984,1268]) {
    ctx.fixture({u0:u,v0:1862,u1:u+23,v1:1885},part=>{
      box(part,u,1862,23,23,168,0xcfcc8e);
      box(part,u-5,1857,33,33,12,navy,164);
      box(part,u-3,1859,29,29,14,0xc6c39d);
    });
  }
  for(const [u,v,visitors] of [[420,1370,[30,122]],[420,1498,[25]],[444,1630,[26,116]],[430,1741,[118]]] as const) {
    bench(ctx,u,v,0x5bb5c3,visitors);
  }
  // Luggage on the empty middle seat belongs to the passenger at the aisle.
  ctx.fixture({u0:495,v0:1498,u1:544,v1:1530},part=>caseBag(part,498,1501,gold,false,36));
  ctx.fixture({u0:375,v0:1798,u1:417,v1:1845},part=>{
    box(part,375,1798,42,47,91,0x83bca4);
    glassPane(part,379,1845.5,32,44,37);
    for(const du of [7,15,23,31]) drum(part,375+du,1838,3,5,gold,57);
  });

  const counter=(u:number,v:number,w:number,label:string,color:number)=>{
    ctx.structure({u0:u,v0:v,u1:u+w,v1:v+70},'u',(part,{from,to,index})=>{
      box(part,from,v,to-from,70,63,color);
      box(part,from,v-3,to-from,76,7,ivory,63);
      if(index%2===0) {
        const at=(from+to)/2;
        drum(part,at,v+61,5,12,ivory,70);
        box(part,at-12,v+11,22,24,6,navy,70);
      }
    });
    box(g,u,v-3,w,13,41,navy,153);
    for(const at of [u+6,u+w-14]) box(g,at,v-3,8,12,147,aqua);
    wallLabel(ctx.overlay,label,'A',v+10,u+3,u+w-3,174,23,ivory);
  };
  counter(735,1240,211,'TICKETS & REFUNDS',0xc6c082);
  counter(1030,1247,231,'THE LAST CUP',0xc06e4a);
  ctx.fixture({u0:1111,v0:1335,u1:1225,v1:1405},part=>{
    box(part,1111,1335,114,70,49,0xd68547);
    for(const a of [1119,1152,1181]) {
      drum(part,a,1382,10,6,ivory,49);
      drum(part,a,1382,6,8,0xcb7025,55);
    }
    wallQuad(part,'A',1405.6,1121,1215,19,36,glass);
  });
  for(const [i,[u,v]] of [[1125,1487],[1192,1647],[1047,1752]].entries()) {
    caféTable(ctx,u,v,i);
    bench(ctx,u-80,v+97,i%2?red:aqua,[45]);
  }

  // Window-sized noticeboards and route diagrams on the terminal wall.
  for(const [a,b] of [[344,450],[1103,1223]]) {
    wallQuad(g,'A',1197,a,b,100,161,navy);
    wallQuad(g,'A',1197.5,a+5,b-5,105,156,ivory);
    for(let q=a+12;q<b-18;q+=17) {
      line(g,P(q,1198,129),P(q+12,1198,139),rust,2);
      drum(g,q,1199,2.5,3,navy,129);
    }
    line(g,P(a+8,1198,146),P(b-8,1198,146),aqua,3);
  }
  const paper=P(ticketSide.u,ticketSide.v,0.5);
  g.moveTo(paper.x-14,paper.y-8)
    .bezierCurveTo(paper.x+31,paper.y+54,paper.x+89,paper.y-5,paper.x+58,paper.y-6)
    .bezierCurveTo(paper.x+26,paper.y-6,paper.x+56,paper.y+25,paper.x+108,paper.y+38)
    .stroke({ ...ink,width:12 });
  g.moveTo(paper.x-14,paper.y-8)
    .bezierCurveTo(paper.x+31,paper.y+54,paper.x+89,paper.y-5,paper.x+58,paper.y-6)
    .bezierCurveTo(paper.x+26,paper.y-6,paper.x+56,paper.y+25,paper.x+108,paper.y+38)
    .stroke({ ...fine,color:ivory,width:8 });
  for(let x=paper.x+12;x<paper.x+42;x+=6) line(g,{x,y:paper.y+15},{x:x+3,y:paper.y+11},navy);
}

function baggageScenes(ctx: PaintCtx) {
  const {u,v}=lostProperty;
  ctx.fixture({u0:u,v0:v,u1:u+122,v1:v+61},g=>{
    for(const a of [u+6,u+108]) for(const b of [v+4,v+50]) box(g,a,b,8,8,43,navy);
    box(g,u,v,122,61,5,cedar,42);
    caseBag(g,u+5,v+5,ivory,false,47);
    caseBag(g,u+50,v+9,red,true,47);
    caseBag(g,u+69,v+30,gold,false,47);
    wallQuad(g,'A',v+61.5,u+3,u+119,23,43,navy);
  });
  wallLabel(ctx.overlay,'LOST PROPERTY','A',v+62,u+4,u+119,33,13,ivory);

  ctx.fixture({u0:utility.u,v0:utility.v,u1:utility.u+55,v1:utility.v+43},g=>{
    box(g,utility.u,utility.v,55,43,48,0xa2c2a0);
    box(g,utility.u-2,utility.v-2,59,47,6,0xe0ac51,48);
    wallQuad(g,'A',utility.v+43.5,utility.u+10,utility.u+43,10,32,navy);
    for(let a=13;a<42;a+=4) line(g,P(utility.u+a,utility.v+44,14),P(utility.u+a,utility.v+44,28),ivory);
  });

  for(const [u,v,w,color] of [[1580,1370,99,0x6db6a6],[2060,1510,123,rust],[2630,1408,95,0x92bba7],
    [2140,1710,109,0xd18c32],[1415,1690,98,0x8ac4b3]]) {
    ctx.fixture({u0:u,v0:v,u1:u+w,v1:v+64},g=>{
      box(g,u,v,w,64,8,navy,10);
      for(const a of [u+9,u+w-15]) for(const b of [v+7,v+54]) drum(g,a,b,6,11,navy);
      for(const a of [u+6,u+w-12]) box(g,a,v+6,6,7,63,navy,14);
      line(g,P(u+9,v+11,74),P(u+w-9,v+11,74),navy,3);
      caseBag(g,u+5,v+13,color,false,18);
      caseBag(g,u+w-48,v+27,gold,false,18);
      if(w>100) caseBag(g,u+38,v+4,ivory,true,37);
    });
  }
}

function departureBoard(ctx: PaintCtx, u: number, v: number) {
  ctx.fixture({u0:u,v0:v,u1:u+238,v1:v+41},g=>{
    for(const a of [u+20,u+206]) {
      box(g,a-7,v,27,41,16,aqua);
      box(g,a,v+12,12,16,194,navy,16);
    }
    box(g,u,v+9,238,22,127,0xcbc794,111);
    const at=v+31.5;
    for(const [lo,hi,c] of [[119,228,navy],[194,229,0x244656],[171,190,0x543f35]]) {
      wallQuad(g,'A',at,u+8,u+229,lo,hi,c,1,false);
    }
    const p=P(u+115,v+23,259);
    g.circle(p.x,p.y,33).fill(navy).stroke(ink).circle(p.x,p.y,28).fill(ivory).stroke(fine);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      line(g,{x:p.x+Math.cos(a)*23,y:p.y+Math.sin(a)*23},{x:p.x+Math.cos(a)*26,y:p.y+Math.sin(a)*26},navy,2);
    }
    line(g,p,{x:p.x+14,y:p.y+9},navy,2.8);
    line(g,p,{x:p.x-1,y:p.y-17},rust,2.8);
  });
  wallLabel(ctx.overlay,'DELAYED','A',v+32,u+10,u+228,210,31,0xff572e);
  wallLabel(ctx.overlay,'NEXT UPDATE','A',v+32,u+10,u+228,181,18,gold);
  wallLabel(ctx.overlay,'IN FIVE MINUTES','A',v+32,u+10,u+228,149,22,ivory);
}

function queueBelts(ctx: PaintCtx) {
  const entries: [number, number, number, number][] = [
    [1360,1178,1847,1178],[1514,1310,1870,1310],[1480,1490,1945,1490],
    [1834,1180,1834,1300],[1514,1320,1514,1480],[2210,1135,2410,1135],
  ];
  for (const [u,v,a,b] of entries) {
    const along = v===b;
    const shape = along ? {u0:u,v0:v-5,u1:a,v1:v+5} : {u0:u-5,v0:v,u1:u+5,v1:b};
    ctx.structure(shape,along?'u':'v',(g,{from,to})=>{
      const at = along ? P(from,v,46) : P(u,from,46);
      const end = along ? P(to,v,46) : P(u,to,46);
      // Use a filled belt strip so the subdivided rails share exact ends.
      g.poly([at.x,at.y-2,end.x,end.y-2,end.x,end.y+2,at.x,at.y+2]).fill(rust);
      const stride = Math.ceil(from/93)*93;
      if(stride < to) {
        const [x,y] = along ? [stride,v] : [u,stride];
        drum(g,x,y,8,5,navy);
        drum(g,x,y,3,44,navy,4);
      }
    });
  }
}

function vehicleHolding(ctx: PaintCtx) {
  const fleet: readonly Vehicle[] = ['hatch','estate','hatch','camper','estate','hatch','van','estate','hatch','bus','hatch'];
  for(const [row,v] of [2104,loadingV,2542,2752,2940].entries()) {
    let u=165+row*81;
    for (let i=0;u<4060;i++) {
      const kind=fleet[(i*3+row*2)%fleet.length];
      const [length]=vehicleSize[kind];
      const open=(row===0 && i%5===3) || (row===3 && (i===2||i===7));
      const rackClearance=row!==1 || u+length<2144 || u>2383;
      if(!open && rackClearance) fitVehicle(ctx,u,v+i%3*8,kind,colors[(i+row*3)%colors.length],i%5===0);
      u+=length+58+(i%3)*23;
    }
  }
  fitVehicle(ctx,2172,loadingV,'estate',0x8bb7c2,true);
  for(const u of [1180,1870,2590,3290,3700]) {
    ctx.fixture({u0:u,v0:3062,u1:u+28,v1:3090},g=>lamp(g,u+14,3077,183));
  }
  for(const u of [457,1290,1970,2660,3420]) {
    const v=2005;
    ctx.fixture({u0:u,v0:v,u1:u+39,v1:v+25},g=>{
      for(const a of [u+2,u+36]) {
        drum(g,a,v+6,8,4,navy);
        drum(g,a,v+6,3,44,navy,4);
      }
      rope(g,P(u+2,v+6,41),P(u+36,v+6,41),7,ivory);
    });
  }
}

function fitVehicle(ctx: PaintCtx, u: number, v: number, kind: Vehicle, color: number, load: boolean) {
  const [w,d]=vehicleSize[kind];
  const p=P(u+w/2,v+d/2);
  if(p.x<-180 || p.x>ctx.W+180 || p.y>ctx.H+120) return;
  ctx.fixture({u0:u,v0:v,u1:u+w,v1:v+d},g=>{
    isoFloor(g,u+8,v+7,w,d,0x8faba8,0.48,false);
    vehicle(g,u,v,kind,color,load);
  });
}

function tent(ctx: PaintCtx, u: number, v: number, w: number, d: number, color: number) {
  ctx.fixture({u0:u,v0:v,u1:u+w,v1:v+d},g=>{
    const h=w*0.57;
    const peak=u+w*.5, far=v+d;
    plane(g,[{u,v},{u:peak,v,z:h},{u:peak,v:far,z:h},{u,v:far}],shade(color,1.05));
    plane(g,[{u:peak,v,z:h},{u:u+w,v},{u:u+w,v:far},{u:peak,v:far,z:h}],shade(color,.8));
    plane(g,[{u,v:far},{u:u+w,v:far},{u:peak,v:far,z:h}],color);
    const mouth=far+.6;
    plane(g,[{u:u+w*.24,v:mouth},{u:u+w*.75,v:mouth},{u:peak,v:mouth,z:h*.78}],0x625e50);
    plane(g,[{u:peak,v:mouth+.7,z:h*.78},{u:peak,v:mouth+.7},{u:u+w*.77,v:mouth+.7}],shade(color,1.17));
    for(const [a,b,to] of [[u,v+2,u-25],[u+w,far,u+w+24]]) rope(g,P(a,b,17),P(to,b+11),3);
    line(g,P(u,far+.7,3),P(u+w,far+.7,3),ivory);
  });
}

function overnight(ctx: PaintCtx) {
  const {u,v}=picnic;
  const floor=ctx.ground.addChild(new Graphics());
  for(const [x,y,w,d] of [[2744,1499,474,310],[2790,1818,200,64]]) {
    isoFloor(floor,x,y,w,d,0xd6d59c,0.83);
    for(let a=x+16;a<x+w-7;a+=37) for(let b=y+20;b<y+d-10;b+=39) {
      line(floor,P(a,b),P(a+11,b+3),0xb9c58d);
      line(floor,P(a+4,b),P(a+6,b-6),0xb9c58d);
    }
  }
  tent(ctx,2770,1520,115,102,0xc8a635);
  tent(ctx,2968,1511,158,113,red);
  tent(ctx,3076,1690,112,104,aqua);
  tent(ctx,2615,1637,108,100,0xa3bc6d);
  caféTable(ctx,u,v,2);
  bench(ctx,2830,1740,cedar,[77]);
  for(const [a,b,c] of [[2801,1662,gold],[3020,1668,ivory],[3006,1856,rust],[2676,1789,aqua]]) {
    ctx.fixture({u0:a,v0:b,u1:a+43,v1:b+34},g=>caseBag(g,a,b,c));
  }
  const attach=(a:number,b:number)=>P(a,b,124);
  const p=attach(2952,1629),q=attach(3145,1629);
  ctx.fixture({u0:2948,v0:1622,u1:3150,v1:1630},g=>{
    for(const a of [2952,3145]) {
      line(g,P(a,1629),attach(a,1629),navy,3.5);
      drum(g,a,1629,6,6,navy);
    }
    rope(g,p,q,15);
    for(let i=1;i<=7;i++) {
      const s=i/8,x=p.x+(q.x-p.x)*s,y=p.y+(q.y-p.y)*s+27*s*(1-s);
      g.poly([x-6,y,x+7,y+6,x-4,y+21]).fill(i%3===0?red:i%3===1?ivory:gold).stroke(fine);
    }
    wallQuad(g,'A',1630,2970,3126,78,108,ivory);
  });
  wallLabel(ctx.overlay,'HONEYMOON SUITE','A',1631,2970,3126,92,15,navy);
}

function snackHut(ctx: PaintCtx) {
  const u=1590,v=3185,w=202,d=103,h=126;
  ctx.structure({u0:u,v0:v,u1:u+w,v1:v+d},'u',(g,{from,to})=>{
    box(g,from,v,to-from,d,h,0xe1912d);
    box(g,from,v-5,to-from,d+11,10,0xd3ddb1,h);
    box(g,from,v+d-7,to-from,22,10,navy,49);
  });
  ctx.prop(depth(u+w,v+d)+1,g=>{
    wallQuad(g,'A',v+d+1,u+12,u+w-12,60,109,navy);
    for(const a of [u+34,u+65,u+99,u+130,u+161]) {
      drum(g,a,v+d+10,7,15,a%2?red:gold,59);
      drum(g,a,v+d+10,8,3,ivory,72);
    }
    wallQuad(g,'A',v+d+1,u+12,u+w-12,128,153,ivory);
  });
  wallLabel(ctx.overlay,'CHIPS • NO CHANGE','A',v+d+2,u+14,u+w-14,141,19,navy);
  for (const [a,b] of [[1775,3340],[1890,3300]]) caféTable(ctx,a,b,1);
}

function serviceYard(ctx: PaintCtx) {
  const ground=ctx.ground.addChild(new Graphics());
  const u=-455,v=1175,w=393,d=172,roof=164;
  isoFloor(ground,-770,1114,1011,630,0xdcd1a4);
  isoFloor(ground,-729,1148,982,330,0xe0c47b);
  for(const b of [1515,1645,1750]) for(let a=-765;a<191;a+=95) {
    line(ground,P(a,b),P(a+81,b),0xc9b789);
    line(ground,P(a,b-28),P(a-7,b+22),0xc7b785);
  }
  ctx.structure({u0:u,v0:v,u1:u+w,v1:v+d},'u',(g,{from,to})=>{
    box(g,from,v,to-from,d,roof,0xd1b87b);
    box(g,from,v-9,to-from,d+17,14,0x81bfb6,roof);
    for(let b=v+8;b<v+d;b+=18) line(g,P(from,b,roof+14.5),P(to,b,roof+14.5),0x6caba2);
  });
  ctx.prop(depth(u+w,v+d)+1,g=>{
    for(const [from,to] of [[u+21,u+155],[u+176,u+300]]) {
      wallQuad(g,'A',v+d+1,from,to,4,113,0xaf9e78);
      for(let i=11;i<112;i+=11) line(g,P(from+3,v+d+2,i),P(to-3,v+d+2,i),ivory);
    }
    wallQuad(g,'A',v+d+1,u+31,u+284,124,146,ivory);
    glassPane(g,u+319,v+d+0.8,52,65,47);
  });
  wallLabel(ctx.overlay,'HARBOUR WORKSHOP','A',v+d+1.5,u+31,u+284,135,20,navy);
  fitVehicle(ctx,-384,1484,'van',0xd84e27,false);
  fitVehicle(ctx,-112,1676,'estate',0xcbba54,false);
  for(const [a,b,c] of [[-547,1405,0xb8c97b],[-528,1537,red],[-105,1477,red],[16,1418,0x7cc4aa],[53,1260,gold],[125,1498,0xd58043],[208,1623,0xb4c894]]) {
    ctx.fixture({u0:a,v0:b,u1:a+68,v1:b+58},g=>pallet(g,a,b,c));
  }
  for(const a of [-545,-55,230]) ctx.fixture({u0:a-7,v0:1706,u1:a+7,v1:1720},g=>lamp(g,a,1713,175));
}

function roadsideWaiting(ctx: PaintCtx) {
  const g=ctx.ground.addChild(new Graphics());
  for(const [u,v,w,d] of [[951,3448,750,321],[1975,3502,470,245],[2500,3240,654,234]]) {
    isoFloor(g,u,v,w,d,0xd3daa7);
    for(let a=u+21;a<u+w-12;a+=43) for(let b=v+19;b<v+d-13;b+=43) {
      line(g,P(a,b),P(a+11,b+2),0xb8c791);
      line(g,P(a+2,b+3),P(a+5,b-6),0xb8c791);
    }
  }
  for(const [u,v] of [[1110,3550],[1440,3490],[2140,3590],[2610,3320],[2920,3278]]) {
    ctx.fixture({u0:u-17,v0:v-15,u1:u+18,v1:v+15},g=>{
      drum(g,u,v,18,21,0xc19353);
      drum(g,u,v,16,2,0x655844,21);
      const p=P(u,v,29);
      for(const [dx,dy,col] of [[-13,-13,0x96c085],[9,-28,0x92c47a],[25,-16,0x78b98e],[4,-7,0x88bf7a]]) {
        g.moveTo(p.x,p.y+6).quadraticCurveTo(p.x+dx*1.7,p.y+dy+8,p.x+dx,p.y+dy)
          .quadraticCurveTo(p.x+dx*.5,p.y+dy*.75,p.x,p.y+6).fill(col).stroke(fine);
      }
    });
  }
  for(const [u,v] of [[1320,3595],[1630,3506],[2310,3580],[2805,3335],[3380,1795],[3600,1638]]) bench(ctx,u,v,0x91c0ba,[74]);
  for(const [u,v] of [[3370,1580],[3518,1744]]) {
    ctx.fixture({u0:u,v0:v,u1:u+88,v1:v+51},g=>{
      box(g,u,v,88,51,38,0xc2c284);
      box(g,u-2,v-2,92,55,7,0xddb564,38);
      caseBag(g,u+8,v+8,red,false,45);
      caseBag(g,u+44,v+15,ivory,false,45);
      for(const a of [u+5,u+61]) wallQuad(g,'A',v+51.5,a,a+18,19,28,navy);
    });
  }
  for(const [u,v] of [[1440,3656],[2095,3720],[2720,3390],[3130,3275]]) {
    ctx.fixture({u0:u-12,v0:v-10,u1:u+12,v1:v+10},g=>{
      drum(g,u,v,13,37,0x80bba1);
      drum(g,u,v,14,4,gold,37);
      drum(g,u,v,9,1,navy,41);
    });
  }
}

function backgroundJokes(ctx: PaintCtx) {
  // One adult's refund receipt is longer than the actual queue.
  passenger(ctx,790,1388,'gesture','surprised',false);
  passenger(ctx,903,1348,'lean','annoyed',true);
  passenger(ctx,857,1456,'phone','detached',true);

  // The ferry is stuck at the dock. Its first seasick passenger is on the quay.
  const u=1904,v=1110;
  ctx.fixture({u0:u-12,v0:v-12,u1:u+12,v1:v+13},g=>{
    drum(g,u,v,12,18,0xca783e,0);
    drum(g,u,v,10,1,navy,18);
    const p=P(u,v,6);
    g.moveTo(p.x - 13,p.y).arc(p.x,p.y,13,Math.PI,Math.PI*2).stroke(fine);
  });
  passenger(ctx,1860,1125,'lean','stressed',false);
  passenger(ctx,1955,1154,'phone','amused',true);
  passenger(ctx,2003,1090,'walkAway','detached');

  passenger(ctx,2868,1698,'gesture','annoyed',false);
  passenger(ctx,3015,1756,'lean','detached',true);
  passenger(ctx,2888,1845,'phone','amused');
}

function stageActors(ctx: PaintCtx) {
  const r=seeded(252525);
  type CrowdStrip = [number,number,number,number,number,number,PoseKind[]];
  const rows: CrowdStrip[]=[
    [630,1055,1300,1750,4,5,['phone','lean','gesture']],
    [395,615,1245,1765,2,5,['stand','phone','lean']],
    [1052,1220,1387,1800,2,5,['carry','gesture','stand']],
    [1362,1840,1228,1280,8,1,['stand','phone','lean']],
    [1515,1840,1364,1420,6,1,['gesture','phone','stand']],
    [1500,2035,1550,1670,8,2,['phone','stand','carry']],
    [1420,2480,1750,1855,11,2,['walk','phone','carry']],
    [2180,2645,1175,1360,6,3,['carry','phone','stand']],
    [2020,2690,1465,1880,7,4,['walk','phone','stand']],
    [560,1340,661,975,9,4,['carry','walkAway','gesture']],
    [495,1480,1095,1170,11,1,['carry','walk','stand']],
    [1290,3210,1971,2000,19,1,['walk','phone','lean']],
    [550,3570,2225,2255,18,1,['walk','lean','gesture']],
    [750,3250,2468,2502,18,1,['walk','stand','phone']],
    [700,3640,2675,2710,20,1,['lean','phone','walk']],
    [1100,3580,2870,2898,17,1,['walk','lean','stand']],
    [1150,3260,3120,3150,15,1,['walk','phone','gesture']],
    [1570,2450,3265,3450,10,2,['carry','gesture','walk']],
    [2660,3180,1425,1844,6,4,['lean','carry','gesture']],
    [-720,245,1260,1860,10,5,['carry','walk','lean']],
    [1000,2460,3510,4020,10,4,['walk','phone','gesture']],
    [2800,3800,1160,1407,9,3,['walk','phone','lean']],
    [3250,4040,1480,1820,7,4,['carry','stand','phone']],
  ];
  const moods: CharacterExpression[] = ['detached','stressed','focused','annoyed','neutral'];
  for (const [u0,u1,v0,v1,cols,lines,poses] of rows) for(let row=0;row<lines;row++) for(let col=0;col<cols;col++){
    const u=u0+(u1-u0)*(col+.22+r()*.56)/cols;
    const v=v0+(v1-v0)*(row+.18+r()*.64)/lines;
    if(visibleFloor(ctx,u,v)) passenger(ctx,u,v,poses[Math.floor(r()*poses.length)],moods[Math.floor(r()*moods.length)]);
  }
}

// Support positions are part of the level layout so all artwork shares the same vetted hunt geometry.
function dressing(ctx: PaintCtx) {
  dress(ctx, { colors: [0xe2583e, 0x2f8fa8, 0xf2b632, 0x6a9a4a, 0x8a5cc7], tables: [[2, 12, 24, 20], [44, 36, 56, 46], [80, 84, 98, 92]], umbrellas: true, picnics: [[56, 58, 94, 82], [2, 82, 34, 99]], chats: [[40, 40, 96, 84]],
    gags: [[54, 48, 'SAILING: EVENTUALLY'], [66, 62, 'SEASICK? AIM LEFT'], [16, 90, 'CAR DECK: KISS YOUR KEYS BYE'], [82, 76, 'SEAGULL TOOK MY WIFE’S CHIPS'], [46, 42, 'DUTY FREE, SHAME EXTRA']], stunts: [[74, 72, 'tub'], [60, 56, 'bin'], [48, 50, 'case'], [90, 82, 'loo']], stalls: [[62, 68, 'RUM. JUST RUM.', 'drinks'], [88, 88, 'CHIPS (GULL TAX 40%)', 'fish']] });
}

export function ferryBlueprint(): SceneBlueprint {
  const rect=coverCase;
  return {
    id:'ferry-fiasco',biome:'ferry-fiasco',world,environmentMode:'open',
    style:{shade:{top:1,left:0.87,right:0.75}},walkablePolygon:dockBoundary,
    shadowTint:(x,y)=>{
      const {u,v}=unproject(x,y);
      if (v>=2024 && v<=3036) return laneGrey;
      if (u>=terminal.u0 && u<=terminal.u1 && v>=terminal.v0 && v<=terminal.v1) {
        return u<690?roomGreen:u<990?0xdece8d:0xebc586;
      }
      return quayStone;
    },
    targetTint:0xffe8c3,
    floorZones:[],decor:ctx=>{harbourGround(ctx);channelFerry(ctx);},
    landmarks:[
      {id:'terminal',rect:terminal,footprint:rectangleFootprint({u0:terminal.u0,v0:terminal.v0-11,u1:terminal.u1,v1:terminal.v0+13}),paint:terminalRooms},
    ],
    props:[cargoPier,harbourEdge,serviceYard,baggageScenes,ctx=>departureBoard(ctx,2014,1245),queueBelts,
      vehicleHolding,overnight,snackHut,roadsideWaiting,backgroundJokes,dressing,stageActors],
    // Safety equipment and luggage already provide the three camouflage colours throughout the port.
    camouflageCount:0,crowdIntensity:0,queues:[],rings:[],microStories:[],microStoryCount:0,clusters:{count:0,per:0},strays:0,
    crowdConfig:{minPerSector:0,maxCharacters:430,archetypeWeights:{average:6,stocky:2,elderly:1,tall_lanky:1},
      heldProps:['phone','carry','coffee'],facing:{F:.4,B:.27,P:.33}},
    targetPlacement:{
      primary:cover,alternateSpots:alternate,decoys:{},
      bonus:Object.fromEntries(canonical.map((spot,i)=>['ferry-fiasco-bird-'+(i+1),spot])),
    },
    bakedOccluder:{footprint:rectangleFootprint(rect),depth:depth(rect.u0,rect.v1)},
    visuals:{
      drawDecoy(){},drawBonus(){},
      drawOccluder(g){
        // The live mask and its depth-sorted copy use the identical case artwork.
        caseBag(g,rect.u0,rect.v0,0xd27c31,true);
        lifebuoy(g,rect.u0+10,rect.v1,18,7);
      },
    },
  };
}
