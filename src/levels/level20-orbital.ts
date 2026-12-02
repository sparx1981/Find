import { Graphics } from 'pixi.js';
import { P, depth, shade, unproject, wallQuad } from '../engine/iso';
import { rectangleFootprint } from '../engine/spatial';
import { box, caseBag, drum, fine, glass, gold, ink, ivory, line, navy, plane, rails, red, rope } from './iso-fittings';
import { chair, handcart, object, saleTable, signBoard } from './moving-props';
import { counterCart, glazed, paper, queueBelts, streetSign } from './tax-office';
import { distributeCast, panelWall, setActor, supportedHunt, tiledDeck } from './scene-details';
import type { FloorPt, PaintCtx, Rect, SceneBlueprint } from './schema';
import { seatGuest } from './seating';
import { wallLabel } from './signs';

const world={width:4096,height:2732};
const terminal={u0:542,v0:828,u1:2481,v1:2778};
const upper=195, edge=1411;
const deck=0xc6c9b0, blue=0x6a969a, rust=0xc47b62, steel=0x94aaa4, charcoal=0x324a57;
const aircraft={u:1460,v:418,length:1120,span:405};
const display={u0:772,v0:1500,u1:1054,v1:1762};
const cafe={u:847,v:2335};
const kiosk={u:1642,v:1508};
const belt={u:2008,v:2194,z:45};
const luggage={u:2288,v:1995};
const service={u0:2491,v0:870,u1:2869,v1:1418};

function sky(ctx:PaintCtx) {
  const g=ctx.backdrop.addChild(new Graphics());
  g.rect(0,0,ctx.W,ctx.H).fill(0x26394d);
  // Distant horizon and layers of chalk stars.
  g.circle(4240,-176,825).fill(0x7b9dab).stroke({ ...fine,width:9,color:0xc5cbb2 });
  g.circle(4240,-207,772).fill(0x89a9ad).stroke({ ...fine,width:3,color:0xa4b5a8 });
  for(const [x,y,w,h,c] of [[3845,131,252,61,0xb4bcaa],[3761,285,228,43,0x9fb7a5],[3942,380,199,66,0xa0b3a4]]){
    g.ellipse(x,y,w,h).fill(c);
    for(let i=0;i<11;i++)line(g,{x:x-w/2+i*27,y:y+i*3},{x:x-w/2+74+i*27,y:y+i*3-12},0xc0c7b6);
  }
  for(let i=0;i<425;i++){
    const x=12+ctx.r()*(ctx.W-24),y=9+ctx.r()*(ctx.H-18);
    if(Math.hypot(x-4240,y+176)<828)continue;
    const size=i%11===0?3.5:1+ctx.r()*2;
    g.circle(x,y,size).fill(i%3===0?0xd1c9a9:0x829da3);
    if(i%17===0){line(g,{x:x-7,y},{x:x+7,y},0xa1b9b7);line(g,{x,y:y-6},{x,y:y+6},0xa1b9b7);}
  }
}
function support(g:Graphics,r:Rect,z:number,color:number){
  const {u0,v0,u1,v1}=r;
  box(g,u0,v0,u1-u0,v1-v0,z,color,-38);
}
function stairs(g:Graphics,u:number,v:number,w:number) {
  for(let i=0;i<13;i++)box(g,u+i*15,v,15,w,upper-i*15,0xa5b0a2);
  for(const b of [v+4,v+w-4]){
    for(let i=0;i<=12;i+=3)line(g,P(u+i*15,b,upper-i*15),P(u+i*15,b,upper-i*15+48),steel,4);
    line(g,P(u,b,upper+48),P(u+192,b,49),navy,4.5);
  }
}
function decks(ctx:PaintCtx){
  const g=ctx.ground.addChild(new Graphics());
  const {u0,v0,u1,v1}=terminal;
  support(g,terminal,38,steel);
  for(const [r,z,c] of [
    [{u0,v0,u1:edge,v1:1490},upper,0xb5baa5],
    [{u0,v0:1490,u1:edge,v1:2011},upper,0x99aaa1],
    [{u0,v0:2011,u1:edge,v1},upper,0xcdb89a],
    [{u0:edge,v0,u1,v1:1550},0,0xb6c3ad],
    [{u0:edge,v0:1550,u1,v1:2084},0,0xc7c9ad],
    [{u0:edge,v0:2084,u1,v1},0,deck],
  ] as const)tiledDeck(g,r,z,c,60);
  box(g,edge-22,v0,22,v1-v0,upper,0x8ca49d);
  for(const z of [34,57,90,159]){
    line(g,P(edge+.7,v0,z),P(edge+.7,v1,z),shade(steel,.64),3);
    if(z===90)wallQuad(g,'B',edge+1,v0+7,v1-7,z,z+9,rust,1,false);
  }
  // Mechanical spine between the decks, broken at each stair opening.
  for(const [a,b] of [[843,940],[1077,1854],[2015,2582],[2739,v1-7]]) {
    box(g,edge-5,a,25,b-a,21,0xb3b59d,120);
    box(g,edge+2,a+3,19,b-a-6,4,0xba8761,142);
    for(let v=a+24;v<b-20;v+=79){
      wallQuad(g,'B',edge+2,v,v+31,43,73,charcoal);
      for(let c=v+5;c<v+30;c+=5)line(g,P(edge+3,c,51),P(edge+3,c,66),steel);
      box(g,edge+10,v+46,9,9,32,0x8e9b92,128);
    }
  }
  for(let v=v0+41;v<v1-62;v+=151){
    box(g,u0-13,v-9,29,13,18,navy,upper+162);
    box(g,u0+6,v-9,13,13,184,steel,upper);
    for(const h of [53,72,102])box(g,u0+17,v-6,8,7,4,ivory,upper+h);
  }
  for(const v of [948,1884,2605]){
    stairs(g,edge,v,111);
    ctx.obstacle(rectangleFootprint({u0:edge,v0:v,u1:edge+195,v1:v+111}));
  }
  for(const [start,end] of [[837,943],[1066,1876],[2004,2588],[2724,v1-6]]) rails(g,edge-7,start,edge-7,end,upper,45,blue);
  panelWall(g,'B',u0,v0,v1,upper,183,0x9aa9a3,blue);
  for(let v=v0+41;v<v1-90;v+=151){
    const a=u0+.6;
    glazed(g,{plane:'B',at:a},v,v+108,upper+57,107);
    wallQuad(g,'B',a+.7,v+5,v+103,upper+62,upper+158,0x61868c,1,false);
    const p=P(a+1,v+55,upper+113);
    g.circle(p.x-11,p.y-8,2.7).fill(0xc7c7a7).circle(p.x+26,p.y+10,1.9).fill(0xded0a8);
    line(g,P(a+1.2,v+24,upper+72),P(a+1.2,v+51,upper+147),glass,2);
    wallQuad(g,'B',a+1.5,v+57,v+61,upper+61,upper+159,steel,1,false);
  }
  panelWall(g,'A',v0,u0,edge,upper,139,0xb1b6a1,blue);
  for(let a=u0+60;a<edge-77;a+=109)glazed(g,{plane:'A',at:v0+.6},a,a+73,upper+45,75);
  streetSign(ctx,g,{plane:'B',at:u0+2},916,246,upper+121,'ORBITAL DEPARTURES',charcoal);
  streetSign(ctx,g,{plane:'B',at:u0+2},2171,213,upper+120,'LAST OXYGEN CAFÉ',charcoal);
  streetSign(ctx,g,{plane:'B',at:u0+2},1544,190,upper+117,'ZERO-G DEMO',charcoal);
  for(const [u0,u1,v] of [[865,1069,1957],[1570,1722,1545],[2266,2416,2081]])ctx.structure(
    {u0,v0:v,u1,v1:v+12},'u',(g,{from,to})=>box(g,from,v,to-from,12,43,steel,u1<edge?upper:0));
  for(const v of [911,1490,2145,2660]){
    object(ctx,u1-20,v,24,27,p=>{
      box(p,u1-20,v,24,27,108,steel);
      box(p,u1-23,v-3,30,33,7,ivory,105);
    });
  }
  // Pressure edge, low enough to read the public floor above it.
  ctx.structure({u0:u1-6,v0:v0+10,u1:u1+7,v1:v1-5},'v',(g,{from,to})=>{
    box(g,u1-5,from,12,to-from,23,blue);
    rails(g,u1+2,from,u1+2,to,24,21,blue);
  });
  ctx.structure({u0:edge+1,v0:v1-6,u1,v1:v1+5},'u',(g,{from,to})=>box(g,from,v1-5,to-from,11,26,blue));
}

function shuttle(ctx:PaintCtx) {
  const g=ctx.ground.addChild(new Graphics());
  const {u,v,length:l,span:d}=aircraft;
  const ring=[[0,.5],[.05,.27],[.13,.10],[.24,0],[.8,0],[.91,.08],[.975,.22],[1,.47],[.98,.74],[.94,.9],[.85,1],[.2,1],[.085,.91],[.024,.7]];
  const hull=(h:number,s:number):FloorPt[]=>ring.map(([a,b])=>({u:u+l*(.5+(a-.5)*s),v:v+d*(.5+(b-.5)*s),z:h}));
  const base=hull(23,.88), stripe=hull(79,.98), top=hull(189,1);
  for(let i=6;i<ring.length;i++){
    const j=(i+1)%ring.length;
    plane(g,[base[i],base[j],stripe[j],stripe[i]],0x87978e);
    plane(g,[stripe[i],stripe[j],top[j],top[i]],ivory);
  }
  plane(g,top,0xe4debf);
  const canopy=[{u:u+64,v:v+125,z:178},{u:u+187,v:v+69,z:191},{u:u+236,v:v+295,z:191},{u:u+101,v:v+312,z:179}];
  plane(g,canopy,charcoal);
  for(let i=0;i<4;i++){
    const b=v+135+i*40;
    line(g,P(u+77,b,183),P(u+213,b-28,192),glass,3.9);
  }
  box(g,u+234,v+91,505,203,34,0xd0d1b8,189);
  for(let a=u+258;a<u+706;a+=53){
    line(g,P(a,v+99,224),P(a,v+287,224),0x929e91);
    line(g,P(a,v+169,225),P(a+29,v+169,225),red,1.9);
  }
  for(let a=u+235;a<u+930;a+=42){
    // Window strip shares the actual side plane.
    if(a>u+485 && a<u+665)continue;
    wallQuad(g,'A',v+d+.4,a,a+28,143,163,charcoal);
    wallQuad(g,'A',v+d+1,a+4,a+24,147,159,glass,1,false);
  }
  wallQuad(g,'A',v+d+.2,u+242,u+849,83,112,rust,1,false);
  wallQuad(g,'A',v+d+.8,u+535,u+665,84,186,charcoal);
  wallQuad(g,'A',v+d+1.4,u+543,u+655,92,178,0x80a5a6);
  for(const [a,b] of [[u+224,v+48],[u+246,v+d-28],[u+813,v+97],[u+816,v+d-39]]) {
    box(g,a,b,208,36,53,0x859694,112);
    box(g,a+4,b-2,199,38,12,charcoal,153);
    for(const t of [17,44,71,98,125,152])line(g,P(a+t,b+36.6,119),P(a+t,b+36.6,151),navy);
    wallQuad(g,'A',b+37,a+8,a+181,133,142,rust,1,false);
  }
  plane(g,[{u:u+650,v:v+143,z:220},{u:u+897,v:v+143,z:229},
    {u:u+963,v:v+143,z:363},{u:u+765,v:v+143,z:302}],0xc18469);
  plane(g,[{u:u+750,v:v+260,z:110},{u:u+915,v:v+353,z:78},
    {u:u+1035,v:v+534,z:69},{u:u+724,v:v+363,z:96}],0xb8bdaf);
  for(const a of [u+801,u+891,u+968])line(g,P(a,v+407,86),P(a+37,v+448,78),rust,3);
  wallLabel(ctx.overlay,'MERIDIAN','A',v+d+2,u+242,u+490,98,26,ivory);
}

function airBridge(ctx:PaintCtx) {
  const g=ctx.ground.addChild(new Graphics());
  const r={u0:1987,v0:789,u1:2158,v1:1079};
  const {u0,v0,u1,v1}=r;
  const h=76;
  box(g,u0,v0,u1-u0,v1-v0,15,blue,h-15);
  for(const v of [v0+27,v1-35])box(g,u0+31,v,94,21,65,0x93a4a0,0);
  for(let v=v0+12;v<v1-9;v+=39){
    wallQuad(g,'B',u0,v,v+35,h,h+116,0x7ba6a7,0.65);
    box(g,u0,v,u1-u0,7,8,steel,h+109);
    for(const u of [u0,u1-6])box(g,u,v,6,7,116,blue,h);
  }
  // Near glazing is held in a separate sorted pass over its supported passengers.
  ctx.structure({u0:u1-4,v0,u1:u1+4,v1},'v',(part,{from,to})=>{
    wallQuad(part,'B',u1,from,to,h+21,h+110,0x88b0ae,.28);
    wallQuad(part,'B',u1+1,from,to,h+12,h+22,rust);
    line(part,P(u1+1,from,h+111),P(u1+1,to,h+111),steel,4);
  });
  for(const [u,v,pose] of [[2050,834,'carry'],[2098,917,'walk'],[2041,979,'walkAway']] as const)
    setActor(ctx,u,v,h,{poses:[pose],expression:'focused',scale:.87},25);
  ctx.obstacle(rectangleFootprint(r));
  for(let i=0;i<8;i++)box(g,u0+7,v1+i*11,u1-u0-14,11,76-i*9.5,steel);
  ctx.obstacle(rectangleFootprint({u0,v0:v1,u1,v1:v1+88}));
}

function astronaut(g:Graphics,u:number,v:number,roll:number) {
  const p=P(u,v,142);
  g.save().translateTransform(p.x,p.y).rotateTransform(roll);
  const suit=0xe5dfc2, visor=0x6f9b9a;
  g.roundRect(-20,-6,42,39,7).fill(suit).stroke(ink);
  g.roundRect(-25,0,11,29,2).fill(gold).stroke(fine);
  g.ellipse(1,-17,17,16).fill(suit).stroke(ink);
  g.ellipse(4,-17,12,9).fill(visor).stroke(fine);
  g.moveTo(6,-22).lineTo(13,-18).stroke({ ...fine,color:ivory,width:2.1 });
  for(const [x,y,dx,dy] of [[-12,29,-9,23],[11,29,15,15],[17,3,17,-7],[-16,4,-15,9]]){
    g.moveTo(x,y).lineTo(x+dx,y+dy).stroke({ ...ink,width:11 });
    g.moveTo(x,y).lineTo(x+dx,y+dy).stroke({ ...fine,color:suit,width:7.5 });
  }
  g.rect(-6,9,17,9).fill(steel).stroke(fine);
  g.restore();
}
function exterior(ctx:PaintCtx) {
  const g=ctx.ground.addChild(new Graphics());
  support(g,service,34,steel);
  tiledDeck(g,service,-4,0x81988f,47);
  rails(g,service.u1-5,service.v0+13,service.u1-5,service.v1-5,-4,30,blue);
  for(const [u,v,c] of [[2532,1053,gold],[2632,1168,blue],[2571,1342,rust],[2702,1293,steel]]){
    box(g,u,v,61,52,37,c);
    for(const a of [u+6,u+41])box(g,a,v+1,12,45,4,ivory,37);
    for(const a of [u+6,u+44])drum(g,a,v+39,6,8,charcoal);
  }
  for(const [u,v] of [[2660,933],[2822,1009],[2807,1358]]){
    drum(g,u,v,14,34,charcoal);
    drum(g,u,v,11,16,rust,34);drum(g,u,v,9,9,gold,49);
  }
  rope(g,P(2795,1090,30),P(2868,840,126),72,0xdaba76);
  rope(g,P(2702,1364,34),P(3023,1246,133),56,0xdaba76);
  astronaut(g,2860,829,.38);
  astronaut(g,3020,1230,-.76);
  const p=P(3020,927,108);
  g.ellipse(p.x,p.y,34,17).fill(steel).stroke(ink);
  g.ellipse(p.x,p.y-5,16,11).fill(gold).stroke(fine);
  for(const offset of [-29,29])g.ellipse(p.x+offset,p.y-2,11,6).fill(0xc9c6aa).stroke(ink);
}

function raisedObject(ctx:PaintCtx,u:number,v:number,w:number,d:number,z:number,painter:(g:Graphics)=>void){
  object(ctx,u,v,w,d,g=>{g.save().translateTransform(0,-z);painter(g);g.restore();});
}
function upperDecor(ctx:PaintCtx){
  const {u0,v0,u1,v1}=display;
  const g=ctx.ground.addChild(new Graphics());
  tiledDeck(g,display,upper+.5,0x729a97,47);
  for(const [u,v] of [[u0,v0],[u1-10,v0],[u0,v1-10],[u1-10,v1-10]])raisedObject(ctx,u,v,10,10,upper,g=>box(g,u,v,10,10,145,navy));
  wallQuad(g,'A',v0,u0,u1,upper,upper+145,0x79a6a4,.55);
  wallQuad(g,'B',u0,v0,v1,upper,upper+145,0x7ca9a7,.56);
  // Escaped luggage inside the sealed zero-G exhibit.
  raisedObject(ctx,u0+148,v0+77,43,48,upper,g=>{
    caseBag(g,u0+148,v0+77,rust,true,101);
    caseBag(g,u0+188,v0+132,gold,false,68);
    for(const [u,v,h] of [[u0+139,v0+161,78],[u0+187,v0+127,130],[u0+72,v0+207,51]]){
      const p=P(u,v,h);
      g.moveTo(p.x-9,p.y+4).quadraticCurveTo(p.x-15,p.y-7,p.x-3,p.y-12)
        .lineTo(p.x+17,p.y+2).quadraticCurveTo(p.x+14,p.y+11,p.x+7,p.y+8).fill(ivory).stroke(fine);
    }
  });
  ctx.structure({u0:u1-4,v0,u1:u1+4,v1},'v',(g,{from,to})=>{
    wallQuad(g,'B',u1,from,to,upper+20,upper+145,0x81aaa6,.38);
    wallQuad(g,'B',u1+1,from,to,upper+11,upper+20,ivory);
    line(g,P(u1,from,upper+143),P(u1,to,upper+143),navy,3);
  });
  ctx.reserveCrowdSpace(rectangleFootprint(display));

  raisedObject(ctx,cafe.u-8,cafe.v-8,112,123,upper,g=>counterCart(g,cafe.u,cafe.v,rust));
  for(const [u,v] of [[758,2498],[1076,2280],[1095,2597]])raisedObject(ctx,u,v,80,112,upper,g=>saleTable(g,u,v,112,false));
  for(const [u,v] of [[621,2523],[927,2575],[1195,2393],[1218,2557],[696,2148]])raisedObject(ctx,u,v,45,45,upper,g=>chair(g,u,v,blue));
  for(const [u,v] of [[621,2523],[927,2575],[1195,2393]])seatGuest(ctx,u+26,v+22,upper+40,'right',depth(u+45,v+45)+.1);
  for(const [u,v,seated] of [[969,1014,true],[1094,1170,true],[1160,1315,true],[1290,1011,true],[1264,1189,false],[1165,1227,true],
    [815,1055,false],[1296,1372,true],[994,1135,false]] as const){
    raisedObject(ctx,u,v,45,45,upper,g=>chair(g,u,v,rust));
    if(seated)seatGuest(ctx,u+26,v+22,upper+40,'right',depth(u+45,v+45)+.1);
  }
  for(const [u,v,c] of [[886,1249,rust],[715,1795,gold],[1074,1993,blue],[910,2687,rust],[690,900,blue]])raisedObject(ctx,u,v,49,34,upper,g=>caseBag(g,u,v,c,true));
  for(const [u,v,c] of [[669,1413,blue],[1005,851,rust],[1192,2110,blue],[789,2640,steel]])raisedObject(ctx,u,v,68,55,upper,g=>{
    box(g,u,v,66,54,73,c);
    box(g,u+3,v+3,60,24,4,ivory,73);
    wallQuad(g,'B',u+67,v+8,v+43,43,61,navy);
    for(let b=v+13;b<v+40;b+=7)line(g,P(u+68,b,48),P(u+68,b,57),ivory);
  });
  for(const [u,v] of [[801,1793],[898,1883],[1301,1762]])raisedObject(ctx,u,v,45,45,upper,g=>chair(g,u,v,steel));
  setActor(ctx,1145,1596,upper,{poses:['gesture'],expression:'surprised',flip:true});
  setActor(ctx,1180,1703,upper,{poses:['phone'],expression:'detached',flip:false});
  setActor(ctx,992,2351,upper,{poses:['lean'],expression:'stressed',flip:true});
  setActor(ctx,1056,2408,upper,{poses:['gesture'],expression:'annoyed',flip:false});
}
function carousel(ctx:PaintCtx){
  const {u,v,z}=belt;
  const r={u0:u-224,v0:v-122,u1:u+223,v1:v+122};
  ctx.fixture(r,g=>{
    const ring=(a:number,b:number,z:number)=>Array.from({length:32},(_,i)=>{
      const angle=i/32*Math.PI*2;
      return {u:u+Math.cos(angle)*a,v:v+Math.sin(angle)*b,z};
    });
    const upperRing=ring(219,119,z), baseRing=ring(216,116,0);
    for(let i=0;i<32;i++){
      if(i<4||i>20)continue;
      const j=(i+1)%32;
      plane(g,[baseRing[i],baseRing[j],upperRing[j],upperRing[i]],i%3?steel:blue);
    }
    plane(g,upperRing,0x5c7777);
    plane(g,ring(145,64,z+.5),0xbdc0ab);
    for(let i=0;i<32;i++){
      const a=Math.PI*2*i/32;
      line(g,P(u+Math.cos(a)*147,v+Math.sin(a)*66,z+1),P(upperRing[i].u,upperRing[i].v,z+1),0x384e59);
    }
    for(const [i,angle] of [0.21,.62,1.07,1.69,2.04,2.67,3.4,4.22,4.75,5.43,5.94].entries()){
      const c=[gold,rust,blue,ivory,0x8f879a][i%5];
      caseBag(g,u+178*Math.cos(angle),v+89*Math.sin(angle),c,i%3===0,z);
    }
  });
}

function security(ctx:PaintCtx){
  carousel(ctx);
  for(const [u,v,c] of [[1644,1580,blue],[1734,1647,rust],[1792,1765,steel]])object(ctx,u,v,102,112,g=>{
    box(g,u,v,102,112,64,c);
    box(g,u-2,v-2,106,116,7,ivory,64);
    for(const d of [12,58,84])caseBag(g,u+25,v+d,gold,d===84,71);
    box(g,u+61,v+10,37,31,39,charcoal,71);
    wallQuad(g,'A',v+41.5,u+67,u+92,84,102,glass);
    for(const a of [9,28,49,70])line(g,P(u+a,v+7,71.7),P(u+a,v+95,71.7),blue);
  });
  signBoard(ctx,1652,1437,132,'CABIN BAG CHECK',navy,ivory);
  object(ctx,kiosk.u,kiosk.v,71,55,g=>{
    box(g,kiosk.u,kiosk.v,71,55,55,steel);caseBag(g,kiosk.u+9,kiosk.v+4,rust,false,55);
  });
  object(ctx,luggage.u,luggage.v,57,65,g=>{
    box(g,luggage.u,luggage.v,57,65,51,blue);
    caseBag(g,luggage.u+8,luggage.v+7,gold,false,51);
  });
  for(const [u,a,b] of [[1681,1155,1371],[1792,1167,1385],[1919,1168,1395],[2020,1183,1446],[2180,1540,1860],[2254,1575,1863]])queueBelts(ctx,u,a,b);
  signBoard(ctx,1850,1125,104,'FINAL BOARDING',navy,ivory);
  for(const [u,v,c] of [[1606,1919,blue],[2258,1792,rust],[2362,2285,blue],[1666,2519,rust],[1644,2335,blue],[2131,2663,steel],
    [2442,1213,rust],[2183,1099,steel],[1966,1878,blue]])object(ctx,u-12,v,77,68,g=>handcart(g,u,v,c));
  for(const [u,v,c] of [[1802,1511,blue],[2001,1760,ivory],[1886,2512,steel],[2312,2540,rust],[2284,1647,blue]])object(ctx,u,v,74,62,g=>{
    box(g,u,v,74,62,28,c);
    for(const [a,b,t] of [[u+4,v+8,ivory],[u+32,v+21,rust],[u+18,v+27,gold]])caseBag(g,a,b,t,false,28);
  });
  for(const [u,v,c] of [[1695,1338,blue],[1803,1336,steel],[2293,1164,blue],[2390,1238,rust],[2295,2432,steel]])object(ctx,u,v,58,57,g=>{
    box(g,u,v,58,57,79,c);
    wallQuad(g,'B',u+58.5,v+6,v+50,48,71,navy);
    wallQuad(g,'B',u+59,v+10,v+46,52,67,glass,1,false);
    box(g,u+4,v+4,50,49,4,ivory,79);
    for(const b of [v+8,v+25,v+42])line(g,P(u+59,b,23),P(u+59,b+11,24),ivory,2);
  });
  setActor(ctx,1752,1915,0,{poses:['gesture'],expression:'surprised',flip:true});
  setActor(ctx,1872,1855,0,{poses:['carry'],expression:'stressed',flip:false});
  setActor(ctx,1999,1471,0,{poses:['phone'],expression:'detached',flip:false});
  const g=ctx.ground.addChild(new Graphics());
  for(let i=0;i<68;i++){
    const u=1530+ctx.r()*890,v=1107+ctx.r()*1600,p=P(u,v);
    if(ctx.isWalkable(u,v)&&ctx.clear(p.x,p.y,50))paper(g,u,v,.8,12+i%8,10+i%6,i%4?ivory:gold);
  }
}
function cast(ctx:PaintCtx){
  distributeCast(ctx,[
    [685,883,1317,1450,7,6,upper,['carry','phone','walk']],
    [1127,1547,1345,1942,2,5,upper,['gesture','phone','lean']],
    [622,2020,1349,2732,7,6,upper,['carry','phone','stand']],
    [1581,1184,2444,1475,7,8,0,['walk','phone','carry']],
    [1555,1508,2410,2024,8,8,0,['carry','gesture','phone']],
    [1580,2020,2400,2747,9,8,0,['walk','carry','phone']],
    [2266,959,2436,1198,3,4,0,['stand','phone','walk']],
    [1930,2300,2410,2750,5,7,0,['phone','carry','walk']],
  ]);
}
export function spaceportBlueprint():SceneBlueprint{
  return {
    id:'spaceport',biome:'spaceport',environmentMode:'open',world,walkablePolygon:rectangleFootprint(terminal),
    style:{shade:{top:1,left:.85,right:.74}},floorZones:[],backdrop:sky,
    decor:ctx=>{exterior(ctx);shuttle(ctx);decks(ctx);airBridge(ctx);},
    shadowTint:(x,y)=>unproject(x,y).v<1550?0xafbdac:deck,targetTint:0xecedd5,
    landmarks:[],props:[upperDecor,security,cast],camouflageCount:0,crowdIntensity:0,
    crowdConfig:{minPerSector:0,maxCharacters:193,archetypeWeights:{average:7,stocky:2,elderly:1},heldProps:['phone','carry','coffee']},
    queues:[],rings:[],microStories:[],microStoryCount:0,clusters:{count:0,per:0},strays:0,
    ...supportedHunt('spaceport',{u:2343,v:2386,z:31},[
      {u:cafe.u+64,v:cafe.v+47,z:upper+81},
      {u:belt.u+2,v:belt.v+32,z:68},
      {u:luggage.u+26,v:luggage.v+34,z:89},
    ],[
      {u:kiosk.u+46,v:kiosk.v+26,z:79},
      {u:1124,v:2618,z:upper+89},
      {u:aircraft.u+632,v:aircraft.v+146,z:247},
    ],0x839e96),
  };
}
