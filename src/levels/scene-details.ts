import type { Graphics } from 'pixi.js';
import { P, depth, shade, wallQuad } from '../engine/iso';
import { rectangleFootprint } from '../engine/spatial';
import type { CharacterExpression, CrowdDirector, PoseKind } from '../engine/characters/director';
import { box, ivory, line, plane } from './iso-fittings';
import type { FloorPt, PaintCtx, Rect, SceneBlueprint } from './schema';

export function tiledDeck(g:Graphics,r:Rect,z:number,color:number,step=55) {
  const {u0,v0,u1,v1}=r;
  plane(g,[{u:u0,v:v0,z},{u:u1,v:v0,z},{u:u1,v:v1,z},{u:u0,v:v1,z}],color);
  for(let u=u0+step;u<u1-4;u+=step){
    line(g,P(u,v0+2,z+.5),P(u,v1-2,z+.5),shade(color,.78));
    for(let v=v0+step+Math.floor(u/step)%2*step/2;v<v1-3;v+=step)
      line(g,P(u-step+2,v,z+.5),P(u,v,z+.5),shade(color,.80));
  }
}

export function panelWall(g:Graphics,axis:'A'|'B',at:number,from:number,to:number,z:number,h:number,face:number,trim:number) {
  wallQuad(g,axis,at,from,to,z,z+h,face);
  wallQuad(g,axis,at+.25,from,to,z+2,z+31,trim,1,false);
  wallQuad(g,axis,at+.5,from,to,z+h-6,z+h+2,ivory,1,false);
  for(let a=from+39;a<to-12;a+=40) wallQuad(g,axis,at+.6,a,a+1.5,z+4,z+28,shade(trim,.75),1,false);
}

export function setActor(ctx:PaintCtx,u:number,v:number,z:number,want:Parameters<CrowdDirector['next']>[2],clearance=38) {
  const p=P(u,v,z);
  if(p.x<24||p.x>ctx.W-24||p.y<120||p.y>ctx.H-15||!ctx.clear(p.x,p.y-44,clearance))return;
  if(z===0){
    if(ctx.isWalkable(u,v))ctx.crowdChar(p.x,p.y,want);
  }else{
    ctx.supportedChar(p.x,p.y,{...ctx.director.next(p.x,p.y,want),noShadow:true},depth(u,v));
  }
}

type CastBand = readonly [u0:number,v0:number,u1:number,v1:number,cols:number,rows:number,z:number,poses:PoseKind[]];
export function distributeCast(ctx:PaintCtx,bands:readonly CastBand[],
  moods:readonly CharacterExpression[]=['focused','stressed','annoyed','detached','neutral']) {
  const slots=bands.map(([a,b,c,d,cols,rows,z,poses])=>Array.from({length:cols*rows},(_,i)=>({
    u:a+(c-a)*(i%cols+.2+ctx.r()*.6)/cols,v:b+(d-b)*(Math.floor(i/cols)+.2+ctx.r()*.6)/rows,z,
    want:{poses:[poses[Math.floor(ctx.r()*poses.length)]],expression:moods[Math.floor(ctx.r()*moods.length)]},
  })));
  for(let i=0;i<Math.max(...slots.map(row=>row.length));i++)for(const row of slots){
    const p=row[i];
    if(p&&ctx.isWalkable(p.u,p.v))setActor(ctx,p.u,p.v,p.z,p.want);
  }
}

type ThreeSpots = readonly [FloorPt,FloorPt,FloorPt];
export function supportedHunt(id:string,anchor:FloorPt,first:ThreeSpots,second:ThreeSpots,color:number):Pick<SceneBlueprint,'targetPlacement'|'bakedOccluder'|'visuals'> {
  const cover={u0:anchor.u-11,v0:anchor.v+21,u1:anchor.u+29,v1:anchor.v+48};
  const z=(anchor.z??31)-31;
  return {
    targetPlacement:{primary:anchor,alternateSpots:second,decoys:{},bonus:Object.fromEntries(first.map((p,i)=>[id+'-bird-'+(i+1),p]))},
    bakedOccluder:{footprint:rectangleFootprint(cover),depth:depth(cover.u0,cover.v1)},
    visuals:{drawDecoy(){},drawBonus(){},drawOccluder(g){
      box(g,cover.u0,cover.v0,40,27,36,color,z);
      wallQuad(g,'B',cover.u1+.5,cover.v0+5,cover.v1-5,z+11,z+22,ivory);
      line(g,P(cover.u1+1,cover.v0+9,z+16),P(cover.u1+1,cover.v1-9,z+16),shade(color,.65));
    }},
  };
}
