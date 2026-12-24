import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, shade, unproject, wallQuad } from '../engine/iso';
import { ellipseFootprint } from '../engine/spatial';
import type { Archetype, CharacterExpression, PoseKind } from '../engine/characters/director';
import { box, drum, fine, glass, glassPane, gold, ivory, lamp, line, navy, vehicle, vehicleSize } from './iso-fittings';
import { cardboard, carton, chair, object, refuseBin, signBoard } from './moving-props';
import { facade, raisedDeck } from './public-interiors';
import { distributeCast, setActor, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { spill } from './conference-exhibits';
import { basketCart, bear, brass, cherry, escalator, looseDog, mallBlue, mallRailing, mallSign,
  queueRails, shoppingBag, steel, television, tumblingCarton, washer, type Escalator } from './black-friday-props';
import { dress } from './venue-dressing';
import type { PaintCtx, Rect, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const walkable = ([[0, 0], [world.width, 0], [world.width, world.height], [0, world.height]] as const)
  .map(([x, y]) => unproject(x, y));
const upper = 198;
const warm = 0xedca96, ivoryWall = 0xe8cca1, tiledBlue = 0xcae4e8, blueWall = 0xa5d1e0;
const rose = 0xdc6e97, leather = 0xcd7a64, sage = 0xa5c483, wood = 0xd49b5a;
const checkout = { u0: 366, v0: 711, u1: 983, v1: 1516 };
const bridge = { u0: 983, v0: 710, u1: 1470, v1: 925 };
const overlook = { u0: 1470, v0: 398, u1: 2823, v1: 925 };
const rightWing = { u0: 2490, v0: 925, u1: 2823, v1: 1729 };
const escalators: readonly Escalator[] = [
  { u: 845, v: 1516, width: 104, run: 370, rise: upper, up: true },
  { u: 1534, v: 925, width: 104, run: 358, rise: upper, up: false },
  { u: 2524, v: 1729, width: 112, run: 410, rise: upper, up: true },
  { u: 2651, v: 1729, width: 112, run: 410, rise: upper, up: false },
];
const moods: readonly CharacterExpression[] = ['stressed', 'annoyed', 'detached', 'surprised', 'stressed', 'annoyed', 'focused'];

function mallFloor(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  g.rect(0, 0, ctx.W, ctx.H).fill(0xd4cdb4);
  tiledDeck(g, {u0:-1150,v0:-1100,u1:4545,v1:4480}, -4, 0xd7d1b9, 106);
  const floors: [Rect, number, number][] = [
    [{u0:275,v0:370,u1:3095,v1:2460}, 0xd3d8cd, 75],
    [{u0:329,v0:1525,u1:869,v1:2294}, 0xe9ba7d, 57],
    [{u0:1085,v0:970,u1:2490,v1:1825}, tiledBlue, 55],
    [{u0:1270,v0:1893,u1:2315,v1:2480}, 0xe5b3ac, 57],
    [{u0:2800,v0:1180,u1:3520,v1:2300}, 0xd0c5e3, 60],
    [{u0:913,v0:1290,u1:1155,v1:2320}, 0xe7cf9a, 63],
    [{u0:1020,v0:2240,u1:1270,v1:2635}, 0xe5d3ae, 54],
    [{u0:100,v0:2295,u1:3420,v1:2542}, 0xc6c8c1, 62],
    [{u0:430,v0:2550,u1:3430,v1:3360}, 0xa0a3a2, 100],
    [{u0:-725,v0:776,u1:360,v1:1870}, 0xa4a69d, 97],
    [{u0:1035,v0:-572,u1:2500,v1:285}, 0xc2c2ab, 108],
    [{u0:3300,v0:730,u1:3760,v1:2470}, 0xa4a7a2, 100],
    [{u0:266,v0:247,u1:1180,v1:698}, 0xbdc9c3, 61],
    [{u0:2808,v0:625,u1:3320,v1:1150}, 0xbac6be, 63],
    [{u0:805,v0:3375,u1:2440,v1:3535}, 0xc1d2b1, 74],
  ];
  for (const [r, color, tile] of floors) tiledDeck(g,r,.3,color,tile);
  for (const [u,v,w,d] of [[865,1690,178,630],[1080,1822,1520,66],[2388,995,85,1130],[2825,952,84,1075]]) {
    isoFloor(g,u,v,w,d,0x8dcad0,1,false);
    if (w > d) for(const offset of [8,d-8]) line(g,P(u,v+offset,1),P(u+w,v+offset,1),ivory,2.2);
    else for(const offset of [8,w-8]) line(g,P(u+offset,v,1),P(u+offset,v+d,1),ivory,2.2);
  }
  for (let u=520; u<3170; u+=156) {
    line(g,P(u,2915,2),P(u+64,2915,2),ivory,4);
    line(g,P(u,2570,2),P(u,2800,2),0xe8e0bb,3);
    line(g,P(u+62,3095,2),P(u+62,3330,2),0xe8e0bb,3);
  }
  for (let u=953;u<1140;u+=26) line(g,P(u,2555,2),P(u,2765,2),ivory,9);
  for (let v=745;v<1800;v+=115) line(g,P(-590,v,2),P(-272,v,2),ivory,3);
  for (let u=1140;u<2400;u+=170) line(g,P(u,-540,2),P(u,-315,2),ivory,3);

  for (const [r,c] of [[checkout,0xe7bd9e],[bridge,0xe4e0bc],[overlook,0xcbd2d8],[rightWing,0xc9dae5]] as const)
    raisedDeck(ctx,r,upper,c,35);
  for (const gate of escalators) escalator(ctx,gate);
  for (const [v,start,end] of [[1511,375,832],[1511,953,978],[921,989,1525],[921,1645,2486],[1724,2496,2518],
    [1724,2641,2646],[1724,2773,2817]]) mallRailing(ctx,v,start,end,upper);
  for (const [z,c,axis,at,from,to,h] of [
    [upper,warm,'A',712,366,978,150],[upper,ivoryWall,'B',366,712,1245,153],
    [upper,blueWall,'A',398,1470,2820,158],[upper,blueWall,'B',2820,401,700,153],
    [upper,blueWall,'B',2820,795,1715,147],
    [0,warm,'A',1524,329,842,149],[0,warm,'B',329,1529,2001,144],
    [0,ivoryWall,'A',2293,327,690,102],[0,ivoryWall,'A',2293,820,954,102],
    [0,blueWall,'A',1058,1102,1512,133],[0,blueWall,'A',1058,1650,2399,133],
    [0,ivoryWall,'A',1894,1310,1740,121],[0,ivoryWall,'A',1894,1840,2290,121],
    [0,ivoryWall,'B',2301,1900,2180,123],
    [0,0xdbb8db,'A',1260,2840,3450,130],[0,0xdbb8db,'B',3350,1260,1650,126],
    [0,0xdbb8db,'A',2250,2905,3400,115],
  ] as const) facade(ctx,axis,at,from,to,z,h,c);

  for(const [at,from,to] of [[1517,377,823],[926,988,1515],[926,1668,2476],[1730,2500,2514],[1730,2779,2808]]){
    ctx.structure({u0:from,v0:at,u1:to,v1:at+3},'u',(g,s)=>{
      const left=s.from+3,right=s.to-3;
      wallQuad(g,'A',at+.4,left,right,7,upper-12,ivoryWall);
      if(right-left<26)return;
      wallQuad(g,'A',at+.8,left+4,right-4,16,113,mallBlue);
      wallQuad(g,'A',at+1,left+7,right-7,26,105,glass);
      const mid=(left+right)/2;
      line(g,P(mid,at+1.1,25),P(mid,at+1.1,106),navy,2.5);
      line(g,P(left+11,at+1.1,35),P(mid-5,at+1.1,95),ivory,2);
      line(g,P(mid+2,at+1.1,34),P(right-12,at+1.1,85),ivory,1.5);
      wallQuad(g,'A',at+1.2,mid-14,mid+12,51,72,s.index%2?cherry:gold,1,false);
      line(g,P(mid-10,at+1.4,62),P(mid+6,at+1.4,62),ivory,2);
    });
  }
  mallSign(ctx,'CUSTOMER SERVICE','A',1519,406,783,152,mallBlue,ivory,35);
  mallSign(ctx,'ORDER COLLECTION','A',930,1042,1460,151,navy,gold,38);
  mallSign(ctx,'DOORBUSTER','A',930,1820,2220,150,cherry,gold,42);

  for (const [u,v,w,d,brown] of [[582,1848,147,76,1],[737,2043,115,63,1],[1271,1564,116,67,0],
    [1600,1511,205,103,0],[1785,1715,145,71,0],[2020,1601,160,67,0],[2161,1658,126,81,0],
    [2305,1751,145,64,0],[1480,2269,105,48,0]] as const) spill(g,u,v,1,w,d,!!brown);
  for (let i=0;i<210;i++) {
    const u=425+(i*719)%2490,v=1155+(i*289)%1288;
    const p=P(u,v,1.1);
    if (i%3===0) g.poly([p.x,p.y,p.x+3,p.y-5,p.x+11,p.y-2,p.x+7,p.y+2]).fill([wood,ivory,leather][i%3]);
    else line(g,p,{x:p.x+3+i%5,y:p.y+1-i%3},[brass,steel,leather,mallBlue][i%4]);
  }
}

function actor(ctx: PaintCtx, u: number, v: number, z: number, want: {
  pose: PoseKind; cell?: number; sheet?: number; flip?: boolean; archetype?: Archetype; scale?: number;
}) {
  const p=P(u,v,z);
  if(p.x<23||p.x>ctx.W-23||p.y<45||p.y>ctx.H-18||!ctx.clear(p.x,p.y-43,14))return;
  const spec=ctx.director.next(p.x,p.y,{poses:[want.pose],archetype:want.archetype,
    expression:'stressed',flip:want.flip,scale:want.scale??.89});
  ctx.supportedChar(p.x,p.y,{...spec,noShadow:z>0,authoredFilename:want.cell?('sheet-0'+(want.sheet??3)+'-'+want.cell+'.webp'):undefined},depth(u,v)+1);
}

function peopleAlong(ctx: PaintCtx, points: readonly (readonly [number,number])[], z: number, step: number) {
  for (let i=1;i<points.length;i++) {
    const [u,v]=points[i-1],[endU,endV]=points[i];
    const n=Math.floor(Math.hypot(endU-u,endV-v)/step);
    for (let j=0;j<n;j++) {
      const t=(j+.49)/n, a=u+(endU-u)*t+ctx.r()*19-9,b=v+(endV-v)*t+ctx.r()*19-9;
      const p=P(a,b,z);
      if((z===0&&!ctx.isWalkable(a,b))||ctx.census.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<48))continue;
      setActor(ctx,a,b,z,{poses:j%5===0?['phone']:['carry','gesture','walk'],expression:moods[(i*2+j)%moods.length],scale:.83+ctx.r()*.16},19);
    }
  }
}

function counter(ctx: PaintCtx, u: number, v: number, length: number, axis: 'u'|'v', z: number, coffee: boolean) {
  const width=axis==='u'?length:69, run=axis==='u'?69:length;
  ctx.structure({u0:u,v0:v,u1:u+width,v1:v+run},axis,(g,{from,to})=>{
    const x=axis==='u'?from:u, y=axis==='v'?from:v;
    const w=axis==='u'?to-from:width,d=axis==='v'?to-from:run;
    const face=coffee?0xd08c59:mallBlue;
    box(g,x,y,w,d,58,face,z);
    box(g,x-1,y-1,w+2,d+2,8,ivory,z+58);
    const count=Math.floor((to-from)/39), at=(from+to)/2;
    for(let i=0;i<count;i++){
      const a=axis==='u'?from+13+i*39:x+18,b=axis==='v'?from+13+i*39:y+18;
      if(coffee&&i===1){
        box(g,a,b,28,28,33,steel,z+66);
        wallQuad(g,'A',b+28.6,a+4,a+24,z+79,z+93,navy);
        for(const off of [8,19]) drum(g,a+off,b+32,4,7,ivory,z+66);
      }else if(coffee){
        box(g,a,b,28,33,4,wood,z+66);
        for(const dx of [6,18]) for(const dy of [8,19]) drum(g,a+dx,b+dy,5,4,brass,z+70);
      }else{
        box(g,a,b,21,19,18,0x6a95ad,z+66);
        wallQuad(g,'A',b+19.5,a+3,a+18,z+70,z+81,glass);
        box(g,a+6,b+28,21,14,2,navy,z+66);
      }
    }
    line(g,P(axis==='u'?at-6:x+w,y+d,z+33),P(axis==='u'?at+6:x+w,y+d,z+33),shade(face,.63),3);
  });
}

function cafe(ctx: PaintCtx) {
  mallSign(ctx,'MALL CAFE','A',1529,375,719,114,0x5e5147,gold,44);
  for(const u of [438,557,676]) mallSign(ctx,'COFFEE','A',1530,u,u+93,72,0xab896b,ivory,20);
  for(const v of [2040,2162]) ctx.structure({u0:330,v0:v,u1:337,v1:v+92},'v',(g,s)=>{
    wallQuad(g,'B',333,s.from,s.to,10,105,warm);
    wallQuad(g,'B',334,s.from+5,s.to-5,31,96,glass);
    line(g,P(335,s.from+13,35),P(335,s.to-16,92),ivory,2);
  });
  counter(ctx,393,1640,349,'u',0,true);
  counter(ctx,393,1708,211,'v',0,true);
  peopleAlong(ctx,[[753,1678],[773,1806],[535,1806],[542,1961],[800,1958]],0,67);
  queueRails(ctx,[[758,1691],[820,1836],[603,1838]],0);
  for(const [i,[u,v]] of [[498,2040],[551,2197],[710,2097],[731,2211],[454,1958]].entries()){
    ctx.fixture(ellipseFootprint(u,v,35,32),g=>{
      drum(g,u,v,11,40,steel);drum(g,u,v,34,7,wood,40);
      drum(g,u+13,v-9,8,3,ivory,47);drum(g,u-12,v+12,6,13,i%2?cherry:ivory,47);
      drum(g,u+13,v-9,5,4,brass,50);
      box(g,u-14,v-13,14,18,1,ivory,47);
    });
    for(const [a,b] of [[u-63,v-13],[u+32,v+28]]) object(ctx,a,b,45,45,g=>chair(g,a,b,i%2?cherry:mallBlue));
    if(i%2!==0) seatGuest(ctx,u-43,v+10,40,'right',depth(u-19,v+32)+.2);
    if(i%3!==1) seatGuest(ctx,u+53,v+50,40,'left',depth(u+77,v+74)+.2);
    object(ctx,u+34,v-51,25,22,g=>shoppingBag(g,u+34,v-51,i%2?mallBlue:cherry));
  }
  actor(ctx,628,1590,0,{pose:'phone',scale:.87});
  actor(ctx,508,1586,0,{pose:'gesture',scale:.88});
  actor(ctx,586,1848,0,{pose:'gesture',cell:3,scale:.95});
  actor(ctx,665,1878,0,{pose:'lean',flip:true});
  signBoard(ctx,603,1919,125,'£9 SPILL',cherry,ivory);
  actor(ctx,803,2190,0,{pose:'gesture',archetype:'child',sheet:4,cell:1,scale:.81,flip:true});
}

function checkouts(ctx: PaintCtx) {
  mallSign(ctx,'BIG DEALS!','A',718,398,649,upper+112,cherry,gold,45);
  mallSign(ctx,'CHECKOUT','A',718,647,941,upper+104,navy,ivory,40);
  for(const [i,u] of [413,576,730].entries()){
    counter(ctx,u,774,113,'v',upper,false);
    actor(ctx,u-24,842,upper,{pose:'gesture',flip:i%2===0});
    peopleAlong(ctx,[[u+106,853],[u+105,1058],[u+89,1227],[u+104,1400]],upper,73);
    queueRails(ctx,[[u+70,883],[u+70,1221],[u+47,1270]],upper);
    basketCart(ctx,u+118,1270,upper,i+1);
  }
  for(const [u,v] of [[890,960],[801,1142],[549,1230],[893,1366]]) {
    object(ctx,u,v,35,27,g=>shoppingBag(g,u,v,rose,upper));
  }
  mallSign(ctx,'50% OFF','B',371,944,1084,upper+106,cherry,gold,40);
  mallSign(ctx,'DOORBUSTER','B',371,1099,1253,upper+105,navy,ivory,36);
  peopleAlong(ctx,[[920,1460],[786,1439],[596,1440],[474,1410]],upper,68);
}

function shelf(ctx: PaintCtx, u: number, v: number, width: number, model: 'tech'|'toy', z = 0) {
  ctx.structure({u0:u,v0:v,u1:u+width,v1:v+53},'u',(g,{from,to})=>{
    box(g,from,v,to-from,53,12,wood,z);
    box(g,from,v+3,to-from,9,106,model==='tech'?steel:leather,z+10);
    for(const height of [14,51,86]){
      box(g,from,v+7,to-from,45,5,model==='tech'?0xc6d1d0:warm,z+height);
      for(let a=from+7,i=0;a+19<to;a+=26,i++){
        if((i+Math.floor(from/90)+height)%5===0)continue;
        const color=[cherry,mallBlue,rose,sage,brass][(i+height+Math.floor(from/110))%5];
        if(model==='toy'&&i%3===1) bear(g,a+8,v+34,z+height+5,.22,color);
        else {
          box(g,a,v+30,18,17,18+i%2*5,color,z+height+5);
          wallQuad(g,'A',v+47.6,a+3,a+15,z+height+10,z+height+19,ivory);
        }
      }
    }
    box(g,from,v+3,to-from,27,5,ivory,z+119);
  });
}

function electronics(ctx: PaintCtx) {
  mallSign(ctx,'DIGITAL WORLD','A',1063,1682,2138,106,mallBlue,ivory,55);
  mallSign(ctx,'BLACK FRIDAY','A',1063,1116,1495,107,0x3d4550,gold,41);
  mallSign(ctx,'50% OFF','A',1064,2194,2360,94,cherry,gold,44);
  shelf(ctx,1114,1126,337,'tech');
  shelf(ctx,1814,1126,314,'tech');
  for(const [i,[u,v]] of [[1149,1359],[1279,1334],[1765,1222],[1884,1271],[2170,1114],[2240,1241],[2322,1374]].entries()){
    object(ctx,u,v,84,72,g=>{
      if(i%3===1) washer(g,u,v,58);
      else {
        box(g,u,v,84,58,51,steel);
        television(g,u+7,v+15,67,43,51,i%2?0x85aad4:0x8acfc7);
        box(g,u+17,v+42,35,10,5,navy,51);
      }
    });
  }
  const stacks = [[1869,1425,2],[1975,1401,3],[2059,1445,2],[1997,1538,1],[2134,1394,1],[1820,1540,1]];
  for (const [i,[u,v,tiers]] of stacks.entries()) object(ctx,u,v,78,73,g=>{
    box(g,u,v,78,73,7,wood);
    for(let j=0;j<tiers;j++){
      const w=70-j*9;
      if(i===2&&j===0)washer(g,u+4,v+4,65,7);
      else carton(g,u+4+j*6,v+4+j*4,w,w*.86,j===0?66:52,cardboard,j===0?7:73+(j-1)*52);
    }
  });
  mallSign(ctx,'DOMINO EFFECT','A',1433,1845,2175,244,0x434852,gold,42);
  const signal = ctx.overlay.addChild(new Graphics());
  for(const u of [1850,2168]) line(signal,P(u,1433,266),P(u,1433,320),navy,2);
  for(const [u,v,z,w,tilt] of [[2060,1515,171,61,-.31],[2119,1562,111,72,.51],[2151,1624,69,67,1.05],
    [2184,1692,32,55,1.49],[2260,1600,26,48,-.88],[1991,1622,33,49,.37]]){
    ctx.fixture({u0:u-22,v0:v-20,u1:u+24,v1:v+25},g=>tumblingCarton(g,u,v,z,w,tilt));
  }
  for(const [i,[u,v]] of [[1730,1536],[1800,1672],[1900,1772],[1953,1714],[2070,1720],[2205,1783],[2323,1591],[2246,1499],
    [1778,1417],[1652,1551],[2274,1921],[2210,1877],[1460,1620],[2410,1836]].entries()){
    object(ctx,u,v,32,30,g=>{
      if(i%3===1)shoppingBag(g,u,v,i%2?cherry:sage);
      else carton(g,u,v,27+i%3*6,27,13+i%4*4,cardboard,0,i%2===0);
    });
  }
  actor(ctx,1459,1421,0,{pose:'gesture',cell:1,scale:.96});
  actor(ctx,1561,1410,0,{pose:'gesture',cell:2,scale:.95});
  ctx.prop(depth(1517,1415)+5,g=>television(g,1478,1410,84,49,36,0x89bacd));
  actor(ctx,2028,1670,0,{pose:'gesture',scale:.93,flip:true});
  actor(ctx,2217,1640,0,{pose:'lean',flip:true});
  actor(ctx,1865,1678,0,{pose:'gesture',cell:4,flip:true});
  for(const [i,[u,v]] of [[1203,1503],[1705,1367],[2320,1450],[2396,1663],[2316,1953],[1442,1746]].entries()){
    basketCart(ctx,u,v,0,i%4);
  }
  signBoard(ctx,1260,1697,146,'WAS £499',cherry,ivory);
  signBoard(ctx,1282,1843,146,'NOW £499',navy,gold);
}

function toys(ctx: PaintCtx) {
  mallSign(ctx,'TOY BOX','A',1899,1341,1680,90,cherry,ivory,42);
  mallSign(ctx,'SALE!','B',2305,1923,2100,89,cherry,gold,41);
  shelf(ctx,1780,1940,425,'toy');
  ctx.fixture(ellipseFootprint(1511,2000,54,43),g=>{
    drum(g,1511,2000,43,17,leather);
    bear(g,1511,2000,17,1.63,0xdf6197);
  });
  for(const [i,[u,v]] of [[1638,2093],[2035,2134],[2153,2217]].entries()){
    object(ctx,u,v,91,57,g=>{
      box(g,u,v,91,57,43,i===1?mallBlue:leather);
      wallQuad(g,'A',v+57.5,u+4,u+87,18,41,glass);
      for(let a=u+12;a<u+81;a+=24)bear(g,a,v+36,43,.31,[gold,sage,rose][i]);
    });
  }
  for(const [i,[u,v]] of [[1572,2049],[1697,2145],[1734,2164],[1761,2194],[1814,2220],[2043,2283],[2090,2225],[2203,2294]].entries()){
    object(ctx,u,v,22,26,g=>{
      if(i%3===0)bear(g,u+10,v+11,0,.34,[rose,cherry,sage][i%3]);
      else carton(g,u,v,19,21,13,[rose,mallBlue,brass][i%3],0,i%2===0);
    });
  }
  actor(ctx,1551,2079,0,{pose:'gesture',archetype:'child',sheet:4,cell:1,scale:.86});
  actor(ctx,1722,2192,0,{pose:'walk',archetype:'child',sheet:4,cell:2,scale:.88,flip:true});
  actor(ctx,1989,2194,0,{pose:'walk',archetype:'child',sheet:4,cell:3,scale:.87,flip:false});
  actor(ctx,1810,2236,0,{pose:'carry',sheet:4,cell:4,scale:.91,flip:true});
  queueRails(ctx,[[1397,2130],[1650,2245],[1810,2228],[1890,2242]],0);
  actor(ctx,2193,2320,0,{pose:'lean',scale:.86});
}

function upperStores(ctx: PaintCtx) {
  mallSign(ctx,'BLACK FRIDAY','A',403,1525,1845,upper+120,0x414a50,gold,44);
  mallSign(ctx,'DOORBUSTER','A',404,1910,2220,upper+119,cherry,ivory,44);
  mallSign(ctx,'SECURITY','A',405,2445,2778,upper+118,0x4d636b,gold,44);
  for(const u of [1530,1646,1765,1903,2021,2140,2300,2442,2675]) {
    ctx.prop(depth(u+55,404),g=>glassPane(g,u,403,98,upper+27,65));
  }
  counter(ctx,2448,492,225,'u',upper,false);
  for(const [u,v] of [[2538,449],[2684,503],[2409,639]]) {
    actor(ctx,u,v,upper,{pose:'gesture',cell:4,flip:u%2===0,scale:.84+u%11*.01});
  }
  for(const [i,[u,v]] of [[1533,481],[1733,478],[1927,489],[2117,482],[2660,1110],[2670,1367],[2530,1510]].entries()){
    object(ctx,u,v,89,65,g=>{
      box(g,u,v,89,65,47,i%2?mallBlue:ivoryWall,upper);
      if(i%3===0)television(g,u+8,v+13,72,41,upper+47);
      else carton(g,u+12,v+10,64,41,33,cardboard,upper+47);
    });
  }
  for(const v of [1060,1290,1520]) mallSign(ctx,'SALE!','B',2824,v,v+134,upper+107,cherry,gold,37);
  for(const [start,end,v] of [[411,946,1317],[1010,1515,833],[1667,2407,787],[1685,2472,867],[1523,2390,652],[2452,2775,759]]){
    peopleAlong(ctx,[[start,v],[end,v]],upper,74);
  }
  peopleAlong(ctx,[[2610,926],[2558,1110],[2568,1400],[2560,1660]],upper,80);
  peopleAlong(ctx,[[2750,930],[2733,1200],[2772,1432],[2754,1673]],upper,82);
  for(const [u,v] of [[1802,888],[2152,886],[2361,889]]) actor(ctx,u,v,upper,{pose:'lean',flip:true,scale:.84});
  for(const [i,gate] of escalators.entries()){
    for(let j=1;j<8;j++){
      const t=j/8, u=gate.u+gate.width*(j%2===0?.33:.67),v=gate.v+gate.run*t;
      const z=gate.rise*(1-t);
      actor(ctx,u,v,z,{pose:j%2?'carry':'walk',cell:j===2&&i!==0?6:undefined,flip:gate.up,scale:.83+((i+j)%4)*.034});
    }
    for(const offset of [12,62]) object(ctx,gate.u+offset,gate.v+gate.run+24,33,38,g=>carton(g,gate.u+offset,gate.v+gate.run+24,33,38,32,cardboard,0,offset===62));
  }
}

function planter(ctx: PaintCtx, u: number, v: number, z = 0) {
  ctx.fixture(ellipseFootprint(u,v,23,19),g=>{
    drum(g,u,v,22,26,leather,z);
    drum(g,u,v,18,3,0x60564a,z+26);
    const p=P(u,v,z+29);
    for(const [i,[x,y]] of [[-32,-48],[-27,-73],[-8,-78],[8,-89],[31,-70],[36,-51],[17,-60]].entries()){
      g.moveTo(p.x,p.y).quadraticCurveTo(p.x+x*.94,p.y+y*.39,p.x+x,p.y+y)
        .quadraticCurveTo(p.x+x*.45-5,p.y+y*.72,p.x,p.y).fill(i%2?0x76bf88:sage).stroke(fine);
      line(g,p,{x:p.x+x*.87,y:p.y+y*.85},0x69ae7c);
    }
  });
}

function bench(ctx: PaintCtx, u: number, v: number, z = 0) {
  object(ctx,u,v,108,37,g=>{
    for(const a of [u+8,u+91]) box(g,a,v+4,8,29,25,navy,z);
    box(g,u,v,108,37,6,wood,z+25);
    box(g,u,v,108,8,28,mallBlue,z+31);
    line(g,P(u+4,v+22,z+31.3),P(u+103,v+22,z+31.3),shade(wood,.76));
  });
}

function sideShops(ctx: PaintCtx) {
  mallSign(ctx,'DOORBUSTER','A',1265,2892,3332,100,cherry,ivory,46);
  mallSign(ctx,'50% OFF','B',3354,1300,1480,98,navy,gold,40);
  mallSign(ctx,'RETURNS','A',2255,2990,3318,90,cherry,gold,40);
  shelf(ctx,2888,1313,414,'tech');
  counter(ctx,3015,2159,250,'u',0,false);
  actor(ctx,3101,2110,0,{pose:'gesture',flip:true});
  for(const [i,[u,v]] of [[2945,1477],[3001,1654],[3172,1522],[3195,1859],[2940,2194],[3078,2289],
    [2810,1969],[2706,2189],[2421,2270],[936,2022],[778,2423],[1074,2344],[1143,2059]].entries()){
    if(i%3===0)basketCart(ctx,u,v,0,i%4);
    else object(ctx,u,v,45,42,g=>{
      carton(g,u,v,44,39,32,cardboard,0,i%2===0);
      if(i%3===1)shoppingBag(g,u+27,v+24,i%2?rose:cherry);
    });
  }
  for(const [u,v,z] of [[815,1575,0],[1052,2228,0],[1122,1845,0],[2747,2308,0],[2911,1691,0],
    [3218,1748,0],[2429,1177,upper],[2793,922,upper],[1015,749,upper],[2200,2619,0],[3286,806,0],[1110,-131,0]]){
    planter(ctx,u,v,z);
  }
  for(const [u,v,z] of [[1949,737,upper],[2291,630,upper],[2620,1203,upper],[2885,1781,0],[2722,2310,0],
    [2340,2513,0],[890,2440,0],[905,1958,0],[88,1302,0],[3074,830,0]]){
    bench(ctx,u,v,z);
    object(ctx,u+119,v+3,31,32,g=>{
      if(z===0)refuseBin(g,u+119,v+3,steel);
      else {drum(g,u+130,v+12,14,31,steel,z);drum(g,u+130,v+12,14,3,navy,z+31);}
    });
  }
  looseDog(ctx,2876,2056);
  actor(ctx,2822,2065,0,{pose:'walk',cell:4});
  actor(ctx,2948,2086,0,{pose:'gesture',flip:true,scale:.89});
  actor(ctx,3030,2376,0,{pose:'carry',cell:5,scale:.93});
  for(const [i,[u,v]] of [[2760,2394],[2787,2426],[2797,2393],[2832,2394],[2848,2424]].entries()) {
    object(ctx,u,v,35,31,g=>shoppingBag(g,u,v,[cherry,brass,mallBlue,rose,sage][i]));
  }
  const pillow=P(2814,2415,34);
  const sleeper=ctx.director.next(pillow.x,pillow.y,{poses:['lean'],modes:['P'],expression:'detached',scale:.36,flip:false});
  ctx.supportedChar(pillow.x,pillow.y,{...sleeper,authoredFilename:'sheet-04-6.webp',noShadow:true},depth(2857,2430));
  signBoard(ctx,2741,2519,122,'REST AREA',mallBlue,ivory);
}

function entrance(ctx: PaintCtx) {
  const at=2293;
  for(const [u0,u1] of [[694,720],[795,821]]) facade(ctx,'A',at,u0,u1,0,134,ivoryWall);
  ctx.prop(depth(753,at),g=>{
    wallQuad(g,'A',at,693,821,112,137,mallBlue);
    for(const u of [700,766]){
      wallQuad(g,'A',at+.5,u,u+45,0,110,glass,.39);
      line(g,P(u+7,at+1,13),P(u+37,at+1,96),ivory,2);
      line(g,P(u+25,at+1,53),P(u+39,at+1,53),navy,3);
    }
  });
  mallSign(ctx,'MALL ENTRANCE','A',at+2,694,821,124,navy,ivory,24);
  queueRails(ctx,[[701,2321],[697,2390],[920,2390],[925,2478],[1030,2484]],0);
  queueRails(ctx,[[825,2325],[825,2350],[972,2350],[977,2438],[1080,2440]],0);
  peopleAlong(ctx,[[758,2328],[760,2367],[950,2367],[953,2455],[1162,2456]],0,56);
  peopleAlong(ctx,[[713,2354],[737,2408],[884,2420],[887,2493],[1120,2510]],0,58);
  peopleAlong(ctx,[[1050,2303],[913,2311],[888,2280],[1003,2200]],0,60);
  for(const [u,v,flip] of [[672,2326,false],[824,2336,true],[989,2505,false]] as const)
    actor(ctx,u,v,0,{pose:'gesture',cell:4,flip,scale:.88});
  signBoard(ctx,649,2417,126,'ONE AT A TIME',cherry,ivory);
}

function parking(ctx: PaintCtx) {
  const rows=[[520,2670,10,232],[648,2950,11,222],[929,3150,10,220],[1240,3500,5,220],[-250,1080,3,230],
    [-490,1450,3,227],[1170,-477,5,238],[1330,-730,4,219],[3352,973,2,235],[3480,1349,2,222],[3455,1848,3,210]];
  const color=[0xbc3e3a,0x51a3c6,0x95b870,0xdb9827,0xd1c2af,0xbb8bb8,0xc96238,0xe8d9b2];
  for(const [row,[start,v,count,step]] of rows.entries()){
    for(let j=0;j<count;j++){
      const u=start+j*step+(j*39+row*13)%55;
      const b=v+(j*29+row*47)%82-39;
      const p=P(u,b);
      if(p.x < -120 || p.x > ctx.W+100 || p.y < -50 || p.y > ctx.H+70)continue;
      const model=(j+row*3)%9===5?'van':(j+2*row)%4===3?'estate':'hatch';
      const [w,d]=vehicleSize[model];
      object(ctx,u,b,w,d,g=>vehicle(g,u,b,model,color[(row+j*3)%color.length],(j+row)%7===3));
    }
  }
  for(const [u,v] of [[589,2517],[1099,2600],[1750,2490],[2330,2605],[2869,2416],[3100,2430],[3393,1529],[-273,1411],[1440,-294]]){
    ctx.fixture(ellipseFootprint(u,v,14,14),g=>lamp(g,u,v,113));
  }
  peopleAlong(ctx,[[367,2337],[680,2344],[950,2290]],0,76);
  peopleAlong(ctx,[[875,2554],[1152,2548],[1536,2489],[1893,2506],[2265,2490],[2745,2512]],0,80);
}

function pickupAndTrolleys(ctx: PaintCtx) {
  facade(ctx,'A',297,468,1090,0,120,blueWall);
  mallSign(ctx,'CLICK & COLLECT','A',302,530,988,92,mallBlue,ivory,38);
  counter(ctx,532,390,295,'u',0,false);
  actor(ctx,649,350,0,{pose:'gesture',cell:4});
  actor(ctx,702,542,0,{pose:'gesture',sheet:4,cell:5,scale:.92});
  peopleAlong(ctx,[[741,505],[869,540],[872,630],[543,632]],0,70);
  queueRails(ctx,[[760,510],[937,509],[938,580],[592,580]]);
  signBoard(ctx,2880,782,143,'TROLLEY RETURN',cherry,ivory);
  for(const [u,v] of [[2910,885],[2987,885],[3064,885],[2964,970],[3043,970],[3120,970]]) basketCart(ctx,u,v,0,0);
  for(const [u,v] of [[406,500],[1020,503],[1049,639],[2848,1019],[3201,837],[3260,1082],[1292,3444],[1611,3450]]) planter(ctx,u,v);
  for(const [u,v] of [[448,547],[962,602],[3163,1052],[1490,3446],[1821,3453]]) bench(ctx,u,v);
  for(const [u,v] of [[882,374],[964,407],[1010,379],[3169,956],[3227,1013]])
    object(ctx,u,v,49,43,g=>carton(g,u,v,48,39,42,cardboard,0,u%3===0));
}

function patrons(ctx: PaintCtx) {
  queueRails(ctx,[[952,1540],[963,1688],[1038,1740],[1020,2006],[1180,2040],[1138,2201]]);
  peopleAlong(ctx,[[913,1626],[922,1744],[974,1862],[965,1970],[1121,2019],[1098,2190]],0,66);
  for(const [i,[u,v]] of [[1027,1644],[1047,1889],[1080,2151],[1144,2460],[2380,1520],[1303,1773]].entries())
    basketCart(ctx,u,v,0,i%4);
  distributeCast(ctx,[
    [303,1570,869,2280,8,14,0,['carry','walk','lean','gesture']],
    [887,1570,1265,2409,9,16,0,['carry','walk','gesture']],
    [1111,1120,1472,1706,7,10,0,['walk','gesture','phone','carry']],
    [1470,1190,2435,1838,17,12,0,['carry','gesture','lean','walk']],
    [997,1855,2438,2021,24,4,0,['walk','carry','gesture']],
    [1345,1978,2256,2450,14,9,0,['walk','gesture','carry']],
    [2465,1270,2500,2188,2,18,0,['carry','walk','phone']],
    [2775,1358,3300,2423,10,13,0,['walk','carry','gesture','phone']],
    [3430,1350,3637,2091,4,10,0,['walk','phone']],
    [377,2287,1151,2554,16,7,0,['carry','walk','gesture']],
    [1165,2475,3020,2610,25,3,0,['walk','gesture','carry']],
    [-337,1101,230,1757,6,8,0,['carry','walk']],
    [1070,-341,2280,273,15,7,0,['walk','carry','phone']],
    [340,490,1060,713,12,4,0,['carry','walk','phone']],
    [340,362,1075,669,11,6,0,['carry','gesture','phone']],
    [2810,768,3280,1149,7,5,0,['carry','walk','gesture']],
    [1070,3358,1835,3463,12,2,0,['carry','walk']],
  ],moods);
}

function dressing(ctx: PaintCtx) {
  dress(ctx, { colors: [0xe24b4b, 0x2f7fc1, 0xf2b632, 0x8a5cc7, 0x2fa58a], tables: [[74, 0, 90, 8]], umbrellas: true, plants: [[70, 60, 100, 80]],
    gags: [[70, 22, 'NO BITING IN THE QUEUE'], [45, 66, 'FOUGHT FOR A TOASTER'], [22, 12, '10% OFF DIGNITY'], [84, 78, 'HUSBAND CRÈCHE'], [14, 44, 'I ONLY CAME FOR SOCKS']], stunts: [[62, 56, 'bin'], [78, 26, 'case']], stalls: [[84, 13, 'REGRET REFUNDS', 'boxes']] });
}

export function blackFridayBlueprint(): SceneBlueprint {
  return {
    id:'black-friday',biome:'black-friday',environmentMode:'open',world,walkablePolygon:walkable,
    style:{},floorZones:[],decor:mallFloor,landmarks:[],props:[cafe,checkouts,electronics,toys,upperStores,sideShops,entrance,parking,pickupAndTrolleys,dressing,patrons],
    shadowTint:()=>0xadb4b2,targetTint:0xe8d0bd,camouflageCount:39,crowdIntensity:0,
    crowdConfig:{minPerSector:0,maxCharacters:760,spacingScale:1,archetypeWeights:{average:7,stocky:3,elderly:1,tall_lanky:1},
      heldProps:['carry','phone','coffee']},
    queues:[],rings:[],microStories:[],microStoryCount:0,clusters:{count:0,per:0},strays:0,
    ...supportedHunt('black-friday',{u:1780,v:1791,z:31},[
      {u:548,v:2129,z:53},{u:2280,v:537,z:upper+65},{u:2208,v:1544,z:102},
    ],[
      {u:1620,v:2305,z:69},{u:673,v:1119,z:upper+43},{u:2871,v:2256,z:49},
    ],cardboard),
  };
}
