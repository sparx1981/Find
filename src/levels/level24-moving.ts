import { Graphics } from 'pixi.js';
import { seeded } from '../engine/common';
import { P, depth, isoFloor, shade, wallQuad } from '../engine/iso';
import { floorBoundary, rectangleFootprint } from '../engine/spatial';
import type { CharacterExpression, PoseKind } from '../engine/characters/director';
import { box, caseBag, drum, fine, gold, ivory, line, navy, plane, red, rust, vehicle, vehicleSize } from './iso-fittings';
import {
  cardboard, carton, chair, dresser, floorLamp, handcart, mattress, mirror, object, refuseBin,
  rolledRug, rug, saleTable, signBoard, shelf, sofa, sofaHoist, sofaSize, trolley, truck,
} from './moving-props';
import { apartment, apartments, cutawayFloor, gardens, house, sofaBalcony, streetFloor, streetLamp, streetLots, streetTint } from './moving-street';
import { seatGuest } from './seating';
import { dress } from './venue-dressing';
import type { PaintCtx, SceneBlueprint } from './schema';
import { wallLabel } from './signs';

const world = { width:4096,height:2732 };
const mutedRed = 0xd05644;
const sage = 0xa1be75;
const teal = 0x71c4c0;
const rosy = 0xd47769;
const walnut = 0xcc8248;

const cover = {u:1971,v:2607,z:32};
const coverBox = {u0:1960,v0:2628,u1:1999,v1:2654};
const sale = {u:2130,v:1338,w:144};
const freeChair = {u:2070,v:3040};
const tallDrawers = {u:2447,v:1921};
const balconyCarton = {u:1196,v:2044,z:252};
const garagePackages = {u:1081,v:2788};

const canonical = [
  {u:balconyCarton.u+18,v:balconyCarton.v+13,z:balconyCarton.z+63},
  {u:1449,v:1426,z:120},
  {u:sale.u+42,v:sale.v+57,z:91},
] as const;
const alternate = [
  {u:garagePackages.u+29,v:garagePackages.v+19,z:63},
  {u:tallDrawers.u+21,v:tallDrawers.v+46,z:97},
  {u:freeChair.u+28,v:freeChair.v+25,z:61},
] as const;

function person(ctx:PaintCtx,u:number,v:number,pose:PoseKind,expression:CharacterExpression,flip?:boolean) {
  const p=P(u,v);
  if (p.x<24 || p.x>ctx.W-24 || p.y<140 || p.y>ctx.H-12 || !ctx.isWalkable(u,v) || !ctx.clear(p.x,p.y-50,45)) return;
  ctx.crowdChar(p.x,p.y,{ poses:[pose], expression, modes:pose==='walkAway'?['B']:['F','P'],flip });
}

function homes(ctx:PaintCtx) {
  for(const [i,r] of streetLots.entries()) house(ctx,r,r.walls,r.roof,i);
  for(const [i,[u,v,w,d]] of [[-925,876,395,274],[-920,1690,437,345],[-1060,2490,510,421],
    [2414,3288,310,402],[2220,-286,412,290]].entries()) {
    house(ctx,{u0:u,v0:v,u1:u+w,v1:v+d},[0xdccf90,0xd9c7a1,0xd89d73,0xd5c495,0xdfb17b][i],
      i%2===0?0x96b9b7:0xbba182,i+5);
  }
}

function vehicleStops(ctx:PaintCtx) {
  truck(ctx,1419,1110,0x7cc0c6,true,'UP WE GO');
  truck(ctx,1668,2314,0xd65e27,true,'SHIFT HAPPENS');
  truck(ctx,1421,3240,0x69bea9,true,'BOX TAXI');
  truck(ctx,1665,457,0xc5a656,false,'UP WE GO');
  truck(ctx,1682,-385,0x68b8b2,false,'BOX TAXI');
  truck(ctx,1657,1569,0x6a9dc7,false);
  truck(ctx,1679,3628,0xcd985c,false,'FRAGILE');
  const cars = [
    [1056,2196,'estate',teal,true],[892,2874,'van',0xa58dc2,false],[1130,891,'hatch',0xd66446,true],
    [1109,151,'estate',0xe4a62f,false],[-270,1952,'van',0x83c49c,false],[2097,910,'hatch',0x68a6c5,false],
    [2074,2469,'estate',mutedRed,true],[2087,3315,'van',ivory,false],[2093,3684,'hatch',teal,true],
    [1942,272,'estate',0xb7c866,false],[1435,-95,'hatch',0xd96037,false],[1741,-711,'estate',0xb5c179,false],[-239,598,'estate',0xe08231,true],[568,2530,'hatch',0x77a5c5,false],
  ] as const;
  for(const [u,v,kind,c,load] of cars){
    const [w,d]=vehicleSize[kind];
    object(ctx,u,v,w,d,g=>{
      isoFloor(g,u+7,v+6,w+8,d+7,0x8aab85,.4,false);
      vehicle(g,u,v,kind,c,load);
    });
  }
  for(const [u,v] of [[1302,1379],[1875,945],[1288,2658],[1896,2300],[1295,3444],[1876,3520],[1880,331],[1294,619]]) {
    streetLamp(ctx,u,v);
  }
  for(const [u,v] of [[1452,1539],[1439,1610],[1479,3660],[1473,3717],[1788,2770],[1780,2809],[1500,1139]]) {
    object(ctx,u-12,v-12,24,24,g=>{
      box(g,u-12,v-12,24,24,4,navy);
      drum(g,u,v,3,33,0xd86432,4);
      drum(g,u,v,7,5,ivory,17);
    });
  }
}

function householdProps(ctx:PaintCtx) {
  type Set = readonly [u:number,v:number,style:number];
  const moves: Set[] = [[1182,2814,0],[1090,3192,1],[1231,2296,2],[1220,1113,3],
    [1072,786,1],[1072,683,4],[1199,339,2],[1169,488,0],[666,2442,3],[677,2610,1],[610,1656,4],
    [560,1741,2],[487,1386,2],[413,996,4],[520,832,1],[555,426,0],
    [1952,1989,3],[1998,1551,0],[1944,2462,4],[1944,3181,2],[1983,3371,3],
    [2076,2862,2],[2258,2619,1],[2161,3250,0],[2620,2201,4],[2780,2180,0],
    [2695,1302,4],[2195,1113,3],[2170,126,2],[2112,432,3],[2246,510,1],[2021,680,0]];
  for(const [u,v,style] of moves){
    const tint=[cardboard,0xd88f55,0xe3ab54,0xcba269,0xe29c53][style];
    if (style===1) {
      object(ctx,u-8,v,58,57,g=>trolley(g,u,v,teal));
    } else if (style===3) {
      object(ctx,u-11,v,76,67,g=>handcart(g,u,v,rust));
    } else {
      object(ctx,u,v,style===4?65:89,style===4?57:60,g=>{
        carton(g,u,v,49,43,34,tint,0,style===4);
        if(style===4){
          box(g,u+8,v+10,21,25,13,mutedRed,32);
          for(let b=v+17;b<v+34;b+=8) line(g,P(u+9,b,46),P(u+28,b,46),0xebb270);
          drum(g,u+35,v+25,6,7,ivory,34);
        } else {
          carton(g,u+48,v+21,39,33,30,cardboard);
          if(style===2) carton(g,u+5,v+3,40,36,29,0xe3a859,34);
          if(style===0) caseBag(g,u+4,v+7,0x9dc49b,false,34);
        }
      });
    }
  }
  for(const [u,v,c] of [[1140,2983,teal],[1110,2420,sage],[1151,987,teal],[453,2327,sage],[418,1480,teal],
    [1135,294,sage],[2266,876,teal],[1965,2294,0x90c0be],[2321,2410,teal],[2364,2899,sage],[2105,3445,teal]]) {
    object(ctx,u-2,v-3,42,48,g=>refuseBin(g,u,v,c));
  }
  const {u,v}=garagePackages;
  object(ctx,u,v,75,66,g=>{
    carton(g,u,v,54,44,41,0xd79951);
    carton(g,u+45,v+26,34,29,31,cardboard);
    carton(g,u+3,v+46,29,24,22,0xdca860);
  });
  for(const [u,v,c] of [[1157,2345,mutedRed],[2094,2288,0x9cc0c0],[2310,1232,0xca8c71],[2291,2941,0xa5c276],[626,2600,mutedRed]]) {
    object(ctx,u,v,28,99,g=>mattress(g,u,v,c));
  }
  for (const [u,v,c] of [[1159,3160,red],[1200,1277,ivory],[2047,2110,0xe99331],[2115,3074,mutedRed],[2201,1127,gold]]) {
    floorLamp(ctx,u,v,c);
  }
  for (const [u,v,c] of [[1206,2832,rosy],[2145,2430,0x90c8ac],[2292,2212,0xc7866d],[1262,808,mutedRed],[2243,1372,gold]]) {
    object(ctx,u-12,v,29,87,g=>rolledRug(g,u,v,c));
  }
}

function saleDay(ctx:PaintCtx) {
  const g=ctx.ground.addChild(new Graphics());
  rug(g,2090,1292,274,196,0xce8971);
  object(ctx,sale.u,sale.v,80,sale.w,g=>saleTable(g,sale.u,sale.v,sale.w,true));
  object(ctx,2260,1284,80,128,g=>saleTable(g,2260,1284,128,false));
  object(ctx,2335,1368,43,98,g=>dresser(g,2335,1368,0xd28c46));
  object(ctx,2217,1432,33,63,g=>mirror(g,2217,1432,101,62,0xce893c));
  signBoard(ctx,2012,1328,117,'YARD SALE',ivory,0xce3925);
  object(ctx,2111,1143,45,45,g=>chair(g,2111,1143,sage));
  seatGuest(ctx,2136,1167,40,'right',depth(2158,1188)+.2);

  const chairU=freeChair.u, chairV=freeChair.v;
  object(ctx,chairU,chairV,45,45,g=>{
    chair(g,chairU,chairV,0xcf846a);
    wallQuad(g,'B',chairU+11,chairV+8,chairV+37,51,65,0xd5b67d);
    for(let i=0;i<5;i++)line(g,P(chairU+12,chairV+10+i*5,55),P(chairU+12,chairV+14+i*5,61),ivory,1.5);
    line(g,P(chairU+41,chairV+36,8),P(chairU+46,chairV+42,19),ivory,5);
  });
  object(ctx,2100,3160,80,106,g=>saleTable(g,2100,3160,106,false));
  object(ctx,2208,3081,29,62,g=>mirror(g,2208,3081,96,62,0xcf933e));
  signBoard(ctx,1989,3027,116,'FREE • NO RETURNS',ivory,0xca3324);
  floorLamp(ctx,2187,3102,gold);
  object(ctx,2223,3175,89,62,g=>{
    carton(g,2223,3175,57,43,39,0xdda253,0,true);
    drum(g,2245,3199,13,32,rosy,36);
    box(g,2259,3194,19,24,27,teal,36);
    caseBag(g,2271,3200,mutedRed,false);
  });
}

function unpacking(ctx:PaintCtx) {
  const g=ctx.ground.addChild(new Graphics());
  rug(g,2180,1609,162,188,0xcb6a61);
  rug(g,2267,1880,162,135,0xc0b590);
  object(ctx,2139,1649,sofaSize.w,sofaSize.d,part=>sofa(part,2139,1649,0xc77564));
  for(const [u,v] of [[2195,1588],[2377,1679]]) object(ctx,u,v,45,45,part=>chair(part,u,v,teal));
  seatGuest(ctx,2401,1702,40,'right',depth(2425,1724)+.3);
  object(ctx,2070,1605,31,117,part=>shelf(part,2070,1605,117,walnut));
  object(ctx,2511,1721,29,78,part=>mirror(part,2511,1721,115,77,0xcf934a));
  object(ctx,2319,1772,85,45,part=>{
    for(const a of [2326,2389]) for(const b of [1777,1809]) box(part,a,b,7,8,43,walnut);
    box(part,2319,1772,85,45,5,0xcf9c50,43);
    carton(part,2333,1780,42,29,24,cardboard,48,true);
    drum(part,2387,1793,7,12,ivory,48);
  });
  object(ctx,2088,1873,48,126,part=>{
    box(part,2088,1873,48,126,59,0xd5a478);
    box(part,2086,1872,52,129,6,ivory,59);
    drum(part,2103,1945,9,5,teal,65);
    drum(part,2108,1916,8,11,mutedRed,65);
    box(part,2094,1887,22,22,10,sage,65);
    line(part,P(2136,1885,34),P(2136,1988,34),navy);
  });
  object(ctx,tallDrawers.u,tallDrawers.v,46,102,part=>dresser(part,tallDrawers.u,tallDrawers.v,0xc69767));
  object(ctx,2460,2020,65,77,part=>{
    carton(part,2460,2020,46,57,28,cardboard,0,true);
    box(part,2471,2030,28,36,5,ivory,26);
    drum(part,2478,2058,6,12,teal,34);
  });
  object(ctx,2253,2041,42,76,part=>trolley(part,2261,2049,sage));
  floorLamp(ctx,2314,1602,gold);
}

function streetScenes(ctx:PaintCtx) {
  // The hoist is tied to the exposed balcony, with a clear drop zone below it.
  const {u,v,z}=sofaBalcony;
  sofaHoist(ctx,u+57,v-56,z,135);
  const brace=P(apartment.u1+33,v-2,z);
  ctx.supportedChar(brace.x,brace.y,
    {...ctx.director.next(brace.x,brace.y,{poses:['lean','gesture'],scale:.83,flip:true,expression:'stressed'}),noShadow:true},
    depth(apartment.u1+70,1711)-.9);
  const {u:a,v:b,z:h}=balconyCarton;
  ctx.prop(depth(apartment.u1+70,2160)-.5,g=>{
    carton(g,a,b,39,30,39,cardboard,h);
    carton(g,a+25,b+36,31,29,26,0xdfa54c,h);
  });
  person(ctx,1275,1587,'gesture','stressed',false);
  person(ctx,1343,1719,'phone','annoyed',true);
  person(ctx,1417,1626,'lean','surprised',true);
  person(ctx,1298,1825,'carry','focused',false);

  // The halves of the old sectional stand on opposite sides of the tape.
  const u0=2196,v0=2355;
  const g=ctx.ground.addChild(new Graphics());
  isoFloor(g,u0-34,v0-40,193,220,0xdcb88f,.9);
  for(let u=u0-29;u<u0+154;u+=25) line(g,P(u,v0-37),P(u,v0+179),0xd3ae7b);
  line(g,P(u0-28,v0+62),P(u0+153,v0+62),0xf1c853,6);
  for(const [v,c] of [[v0-25,mutedRed],[v0+79,rosy]]) {
    object(ctx,u0,v,58,63,part=>{
      for(const x of [u0+7,u0+44]) for(const b of [v+5,v+53]) box(part,x,b,7,7,9,walnut);
      box(part,u0,v,58,63,26,c,9);
      box(part,u0+3,v,16,63,46,shade(c,.88),35);
      box(part,u0+20,v+6,34,50,7,shade(c,1.09),34);
      line(part,P(u0+52,v+9,41),P(u0+52,v+52,41),shade(c,.62));
    });
  }
  signBoard(ctx,2284,v0-27,75,'YOURS',ivory,navy);
  signBoard(ctx,2284,v0+81,75,'MINE',ivory,navy);
  person(ctx,2302,2288,'gesture','annoyed',true);
  person(ctx,2184,2497,'lean','stressed',false);
  person(ctx,2355,2402,'phone','detached',false);

  // Two suspicious neighbours inspect a chair that might cost them a trip to the tip.
  person(ctx,2067,2987,'lean','annoyed',true);
  person(ctx,2158,3051,'gesture','surprised',true);
  person(ctx,2238,3007,'walkAway','detached');
  person(ctx,2117,3282,'carry','focused',false);
}

function repairYard(ctx:PaintCtx) {
  const u=3088,v=1310;
  object(ctx,u,v,272,201,g=>{
    box(g,u,v,272,201,137,0xd5bf8d);
    box(g,u-7,v-8,287,215,13,0x8ab8a3,137);
    for(let b=v+6;b<v+190;b+=17) line(g,P(u+8,b,150.6),P(u+261,b,150.6),0x4a625b);
    wallQuad(g,'B',u+273,v+13,v+184,2,104,navy);
    wallQuad(g,'B',u+273.8,v+20,v+179,7,79,0xbc946c,1,false);
    for(let z=84;z<=103;z+=5) line(g,P(u+274,v+16,z),P(u+274,v+181,z),ivory);
    for(const [b,c] of [[v+32,cardboard],[v+83,teal],[v+129,rosy]]) carton(g,u+260,b,31,37,35,c);
    wallQuad(g,'B',u+273,v+22,v+175,110,131,ivory);
  });
  wallLabel(ctx.overlay,'MEND & REUSE','B',u+274,v+22,v+175,121,19,navy);
  house(ctx,{u0:3348,v0:1818,u1:3653,v1:2166},0xddc292,0xadb496,7);
  object(ctx,2994,1808,80,127,g=>saleTable(g,2994,1808,127,false));
  object(ctx,2858,1877,54,54,g=>chair(g,2858,1877,mutedRed));
  object(ctx,3090,1571,90,65,g=>handcart(g,3110,1574,teal));
  object(ctx,3172,1513,43,99,g=>dresser(g,3172,1513,0xc7966f));
  object(ctx,2910,1577,68,73,g=>carton(g,2910,1577,58,53,39,cardboard,0,true));
  floorLamp(ctx,2909,1812,gold);
  person(ctx,2999,1521,'carry','focused',true);
  person(ctx,3022,1946,'lean','focused',false);
  person(ctx,3273,1547,'gesture','annoyed',true);
}

function extras(ctx:PaintCtx) {
  const litter=ctx.ground.addChild(new Graphics());
  const r=seeded(90126);
  // Smaller lived-in details follow fences and paths, leaving distinct actions readable.
  for(const [u,v,w,d] of [[1037,660,251,570],[990,2240,340,1200],[1270,-460,124,1140],
    [1840,495,145,1600],[1840,2051,140,1480],[527,1060,180,920],[700,2210,270,430],[1990,3100,650,700]]) {
    for(let i=0;i<18;i++){
      const a=u+r()*w,b=v+r()*d,p=P(a,b);
      if (!ctx.clear(p.x,p.y,34) || !ctx.isWalkable(a,b)) continue;
      if (r()<.62) {
        plane(litter,[{u:a,v:b},{u:a+13,v:b-2},{u:a+16,v:b+11},{u:a+2,v:b+12}],
          [ivory,0xe7b455,0xe37a50,0xd29c58][i%4],true);
        line(litter,P(a+4,b+2),P(a+11,b+4),0xbaa26f);
      } else {
        gummedTape(litter,p.x,p.y,[0x86c1b0,gold,rosy][i%3]);
      }
    }
  }
  for(const [u,v] of [[995,823],[1298,2363],[1938,2824],[2073,1303],[1232,3214],[641,2310]]) {
    object(ctx,u-10,v-12,20,24,g=>{
      drum(g,u,v,9,4,0xc48643);
      drum(g,u,v,6,14,0xc7cf91,4);
      drum(g,u,v,8,4,teal,18);
    });
  }
}

function gummedTape(g:Graphics,x:number,y:number,color:number) {
  g.ellipse(x,y,8,4).fill(color).stroke(fine);
  g.ellipse(x,y,3,1.7).fill(0xd3be87).stroke(fine);
  g.moveTo(x+4,y).quadraticCurveTo(x+12,y-9,x+17,y-3).stroke({...fine,color:shade(color,.69)});
}

function neighbours(ctx:PaintCtx) {
  type Band = [number,number,number,number,number,number,PoseKind[]];
  const bands: Band[]=[
    [-442,462,42,825,6,6,['walk','carry','phone']],
    [-385,525,860,1454,5,6,['carry','stand','walkAway']],
    [-405,625,1530,2050,5,6,['walk','gesture','phone']],
    [-256,694,2180,3100,5,8,['walk','carry','lean']],
    [490,1249,122,885,6,7,['carry','phone','gesture']],
    [501,1277,965,1476,6,6,['walk','carry','stand']],
    [447,1202,1537,2379,6,7,['carry','phone','walk']],
    [840,1270,2433,3423,5,9,['lean','carry','gesture']],
    [1238,1393,128,1395,2,12,['walk','carry','phone']],
    [1261,1495,1450,2545,2,13,['carry','gesture','stand']],
    [1240,1475,2645,3717,2,12,['carry','walk','lean']],
    [1487,1614,331,3525,2,17,['walk','carry','lean']],
    [1621,1820,430,3789,2,17,['walk','carry','gesture']],
    [1841,2025,20,4010,2,22,['walk','gesture','phone']],
    [2015,2346,150,1496,4,13,['carry','walk','phone']],
    [2050,2582,1583,2144,5,7,['carry','lean','gesture']],
    [2196,2870,1110,1498,5,5,['carry','walkAway','lean']],
    [2040,2497,2204,2760,4,7,['walk','phone','carry']],
    [2120,2539,2795,3655,4,10,['gesture','lean','carry']],
    [2537,2960,1800,2314,3,7,['walk','carry','phone']],
    [2800,3490,1275,2110,4,7,['carry','walk','gesture']],
  ];
  const r=seeded(241220);
  const moods:CharacterExpression[]=['focused','stressed','annoyed','detached','neutral'];
  // Interleave the zones so a crowded street cannot exhaust the quiet gardens' cast.
  const slots=bands.map(([u0,u1,v0,v1,n,m,poses])=>Array.from({length:n*m},(_,i)=>{
    const u=u0+(u1-u0)*(i%n+.18+r()*.64)/n;
    const v=v0+(v1-v0)*(Math.floor(i/n)+.22+r()*.56)/m;
    return {u,v,pose:poses[Math.floor(r()*poses.length)],mood:moods[Math.floor(r()*moods.length)]};
  }));
  for(let i=0;i<Math.max(...slots.map(list=>list.length));i++){
    for(const list of slots){
      const spot=list[i];
      if (spot) person(ctx,spot.u,spot.v,spot.pose,spot.mood);
    }
  }
}

function dressing(ctx: PaintCtx) {
  dress(ctx, { colors: [0xe2583e, 0x2f8fa8, 0xf2b632, 0x6a9a4a, 0x8a5cc7], only: (u) => u < 1430 || u > 2040, picnics: [[72, 62, 99, 98], [2, 40, 24, 70], [60, 4, 72, 16], [30, 86, 50, 99]], tables: [[76, 50, 99, 60], [2, 72, 20, 90]], umbrellas: true, chats: [[20, 40, 99, 99]],
    gags: [[62, 70, 'HIS HALF: ON THE LAWN'], [22, 58, 'THE SOFA WILL NOT PIVOT'], [82, 62, 'FREE HUSBAND, SOME DAMAGE'], [46, 76, 'DO NOT OPEN: NIGHTSTAND'], [90, 50, 'WE HEARD EVERYTHING. NO. 12'], [50, 38, 'BOX 41: MORE BOXES']], stunts: [[30, 66, 'loo'], [86, 70, 'tub'], [64, 60, 'case'], [54, 54, 'bin']], stalls: [[92, 86, 'BYE BYE BUFFET', 'pies'], [20, 78, 'GIN BEFORE BOXES', 'drinks']] });
}

export function movingDayBlueprint(): SceneBlueprint {
  const rect=coverBox;
  return {
    id:'moving-day',biome:'moving-day',environmentMode:'open',world,
    style:{shade:{top:1,left:.86,right:.77}},
    walkablePolygon:floorBoundary(world.width,world.height),
    shadowTint:streetTint,targetTint:0xffe8d0,
    floorZones:[],decor:streetFloor,
    landmarks:[
      {id:'maple-court',rect:apartment,footprint:rectangleFootprint(apartment),paint:apartments},
    ],
    props:[homes,cutawayFloor,gardens,vehicleStops,householdProps,saleDay,unpacking,streetScenes,repairYard,extras,dressing,neighbours],
    // Real packing tags, tape, cushions and lamps carry the camouflage palette.
    camouflageCount:0,crowdIntensity:0,crowdConfig:{minPerSector:0,maxCharacters:430,
      archetypeWeights:{average:7,stocky:2,tall_lanky:1,elderly:1},heldProps:['carry','phone'],facing:{F:.45,P:.34,B:.21}},
    queues:[],rings:[],microStories:[],microStoryCount:0,clusters:{count:0,per:0},strays:0,
    targetPlacement:{primary:cover,alternateSpots:alternate,decoys:{},
      bonus:Object.fromEntries(canonical.map((spot,i)=>['moving-day-bird-'+(i+1),spot]))},
    bakedOccluder:{footprint:rectangleFootprint(rect),depth:depth(rect.u0,rect.v1)},
    visuals:{drawDecoy(){},drawBonus(){},
      drawOccluder(g){ carton(g,rect.u0,rect.v0,rect.u1-rect.u0,rect.v1-rect.v0,36,0xcf8c47); },
    },
  };
}
