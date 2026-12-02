import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, shade, unproject, wallQuad } from '../engine/iso';
import { rectangleFootprint } from '../engine/spatial';
import type { PaintCtx, Rect } from './schema';
import { box, drum, fine, glass, gold, ink, ivory, line, navy, plane, rails } from './iso-fittings';
import { wallLabel } from './signs';

export const grass = 0xa7b590;
export const pavement = 0xd5c9b7;
export const road = 0x7d8585;
const trim = 0xf3e9ce;
const gutter = 0x535956;

export const mainRoad = { u0:1368, u1:1840 };
export const streetLots = [
  { u0:310, v0:2730, u1:1030, v1:3140, walls:0xe7dfbf, roof:0x667a80 },
  { u0:-105, v0:2060, u1:465, v1:2534, walls:0xc78265, roof:0x777064 },
  { u0:654, v0:930, u1:1170, v1:1368, walls:0xddbb79, roof:0x786d60 },
  { u0:743, v0:165, u1:1207, v1:644, walls:0xb6c3af, roof:0x5c7476 },
  { u0:-102, v0:1210, u1:405, v1:1688, walls:0xd09980, roof:0x687d82 },
  { u0:-190, v0:406, u1:244, v1:810, walls:0xe1cf9d, roof:0x806e62 },
  { u0:2315, v0:560, u1:2720, v1:1079, walls:0xe6d5a6, roof:0x927361 },
  { u0:2458, v0:2430, u1:2822, v1:2948, walls:0xbec2a4, roof:0x657b83 },
] as const;
export const apartment = { u0:738, v0:1530, u1:1186, v1:2196 };
export const cutaway = { u0:2055, v0:1554, u1:2540, v1:2134 };

export function streetTint(x:number,y:number) {
  const {u,v}=unproject(x,y);
  if (u>=mainRoad.u0 && u<=mainRoad.u1) return road;
  if ((u>=1238 && u<mainRoad.u0) || (u>mainRoad.u1 && u<=1988)) return pavement;
  if (u>=cutaway.u0 && u<=cutaway.u1 && v>=cutaway.v0 && v<=cutaway.v1) return 0xd4b98e;
  return grass;
}

function court(g:Graphics,u:number,v:number,w:number,d:number,color:number) {
  isoFloor(g,u,v,w,d,color,.95);
  for(let a=u+47;a<u+w-9;a+=49) {
    line(g,P(a,v+3),P(a,v+d-3),shade(color,.75));
    for(let b=v+36+(a%39);b<v+d-5;b+=75) line(g,P(a-46,b),P(a,b),shade(color,.76));
  }
}

export function streetFloor(ctx:PaintCtx) {
  const g=ctx.ground.addChild(new Graphics());
  g.rect(0,0,ctx.W,ctx.H).fill(grass);
  for (const [u,v,w,d,c] of [
    [-800,260,1360,1604,0xb6bd98],[-650,1874,1404,1702,0x98ad86],
    [610,-720,671,1450,0xb8bf9c],[1940,-600,1950,1720,0xb2bc96],
    [1920,1130,1710,1150,0xa4b18b],[1945,2310,2200,1780,0xb6ba96],
  ]) isoFloor(g,u,v,w,d,c,.9,false);
  // Main road, raised pavements, and driveways meeting the pavement rather than the lawn.
  isoFloor(g,mainRoad.u0,-1180,mainRoad.u1-mainRoad.u0,5860,road);
  for (const [u,d] of [[1238,130],[1840,148]]) {
    court(g,u,-1090,d,5650,pavement);
    for(let v=-1050;v<4500;v+=93){
      line(g,P(u+4,v),P(u+4,v+87),gutter);
      line(g,P(u+d-4,v),P(u+d-4,v+87),ivory);
      if (v%2===0) line(g,P(u+d*.61,v),P(u+d*.67,v+13),0xb4ab9e);
    }
  }
  court(g,2682,1660,2470,126,0xc3c9b2);
  court(g,2740,1534,882,126,0xd1c2a7);
  court(g,2777,1786,719,97,0xcabda4);
  // A quieter service lane between the back gardens.
  court(g,-497,-730,205,4600,0xbac0ad);
  for(const [u,v,w,d,c] of [
    [432,2030,858,166,0xcbc7b2],[1019,2743,281,150,0xc7c2b0],[1170,987,123,186,0xdad0b8],
    [1164,396,134,181,0xd7cebb],[1166,1709,184,164,0xd6cbb2],[1168,2045,169,143,0xc9cbb5],
    [1945,818,430,148,0xd0cbbb],[1968,1590,147,206,0xd0c7ab],[1976,2409,497,177,0xc8c0aa],
    [1968,2925,419,124,0xd2c6a8],[1980,3250,470,158,0xc5c1ab],
  ]) court(g,u,v,w,d,c);
  const gully=0x485655;
  for(let v=-840;v<4500;v+=151) {
    line(g,P(1604,v),P(1604,v+69),0xdcd8be,4.3);
    for(const u of [1387,1819]) line(g,P(u,v+11),P(u,v+105),0xcfb574,2.3);
  }
  for(const [u,v] of [[1393,2380],[1824,988],[1405,1305],[1820,2960],[1403,3050],[1817,3910]]) {
    isoFloor(g,u-12,v,21,43,gully);
    for(let b=v+5;b<v+42;b+=6) line(g,P(u-10,b),P(u+6,b),0xa5aa9c);
  }
  for (const v of [689,2493,3444]) for(let u=1415;u<1800;u+=63) {
    isoFloor(g,u,v,32,51,0xd7d7bc,.87,false);
  }
  for (const v of [409,1367,2693,3870]) {
    for (const u of [1472,1720]) plane(g,[{u:u-5,v},{u:u+5,v},{u:u+5,v:v+51},{u:u+18,v:v+51},
      {u,v:v+80},{u:u-18,v:v+51},{u:u-5,v:v+51}],0xbcc2af,false);
  }
  for(let sy=10;sy<ctx.H;sy+=29) for(let sx=8;sx<ctx.W;sx+=42) {
    const x=sx+ctx.r()*31,y=sy+ctx.r()*25;
    const {u,v}=unproject(x,y);
    if (u>=mainRoad.u0 && u<=mainRoad.u1) {
      line(g,{x,y},{x:x+4+ctx.r()*13,y:y+1+ctx.r()*3},0x6c7471,.9);
    } else if (u<=1238 || u>=1988) {
      line(g,{x,y},{x:x-5,y:y-4},0x869a78);
      if (ctx.r()<.7) line(g,{x,y},{x:x+5,y:y-2},0x8c9b76);
    }
    if ((Math.floor((sx+sy)/28)%19)===0) g.ellipse(x,y,3,1.8).fill(0xbabda1);
    if (v<-630 && u>1290) line(g,{x,y},{x:x-11,y:y+6},0x89917d);
  }
}

function building(gl:Graphics,r:Rect,color:number,h:number) {
  const {u0,v0,u1,v1}=r;
  box(gl,u0,v0,u1-u0,v1-v0,h,color);
  const vFace = shade(color,.85);
  const uFace = shade(color,.76);
  for(let z=14;z<h-9;z+=14){
    line(gl,P(u0,v1+.7,z),P(u1,v1+.7,z),shade(vFace,.65),1.5);
    line(gl,P(u1+.7,v0,z),P(u1+.7,v1,z),shade(uFace,.64),1.5);
  }
  for(const z of [0,h*.49,h-4]) {
    box(gl,u1-3,v0,8,v1-v0,6,trim,z);
    box(gl,u0,v1-3,u1-u0,8,6,trim,z);
  }
}

function window(g:Graphics,axis:'A'|'B',at:number,a:number,w:number,z:number,h:number,shutter?:number) {
  wallQuad(g,axis,at,a-4,a+w+4,z-4,z+h+4,trim);
  wallQuad(g,axis,at+.5,a,a+w,z,z+h,navy);
  wallQuad(g,axis,at+1,a+4,a+w-4,z+4,z+h-4,glass,1,false);
  wallQuad(g,axis,at+1.5,a+w*.48,a+w*.52,z+3,z+h-3,trim,1,false);
  wallQuad(g,axis,at+1.5,a+3,a+w-3,z+h*.48,z+h*.52,trim,1,false);
  const post=(n:number,e:number)=>axis==='A'?P(n,at+1.5,e):P(at+1.5,n,e);
  line(g,post(a+9,z+9),post(a+w*.28,z+h*.40),0xe0ebd0,1.8);
  line(g,post(a+w*.60,z+h*.61),post(a+w*.77,z+h*.91),0xe0ebd0);
  wallQuad(g,axis,at+1.9,a-8,a+w+8,z-9,z-3,trim);
  if(shutter!==undefined) for(const n of [a-20,a+w+6]) {
    wallQuad(g,axis,at+.9,n,n+14,z-1,z+h,shutter);
    for(let y=z+4;y<z+h-2;y+=7) line(g,post(n+2,y),post(n+12,y),shade(shutter,.65));
  }
}

function gable(g:Graphics,r:Rect,body:number,roof:number,eave:number,rise:number) {
  const {u0,v0,u1,v1}=r;
  const ridge=(u0+u1)*.5;
  const y0=v0-15,y1=v1+14;
  const slope=(u:number)=>eave+rise*(1-Math.abs(ridge-u)/(ridge-u0));
  plane(g,[{u:u0,v:v1,z:eave},{u:u1,v:v1,z:eave},{u:ridge,v:v1,z:eave+rise}],shade(body,.89));
  for (let z=eave+12;z<eave+rise-8;z+=13) {
    const ext=(u1-ridge)*(1-(z-eave)/rise);
    line(g,P(ridge-ext,v1+.9,z),P(ridge+ext,v1+.9,z),shade(body,.54),1.5);
  }
  for(const [from,to,c] of [[u0-10,ridge,shade(roof,.95)],[ridge,u1+10,roof]]) {
    plane(g,[{u:from,v:y0,z:slope(from)},{u:to,v:y0,z:slope(to)},
      {u:to,v:y1,z:slope(to)},{u:from,v:y1,z:slope(from)}],c);
    for(let a=from+15;a<to-4;a+=24) {
      line(g,P(a,y0+3,slope(a)+.5),P(a,y1-3,slope(a)+.5),shade(c,.65),1.6);
      for(let b=y0+10+(Math.floor(a/21)%2)*22;b<y1-6;b+=45) {
        line(g,P(a,b,slope(a)+.5),P(Math.min(a+23,to),b,slope(Math.min(a+23,to))+.5),shade(c,.68));
      }
    }
  }
  for(const v of [y0,y1]) {
    line(g,P(u0-10,v,slope(u0-10)),P(ridge,v,eave+rise),trim,5);
    line(g,P(ridge,v,eave+rise),P(u1+10,v,slope(u1+10)),trim,5);
  }
  const chimneyU=ridge-69, chimneyV=v0+64, z=slope(chimneyU+43)-3;
  box(g,chimneyU,chimneyV,43,42,79,0x9c7565,z);
  for(let offset=14;offset<78;offset+=11)
    line(g,P(chimneyU,chimneyV+42.6,z+offset),P(chimneyU+43,chimneyV+42.6,z+offset),0x665451);
  box(g,chimneyU-4,chimneyV-4,51,50,9,shade(roof,.86),z+76);
  drum(g,chimneyU+19,chimneyV+20,11,14,0xa67d66,z+85);
}

function stoop(ctx:PaintCtx,u:number,v:number,width:number,steps:number) {
  const tread=13, rise=9;
  ctx.fixture({u0:u,v0:v,u1:u+steps*tread,v1:v+width},g=>{
    for(let i=0;i<steps;i++) box(g,u+i*tread,v,tread,width,(steps-i)*rise,0xb6ab96);
    for(const b of [v+6,v+width-6]) {
      line(g,P(u+4,b,steps*rise+45),P(u+steps*tread-4,b,49),navy,3);
      line(g,P(u+steps*tread-5,b,5),P(u+steps*tread-5,b,49),navy,3);
    }
  });
}

export function house(ctx:PaintCtx,r:Rect,color:number,roof:number,idx:number) {
  const {u0,v0,u1,v1}=r;
  const high=idx%3===0?270:298, rise=103+(idx%3)*14, middle=v0+(v1-v0)*.53;
  ctx.fixture(r,g=>{
    building(g,r,color,high);
    const doors=shade(roof,.75);
    wallQuad(g,'B',u1+1,middle-36,middle+36,0,104,trim);
    wallQuad(g,'B',u1+1.5,middle-29,middle+29,0,98,doors);
    wallQuad(g,'B',u1+2,middle-20,middle+19,66,90,glass);
    wallQuad(g,'B',u1+2,middle-16,middle+16,21,51,shade(doors,1.14));
    const handle=P(u1+2,middle+21,43);
    g.circle(handle.x,handle.y,3.9).fill(gold).stroke(fine);
    for(const v of [v0+53,v1-125]) window(g,'B',u1+1,v,67,55,68,roof);
    for(const v of [v0+42,middle-31,v1-120]) window(g,'B',u1+1,v,63,high-100,67,roof);
    for(const u of [u0+60,u0+205,u1-139]) {
      window(g,'A',v1+1,u,51,63,68,idx%2?roof:undefined);
      window(g,'A',v1+1,u,51,high-101,69,roof);
    }
    gable(g,r,color,roof,high,rise);
    // Lintel, door hood and a rainwater pipe on the front facade.
    box(g,u1,middle-57,52,115,9,roof,113);
    for(const b of [middle-47,middle+45]) box(g,u1+43,b,7,7,112,trim);
    const pipe=v1-17;
    box(g,u1+2,pipe,8,7,high,shade(roof,.64));
    line(g,P(u1+7,pipe+8,17),P(u1+20,pipe+8,5),navy,5);
  });
  for(const v of [middle-47,middle+45]) ctx.obstacle(rectangleFootprint({u0:u1+43,v0:v,u1:u1+50,v1:v+7}));
  stoop(ctx,u1,middle-29,58,3);
}

function pottedShrub(g:Graphics,u:number,v:number,s:number,color:number) {
  drum(g,u,v,18*s,22*s,0xb28364);
  drum(g,u,v,16*s,1,0x6d6753,22*s);
  const p=P(u,v,24*s);
  g.moveTo(p.x-17*s,p.y+1*s)
    .bezierCurveTo(p.x-44*s,p.y-14*s,p.x-26*s,p.y-33*s,p.x-18*s,p.y-29*s)
    .bezierCurveTo(p.x-17*s,p.y-55*s,p.x+14*s,p.y-56*s,p.x+18*s,p.y-39*s)
    .bezierCurveTo(p.x+40*s,p.y-41*s,p.x+39*s,p.y-12*s,p.x+24*s,p.y-6*s)
    .quadraticCurveTo(p.x+5*s,p.y+7*s,p.x-17*s,p.y+1*s).fill(color).stroke(ink);
  for(const [dx,dy] of [[-12,-22],[1,-36],[17,-25],[18,-11],[-5,-12]])
    line(g,{x:p.x+dx*s,y:p.y+dy*s},{x:p.x+(dx+7)*s,y:p.y+(dy-4)*s},shade(color,.65));
}

export function tree(ctx:PaintCtx,u:number,v:number,s:number) {
  const r=33*s;
  ctx.fixture({u0:u-r,v0:v-r,u1:u+r,v1:v+r},g=>{
    const base=P(u,v),z=P(u,v,167*s);
    g.ellipse(base.x+11*s,base.y+5*s,83*s,26*s).fill(0x82977a);
    g.moveTo(base.x-12*s,base.y).quadraticCurveTo(base.x-5*s,base.y-80*s,z.x-4*s,z.y)
      .lineTo(z.x+10*s,z.y).quadraticCurveTo(base.x+13*s,base.y-45*s,base.x+19*s,base.y)
      .closePath().fill(0x987b59).stroke(ink);
    for(const [x,y,w,h,c] of [[-30,-11,62,57,0x78976d],[29,-17,66,55,0x789169],[-4,-63,67,54,0x8ca474],[2,-34,64,48,0x93ab76]]) {
      const xx=z.x+x*s, yy=z.y+y*s;
      g.moveTo(xx-w*s,yy).bezierCurveTo(xx-w*s,yy-h*s*.65,xx-w*s*.57,yy-h*s*1.13,xx-11*s,yy-h*s)
        .bezierCurveTo(xx+w*s*.4,yy-h*s*1.13,xx+w*s,yy-h*s*.78,xx+w*s,yy)
        .bezierCurveTo(xx+w*s,yy+h*s*.78,xx-w*s,yy+h*s*.91,xx-w*s,yy).fill(c).stroke(ink);
      for(let j=0;j<5;j++){
        const a=xx+(-w*.56+j*w*.27)*s,b=yy+((j*37)%41-31)*s;
        g.moveTo(a-7*s,b).quadraticCurveTo(a,b-6*s,a+6*s,b).stroke({...fine,color:shade(c,.65)});
      }
    }
  });
}

export function gardens(ctx:PaintCtx) {
  const fence=(r:Rect,along:'u'|'v')=>ctx.structure(r,along,(g,{from,to})=>{
    if(along==='u') box(g,from,r.v0,to-from,11,56,0xb49a6d);
    else box(g,r.u0,from,11,to-from,56,0xbca173);
    for(let a=from+4;a<to-1;a+=13) {
      const [u,v]=along==='u'?[a,r.v0+11.5]:[r.u0+11.5,a];
      line(g,P(u,v,2),P(u,v,53),0x7e6b56);
    }
  });
  for(const v of [713,1436,2310,2650,3200]) fence({u0:-325,v0:v,u1:1185,v1:v+11},'u');
  for(const v of [1164,2200,3100]) fence({u0:2065,v0:v,u1:2970,v1:v+11},'u');
  for(const [a,b] of [[-215,764],[844,1413],[1510,2006],[2108,2980]]) fence({u0:520,v0:a,u1:531,v1:b},'v');
  for(const [u,v,s] of [[100,3325,1.15],[670,2460,1.03],[570,1468,1.1],[548,699,1.11],[1042,-80,.94],
    [2010,1490,.86],[2084,1171,1.08],[2700,1250,1.15],[2080,2192,.94],[2200,3270,1.11],
    [344,1085,1.04],[312,72,1.18],[954,3428,1.05],[2070,3790,1.21],[2870,1540,1.16],[3510,1280,1.05],[3153,2109,1.22]]){
    tree(ctx,u,v,s);
  }
  for(const [u,v,col] of [[1062,2990,0x759664],[1068,3150,0x8d9c68],[1148,2348,0x829e70],
    [1220,1887,0x789365],[1226,1961,0x90a477],[1197,1010,0x76926c],[1189,1307,0x799d75],
    [1246,562,0x8e9f6d],[1228,202,0x739377],[2744,744,0x7f956d],[2736,992,0x779773],
    [2050,2992,0x83996d],[2815,2250,0x789669],[2635,1995,0x829668]]) {
    ctx.fixture({u0:u-17,v0:v-17,u1:u+17,v1:v+17},g=>pottedShrub(g,u,v,.88,col));
  }
}

export const sofaBalcony = {u:1221,v:1630,z:252};

function balcony(ctx:PaintCtx,u:number,a:number,w:number,z:number,inhabited:boolean) {
  const d=70;
  const shape={u0:u,v0:a,u1:u+d,v1:a+w};
  ctx.obstacle(rectangleFootprint(shape));
  ctx.prop(depth(u+d,a+w)-2,g=>{
    box(g,u,a,d,w,12,0xcac0aa,z-12);
    for(let v=a+24;v<a+w-10;v+=24) line(g,P(u+18,v,z+.8),P(u+d-8,v,z+.8),0x9a8773);
  });
  if (inhabited) {
    const p=P(u+30,a+w*.69,z);
    if(ctx.clear(p.x,p.y-44,35)) ctx.supportedChar(p.x,p.y,
      {...ctx.director.next(p.x,p.y,{poses:['gesture','carry','lean'],scale:.79,expression:'stressed'}),noShadow:true},
      depth(u+d,a+w)-1);
  }
  ctx.prop(depth(u+d,a+w),g=>{
    rails(g,u+d-4,a+3,u+d-4,a+w-4,z,41,navy);
    rails(g,u+2,a+w-4,u+d-4,a+w-4,z,41,navy);
  });
}

export function apartments(ctx:PaintCtx) {
  const r=apartment;
  const {u0,v0,u1,v1}=r;
  const h=542;
  const color=0xd8cbb1;
  // The people in rooms above the street are masked to their own glazed opening.
  for(const [v,z] of [[1916,155],[1678,407],[2035,282]]) {
    const a=u1+3;
    const p=P(a,v+32,z+7), w=59;
    const polygon=[P(a,v+4,z+4),P(a,v+w-4,z+4),P(a,v+w-4,z+73),P(a,v+4,z+73)];
    ctx.late(()=>ctx.windowVignette(ctx.overlay,polygon,(_masked,actor)=>actor(p.x,p.y,.32,{poses:['gesture','phone']})));
  }
  ctx.fixture(r,g=>{
    box(g,u0,v0,u1-u0,v1-v0,h,color);
    for(const [axis,a,b,at] of [['A',u0,u1,v1],['B',v0,v1,u1]] as const) {
      const project=(x:number,z:number)=>axis==='A'?P(x,at+.5,z):P(at+.5,x,z);
      for(let z=18;z<h;z+=19) {
        line(g,project(a+4,z),project(b-4,z),0xb1a18a);
        for(let x=a+24+(z%3)*19;x<b-12;x+=79) line(g,project(x,z),project(x,z+17),0xac9d84);
      }
      for(const z of [124,252,379,508]) wallQuad(g,axis,at+1,a+2,b-2,z-3,z+4,trim);
      for(const z of [48,155,282,407]) for(let v=a+29;v<b-76;v+=119)
        window(g,axis,at+1.1,v,59,z,77,undefined);
    }
    wallQuad(g,'B',u1+3,1920,2010,0,122,navy);
    wallQuad(g,'B',u1+4,1928,2002,13,107,0xa3b6a7);
    wallQuad(g,'B',u1+4.5,1963,1968,12,108,navy);
    box(g,u1,1909,56,112,12,0x899793,128);
    wallQuad(g,'B',u1+5,1920,2013,147,171,ivory);
    for(const v of [1916,2009]) box(g,u1+48,v,7,7,129,navy);
    box(g,u0-7,v0-7,u1-u0+14,v1-v0+14,19,0xb2b6a4,h);
    box(g,u0-6,v0-6,20,v1-v0+12,23,trim,h+18);
    box(g,u0,v0-5,u1-u0+1,18,24,trim,h+18);
    box(g,u1-10,v0-3,17,v1-v0+7,23,trim,h+18);
    for(const [u,v] of [[u0+64,v0+80],[u0+201,v0+191],[u0+123,v1-138]]) {
      box(g,u,v,75,95,29,0x7f8e84,h+19);
      for(let a=11;a<68;a+=9) line(g,P(u+a,v+7,h+48.5),P(u+a,v+87,h+48.5),navy);
    }
    for(let a=u0+40;a<u1-9;a+=43) {
      line(g,P(a,v0+15,h+19.6),P(a,v1-14,h+19.6),0x8b9690);
      for(let b=v0+32+a%25;b<v1-12;b+=114) line(g,P(a-33,b,h+19.6),P(a,b,h+19.6),0x8b9690);
    }
  });
  stoop(ctx,u1,1910,110,7);
  for(const z of [124,252,379]){
    balcony(ctx,u1,1555,156,z,z!==252);
    balcony(ctx,u1,1780,149,z,true);
    balcony(ctx,u1,2013,147,z,z===252);
  }
  wallLabel(ctx.overlay,'MAPLE COURT','B',u1+6,1920,2013,159,15,navy);
  // Off-line lift indicator below the canopy, in the building face.
  ctx.prop(depth(u1,2090),g=>{
    wallQuad(g,'B',u1+5,2033,2080,45,86,navy);
    wallQuad(g,'B',u1+6,2041,2073,54,76,0xc98470,1,false);
  });
  wallLabel(ctx.overlay,'LIFT OUT','B',u1+7,2034,2079,66,12,ivory);
}

export function cutawayFloor(ctx:PaintCtx) {
  const g=ctx.ground.addChild(new Graphics());
  const {u0,v0,u1,v1}=cutaway;
  court(g,u0,v0,u1-u0,v1-v0,0xd4b98e);
  isoFloor(g,2090,1590,397,223,0xab937b,.94);
  isoFloor(g,2090,1848,397,223,0xc3bcbc,.94);
  for(let a=2090;a<2490;a+=41) for(let v=1859;v<2060;v+=36) {
    line(g,P(a,v),P(a+41,v),0x969c98);
    line(g,P(a,v),P(a,v+36),0x969c98);
  }
  for(const v of [v0,v1-3]) {
    const r={u0,v0:v,u1,v1:v+13};
    ctx.structure(r,'u',(part,{from,to})=>{
      const h=v===v0?130:24;
      box(part,from,v,to-from,13,h,0xe2d4af);
      if(v===v0) {
        const a=from+(to-from)*.12;
        window(part,'A',v+13.7,a,(to-from)*.76,51,62,undefined);
      }
    });
  }
  ctx.structure({u0:u0-8,v0,u1:u0+8,v1},'v',(part,{from,to})=>{
    box(part,u0-8,from,16,to-from,138,0xd7cba9);
    window(part,'B',u0+8.6,from+(to-from)*.12,(to-from)*.76,48,70,undefined);
  });
  ctx.structure({u0:u0+9,v0:1824,u1:u0+234,v1:1841},'u',(part,{from,to})=> box(part,from,1824,to-from,17,39,0xd6c6a5));
  for(const [u,v] of [[u1-10,v0],[u1-10,v1-16]]) {
    ctx.fixture({u0:u,v0:v,u1:u+18,v1:v+18},part=>box(part,u,v,18,18,100,0xb0a38a));
  }
}

export function streetLamp(ctx:PaintCtx,u:number,v:number) {
  ctx.fixture({u0:u-11,v0:v-11,u1:u+11,v1:v+11},g=>{
    drum(g,u,v,11,9,navy);
    drum(g,u,v,4.1,158,navy,9);
    for(const z of [31,139]) drum(g,u,v,6,5,0x7e8177,z);
    box(g,u-13,v-11,24,24,7,navy,163);
    box(g,u-8,v-8,16,16,23,0xf1d196,169);
    box(g,u-13,v-13,23,23,7,navy,192);
  });
}
