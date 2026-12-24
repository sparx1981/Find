import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, shade, unproject, wallQuad } from '../engine/iso';
import { floorBoundary, rectangleFootprint } from '../engine/spatial';
import { box, drum, fine, gold, ink, ivory, line, navy, plane, red, vehicle, vehicleSize, type Vehicle } from './iso-fittings';
import { carton, chair, dresser, object, refuseBin, saleTable, signBoard } from './moving-props';
import { streetLamp, tree } from './moving-street';
import { counterCart, glazed, paper, streetSign } from './tax-office';
import { distributeCast, panelWall, setActor, supportedHunt, tiledDeck } from './scene-details';
import { dress } from './venue-dressing';
import type { PaintCtx, Rect, SceneBlueprint } from './schema';
import { seatGuest } from './seating';

const world={width:4096,height:2732};
const road=0x99a09b, cream=0xe8d3a7, lawn=0xc3d39e, teal=0x82bdb1, orange=0xe2712d, brick=0xd48050;
const reception={u0:527,v0:1588,u1:1152,v1:2268};
const garage={u0:548,v0:1009,u1:1046,v1:1477};
const ramp={u0:2326,v0:861,u1:2772,v1:1113};
const cafe={u:1498,v:2465};
const locker={u:1953,v:1334};
const courseCar={u:1994,v:2104};
const garageDesk={u:738,v:1064};
const lockerTop={u:locker.u+37,v:locker.v+35,z:87};
const receptionDesk={u:634,v:2055};

function uStripe(g:Graphics,u:number,v:number,length:number,width:number,color:number) {
  isoFloor(g,u,v,length,width,color,.94,false);
}
function arrows(g:Graphics,u:number,v:number) {
  plane(g,[{u,v:v+9},{u:u+51,v:v+9},{u:u+51,v:v+19},{u:u+83,v},
    {u:u+51,v:v-19},{u:u+51,v:v-9},{u,v:v-9}],ivory,false);
}
function inset(g:Graphics,r:Rect) {
  const {u0,v0,u1,v1}=r;
  isoFloor(g,u0,v0,u1-u0,v1-v0,0xb8c2a8);
  for(const u of [u0+5,u1-8]) isoFloor(g,u,v0+5,4,v1-v0-10,ivory);
  for(const v of [v0+5,v1-8]) isoFloor(g,u0+5,v,u1-u0-10,4,ivory);
}
function roadway(ctx:PaintCtx) {
  const g=ctx.ground.addChild(new Graphics());
  g.rect(0,0,ctx.W,ctx.H).fill(lawn);
  for(const [u,v,w,d,c] of [[260,310,2530,2210,cream],[1133,525,1694,1994,road],
    [1401,2182,1697,440,0xc2c4a2],[2750,883,760,2204,road],[488,715,614,178,0xc3c6aa],
    [828,2580,661,510,0xdcdaa7],[1918,2640,980,510,0xccd8a2],[930,3040,1133,549,0xccd8a2],[1122,46,1100,501,0xdfd9a6],[-390,980,478,573,0xb3d298]]) isoFloor(g,u,v,w,d,c);
  for(const r of [
    {u0:1709,v0:2001,u1:2650,v1:2377},{u0:1669,v0:1380,u1:2562,v1:1781},
    {u0:1865,v0:695,u1:2300,v1:1177},{u0:1116,v0:720,u1:1523,v1:963},
    {u0:1157,v0:1022,u1:1543,v1:1353},{u0:2692,v0:1605,u1:3128,v1:2097},
    {u0:1185,v0:3200,u1:1840,v1:3441},{u0:1603,v0:151,u1:2109,v1:453},
  ]) inset(g,r);
  for(let u=871;u<3510;u+=115){
    for(const v of [1202,1880,2517,3050])uStripe(g,u,v,57,4,ivory);
    for(const v of [1858,1910])uStripe(g,u,v,105,2,0x878f89);
  }
  for(let v=800;v<3080;v+=129)uStripe(g,2895,v,4,55,ivory);
  for(const u of [1631,2783,3320])for(let v=1001;v<2691;v+=41)
    uStripe(g,u,v,41,19,0xe8e7ba);
  for(const [u,v] of [[1180,640],[1210,1640],[1505,1890],[2335,1245],[2665,2590],[2977,2276],[3060,835]])arrows(g,u,v);
  for(const [u,v,w,d] of [[1380,1474,172,174],[1614,1029,104,127],[2485,1198,163,105],[1254,1864,265,213],
    [2654,2373,148,89],[2562,2743,330,159],[2890,550,217,157]]){
    isoFloor(g,u,v,w,d,0xc0c6a1);
    isoFloor(g,u+8,v+8,w-16,d-16,0xbdd295);
    for(let a=u+16;a<u+w-16;a+=33)for(let b=v+15;b<v+d-11;b+=29){
      line(g,P(a,b),P(a+11,b-6),0xa3c681);
      if((a+b)%3===0)drum(g,a+4,b+5,2.6,3,gold);
    }
  }
  for(let y=30;y<ctx.H;y+=33)for(let x=15;x<ctx.W;x+=41){
    const a=x+ctx.r()*27,b=y+ctx.r()*20,{u,v}=unproject(a,b);
    const col=u>1135&&v<2550?0x89918a:0xb5cb93;
    line(g,{x:a,y:b},{x:a+4+ctx.r()*9,y:b+2},col,1);
  }
}

function bayRoof(ctx:PaintCtx,r:Rect,color:number,h:number,name:string) {
  const {u0,v0,u1,v1}=r;
  ctx.fixture(r,g=>{
    box(g,u0,v0,u1-u0,v1-v0,h,color);
    box(g,u0-5,v0-8,u1-u0+10,v1-v0+16,14,teal,h);
    for(let v=v0+12;v<v1-9;v+=16)line(g,P(u0+7,v,h+14.5),P(u1-7,v,h+14.5),shade(teal,.65));
    for(let a=v0+29;a<v1-80;a+=105)glazed(g,{plane:'B',at:u1+.5},a,a+70,43,83);
    for(let a=u0+33;a<u1-62;a+=99)glazed(g,{plane:'A',at:v1+.5},a,a+64,48,86);
    for(let z=21;z<h-1;z+=15){
      line(g,P(u1+.7,v0,z),P(u1+.7,v1,z),shade(color,.66));
      line(g,P(u0,v1+.7,z),P(u1,v1+.7,z),shade(color,.65));
    }
    streetSign(ctx,g,{plane:'B',at:u1+1},v0+21,Math.min(232,v1-v0-34),h-36,name,navy);
    for(const [u,v] of [[u0+34,v0+46],[u1-88,v1-123]])box(g,u,v,61,72,18,0xd5d5a8,h+14);
  });
}

function centre(ctx:PaintCtx) {
  const g=ctx.ground.addChild(new Graphics());
  tiledDeck(g,reception,0,0xe4d2a5,55);
  tiledDeck(g,garage,0,0xc3d5b7,61);
  panelWall(g,'B',reception.u0,reception.v0,reception.v1,0,185,0xe9bf8b,teal);
  panelWall(g,'A',reception.v0,reception.u0,reception.u1,0,177,0xdab888,teal);
  for(let v=1644;v<2245;v+=130)glazed(g,{plane:'B',at:reception.u0+.8},v,v+86,62,92);
  for(let u=592;u<1130;u+=132)glazed(g,{plane:'A',at:reception.v0+.8},u,u+83,59,91);
  streetSign(ctx,g,{plane:'B',at:reception.u0+2},1725,277,147,'DRIVING TEST CENTRE',navy);
  panelWall(g,'B',garage.u0,garage.v0,garage.v1,0,159,0xccd2af,teal);
  panelWall(g,'A',garage.v0,garage.u0,garage.u1,0,146,0xb2ceb5,teal);
  for(let v=1044;v<1430;v+=104)glazed(g,{plane:'B',at:garage.u0+1},v,v+66,52,81);
  streetSign(ctx,g,{plane:'B',at:garage.u0+3},1109,245,116,'VEHICLE CHECK',navy);
  for(const r of [reception,garage]){
    ctx.obstacle(rectangleFootprint({u0:r.u0-9,v0:r.v0,u1:r.u0+7,v1:r.v1}));
    for(const v of [r.v0+8,r.v1-39])object(ctx,r.u1-17,v,26,26,g=>box(g,r.u1-17,v,26,26,156,0xd5b175));
  }
  const {u,v}=receptionDesk;
  object(ctx,u,v,111,175,p=>{
    box(p,u,v,111,175,68,0xcb9a60);
    box(p,u-4,v-4,119,183,7,cream,68);
    for(const a of [v+15,v+63,v+118])paper(p,u+29,a,75.7,36,25);
    box(p,u+62,v+125,38,31,30,0x90b9ac,75);drum(p,u+70,v+28,5,13,gold,75);
  });
  for(const [u,v,seated] of [[665,1696,true],[821,1745,true],[923,1811,false],[740,1945,true],[839,2142,false]] as const){
    object(ctx,u,v,45,45,g=>chair(g,u,v,teal));
    if(seated)seatGuest(ctx,u+26,v+23,40,'right',depth(u+45,v+45)+.1);
  }
  object(ctx,garageDesk.u,garageDesk.v,48,103,g=>dresser(g,garageDesk.u,garageDesk.v,orange));
  object(ctx,666,1146,93,61,g=>{
    box(g,666,1146,93,61,61,teal);box(g,660,1146,100,65,5,cream,61);
    for(const u of [676,697,726])drum(g,u,1164,7,10,gold,66);
  });
  bayRoof(ctx,{u0:-60,v0:587,u1:317,v1:1060},brick,231,'WORKSHOP');
  bayRoof(ctx,{u0:-96,v0:1230,u1:240,v1:1707},brick,213,'TYRES & TESTS');
  bayRoof(ctx,{u0:2895,v0:524,u1:3217,v1:810},0xcdc595,181,'MAINTENANCE');
  bayRoof(ctx,{u0:346,v0:2655,u1:707,v1:3101},0xd49f69,221,'INSTRUCTOR PARKING');
  bayRoof(ctx,{u0:1285,v0:72,u1:1590,v1:367},0xd6b78d,159,'SERVICE GATE');
  bayRoof(ctx,{u0:1144,v0:3014,u1:1459,v1:3198},0xc4cc9f,128,'CONES & KIT');
  for(const [u,v,s] of [[560,700,1.05],[1055,2385,.78],[2505,1252,.77],[1439,1933,.8],[2673,2456,.76],
    [1090,2937,1.19],[1655,3165,.91],[1879,2744,1.15],[1822,439,.91],[2644,697,1.1],[977,432,1.18],[3290,1095,1.02]])tree(ctx,u,v,s);
}

function learner(g:Graphics,u:number,v:number,color:number,kind:Vehicle,z=0) {
  g.save().translateTransform(0,-z);
  vehicle(g,u,v,kind,color,false);
  const w=vehicleSize[kind][0];
  box(g,u+w*.39,v+17,32,26,12,ivory,83);
  wallQuad(g,'A',v+43.7,u+w*.39+5,u+w*.39+9,85,93,red,1,false);
  wallQuad(g,'A',v+43.9,u+w*.39+6,u+w*.39+17,85,87,red,1,false);
  g.restore();
}
function cone(g:Graphics,u:number,v:number,c:number,z=0) {
  box(g,u-9,v-9,18,18,3,navy,z);
  // The tapered cone has alternate bands.
  const a=P(u,v,z+3),b=P(u,v,z+29);
  g.moveTo(a.x-9,a.y).lineTo(b.x-2,b.y+1).quadraticCurveTo(b.x,b.y-2,b.x+2,b.y+1)
    .lineTo(a.x+9,a.y).quadraticCurveTo(a.x,a.y+6,a.x-9,a.y).fill(c).stroke(fine);
  line(g,{x:a.x-5,y:a.y-9},{x:a.x+5,y:a.y-9},ivory,3);
}

function course(ctx:PaintCtx) {
  const {u0,v0,u1,v1}=ramp;
  ctx.fixture(ramp,g=>{
    const top=2486;
    for(const v of [v0,v1-10])plane(g,[{u:u0,v},{u:u1,v},{u:u1,v,z:72},{u:top,v,z:72}],0xd2b487);
    plane(g,[{u:u0,v:v0},{u:top,v:v0,z:72},{u:top,v:v1,z:72},{u:u0,v:v1}],0xaec0a9);
    plane(g,[{u:top,v:v0,z:72},{u:u1,v:v0,z:72},{u:u1,v:v1,z:72},{u:top,v:v1,z:72}],0xb0c5ab);
    const heightAt=(u:number)=>72*Math.min(1,(u-u0)/(top-u0));
    for(let u=u0+15;u<u1-10;u+=20){
      const h=heightAt(u);
      line(g,P(u,v0+5,h),P(u,v1-5,h),0x98b49d,1.5);
    }
    for(const v of [v0+3,v1-4]){
      for(let u=u0+10;u<u1;u+=46){
        const h=heightAt(u);
        line(g,P(u,v,h),P(u,v,h+42),navy,3);
      }
      line(g,P(u0+8,v,44),P(top,v,114),gold,5);
      line(g,P(top,v,114),P(u1,v,114),gold,5);
    }
    learner(g,2511,929,0xcd9676,'hatch',72);
  });
  signBoard(ctx,2763,1194,105,'HILL START',navy,ivory);
  signBoard(ctx,2468,1731,112,'REVERSE',navy,ivory);
  signBoard(ctx,2631,2149,123,'PARALLEL PARK',navy,ivory);
  const cars = [
    [courseCar.u,courseCar.v,0xcd6a50,'hatch'],[2312,2104,0x5ea3c4,'estate'],
    [1888,1538,0xb3cd87,'hatch'],[2140,1629,0xd99f3a,'hatch'],[1648,2330,0xc3aac6,'estate'],
    [1209,1085,0xd5855f,'hatch'],[818,1270,0x9fc4b1,'estate'],[1187,830,0xccc28f,'van'],
    [2884,1765,0xe3aa3c,'hatch'],[3087,2008,0x93c5bd,'hatch'],[3048,2600,0xcb7e69,'van'],
    [1508,2641,0x83c4a9,'estate'],[906,2490,0xc5be9e,'hatch'],[3235,1202,0x81b0c8,'estate'],[1495,3260,0xd68659,'estate'],[1741,294,0x87bdb5,'hatch'],
  ] as const;
  for(const [u,v,c,kind] of cars){
    const [w,d]=vehicleSize[kind];
    object(ctx,u,v,w,d,g=>learner(g,u,v,c,kind));
  }
  const cones=Array.from({length:22},(_,i)=>[i%2?1740+i*35:2677,1390+(i*41)%350]);
  cones.push(...[[1732,2065],[1871,2033],[2260,2159],[2445,2176],[2552,2258],[2478,989],[2455,1140],[1901,1021],[1930,984],[1436,1176]]);
  for(const [i,[u,v]] of cones.entries())object(ctx,u-10,v-10,20,20,g=>cone(g,u,v,i%8===0?gold:orange));
  for(const [u,v] of [[2080,1384],[2259,1427],[2497,1540]])object(ctx,u-10,v-10,20,20,g=>{
    drum(g,u,v,10,7,navy);drum(g,u,v,4,91,orange,7);
    const p=P(u,v,95);
    g.ellipse(p.x,p.y,14,12).fill(teal).stroke(ink);
    g.ellipse(p.x,p.y,11,9).fill(0xbedfbe).stroke(fine);
  });

  object(ctx,locker.u,locker.v,72,72,g=>{
    box(g,locker.u,locker.v,72,72,60,teal);
    box(g,locker.u-3,locker.v-3,78,78,6,cream,60);
    for(let u=locker.u+8;u<locker.u+69;u+=14)wallQuad(g,'A',locker.v+73,u,u+7,16,45,navy);
  });
}

function stories(ctx:PaintCtx) {
  object(ctx,cafe.u-8,cafe.v-8,111,121,g=>counterCart(g,cafe.u,cafe.v,orange));
  signBoard(ctx,1483,2399,84,'INSTRUCTOR CAFÉ',navy,ivory);
  for(const [u,v] of [[1591,2553],[1688,2477],[1392,2706]])object(ctx,u,v,80,107,g=>saleTable(g,u,v,107,false));
  for(const [u,v,c] of [[1328,2313,teal],[1536,1331,orange],[2741,1129,teal],[3074,2369,teal],[2621,2486,orange],
    [1641,1367,teal],[2693,2776,teal],[1141,2675,orange],[1100,1598,teal],[1287,711,teal]])object(ctx,u,v,37,45,g=>refuseBin(g,u,v,c));
  for(const [u,v] of [[1441,1431],[1666,1909],[2129,1272],[2910,2181],[1074,2598],[3057,738],[872,1543],[1814,2418]])streetLamp(ctx,u,v);
  for(const [u,v,c] of [[1466,872,brick],[1223,1682,teal],[2491,2369,brick],[2587,1749,teal],[2690,2756,teal],[3112,987,orange]])object(ctx,u,v,47,54,g=>{
    carton(g,u,v,47,54,32,c,0,true);
    for(const a of [6,25,39])drum(g,u+a,v+32,5,11,gold,24);
  });

  // A rolled cone, a spilled coffee, and a confused observer create three local gags.
  const g=ctx.ground.addChild(new Graphics());
  const p=P(2140,2149,4);
  g.moveTo(p.x-15,p.y+3).lineTo(p.x+14,p.y-12).quadraticCurveTo(p.x+22,p.y-9,p.x+27,p.y)
    .lineTo(p.x-15,p.y+8).fill(orange).stroke(ink);
  line(g,{x:p.x+6,y:p.y-6},{x:p.x+11,y:p.y+5},ivory,3);
  setActor(ctx,2177,2226,0,{poses:['gesture'],expression:'annoyed',flip:true});
  setActor(ctx,2099,2221,0,{poses:['lean'],expression:'surprised',flip:false});
  const puddle=P(2619,2311,1);
  g.ellipse(puddle.x,puddle.y,28,15).fill(0xbc6e43).stroke(fine);
  g.ellipse(puddle.x+37,puddle.y+6,7,3).fill(0xbc6e43);
  box(g,2630,2309,11,18,6,ivory);
  setActor(ctx,2606,2240,0,{poses:['lean'],expression:'stressed',flip:false});
  setActor(ctx,2689,2304,0,{poses:['phone'],expression:'detached',flip:true});
  setActor(ctx,1221,1995,0,{poses:['gesture'],expression:'surprised',flip:true});
  setActor(ctx,1283,2027,0,{poses:['phone'],expression:'detached',flip:false});
  for(let i=0;i<52;i++){
    const u=1100+ctx.r()*2090,v=795+ctx.r()*2143,p=P(u,v);
    if(ctx.isWalkable(u,v)&&ctx.clear(p.x,p.y,47))paper(g,u,v,1,11+i%9,10+i%6,i%4?ivory:gold);
  }
}
function cast(ctx:PaintCtx) {
  distributeCast(ctx,[
    [646,1654,1110,2200,4,7,0,['stand','phone','gesture']],
    [1144,1599,1320,2390,2,14,0,['walk','phone','carry']],
    [1124,2288,1742,2850,6,7,0,['gesture','carry','phone']],
    [585,1060,1142,1520,5,5,0,['carry','gesture','lean']],
    [1098,600,1673,1393,5,9,0,['walk','gesture','carry']],
    [1590,1368,2560,1810,8,6,0,['gesture','stand','phone']],
    [1679,1962,2635,2415,7,6,0,['gesture','walk','lean']],
    [2510,1170,3003,2176,5,10,0,['walk','phone','gesture']],
    [2409,2473,3300,3055,7,5,0,['walk','carry','lean']],
    [1766,637,2305,1165,5,4,0,['walk','phone','stand']],
    [573,2326,1095,2845,4,6,0,['walk','carry','gesture']],
    [2950,750,3380,1510,4,5,0,['walk','carry','stand']],
    [1050,2922,1850,3408,5,5,0,['walk','carry','stand']],
    [1625,220,2170,574,5,4,0,['carry','walk','phone']],
  ]);
}

function dressing(ctx: PaintCtx) {
  dress(ctx, { colors: [0xe2483e, 0x2f7fc1, 0xf2b632, 0x5a9a4a, 0x8a5cc7], picnics: [[18, 74, 40, 97], [2, 10, 20, 24], [84, 28, 99, 46], [44, 1, 68, 10], [4, 90, 22, 99]], tables: [[70, 24, 96, 36], [4, 58, 20, 68], [30, 66, 40, 78]], umbrellas: true, chats: [[22, 62, 44, 96], [76, 10, 99, 40], [40, 40, 90, 96]],
    gags: [[28, 82, 'IN MEMORY OF MIRRORS'], [48, 52, 'STALLED SINCE 2019'], [62, 46, 'THAT WASN’T THE BRAKE'], [78, 62, 'L IS FOR LAWSUIT'], [28, 46, '9TH TIME LUCKY'], [52, 70, 'YOUR OTHER LEFT'], [90, 32, 'EXAMINERS CRY HERE'], [66, 80, 'EMERGENCY STOP-ISH']], stunts: [[34, 78, 'loo'], [88, 40, 'tub'], [58, 60, 'bin'], [22, 90, 'case']], stalls: [[80, 28, 'NERVE TONIC', 'drinks'], [24, 74, 'L-PLATE PIES', 'pies'], [36, 90, 'FAKE LICENCES', 'boxes']] });
}

export function drivingBlueprint():SceneBlueprint{
  return {
    id:'driving-test',biome:'driving-test',world,environmentMode:'open',
    style:{shade:{top:1,left:.86,right:.75}},floorZones:[],
    walkablePolygon:floorBoundary(world.width,world.height),decor:roadway,
    shadowTint:(x,y)=>{const {u,v}=unproject(x,y);return u>1133&&v<2530?road:cream;},
    targetTint:0xf9ecb8,landmarks:[],props:[centre,course,stories,dressing,cast],
    camouflageCount:0,crowdIntensity:0,crowdConfig:{minPerSector:0,maxCharacters:470,
      archetypeWeights:{average:7,stocky:2,elderly:1},heldProps:['phone','coffee','carry']},
    queues:[],rings:[],microStories:[],microStoryCount:0,clusters:{count:0,per:0},strays:0,
    ...supportedHunt('driving-test',{u:2732,v:1953,z:31},[
      {u:garageDesk.u+26,v:garageDesk.v+45,z:98},
      {u:courseCar.u+62,v:courseCar.v+36,z:107},
      lockerTop,
    ],[
      {u:receptionDesk.u+78,v:receptionDesk.v+51,z:96},
      {u:cafe.u+47,v:cafe.v+105,z:76},
      {u:2902,v:1795,z:106},
    ],0xc4a96f),
  };
}
