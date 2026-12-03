import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, shade, unproject, wallQuad } from '../engine/iso';
import { ellipseFootprint, rectangleFootprint } from '../engine/spatial';
import { box, caseBag, drum, fine, glass, gold, ivory, line, navy, plane, rails, rope } from './iso-fittings';
import { carton, chair, object, signBoard } from './moving-props';
import { distributeCast, panelWall, setActor, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { wallLabel } from './signs';
import { creature, pail, paintPenguin, pale, penguin, puddle, splash, starfish, tank, teal, tidePool, water } from './aquarium-exhibits';
import type { CharacterExpression, PoseKind } from '../engine/characters/director';
import type { PaintCtx, Rect, SceneBlueprint } from './schema';

const world={width:4096,height:2732};
const walkable=([[0,0],[world.width,0],[world.width,world.height],[0,world.height]] as const).map(([x,y])=>unproject(x,y));
const alto=172, middle=38;
const seafoam=0xa5cbc0, slate=0x687f91, cream=0xdfcea9, wood=0xb69570, brick=0xad6f69;
const mezzanine={u0:498,v0:354,u1:2675,v1:844};
const poolDeck={u0:1000,v0:1070,u1:1925,v1:1780};
const angry:CharacterExpression[]=['stressed','annoyed','surprised','detached','focused'];

function facade(ctx:PaintCtx,axis:'A'|'B',at:number,from:number,to:number,z:number,h:number,c:number) {
  const rect=axis==='A'?{u0:from,v0:at-3,u1:to,v1:at+5}:{u0:at-3,v0:from,u1:at+5,v1:to};
  ctx.structure(rect,axis==='A'?'u':'v',(g,s)=>panelWall(g,axis,at,s.from,s.to,z,h,c,shade(c,.77)));
}

function labelOnWall(ctx:PaintCtx,title:string,axis:'A'|'B',at:number,start:number,end:number,z:number) {
  const plate=ctx.overlay.addChild(new Graphics());
  wallQuad(plate,axis,at+.6,start,end,z-14,z+14,0xe8d896);
  wallLabel(ctx.overlay,title,axis,at+1,start,end,z,22,navy);
}

function raisedDeck(ctx:PaintCtx,r:Rect,z:number,color:number,drawOrder:number) {
  ctx.obstacle(rectangleFootprint(r));
  ctx.structure({...r,v1:r.v0+drawOrder},'u',(g,{from,to,index,count})=>{
    plane(g,[{u:from,v:r.v0,z},{u:to,v:r.v0,z},{u:to,v:r.v1,z},{u:from,v:r.v1,z}],color,false);
    for(let v=r.v0+35;v<r.v1;v+=45) line(g,P(from,v,z+.3),P(to,v,z+.3),shade(color,.85));
    for(let a=from+25;a<to-12;a+=48) line(g,P(a,r.v0,z+.3),P(a,r.v1,z+.3),shade(color,.84));
    if(index===0) line(g,P(from,r.v0,z),P(from,r.v1,z));
    if(index===count-1) line(g,P(to,r.v0,z),P(to,r.v1,z));
  });
  ctx.structure({...r,v0:r.v1-5},'u',(g,{from,to})=>{
    wallQuad(g,'A',r.v1+.6,from,to,0,z,shade(color,.72),1,false);
    wallQuad(g,'A',r.v1+.9,from,to,z-12,z-4,shade(color,.83),1,false);
    line(g,P(from,r.v1,z),P(to,r.v1,z));
    line(g,P(from,r.v1),P(to,r.v1));
  });
  ctx.structure({...r,u0:r.u1-5},'v',(g,{from,to})=>{
    wallQuad(g,'B',r.u1+.6,from,to,0,z,shade(color,.79),1,false);
    line(g,P(r.u1,from,z),P(r.u1,to,z));
    line(g,P(r.u1,from),P(r.u1,to));
  });
}

function balconyRail(ctx:PaintCtx,v:number,from:number,to:number,z:number) {
  ctx.structure({u0:from,v0:v,u1:to,v1:v+5},'u',(g,s)=>rails(g,s.from,v,s.to,v,z,45,0x6b8891));
}

function stairs(ctx:PaintCtx,u:number,v:number,w:number,run:number,z:number,low:number,steps:number) {
  ctx.obstacle(rectangleFootprint({u0:u,v0:v,u1:u+w,v1:v+run}));
  ctx.prop(depth(u+w*.42,v-9),g=>{
    for(let i=0;i<steps;i++){
      const s=v+i*run/steps, end=s+run/steps;
      const height=z-(z-low)*i/steps;
      box(g,u,s,w,end-s,height-low,slate,low);
      line(g,P(u+5,end-2,height+.5),P(u+w-5,end-2,height+.5),0xd2deda,2.7);
    }
    plane(g,[{u:u+w,v,z},{u:u+w,v:v+run,z:low},{u:u+w,v,z:low}],0x758d9b);
  });
  ctx.structure({u0:u,v0:v,u1:u+w,v1:v+run},'v',(g,{from,to})=>{
    for(const a of [u+3,u+w-4]){
      const h=(b:number)=>z-(z-low)*(b-v)/run;
      line(g,P(a,from,h(from)+47),P(a,to,h(to)+47),0x6a8893,4);
      for(let b=from+12;b<to;b+=32) line(g,P(a,b,h(b)),P(a,b,h(b)+46),0x6a8893,3);
    }
  });
}

function floor(ctx:PaintCtx) {
  const g=ctx.ground.addChild(new Graphics());
  g.rect(0,0,ctx.W,ctx.H).fill(0xa8bbc0);
  tiledDeck(g,{u0:-1515,v0:-1515,u1:4650,v1:4620},-12,0xa9bdc2,107);
  tiledDeck(g,{u0:206,v0:445,u1:2790,v1:2700},0,0xa9c9c6,68);
  const rooms:[Rect,number][]=[
    [{u0:-490,v0:1060,u1:495,v1:1795},0x92b3bb],
    [{u0:1265,v0:-660,u1:2390,v1:280},0x8ea9b4],
    [{u0:347,v0:1680,u1:975,v1:2380},0xe0c7a3],
    [{u0:390,v0:2390,u1:1145,v1:2775},0xd5c9ad],
    [{u0:1007,v0:1995,u1:1600,v1:2485},0xc1caca],
    [{u0:1660,v0:2130,u1:2260,v1:2610},0xb9cfcb],
    [{u0:2400,v0:1330,u1:2910,v1:2350},0xaeabc0],
    [{u0:915,v0:2930,u1:1930,v1:3870},0x9fb6bc],
    [{u0:2980,v0:1040,u1:3850,v1:2290},0xa0bac0],
  ];
  for(const [room,c] of rooms)tiledDeck(g,room,.1,c,58);
  for(const [u,v,w,d] of [[245,910,525,410],[640,1380,290,195],[1960,1120,440,680],[1510,1860,760,164],[2300,1980,100,660]]){
    isoFloor(g,u,v,w,d,0x879ca8,.24,false);
    line(g,P(u+5,v+d,1),P(u+w-5,v+d,1),0x8baab0,2.3);
  }
  for(const [i,[u,v,w,h]] of [[910,1384,245,74],[2060,1118,324,89],[2070,1280,252,96],[1940,1575,259,84],
    [1876,1860,331,112],[2170,2045,244,77],[1661,2394,257,79],[2090,2488,191,68],[2500,2185,306,91],
    [2600,1700,243,89],[535,1990,130,43],[602,2145,125,58],[600,2554,147,48],[404,1310,207,68],
    [605,957,143,56],[2850,1514,245,81],[1580,932,144,52],[2645,933,202,58]].entries()){
    puddle(g,u,v,w,h,i===10||i===11?1:0);
  }
  for(let i=0;i<168;i++){
    const u=275+(i*661)%2490,v=821+(i*433)%1785;
    const p=P(u,v,.2);
    g.ellipse(p.x,p.y,2+i%5,1.7).fill(i%5?0x77a2a9:ivory);
    if(i%7===0) line(g,p,{x:p.x+9,y:p.y-3},0xd6e6d9);
  }
  raisedDeck(ctx,mezzanine,alto,0xb4cbd0,38);
  raisedDeck(ctx,{u0:2265,v0:844,u1:2675,v1:1165},alto,0xa5bcc7,25);
  raisedDeck(ctx,poolDeck,middle,0xa5c6c6,15);
  stairs(ctx,756,844,151,302,alto,0,12);
  stairs(ctx,2030,844,155,286,alto,0,12);
  stairs(ctx,2308,1165,149,282,alto,0,11);
  stairs(ctx,1158,1780,163,92,middle,0,5);
  stairs(ctx,1694,1780,126,92,middle,0,5);
  for(const [a,b] of [[502,746],[912,2010],[2191,2262]]) balconyRail(ctx,841,a,b,alto);
  balconyRail(ctx,1160,2465,2671,alto);
  for(const [a,b] of [[1013,1149],[1335,1671],[1828,1917]]) balconyRail(ctx,1778,a,b,middle);
  facade(ctx,'A',351,495,2675,alto,224,0x9ebdc6);
  facade(ctx,'B',498,355,822,alto,208,0xa4bfc4);
  facade(ctx,'B',2675,370,1120,alto,198,0x9bb8c5);
  for(const [u,v,title] of [[751,1165,'STAIRS'],[1970,1152,'STAIRS'],[2308,1474,'NO RUNNING'],[1245,1901,'SLIPPERY WHEN WET']] as const){
    signBoard(ctx,u,v,132,title,teal,ivory);
  }
}

function pinned(ctx:PaintCtx,u:number,v:number,sheet:number,cell:number,z=0,left=false,child=false,scale=.9) {
  const p=P(u,v,z);
  if(p.x<25||p.x>ctx.W-25||p.y<55||p.y>ctx.H-16||!ctx.clear(p.x,p.y-37,10))return;
  const spec=ctx.director.next(p.x,p.y,{archetype:child?'child':'average',scale,flip:left,expression:'stressed'});
  ctx.supportedChar(p.x,p.y,{...spec,noShadow:z!==0,authoredFilename:`sheet-0${sheet}-${cell}.webp`},depth(u,v));
}

function terracePeople(ctx:PaintCtx,u:number,v:number,w:number,d:number,z:number,cols:number,rows:number,poses:PoseKind[]) {
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const a=u+(i+.15+ctx.r()*.7)*w/cols,b=v+(j+.15+ctx.r()*.7)*d/rows;
    const p=P(a,b,z);
    if(!ctx.clear(p.x,p.y-42,14)||ctx.census.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<52))continue;
    const spec=ctx.director.next(p.x,p.y,{poses,expression:angry[(i+j*3)%angry.length],scale:.78+ctx.r()*.13,flip:(i+j)%2===0});
    ctx.supportedChar(p.x,p.y,{...spec,noShadow:true},depth(a,b));
  }
}

function cases(ctx:PaintCtx) {
  tank(ctx,558,377,350,137,alto,183,'shark','SHARK TUNNEL');
  tank(ctx,978,377,423,146,alto,186,'whale','VIEWING TUNNEL');
  tank(ctx,1990,371,565,151,alto,208,'shark','DEEP SEA',true);
  tank(ctx,644,1202,245,88,0,148,'ray','STINGRAY');
  tank(ctx,1953,1430,156,105,0,146,'jelly','JELLYFISH',true);
  tank(ctx,2073,1654,264,106,0,144,'jelly','JELLY DRIFT');
  tank(ctx,2492,1500,268,102,0,158,'ray','AMAZON');
  tank(ctx,-260,1220,495,133,0,186,'shark','SHARK TUNNEL');
  tank(ctx,1532,-325,477,142,0,170,'whale','WHALE WATCH');
  tank(ctx,2990,1310,346,108,0,154,'fish','REEF ROOM');
  tank(ctx,1334,3170,297,98,0,146,'jelly','NIGHT REEF');
}

function tunnel(ctx:PaintCtx) {
  const u=-180,v=1483,w=223,length=386;
  const g=ctx.ground.addChild(new Graphics());
  isoFloor(g,u,v,length,w,0x94b9c4,.91);
  for(const [a,b] of [[u,v],[u,v+w]]){
    ctx.structure({u0:a,v0:b,u1:a+length,v1:b+8},'u',(h,{from,to})=>{
      wallQuad(h,'A',b+.6,from,to,10,53,0x8cbdc9,.45,false);
      rails(h,from,b,to,b,0,52,0x799cab);
    });
  }
  for(let a=u;a<=u+length;a+=77){
    ctx.prop(depth(a+38,v+w),h=>{
      const start=P(a,v,9),left=P(a,v,104),peak=P(a,v+w*.44,171),
        right=P(a,v+w,104),end=P(a,v+w,9);
      h.moveTo(start.x,start.y).lineTo(left.x,left.y)
        .bezierCurveTo(left.x,left.y-70,peak.x+27,peak.y-65,right.x,right.y)
        .lineTo(end.x,end.y).stroke({ ...fine,color:0x49778e,width:6 });
      h.moveTo(left.x+4,left.y-3).bezierCurveTo(left.x+4,left.y-63,peak.x+27,peak.y-56,right.x+3,right.y-2)
        .stroke({ ...fine,color:0xc5e4e2,width:2.3 });
    });
  }
  signBoard(ctx,132,1719,144,'TUNNEL EXIT',teal,ivory);
}

function overflow(ctx:PaintCtx) {
  for(const [a,w,text] of [[1060,181,'TOUCH POOL'],[1510,161,'STINGRAY'],[1740,160,'JELLYFISH']] as const){
    ctx.prop(depth(a+w/2,862),g=>{
      wallQuad(g,'A',844.8,a,a+w,22,122,0x82b6bd);
      wallQuad(g,'A',845.15,a+9,a+w-9,27,44,0x669b9a,1,false);
      for(let i=0;i<4;i++){
        const p=P(a+21+i*44,845.5,62+i%2*13);
        creature(g,p,.43,text==='JELLYFISH'?'jelly':'fish',[gold,0xbfb7ca,seafoam][i%3],i%2===0);
        g.circle(p.x+11,p.y-22,2.4).stroke({ ...fine,color:pale });
      }
    });
    labelOnWall(ctx,text,'A',846,a+24,a+w-14,139);
  }
  for(const [i,u] of [1444,1885,2524].entries()){
    const v=i===2?1167:848;
    ctx.prop(depth(u,v+140),g=>{
      const start=P(u,v,alto-15),lower=P(u,v+154,4);
      g.moveTo(start.x-10,start.y).quadraticCurveTo(start.x-24,start.y+103,lower.x-22,lower.y)
        .quadraticCurveTo(lower.x-4,lower.y+16,lower.x+33,lower.y)
        .quadraticCurveTo(start.x+22,start.y+80,start.x+10,start.y).closePath()
        .fill({color:0x8ac8d3,alpha:.67}).stroke({ ...fine,color:pale,width:2 });
      splash(g,{x:lower.x-3,y:lower.y-16},i%2?49:-52,27);
      for(const [x,y] of [[-3,39],[5,73],[8,115],[-9,85]]) {
        g.ellipse(start.x+x,start.y+y,3,9).fill({color:pale,alpha:.76});
      }
    });
  }
}

function shore(ctx:PaintCtx) {
  const g=ctx.ground.addChild(new Graphics());
  for(const [u,v,w,h] of [[1190,1670,183,41],[1540,1640,290,102],[1710,1420,270,84],[1787,1575,237,46],[1070,1342,161,54]]){
    ctx.prop(depth(u,v)-73,hatch=>puddle(hatch,u,v,w,h,0,middle+.4));
  }
  tidePool(ctx,1400,1390,247,171,middle);
  for(const [a,b] of [[1058,1078],[1260,1150],[1605,1143],[1875,1090]]){
    ctx.prop(depth(a,b)+2,g=>{
      const z=middle+13;
      drum(g,a,b,9,13,0x8ba7a6,middle);
      for(const i of [0,1,2])drum(g,a+7*i,b+5*i,5,10-i*2,seafoam,z+4*i);
    });
  }
  signBoard(ctx,1080,972,164,'TOUCH POOL',teal,ivory);
  signBoard(ctx,1937,1810,157,'SLIPPERY WHEN WET',brick,ivory);
  for(const [i,[u,v]] of [[990,1432],[1180,1601],[1540,1671],[1610,1630],[1698,1513],[1759,1413],[1705,1262],
    [1795,1720],[1877,1736],[1932,1560],[1990,1523],[2078,1621],[1865,1890],[2260,1803],[2445,2110],[2670,1750],[1250,1867]].entries()){
    const onDeck=u>poolDeck.u0&&u<poolDeck.u1&&v>poolDeck.v0&&v<poolDeck.v1;
    const z=onDeck?middle+.8:1;
    const draw=(h:Graphics)=>{
      if(i%4===0)starfish(h,u,v,z,16);
      else creature(h,P(u,v,z+5),.40+i%3*.07,'fish',i%2?0xc39172:0x709ba2,i%2===0);
    };
    if(onDeck)ctx.prop(depth(u,v)-58,draw);else draw(g);
  }
  for(const [u,v,z] of [[1633,1700,middle],[1746,1585,middle],[1840,1737,middle],[2010,1511,0],[2100,1843,0],[1994,2440,0]]){
    const draw=(h:Graphics)=>pail(h,u,v,0xc08270,z);
    if(z)ctx.prop(depth(u,v),draw);else object(ctx,u-12,v-12,24,24,draw);
  }
  for (const [u,v,z] of [[1800,1473,middle],[1900,1725,middle],[2001,1192,0],[2155,1336,0],[2160,1758,0],[2250,1950,0],[1380,1877,0]]){
    const draw=(h:Graphics)=>{
      box(h,u-8,v-8,16,16,3,navy,z);
      drum(h,u,v,7,10,0xc78153,z+3);drum(h,u,v,4,3,ivory,z+13);drum(h,u,v,3,7,0xc78153,z+16);
    };
    if(z)ctx.prop(depth(u,v),draw);else object(ctx,u-9,v-9,18,18,draw);
  }
  pinned(ctx,1618,1704,3,1,middle);
  pinned(ctx,1775,1535,3,5,middle);
  pinned(ctx,1870,1440,4,3,middle,true);
  pinned(ctx,1070,1530,4,1,middle);
  for(let j=0;j<3;j++)for(let i=0;i<7;i++){
    const a=1100+i*104+(j%2)*28+(i*19+j*7)%29-14,b=1596+j*65+(i%3)*16+(j*13+i*11)%20-9;
    if((a>1250 && a<1560 && b<1615)||((i+j)%8===6))continue;
    pinned(ctx,a,b,4,4+(i+2*j)%3,middle,(Math.floor(i/3)+j)%2===1,true,.89+(i%3)*.07);
  }
  pinned(ctx,900,977,4,6,alto-(977-844)/302*alto,false,true,.91);
  pinned(ctx,943,1765,4,4,0,true,true,.98);
  pinned(ctx,2168,1827,4,5,0,false,true,.87);
  pinned(ctx,2190,1602,3,1,0,true,false,.85);
  pinned(ctx,1970,1320,3,2,0,false);
}

function penguinPlay(ctx:PaintCtx) {
  const ice=0xc7dcda;
  ctx.fixture({u0:1482,v0:392,u1:1937,v1:545},g=>{
    box(g,1482,392,455,153,19,ice,alto);
    for(const [i,[u,v]] of [[1507,437],[1610,420],[1818,444],[1875,421]].entries()){
      box(g,u,v,49+i%2*16,41,17+i*3,ice,alto+19);
      box(g,u+10,v+9,33,25,9,0xdce7df,alto+36+i*3);
    }
    for(const [i,[u,v]] of [[1560,481],[1693,443],[1732,496],[1855,491],[1900,460]].entries()){
      paintPenguin(g,u,v,alto+19,i%2===1,i===2);
    }
    wallQuad(g,'A',545.8,1489,1932,alto+18,alto+59,0xb0d4d4,.32,false);
    for(const u of [1493,1602,1711,1821,1927]) line(g,P(u,546,alto+16),P(u,546,alto+68),teal,3);
    line(g,P(1490,546,alto+65),P(1930,546,alto+65),teal,4);
  });
  labelOnWall(ctx,'PENGUIN PLAY','A',353,1500,1922,alto+183);
  for(const [i,[u,v,z]] of [[1876,632,alto],[1961,765,alto],
    [2084,942,alto-(942-844)/286*alto],[2114,1061,alto-(1061-844)/286*alto],
    [2170,1176,0],[2363,1302,alto-(1302-1165)/282*alto],[2414,1558,0],[2731,1955,0],[892,2188,0]].entries()){
    penguin(ctx,u,v,z,i%2===0,i%4===2);
  }
  pinned(ctx,1955,665,3,3,alto,true);
  pinned(ctx,2180,1250,3,3,0,false,false,.86);
  pinned(ctx,817,795,4,1,alto,true,false,.82);
  pinned(ctx,1690,734,4,4,alto,false,true,1);
  pinned(ctx,1905,769,4,6,alto,false,true,.98);
  pinned(ctx,2481,642,3,5,alto,false,false,.86);
  pinned(ctx,2380,742,4,2,alto,true);
  pinned(ctx,2626,669,3,2,alto,true,false,.82);
  labelOnWall(ctx,'DOMINO EFFECT','B',2681,691,869,alto+125);
  for(const [i,[u,v]] of [[2435,551],[2500,613],[2587,751]].entries()){
    ctx.prop(depth(u,v),g=>{
      const z=alto+2;
      plane(g,[{u,v,z:z+7},{u:u+86,v:v+1,z:z+42-i*12},{u:u+89,v:v+42,z:z+36-i*10},{u:u+2,v:v+42,z}],0xc6c5aa);
      line(g,P(u+8,v+14,z+9),P(u+77,v+14,z+34-i*10),0x719196);
      line(g,P(u+10,v+30,z+9),P(u+75,v+30,z+34-i*10),0x719196);
    });
  }
}

function kiosk(ctx:PaintCtx,u:number,v:number,sparking=false) {
  object(ctx,u,v,46,43,g=>{
    box(g,u,v,46,43,14,slate);
    box(g,u+9,v+10,28,24,47,seafoam,14);
    box(g,u+4,v+6,41,32,29,teal,59);
    wallQuad(g,'B',u+45.6,v+10,v+35,64,83,sparking?0xa96d69:water);
    for(const d of [0,5,10]) line(g,P(u+46,v+15,70+d),P(u+46,v+29,70+d),pale);
    if(sparking){
      const p=P(u+45,v+23,78);
      for(const [x,y] of [[12,-21],[22,-8],[18,14],[-5,-18]]) line(g,p,{x:p.x+x,y:p.y+y},0xf4bc58,2.9);
    }
  });
}

function plant(ctx:PaintCtx,u:number,v:number,r:number) {
  ctx.fixture(ellipseFootprint(u,v,r,r),g=>{
    drum(g,u,v,r,24,0x947b71);drum(g,u,v,r*.78,3,0x675c50,24);
    const p=P(u,v,25);
    for(const [i,[x,y]] of [[-31,-70],[-20,-84],[5,-96],[24,-82],[40,-65],[-41,-49],[28,-49]].entries()){
      g.moveTo(p.x,p.y).quadraticCurveTo(p.x+x*.81,p.y+y*.63,p.x+x,p.y+y)
        .quadraticCurveTo(p.x+x*.26-6,p.y+y*.77,p.x,p.y).fill(i%2?0x6a9383:0x548579).stroke(fine);
      line(g,p,{x:p.x+x*.88,y:p.y+y*.9},0x426f6a);
    }
  });
}

function bench(ctx:PaintCtx,u:number,v:number,color=wood) {
  object(ctx,u,v,111,36,g=>{
    for(const a of [u+10,u+91])box(g,a,v+3,8,29,24,navy);
    box(g,u,v,111,36,7,color,24);box(g,u,v,111,6,28,color,31);
    line(g,P(u+6,v+15,31.5),P(u+104,v+15,31.5),shade(color,.70));
  });
}

function booth(ctx:PaintCtx,u:number,v:number,w:number,title:string,color:number) {
  ctx.fixture({u0:u,v0:v,u1:u+w,v1:v+65},g=>{
    box(g,u,v,w,65,63,color);box(g,u-2,v-2,w+4,69,6,cream,63);
    for(let a=u+28;a<u+w-16;a+=63){
      box(g,a,v+10,20,16,27,slate,69);
      wallQuad(g,'B',a+20.6,v+13,v+23,73,92,glass,1,false);
      box(g,a+26,v+35,19,13,2,ivory,69);
      line(g,P(a+29,v+39,71.4),P(a+40,v+39,71.4),slate);
    }
  });
  signBoard(ctx,u+19,v-108,Math.min(172,w),title,color,ivory);
}

function cafe(ctx:PaintCtx) {
  facade(ctx,'B',347,1750,2355,0,136,cream);
  facade(ctx,'A',1690,347,530,0,135,cream);
  facade(ctx,'A',1690,679,975,0,135,cream);
  labelOnWall(ctx,'CAFÉ & REFRESHMENTS','B',353,1755,2137,115);
  booth(ctx,403,1803,179,'CAFÉ PICKUP',0x927e6e);
  for(const [i,[u,v]] of [[530,1970],[717,1815],[738,2140],[558,2240],[837,2306],[538,2960],[850,3080],[1220,3473]].entries()){
    const color=i%2?0xbea57b:0xb19978;
    object(ctx,u-34,v-31,68,62,g=>{
      drum(g,u,v,9,42,slate);drum(g,u,v,34,6,color,42);
      for(const [a,b] of [[-11,-7],[9,10],[14,-11]]){
        drum(g,u+a,v+b,7,2,ivory,48);
        drum(g,u+a,v+b,4,8,i%3?0xa59a83:brick,50);
      }
    });
    object(ctx,u-98,v-10,45,45,g=>chair(g,u-98,v-10,slate));
    object(ctx,u+43,v-38,45,45,g=>chair(g,u+43,v-38,0x889a9a));
    if(i%3!==0&&i!==5)seatGuest(ctx,u-74,v+12,40,'right',depth(u-55,v+31)+.2);
    if(i%3===0)seatGuest(ctx,u+65,v-16,40,'left',depth(u+87,v+6)+.2);
  }
  pinned(ctx,667,1972,3,4,0,false,false,.9);
  for(const [i,[u,v]] of [[691,1994],[694,2020],[712,2001],[600,2180],[765,2250],[525,2280]].entries()){
    object(ctx,u,v,21,17,g=>{
      drum(g,u+7,v+7,i%2?7:4,i%2?2:9,ivory);
      if(i%2===0)line(g,P(u+7,v+9,7),P(u+14,v+10,7),cream,2);
    });
  }
}

function shopAndLobby(ctx:PaintCtx) {
  facade(ctx,'A',2394,385,620,0,152,0xd8caac);
  facade(ctx,'A',2394,817,1080,0,139,0xd8caac);
  labelOnWall(ctx,'GIFT SHOP','A',2399,833,1075,120);
  for(const [row,[u,v,w]] of [[482,2510,220],[694,2640,175],[875,2465,173]].entries()) {
    ctx.structure({u0:u,v0:v,u1:u+w,v1:v+52},'u',(g,{from,to})=>{
      box(g,from,v,to-from,51,9,wood);
      box(g,from,v,to-from,9,96,wood,9);
      for(const z of [13,40,66]){
        box(g,from,v+7,to-from,44,5,cream,z);
        for(let a=from+9;a<to-14;a+=19){
          const p=P(a,v+39,z+14);
          if(row===1)box(g,a,v+28,12,13,14,a%2?brick:teal,z+5);
          else creature(g,p,.29,'fish',[0xced0a4,brick,gold,teal][Math.floor(a/19+z)%4],row===2);
        }
      }
    });
  }
  for(const [u,v] of [[643,2598],[842,2607],[1020,2575]]){
    object(ctx,u,v,49,48,g=>carton(g,u,v,45,43,19,wood,0,true));
  }
  pinned(ctx,814,2555,3,6,0,true);
  pinned(ctx,974,2698,4,6,0,false,true);
  booth(ctx,1045,2040,201,'TICKETS',teal);
  booth(ctx,1370,2131,167,'INFO',0x7495a4);
  for(const [i,u] of [997,1140,1290,1440].entries()){
    ctx.structure({u0:u-4,v0:2238+i%2*84,u1:u+4,v1:2420+i%2*75},'v',(g,{from,to})=>{
      for(const p of [from,to]){
        drum(g,u,p,7,6,navy);drum(g,u,p,2.6,50,slate,6);drum(g,u,p,3.7,3,gold,56);
      }
      rope(g,P(u,from,55),P(u,to,55),8,brick);
    });
  }
  signBoard(ctx,1390,2445,113,'YOU ARE LOST',brick,ivory);
  pinned(ctx,1172,2175,3,2,0,false,false,.86);
  pinned(ctx,1530,2410,4,2,0,true,false,.86);
  kiosk(ctx,1565,2100,true);
  signBoard(ctx,1605,2143,142,'OUT OF SERVICE',brick,ivory);
}

function utility(ctx:PaintCtx) {
  facade(ctx,'A',2171,1740,2244,0,143,seafoam);
  facade(ctx,'B',1740,2171,2375,0,141,0xb2c6c1);
  facade(ctx,'B',1935,2204,2395,0,101,0xadc4c0);
  facade(ctx,'B',2082,2204,2385,0,101,0xadc4c0);
  labelOnWall(ctx,'STAFF ONLY','A',2177,1780,1990,115);
  for(const [i,u] of [1804,1959,2114].entries()){
    object(ctx,u,2242,56,73,g=>{
      box(g,u,2242,47,22,46,ivory);
      drum(g,u+25,2286,22,21,ivory);
      drum(g,u+25,2286,17,3,water,21);
      if(i!==1)splash(g,P(u+25,2286,24),42,29);
      wallQuad(g,'B',u+47.6,2248,2260,25,35,teal,1,false);
    });
  }
  for(const [u,v] of [[1767,2440],[1955,2490],[2212,2440]]){
    object(ctx,u-13,v-13,28,28,g=>pail(g,u,v));
  }
  pinned(ctx,1865,2445,3,1,0,true,false,.84);
  pinned(ctx,2157,2442,4,3,0,true,false,.79);
  signBoard(ctx,2141,2590,137,'RESTROOMS',teal,ivory);
}

function margins(ctx:PaintCtx) {
  const g=ctx.ground.addChild(new Graphics());
  for(const [u,v,w,d,c] of [[525,-505,790,700,0x9eb6be],[1700,2910,615,524,0xb2c7c4],
    [3160,1680,608,599,0xa9bab9],[-630,1155,400,536,0x8ba9b7],
    [-85,715,545,340,0x8dabb4],[2250,2625,572,388,0x9bb8b6]]){
    tiledDeck(g,{u0:u,v0:v,u1:u+w,v1:v+d},.15,c,65);
  }
  facade(ctx,'A',754,-28,435,0,135,0x9eb9bd);
  labelOnWall(ctx,'TIDE LAB','A',760,58,249,112);
  tank(ctx,18,785,214,92,0,111,'fish','NURSERY');
  bench(ctx,278,968,0x839ca2);
  plant(ctx,105,979,22);
  kiosk(ctx,353,817,false);
  booth(ctx,2355,2794,145,'LOST PROPERTY',0x809da3);
  bench(ctx,2602,2684,0x879f9d);
  plant(ctx,2478,2720,27);
  plant(ctx,2680,2814,35);
  facade(ctx,'A',-285,712,1308,0,113,0x9bb7bf);
  labelOnWall(ctx,'OCEAN CLASSROOM','A',-280,770,1008,93);
  booth(ctx,922,-187,197,'SCHOOL CHECK-IN',teal);
  for(const [u,v] of [[823,-61],[1173,34],[1018,122],[1645,3294],[1675,3509],[3270,1761],[3330,1968]]){
    bench(ctx,u,v,0x889e9f);
  }
  for(const [u,v] of [[960,62],[1750,3205],[3450,1830],[-302,1429],[-310,1535],[1943,3186]]){
    plant(ctx,u,v,30);
  }
  facade(ctx,'A',3020,1602,2040,0,108,seafoam);
  labelOnWall(ctx,'LOCKERS','A',3025,1640,1803,89);
  for(const [i,u] of [1655,1730,1805,1880,1955].entries()){
    object(ctx,u,3040,57,32,h=>{
      box(h,u,3040,57,32,102,i%2?0x809dac:0x939eb0);
      for(const z of [4,54]) {
        wallQuad(h,'A',3072.4,u+5,u+51,z,z+46,0xabc4c4,1,false);
        line(h,P(u+40,3073,z+23),P(u+46,3073,z+23),navy,2);
      }
    });
  }
  tank(ctx,3330,1690,269,101,0,143,'ray','KELP FOREST');
  signBoard(ctx,3361,2054,144,'TO EXIT',teal,ivory);
  for(const [u,v] of [[830,3100],[1110,3500],[1700,2850],[2774,1854],[3235,1564],[3190,1900],[-34,1503],[1985,-180],
    [1505,155],[1811,193],[2320,2710],[2540,2390],[2810,1191],[918,2340]]){
    const p=P(u,v);
    if(p.x>23&&p.x<ctx.W-23&&p.y>42&&p.y<ctx.H-12)plant(ctx,u,v,20+u%8);
  }
  for(const [u,v] of [[965,3260],[1529,3400],[1398,2820],[2501,1993],[2825,2233],[3170,1710],[-56,1435],[1815,40],[2190,-37],[2725,1280],[635,1535]]){
    bench(ctx,u,v,0x91a5a4);
  }
  for(const [u,v,on] of [[1124,2798,true],[1447,3540,false],[3195,1965,true],[2708,2049,false],[-80,1567,false],[2208,-208,true]] as const){
    kiosk(ctx,u,v,on);
  }
  for(const [u,v] of [[830,2498],[923,2354],[1725,2680],[2810,2309],[2502,1820],[1320,3330],[1550,2820],[1221,2298]]){
    object(ctx,u,v,42,34,g=>caseBag(g,u,v,brick,u%3!==0));
  }
  signBoard(ctx,1295,2910,141,'FAMILY LOBBY',teal,ivory);
  signBoard(ctx,2904,1797,151,'VIEWING TUNNEL',teal,ivory);
  signBoard(ctx,2940,2175,103,'LOST',brick,ivory);
  signBoard(ctx,1110,156,132,'EXHIBIT CLOSED',brick,ivory);
  pinned(ctx,3090,1820,3,2,0,true,false,.93);
  pinned(ctx,2757,1963,3,3,0,false,false,.92);
  pinned(ctx,1368,3079,4,5,0,true,true,.91);
}

function visitors(ctx:PaintCtx) {
  terracePeople(ctx,579,560,368,244,alto,5,3,['walk','gesture','carry']);
  terracePeople(ctx,957,557,476,241,alto,6,4,['gesture','phone','carry']);
  terracePeople(ctx,1508,583,399,227,alto,5,3,['gesture','walk']);
  terracePeople(ctx,1971,582,598,225,alto,8,3,['gesture','phone','walk']);
  terracePeople(ctx,2316,875,314,232,alto,4,3,['gesture','walk']);
  terracePeople(ctx,1007,1145,108,304,middle,2,4,['gesture','carry','lean']);
  terracePeople(ctx,1644,1115,270,294,middle,3,5,['gesture','lean','phone']);
  terracePeople(ctx,1756,1571,154,178,middle,2,3,['gesture','walk']);
  for(const [u,v,w,run,z,low] of [[756,844,151,302,alto,0],[2030,844,155,286,alto,0],[2308,1165,149,282,alto,0]]){
    for(let i=1;i<7;i++){
      const t=i/7,a=u+(i%2?.27:.73)*w,b=v+run*t,h=z-(z-low)*t;
      const p=P(a,b,h);
      if(ctx.census.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<38))continue;
      const spec=ctx.director.next(p.x,p.y,{poses:['walk','gesture'],expression:angry[i%angry.length],scale:.84,flip:i%2===0});
      ctx.supportedChar(p.x,p.y,{...spec,noShadow:true},depth(a,b)+12);
    }
  }
  distributeCast(ctx,[
    [444,1708,941,2350,6,7,0,['carry','lean','gesture']],
    [458,2424,1100,2730,8,4,0,['gesture','carry','phone']],
    [969,2040,1530,2480,8,9,0,['carry','phone','gesture']],
    [1590,1840,2270,2100,9,5,0,['walk','phone','gesture']],
    [1935,1170,2280,1880,5,8,0,['gesture','lean','carry']],
    [2490,1190,2770,2250,4,10,0,['gesture','phone','walk']],
    [2290,2300,2700,2700,5,6,0,['carry','phone','walk']],
    [428,1148,956,1642,5,6,0,['gesture','walk','carry']],
    [1260,2680,2035,2830,8,3,0,['carry','walk','phone']],
    [953,2970,1720,3500,8,7,0,['gesture','carry','phone']],
    [2900,1450,3388,2075,5,7,0,['gesture','walk','carry']],
    [-110,1435,350,1735,7,4,0,['gesture','walk','carry']],
    [1390,-66,2120,244,8,4,0,['gesture','walk','carry']],
    [765,-207,1325,200,6,4,0,['gesture','phone','carry']],
    [1580,3075,2115,3328,6,3,0,['gesture','phone','walk']],
    [3169,1655,3510,2180,4,6,0,['gesture','walk','carry']],
    [-335,1440,-59,1784,3,4,0,['gesture','walk','phone']],
    [95,892,418,1056,5,3,0,['carry','gesture']],
    [2320,2650,2740,2910,5,3,0,['phone','carry']],
  ],angry);
  for(const [u,v] of [[1790,2360],[2006,2455],[1282,2220],[422,1886],[2553,2177]]){
    setActor(ctx,u,v,0,{poses:['gesture','carry'],expression:'stressed',scale:.88},19);
  }
}

export function aquariumBlueprint():SceneBlueprint{
  return {
    id:'aquarium',biome:'aquarium',environmentMode:'open',world,walkablePolygon:walkable,
    style:{},floorZones:[],decor:floor,landmarks:[],
    props:[cases,tunnel,overflow,shore,penguinPlay,cafe,shopAndLobby,utility,margins,visitors],
    shadowTint:()=>0x879fa5,targetTint:0xc3d5d1,camouflageCount:36,crowdIntensity:0,
    crowdConfig:{minPerSector:0,maxCharacters:490,spacingScale:.78,archetypeWeights:{average:7,stocky:3,elderly:2},heldProps:['carry','phone','coffee']},
    queues:[],rings:[],microStories:[],microStoryCount:0,clusters:{count:0,per:0},strays:0,
    ...supportedHunt('aquarium',{u:1925,v:1955,z:31},[
      {u:1134,v:2079,z:83},{u:1828,v:491,z:alto+39},{u:1330,v:1511,z:middle+82},
    ],[
      {u:757,v:2550,z:85},{u:2070,v:2290,z:30},{u:2524,v:508,z:alto+207},
    ],0x789ba3),
  };
}
