import { Graphics } from 'pixi.js';
import { seeded } from '../engine/common';
import { P, depth, isoFloor, shade, unproject, wallQuad } from '../engine/iso';
import { floorBoundary, rectangleFootprint } from '../engine/spatial';
import type { CharacterExpression, PoseKind } from '../engine/characters/director';
import { box, drum, fine, gold, ivory, line, navy, vehicle, vehicleSize } from './iso-fittings';
import { carton, object, refuseBin, signBoard } from './moving-props';
import { dress } from './venue-dressing';
import type { PaintCtx, Rect, SceneBlueprint } from './schema';
import { wallLabel } from './signs';
import { streetLamp } from './moving-street';
import {
  archiveTop, cabinet, civicOffice, counterCart, desks, frontDeck, glazed, officeBuilding, paper, paperPile,
  queueBelts, stampedForms, streetSign, workrooms,
} from './tax-office';

const world={width:4096,height:2732};
const asphalt=0x9da39d, concrete=0xe6d2b3, stone=0xd6d2b3;
const aqua=0x72bcc0, ochre=0xd09f57, salmon=0xd67755;
const postOffice={u0:2485,v0:336,u1:2860,v1:881};
const streetStand={u:2068,v:1708};
const envelopeSlot={u:2328,v:970};
const coffeeCart={u:2155,v:2033};
const cover={u:1490,v:1631,z:frontDeck+31};
const occludingFile={u0:1480,v0:1652,u1:1519,v1:1678};
const canonical=[
  {u:archiveTop.u+23,v:archiveTop.v+24,z:archiveTop.z+137},
  {u:desks.help.u+66,v:desks.help.v+52,z:frontDeck+86},
  {u:envelopeSlot.u+14,v:envelopeSlot.v+30,z:87},
] as const;
const alternate=[
  {u:desks.timeout.u+64,v:desks.timeout.v+54,z:desks.timeout.z+87},
  {u:streetStand.u+23,v:streetStand.v+22,z:111},
  {u:coffeeCart.u+60,v:coffeeCart.v+67,z:79},
] as const;

function onRoad(u:number,v:number){
  return (v>=2305 && v<2675) || (u>=2902 && u<3256) || (v<587 && u>1032 && u<2276);
}

function paintPavers(g:Graphics,u:number,v:number,w:number,d:number,color:number){
  isoFloor(g,u,v,w,d,color);
  for(let a=u+56;a<u+w-4;a+=56){
    line(g,P(a,v+3),P(a,v+d-3),shade(color,.81));
    for(let b=v+17+(Math.floor(a/56)%2)*24;b<v+d-4;b+=65){
      line(g,P(a-54,b),P(a,b),shade(color,.79));
    }
  }
}

function districtGround(ctx:PaintCtx){
  const g=ctx.ground.addChild(new Graphics());
  g.rect(0,0,ctx.W,ctx.H).fill(stone);
  for(const [u,v,w,d,c] of [
    [-590,-710,1720,3300,0xddccaa],[1143,517,1780,1790,0xe0d9b3],
    [1550,2672,1980,1040,0xdcc7a5],[3255,211,1032,2160,0xd0d8b5],
  ]) isoFloor(g,u,v,w,d,c,.95,false);
  isoFloor(g,-740,2305,5400,370,asphalt);
  isoFloor(g,2902,-921,354,4400,asphalt);
  isoFloor(g,1032,281,1244,306,asphalt);
  for(const [u,v,w,d] of [[-600,2170,3442,135],[-600,2675,3442,97],[2782,921,120,1384],
    [3256,-652,120,2952],[1865,578,560,1604],[2050,2679,690,205],[280,1465,147,668]]) {
    paintPavers(g,u,v,w,d,concrete);
  }
  paintPavers(g,2010,1057,562,904,0xe8daaf);
  paintPavers(g,2532,1535,283,551,0xdde1b4);
  // Corner delivery yards continue the district past the two public buildings.
  paintPavers(g,1110,2842,775,791,0xdec6a3);
  paintPavers(g,1301,-630,1237,417,0xcfdec1);
  for(const [u,v,w,d] of [[1290,3070,381,175],[1191,3331,248,187],[2008,-518,355,177]]) {
    isoFloor(g,u,v,w,d,0xc2d4a1);
    for(let a=u+14;a<u+w-10;a+=27) for(let b=v+15;b<v+d-9;b+=31) {
      line(g,P(a,b),P(a+12,b+5),0x9bc593);
    }
  }
  for(const [u,v,w,d] of [[2508,1544,191,132],[2395,2083,190,124],[3370,719,286,201],[477,2925,259,188]]) {
    isoFloor(g,u,v,w,d,0xb6d59d);
    for(let a=u+14;a<u+w-7;a+=24) for(let b=v+13;b<v+d-7;b+=27) {
      line(g,P(a,b),P(a+5,b-6),0x9fcb8f);
      line(g,P(a+3,b-3),P(a+10,b+1),0x9ec884);
    }
  }
  for(let a=-450;a<3674;a+=145) {
    line(g,P(a,2476),P(a+70,2476),0xeee7bf,3.4);
    line(g,P(a+20,2332),P(a+107,2332),0xddb346,2.4);
    line(g,P(a+10,2646),P(a+123,2646),0xe0ba51,2.3);
  }
  for(let v=-500;v<3550;v+=156) {
    line(g,P(3076,v),P(3076,v+57),0xeee7bf,3.6);
    line(g,P(2928,v+12),P(2928,v+105),0xdeae3f,2.4);
    line(g,P(3229,v+2),P(3229,v+127),0xdfbf59,2.2);
  }
  for (const a of [558,1181,2105,2770]) for(let b=2343;b<2630;b+=57) {
    isoFloor(g,a,b,44,28,ivory,.86,false);
  }
  for (const v of [1050,2051]) for(let u=2937;u<3200;u+=54) isoFloor(g,u,v,28,49,ivory,.86,false);
  for (const [u,v] of [[1560,2334],[2055,2642],[2711,2331],[2922,1580],[3225,1277],[3267,2065]]) {
    isoFloor(g,u,v,35,23,0x58615c);
    for(let i=5;i<34;i+=6) line(g,P(u+i,v+3),P(u+i,v+19),0xabb2a8);
  }
  for(let y=12;y<ctx.H;y+=32) for(let x=17;x<ctx.W;x+=46) {
    const a=x+ctx.r()*25,b=y+ctx.r()*26,{u,v}=unproject(a,b);
    const col=onRoad(u,v)?0x9db5a5:0xd5c5a6;
    line(g,{x:a,y:b},{x:a+3+ctx.r()*16,y:b+2},col,.9);
  }
}

function outside(ctx:PaintCtx,u:number,v:number,pose:PoseKind,expression:CharacterExpression,flip?:boolean){
  const p=P(u,v);
  if(p.x<26||p.x>ctx.W-26||p.y<135||p.y>ctx.H-16||!ctx.isWalkable(u,v)||!ctx.clear(p.x,p.y-46,43))return;
  ctx.crowdChar(p.x,p.y,{poses:[pose],expression,modes:pose==='walkAway'?['B']:['P','F'],flip});
}

function civicBlock(ctx:PaintCtx,r:Rect,h:number,color:number,roof:number,storefront?:string) {
  const {u0,v0,u1,v1}=r;
  ctx.fixture(r,g=>{
    box(g,u0,v0,u1-u0,v1-v0,h,color);
    for(const [host,a,b] of [[{plane:'A',at:v1+.8},u0,u1],[{plane:'B',at:u1+.8},v0,v1]] as const) {
      const project=(v:number,z:number)=>host.plane==='A'?P(v,host.at,z):P(host.at,v,z);
      for(let z=19;z<h-5;z+=16){
        line(g,project(a,z),project(b,z),shade(color,.73));
        for(let v=a+37+(z%3)*14;v<b-8;v+=67) line(g,project(v,z),project(v,z+15),shade(color,.73));
      }
      for(let z=41;z<h-78;z+=102) for(let v=a+40;v<b-90;v+=108){
        if(storefront && z===41 && host.plane==='A') continue;
        glazed(g,host,v,v+62,z,66);
      }
      for(let z=116;z<h-21;z+=102) wallQuad(g,host.plane,host.at+.5,a+3,b-3,z,z+5,ivory,1,false);
    }
    box(g,u0-6,v0-7,u1-u0+12,v1-v0+14,13,roof,h);
    for(const [u,v] of [[u0+38,v0+51],[u1-99,v1-127]]) {
      box(g,u,v,68,88,28,0xbccdae,h+13);
      for(let i=6;i<64;i+=8) line(g,P(u+i,v+6,h+41.5),P(u+i,v+79,h+41.5),navy);
    }
    for(let u=u0+31;u<u1-7;u+=55) line(g,P(u,v0+6,h+13.5),P(u,v1-6,h+13.5),shade(roof,.71));
    if (!storefront) return;
    const host={plane:'A' as const,at:v1+1.3};
    wallQuad(g,'A',host.at,u0+35,u1-31,0,155,navy);
    wallQuad(g,'A',host.at+.5,u0+44,u1-40,8,139,0xa5d6d0,1,false);
    for(let a=u0+65;a<u1-46;a+=51){
      wallQuad(g,'A',host.at+.8,a,a+3,8,142,ivory,1,false);
      line(g,P(a+6,host.at+1,19),P(a+25,host.at+1,104),0xdef0cc);
    }
    box(g,u0+11,v1-4,u1-u0-20,51,13,aqua,154);
    streetSign(ctx,g,{plane:'A',at:v1+48},u0+23,u1-u0-46,166,storefront,0x51a2bf);
  });
}

function surroundings(ctx:PaintCtx){
  civicBlock(ctx,{u0:-615,v0:977,u1:-268,v1:1400},307,0xe0ad88,0xa7c7ac);
  civicBlock(ctx,{u0:-90,v0:1496,u1:341,v1:1980},465,0xe29572,0xbfc6a5);
  civicBlock(ctx,{u0:82,v0:2178,u1:524,v1:2280},351,0xdbc59e,0xa6c0b2);
  civicBlock(ctx,{u0:575,v0:2780,u1:998,v1:3090},280,0xe1a773,0x99baae);
  civicBlock(ctx,{u0:805,v0:12,u1:1135,v1:338},295,0xc6d5b1,0x96bdb4);
  civicBlock(ctx,postOffice,373,0xe7cd98,0x9fc7c1,'POST OFFICE');
  civicBlock(ctx,{u0:3375,v0:784,u1:3814,v1:1228},304,0xe4a780,0x9dc4b9);
  civicBlock(ctx,{u0:2299,v0:2926,u1:2720,v1:3252},223,0xdacc97,0x97bfab,'LATE COPY');
  civicBlock(ctx,{u0:1160,v0:3064,u1:1513,v1:3375},196,0xdfae7f,0x99bca0,'COURIER DEPOT');
  civicBlock(ctx,{u0:1546,v0:-427,u1:1973,v1:-62},279,0xddb382,0x97c0b1);
  for(const [u,v] of [[1900,1082],[1901,1844],[2155,2181],[2611,2177],[2800,1427],[3269,1469],[1190,2266],[3160,2640],[1990,704],[422,2178]]) {
    streetLamp(ctx,u,v);
  }
}

function vansAndCabs(ctx:PaintCtx){
  const cars=[
    [1087,2392,'van',ivory],[1431,2551,'hatch',0xe6a630],[1795,2380,'estate',aqua],
    [2105,2548,'hatch',0xdd744d],[2465,2388,'van',ivory],[2695,2572,'estate',0xd4ab4b],
    [2958,1233,'van',ivory],[3089,1709,'hatch',0xe8a32b],[3102,2002,'estate',0x86bebe],
    [2967,1035,'hatch',0xa3c77d],[2801,594,'van',ivory],[1806,474,'hatch',0xd6bf5f],
    [3386,1476,'estate',salmon],[185,2320,'estate',0x90c4b6],[603,2574,'hatch',0xdbb34e],
    [1469,2835,'van',ivory],[1529,3291,'estate',0x98c7ac],[1916,-538,'hatch',0xdc8d58],
  ] as const;
  for (const [u,v,kind,c] of cars){
    const [w,d]=vehicleSize[kind];
    object(ctx,u,v,w,d,g=>{
      isoFloor(g,u+5,v+6,w+8,d+4,0x97ad92,.46,false);
      vehicle(g,u,v,kind,c,false);
      if(u===1431||u===3089) box(g,u+39,v+21,29,25,9,gold,81);
    });
    if(kind==='van'){
      const start=u+24,end=u+122,at=v+d-1.5;
      ctx.prop(depth(u+w,v+d)+.6,g=>{
        wallQuad(g,'A',at+.6,start,end,66,91,aqua);
        for(const a of [start+12,start+27,start+63]) line(g,P(a,at+1,77),P(a+11,at+1,77),ivory,2);
      });
      wallLabel(ctx.overlay,'POST','A',at+.9,start,end,80,16,ivory);
    }
  }
}

function forecourt(ctx:PaintCtx){
  for(const [u,a,b] of [[1992,1185,1473],[2113,1191,1502],[2219,1283,1623],[2351,1321,1663],
    [2542,976,1227],[2663,978,1226],[2530,1100,1450]]) queueBelts(ctx,u,a,b);

  const {u,v}=envelopeSlot;
  object(ctx,u-2,v-2,36,70,g=>{
    box(g,u,v,30,62,60,0xc36446);
    box(g,u-2,v-2,34,66,7,0xd56c47,60);
    wallQuad(g,'B',u+30.7,v+8,v+55,40,54,navy);
    wallQuad(g,'B',u+31.5,v+15,v+48,36,39,ivory,1,false);
    paper(g,u+2,v+10,67.8,21,17);
  });
  object(ctx,streetStand.u-2,streetStand.v-2,51,55,g=>stampedForms(g,streetStand.u,streetStand.v,aqua));
  object(ctx,coffeeCart.u-8,coffeeCart.v-8,110,123,g=>counterCart(g,coffeeCart.u,coffeeCart.v,salmon));
  object(ctx,2485,2030,93,108,g=>counterCart(g,2485,2030,0x8ac2b3));
  signBoard(ctx,2115,2061,83,'QUEUE FUEL',0x81b3bc,ivory);
  signBoard(ctx,2114,1258,86,'ONLINE ONLY',0x84bcbc,ivory);
  signBoard(ctx,2533,1267,87,'LAST COLLECTION',0x7baabf,ivory);

  for(const [u,v,c] of [[2081,1137,0xcb955e],[2233,1737,salmon],[2460,1180,aqua],[2725,1660,ochre],[2148,2305,aqua],
    [1417,2235,ochre],[1931,2132,aqua],[680,2310,salmon],[2440,2282,0xca9c6d],[2696,2143,0x9ec698],[2290,1928,ochre]]) {
    object(ctx,u,v,68,71,g=>{
      carton(g,u,v,48,38,38,c);
      paperPile(g,u+4,v+4,38,3);
      carton(g,u+38,v+40,29,30,25,0xd8ab61);
    });
  }
  for(const [u,v,c] of [[2030,1515,0x96c6ad],[2103,2150,0x80bdac],[2432,1141,0xcb9258],[2683,845,0x8fc5a4],
    [1263,2193,0x96c6ab],[2215,2217,0x99c1b6],[2650,2870,0x9dc4a3],[1834,2750,0xb9c8a6]]) {
    object(ctx,u-2,v-3,43,47,g=>refuseBin(g,u,v,c));
  }
  for(const [u,v] of [[2382,1442],[2638,1877],[630,2196],[1200,2724],[2750,1776]]) {
    object(ctx,u,v,52,51,g=>cabinet(g,u,v,0,0xafccad));
  }
  // Office entrance is close to the sign, kiosk, and staff rather than another random group.
  outside(ctx,1984,1341,'gesture','annoyed',true);
  outside(ctx,2048,1373,'carry','stressed',false);
  outside(ctx,2071,1452,'phone','detached',true);
  outside(ctx,2193,2072,'lean','stressed',true);
  outside(ctx,2238,2132,'gesture','annoyed',false);
  outside(ctx,2106,2081,'phone','detached');
  outside(ctx,2642,927,'carry','focused',true);
  outside(ctx,2677,1004,'gesture','stressed',false);
}

function streetDetail(ctx:PaintCtx) {
  const g=ctx.ground.addChild(new Graphics());
  const r=seeded(110526);
  for (const [a,b,w,d] of [[1904,1030,460,960],[1955,1986,660,301],[2485,907,317,494],
    [640,2205,1160,109],[1150,2700,1100,195],[3316,1260,330,382]]) {
    for(let i=0;i<17;i++){
      const u=a+r()*w,v=b+r()*d,p=P(u,v);
      if (!ctx.isWalkable(u,v)||!ctx.clear(p.x,p.y,42)) continue;
      paper(g,u,v,0.8,11+i%5*2,11+i%4,[0xf3e1bb,0xd6c193,0xe8cc8c,0xe1b769][i%4]);
    }
  }
  for(const [u,v] of [[2520,1575],[2664,1605],[2590,2045],[2418,2115],[3590,1295],[3470,1500],[1408,2925],[733,2190]]) {
    object(ctx,u-28,v-19,56,39,part=>{
      drum(part,u,v,28,19,0xd3a96f);
      drum(part,u,v,25,4,0xa6b880,19);
      const p=P(u,v,29);
      for(const [x,y,c] of [[-16,-10,0xa3c47d],[9,-24,0x95c57f],[24,-13,0x90c372],[-4,-29,0x95c572]]) {
        part.moveTo(p.x-4,p.y+7).quadraticCurveTo(p.x+x*1.39,p.y+y-13,p.x+x,p.y+y)
          .quadraticCurveTo(p.x+x*.65,p.y+y*.59,p.x-4,p.y+7).fill(c).stroke(fine);
      }
    });
  }
  for(const [u,v,c] of [[1600,2910,ochre],[1679,3055,salmon],[1408,3424,aqua],[2220,-341,aqua],[2092,-435,ochre]]) {
    object(ctx,u,v,97,66,g=>{
      carton(g,u,v,56,51,43,c);
      carton(g,u+47,v+26,41,34,31,0xd8a66e);
      paperPile(g,u+8,v+8,43,4);
    });
  }
  object(ctx,1725,2996,104,121,g=>counterCart(g,1725,2996,0x9fbda3));
  signBoard(ctx,2325,2205,127,'23:59 • TODAY',0x7ab3b9,ivory);
  signBoard(ctx,1534,3078,98,'COURIERS',0x8bbdb5,ivory);
}

function streetCrowd(ctx:PaintCtx){
  type Band=[number,number,number,number,number,number,PoseKind[]];
  const rows:Band[]=[
    [1917,2370,676,1161,5,8,['carry','phone','walk']],
    [1948,2430,1225,1695,5,10,['carry','phone','stand']],
    [1930,2370,1739,2210,5,9,['lean','carry','gesture']],
    [2382,2770,895,1397,5,10,['carry','phone','stand']],
    [2421,2809,1464,2150,5,7,['walk','carry','phone']],
    [591,1888,2150,2290,16,2,['carry','gesture','walk']],
    [510,2795,2681,2810,21,2,['walk','carry','phone']],
    [2700,3412,1134,2243,6,7,['walk','carry','gesture']],
    [3360,3850,1244,1960,5,5,['carry','phone','walk']],
    [1971,2657,2810,3407,6,6,['carry','walkAway','walk']],
    [227,435,883,2100,2,11,['walk','stand','phone']],
    [1125,2390,373,636,10,2,['carry','walk','lean']],
    [2830,3640,-100,692,6,5,['carry','walkAway','phone']],
    [1235,1845,2830,3540,5,6,['carry','walk','gesture']],
    [1660,2440,-478,-260,7,3,['carry','walk','phone']],
  ];
  const r=seeded(235959);
  const choices:CharacterExpression[]=['stressed','focused','detached','annoyed','neutral'];
  const slots=rows.map(([a,b,c,d,cols,lines,poses])=>Array.from({length:cols*lines},(_,i)=>({
    u:a+(b-a)*(i%cols+.18+r()*.64)/cols,
    v:c+(d-c)*(Math.floor(i/cols)+.19+r()*.62)/lines,
    pose:poses[Math.floor(r()*poses.length)],mood:choices[Math.floor(r()*choices.length)],
  })));
  for(let i=0;i<Math.max(...slots.map(row=>row.length));i++) for(const row of slots){
    const p=row[i];
    if(p)outside(ctx,p.u,p.v,p.pose,p.mood);
  }
}

function dressing(ctx: PaintCtx) {
  dress(ctx, { colors: [0xe2583e, 0x2f8f8a, 0xf2b632, 0x5a7ac1, 0x8a5cc7], tables: [[86, 84, 99, 98], [2, 84, 20, 98]], umbrellas: true, picnics: [[60, 2, 78, 16], [84, 26, 99, 34]], chats: [[2, 74, 26, 99], [70, 78, 99, 99], [62, 14, 84, 30]],
    gags: [[62, 62, 'RECEIPTS? WHAT RECEIPTS?'], [88, 88, 'DOG LISTED AS STAFF'], [74, 48, 'HOT TUB = HOME OFFICE'], [24, 86, 'EVASION? AVOIDANCE, DARLING'], [48, 72, 'BRIBES: CARD ONLY'], [70, 10, 'GONE TO JERSEY']], stunts: [[92, 82, 'tub'], [70, 58, 'case'], [18, 88, 'bin'], [82, 12, 'loo']], stalls: [[74, 88, 'PANIC PINTS', 'drinks'], [12, 92, 'HUMBLE PIE', 'pies']] });
}

export function taxDeadlineBlueprint():SceneBlueprint {
  const {u0,v0,u1,v1}=occludingFile;
  return {
    id:'tax-deadline',biome:'tax-deadline',world,environmentMode:'open',
    style:{shade:{top:1,left:.86,right:.76}},
    walkablePolygon:floorBoundary(world.width,world.height),
    shadowTint:(x,y)=>{const {u,v}=unproject(x,y);return onRoad(u,v)?asphalt:concrete;},
    targetTint:0xfaf1d3,floorZones:[],decor:districtGround,
    landmarks:[{id:'city-tax-office',rect:civicOffice,footprint:rectangleFootprint(civicOffice),paint:officeBuilding}],
    props:[surroundings,vansAndCabs,workrooms,forecourt,streetDetail,dressing,streetCrowd],
    camouflageCount:0,crowdIntensity:0,
    crowdConfig:{minPerSector:0,maxCharacters:420,archetypeWeights:{average:7,stocky:2,elderly:1,tall_lanky:1},
      heldProps:['carry','phone','coffee'],facing:{F:.45,P:.35,B:.2}},
    queues:[],rings:[],microStories:[],microStoryCount:0,strays:0,clusters:{count:0,per:0},
    targetPlacement:{primary:cover,alternateSpots:alternate,decoys:{},
      bonus:Object.fromEntries(canonical.map((spot,i)=>['tax-deadline-bird-'+(i+1),spot]))},
    bakedOccluder:{footprint:rectangleFootprint(occludingFile),depth:depth(u0,v1)},
    visuals:{drawDecoy(){},drawBonus(){},
      drawOccluder(g){
        box(g,u0,v0,u1-u0,v1-v0,37,0xd1a66f,frontDeck);
        wallQuad(g,'B',u1+.5,v0+4,v1-4,frontDeck+12,frontDeck+23,ivory);
        line(g,P(u1+1,v0+8,frontDeck+16),P(u1+1,v1-8,frontDeck+16),navy);
      },
    },
  };
}
