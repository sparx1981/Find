import type { Graphics } from 'pixi.js';
import { label } from '../engine/common';
import { P, depth, shade, wallQuad } from '../engine/iso';
import { ellipseFootprint } from '../engine/spatial';
import { box, fine, gold, ink, ivory, line, navy } from './iso-fittings';
import type { PaintCtx, Pt } from './schema';

export const steel=0x778b98, teal=0x58878c, error=0xb94b58, mauve=0x927799;
const electric=0xe9bd60;

export function sparks(g:Graphics,p:Pt,scale=1){
  for(const [a,b] of [[-16,-21],[1,-29],[14,-22],[24,-9],[17,15],[-18,11]]){
    const x=p.x+a*scale,y=p.y+b*scale;
    line(g,{x:p.x+a*scale*.42,y:p.y+b*scale*.38},{x,y},electric,Math.max(1.1,2.4*scale));
    g.circle(x+a*scale*.19,y+b*scale*.17,1.4*scale).fill(0xf6dda0);
  }
  g.poly([p.x-4*scale,p.y+2*scale,p.x+2*scale,p.y-6*scale,p.x+6*scale,p.y+1*scale,
    p.x+2*scale,p.y+1*scale,p.x-3*scale,p.y+12*scale,p.x-1*scale,p.y+3*scale]).fill(electric);
}

export function spill(g:Graphics,u:number,v:number,z:number,w:number,h:number,coffee=false){
  const c=P(u,v,z),a=w/2,b=h/2;
  g.moveTo(c.x-a,c.y-b*.15)
    .bezierCurveTo(c.x-a*.98,c.y-b*1.02,c.x-a*.31,c.y-b*.74,c.x-a*.08,c.y-b*.63)
    .bezierCurveTo(c.x+a*.38,c.y-b*.91,c.x+a*1.05,c.y-b*.57,c.x+a,c.y+b*.12)
    .bezierCurveTo(c.x+a*.85,c.y+b,c.x-a*.79,c.y+b*.9,c.x-a,c.y-b*.15)
    .fill({color:coffee?0x9d6f55:0x85b7bd,alpha:.85}).stroke({ ...fine,color:coffee?0x8c6957:0x659ba4 });
  for(const [a0,b0,w0] of [[-.58,-.26,.5],[-.16,.49,.43],[.22,.03,.42]]){
    g.moveTo(c.x+a*a0,c.y+b*b0).quadraticCurveTo(c.x+a*(a0+w0/2),c.y+b*(b0-.2),c.x+a*(a0+w0),c.y+b*b0)
      .stroke({ ...fine,color:coffee?0xcc9f78:0xc2e1dc,width:1.6 });
  }
}

export function cords(g:Graphics,points:readonly Pt[],color=0x474955,width=6){
  const draw=()=>{
    g.moveTo(points[0].x,points[0].y);
    for(let i=1;i<points.length-1;i++){
      const a=points[i],b=points[i+1];
      g.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2);
    }
    const last=points[points.length-1];
    g.lineTo(last.x,last.y);
  };
  draw();g.stroke({ ...ink,width:width+2 });
  draw();g.stroke({ ...fine,color,width });
  draw();g.stroke({ ...fine,color:shade(color,1.32),width:1.3 });
}

export function screen(ctx:PaintCtx,u:number,v:number,z:number,w:number,h:number,title:string,tilt:number,bad=true){
  const c=P(u,v,z+h*.75);
  // Local graphics and type use the same rotation so both fall as a single object.
  const lean=-.29+tilt;
  const point=(x:number,y:number)=>({x:c.x+x*Math.cos(lean)-y*Math.sin(lean),y:c.y+x*Math.sin(lean)+y*Math.cos(lean)});
  const panel=(g:Graphics,x:number,y:number,a:number,b:number,color:number)=>{
    g.poly([point(x,y),point(x+a,y),point(x+a,y+b),point(x,y+b)].flatMap(p=>[p.x,p.y])).fill(color).stroke(fine);
  };
  ctx.prop(depth(u,v)+7,g=>{
    const foot=P(u,v,z),a=point(-w*.26,h*.43),b=point(w*.26,h*.43);
    line(g,foot,a,steel,6);line(g,foot,b,steel,6);
    panel(g,-w/2+6,-h/2-5,w,h,0x354753);
    panel(g,-w/2,-h/2,w,h,steel);
    panel(g,-w/2+7,-h/2+7,w-14,h-14,bad?0xa9cdd2:teal);
    for(const [i,y] of [-h*.32,-h*.24,h*.27,h*.35].entries()){
      panel(g,-w*.39+(i%2)*w*.13,y,w*(i%2?.57:.72),Math.max(1.8,h*.04),i%2?0xc9e1dc:teal);
    }
    panel(g,-w*.43,-h*.18,w*.86,h*.36,bad?0xc66972:0x538497);
    if(bad&&(w>115)){
      sparks(g,point(w*.48,-h*.49),.84);
      sparks(g,point(-w*.48,h*.51),.62);
    }
  });
  const caption=label(title,c.x,c.y,Math.min(21,h*.18),ivory,ctx.overlay);
  caption.rotation=lean;
  caption.scale.set(Math.min(1,(w*.8)/caption.width));
}

export function drone(ctx:PaintCtx,u:number,v:number,z:number,color=steel,broken=false){
  const p=P(u,v,z);
  ctx.prop(depth(u,v),g=>{
    const foot=P(u,v);
    if(z<145)g.ellipse(foot.x+12,foot.y+4,22,6).fill({color:navy,alpha:.12});
    const rotors=[[-26,-11],[23,-12],[-29,12],[28,11]];
    for(const [i,[x,y]] of rotors.entries()){
      line(g,p,{x:p.x+x,y:p.y+y},navy,5.8);
      line(g,p,{x:p.x+x,y:p.y+y},color,3.1);
      g.ellipse(p.x+x,p.y+y,13,5.3).fill({color:0xc2d8d6,alpha:.70}).stroke(fine);
      line(g,{x:p.x+x-8,y:p.y+y+2},{x:p.x+x+8,y:p.y+y-2},navy,1.7);
      g.circle(p.x+x,p.y+y,2.9).fill(i===1?error:ivory).stroke(fine);
    }
    g.ellipse(p.x,p.y,15,8.5).fill(color).stroke(ink);
    g.ellipse(p.x+1,p.y+5,7,5).fill(navy).stroke(fine);
    g.circle(p.x+3,p.y+5,2.8).fill(broken?error:0x96d0c7);
    if(broken){
      sparks(g,{x:p.x+25,y:p.y+10},.48);
      for(const [x,y,r] of [[-23,-19,7],[-34,-25,5],[-44,-29,3]])g.ellipse(p.x+x,p.y+y,r,r*.7).fill({color:steel,alpha:.51});
    }else{
      for(const [x,y] of [[-53,-14],[-57,-6],[-49,5]]){
        g.moveTo(p.x+x,p.y+y).quadraticCurveTo(p.x+x+8,p.y+y-4,p.x+x+18,p.y+y-3)
          .stroke({ ...fine,color:teal,alpha:.76 });
      }
    }
  });
}

export function robotDog(ctx:PaintCtx,u:number,v:number,z=0,left=false,sliding=false){
  const draw=(g:Graphics)=>{
    const p=P(u,v,z), s=left?-1:1, b=sliding?.65:1;
    g.ellipse(p.x+4,p.y+3,27,6).fill({color:navy,alpha:.19});
    for(const [i,[a,d]] of [[-16,-5],[15,-6],[-21,1],[22,3]].entries()){
      const knee={x:p.x+(a+(i%2?5:-3))*s,y:p.y-(12-i%2*3)*b+d};
      const foot={x:p.x+(a+(i%2?9:-8))*s,y:p.y+d};
      line(g,{x:p.x+a*s,y:p.y-25*b+d},knee,navy,7);
      line(g,knee,foot,navy,6);
      line(g,knee,foot,i%2?0x9eb0ad:steel,3);
      g.circle(knee.x,knee.y,3).fill(gold).stroke(fine);
    }
    g.ellipse(p.x,p.y-25*b,25,12*b).fill(steel).stroke(ink);
    g.ellipse(p.x-2*s,p.y-28*b,16,6*b).fill(0xc2d0cc).stroke(fine);
    g.ellipse(p.x+23*s,p.y-29*b,12,8).fill(mauve).stroke(fine);
    g.ellipse(p.x+26*s,p.y-29*b,4,3.5).fill(navy);
    g.circle(p.x+27*s,p.y-29*b,1.7).fill(error);
    line(g,{x:p.x-21*s,y:p.y-29*b},{x:p.x-32*s,y:p.y-41*b},navy,3);
  };
  if(z>0)ctx.prop(depth(u,v)+2,draw);
  else ctx.fixture(ellipseFootprint(u,v,25,15),draw);
}

export function giantRobot(ctx:PaintCtx,u:number,v:number,z:number,variant:number){
  const sign=variant?-1:1,body=variant?0x889b93:0xa3afb1, trim=variant?mauve:teal;
  ctx.fixture(ellipseFootprint(u,v,60,51),g=>{
    const p=P(u,v,z);
    const at=(x:number,y:number)=>({x:p.x+x*sign,y:p.y+y});
    const segment=(a:Pt,b:Pt,width:number,c:number)=>{
      line(g,a,b,navy,width+3);line(g,a,b,c,width);
      g.circle(b.x,b.y,width*.36).fill(shade(c,.80)).stroke(ink);
      g.circle(b.x,b.y,width*.15).fill(ivory);
    };
    g.ellipse(p.x+28,p.y+9,86,21).fill({color:navy,alpha:.19});
    for(const [i,[a,b]] of [[-37,-7],[37,16]].entries()){
      const foot=at(a,b),knee=at(a+12-i*26,b-77),hip=at(a*.5+6,-123);
      segment(hip,knee,30,shade(body,.88+i*.06));
      segment(knee,foot,24,body);
      g.ellipse(foot.x+9*sign,foot.y,30,11).fill(steel).stroke(ink);
      line(g,{x:foot.x-6,y:foot.y+4},{x:foot.x+22,y:foot.y+4},navy,2.6);
    }
    const torso=at(5,-149);
    const far=at(-53,-180),farElbow=at(-91,-201),farHand=at(-118,-171);
    segment(far,farElbow,27,shade(body,.80));
    segment(farElbow,farHand,21,body);
    g.ellipse(farHand.x,farHand.y,15,9).fill(trim).stroke(ink);
    g.poly([at(-46,-199),at(42,-210),at(63,-152),at(27,-108),at(-48,-119)]
      .flatMap(q=>[q.x,q.y])).fill(body).stroke(ink);
    g.ellipse(torso.x,torso.y,38,24).fill(shade(body,.83)).stroke(ink);
    g.ellipse(torso.x,torso.y,26,16).fill(trim).stroke(fine);
    for(const [i,x] of [-13,0,13].entries())g.circle(torso.x+x,torso.y,3.8).fill(i===1?electric:error).stroke(fine);
    const neck=at(13,-214);
    g.ellipse(neck.x,neck.y,15,17).fill(steel).stroke(ink);
    const head=at(21,-242);
    g.ellipse(head.x,head.y,46,34).fill(body).stroke(ink);
    g.ellipse(head.x+7*sign,head.y-3,34,18).fill(navy).stroke(fine);
    for(const a of [-9,18]){
      g.circle(head.x+a*sign,head.y-4,6).fill(electric);
      g.circle(head.x+a*sign,head.y-4,2.7).fill(error);
    }
    segment(at(51,-189),at(96,-154),31,body);
    segment(at(96,-154),at(138,-180),24,shade(body,.94));
    const hand=at(143,-179);
    g.ellipse(hand.x,hand.y,18,11).fill(trim).stroke(ink);
    for(const d of [-10,-4,3])line(g,hand,at(158,-179+d),navy,4);
    for(const [x,y] of [[146,-221],[157,-211],[166,-201]]) {
      const where=at(x,y);
      g.moveTo(where.x,where.y).quadraticCurveTo(where.x+sign*8,where.y+9,where.x+sign*12,where.y+22)
        .stroke({ ...fine,color:teal,width:2.3 });
    }
    sparks(g,at(86,-178),.9);
    sparks(g,at(55,-253),.73);
  });
}

export function server(ctx:PaintCtx,u:number,v:number,z:number,smoking:boolean){
  const w=61,d=64,h=174;
  ctx.fixture({u0:u,v0:v,u1:u+w,v1:v+d},g=>{
    box(g,u,v,w,d,h,steel,z);
    wallQuad(g,'A',v+d+.6,u+5,u+w-5,z+8,z+h-7,0x4c5865);
    for(let a=18;a<h-7;a+=18){
      wallQuad(g,'A',v+d+1,u+8,u+w-8,z+a,z+a+10,0x687785,1,false);
      for(const b of [12,19,26,33])line(g,P(u+b,v+d+1.5,z+a+4),P(u+b+3,v+d+1.5,z+a+4),navy,1.45);
      const p=P(u+w-13,v+d+1.6,z+a+4);
      g.circle(p.x,p.y,2.1).fill(smoking?error:a%4?paleLed:gold);
    }
    if(smoking){
      const q=P(u+w*.66,v+d*.55,z+h);
      for(const [i,[x,y,r]] of [[-3,-9,15],[7,-26,19],[-7,-43,16],[-12,-57,13],[-20,-71,9]].entries()){
        g.ellipse(q.x+x,q.y+y,r,r*.65).fill({color:0x8c8e98,alpha:.72-i*.11}).stroke({ ...fine,alpha:.37 });
      }
      sparks(g,P(u+w-4,v+d+1,z+91),.70);
    }
  });
}

const paleLed=0xb7cc93;
