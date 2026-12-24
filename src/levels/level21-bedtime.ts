import { Graphics } from 'pixi.js';
import { P, depth, shade, unproject, wallQuad } from '../engine/iso';
import { rectangleFootprint } from '../engine/spatial';
import { box, drum, fine, gold, ink, ivory, line, navy, plane, rails, red } from './iso-fittings';
import { carton, chair, dresser, floorLamp, object, rug, shelf, sofa, sofaSize } from './moving-props';
import { bedtimeGardenProps, nightGardenFloor } from './bedtime-garden';
import { glazed } from './tax-office';
import { panelWall, supportedHunt, tiledDeck } from './scene-details';
import { dress } from './venue-dressing';
import { lineUp, player, roundTable } from './venue-kit';
import { faceDown } from './venue-attractions';
import type { FloorPt, PaintCtx, SceneBlueprint } from './schema';

const world={width:3200,height:2050};
const house={u0:295,v0:753,u1:1842,v1:2163};
const upper=153, split=1010;
const walnut=0xc9894e, cream=0xefbf83, lilac=0xcb94c5, aqua=0x96cdc7, fadedRed=0xd6604d;
const bath={u0:295,v0:753,u1:split,v1:1274};
const bedroom={u0:295,v0:1515,u1:split,v1:2163};
const kitchen={u0:split,v0:753,u1:1842,v1:1361};
const living={u0:split,v0:1450,u1:1842,v1:2163};
const bed={u:430,v:1828}, wash={u:515,v:808}, stove={u:1158,v:792}, linen={u:1516,v:769};
const bookcase={u:463,v:1536}, fort={u:1358,v:1798};
const cotTop={u:bed.u+47,v:bed.v+37,z:upper+174};

function wall(ctx:PaintCtx,axis:'A'|'B',at:number,start:number,end:number,z:number,h:number,c:number) {
  const r=axis==='A'?{u0:start,u1:end,v0:at-6,v1:at+6}:{u0:at-6,u1:at+6,v0:start,v1:end};
  ctx.structure(r,axis==='A'?'u':'v',(g,{from,to})=>panelWall(g,axis,at,from,to,z,h,c,shade(c,.75)));
}

function wallOpening(g:Graphics,axis:'A'|'B',at:number,along:number,z:number,c:number) {
  const p=(a:number,y:number)=>axis==='A'?P(a,at,y):P(at,a,y);
  glazed(g,{plane:axis,at},along,along+107,z+67,98);
  wallQuad(g,axis,at+.7,along+5,along+102,z+73,z+160,c,1,false);
  for(const a of [along+10,along+36,along+69]) line(g,p(a,z+78),p(a+13,z+119),0xbdd8e5);
  wallQuad(g,axis,at+1,along+49,along+54,z+70,z+162,ivory,1,false);
  wallQuad(g,axis,at+1,along+3,along+104,z+120,z+125,ivory,1,false);
  for(const start of [along-11,along+90]){
    wallQuad(g,axis,at+2,start,start+27,z+60,z+169,lilac);
    for(let a=start+5;a<start+26;a+=7)line(g,p(a,z+62),p(a,z+167),shade(lilac,.76));
  }
}

function houseFloor(ctx:PaintCtx) {
  const g=ctx.ground.addChild(new Graphics());
  nightGardenFloor(ctx,g);
  box(g,house.u0-13,house.v0-13,house.u1-house.u0+26,house.v1-house.v0+26,46,0xb8cbab,-46);
  tiledDeck(g,bath,upper,0xa7d9cd,57);
  tiledDeck(g,bedroom,upper,0xddb075,39);
  tiledDeck(g,{u0:295,v0:1274,u1:split,v1:1515},upper,0xe4a45f,36);
  tiledDeck(g,kitchen,0,0xe1b066,53);
  tiledDeck(g,living,0,0xe59859,38);
  tiledDeck(g,{u0:split,v0:1361,u1:1842,v1:1450},0,0xddb173,39);
  box(g,split-17,753,17,710,upper,0xdfb07b);
  box(g,split-17,1569,17,594,upper,0xddae78);
  for(const v of [760,928,1712,1910]) {
    const axis={plane:'B' as const,at:split+.7};
    wallQuad(g,axis.plane,axis.at,v+15,v+114,48,110,0xdcb888);
    wallQuad(g,axis.plane,axis.at+.5,v+21,v+108,55,103,0xc7bd96,1,false);
    for(let a=v+27;a<v+103;a+=11)line(g,P(split+2,a,63),P(split+2,a,93),0xa3b99c);
  }
  for(let i=0;i<12;i++) box(g,split+i*15,1402,15,126,upper-i*12,0xd69254,0);
  for(const v of [1407,1523]){
    line(g,P(split,v,upper+48),P(split+177,v,57),0x675547,6);
    for(let i=0;i<4;i++){
      const u=split+i*58,z=upper-i*48;
      line(g,P(u,v,z),P(u,v,z+45),0xb4774b,4);
    }
  }
  ctx.obstacle(rectangleFootprint({u0:split,v0:1402,u1:split+180,v1:1528}));
  for(const [at,start,end,z,c] of [[753,295,split,upper,0xdee7b8],[753,split,1842,0,0xecc185]]) {
    panelWall(g,'A',at,start,end,z,201,c,0xa7c4a0);
    for(let u=start+74;u<end-110;u+=204)wallOpening(g,'A',at+1,u,z,0x6295c0);
  }
  panelWall(g,'B',295,753,2163,upper,210,0xe5c2ac,0xc6a1b9);
  for(const [v,c] of [[1043,ivory],[1279,gold],[1510,ivory],[1967,gold],[2130,ivory]]){
    const p=P(300,v,upper+152);
    g.ellipse(p.x,p.y,29,19).fill({color:0xf9c66d,alpha:.27});
    g.ellipse(p.x,p.y,10,7).fill(c).stroke(fine);
  }
  for(const v of [858,1166,1538,1788,2024])wallOpening(g,'B',296,v,upper,0x4476bf);
  wall(ctx,'A',1274,295,712,upper,137,0xa8d5ba);
  wall(ctx,'A',1515,295,784,upper,137,0xd5a5ae);
  wall(ctx,'A',1361,split+113,1605,0,72,0xd8b386);
  wall(ctx,'B',1842,780,1330,0,28,0xcfb784);
  wall(ctx,'B',1842,1495,2156,0,28,0xcfb784);
  wall(ctx,'A',2163,296,split,upper,32,0xd9af89);
  wall(ctx,'A',2163,split,1842,0,29,0xd9af89);
  rails(g,split-3,1162,split-3,1388,upper,46,0xba8b67);
  rails(g,split-3,1537,split-3,1730,upper,46,0xba8b67);
}

function furnishing(ctx:PaintCtx,u:number,v:number,w:number,d:number,z:number,paint:(g:Graphics)=>void) {
  object(ctx,u,v,w,d,g=>{
    g.save().translateTransform(0,-z);
    paint(g);
    g.restore();
  });
}
function quilt(g:Graphics,u:number,v:number,w:number,d:number,z:number,c:number) {
  box(g,u,v,w,d,12,c,z);
  for(let a=u+12;a<u+w-8;a+=17)for(let b=v+14;b<v+d-8;b+=22){
    const h=z+12.5;
    plane(g,[{u:a-5,v:b,z:h},{u:a,v:b-6,z:h},{u:a+5,v:b,z:h},{u:a,v:b+6,z:h}],
      (a+b)%3===0?gold:shade(c,.8),false);
  }
}
function books(g:Graphics,u:number,v:number,z:number,i:number) {
  const t=[0xca7180,0x79b7c0,0xd9a140,0xc6bc68];
  for(let j=0;j<i;j++) {
    box(g,u+j%2*3,v,28,19,5,t[j%t.length],z+j*5);
    wallQuad(g,'A',v+19.5,u+4,u+23,z+j*5+1,z+j*5+4,ivory,1,false);
  }
}
function toys(g:Graphics,u:number,v:number,z:number,i:number) {
  const c=[red,0x8acabe,gold,lilac][i%4];
  for(const [a,b] of [[0,0],[21,25],[35,8]])box(g,u+a,v+b,13,13,13,c,z);
  drum(g,u+25,v+8,8,12,shade(c,1.1),z);
  drum(g,u+25,v+8,4,6,cream,z+12);
}
function cups(g:Graphics,u:number,v:number,z:number,c:number) {
  drum(g,u,v,9,3,ivory,z);
  drum(g,u,v,5,10,c,z+3);
  drum(g,u,v,4,1,0x614d45,z+13);
}

function upstairs(ctx:PaintCtx) {
  const r=ctx.ground.addChild(new Graphics());
  r.save().translateTransform(0,-upper);
  rug(r,572,1610,214,421,0xc69ac2);
  rug(r,593,1011,174,118,0x81c6c2);
  rug(r,561,1324,289,128,0xce8071);
  r.restore();
  furnishing(ctx,bed.u,bed.v,112,234,upper,g=>{
    const {u,v}=bed;
    for(const a of [u,u+98])for(const b of [v,v+218])box(g,a,b,13,13,185,walnut);
    for(const z of [27,132]){
      box(g,u,v,110,231,13,walnut,z);
      quilt(g,u+4,v+9,102,160,z+13,z===27?0xafc6a6:0x5f86c6);
      box(g,u+21,v+174,74,44,13,ivory,z+14);
      softToy(g,u+82,v+133,z+52,0xc2828a);
      books(g,u+13,v+76,z+52,2);
    }
    for(let z=14;z<136;z+=20)box(g,u+112,v+24,7,41,6,walnut,z);
    for(const a of [u+109,u+119])box(g,a,v+20,5,51,137,walnut,0);
    rails(g,u+102,v+79,u+102,v+219,164,22,walnut);
  });
  furnishing(ctx,bookcase.u,bookcase.v,31,168,upper,g=>shelf(g,bookcase.u,bookcase.v,168,walnut));
  furnishing(ctx,363,1721,59,83,upper,g=>dresser(g,363,1721,0xd28f49));
  furnishing(ctx,631,1777,44,41,upper,g=>{books(g,636,1784,0,8);toys(g,626,1807,0,1);});
  furnishing(ctx,612,1951,67,58,upper,g=>{carton(g,612,1951,64,54,28,0xd29665,0,true);toys(g,621,1956,24,2);});
  furnishing(ctx,784,2050,42,40,upper,g=>{toys(g,783,2046,0,0);books(g,802,2074,0,4);});
  furnishing(ctx,355,1221,53,54,upper,g=>{box(g,355,1221,53,54,45,0xc5b28f);cups(g,380,1241,45,lilac);});
  furnishing(ctx,wash.u,wash.v,121,211,upper,g=>{
    const {u,v}=wash;
    box(g,u,v,121,211,55,0xcce7ca);
    plane(g,[{u:u+9,v:v+9,z:55.5},{u:u+112,v:v+9,z:55.5},{u:u+112,v:v+199,z:55.5},{u:u+9,v:v+199,z:55.5}],0x82b9cd);
    for(let a=u+18;a<u+110;a+=25)line(g,P(a,v+15,56),P(a+12,v+185,56),0xaedad9);
    for(const a of [u,u+117])box(g,a,v,5,211,5,ivory,55);
    drum(g,u+60,v+10,5,22,0xadc5b6,55);
    box(g,u+60,v+9,7,22,5,0xaecdb9,73);
    drum(g,u+15,v+34,7,13,gold,58);
    for(const [a,b] of [[37,73],[88,115],[53,167]]){
      bathDuck(g,u+a,v+b,56);
      const p=P(u+a,v+b,57);
      for(const [x,y,r] of [[-11,7,5],[6,3,4],[18,-1,3]])g.circle(p.x+x,p.y+y,r).fill({color:ivory,alpha:.83});
    }
  });
  furnishing(ctx,357,820,95,81,upper,g=>{
    dresser(g,357,820,0xb6d4b8);
    const p=P(381,858,75);
    g.ellipse(p.x,p.y,28,15).fill(ivory).stroke(ink).ellipse(p.x,p.y,18,8).fill(aqua).stroke(fine);
    drum(g,369,856,6,16,navy,75);
    for(const k of [0,7,13])line(g,P(369,856,83),P(365+k,856,101),red,2.7);
  });
  furnishing(ctx,417,1080,83,54,upper,g=>{drum(g,444,1106,21,43,ivory);drum(g,444,1106,14,2,aqua,43);box(g,413,1087,21,39,59,ivory);});
  furnishing(ctx,682,982,51,52,upper,g=>{box(g,682,982,51,52,23,0xdfaf60);cups(g,710,1000,24,aqua);});
  furnishing(ctx,729,1165,57,47,upper,g=>{
    drum(g,752,1187,22,36,0xca935e);
    drum(g,752,1187,17,3,lilac,36);
    for(const v of [1174,1186,1197])line(g,P(738,v,38),P(764,v+4,38),ivory,2.9);
  });
  furnishing(ctx,478,1373,40,53,upper,g=>{chair(g,478,1373,walnut);cups(g,503,1405,40,red);});
  furnishing(ctx,723,1318,47,53,upper,g=>{carton(g,723,1318,44,49,31,0xcf9d72,0,true);books(g,730,1328,22,4);});
  for(const [u,v,w,d,c] of [[884,1634,62,91,0xcca49a],[381,2090,57,67,0xce9967],[375,942,63,81,0xb5d8b7],[815,1182,39,52,0xd6c08b]]) {
    furnishing(ctx,u,v,w,d,upper,g=>{
      box(g,u,v,w,d,42,c);
      box(g,u-2,v-2,w+4,d+4,6,ivory,42);
      for(const n of [v+14,v+d-19])books(g,u+13,n,48,3);
      drum(g,u+w-15,v+d/2,6,15,gold,48);
    });
  }
  furnishing(ctx,809,1883,92,93,upper,g=>{
    box(g,809,1883,91,92,8,0xc7a073);
    for(let a=819;a<=881;a+=12)for(let b=1898;b<=1957;b+=13)box(g,a,b,10,11,5,(a+b)%2===0?lilac:aqua,8);
    toys(g,833,1899,13,3);
  });
  furnishing(ctx,581,2124,43,39,upper,g=>{carton(g,581,2124,42,38,33,0xd69262,0,true);books(g,588,2135,31,5);});
  furnishing(ctx,827,1362,28,64,upper,g=>{
    for(let i=0;i<3;i++)box(g,829,1366+i*19,18,17,16,i%2?fadedRed:aqua);
    box(g,847,1364,4,62,6,ivory);
  });
  const art=ctx.ground.addChild(new Graphics());
  for(const [v,z,c] of [[1320,upper+55,0xa0c0a9],[1472,upper+67,lilac],[1706,upper+62,0xc8a572],[1962,upper+57,0x95c89e]]){
    wallQuad(art,'B',297,v,v+40,z,z+51,walnut);
    wallQuad(art,'B',298,v+3,v+37,z+4,z+47,ivory,1,false);
    wallQuad(art,'B',299,v+7,v+33,z+12,z+34,c,1,false);
  }
}

function fortRoof(g:Graphics,u:number,v:number) {
  const ridge=107,d=190,w=144;
  plane(g,[{u,v,z:29},{u:u+w/2,v,z:ridge},{u:u+w/2,v:v+d,z:ridge},{u,v:v+d,z:28}],lilac);
  plane(g,[{u:u+w/2,v,z:ridge},{u:u+w,v,z:24},{u:u+w,v:v+d,z:23},{u:u+w/2,v:v+d,z:ridge}],0xa490c7);
  for(let b=v+9;b<v+d-5;b+=15){
    const p=P(u+w/2,b,ridge);
    g.circle(p.x,p.y,3.8).fill(gold).stroke(fine);
    line(g,P(u+w/2,b,ridge+.5),P(u+w-3,b,25),0xbca1d5);
  }
  for(const a of [u+5,u+w-7])box(g,a,v+4,6,d-8,8,walnut);
}

function downstairs(ctx:PaintCtx){
  const g=ctx.ground.addChild(new Graphics());
  rug(g,1175,1702,506,321,0xcc8e84);
  rug(g,1441,940,257,237,0xc6c68c);
  object(ctx,1280,1985,sofaSize.w,sofaSize.d,part=>sofa(part,1280,1985,0xa3c085));
  object(ctx,fort.u,fort.v,144,190,part=>fortRoof(part,fort.u,fort.v));
  object(ctx,1564,1806,94,114,g=>{
    for(const a of [1570,1643])for(const b of [1811,1909])box(g,a,b,7,7,44,walnut);
    box(g,1564,1806,94,114,7,0xd99c51,41);
    cups(g,1590,1834,48,fadedRed);books(g,1607,1875,48,3);toys(g,1560,1870,0,1);
  });
  object(ctx,1135,2044,31,102,g=>shelf(g,1135,2044,102,0xc18955));
  floorLamp(ctx,1340,2114,0xe5a84a);
  object(ctx,1476,1623,82,73,g=>{
    drum(g,1515,1652,32,9,0xc69d79);
    drum(g,1515,1652,27,2,0xd8b081,9);
    const p=P(1515,1652,16);
    g.ellipse(p.x,p.y,23,12).fill(0xb09680).stroke(ink);
    g.circle(p.x+12,p.y-5,9).fill(0xbc9670).stroke(fine);
    g.poly([p.x+5,p.y-8,p.x+9,p.y-19,p.x+15,p.y-9]).fill(0xbc9670).stroke(fine);
    g.moveTo(p.x-7,p.y+2).quadraticCurveTo(p.x+5,p.y+13,p.x+17,p.y+2).stroke(fine);
  });
  for(let i=0;i<7;i++) {
    const u=1668+(i*23)%105,v=1566+i*45;
    object(ctx,u,v,43,41,g=>toys(g,u,v,0,i));
  }

  object(ctx,stove.u,stove.v,207,73,g=>{
    const {u,v}=stove;
    box(g,u,v,207,73,66,0xa7c8b4);
    box(g,u-3,v-2,211,77,6,cream,66);
    for(const a of [u+14,u+67,u+123,u+174]) {
      wallQuad(g,'A',v+73.5,a,a+26,18,44,shade(aqua,.83));
      line(g,P(a+7,v+74,36),P(a+20,v+74,36),ivory,2);
    }
    for(const b of [v+15,v+48])drum(g,u+119,b,12,2,navy,72);
    drum(g,u+119,v+15,10,12,fadedRed,73);drum(g,u+119,v+15,11,2,red,85);
    drum(g,u+23,v+41,16,3,aqua,72);
    for(const i of [0,12,24]) cups(g,u+155+i,v+48,72,ivory);
    // The missing sock has migrated from the laundry to the toaster.
    box(g,u+54,v+26,25,24,16,0xc7c395,72);
    const p=P(u+69,v+41,88);
    g.moveTo(p.x-6,p.y+1).quadraticCurveTo(p.x+3,p.y-24,p.x+10,p.y-18)
      .lineTo(p.x+9,p.y-8).lineTo(p.x+19,p.y-6).lineTo(p.x+15,p.y+2).closePath().fill(lilac).stroke(fine);
  });
  object(ctx,linen.u,linen.v,103,72,g=>{
    const {u,v}=linen;
    box(g,u,v,57,72,68,0xd8debc);
    wallQuad(g,'A',v+73,u+5,u+52,14,51,0x8abcb8);
    const p=P(u+29,v+74,32);
    g.ellipse(p.x,p.y,16,17).fill(0xabd2d2).stroke(ink);
    g.ellipse(p.x+2,p.y,11,12).fill(lilac).stroke(fine);
    for(const a of [u+65,u+83])box(g,a,v+9,15,49,25,0xd39768);
    for(const [i,c] of [ivory,aqua,fadedRed,lilac].entries())quilt(g,u+8,v+11,36,35,68+i*10,c);
  });
  object(ctx,1385,1051,151,139,g=>{
    for(const u of [1393,1520])for(const v of [1060,1181])box(g,u,v,8,8,56,walnut);
    box(g,1385,1051,151,139,7,0xd89649,51);
    for(const [u,v,c] of [[1408,1076,ivory],[1435,1129,red],[1485,1095,aqua],[1506,1155,gold]])cups(g,u,v,58,c);
    for(const a of [1415,1489])drum(g,a,1174,13,2,ivory,58);
    books(g,1450,1068,58,4);
  });
  object(ctx,1537,1098,45,45,g=>chair(g,1537,1098,aqua));
  object(ctx,1332,1090,45,45,g=>chair(g,1332,1090,lilac));
  object(ctx,1711,1262,94,54,g=>{box(g,1711,1262,94,54,32,0xc6d2a7);books(g,1721,1274,32,6);});
  object(ctx,1679,725,39,57,g=>dresser(g,1679,725,0xd39e79));
  floorLamp(ctx,1769,1467,gold);
  object(ctx,1719,954,87,86,g=>{
    box(g,1719,954,87,86,54,0xcdcb8b);
    for(let v=969;v<1030;v+=17)books(g,1731,v,54,3);
    drum(g,1791,995,7,16,fadedRed,54);
  });
  object(ctx,1224,1208,60,106,g=>{
    box(g,1224,1208,60,106,53,0xbdc694);
    box(g,1221,1206,67,109,6,0xf6d084,53);
    for(let v=1220;v<1300;v+=23){drum(g,1242,v,9,2,ivory,59);drum(g,1242,v,7,2,aqua,61);}
    drum(g,1263,1261,10,15,fadedRed,59);
  });
  object(ctx,1727,1538,71,82,g=>{
    carton(g,1727,1538,70,79,36,0xce9975,0,true);
    for(const [i,c] of [ivory,aqua,lilac,fadedRed].entries())quilt(g,1734,1546,48,43,26+i*5,c);
  });
  object(ctx,1243,1632,75,80,g=>{
    box(g,1243,1632,75,80,41,0xcbaa6f);
    books(g,1260,1645,41,4);toys(g,1261,1684,42,1);
  });
  object(ctx,1792,1777,38,67,g=>shelf(g,1792,1777,66,walnut));
  const track=P(1710,2083,1);
  for(const offset of [0,5])g.ellipse(track.x,track.y,61+offset,27+offset).stroke({...fine,color:0xbd9063,width:2});
  for(let i=0;i<20;i++){
    const a=i*Math.PI/10;
    line(g,{x:track.x+56*Math.cos(a),y:track.y+22*Math.sin(a)},{x:track.x+69*Math.cos(a),y:track.y+33*Math.sin(a)},0xbd9061,2);
  }
  for(const [u,v,c] of [[1692,2130,red],[1676,2112,aqua],[1661,2093,gold]])object(ctx,u,v,19,21,g=>box(g,u,v,19,21,14,c));
}

function bathDuck(g:Graphics,u:number,v:number,z:number) {
  const p=P(u,v,z);
  g.ellipse(p.x,p.y-5,10,6).fill(gold).stroke(fine);
  g.circle(p.x+5,p.y-11,5.3).fill(gold).stroke(fine);
  g.ellipse(p.x+11,p.y-10,4,2).fill(fadedRed).stroke(fine);
  g.circle(p.x+7,p.y-12,1).fill(navy);
}

function softToy(g:Graphics,u:number,v:number,z:number,c:number) {
  const p=P(u,v,z), stitch=shade(c,.77);
  g.ellipse(p.x-7,p.y-3,6,5).fill(c).stroke(fine);
  g.ellipse(p.x+7,p.y-3,6,5).fill(c).stroke(fine);
  g.ellipse(p.x,p.y-9,9,10).fill(c).stroke(fine);
  g.circle(p.x-6,p.y-25,4).fill(c).stroke(fine);
  g.circle(p.x+6,p.y-25,4).fill(c).stroke(fine);
  g.circle(p.x,p.y-20,8.6).fill(c).stroke(fine);
  g.ellipse(p.x,p.y-17,4,2.9).fill(cream);
  for(const dx of [-3,3])g.circle(p.x+dx,p.y-21,1.1).fill(stitch);
  line(g,{x:p.x-6,y:p.y-13},{x:p.x+7,y:p.y-13},0xd66547,2);
}

function fabric(g:Graphics,u:number,v:number,z:number,c:number) {
  const corners=[P(u,v,z),P(u+33,v+5,z+4),P(u+47,v+29,z),P(u+14,v+25,z+2),P(u+2,v+34,z)];
  g.poly(corners.flatMap(p=>[p.x,p.y])).fill(c).stroke(fine);
  for(const i of [0,1,2])line(g,P(u+6+i*7,v+9,z+1),P(u+17+i*5,v+24,z+3),shade(c,.72));
}

function indoorClutter(ctx:PaintCtx) {
  // A few small clusters per room keep the routes and the existing bird supports readable.
  const colors=[fadedRed,aqua,lilac,0xd5a34c];
  const clusters=[
    [463,1171,upper,0],[621,1155,upper,1],[671,1037,upper,2],[861,1070,upper,0],[928,1211,upper,1],
    [408,1310,upper,1],[548,1434,upper,2],[668,1400,upper,1],[885,1426,upper,3],
    [515,1554,upper,1],[629,1607,upper,3],[706,1698,upper,2],[546,1718,upper,0],
    [590,1838,upper,3],[821,1753,upper,1],[721,2098,upper,2],[935,2055,upper,0],[919,1837,upper,3],
    [1139,1002,0,1],[1281,946,0,0],[1479,889,0,1],[1556,1002,0,2],[1667,1214,0,0],[1735,1117,0,3],
    [1168,1537,0,3],[1201,1739,0,1],[1252,1861,0,0],[1323,1891,0,2],[1374,2075,0,3],
    [1458,2040,0,1],[1518,1739,0,1],[1615,1664,0,3],[1672,1847,0,2],[1757,2013,0,1],[1796,2098,0,0],
  ];
  for(const [i,[u,v,z,kind]] of clusters.entries()){
    const c=colors[i%colors.length];
    ctx.prop(depth(u+18,v+12),g=>{
      if(kind===0){ fabric(g,u,v,z+.5,c); fabric(g,u+28,v+37,z+.5,colors[(i+2)%4]); }
      if(kind===1){ books(g,u,v,z,1+i%3); books(g,u+29,v+19,z+1,1); }
      if(kind===2){ softToy(g,u,v,z,c); box(g,u+21,v-3,9,11,7,gold,z); }
      if(kind===3){
        for(const [j,[a,b]] of [[0,0],[16,-7],[-12,18],[23,27],[41,21]].entries()){
          box(g,u+a,v+b,9+j%3*3,9,5+j%2*4,colors[(i+j)%4],z);
        }
      }
    });
  }
  const pieces=[
    [539,2012,upper,0],[891,1543,upper,1],[658,1241,upper,2],
    [1465,1313,0,2],[1106,1924,0,0],[1510,2099,0,1],[1674,1618,0,0],
  ];
  for(const [u,v,z,kind] of pieces){
    ctx.floorProp({u0:u,v0:v,u1:u+36,v1:v+32},g=>{
      if(kind===0){
        carton(g,u,v,34,29,17,walnut,z,true);
        for(const [j,[a,b]] of [[3,12],[18,8],[8,22]].entries())box(g,u+a,v+b,10,8,10,colors[j],z+15);
      }else if(kind===1){
        box(g,u,v,35,30,21,aqua,z);
        box(g,u+7,v+5,22,14,12,lilac,z+21);
        for(const a of [u+6,u+27]){
          const p=P(a,v+30,z+6);
          g.circle(p.x,p.y,5.2).fill(0x574e49).stroke(fine);
        }
      }else{
        drum(g,u+17,v+14,13,22,0xca9d67,z);
        drum(g,u+17,v+14,10,2,aqua,z+22);
        bathDuck(g,u+17,v+14,z+24);
      }
    });
  }
}

function bedtimeCast(ctx: PaintCtx) {
  // The original bedtime cast is placed beside each activity at the room's own floor height.
  const cast = [
    { u: 1228, v: 915, z: 0, sprite: 2, child: false },
    { u: 1638, v: 1128, z: 0, sprite: 1, child: false },
    { u: 720, v: 1834, z: upper, sprite: 4, child: true },
    { u: 775, v: 1037, z: upper, sprite: 5, child: true },
    { u: 1540, v: 1955, z: 0, sprite: 6, child: true },
    { u: 798, v: 2015, z: upper, sprite: 3, child: false },
  ];
  for (const { u, v, z, sprite, child } of cast) {
    const { x, y } = P(u, v, z);
    if (!ctx.isWalkable(u, v) || !ctx.clear(x, y - 44, 13)) continue;
    const spec = ctx.director.next(x, y, { archetype: child ? 'child' : 'average', scale: 1 });
    ctx.supportedChar(x, y, { ...spec, authoredFilename: `sheet-02-${sprite}.webp`, noShadow: z !== 0 }, depth(u, v));
  }
}

const first:[FloorPt,FloorPt,FloorPt]=[
  cotTop,{u:1512,v:1121,z:82},{u:700,v:1007,z:57+upper},
];
const second:[FloorPt,FloorPt,FloorPt]=[
  {u:390,v:1750,z:99+upper},{u:1545,v:791,z:137},{u:1605,v:1854,z:73},
];

/** By midnight everyone who came to help has made it worse. */
function reinforcements(ctx: PaintCtx) {
  const colors = [0xe2685e, 0x3f8fa8, 0xf2b632, 0x6a9a5a, 0x8a6cc7];
  dress(ctx, {
    colors, pitch: .7, only: (u, v) => u > 1080 && v > 780 && u < 1960 && v < 2200,
    tables: [[52, 34, 88, 80]],
    gags: [[72, 44, 'WINE O’CLOCK: IT’S 6PM'], [50, 74, 'DAY 4: STILL AWAKE'], [80, 50, 'GRAN GAVE THEM SUGAR'], [58, 80, 'DADDY IS ON A CALL']],
    chats: [[40, 40, 92, 88]],
  });
  // Upstairs: the queue for one last drink of water, and an adult who lost the argument.
  for (const [u, v, pose, flip] of [[560, 900, 'gesture', false], [690, 1090, 'phone', true], [900, 960, 'carry', true], [520, 1330, 'stand', false], [760, 1330, 'gesture', true],
    [900, 1560, 'phone', true], [600, 1500, 'gesture', false], [880, 1700, 'carry', true], [560, 2080, 'gesture', false], [860, 2110, 'phone', true], [640, 1660, 'stand', false]] as const)
    player(ctx, u, v, { pose, flip, expression: u % 3 ? 'stressed' : 'annoyed' }, upper, 14);
  // The whole street has come to complain in its night things.
  dress(ctx, {
    colors, outside: true, pitch: .65, only: (u, v) => u > 2060 || v > 2300,
    keep: [[74.5, 89, 130], [89, 75, 120], [79, 77, 80], [29.5, 84, 100], [16.5, 66, 170], [24, 79, 70], [12, 72, 60], [22, 87, 60], [43, 90, 60], [63, 90, 60], [84.5, 84.5, 60], [94, 74, 60]],
    gags: [[34, 92, 'SOME OF US HAVE WORK'], [72, 88, 'EARPLUGS £9'], [90, 74, 'TELL HIM NO, SUSAN'], [12, 88, 'NEIGHBOURHOOD GRUDGE']],
    stunts: [[24, 84, 'tub'], [80, 82, 'loo']], stalls: [[60, 95, 'EMERGENCY GIN', 'drinks']],
    picnics: [[4, 72, 30, 96], [66, 82, 98, 97]], chats: [[2, 78, 98, 97]],
  });
  roundTable(ctx, 2250, 2040, { laid: 'drinks', seat: colors[1], umbrella: colors[0], seed: 3 });
  lineUp(ctx, [[1150, 1520], [1420, 1520]], 60);
  faceDown(ctx, 1330, 1960, colors[4]);
}

export function bedtimeBlueprint():SceneBlueprint{
  return {
    id:'bedtime',biome:'bedtime',environmentMode:'open',world,walkablePolygon:rectangleFootprint(house),
    style:{shade:{top:1,left:.84,right:.73}},floorZones:[],decor:houseFloor,
    shadowTint:(x,y)=>{const {u,v}=unproject(x,y);return u<house.u0||u>house.u1||v<house.v0||v>house.v1?0x3b5660:v>1434?0xdda66d:0xd9b67b;},targetTint:0xf8d3b4,
    landmarks:[],props:[upstairs,downstairs,indoorClutter,bedtimeGardenProps,bedtimeCast,reinforcements],camouflageCount:0,crowdIntensity:0,
    crowdConfig:{minPerSector:0,maxCharacters:230,archetypeWeights:{average:6,elderly:2,stocky:2},heldProps:['phone','coffee']},
    queues:[],rings:[],microStories:[],microStoryCount:0,clusters:{count:0,per:0},strays:0,
    ...supportedHunt('bedtime',{u:1728,v:1988,z:31},first,second,0xd2a06f),
  };
}
