import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, shade, unproject, wallQuad } from '../engine/iso';
import { ellipseFootprint, rectangleFootprint } from '../engine/spatial';
import { box, caseBag, drum, fine, glass, gold, ivory, line, navy, plane, rope } from './iso-fittings';
import { carton, chair, object, signBoard } from './moving-props';
import { balconyRail, facade, labelOnWall, raisedDeck, stairs } from './public-interiors';
import { distributeCast, setActor, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { cords, drone, error, giantRobot, mauve, robotDog, screen, server, sparks, spill, steel, teal } from './conference-exhibits';
import type { CharacterExpression, PoseKind } from '../engine/characters/director';
import { dress } from './venue-dressing';
import type { PaintCtx, Rect, SceneBlueprint } from './schema';

const world={width:4096,height:2732};
const walkable=([[0,0],[world.width,0],[world.width,world.height],[0,world.height]] as const).map(([x,y])=>unproject(x,y));
const upper=169, hall=41;
const cream=0xefd4a7, wood=0xd49761, pale=0xb3dbe0, green=0x81c197;
const moods:readonly CharacterExpression[]=['stressed','surprised','annoyed','detached','stressed','focused'];
const arena={u0:933,v0:1070,u1:2055,v1:1800};
const lecture={u0:452,v0:367,u1:1340,v1:862};
const demo={u0:1340,v0:395,u1:2720,v1:933};
const side={u0:2320,v0:933,u1:2720,v1:1228};
const stairways=[
  [710,862,147,301,upper,0],
  [2360,1228,143,311,upper,0],
  [1190,1800,138,107,hall,0],
  [1740,1800,127,107,hall,0],
] as const;

function floor(ctx:PaintCtx){
  const g=ctx.ground.addChild(new Graphics());
  g.rect(0,0,ctx.W,ctx.H).fill(0xc5c7cf);
  tiledDeck(g,{u0:-1410,v0:-1410,u1:4510,v1:4480},-9,0xc7c7cf,108);
  const rooms:[Rect,number][]=[
    [{u0:216,v0:360,u1:2845,v1:2700},0xcbd1d6],
    [{u0:310,v0:1600,u1:924,v1:2268},0xebc790],
    [{u0:372,v0:2280,u1:1200,v1:2775},0xd7bce3],
    [{u0:950,v0:1920,u1:1695,v1:2500},0xe5e1bb],
    [{u0:1650,v0:2220,u1:2305,v1:2680},0xb8c3d6],
    [{u0:2310,v0:1450,u1:2857,v1:2420},0xadcde0],
    [{u0:-620,v0:985,u1:394,v1:1740},0xb3cbe0],
    [{u0:708,v0:-522,u1:2310,v1:248},0xb8cedd],
    [{u0:1020,v0:2975,u1:2020,v1:3705},0xbbd2dc],
    [{u0:2940,v0:1080,u1:3850,v1:2265},0xb2c1df],
    [{u0:-203,v0:466,u1:510,v1:973},0xbac4df],
    [{u0:1550,v0:-785,u1:2187,v1:-529},0xbacddb],
    [{u0:2060,v0:2706,u1:2854,v1:3230},0xbfd7db],
    [{u0:2760,v0:699,u1:3420,v1:1075},0xc4bedd],
  ];
  for(const [r,c] of rooms)tiledDeck(g,r,.3,c,62);
  for(const [u,v,w,d,c] of [[494,1052,395,348,0xbed2e0],[951,1915,1150,130,0xddc6b1],[2235,1830,176,724,0x92b8d4],[1230,2840,760,111,0xcbc3e0]]){
    isoFloor(g,u,v,w,d,c,.51,false);
    for(let a=u+40;a<u+w;a+=66)line(g,P(a,v+4,.5),P(a+25,v+26,.5),ivory,2.5);
  }
  for(const [u,v,w,d] of [[-720,977,1610,79],[456,-685,78,1660],[833,2762,2180,92],[2847,390,76,2000]]){
    isoFloor(g,u,v,w,d,0x92bbd4,1,false);
    if(w>d){
      for(const side of [9,d-9])line(g,P(u,v+side),P(u+w,v+side),0xe4e8c8,2);
      for(let a=u+60;a<u+w-28;a+=164)g.poly([P(a,v+20),P(a+27,v+d/2),P(a,v+d-20),P(a+10,v+d/2)].flatMap(p=>[p.x,p.y])).fill(0xeed889);
    }else{
      for(const side of [9,w-9])line(g,P(u+side,v),P(u+side,v+d),0xe4e8c8,2);
      for(let b=v+60;b<v+d-28;b+=164)g.poly([P(u+20,b),P(u+w/2,b+27),P(u+w-20,b),P(u+w/2,b+10)].flatMap(p=>[p.x,p.y])).fill(0xeed889);
    }
  }
  for(const [i,[u,v,w,h]] of [[702,1903,137,58],[708,2084,136,43],[827,2140,102,40],[2085,1574,210,83],
    [2170,1817,263,86],[2260,1933,180,66],[1665,1854,109,39],[2099,2357,172,58],[2544,1840,146,48]].entries()){
    spill(g,u,v,.6,w,h,i<3);
  }
  for(let i=0;i<175;i++){
    const a=316+(i*733)%2493,b=949+(i*317)%1755,p=P(a,b,1.2);
    if(a>arena.u0&&a<arena.u1&&b>arena.v0&&b<arena.v1)continue;
    if(i%3)g.rect(p.x,p.y,3+i%4,1.7).fill([steel,mauve,gold,teal,ivory][i%5]);
    else line(g,p,{x:p.x+9,y:p.y-3},0xa1a2a8);
  }
  raisedDeck(ctx,lecture,upper,0xdac4de,38);
  raisedDeck(ctx,demo,upper,0xaccbe1,37);
  raisedDeck(ctx,side,upper,0xc9c6d3,24);
  raisedDeck(ctx,arena,hall,0xcdd5d8,16);
  for(const [u,v,w,run,z,low] of stairways)stairs(ctx,u,v,w,run,z,low,z===upper?12:5);
  for(const [v,from,to,z] of [[857,467,699,upper],[857,867,1330,upper],[928,1350,2310,upper],
    [1223,2513,2716,upper],[1796,946,1181,hall],[1796,1340,1723,hall],[1796,1880,2048,hall]]){
    balconyRail(ctx,v,from,to,z);
  }
  facade(ctx,'A',365,449,1340,upper,175,0xe4c5e0);
  facade(ctx,'B',452,369,835,upper,156,0xd4c7d4);
  facade(ctx,'A',393,1340,2718,upper,182,0xafc9e3);
  facade(ctx,'B',2717,393,1205,upper,155,0xb2c5df);
  facade(ctx,'B',2015,401,669,upper,106,0xbad1e1);
}

function actor(ctx:PaintCtx,u:number,v:number,sheet:number,cell:number,z=0,left=false,child=false,scale=.88){
  const p=P(u,v,z);
  if(p.x<24||p.x>ctx.W-24||p.y<48||p.y>ctx.H-18||!ctx.clear(p.x,p.y-38,12))return;
  const spec=ctx.director.next(p.x,p.y,{archetype:child?'child':'average',scale,flip:left,expression:'stressed'});
  ctx.supportedChar(p.x,p.y,{...spec,noShadow:z>0,authoredFilename:`sheet-0${sheet}-${cell}.webp`},depth(u,v)+1);
}

function audience(ctx:PaintCtx,u:number,v:number,w:number,d:number,z:number,columns:number,rows:number,poses:PoseKind[]){
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    const a=u+(i+.14+ctx.r()*.72)*w/columns,b=v+(j+.14+ctx.r()*.72)*d/rows,p=P(a,b,z);
    if(!ctx.clear(p.x,p.y-41,13)||ctx.census.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<48))continue;
    const spec=ctx.director.next(p.x,p.y,{poses,expression:moods[(i+j*2)%moods.length],scale:.77+ctx.r()*.15,flip:(i+j)%2===0});
    ctx.supportedChar(p.x,p.y,{...spec,noShadow:true},depth(a,b));
  }
}

function plant(ctx:PaintCtx,u:number,v:number,z=0,r=21){
  const draw=(g:Graphics)=>{
    drum(g,u,v,r,27,0xcd9e80,z);drum(g,u,v,r*.78,2,0x635c50,z+27);
    const p=P(u,v,z+27);
    for(const [i,[x,y]] of [[-35,-46],[-30,-67],[-12,-80],[2,-92],[31,-71],[40,-48],[19,-59]].entries()){
      g.moveTo(p.x,p.y).quadraticCurveTo(p.x+x*.87,p.y+y*.51,p.x+x,p.y+y)
        .quadraticCurveTo(p.x+x*.49-7,p.y+y*.75,p.x,p.y)
        .fill(i%2?green:0x5ab896).stroke(fine);
      line(g,p,{x:p.x+x*.85,y:p.y+y*.87},shade(green,.76));
    }
  };
  if(z>0)ctx.prop(depth(u,v),draw);
  else ctx.fixture(ellipseFootprint(u,v,r,r),draw);
}

function bench(ctx:PaintCtx,u:number,v:number,z=0,color=wood){
  object(ctx,u,v,107,38,g=>{
    for(const a of [u+9,u+90])box(g,a,v+3,8,30,25,navy,z);
    box(g,u,v,107,37,6,color,z+25);
    box(g,u,v,107,6,29,color,z+31);
    line(g,P(u+5,v+15,z+31.6),P(u+100,v+15,z+31.6),shade(color,.73));
  });
}

function cone(ctx:PaintCtx,u:number,v:number,z=0,tipped=false){
  const paint=(g:Graphics)=>{
    if(tipped){
      const p=P(u,v,z);
      g.poly([p.x-9,p.y+3,p.x+5,p.y+7,p.x+22,p.y-2,p.x-7,p.y-8]).fill(0xe5742c).stroke(fine);
      line(g,{x:p.x+3,y:p.y-5},{x:p.x+10,y:p.y+3},ivory,3);
    }else{
      box(g,u-8,v-8,16,16,3,navy,z);
      drum(g,u,v,7,9,0xe57929,z+3);drum(g,u,v,5,3,ivory,z+12);drum(g,u,v,3,8,0xe57929,z+15);
    }
  };
  if(z)ctx.prop(depth(u,v),paint);else object(ctx,u-10,v-10,22,21,paint);
}

function podium(ctx:PaintCtx,u:number,v:number,w:number,z:number,color:number){
  const paint=(g:Graphics,from:number,to:number)=>{
    box(g,from,v,to-from,72,66,color,z);
    box(g,from,v-2,to-from,76,6,cream,z+66);
    for(let a=u+17;a<u+w-12;a+=53){
      if(a+12<from||a+12>=to)continue;
      box(g,a,v+12,19,25,18,steel,z+72);
      wallQuad(g,'B',a+19.6,v+16,v+33,z+75,z+86,glass,1,false);
      box(g,a+9,v+46,22,14,2,ivory,z+72);
      for(let b=v+50;b<v+59;b+=4)line(g,P(a+12,b,z+74.5),P(a+28,b,z+74.5),steel);
    }
  };
  if(w>140)ctx.structure({u0:u,v0:v,u1:u+w,v1:v+72},'u',(g,{from,to})=>paint(g,from,to));
  else object(ctx,u,v,w,72,g=>paint(g,u,u+w));
}

function receptionDesk(ctx:PaintCtx,u:number,v:number,w:number,title:string){
  podium(ctx,u,v,w,0,teal);
  signBoard(ctx,u+13,v-118,Math.min(175,w),title,teal,ivory);
}

function kiosk(ctx:PaintCtx,u:number,v:number,z:number,fault:boolean){
  object(ctx,u,v,42,42,g=>{
    box(g,u,v,42,42,10,steel,z);
    box(g,u+4,v+6,32,31,54,teal,z+10);
    box(g,u+1,v+3,42,37,25,steel,z+64);
    wallQuad(g,'B',u+43.6,v+7,v+36,z+68,z+85,fault?0xda4b57:glass);
    for(const h of [72,76,80])line(g,P(u+44,v+11,z+h),P(u+44,v+29,z+h),ivory,1.3);
    if(fault)sparks(g,P(u+36,v+36,z+82),.6);
  });
}

function keynote(ctx:PaintCtx){
  labelOnWall(ctx,'INNOVATION','A',370,560,903,upper+145);
  const stage={u0:624,v0:448,u1:1124,v1:643};
  ctx.obstacle(rectangleFootprint(stage));
  const stageTop=upper+32;
  ctx.structure({...stage,v1:stage.v0+32},'u',(g,{from,to})=>{
    plane(g,[{u:from,v:stage.v0,z:stageTop},{u:to,v:stage.v0,z:stageTop},
      {u:to,v:stage.v1,z:stageTop},{u:from,v:stage.v1,z:stageTop}],0xd5a6c5,false);
    for(let v=467;v<638;v+=22)line(g,P(from,v,stageTop+.5),P(to,v,stageTop+.5),0xcb99bd);
  });
  ctx.structure({...stage,v0:stage.v1-3},'u',(g,{from,to})=>{
    wallQuad(g,'A',stage.v1,from,to,upper,stageTop,0xc38db0,1,false);
    line(g,P(from,stage.v1,stageTop),P(to,stage.v1,stageTop));
  });
  ctx.structure({...stage,u0:stage.u1-3},'v',(g,{from,to})=>{
    wallQuad(g,'B',stage.u1,from,to,upper,stageTop,0xc895b7,1,false);
    line(g,P(stage.u1,from,stageTop),P(stage.u1,to,stageTop));
  });
  ctx.prop(depth(1083,667),g=>{
    for(let i=0;i<3;i++)box(g,1035,645+13*i,72,14,25-8*i,wood,upper);
  });
  screen(ctx,964,494,upper+38,233,125,'SYSTEM FAILURE',.61);
  object(ctx,664,592,44,36,g=>{
    box(g,664,592,44,36,10,wood,upper+32);
    box(g,679,600,13,18,52,wood,upper+42);
    box(g,662,589,48,40,8,cream,upper+94);
    line(g,P(684,609,upper+101),P(687,606,upper+116),navy,3);
  });
  for(const [u,v] of [[572,585],[1135,605]]){
    object(ctx,u,v,37,36,g=>{
      box(g,u,v,37,36,92,0x748bab,upper);
      for(const h of [15,46,72]){
        const p=P(u+36,v+18,upper+h);
        g.ellipse(p.x,p.y,9,10).fill(0x3f4654).stroke(fine);
        g.circle(p.x,p.y,3.6).fill(steel);
      }
    });
  }
  actor(ctx,798,568,3,1,upper+32);
  for(const [i,[u,v]] of [[768,708],[933,723],[1092,766]].entries())actor(ctx,u,v,3,5,upper,i%2===0,false,.81+i*.035);
  for(const [i,[u,v]] of [[627,694],[790,802],[975,812],[1190,811]].entries()){
    object(ctx,u,v,44,41,g=>chair(g,u,v,i%2?mauve:steel,upper));
    if(i<2)seatGuest(ctx,u+22,v+20,upper+38,'right',depth(u+42,v+42)+.2);
  }
  audience(ctx,611,677,603,155,upper,9,3,['gesture','lean','carry']);
  audience(ctx,473,445,125,345,upper,2,5,['walk','phone','carry']);
}

function gamingAndDrones(ctx:PaintCtx){
  labelOnWall(ctx,'VR & GAMING','A',398,1448,1840,upper+148);
  labelOnWall(ctx,'DRONE PLAY','A',398,2200,2595,upper+146);
  for(const [i,u] of [1405,1544,1681,1820].entries()){
    podium(ctx,u,459,104,upper,i%2?mauve:steel);
  }
  screen(ctx,1704,491,upper+80,120,62,'TRACKING LOST',.12);
  for(const [i,[u,v,slope]] of [[1992,553,.52],[1966,613,.81],[1937,673,1.08]].entries()){
    screen(ctx,u,v,upper+12,105+i*11,78+i*7,i===0?'DOMINO EFFECT':'ERROR',slope);
    cone(ctx,u-32,v+37,upper,i!==0);
  }
  for(const [i,[u,v]] of [[1465,629],[1645,701],[1877,756]].entries()){
    actor(ctx,u,v,3,2,upper,i%2===1,false,.85+i*.043);
  }
  actor(ctx,1522,763,3,5,upper,false,false,.86);
  for(const [u,v] of [[2172,470],[2580,510],[2410,1140]])plant(ctx,u,v,upper,21);
  bench(ctx,2240,514,upper,cream);
  balconyRail(ctx,648,2119,2280,upper);
  balconyRail(ctx,648,2409,2584,upper);
  for(const [i,[u,v,z]] of [[2150,539,upper],[2417,566,upper],[2524,623,upper],[2469,730,upper],
    [2563,904,upper],[2411,1070,upper],[2404,1396,74],[2515,1594,0],[2811,2212,0]].entries()){
    robotDog(ctx,u,v,z,i%2===0,i%3===0);
  }
  for(const [i,[u,v,z]] of [[2230,529,upper+114],[2425,495,upper+142],[2584,531,upper+119],
    [2510,784,upper+102],[2447,1063,upper+98],[2318,1473,81]].entries()){
    drone(ctx,u,v,z,i%2?mauve:steel,i%3!==0);
  }
  actor(ctx,2399,686,3,6,upper,true);
  actor(ctx,2517,1053,3,6,upper,false,false,.82);
  audience(ctx,1350,571,559,230,upper,7,4,['gesture','walk','lean']);
  audience(ctx,2071,684,586,197,upper,7,3,['gesture','walk','phone']);
  audience(ctx,2543,925,142,250,upper,2,4,['gesture','walk']);
}

function exhibition(ctx:PaintCtx){
  facade(ctx,'A',1019,935,2054,0,127,0xc1dbe3);
  labelOnWall(ctx,'EXHIBITION HALL','A',1025,957,1219,110);
  labelOnWall(ctx,'AI & ROBOTICS','A',1025,1260,1573,110);
  labelOnWall(ctx,'FUTURE TECH','A',1025,1641,1998,110);
  for(const [u,v,w,title] of [[1061,1157,127,'SYSTEM FAILURE'],[1509,1159,151,'SAFETY OFFLINE'],[1864,1113,133,'OUT OF SERVICE']] as const){
    screen(ctx,u,v,hall+25,w,95,title,-.02);
  }
  giantRobot(ctx,1218,1378,hall,0);
  giantRobot(ctx,1741,1551,hall,1);
  for(const [u,v,w] of [[970,1377,103],[1510,1306,141],[1807,1369,113]])podium(ctx,u,v,w,hall,teal);
  for(const [a,b] of [[1326,1170],[1963,1585],[1578,1674]])plant(ctx,a,b,hall);
  for(const [i,[u,v,z]] of [[1205,1130,172],[1359,1280,171],[1453,1403,146],[1691,1200,187],
    [1957,1445,162],[1570,1660,151],[1778,1749,103]].entries()){
    drone(ctx,u,v,z,i%2?mauve:steel,i%3!==0);
  }
  const loose=[
    [[1080,1157],[1089,1320],[1159,1490],[1048,1547],[1034,1478],[1172,1574],[1315,1667]],
    [[1501,1268],[1439,1338],[1532,1473],[1499,1580],[1440,1609],[1515,1618],[1622,1662],[1512,1759]],
    [[1864,1176],[1953,1316],[1921,1452],[1999,1480],[2011,1334],[1953,1505],[1937,1620],[1788,1718]],
    [[1338,1207],[1304,1303],[1348,1323],[1387,1252],[1364,1234],[1326,1388],[1397,1523],[1335,1629]],
  ];
  for(const [i,points] of loose.entries()){
    const a=points[0];
    ctx.prop(depth(a[0],a[1])+235,g=>{
      cords(g,points.map(([u,v])=>P(u,v,hall+1)),i%2?0x8066b0:0x4d5965,i%3?5:6.4);
      const [u,v]=points[points.length-1];
      box(g,u-4,v-4,10,17,4,navy,hall);
      line(g,P(u-2,v+10,hall+1),P(u-2,v+17,hall+1),gold,1.8);
    });
  }
  for(const [u,v,w,h] of [[1038,1615,135,42],[1540,1591,219,67],[1790,1414,149,52],[1870,1688,182,50]]){
    ctx.prop(depth(u,v)-79,g=>spill(g,u,v,hall+.5,w,h));
  }
  for(const [i,[u,v]] of [[1092,1513],[1270,1542],[1425,1645],[1497,1640],[1838,1470],[1698,1717],[1907,1738],[2039,1712]].entries()){
    cone(ctx,u,v,hall,i%3===0);
    ctx.prop(depth(u,v)+5,g=>{
      for(let j=0;j<3;j++)box(g,u+9+j*9,v+7+j%2*8,8,11,4,[mauve,teal,cream][j],hall);
    });
  }
  actor(ctx,1032,1438,3,3,hall,false);
  actor(ctx,1365,1602,3,3,hall,true,false,.92);
  actor(ctx,1622,1444,3,6,hall,true,false,.9);
  actor(ctx,1882,1490,4,3,hall,true,false,.84);
  actor(ctx,1482,1390,3,5,hall,false,false,.85);
  actor(ctx,1933,1650,3,2,hall,true,false,.84);
  audience(ctx,947,1220,175,325,hall,2,4,['gesture','carry','lean']);
  audience(ctx,1335,1224,190,489,hall,2,7,['gesture','walk','lean']);
  audience(ctx,1555,1249,300,180,hall,4,2,['gesture','walk','carry']);
  audience(ctx,1111,1589,794,169,hall,9,3,['gesture','lean','phone']);
}

function cafe(ctx:PaintCtx){
  facade(ctx,'B',310,1635,2250,0,143,cream);
  facade(ctx,'A',1627,306,694,0,139,cream);
  labelOnWall(ctx,'CAFÉ & REFRESHMENTS','B',316,1673,2100,118);
  podium(ctx,349,1708,171,0,0xc99c7b);
  for(const [i,[u,v]] of [[492,1875],[664,1780],[705,2015],[495,2132],[795,2158],[711,2261]].entries()){
    object(ctx,u-31,v-30,62,60,g=>{
      drum(g,u,v,9,42,steel);drum(g,u,v,31,6,wood,42);
      for(const [du,dv] of [[-12,-9],[4,13],[13,-5]]){
        drum(g,u+du,v+dv,7,2,ivory,48);
        drum(g,u+du,v+dv,4,8,i%2?mauve:teal,50);
      }
    });
    object(ctx,u-92,v-6,45,45,g=>chair(g,u-92,v-6,i%2?mauve:steel));
    object(ctx,u+43,v-29,45,45,g=>chair(g,u+43,v-29,i%2?steel:teal));
    if(i%2===0)seatGuest(ctx,u-69,v+16,40,'right',depth(u-49,v+37)+.2);
    if(i%3===0)seatGuest(ctx,u+64,v-7,40,'left',depth(u+86,v+12)+.2);
  }
  actor(ctx,610,1917,3,4,0);
  for(const [u,v] of [[664,1946],[660,1965],[570,2108],[755,2222]]){
    object(ctx,u,v,25,20,g=>{
      drum(g,u+8,v+7,6,2,ivory);
      drum(g,u+15,v+12,4,9,ivory);
    });
  }
}

function giftAndBadges(ctx:PaintCtx){
  facade(ctx,'A',2314,371,710,0,143,mauve);
  facade(ctx,'A',2314,836,1155,0,143,mauve);
  labelOnWall(ctx,'TECH GIFT SHOP','A',2320,395,692,118);
  for(const [row,[u,v,w]] of [[417,2402,246],[611,2568,202],[872,2414,196]].entries()){
    ctx.structure({u0:u,v0:v,u1:u+w,v1:v+53},'u',(g,{from,to})=>{
      box(g,from,v,to-from,52,10,wood);
      box(g,from,v,to-from,9,108,steel,10);
      for(const z of [15,44,72]){
        box(g,from,v+7,to-from,46,5,cream,z);
        for(let a=from+8;a<to-14;a+=21){
          const colors=[mauve,teal,brickColors[row],gold];
          box(g,a,v+30,13,12,15,colors[(a+z)%4],z+5);
          wallQuad(g,'A',v+43.6,a+3,a+10,z+9,z+14,ivory,1,false);
        }
      }
    });
  }
  for(const [i,[u,v]] of [[654,2494],[840,2540],[923,2580],[1010,2694]].entries()){
    object(ctx,u,v,39,39,g=>{
      carton(g,u,v,35,34,19,wood,0,true);
      box(g,u+9,v+12,13,15,13,i%2?teal:mauve,13);
    });
  }
  actor(ctx,835,2468,4,6,0,false,true,.98);
  actor(ctx,1026,2512,4,5,0,false,true,.9);
  kiosk(ctx,925,2351,0,true);
  receptionDesk(ctx,1047,2002,185,'INFO');
  receptionDesk(ctx,1361,2144,183,'BADGE PICKUP');
  for(const [i,u] of [1005,1138,1271,1434].entries()){
    const v=2209+i%2*92;
    ctx.structure({u0:u-4,v0:v,u1:u+4,v1:v+213},'v',(g,{from,to})=>{
      for(const b of [from,to]){
        drum(g,u,b,7,5,navy);drum(g,u,b,2.4,48,steel,5);drum(g,u,b,4,3,gold,53);
      }
      rope(g,P(u,from,54),P(u,to,54),8,error);
    });
  }
  for(const [u,v,title] of [[1484,2477,'LOST'],[1579,2066,'QUEUE STARTS HERE'],[1500,1945,'TO STAIRS']] as const){
    signBoard(ctx,u,v,147,title,mauve,ivory);
  }
  actor(ctx,1143,2132,4,2,0,false,false,.88);
  actor(ctx,1495,2303,3,5,0,true,false,.85);
}

const brickColors=[0xd26e65,0xc09675,0xc9c798];

function serverRoom(ctx:PaintCtx){
  facade(ctx,'A',2240,1692,2285,0,155,0xb0cbde);
  facade(ctx,'B',1692,2265,2480,0,130,0xa9c6da);
  facade(ctx,'B',2285,2239,2525,0,122,0xa9c6da);
  labelOnWall(ctx,'STAFF ONLY · IT', 'A',2246,1733,2085,127);
  for(const [i,[u,v]] of [[1750,2286],[1849,2280],[1950,2276],[2057,2288],[2156,2284],[2136,2460],[2202,2453]].entries()){
    server(ctx,u,v,0,i%3!==1);
  }
  for(const [i,[u,v]] of [[1820,2380],[1970,2400],[2113,2393]].entries()){
    ctx.prop(depth(u,v)+8,g=>{
      cords(g,[[u,v-65],[u+15,v+5],[u+56,v+40],[u-21,v+43],[u-36,v+17],[u+45,v+67]]
        .map(([a,b])=>P(a,b,2)),i%2?error:navy,4);
    });
  }
  actor(ctx,1931,2407,3,3,0,true);
  actor(ctx,2061,2479,3,3,0,false,false,.85);
  cone(ctx,1794,2501,0,true);
  signBoard(ctx,1833,2560,146,'NO REBOOTING',error,ivory);
  kiosk(ctx,2231,2579,0,true);
}

function school(ctx:PaintCtx){
  actor(ctx,2380,1648,4,1,0,true,false,.92);
  actor(ctx,2638,1781,4,1,0,false,false,.85);
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
    const u=2411+52*j+17*(i%2)+(i*13+j*11)%18,v=1530+81*i+j*28+(i*9+j*8)%22;
    actor(ctx,u,v,4,4+(i+j*2)%3,0,(Math.floor(i/3)+j)%2===0,true,.92+(i%3)*.05);
  }
  actor(ctx,2392,1328,4,6,upper-(1328-1228)/311*upper,false,true,.96);
  actor(ctx,2751,1875,4,4,0,true,true,.98);
  actor(ctx,2299,1988,4,5,0,false,true,.87);
  kiosk(ctx,2502,1954,0,true);
  kiosk(ctx,2738,1812,0,true);
  plant(ctx,2741,2085,0,27);
  plant(ctx,2531,2190,0,29);
  drone(ctx,2738,2062,120,mauve,true);
  signBoard(ctx,2724,2150,118,'ERROR',error,ivory);
}

function outskirts(ctx:PaintCtx){
  facade(ctx,'A',1124,-486,136,0,121,pale);
  labelOnWall(ctx,'STAFF TRAINING','A',1130,-456,-113,105);
  boothDetails(ctx,-375,1300,'SIMULATOR');
  boothDetails(ctx,1140,-225,'WORKSHOPS');
  boothDetails(ctx,1468,3125,'COAT CHECK');
  boothDetails(ctx,3140,1540,'CHARGING LOUNGE');
  boothDetails(ctx,3292,2105,'HELP DESK');
  boothDetails(ctx,2124,3111,'LOST PROPERTY');
  facade(ctx,'A',-299,1197,1770,0,116,0xaaccdd);
  facade(ctx,'A',3105,1196,1795,0,116,0xb4cfdd);
  for(const [i,[u,v]] of [[62,701],[295,827],[1702,-625],[1969,-668],[2912,755],[3252,935],[2395,2992],[2556,3083]].entries()){
    plant(ctx,u+76,v-28,0,27);
    bench(ctx,u,v,0,i%2?0xcdbca7:0xadc9cf);
    if(i%3===0)kiosk(ctx,u+120,v+58,0,true);
  }
  for(const [u,v,title] of [[167,850,'TO STAIRS'],[2998,972,'EXHIBITS'],[2294,2915,'EXIT']] as const){
    signBoard(ctx,u,v,128,title,teal,ivory);
  }
  for(const [u,v] of [[-182,1495],[77,1651],[857,2410],[1920,2770],[1625,3370],[1290,3330],[2991,1417],
    [3083,1742],[3320,1900],[3465,2010],[1167,-53],[1460,-145],[1810,-198],[2650,2539],[2794,1270]]){
    const p=P(u,v);
    if(p.x>26&&p.x<ctx.W-23&&p.y>42&&p.y<ctx.H-18)plant(ctx,u,v);
  }
  for(const [u,v] of [[-158,1595],[227,1463],[691,1533],[767,2750],[1130,3080],[1568,3400],[1935,2890],
    [2678,2470],[2888,1925],[3146,1934],[3390,1710],[1420,26],[1745,-76],[1991,-245]]){
    bench(ctx,u,v,0,0x9dbfcd);
  }
  for(const [u,v] of [[101,1381],[591,1409],[797,2255],[1290,2680],[2920,1735],[3490,1868],[1930,32],[1465,3230]]){
    kiosk(ctx,u,v,0,u%2===0);
  }
  for(const [u,v] of [[372,1990],[550,2278],[1035,2440],[1450,2506],[1630,2737],[2320,2442],[2745,1407],[2825,2039]]){
    object(ctx,u,v,42,34,g=>caseBag(g,u,v,mauve,u%2===0));
  }
  actor(ctx,2968,1825,4,2,0,true,false,.84);
}

function boothDetails(ctx:PaintCtx,u:number,v:number,title:string){
  podium(ctx,u,v,147,0,mauve);
  signBoard(ctx,u+7,v-105,142,title,teal,ivory);
}

function guests(ctx:PaintCtx){
  for(const [u,v,w,run,z,low] of stairways){
    for(let i=1;i<7;i++){
      const t=i/7,a=u+(i%2?.26:.72)*w,b=v+run*t,h=z-(z-low)*t,p=P(a,b,h);
      if(ctx.census.some(q=>Math.hypot(p.x-q.x,p.y-q.y)<38))continue;
      const spec=ctx.director.next(p.x,p.y,{poses:['walk','gesture'],expression:moods[i%moods.length],scale:.86,flip:i%2===0});
      ctx.supportedChar(p.x,p.y,{...spec,noShadow:true},depth(a,b)+16);
    }
  }
  distributeCast(ctx,[
    [360,1663,894,2245,7,7,0,['gesture','carry','lean']],
    [462,2340,1153,2706,8,6,0,['gesture','walk','carry']],
    [962,1977,1558,2476,7,8,0,['phone','carry','gesture']],
    [1533,1920,2272,2130,9,4,0,['gesture','walk','phone']],
    [1880,1142,2309,1810,5,7,0,['gesture','walk','carry']],
    [2260,1438,2384,1998,2,8,0,['walk','phone','gesture']],
    [2688,1472,2810,2260,2,10,0,['gesture','carry','walk']],
    [2300,2135,2690,2673,5,7,0,['gesture','carry','phone']],
    [1634,2340,2267,2611,6,4,0,['gesture','carry','walk']],
    [429,1161,923,1593,6,6,0,['phone','carry','walk']],
    [-308,1305,353,1718,7,6,0,['gesture','walk','carry']],
    [937,2999,1926,3530,8,5,0,['gesture','phone','carry']],
    [1275,2700,2160,2895,9,4,0,['walk','carry','phone']],
    [2903,1426,3490,2188,6,8,0,['gesture','walk','phone']],
    [846,-172,2245,215,12,4,0,['phone','gesture','carry']],
    [124,774,503,932,4,2,0,['walk','phone','carry']],
    [2110,2927,2429,3186,4,3,0,['carry','gesture']],
    [2919,785,3351,1051,5,3,0,['walk','phone','carry']],
  ],moods);
  for(const [u,v] of [[438,1809],[1572,2240],[1744,2490],[2090,1803]]){
    setActor(ctx,u,v,0,{poses:['gesture','carry'],expression:'stressed',scale:.88},20);
  }
}

function dressing(ctx: PaintCtx) {
  dress(ctx, { colors: [0xf2577d, 0x7b5fb0, 0x2f9fc1, 0xf2a532, 0x2fa58a], tables: [[2, 66, 26, 92], [66, 72, 98, 96], [70, 0, 98, 20], [4, 20, 24, 28]], chats: [[36, 74, 62, 96], [2, 8, 40, 24]], plants: [[24, 84, 60, 98]],
    gags: [[46, 78, 'PASSWORD IS PASSWORD'], [10, 74, 'AI WROTE THIS SINE'], [82, 78, 'FREE HUGS (BETA)'], [16, 18, 'HAVE YOU TRIED CRYING?'], [84, 12, 'BLOCKCHAIN TOILETS'], [60, 66, 'MY OTHER ROBOT IS SOBER']], stunts: [[30, 90, 'bin'], [90, 84, 'loo'], [70, 90, 'case']], stalls: [[92, 90, 'NERD FUEL', 'drinks'], [12, 88, 'CRYPTO PIES', 'pies']] });
}

export function conferenceBlueprint():SceneBlueprint{
  return {
    id:'tech-party',biome:'tech-party',environmentMode:'open',world,walkablePolygon:walkable,
    style:{},floorZones:[],decor:floor,landmarks:[],
    props:[exhibition,keynote,gamingAndDrones,cafe,giftAndBadges,serverRoom,school,outskirts,dressing,guests],
    shadowTint:()=>0x9fb3ce,targetTint:0xd8d0d2,camouflageCount:36,crowdIntensity:0,
    crowdConfig:{minPerSector:0,maxCharacters:660,spacingScale:.80,archetypeWeights:{average:7,stocky:3,elderly:2},heldProps:['carry','phone','coffee']},
    queues:[],rings:[],microStories:[],microStoryCount:0,clusters:{count:0,per:0},strays:0,
    ...supportedHunt('tech-party',{u:1581,v:1900,z:31},[
      {u:1124,v:2036,z:90},{u:2222,v:492,z:upper+37},{u:1832,v:1395,z:hall+89},
    ],[
      {u:945,v:2459,z:79},{u:2068,v:2318,z:199},{u:2600,v:1787,z:26},
    ],0xa1abc7),
  };
}
