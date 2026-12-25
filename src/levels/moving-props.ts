import { P, depth, isoFloor, shade, wallQuad } from '../engine/iso';
import type { Graphics } from 'pixi.js';
import { ellipseFootprint } from '../engine/spatial';
import { box, drum, fine, glass, gold, ink, ivory, line, navy, plane, red, rope, rust } from './iso-fittings';
import type { PaintCtx } from './schema';
import { wallLabel } from './signs';

export const cardboard = 0xc0976c;
const tape = 0xedd1a0;
const walnut = 0x8e6d54;
const rubber = 0x403f39;

export function carton(g:Graphics,u:number,v:number,w:number,d:number,h:number,color=cardboard,z=0,open=false) {
  box(g,u,v,w,d,h,color,z);
  const top=z+h+.5;
  if(open){
    plane(g,[{u:u+4,v:v+4,z:top},{u:u+w-4,v:v+4,z:top},
      {u:u+w-4,v:v+d-4,z:top},{u:u+4,v:v+d-4,z:top}],shade(color,.50));
    const flap=12+d*.14, raised=top+15;
    plane(g,[{u,v,z:top},{u:u+w,v,z:top},{u:u+w-3,v:v-flap,z:raised},{u:u+4,v:v-flap,z:raised}],shade(color,1.09));
    plane(g,[{u:u+w,v,z:top},{u:u+w,v:v+d,z:top},{u:u+w+flap,v:v+d-3,z:raised},{u:u+w+flap,v:v+3,z:raised}],shade(color,.92));
    plane(g,[{u,v:v+d,z:top},{u:u+w,v:v+d,z:top},{u:u+w-3,v:v+d+flap,z:top+5},{u:u+3,v:v+d+flap,z:top+5}],shade(color,1.05));
  } else {
    const a=u+w*.44, b=u+w*.55;
    plane(g,[{u:a,v,z:top},{u:b,v,z:top},{u:b,v:v+d,z:top},{u:a,v:v+d,z:top}],tape,false);
    wallQuad(g,'A',v+d+.6,a,b,z+2,z+h,tape,1,false);
    line(g,P(u+4,v+d*.51,top+.1),P(u+w-4,v+d*.51,top+.1),shade(color,.63),1.7);
  }
  wallQuad(g,'B',u+w+.8,v+4,v+d*.42,z+h*.37,z+h*.74,ivory);
  for(const s of [.44,.55,.65]) line(g,P(u+w+1,v+9,z+h*s),P(u+w+1,v+d*.33,z+h*s),shade(color,.59));
  wallQuad(g,'A',v+d+1,u+w*.67,u+w*.85,z+h*.59,z+h*.76,shade(color,.54),1,false);
}

export function trolley(g:Graphics,u:number,v:number,color:number) {
  const toe=P(u+12,v+30,13);
  box(g,u,v,39,51,5,navy,8);
  for(const v2 of [v+9,v+43]) drum(g,u+4,v2,8,6,rubber);
  for(const v2 of [v+4,v+47]) {
    line(g,P(u+3,v2,14),P(u-8,v2,83),navy,6);
    line(g,P(u+3,v2,14),P(u-8,v2,83),color,3.4);
  }
  line(g,P(u-8,v+4,83),P(u-8,v+47,83),navy,7);
  carton(g,u+6,v+5,35,37,32,cardboard,13);
  carton(g,u+13,v+10,27,30,23,color,45);
  line(g,toe,P(u+32,v+31,68),0xdcc58c,2);
}

export const sofaSize = {w:68,d:146};
export function sofa(g:Graphics,u:number,v:number,color:number,z=0) {
  const {w,d}=sofaSize;
  for(const a of [u+8,u+w-13]) for(const b of [v+8,v+d-12]) box(g,a,b,6,7,10,walnut,z);
  box(g,u,v,w,d,20,shade(color,.89),z+10);
  box(g,u+1,v,20,d,58,shade(color,.94),z+24);
  for(const b of [v,v+d-19]) box(g,u+1,b,w-1,19,32,color,z+26);
  for(const b of [v+23,v+76]) {
    box(g,u+19,b,44,47,8,color,z+29);
    box(g,u+19,b,5,47,23,shade(color,1.11),z+37);
    line(g,P(u+62,b+4,z+38),P(u+62,b+42,z+38),shade(color,.70));
    line(g,P(u+24,b+6,z+55),P(u+24,b+41,z+55),shade(color,.70));
  }
  for(const [a,b,c] of [[u+34,v+31,0xd8b079],[u+27,v+105,ivory]]) {
    const z1=z+40;
    plane(g,[{u:a,v:b,z:z1},{u:a+25,v:b+3,z:z1+2},
      {u:a+25,v:b+24,z:z1},{u:a+3,v:b+25,z:z1+3}],c);
    line(g,P(a+6,b+7,z1+2),P(a+18,b+17,z1+2),shade(c,.77));
  }
}

export function chair(g:Graphics,u:number,v:number,color:number,z=0) {
  for(const a of [u+4,u+35]) for(const b of [v+5,v+36]) box(g,a,b,6,5,33,walnut,z);
  box(g,u,v,45,45,9,color,z+31);
  box(g,u,v,10,45,40,shade(color,.94),z+40);
  line(g,P(u+11,v+8,z+66),P(u+11,v+37,z+67),shade(color,.68),2);
}

export function shelf(g:Graphics,u:number,v:number,d:number,color:number) {
  const w=31,h=113;
  for(const x of [v,v+d-6]) box(g,u,x,w,6,h,color);
  for(const z of [8,45,77,108]) {
    box(g,u,v,w,d,5,color,z);
    for(let i=0;i<d*.68;i+=14) {
      const b=v+9+i;
      const tint=[0x879a7c,0xa45d55,0xcdad69,0x6f8e91,ivory][(i/14+z)%5];
      box(g,u+10,b,14,11,11+(i+z)%16,tint,z+5);
      wallQuad(g,'B',u+24.5,b+2,b+9,z+8,z+10,0xe0c58d,1,false);
    }
  }
  for(const [b,c] of [[v+18,0xd0a374],[v+d-22,0x73928a]]) drum(g,u+14,b,9,14,c,113);
}

export function dresser(g:Graphics,u:number,v:number,c:number) {
  box(g,u,v,43,98,67,c);
  box(g,u-2,v-3,48,104,7,shade(c,1.12),67);
  for(const z of [10,27,44]){
    wallQuad(g,'B',u+44,v+6,v+92,z,z+14,shade(c,.88));
    for(const b of [v+18,v+68]) line(g,P(u+45,b,z+8),P(u+45,b+13,z+8),ivory,2.7);
  }
}

export function lampStand(g:Graphics,u:number,v:number,c:number) {
  drum(g,u,v,16,5,walnut);
  drum(g,u,v,3,80,navy,5);
  const p=P(u,v,84);
  g.ellipse(p.x,p.y+4,22,8).fill(shade(c,.70)).stroke(fine);
  g.moveTo(p.x-22,p.y+4).lineTo(p.x-12,p.y-26).quadraticCurveTo(p.x,p.y-32,p.x+12,p.y-26)
    .lineTo(p.x+22,p.y+4).quadraticCurveTo(p.x,p.y+9,p.x-22,p.y+4).fill(c).stroke(ink);
  line(g,{x:p.x-4,y:p.y-26},{x:p.x-7,y:p.y+5},shade(c,.72));
}

export function rug(g:Graphics,u:number,v:number,w:number,d:number,color:number) {
  isoFloor(g,u,v,w,d,color);
  isoFloor(g,u+6,v+6,w-12,d-12,shade(color,1.17));
  for(let i=14;i<d;i+=13) {
    line(g,P(u+5,v+i),P(u-5,v+i),ivory);
    line(g,P(u+w-5,v+i),P(u+w+5,v+i),ivory);
  }
  for(let b=v+20;b<v+d-18;b+=30) {
    const a=u+w/2;
    plane(g,[{u:a-13,v:b},{u:a,v:b-10},{u:a+13,v:b},{u:a,v:b+10}],shade(color,.81),false);
  }
}

export function rolledRug(g:Graphics,u:number,v:number,color:number,z=0) {
  const a=P(u,v,z+8),b=P(u,v+87,z+8);
  g.moveTo(a.x,a.y-10).lineTo(b.x,b.y-10).lineTo(b.x,b.y+10).lineTo(a.x,a.y+10)
    .closePath().fill(color).stroke(ink);
  g.ellipse(b.x,b.y,9,10).fill(ivory).stroke(fine);
  g.ellipse(b.x,b.y,5,6).stroke({ ...fine,color:shade(color,.7) });
  for(const at of [16,66]) {
    const p=P(u,v+at,z+8);
    line(g,{x:p.x,y:p.y-9},{x:p.x,y:p.y+9},ivory,3);
  }
}

export function mirror(g:Graphics,u:number,v:number,h:number,w:number,color:number) {
  box(g,u,v,29,w,7,walnut);
  plane(g,[{u:u+28,v,z:5},{u:u+28,v:v+w,z:5},
    {u:u+6,v:v+w,z:h},{u:u+6,v,z:h}],color);
  plane(g,[{u:u+26,v:v+4,z:9},{u:u+26,v:v+w-4,z:9},
    {u:u+8,v:v+w-4,z:h-5},{u:u+8,v:v+4,z:h-5}],glass);
  line(g,P(u+21,v+6,27),P(u+10,v+w-9,h-12),ivory,2);
  line(g,P(u+25,v+13,17),P(u+15,v+w-4,h*.57),ivory);
}

function storageTable(g:Graphics,u:number,v:number,width:number) {
  for(const a of [u+3,u+71]) for(const b of [v+5,v+width-11]) box(g,a,b,7,7,55,walnut);
  box(g,u,v,80,width,8,0xb0845d,52);
  box(g,u+6,v+3,69,width-6,3,0x9d797b,60);
}

export function saleTable(g:Graphics,u:number,v:number,w:number,second:boolean) {
  storageTable(g,u,v,w);
  const z=63;
  for(const [i,b] of [v+18,v+42,v+70,v+w-15].entries()){
    if (i===2 && second){
      carton(g,u+39,b-6,23,24,13,0x82a297,z);
    } else {
      const c=[0xaa6357,0xd5b06d,0x81998a,ivory][i];
      drum(g,u+28+(i%2)*23,b,7,13+(i%3)*4,c,z);
      drum(g,u+28+(i%2)*23,b,5,1,0x5c4d41,z+13+(i%3)*4);
    }
    box(g,u+6,b-7,20,17,4,[gold,red,0x7e9997,ivory][i],z);
  }
  for(const offset of [17,49,77]) {
    box(g,u+56,v+offset,16,19,6,0x93796f,z);
    if (offset!==49) box(g,u+60,v+offset+3,13,18,5,ivory,z+6);
  }
  for(const b of [v+21,v+w-22]) {
    drum(g,u+58,b,7,3,ivory,z);
    drum(g,u+58,b,6,1,0xa68469,z+3);
  }
}

export function signBoard(ctx:PaintCtx,u:number,v:number,w:number,text:string,plate:number,color:number) {
  ctx.fixture({u0:u,v0:v,u1:u+15,v1:v+w},g=>{
    for(const at of [v+7,v+w-12]) box(g,u,at,7,6,69,walnut);
    box(g,u+4,v,7,w,31,plate,54);
  });
  ctx.keepInView([P(u+11,v,85),P(u+11,v+w,85),P(u+11,v+w,54),P(u+11,v,54)]);
  ctx.mounted(u+v+w+16,parent=>wallLabel(parent,text,'B',u+11.5,v+3,v+w-3,70,16,color));
}

function tyre(g:Graphics,u:number,v:number,z:number,r:number) {
  const on=P(u,v,z);
  g.ellipse(on.x,on.y,r*.81,r).fill(rubber).stroke(ink);
  g.ellipse(on.x,on.y,r*.45,r*.53).fill(0xa9a090).stroke(fine);
  g.circle(on.x,on.y,r*.19).fill(navy);
}

const truckSize = {w:114,d:323};
export function truck(ctx:PaintCtx,u:number,v:number,c:number,open:boolean,caption?:string) {
  const {w,d}=truckSize;
  const front=v+78, end=v+d, at=u+w;
  ctx.fixture({u0:u,v0:v,u1:at,v1:end},g=>{
    const edge=end-9;
    isoFloor(g,u-3,v+8,w+19,d+11,0x4b5956,.40,false);
    box(g,u+2,v+12,w-1,d-16,18,rubber,13);
    box(g,u+10,v,w-20,88,86,c,22);
    box(g,u+13,v+3,w-26,57,10,shade(c,1.07),108);
    wallQuad(g,'B',at-9.2,v+10,v+52,69,102,navy);
    wallQuad(g,'B',at-8.6,v+15,v+48,73,97,glass,1,false);
    line(g,P(at-8,v+17,75),P(at-8,v+32,96),ivory);
    line(g,P(at-8,v+53,35),P(at-8,v+53,103),navy);
    line(g,P(at-8,v+62,57),P(at-8,v+74,57),navy,3);
    box(g,at-9,v+9,19,11,12,navy,68);
    box(g,u,front,w,end-front,126,ivory,29);
    box(g,u-1,front-2,w+2,end-front+5,8,0xf2edda,155);
    wallQuad(g,'B',at+.5,front+7,end-7,45,63,c,1,false);
    for(const b of [front+8,end-8]) line(g,P(at+.7,b,40),P(at+.7,b,149),0x918b76,2);
    for(let b=front+28;b<end-8;b+=26) line(g,P(u+11,b,163.5),P(at-11,b,163.5),0xc0b8a2);
    if(open){
      // Visible cargo floor and the open roller shutter.
      wallQuad(g,'A',end+1,u+8,at-8,32,147,0x4c554c);
      wallQuad(g,'A',end+2,u+12,at-12,38,128,0x786d5b,1,false);
      for(let z=132;z<146;z+=4) line(g,P(u+8,end+3,z),P(at-8,end+3,z),0x9b9d8a,1.7);
      carton(g,u+12,end-12,31,21,32,cardboard,37);
      carton(g,u+20,end-12,27,17,30,0xb28e64,69);
      carton(g,u+56,end-12,31,20,38,0xd0af77,37);
      rolledRug(g,u+94,end-76,0xb87564,37);
      for(const a of [u+4,at-5]) line(g,P(a,end+3,33),P(a,end+3,153),navy,3.8);
      box(g,u+4,edge,w-8,12,9,0x7d8071,27);
    }else{
      wallQuad(g,'A',end+.5,u+5,at-5,34,147,0xd3c9ae);
      for(let z=40;z<147;z+=9) line(g,P(u+8,end+1,z),P(at-8,end+1,z),0xa1a08b);
      line(g,P(u+40,end+2,56),P(u+69,end+2,56),navy,4);
    }
    for(const b of [v+40,end-51,end-89]) tyre(g,at+.8,b,15,15);
    for(const a of [u+4,at-17]) wallQuad(g,'A',end+3,a,a+14,25,34,red);
    box(g,u+w*.39,end+1,25,4,7,0xe7c586,20);
  });
  if(caption) wallLabel(ctx.overlay,caption,'B',at+1,front+15,end-14,107,30,shade(c,.73));
  if(!open)return;
  const ramp={u0:u+14,v0:end,u1:at-16,v1:end+102};
  ctx.fixture(ramp,g=>{
    const a=ramp.u0,b=ramp.u1;
    plane(g,[{u:a,v:end,z:36},{u:b,v:end,z:36},{u:b,v:end+102},{u:a,v:end+102}],0x979f91);
    for(let i=3;i<100;i+=8) line(g,P(a,end+i,36*(1-i/102)),P(b,end+i,36*(1-i/102)),0x636e65);
    line(g,P(a,end,37),P(a,end+102,1),navy,3);
    line(g,P(b,end,37),P(b,end+102,1),navy,3);
  });
}

export function mattress(g:Graphics,u:number,v:number,color:number) {
  const h=116;
  plane(g,[{u:u+22,v,z:1},{u:u+22,v:v+92,z:1},{u,v:v+92,z:h},{u,v,z:h}],shade(color,.82));
  plane(g,[{u:u+26,v:v-2,z:3},{u:u+26,v:v+93,z:3},{u:u+5,v:v+93,z:h},{u:u+5,v:v-2,z:h}],color);
  for (const y of [23,49,75,101]) {
    const a=u+26-y*.182;
    line(g,P(a,v+6,y),P(a,v+85,y),shade(color,.73));
    for(const b of [v+16,v+42,v+68]) {
      line(g,P(a,b-3,y-4),P(a,b+3,y+4),shade(color,.76));
    }
  }
  for(const y of [33,71]) {
    const a=u+26-y*.182;
    line(g,P(a,v+31,y),P(a,v+52,y),navy,2.6);
  }
}

export function object(ctx:PaintCtx,u:number,v:number,w:number,d:number,draw:(g:Graphics)=>void) {
  ctx.fixture({u0:u,v0:v,u1:u+w,v1:v+d},draw);
}

export function floorLamp(ctx:PaintCtx,u:number,v:number,color:number) {
  ctx.fixture(ellipseFootprint(u,v,16,16),g=>lampStand(g,u,v,color));
}

export function sofaHoist(ctx:PaintCtx,u:number,v:number,height:number,bottom:number) {
  const ropePoint=P(u+27,v+56,height+12);
  const order=depth(u+72,v+144)+.5;
  ctx.reserveCrowdSpace([{u:u-11,v:v-16},{u:u+99,v:v-16},{u:u+99,v:v+155},{u:u-11,v:v+155}]);
  ctx.prop(order,g=>{
    sofa(g,u,v,0xa46660,bottom);
    rope(g,ropePoint,P(u+39,v+18,bottom+60),13);
    rope(g,ropePoint,P(u+40,v+123,bottom+59),12);
    rope(g,P(u+39,v+18,bottom+60),P(u+56,v+20,bottom+16),4);
    rope(g,P(u+40,v+123,bottom+59),P(u+59,v+122,bottom+15),4);
    rope(g,ropePoint,P(u+95,v+136,17),19,0xc7ab7c);
  });
}

export function refuseBin(g:Graphics,u:number,v:number,color:number) {
  box(g,u,v,36,41,52,shade(color,.87));
  box(g,u-2,v-3,41,47,7,color,52);
  for(const a of [u+5,u+30]) drum(g,a,v+40,5,7,rubber);
  line(g,P(u+7,v+35,60),P(u+28,v+35,60),navy,3);
  wallQuad(g,'B',u+36.5,v+11,v+27,21,33,ivory);
}

export function handcart(g:Graphics,u:number,v:number,color:number) {
  box(g,u,v,62,67,7,navy,10);
  for(const a of [u+11,u+50]) for(const b of [v+9,v+54]) drum(g,a,b,7,8,rubber);
  for(const b of [v+7,v+59]) line(g,P(u+4,b,13),P(u-11,b,74),color,5);
  line(g,P(u-11,v+7,74),P(u-11,v+59,74),navy,5);
  carton(g,u+9,v+9,45,46,29,cardboard,17);
  if(color===rust) carton(g,u+18,v+17,28,27,22,0xbe9e72,46);
}
