import type { Graphics } from 'pixi.js';
import { P, shade, wallQuad } from '../engine/iso';
import { ellipseFootprint } from '../engine/spatial';
import { box, drum, fine, ink, ivory, line, navy } from './iso-fittings';
import type { PaintCtx, Pt } from './schema';
import { wallLabel } from './signs';

export const teal = 0x578a94;
export const water = 0x94c8cc;
export const deep = 0x54889f;
export const pale = 0xd5ebdf;
const salmon = 0xca876e;
const gold = 0xd5ad70;
type Species = 'fish' | 'ray' | 'shark' | 'jelly' | 'whale';

function lineInWater(g: Graphics, a: Pt, b: Pt, bend: number, color = pale, width = 1.7) {
  g.moveTo(a.x, a.y).quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - bend, b.x, b.y)
    .stroke({ ...fine, color, width });
}

export function creature(g: Graphics, p: Pt, s: number, species: Species, color: number, left = false) {
  const f = left ? -s : s;
  const x = (offset: number) => p.x + offset * f;
  const y = (offset: number) => p.y + offset * s;
  const stroke = s < .6 ? fine : ink;
  if (species === 'jelly') {
    g.moveTo(x(-22), y(6)).bezierCurveTo(x(-23), y(-23), x(24), y(-25), x(22), y(6))
      .quadraticCurveTo(x(0), y(16), x(-22), y(6)).fill(color).stroke(stroke);
    for (const i of [-15, -6, 3, 12]) {
      g.moveTo(x(i), y(9)).bezierCurveTo(x(i + 14), y(20), x(i - 10), y(27), x(i + 5), y(39))
        .stroke({ ...fine, color: shade(color, .70), width: Math.max(1, s * 2) });
    }
    lineInWater(g, { x: x(-14), y: y(-3) }, { x: x(8), y: y(-10) }, 4 * s);
    return;
  }
  if (species === 'ray') {
    g.moveTo(x(-6), y(6)).quadraticCurveTo(x(-46), y(10), x(-61), y(-9)).quadraticCurveTo(x(-35), y(-34), x(-6), y(-13))
      .quadraticCurveTo(x(32), y(-31), x(59), y(-9)).quadraticCurveTo(x(40), y(10), x(-6), y(6))
      .fill(color).stroke(stroke);
    g.moveTo(x(-3), y(6)).bezierCurveTo(x(12), y(18), x(-18), y(25), x(14), y(32)).stroke(stroke);
    for (const ox of [-8, 7]) g.circle(x(ox), y(-6), 1.8 * s).fill(navy);
    return;
  }
  if (species === 'shark' || species === 'whale') {
    const whale = species === 'whale';
    const ext = whale ? 1.15 : 1;
    g.moveTo(x(-62), y(1)).quadraticCurveTo(x(-80), y(-8), x(-88), y(-28))
      .quadraticCurveTo(x(-62), y(-26), x(-48), y(-7)).quadraticCurveTo(x(-10), y(-29 * ext), x(49), y(-17 * ext))
      .quadraticCurveTo(x(77),y(-11),x(74),y(4)).quadraticCurveTo(x(45),y(26 * ext),x(4),y(12 * ext))
      .quadraticCurveTo(x(-29),y(14),x(-56),y(3)).quadraticCurveTo(x(-76),y(22),x(-87),y(21))
      .quadraticCurveTo(x(-75),y(9),x(-62),y(1)).fill(color).stroke(stroke);
    if (!whale) {
      g.poly([x(-14),y(-18),x(-26),y(-42),x(14),y(-19)]).fill(shade(color,.89)).stroke(stroke);
    }
    g.moveTo(x(-36),y(4)).quadraticCurveTo(x(23),y(3),x(67),y(3)).quadraticCurveTo(x(39),y(20),x(5),y(10))
      .quadraticCurveTo(x(-17),y(12),x(-36),y(4)).fill(shade(color,1.18));
    g.poly([x(6),y(4),x(-32),y(29),x(-7),y(8)]).fill(shade(color,.82)).stroke(stroke);
    g.circle(x(47), y(-5), Math.max(1.4, 2.7 * s)).fill(navy);
    line(g,{x:x(49),y:y(5)},{x:x(69),y:y(5)},navy);
    if (!whale) {
      for (let i=0;i<3;i++) line(g,{x:x(27-i*4),y:y(-5)},{x:x(26-i*4),y:y(5)},navy,1.4);
    }
    return;
  }
  g.moveTo(x(-14),y(-1)).lineTo(x(-29),y(-12)).lineTo(x(-28),y(12)).lineTo(x(-13),y(4))
    .bezierCurveTo(x(4),y(17),x(21),y(8),x(24),y(0))
    .bezierCurveTo(x(16),y(-13),x(1),y(-15),x(-14),y(-1)).fill(color).stroke(stroke);
  g.moveTo(x(-5),y(-7)).quadraticCurveTo(x(-10),y(0),x(-4),y(7)).stroke(fine);
  g.circle(x(15),y(-3),Math.max(1.15,2*s)).fill(navy);
}

export function starfish(g: Graphics, u: number, v: number, z: number, radius: number, color = salmon) {
  const corners=Array.from({length:10},(_,i)=>{
    const a=i*Math.PI/5, r=radius*(i%2?.44:1);
    return P(u+Math.cos(a)*r,v+Math.sin(a)*r,z);
  });
  g.poly(corners.flatMap(p=>[p.x,p.y])).fill(color).stroke(fine);
  const p=P(u,v,z);
  g.circle(p.x,p.y,2.1).fill(ivory);
}

function kelp(g: Graphics, p: Pt, height: number, color: number) {
  for (const [x,y] of [[-13,-.8],[-4,-.45],[1,-1],[8,-.58],[17,-.71]]) {
    g.moveTo(p.x+x*.23,p.y).quadraticCurveTo(p.x+x*1.6,p.y-height*.36,p.x+x,p.y+y*height)
      .stroke({ ...fine,color,width:4 });
  }
}

export function puddle(g: Graphics,u: number,v: number,w: number,h: number,kind=0,z=0) {
  const p=P(u,v,z), a=w/2,b=h/2;
  g.moveTo(p.x-a,p.y+2).bezierCurveTo(p.x-a*.9,p.y-b,p.x-a*.24,p.y-b*1.18,p.x+a*.02,p.y-b*.68)
    .bezierCurveTo(p.x+a*.53,p.y-b,p.x+a*1.12,p.y-b*.4,p.x+a,p.y+.12*b)
    .bezierCurveTo(p.x+a*.91,p.y+b*1.17,p.x-a*.84,p.y+b,p.x-a,p.y+2)
    .fill({color:kind===1?0xac8880:water,alpha:kind===1?.88:.83})
    .stroke({ ...fine, color:kind===1?0x927669:teal });
  for(const [i,[x,y,len]] of [[-.74,-.26,.43],[-.22,.52,.72],[.31,.12,.45]].entries()){
    lineInWater(g,{x:p.x+x*a,y:p.y+y*b},{x:p.x+(x+len)*a,y:p.y+y*b+1},b*.16,i%2?0x6d9da7:pale,Math.max(1,w/190));
  }
}

export function splash(g:Graphics, start:Pt, reach:number, fall:number, color=water) {
  for(let i=0;i<8;i++){
    const x=start.x+reach*(.30+i*.11);
    const y=start.y+fall*(.48+i*.061);
    const over=(i-3.7)*13;
    g.moveTo(start.x+(i%4-2)*2,start.y+(i%3)*3).quadraticCurveTo(start.x+reach*.42,start.y-29+over,x,y)
      .stroke({ ...fine,color:i%3?color:pale,width:i%3===1?3.4:1.7 });
    g.ellipse(x+3,y+7+i%3*2,4+i%2*2,2.3).fill(i%2?water:pale).stroke(fine);
  }
}

export function tank(ctx:PaintCtx,u:number,v:number,w:number,d:number,z:number,h:number,kind:Species,caption:string,fractured=false) {
  const body=kind==='jelly'?0x778ca9:deep;
  ctx.fixture({u0:u,v0:v,u1:u+w,v1:v+d},g=>{
    box(g,u,v,w,d,27,teal,z);
    box(g,u,v,w,d,h-27,body,z+27);
    const front=v+d+.6;
    wallQuad(g,'A',front,u+7,u+w-7,z+31,z+h-11,body,1,false);
    wallQuad(g,'A',front+.3,u+8,u+w-8,z+29,z+46,kind==='jelly'?0xa996a4:0x749f91,1,false);
    for(let a=u+28,i=0;a<u+w-21;a+=36,i++){
      const p=P(a,front+.6,z+34);
      kelp(g,p,19+i%4*8, [0x4f847f,0x6e9a85,0x74788a][i%3]);
      g.circle(p.x+10,p.y-34-i%3*5,2.4).stroke({ ...fine,color:pale });
    }
    if(w>210&&kind!=='jelly') {
      creature(g,P(u+w*.49,front+.8,z+h*.57),Math.min(1.95,w/205),
        kind,kind==='ray'?0x759fa5:0xacc5ca,kind==='whale');
    }
    for(let i=0;i<Math.min(8,Math.floor(w/47));i++){
      const a=u+30+i*47;
      creature(g,P(a,front+1,z+62+i%3*20),kind==='jelly'?.47:.37+i%3*.05,
        kind==='jelly'?'jelly':'fish',[0xe8b47d,0xbeb1c8,0xa5cecb,0xc99a86][i%4],i%2===0);
    }
    for(const a of [u+w*.27,u+w*.64]){
      line(g,P(a,front+1.3,z+h-18),P(a-51,front+1.3,z+58),0xb6d6d5,3);
      line(g,P(a-8,front+1.3,z+h-21),P(a-31,front+1.3,z+72),0xb6d6d5,1.4);
    }
    box(g,u-3,v-3,w+6,d+6,8,teal,z+h-5);
    const rim=fractured?0xf4d597:ivory;
    wallQuad(g,'A',v+d+3.5,u+13,u+w-13,z+h-1,z+h+23,rim);
    if(fractured){
      const hub=P(u+w*.74,front+1.8,z+h*.50);
      for(const [dx,dy] of [[-48,-23],[35,-38],[37,19],[7,49],[-37,27]]){
        g.moveTo(hub.x,hub.y).lineTo(hub.x+dx*.51+3,hub.y+dy*.39-4).lineTo(hub.x+dx,hub.y+dy)
          .stroke({ ...ink,color:0xe1f3eb,width:2.6 });
      }
      splash(g,{x:hub.x+7,y:hub.y+4},77,76,0xb1d6db);
    }
  });
  wallLabel(ctx.overlay,caption,'A',v+d+4,u+13,u+w-13,z+h+11,25,navy);
}

export function tidePool(ctx:PaintCtx,u:number,v:number,ru:number,rv:number,z0=0) {
  ctx.fixture(ellipseFootprint(u,v,ru,rv),g=>{
    const ring=(factor:number,z:number)=>Array.from({length:48},(_,i)=>{
      const a=(i/48-.125)*Math.PI*2;
      return P(u+ru*Math.cos(a)*factor,v+rv*Math.sin(a)*factor,z+z0);
    });
    const rim=ring(1,61), base=ring(1,0);
    g.poly([...rim.slice(0,25),...base.slice(0,25).reverse()].flatMap(p=>[p.x,p.y])).fill(teal).stroke(ink);
    g.poly(rim.flatMap(p=>[p.x,p.y])).fill(0xc6d8cb).stroke(ink);
    const inner=ring(.925,54).flatMap(p=>[p.x,p.y]);
    g.poly(inner).fill(0x7bb9c4).stroke({ ...ink,color:0x4f7a89 });
    const lip=ring(1,58), skirt=ring(1,7);
    for(const i of [3,8,15,21]){
      const a=lip[i],b=lip[i+4],q=skirt[i+3];
      g.moveTo(a.x,a.y).quadraticCurveTo((a.x+b.x)/2,b.y+3,b.x,b.y)
        .quadraticCurveTo(b.x+1,q.y-13,q.x+11,q.y)
        .quadraticCurveTo(q.x-17,q.y+12,a.x-2,a.y+13).closePath()
        .fill({color:0x8dc8d7,alpha:.89}).stroke({ ...fine,color:pale,width:1.9 });
      lineInWater(g,{x:a.x+5,y:a.y+6},{x:q.x+5,y:q.y-3},4,0xd5e8e2,2.2);
    }
    for(let i=0;i<19;i++){
      const a=i*Math.PI*.38, r=.5+i%3*.10;
      const x=u+ru*r*Math.cos(a), y=v+rv*r*Math.sin(a);
      const p=P(x,y,54+z0);
      lineInWater(g,{x:p.x-15,y:p.y},{x:p.x+20,y:p.y+2},3);
      if(i%3===0) starfish(g,x,y,55+z0,12,i%2?salmon:gold);
      else if(i%3===1) creature(g,p,.45,'fish',i%2?gold:salmon,i%2===0);
      else kelp(g,p,18,0x598b80);
    }
    creature(g,P(u-20,v+9,55+z0),.93,'ray',0x749ca4,true);
    for (const [a,b,w] of [[-83,-14,61],[19,-49,99],[-75,53,72],[60,34,79]]){
      const p=P(u+a,v+b,55+z0);
      lineInWater(g,{x:p.x-w/2,y:p.y},{x:p.x+w/2,y:p.y+3},8,0xcae3df,2.4);
      lineInWater(g,{x:p.x-w/3,y:p.y+11},{x:p.x+w/3,y:p.y+13},5,0x93d0d7,2);
    }
    splash(g,P(u+ru*.67,v+rv*.55,59+z0),64,78);
    splash(g,P(u-ru*.48,v+rv*.76,57+z0),-56,68);
  });
}

export function paintPenguin(g:Graphics,u:number,v:number,z=0,left=false,sliding=false){
    const p=P(u,v,z),f=left?-1:1;
    const b=sliding?.5:1;
    g.ellipse(p.x+4,p.y,17,5).fill({color:navy,alpha:.18});
    g.ellipse(p.x+f*8,p.y-2,9,3).fill(gold).stroke(fine);
    g.ellipse(p.x-f*6,p.y-1,9,3).fill(gold).stroke(fine);
    g.ellipse(p.x-3*f,p.y-22*b,sliding?22:15,19*b).fill(0x344952).stroke(ink);
    g.ellipse(p.x+2*f,p.y-20*b,sliding?19:10,16*b).fill(ivory).stroke(fine);
    g.ellipse(p.x+6*f,p.y-39*b,11,11).fill(0x344952).stroke(ink);
    g.ellipse(p.x-10*f,p.y-24*b,5,11*b).fill(0x41575e).stroke(fine);
    g.poly([p.x+f*14,p.y-39*b,p.x+f*25,p.y-34*b,p.x+f*13,p.y-33*b])
      .fill(gold).stroke(fine);
    g.circle(p.x+f*11,p.y-41*b,2.8).fill(ivory);
    g.circle(p.x+f*12,p.y-41*b,1.4).fill(navy);
    if(sliding) lineInWater(g,{x:p.x-27*f,y:p.y+2},{x:p.x-49*f,y:p.y-1},5);
}

export function penguin(ctx:PaintCtx,u:number,v:number,z=0,left=false,sliding=false){
  const draw=(g:Graphics)=>paintPenguin(g,u,v,z,left,sliding);
  if(z>0) ctx.prop(u+v,draw);
  else ctx.fixture(ellipseFootprint(u,v,17,16),draw);
}

export function pail(g:Graphics,u:number,v:number,color=salmon,z=0){
  drum(g,u,v,12,17,color,z);
  drum(g,u,v,9,1,water,z+17);
  const p=P(u,v,z+16);
  g.moveTo(p.x-10,p.y+1).quadraticCurveTo(p.x,p.y-30,p.x+10,p.y+1).stroke({ ...fine,color:navy,width:2 });
}
