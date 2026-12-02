import { Graphics } from 'pixi.js';
import { P,depth,shade,wallQuad } from '../engine/iso';
import { wallLabel } from './signs';
import { box,drum,fine,glass,gold,ivory,line,navy,plane,rails,red } from './iso-fittings';
import { carton } from './moving-props';
import type { CharacterExpression,PoseKind } from '../engine/characters/director';
import type { PaintCtx,Rect } from './schema';
import { seatGuest } from './seating';

export const civicOffice = {u0:448,v0:655,u1:1850,v1:2128};
export const frontDeck=238, backDeck=319, upperEdge=1058;
const glassDark=0x586f76;
const officeInk=0x405059;
const brown=0xb4976d;
const white=0xebdfc6;
const filer=0x90989a;

export const desks = {
  help:{u:1488,v:975,z:frontDeck},
  timeout:{u:766,v:1390,z:backDeck},
  forms:{u:1446,v:1700,z:frontDeck},
};
export const archiveTop={u:605,v:1863,z:backDeck};
export const deckAt=(u:number)=>u<upperEdge?backDeck:frontDeck;

type Host = {plane:'A'|'B';at:number};
function point(host:Host,a:number,z:number){
  return host.plane==='A'?P(a,host.at,z):P(host.at,a,z);
}
function hostQuad(g:Graphics,host:Host,a:number,b:number,z:number,h:number,color:number,outline=true){
  wallQuad(g,host.plane,host.at,a,b,z,z+h,color,1,outline);
}
function hostLabel(ctx:PaintCtx,host:Host,a:number,b:number,z:number,size:number,text:string,color:number){
  wallLabel(ctx.overlay,text,host.plane,host.at+.4,a,b,z,size,color);
}

export function glazed(g:Graphics,host:Host,start:number,end:number,z:number,h:number) {
  hostQuad(g,host,start-4,end+4,z-3,h+6,white);
  hostQuad(g,host,start,end,z,h,glassDark);
  hostQuad(g,host,start+4,end-4,z+4,h-8,glass,false);
  for(let a=start+8;a<end-13;a+=27){
    line(g,point(host,a,z+11),point(host,a+15,z+h-9),0xcce1d8,1.5);
  }
  const mid=(start+end)/2;
  hostQuad(g,host,mid-1.5,mid+1.5,z+4,h-8,white,false);
  hostQuad(g,host,start+4,end-4,z+h*.62,3,white,false);
}

function floorPanel(g:Graphics,rect:Rect,z:number,color:number,size=64){
  const {u0,v0,u1,v1}=rect;
  plane(g,[{u:u0,v:v0,z},{u:u1,v:v0,z},{u:u1,v:v1,z},{u:u0,v:v1,z}],color);
  for(let a=u0+size;a<u1-3;a+=size){
    line(g,P(a,v0+2,z+.5),P(a,v1-2,z+.5),shade(color,.79));
    for(let b=v0+size+(Math.round(a/size)%2)*size*.42;b<v1-5;b+=size)
      line(g,P(a-size+2,b,z+.5),P(a,b,z+.5),shade(color,.77));
  }
}

type WallPanel= 'clock'|'error'|'deadline'|'chart'|'notices'|'queue';
function panel(ctx:PaintCtx,g:Graphics,host:Host,a:number,w:number,z:number,kind:WallPanel,text:string) {
  const dark=kind==='clock'||kind==='error';
  const h=kind==='clock'?41:kind==='chart'?85:69;
  hostQuad(g,host,a,a+w,z,h,0x516368);
  hostQuad(g,host,a+4,a+w-4,z+4,h-8,dark?0x263e45:ivory,false);
  const inkColor=dark?0xe6a279:kind==='deadline'?0x895446:officeInk;
  if(kind==='chart'){
    const bars=[0xb66a50,0x849a75,0xd2a44f,0x678f9d];
    for(let i=0;i<4;i++){
      const b=a+13+i*(w-28)/4, tall=17+(i*13)%30;
      hostQuad(g,host,b,b+10,z+12,tall,bars[i],false);
    }
    line(g,point(host,a+10,z+10),point(host,a+w-10,z+10),officeInk);
  }else if(kind==='notices'){
    for(let b=a+12;b<a+w-16;b+=28){
      hostQuad(g,host,b,b+21,z+12,31,0xd3be9b);
      for(let y=z+17;y<z+39;y+=6) line(g,point(host,b+4,y),point(host,b+18,y),0x88786a);
    }
  }else if(kind==='deadline'||kind==='error'||kind==='queue'){
    hostQuad(g,host,a+11,a+w-11,z+10,8,0x9f9380,false);
    const c=kind==='error'?0xbb6251:kind==='deadline'?0xc58151:0x8d9b78;
    hostQuad(g,host,a+11,a+w*.68,z+10,8,c,false);
  }
  hostLabel(ctx,host,a+8,a+w-8,z+(kind==='clock'?20:h-17),kind==='clock'?21:19,text,inkColor);
}

function partition(ctx:PaintCtx,r:Rect,z:number,color:number,h=46) {
  const along=r.u1-r.u0>r.v1-r.v0?'u':'v';
  ctx.structure(r,along,(g,{from,to})=>{
    const u=along==='u'?from:r.u0,v=along==='v'?from:r.v0;
    const w=along==='u'?to-from:r.u1-r.u0,d=along==='v'?to-from:r.v1-r.v0;
    box(g,u,v,w,d,h,color,z);
    box(g,u,v,w,d,5,white,z+h);
  });
}

function windowsAndEntrance(ctx:PaintCtx,g:Graphics){
  const o=civicOffice;
  for(const [host,start,end] of [
    [{plane:'B',at:o.u1+.6},o.v0,o.v1],[{plane:'A',at:o.v1+.6},o.u0,o.u1],
  ] as const){
    for(let a=start+38;a<end-70;a+=103){
      const door=host.plane==='B' && a>=1300&&a<=1472;
      if(door) continue;
      glazed(g,host,a,a+68,49,124);
      if ((Math.floor(a/103)%4)===1) {
        const frame=[point(host,a+5,54),point(host,a+63,54),point(host,a+63,168),point(host,a+5,168)];
        const p=point(host,a+34,61);
        ctx.late(()=>ctx.windowVignette(ctx.overlay,frame,(_inside,actor)=>{
          actor(p.x,p.y,.32,{poses:['stand','carry','phone'],expression:'focused'});
        }));
      }
    }
    for(const z of [14,26,189,207]) hostQuad(g,host,start+1,end-1,z,5,z<40?0xc4beaa:white,false);
  }
  const near={plane:'B' as const,at:o.u1+1};
  hostQuad(g,near,1278,1481,3,164,officeInk);
  hostQuad(g,{...near,at:near.at+.5},1285,1472,9,151,0x99b0ad,false);
  for(const a of [1311,1374,1436]) hostQuad(g,near,a,a+5,9,152,white);
  box(g,o.u1+1,1246,73,269,18,0x718b8e,173);
  box(g,o.u1+65,1246,7,269,48,navy,170);
  const lintel={plane:'B' as const,at:o.u1+73};
  hostLabel(ctx,lintel,1253,1508,195,29,'CITY TAX OFFICE',ivory);
  for(const v of [1260,1502]) box(g,o.u1+64,v,10,9,170,officeInk);
}

export function officeBuilding(ctx:PaintCtx) {
  const g=ctx.ground.addChild(new Graphics());
  const {u0,v0,u1,v1}=civicOffice;
  box(g,u0,v0,u1-u0,v1-v0,frontDeck,0xc5c8b3);
  windowsAndEntrance(ctx,g);

  const bays = [
    [{u0,v0,u1:upperEdge,v1:1128},backDeck,0xc4cbb2],
    [{u0,v0:1128,u1:upperEdge,v1:1521},backDeck,0xb7c5bc],
    [{u0,v0:1521,u1:upperEdge,v1},backDeck,0xcbd0b7],
    [{u0:upperEdge,v0,u1,v1:1163},frontDeck,0xd8c7a4],
    [{u0:upperEdge,v0:1163,u1,v1:1543},frontDeck,0xb9c7ba],
    [{u0:upperEdge,v0:1543,u1,v1},frontDeck,0xc8c6a8],
  ] as const;
  for(const [r,z,c] of bays) floorPanel(g,r,z,c);
  box(g,upperEdge-12,v0,12,v1-v0,backDeck-frontDeck,0x9ca8a0,frontDeck);
  for(const z of [frontDeck+12,frontDeck+66])
    line(g,P(upperEdge+1,v0,z),P(upperEdge+1,v1,z),white,3);
  for(const v of [1056,1442,1990]){
    for(let i=0;i<9;i++) box(g,upperEdge+i*12,v,12,107,81-i*9,0xb0aca0,frontDeck);
    for(const b of [v+4,v+103]) line(g,P(upperEdge+4,b,backDeck+45),P(upperEdge+109,b,frontDeck+46),navy,4);
  }

  // Rear and side walls. Most section divisions have a clear doorway.
  box(g,u0-13,v0,18,v1-v0,174,0xe2d6ad,backDeck);
  box(g,u0,v0-13,upperEdge-u0,18,173,0xd8d3ae,backDeck);
  box(g,upperEdge,v0-13,u1-upperEdge,18,173,0xe2d4a9,frontDeck);
  for(const [host,a,b,z] of [
    [{plane:'B',at:u0+6},v0,v1,backDeck],
    [{plane:'A',at:v0+6},u0,upperEdge,backDeck],
    [{plane:'A',at:v0+6},upperEdge,u1,frontDeck],
  ] as const){
    hostQuad(g,host,a+2,b-2,z+4,37,0x7a988c,false);
    for(let x=a+21;x<b-64;x+=112) {
      line(g,point(host,x,z+8),point(host,x,z+37),0x547476);
      glazed(g,host,x+22,x+83,z+57,95);
    }
  }

  for(const [v,a,b,z,c] of [[1129,u0+5,931,backDeck,0x839f95],[1523,u0+6,927,backDeck,0x7b9398],
    [1159,1188,1680,frontDeck,0x9d9c85],[1541,1163,1604,frontDeck,0x839c8f]]) {
    partition(ctx,{u0:a,v0:v,u1:b,v1:v+13},z,c,59);
  }

  // Cutaway terrace edges sorted locally so they can mask shoes only at the edge of the floor.
  ctx.structure({u0:u1-8,v0,v1,u1:u1+8},'v',(part,{from,to})=>{
    box(part,u1-4,from,12,to-from,23,0xc7cdbb,frontDeck);
    rails(part,u1+3,from,u1+3,to,frontDeck+21,23,0x7c9292);
  });
  ctx.structure({u0,v0:v1-8,u1,v1:v1+8},'u',(part,{from,to})=>{
    const z=deckAt((from+to)/2);
    box(part,from,v1-4,to-from,12,20,0xc9cab5,z);
  });

  const back={plane:'B' as const,at:u0+6.6};
  const side={plane:'A' as const,at:v0+6.6};
  panel(ctx,g,side,480,245,backDeck+83,'deadline','TAX DEADLINE TONIGHT');
  panel(ctx,g,back,904,178,backDeck+94,'clock','23:59:58');
  panel(ctx,g,back,1144,230,backDeck+83,'error','SITE OVERLOADED');
  panel(ctx,g,back,1575,200,backDeck+83,'notices','PAPERLESS OFFICE');
  panel(ctx,g,back,1839,214,backDeck+83,'chart','CASES OPEN');
  panel(ctx,g,side,1250,215,frontDeck+87,'deadline','SUBMIT • RETRY');
  panel(ctx,g,side,1505,211,frontDeck+84,'queue','NOW SERVING 006');
  for(const [v,a,b,z] of [[1173,1258,1448,frontDeck],[1555,1220,1430,frontDeck]]) {
    // Low signs on raised partitions use the same projection as the partition.
    ctx.prop(depth(b,v)+.6,g=>panel(ctx,g,{plane:'A',at:v},a,b-a,z+13,'clock',v<1200?'CASES FOUND':'FORM 43B'));
  }
}

export function paper(g:Graphics,u:number,v:number,z:number,w=32,d=24,color=ivory) {
  plane(g,[{u,v,z},{u:u+w,v:v+2,z},{u:u+w-3,v:v+d,z},{u:u+1,v:v+d-3,z}],color);
  for (const k of [5,9,13]) line(g,P(u+5,v+k,z+.5),P(u+w-5,v+k+1,z+.5),0x88877b,.95);
}

export function paperPile(g:Graphics,u:number,v:number,z:number,levels:number,color=ivory) {
  for(let i=0;i<levels;i++){
    const off=(i*3)%7;
    box(g,u+off,v+(i*2)%5,35,27,4,i%4===0?0xc4b08e:color,z+i*4);
    for(let b=9;b<26;b+=6) line(g,P(u+off+35.6,v+b,z+i*4+2),P(u+off+35.6,v+b+3,z+i*4+2),0x7e7c71);
  }
  paper(g,u+2,v+3,z+levels*4+.6);
}

function monitor(g:Graphics,u:number,v:number,z:number,err:boolean) {
  box(g,u+13,v+12,22,16,4,officeInk,z);
  box(g,u+23,v+18,7,6,28,officeInk,z+4);
  box(g,u+6,v+2,39,8,33,officeInk,z+25);
  hostQuad(g,{plane:'A',at:v+10.6},u+10,u+41,z+29,25,err?0xd7947e:0xadd0c4,false);
  for(let j=0;j<3;j++) line(g,P(u+14,v+11,z+35+j*5),P(u+36-j*3,v+11,z+35+j*5),officeInk);
  box(g,u+10,v+25,41,15,4,0xbab6a2,z);
  for(let c=u+13;c<u+46;c+=5) line(g,P(c,v+26,z+4.5),P(c,v+36,z+4.5),officeInk);
  drum(g,u+58,v+31,4,3,officeInk,z);
}

function mug(g:Graphics,u:number,v:number,z:number,c:number){
  drum(g,u,v,7,3,white,z);
  drum(g,u,v,4.8,12,c,z+3);
  drum(g,u,v,3.4,1,0x644c3e,z+15);
  const p=P(u+4,v,z+9);
  g.moveTo(p.x+4,p.y-3).quadraticCurveTo(p.x+12,p.y+1,p.x+4,p.y+5).stroke(fine);
}

function deskChair(ctx:PaintCtx,u:number,v:number,z:number,c:number) {
  ctx.prop(depth(u+41,v+41),g=>{
    drum(g,u+18,v+19,14,5,officeInk,z);
    drum(g,u+18,v+19,4,30,officeInk,z+5);
    box(g,u,v,37,40,7,c,z+33);
    box(g,u,v+34,37,8,37,shade(c,.82),z+39);
    for(const a of [u+3,u+33]) line(g,P(a,v+4,z+47),P(a,v+35,z+47),officeInk,3);
  });
  seatGuest(ctx,u+19,v+19,z+39,'right',depth(u+41,v+41)+.16);
}

export function officeDesk(ctx:PaintCtx,u:number,v:number,z:number,kind:number,occupied=true){
  const width=132,length=69,height=63;
  const color=[brown,0xb29a7b,0xb09c76,0x999a81,0xae876c][kind%5];
  ctx.prop(depth(u+width,v+length),g=>{
    box(g,u+5,v+2,34,length-4,58,color,z);
    box(g,u+width-14,v+5,9,length-10,58,shade(color,.85),z);
    box(g,u,v,width,length,7,color,z+56);
    for(const i of [12,28,44]){
      hostQuad(g,{plane:'A',at:v+length+.6},u+9,u+38,z+i-5,11,shade(color,.9));
      line(g,P(u+17,v+length+1,z+i),P(u+29,v+length+1,z+i),ivory,1.8);
    }
    if (kind%5!==3) monitor(g,u+30,v+5,z+height,kind%5===1);
    if (kind%5===3) {
      paper(g,u+38,v+7,z+height+.6,42,28);
      box(g,u+42,v+39,45,18,4,0x849184,z+height);
      for(let a=u+46;a<u+80;a+=6) line(g,P(a,v+42,z+height+4.5),P(a,v+53,z+height+4.5),officeInk);
    }
    if (kind%5!==4) paperPile(g,u+91,v+9,z+height,kind%3+2);
    else carton(g,u+85,v+12,35,29,22,0xc4a07b,z+height);
    paper(g,u+7,v+34,z+height+.5);
    mug(g,u+32,v+50,z+height,[red,gold,0x728a85][kind%3]);
    if ((kind%3)===0) box(g,u+99,v+51,24,12,6,0x829687,z+height);
  });
  if(occupied) deskChair(ctx,u+56,v+83,z,kind%2?0x899b91:0x778f94);
}

function copier(g:Graphics,u:number,v:number,z:number,c:number,trail=false){
  box(g,u,v,79,65,80,c,z);
  box(g,u-3,v-4,86,73,13,0xb9b8aa,z+79);
  box(g,u+13,v+8,51,44,7,0x919d98,z+92);
  hostQuad(g,{plane:'A',at:v+65.6},u+11,u+62,z+63,8,officeInk);
  for(const y of [13,33,56]){
    hostQuad(g,{plane:'B',at:u+79.5},v+7,v+58,z+y,12,0xa8aa98);
    line(g,P(u+80,v+24,z+y+6),P(u+80,v+41,z+y+6),officeInk,2.5);
  }
  drum(g,u+70,v+47,4,3,red,z+92);
  paper(g,u+8,v+58,z+71,46,24);
  if(trail) paperPile(g,u+8,v+14,z+100,4);
}

export function cabinet(g:Graphics,u:number,v:number,z:number,color:number) {
  box(g,u,v,50,47,105,color,z);
  box(g,u-2,v-2,54,51,7,shade(color,1.11),z+105);
  for(const y of [12,38,64,89]) {
    hostQuad(g,{plane:'B',at:u+50.6},v+7,v+40,z+y-6,16,shade(color,.92));
    line(g,P(u+51,v+15,z+y),P(u+51,v+30,z+y),ivory,2.1);
    hostQuad(g,{plane:'A',at:v+47.4},u+9,u+39,z+y,5,shade(color,.69),false);
  }
}

export function deckActor(ctx:PaintCtx,u:number,v:number,pose:PoseKind,expression:CharacterExpression,flip?:boolean) {
  const z=deckAt(u),p=P(u,v,z);
  if(!ctx.clear(p.x,p.y-45,37))return;
  ctx.supportedChar(p.x,p.y,{...ctx.director.next(p.x,p.y,{poses:[pose],modes:['F','P','B'],expression,flip}),noShadow:true},depth(u,v));
}

export function workrooms(ctx:PaintCtx) {
  for (const [u,v,kind] of [
    [544,755,0],[757,765,1],[912,931,2],[539,985,2],[735,984,3],
    [531,1217,3],[724,1205,4],[908,1247,1],[desks.timeout.u,desks.timeout.v,1],
    [537,1592,2],[830,1611,4],[812,1815,3],[945,1955,0],
    [1193,734,2],[1411,743,4],[1624,730,1],[1261,961,0],[desks.help.u,desks.help.v,2],[1670,962,3],
    [1178,1245,3],[1405,1312,0],[1624,1245,1],[1400,1437,4],[1676,1482,4],
    [1165,1581,2],[desks.forms.u,desks.forms.v,1],[1654,1709,3],[1237,1879,0],[1465,1910,2],[1667,1940,4],
  ]) officeDesk(ctx,u,v,deckAt(u),kind,!(u===desks.timeout.u&&v===desks.timeout.v));
  for(const [u,v] of [[480,1429],[480,1719],[archiveTop.u,archiveTop.v],[673,2001],[1122,1734],[1240,2036],[1764,1588]]){
    ctx.prop(depth(u+50,v+47),g=>{
      cabinet(g,u,v,deckAt(u),filer);
      if(v!==archiveTop.v)paperPile(g,u+7,v+6,deckAt(u)+112,3);
    });
  }
  for(const [u,v,trail] of [[493,1573,false],[640,1610,true],[863,1991,false],[1212,1370,false],[1630,1842,false]] as const){
    ctx.prop(depth(u+79,v+65),g=>copier(g,u,v,deckAt(u),0x9fa8a2,trail));
  }

  // Case review station. A long low table interrupts the rows of screens.
  const sortU=1220,sortV=1513;
  ctx.prop(depth(sortU+162,sortV+57),g=>{
    const z=frontDeck;
    for(const a of [sortU+8,sortU+145]) for(const b of [sortV+6,sortV+44])
      box(g,a,b,7,7,57,brown,z);
    box(g,sortU,sortV,162,57,7,0xa98866,z+57);
    for(const [a,b,c] of [[12,3,0x9baf91],[59,17,0xc59179],[104,7,0x91a7a0]]) {
      box(g,sortU+a,sortV+b,32,34,10,c,z+64);
      paper(g,sortU+a+3,sortV+b+7,z+74.5,22,18);
    }
    mug(g,sortU+146,sortV+25,z+64,gold);
  });

  // Archive shelves, bundled forms and steel frames distinguish this room.
  for(const [u,v] of [[533,1793],[470,1957],[716,2040]]) {
    ctx.prop(depth(u+42,v+94),g=>{
      for(const a of [v,v+88]) box(g,u,a,42,6,118,0x7f9b92,backDeck);
      for(const z of [7,47,87]){
        box(g,u,v,42,94,5,0x88988b,backDeck+z);
        for(const b of [v+12,v+49]) carton(g,u+5,b,32,31,23,0xbba07a,backDeck+z+5);
      }
      paperPile(g,u+5,v+9,backDeck+118,3);
    });
  }

  const floor=ctx.ground.addChild(new Graphics());
  for(const [a,b,d] of [[469,725,370],[500,1180,305],[489,1560,534],[1115,750,350],[1185,1230,308],[1130,1590,405]]){
    // A mix of loose receipts and tied paper stacks, tucked around the furniture.
    for(let i=0;i<8;i++){
      const u=a+11+(i*97)%278,v=b+10+(i*59)%d;
      const p=P(u,v,deckAt(u));
      if(!ctx.clear(p.x,p.y,43))continue;
      paper(floor,u,v,deckAt(u)+1,14+(i%3)*4,11+(i%2)*5,i%4?ivory:0xd1bc9b);
    }
  }
  // Paperless printer gag. The ribbon comes from the copier and curls around a waste basket.
  const start=P(648,1676,backDeck+70),ground=P(647,1685,backDeck+2),end=P(714,1744,backDeck+2);
  const ribbon=(g:Graphics,color:number,width:number)=>{
    g.moveTo(start.x,start.y).bezierCurveTo(start.x+22,start.y+11,ground.x-11,ground.y-23,ground.x,ground.y)
      .bezierCurveTo(ground.x+46,ground.y+23,end.x+54,end.y-28,end.x,end.y)
      .stroke({...fine,color,width});
  };
  ctx.prop(depth(652,1690)+.5,g=>{ribbon(g,officeInk,11);ribbon(g,ivory,7);});
  for(const [u,v] of [[698,1723],[1292,1744],[1704,1076],[620,1110]]) {
    ctx.prop(depth(u+12,v+12),g=>{
      drum(g,u,v,12,25,0x83978d,deckAt(u));
      drum(g,u,v,9,1,officeInk,deckAt(u)+25);
      paper(g,u-7,v-7,deckAt(u)+27,12,10);
    });
  }
  for(const [u,v,pose,mood,flip] of [
    [609,1696,'gesture','surprised',false],[755,1748,'phone','annoyed',true],
    [811,1476,'gesture','stressed',false],[928,1432,'lean','annoyed',true],
    [1566,1425,'gesture','annoyed',true],[1318,1483,'phone','detached',false],
    [506,876,'carry','focused',false],[930,1105,'walk','stressed',true],[765,1070,'lean','focused',false],
    [617,1300,'phone','stressed',false],[950,1707,'carry','focused',true],[731,2071,'walk','detached',false],
    [1286,817,'walk','focused',false],[1516,838,'carry','focused',true],[1789,1103,'phone','stressed',true],
    [1416,1128,'walk','focused',false],[1275,1202,'carry','stressed',false],[1730,1387,'phone','annoyed',true],
    [1263,1602,'walk','focused',false],[1560,1774,'phone','annoyed',true],[1418,2044,'carry','stressed',false],
    [1798,2029,'walk','detached',true],
  ] as const) deckActor(ctx,u,v,pose,mood,flip);
}

export function streetSign(ctx:PaintCtx,g:Graphics,host:Host,a:number,w:number,z:number,text:string,color:number){
  hostQuad(g,host,a,a+w,z,36,color);
  hostLabel(ctx,host,a+3,a+w-3,z+18,24,text,ivory);
}

export function counterCart(g:Graphics,u:number,v:number,color:number) {
  for(const a of [u+5,u+79]) for(const b of [v+5,v+93]) drum(g,a,b,7,7,officeInk);
  box(g,u,v,93,105,42,0xc2b694,8);
  box(g,u-3,v-3,99,111,5,ivory,50);
  for(const a of [u+3,u+83]) for(const b of [v+3,v+94]) box(g,a,b,7,7,93,0x6b7d79,55);
  box(g,u-8,v-8,108,120,8,color,144);
  for(let b=v-5;b<v+111;b+=20) box(g,u-7,b,105,10,2,white,151);
  for(const [a,b,c] of [[u+17,v+21,red],[u+48,v+43,gold],[u+69,v+81,ivory],[u+27,v+64,0x849e93]]) mug(g,a,b,55,c);
  box(g,u+43,v+14,36,18,11,0x94a7a0,55);
}

export function queueBelts(ctx:PaintCtx, u:number, a:number,b:number){
  ctx.structure({u0:u-5,v0:a,u1:u+5,v1:b},'v',(g,{from,to})=>{
    const p=P(u,from,49),q=P(u,to,49);
    g.poly([p.x,p.y-1.8,q.x,q.y-1.8,q.x,q.y+1.8,p.x,p.y+1.8]).fill(0xa86b57);
    const rail=Math.ceil(from/94)*94;
    if(rail<to){
      drum(g,u,rail,8,6,navy);
      drum(g,u,rail,3,44,officeInk,6);
      drum(g,u,rail,4.5,3,ivory,50);
    }
  });
}

export function stampedForms(g:Graphics,u:number,v:number,color:number){
  box(g,u,v,47,51,61,color);
  box(g,u-2,v-2,51,55,6,white,61);
  paperPile(g,u+8,v+9,67,5);
  wallQuad(g,'B',u+47.6,v+11,v+39,22,42,officeInk);
  for(let b=v+15;b<v+36;b+=7) line(g,P(u+48,b,27),P(u+48,b,37),ivory,1.8);
}
