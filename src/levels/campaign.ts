import { Graphics } from 'pixi.js';
import { label, pick } from '../engine/common';
import { INK, INNER, LW, P, isoBox, isoCylinder, isoFloor, lit, shade, shadowOval, unproject, wallQuad } from '../engine/iso';
import { floorBoundary, rectangleFootprint } from '../engine/spatial';
import type { LevelSchema } from '../types/level';
import { VENUES, type CampaignVenue } from './campaign-data';
import { fixtureDimensions, paintFixture } from './campaign-fixtures';
import type { FloorZone, PaintCtx, SceneBlueprint } from './schema';
import { wallLabel } from './signs';

const world = { width: 4096, height: 2732 };
const cream = 0xf5ead1, warmInk = 0x332720;
const line = { color: INK, width: LW, join: 'round', cap: 'round' } as const;
const detail = { ...line, width: INNER };

export const campaignLevels = VENUES.map<LevelSchema>(venue => ({
  id: 'level-' + venue.key,
  theme: venue.key,
  name: venue.name,
  blurb: venue.blurb,
  world: venue.smallCast ? { width: 3200, height: 2050 } : world,
  previewFocus: venue.preview,
  parSeconds: 95 + (venue.slot % 5) * 5,
  layers: [{ id: 'base', kind: 'base' }],
  primary: { id:'flying-fck', name:'The Flying F*ck', artwork:'pigeon-' + venue.key + '.svg',
    hitbox: { x: 0, y: 0, radius: 34 } },
  bonus: venue.birds.map((name, i) => ({
    name,
    id: venue.key + '-bird-' + (i + 1),
    artwork: 'bird-' + venue.key + '-' + (i + 1) + '.svg',
    artWidth: [52,57,46][i],
    hitbox: { x: 0, y: 0, radius: 24 },
  })),
  decoys: [],
  roasts: [...venue.roasts],
}));

function floors(venue: CampaignVenue): FloorZone[] {
  const [base, light, , accent, second] = venue.palette;
  const zones: FloorZone[] = venue.fixtures.slice(0,4).map(([,x,y], i) => {
    const {u,v} = unproject(x,y);
    const local = i % 2 ? second : accent;
    return {
      rect: {u0:u-280,v0:v-215,u1:u+375,v1:v+240},
      shape: [{x:x-440,y:y-180},{x:x+240,y:y-210},{x:x+485,y:y+35},{x:x+120,y:y+215},{x:x-345,y:y+126}],
      tile: i % 2 ? 'checker' : 'rug',
      tileSize: i % 2 ? 96 : 80,
      colors: [shade(local,1.12),shade(local,1.29)],
      accent: shade(local,1.53),
    };
  });
  return [...zones, {tile: venue.open ? 'tufts' : venue.smallCast ? 'plain' : 'checker', colors: [base,light], tileSize: 90}];
}

function paintBackdrop(ctx: PaintCtx, venue: CampaignVenue) {
  const g = ctx.backdrop.addChild(new Graphics());
  const [,light,wall,accent] = venue.palette;
  g.rect(0,0,ctx.W,ctx.H).fill(shade(wall,0.74));
  if (venue.open) return;
  for (let x=0;x<ctx.W;x+=105) {
    const peak=45+Math.sin(x*0.025)*(venue.slot%3)*20;
    for (let tier=0;tier<3;tier++) {
      const height = peak+(1+Math.cos(x+tier*3))*26+68*(3-tier);
      g.rect(x+tier*12,380-height,93,height).fill(shade(tier%2?accent:wall,0.72+tier*0.1)).stroke(detail);
      for(let i=0;i<3;i++) g.rect(x+tier*12+17+i*21,400-height,8,28).fill(light);
    }
  }
}

function trimRooms(ctx: PaintCtx, venue: CampaignVenue) {
  const [,light,wall,accent,second] = venue.palette;
  const g = ctx.ground.addChild(new Graphics());
  if (!venue.open) {
    for(const plane of ['A','B'] as const) {
      for (let along=180;along<4010;along+=295) {
        const isWindow = (Math.floor(along/295)+venue.slot)%3!==0;
        wallQuad(g,plane,60,along,along+209,129,318,isWindow ? shade(light,1.03) : accent);
        if(isWindow) {
          wallQuad(g,plane,60,along+8,along+201,138,308,shade(wall,0.9));
          for(const quarter of [51,103,156]) wallQuad(g,plane,60,along+quarter,along+quarter+4,138,308,light,1,false);
          wallQuad(g,plane,60,along+8,along+201,205,211,light,1,false);
        } else {
          for(let i=0;i<4;i++) wallQuad(g,plane,60,along+13+i*45,along+48+i*45,144,183+i*24, i%2?cream:second,1,false);
          wallQuad(g,plane,60,along+17,along+187,263,276,cream,1,false);
        }
      }
    }
  } else if (venue.key === 'rail') {
    for(const v of [525,620,715]) {
      isoFloor(g,110,v,3800,18,0xe5bf67);
      for(let u=130;u<3800;u+=72) isoFloor(g,u,v-36,23,90,0x5c5d5e,0.8,false);
    }
  } else {
    for (let i=0;i<28;i++) {
      const x=80+ctx.r()*3940,y=260+ctx.r()*2300;
      g.ellipse(x,y,34+ctx.r()*80,7+ctx.r()*20).fill(shade(light,0.85)).stroke(detail);
      g.moveTo(x-18,y).quadraticCurveTo(x,y-6,x+17,y-2).stroke({...detail,color:cream});
    }
  }
  for(const [x,y] of venue.jokes) {
    const {u,v}=unproject(x,y);
    ctx.reserveCrowdSpace(rectangleFootprint({u0:u-112,v0:v-112,u1:u+112,v1:v+112}));
  }
}

/** Output solid furniture early so procedural clutter and passers-by have its footprint. */
function furniture(ctx: PaintCtx, venue: CampaignVenue) {
  const [,,,accent,second] = venue.palette;
  for (const [index,[kind,x,y,caption,scale=1]] of venue.fixtures.entries()) {
    const [width,length,height] = fixtureDimensions[kind];
    const {u,v} = unproject(x,y);
    const u0 = u - width*scale/2, v0 = v - length*scale/2;
    const w = width*scale, d = length*scale;
    const color = index % 3 === 0 ? accent : index % 3 === 1 ? shade(accent,1.13) : shade(second,0.83);
    if (!caption) {
      ctx.fixture({u0,v0,u1:u0+w,v1:v0+d},g => {
        shadowOval(g,x,y+16,w*0.62);
        paintFixture(g,kind,u0,v0,scale,color,second);
      });
      continue;
    }
    const signWidth = Math.min(w-10, Math.max(125,caption.length*14));
    const signStart = u - signWidth/2, signEnd = u + signWidth/2;
    const z = height*scale+47, signFace = v0+d-13;
    ctx.fixture({u0,v0,u1:u0+w,v1:v0+d},g => {
      const p = P(u,v);
      shadowOval(g,p.x,p.y+16,w*0.62);
      paintFixture(g,kind,u0,v0,scale,color,second);
      const support = height*scale;
      for (const leg of [signStart+14,signEnd-22]) isoBox(g,leg,signFace-13,7,8,34,lit(warmInk),support);
      isoBox(g,signStart,signFace-13,signWidth,13,30,lit(cream),z-15);
      wallQuad(g,'A',signFace,signStart+6,signEnd-6,z-11,z+11,cream,1,false);
    });
    wallLabel(ctx.overlay,caption,'A',signFace,signStart,signEnd,z,16,warmInk);
  }
  // Give alternate hiding spots the same scenery whether or not a bird uses them.
  for (const [i,[x,y]] of (venue.alternateSpots ?? []).entries()) {
    const kind = venue.smallCast ? 'playroom' : venue.open ? 'barrier' : 'moving-crates';
    const [w,d] = fixtureDimensions[kind];
    const scale = 0.27;
    for (const direction of [i % 2 ? -1 : 1, i % 2 ? 1 : -1]) {
      const p = unproject(x + direction * 71, y + 34);
      const shape = { u0:p.u-w*scale/2,v0:p.v-d*scale/2,u1:p.u+w*scale/2,v1:p.v+d*scale/2 };
      if (ctx.floorProp(shape,g => paintFixture(g,kind,shape.u0,shape.v0,scale,accent,second))) break;
    }
  }
  // Each room repeats a few useful objects from its own venue family around the perimeter.
  const sideKind = venue.fixtures[venue.fixtures.length-1][0];
  const [w,d] = fixtureDimensions[sideKind];
  for(const [x,y,angle] of [[570,1430,0],[3490,1520,1],[1000,2350,2],[3300,2350,3],[2060,2550,4]]) {
    const {u,v} = unproject(x,y);
    const scale = 0.58+angle*0.035;
    const shape = {u0:u-w*scale/2,v0:v-d*scale/2,u1:u+w*scale/2,v1:v+d*scale/2};
    if (!venue.smallCast && ctx.clear(x,y-30,95)) ctx.floorProp(shape,g => paintFixture(g,sideKind,shape.u0,shape.v0,scale,accent,second));
  }
  // Portable equipment, low bags, sample boxes and bins follow the scene's palette.
  for(let placed=0, attempt=0;!venue.smallCast&&placed<84&&attempt<780;attempt++) {
    const x=110+ctx.r()*(ctx.W-220),y=460+ctx.r()*(ctx.H-545);
    if(!ctx.clear(x,y-36,87) || ctx.nearWalkway(x,y,100)) continue;
    const q=unproject(x,y);
    const h=23+ctx.r()*36, size=25+ctx.r()*34, color=pick(ctx.r,venue.palette);
    const round = placed%4===0;
    if(ctx.floorProp({u0:q.u-size/2,v0:q.v-size/2,u1:q.u+size/2,v1:q.v+size/2},g=>{
      if(round) {
        isoCylinder(g,q.u,q.v,size*0.45,h,lit(color));
        isoCylinder(g,q.u,q.v,size*0.36,3,lit(cream),h);
      } else {
        isoBox(g,q.u-size/2,q.v-size/2,size,size,h,lit(color));
        isoBox(g,q.u-4,q.v-size/2,size*0.15,size,2,lit(cream),h);
        wallQuad(g,'A',q.v+size/2,q.u-7,q.u+10,9,15,cream,1,false);
      }
    })) placed++;
  }
}

function drawJoke(g: Graphics, x: number, y: number, object: CampaignVenue['jokes'][number][2]) {
  switch(object) {
    case 'receipt':
      g.poly([x-18,y-30,x+16,y-37,x+20,y+20,x-14,y+26]).fill(cream).stroke(line);
      for(let i=0;i<5;i++) g.moveTo(x-10,y-22+i*8).lineTo(x+8-i%2*4,y-25+i*8).stroke(detail);
      break;
    case 'mug':
      g.roundRect(x-20,y-20,37,30,7).fill(0xc98267).stroke(line);
      g.ellipse(x-1,y-20,18,6).fill(0x634736).stroke(detail);
      g.arc(x+16,y-5,11,-Math.PI/2,Math.PI/2).stroke(line);
      break;
    case 'heart':
      g.moveTo(x,y+12).bezierCurveTo(x-44,y-14,x-20,y-42,x,y-22)
        .bezierCurveTo(x+20,y-42,x+44,y-16,x,y+12).fill(0xc45e72).stroke(line);
      break;
    case 'tie':
      g.poly([x-6,y-29,x+8,y-30,x+6,y-20,x+15,y+9,x+1,y+21,x-11,y+9,x-4,y-19]).fill(0xbb6572).stroke(line);
      for(let i=0;i<3;i++) g.moveTo(x-5,y-15+i*9).lineTo(x+7,y-18+i*9).stroke(detail);
      break;
    case 'phone':
      g.roundRect(x-13,y-31,27,49,4).fill(0x83a2aa).stroke(line).rect(x-7,y-24,15,27).fill(cream).stroke(detail);
      break;
    case 'sock':
      g.poly([x-10,y-27,x+9,y-26,x+7,y-4,x+25,y+4,x+22,y+16,x-10,y+12]).fill(0xbc6a75).stroke(line);
      g.moveTo(x-9,y-20).lineTo(x+8,y-19).stroke(detail);
      break;
    case 'ring':
      g.ellipse(x,y,22,15).stroke({...line,color:0xcd9845,width:6});
      g.poly([x-13,y-11,x-8,y-25,x+6,y-26,x+11,y-13,x,y-9]).fill(0xa1c6c0).stroke(line);
      break;
    case 'box':
      g.poly([x-20,y-12,x+5,y-24,x+26,y-13,x+3,y]).fill(0xc39a6a).stroke(line);
      g.poly([x-20,y-12,x+3,y,x+3,y+20,x-20,y+9]).fill(0xb5845c).stroke(line);
      g.poly([x+3,y,x+26,y-13,x+26,y+7,x+3,y+20]).fill(0x936846).stroke(line);
      break;
  }
}

function vignettes(ctx: PaintCtx, venue: CampaignVenue) {
  for(const [i,[x,y,object,punchline]] of venue.jokes.entries()) {
    const { u,v } = unproject(x,y);
    const rack = {u0:u-45,v0:v-34,u1:u+45,v1:v+34};
    ctx.fixture(rack,g => {
      if (venue.smallCast) {
        for (const u of [rack.u0+6,rack.u1-15]) for (const v of [rack.v0+4,rack.v1-13]) {
          isoBox(g,u,v,9,9,58,lit(venue.palette[3]));
        }
        isoBox(g,rack.u0,rack.v0,90,68,8,lit(0xad825b),58);
      } else isoBox(g,rack.u0,rack.v0,90,68,66,lit(venue.palette[3]));
      const top = P(u,v,65);
      drawJoke(g,top.x,top.y-5,object);
    });
    ctx.crowdChar(x-110,y-15,{ poses:['gesture'],modes:['F','P'],archetype:'average', expression:'surprised', gaze:'down', flip:true });
    ctx.crowdChar(x+112,y+18,{ poses:['lean','stand'],modes:['F','P'],archetype:'average', expression:venue.smallCast ? 'detached' : 'amused', gaze:'back', flip:false });
    if (!venue.smallCast && i!==1) ctx.crowdChar(x+132,y-56,{ poses:['stand'],modes:['B','P'],archetype:'elderly', expression:'focused', gaze:'down' });
    const caption = unproject(x,y+39);
    const text = label(punchline,x,y+43,14,warmInk,ctx.overlay);
    text.style.stroke = {color:cream,width:5};
    // A low label is a ground decal. Its light backing stays inside the scene reserved for the joke.
    ctx.prop(caption.u+caption.v,g => g.roundRect(x-text.width/2-8,y+30,text.width+16,26,5).fill(cream).stroke(detail));
  }
}

export function campaignBlueprint(venue: CampaignVenue): SceneBlueprint {
  const [,light,wall,accent,second] = venue.palette;
  const dimensions = venue.smallCast ? { width:3200,height:2050 } : world;
  const targetPlacement = venue.targets.map(([x,y]) => unproject(x,y));
  const [targetX, targetY] = venue.targets[0];
  const hidingProp = unproject(targetX-21,targetY+25);
  const bow = (venue.slot%4-1.5)*360;
  const right = venue.slot%2===0;
  return {
    id:venue.key, biome:venue.key, environmentMode:venue.open?'open':'walled',
    style:{}, world:dimensions, walkablePolygon:floorBoundary(dimensions.width,dimensions.height,venue.open?undefined:60),
    shadowTint:(x,y) => (x+y*0.5)>2500 ? light : venue.palette[0],
    targetTint: venue.slot%3===0 ? 0xe9f2ed : venue.slot%3===1 ? 0xfff2e0 : 0xf4eaf3,
    backdrop:ctx=>paintBackdrop(ctx,venue), decor:ctx=>trimRooms(ctx,venue), floorZones:floors(venue),
    walls:venue.open ? undefined : (['A','B'] as const).map(plane=>({
      plane,at:60,from:60,to:4150,height:390,face:wall,trim:accent,
      wainscot:{color:shade(accent,0.93),height:105},cap:true,
    })),
    walkwaySpline:venue.smallCast ? undefined : {
      points:[{x:right?290:3750,y:2280},{x:1550+bow,y:1970},{x:2750-bow,y:950},{x:right?3450:550,y:1140}],
      walkers:82,decoration:venue.open?'footprints':'arrows',arrowColors:[cream,second],clearance:100,
    },
    densityWall:64, landmarks:[], props:[ctx=>furniture(ctx,venue),ctx=>{
      vignettes(ctx,venue);
      if (venue.smallCast) {
        for (const [i,[x,y]] of [[1500,1190],[2210,1430],[2660,1455],[1750,1890]].entries()) {
          ctx.crowdChar(x,y,{archetype:i===3 ? 'elderly' : 'child',poses:[i%2 ? 'gesture' : 'carry'],
            modes:i%2 ? ['F','P'] : ['B','P'], expression:i===3 ? 'detached' : 'surprised',flip:i%2===0});
        }
      }
    }],
    camouflageCount: venue.smallCast ? 12 : undefined,
    crowdIntensity: venue.smallCast ? 0 : venue.crowdIntensity,
    crowdConfig:{minPerSector: venue.smallCast ? 0 : venue.slot >= 21 ? 1 : undefined,
      maxCharacters: venue.smallCast ? 12 : venue.slot >= 21 ? 245 : undefined,
      archetypeWeights:{average:6,stocky:2,tall_lanky:1,elderly:1},
      heldProps:venue.key==='brunch'||venue.key==='rail'?['coffee','phone']:['carry','phone'],
      facing:{F:0.5,B:0.33,P:0.17}},
    queues:venue.fixtures.slice(0,3).map(([,x,y],i)=>({
      ...unproject(x+80,y+160),du:i%2 ? -36 : 28,dv:i%2 ? 27 : 19,n:10+i*3,
    })),
    rings:venue.fixtures.slice(3,5).map(([,x,y])=>({centre:unproject(x,y+54),count:32,rmin:130,rmax:275})),
    microStories:[
      {id:'explain',members:[{du:0,dv:0,pose:'gesture'},{du:43,dv:19,pose:'stand'},{du:70,dv:-20,pose:'lean'}]},
      {id:'passing',members:[{du:0,dv:0,pose:'walkAway'},{du:35,dv:-19,pose:'carry'},{du:-44,dv:21,pose:'phone'}]},
    ],
    microStoryCount:22,clusters:{count:26,per:6},strays:290,
    targetPlacement:{
      primary:targetPlacement[0],
      bonus:Object.fromEntries(targetPlacement.slice(1).map((p,i)=>[venue.key+'-bird-'+(i+1),p])),
      alternateSpots: venue.alternateSpots?.map(([x,y]) => unproject(x,y)),
      decoys:{},
    },
    bakedOccluder:{
      footprint:rectangleFootprint({u0:hidingProp.u-15,v0:hidingProp.v-13,u1:hidingProp.u+15,v1:hidingProp.v+13}),
      depth:hidingProp.u+hidingProp.v,
      paintShadow:g=>shadowOval(g,targetX-21,targetY+26,21),
    },
    visuals:{
      drawDecoy() {}, drawBonus(_id,g) {g.circle(0,0,12).fill(accent).stroke(line);},
      drawOccluder(g,x,y) {
        const p=unproject(x+57,y-9);
        isoBox(g,p.u-15,p.v-13,30,26,14,lit(second));
      },
    },
  };
}
