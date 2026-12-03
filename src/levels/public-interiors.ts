import { Graphics } from 'pixi.js';
import { P, depth, shade, wallQuad } from '../engine/iso';
import { rectangleFootprint } from '../engine/spatial';
import { box, line, navy, plane, rails } from './iso-fittings';
import { panelWall } from './scene-details';
import { wallLabel } from './signs';
import type { PaintCtx, Rect } from './schema';

export function facade(ctx:PaintCtx,axis:'A'|'B',at:number,from:number,to:number,z:number,h:number,c:number) {
  const rect=axis==='A'?{u0:from,v0:at-3,u1:to,v1:at+5}:{u0:at-3,v0:from,u1:at+5,v1:to};
  ctx.structure(rect,axis==='A'?'u':'v',(g,s)=>panelWall(g,axis,at,s.from,s.to,z,h,c,shade(c,.77)));
}

export function labelOnWall(ctx:PaintCtx,title:string,axis:'A'|'B',at:number,start:number,end:number,z:number) {
  const plate=ctx.overlay.addChild(new Graphics());
  wallQuad(plate,axis,at+.6,start,end,z-14,z+14,0xe8d896);
  wallLabel(ctx.overlay,title,axis,at+1,start,end,z,22,navy);
}

export function raisedDeck(ctx:PaintCtx,r:Rect,z:number,color:number,drawOrder:number) {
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

export function balconyRail(ctx:PaintCtx,v:number,from:number,to:number,z:number) {
  ctx.structure({u0:from,v0:v,u1:to,v1:v+5},'u',(g,s)=>rails(g,s.from,v,s.to,v,z,45,0x6b8891));
}

export function stairs(ctx:PaintCtx,u:number,v:number,w:number,run:number,z:number,low:number,steps:number) {
  ctx.obstacle(rectangleFootprint({u0:u,v0:v,u1:u+w,v1:v+run}));
  ctx.prop(depth(u+w*.42,v-9),g=>{
    for(let i=0;i<steps;i++){
      const s=v+i*run/steps, end=s+run/steps;
      const height=z-(z-low)*i/steps;
      box(g,u,s,w,end-s,height-low,0x687f91,low);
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
