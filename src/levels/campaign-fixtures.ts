import type { Graphics } from 'pixi.js';
import { INK, INNER, LW, P, isoBox, isoCylinder, isoFloor, lit, shade, wallQuad } from '../engine/iso';
import { wallPlane } from '../engine/planes';
import type { FixtureKind } from './campaign-data';

const cream = 0xf4e8cc, dark = 0x373b40, glass = 0x9bbfc0, scarlet = 0xe63946;
const ink = { color: INK, width: LW, join: 'round', cap: 'round' } as const;
const detail = { ...ink, width: INNER };

export const fixtureDimensions: Record<FixtureKind, readonly [number, number, number]> = {
  electronics:[420,140,150], checkout:[254,132,88], cafe:[420,155,100], bistro:[170,130,76],
  wardrobe:[364,148,176], stage:[482,250,38], triage:[390,164,102], beds:[285,194,68],
  keynote:[390,158,188], bar:[342,145,110], washers:[420,132,168], laundry:[258,180,78],
  tank:[500,235,216], jellyfish:[188,188,184], cake:[190,188,155], banquet:[343,200,78],
  groceries:[434,159,150], freezer:[369,190,80], train:[620,192,170], ticket:[182,120,181],
  art:[371,110,190], sculpture:[192,172,158], gym:[373,227,148], weights:[294,148,105],
  car:[310,168,111], trestle:[290,160,87], ink:[230,180,157], flash:[305,116,168],
  shuttle:[435,230,172], airlock:[226,196,198],
  bunk:[255,162,156], playroom:[255,152,82], sofa:[235,133,100], 'kitchen-island':[263,146,96],
  learner:[290,156,115], papers:[285,170,100], 'removal-van':[376,179,158],
  'moving-crates':[216,164,93], ferry:[495,207,160], barrier:[250,88,81],
};

type Paint = (g: Graphics, accent: number, second: number) => void;

const box = (g: Graphics,u: number,v: number,w: number,d: number,h: number,color: number,z = 0) =>
  isoBox(g,u,v,w,d,h,lit(color),z);
const tube = (g: Graphics,u: number,v: number,r: number,h: number,color: number,z = 0,base = r) =>
  isoCylinder(g,u,v,r,h,lit(color),z,base);
const face = (g: Graphics, u: number, v: number, z: number, draw: () => void) => {
  g.context.save().transform(wallPlane('A',v,u,z));
  draw();
  g.context.restore();
};

function screen(g: Graphics,u: number,v: number,w: number,h: number,z: number,color: number) {
  box(g,u,v,w,12,h,dark,z);
  wallQuad(g,'A',v + 12,u + 5,u + w - 5,z + 6,z + h - 5,color);
  for (let j=0;j<3;j++) {
    wallQuad(g,'A',v + 12,u + 14,u + w - 14 - j*12,z + 13 + 9*j,z + 16 + 9*j,shade(color,1.22),0.65,false);
  }
}

function cupboard(g: Graphics,w: number,d: number,h: number,color: number, panels: number) {
  box(g,0,0,w,d,h,color);
  for(let i=0;i<panels;i++) {
    const start=i*w/panels;
    wallQuad(g,'A',d,start+5,start+w/panels-5,8,h-7,shade(color,0.9));
    wallQuad(g,'A',d,start+14,start+39,h-26,h-22,cream,1,false);
  }
}

function table(g: Graphics,w: number,d: number,h: number,color: number) {
  for(const u of [9,w-22]) for(const v of [8,d-21]) box(g,u,v,13,13,h - 10,dark);
  box(g,0,0,w,d,10,color,h - 10);
}

function crockery(g: Graphics,u: number,v: number,z: number,color: number) {
  const p=P(u,v,z);
  g.ellipse(p.x,p.y,16,8).fill(cream).stroke(detail);
  g.ellipse(p.x+1,p.y,7,4).fill(color).stroke(detail);
}

const painters: Record<FixtureKind, Paint> = {
  electronics(g,a,b) {
    cupboard(g,420,140,72,a,6);
    for(let i=0;i<5;i++) {
      box(g,17+81*i,38,63,64,5,dark,72);
      screen(g,11+81*i,29,73,66+i%2*14,77,[glass,b,0x687f98,0x7aa7a7,0xbf9b7a][i]);
    }
  },
  checkout(g,a,b) {
    cupboard(g,254,132,79,a,4);
    box(g,8,8,153,94,8,dark,79);
    box(g,174,15,62,75,5,cream,79);
    screen(g,179,36,45,45,84,glass);
    box(g,51,30,42,33,28,b,87);
  },
  cafe(g,a,b) {
    cupboard(g,420,155,94,a,7);
    box(g,0,0,420,155,6,cream,94);
    box(g,33,25,128,65,61,dark,100);
    box(g,42,33,111,12,42,shade(b,0.85),107);
    for (let i=0;i<3;i++) tube(g,54+i*34,62,9,18,cream,100);
    for (let i=0;i<8;i++) crockery(g,190+i*27,100-i%2*26,103,(i%2?b:0xbb884f));
  },
  bistro(g,a,b) {
    table(g,170,130,76,a);
    for(const [u,v] of [[28,30],[135,97],[53,98]]) {
      crockery(g,u,v,77,b);
      tube(g,u+5,v+3,5,5,v>70?0xc88b56:0x9b6552,79);
    }
    tube(g,88,60,11,21,cream,76);
    tube(g,88,60,6,3,0x805c51,95);
    tube(g,111,32,6,25,b,76);
    tube(g,126,30,6,20,0xd7b575,76);
    for(const [u,v] of [[17,66],[109,104],[133,57]]) {
      box(g,u,v,17,11,2,cream,76);
      box(g,u+4,v+5,14,2,2,dark,78);
    }
  },
  wardrobe(g,a,b) {
    box(g,0,0,364,148,14,dark);
    box(g,0,0,364,18,176,a,14);
    for (const u of [0,176,346]) box(g,u,0,18,148,176,a,14);
    box(g,0,0,364,148,12,a,190);
    box(g,15,35,330,6,6,cream,155);
    for(let i=0;i<10;i++) {
      const h=62+i%3*13;
      box(g,25+i*31,40,21,68,h,[a,b,cream,0xa45c73][i%4],148-h);
      wallQuad(g,'A',108,28+i*31,43+i*31,141-h,144-h,dark,0.8,false);
    }
  },
  stage(g,a,b) {
    box(g,0,0,482,250,38,a);
    for(let i=0;i<12;i++) wallQuad(g,'A',250,7+i*40,28+i*40,11,24,b,1,false);
    for(const u of [0,432]) {
      box(g,u,8,48,60,105,dark,38);
      face(g,u+24,68,94,()=>g.circle(0,0,15).fill(shade(dark,1.55)).stroke(detail)
        .circle(0,0,8).fill(dark).stroke(detail));
    }
    box(g,57,4,368,17,142,shade(a,0.78),38);
    for(let i=0;i<14;i++) box(g,65+25*i,23,15,10,132,i%2?a:shade(a,0.83),43);
    for (const u of [92,240,388]) tube(g,u,31,11,8,iColor(u,b),179);
  },
  triage(g,a,b) {
    cupboard(g,390,164,102,a,7);
    box(g,0,0,390,164,6,cream,102);
    for(let i=0;i<3;i++) {
      screen(g,18+i*122,26,75,42,108,glass);
      box(g,10+i*122,95,74,44,3,cream,108);
      for(let j=0;j<3;j++) box(g,16+i*122,102+j*9,44-j*8,2,1,b,111);
    }
  },
  beds(g,a,b) {
    for(let i=0;i<2;i++) {
      const u=i*147;
      for(const v of [12,164]) box(g,u+11,v,107,19,47,dark);
      box(g,u+2,5,128,181,19,cream,47);
      box(g,u+8,48,114,126,9,b,66);
      box(g,u+26,9,78,35,10,0xffffff,66);
      box(g,u+8,3,115,10,42,a,62);
    }
  },
  keynote(g,a,b) {
    box(g,0,0,390,158,28,a);
    screen(g,30,10,330,151,28,b);
    box(g,117,96,155,63,70,shade(a,0.82),28);
    box(g,105,86,179,77,8,cream,98);
    for(const u of [85,305]) tube(g,u,71,10,13,glass,28);
  },
  bar(g,a,b) {
    cupboard(g,342,145,99,a,6);
    box(g,0,0,342,145,11,cream,99);
    for(let i=0;i<8;i++) {
      tube(g,22+41*i,43+i%2*26,8,20+i%3*6,[a,b,glass,scarlet][i%4],110);
      tube(g,22+41*i,43+i%2*26,4,7,cream,130+i%3*6);
    }
  },
  washers(g,a,b) {
    for(let i=0;i<5;i++) {
      const u=i*84;
      box(g,u,0,82,132,164,i%2?cream:glass);
      face(g,u+41,132,78,()=>{
        g.circle(0,0,32).fill(dark).stroke(ink).circle(0,0,25).fill(glass).stroke(detail);
        g.moveTo(-19,2).bezierCurveTo(-5,-13,4,16,19,2).stroke({...detail,color:b,width:4});
        g.roundRect(-30,-65,54,13,2).fill(cream).stroke(detail);
        g.circle(23,-59,5).fill(a).stroke(detail);
      });
    }
  },
  laundry(g,a,b) {
    table(g,258,180,78,a);
    for(let i=0;i<6;i++) box(g,17+72*(i%3),20+76*Math.floor(i/3),59,48,8,[cream,b,glass][i%3],78+i%2*13);
    for(let i=0;i<3;i++) box(g,21+72*i,97,41,41,5,iColor(i,b),89);
  },
  tank(g,a,b) {
    box(g,0,0,500,235,31,dark);
    box(g,5,6,490,219,174,shade(a,0.8),31);
    wallQuad(g,'A',225,14,488,41,193,0x4e929d);
    wallQuad(g,'A',225,16,486,162,189,0x83bac0,0.56,false);
    for (const [u,z,scale] of [[90,112,1.05],[247,138,1.3],[388,100,0.95]]) face(g,u,225.6,z,()=>{
      g.context.save().scale(scale,scale);
      g.moveTo(-86,23).lineTo(-55,-8).lineTo(-16,-1).lineTo(36,-24).lineTo(68,16)
        .lineTo(99,21).lineTo(106,37).lineTo(-94,37).closePath().fill(0x547b7a).stroke(detail);
      g.moveTo(-24,-1).lineTo(-4,29).moveTo(32,-18).lineTo(41,30).stroke({...detail,color:0x739693});
      g.context.restore();
    });
    for(let i=0;i<12;i++) face(g,29+i*39,226,76+(i%4)*29,()=>{
      const size = 9+i%3*3;
      g.moveTo(-size,0).quadraticCurveTo(5,-size, size+4,-3).quadraticCurveTo(size+10,5,2,8)
        .quadraticCurveTo(-6,8,-size,0).closePath().fill(i%3?b:cream).stroke(detail);
      g.poly([-size+3,0,-size-10,-7,-size-11,7]).fill(i%2?0x79b2b4:b).stroke(detail);
      g.circle(size-1,-1,1.55).fill(dark);
      g.moveTo(1,-4).quadraticCurveTo(-4,1,1,5).stroke(detail);
      g.circle(15,-15,2).stroke({...detail,color:cream});
    });
    face(g,181,226.2,83,()=>{
      g.moveTo(-38,1).bezierCurveTo(-9,-7,-9,-24,10,-18)
        .bezierCurveTo(31,-13,28,3,52,11).bezierCurveTo(24,23,10,15,-1,13)
        .bezierCurveTo(-15,20,-30,13,-38,1).fill(0x9cb99f).stroke(ink);
      g.moveTo(-31,6).bezierCurveTo(-39,15,-63,11,-80,25).stroke(ink);
      g.circle(11,-6,3).fill(dark);
    });
    face(g,342,226.2,62,()=>{
      g.ellipse(0,-18,14,13).fill(0xbc8b83).stroke(ink);
      for (const dx of [-12,-7,-2,4,9,13]) g.moveTo(dx,-13)
        .bezierCurveTo(dx*1.4,1,dx*2.3,12,dx*3.3,5).stroke({...detail,color:0xc49a93,width:3});
      g.circle(-4,-20,1.5).fill(dark).circle(3,-19,1.5).fill(dark);
    });
    for(let i=0;i<11;i++) face(g,25+i*42,226.4,46,()=>{
      g.moveTo(0,0).quadraticCurveTo(18,-19,4,-32).moveTo(0,0).quadraticCurveTo(-15,-13,-8,-24).stroke({...ink,color:0x426f70});
    });
    box(g,0,0,500,235,14,dark,205);
  },
  jellyfish(g,a,b) {
    tube(g,94,94,93,21,dark);
    tube(g,94,94,82,151,a,21);
    const p=P(94,94,118);
    for(let i=0;i<5;i++) {
      const x=p.x-61+i*27,y=p.y-34+i%3*27;
      g.ellipse(x,y,14,8).fill(i%2?cream:b).stroke(detail);
      for(let j=-1;j<=1;j++) g.moveTo(x+j*6,y+3).quadraticCurveTo(x+j*9+7,y+22,x+j*9,y+24).stroke({...detail,color:cream});
    }
    tube(g,94,94,89,12,dark,172);
  },
  cake(g,a,b) {
    tube(g,95,94,90,24,a);
    for(const [r,h,z] of [[75,38,24],[56,39,62],[39,40,101]]) {
      tube(g,95,94,r,h,cream,z);
      for(let i=0;i<9;i++) {
        const angle=i*Math.PI/8;
        const p=P(95+Math.cos(angle)*r,94+Math.sin(angle)*r,z+h-8);
        g.circle(p.x,p.y,4.8).fill(i%2?b:scarlet).stroke(detail);
      }
    }
    const p=P(95,94,142);
    g.moveTo(p.x,p.y).bezierCurveTo(p.x-24,p.y-12,p.x-8,p.y-33,p.x,p.y-19)
      .bezierCurveTo(p.x+8,p.y-33,p.x+22,p.y-12,p.x,p.y).fill(b).stroke(ink);
  },
  banquet(g,a,b) {
    table(g,343,200,78,a);
    box(g,13,77,318,46,2,cream,78);
    for(const v of [28,167]) for(let i=0;i<7;i++) crockery(g,26+i*48,v,80,b);
    for(const u of [66,171,274]) tube(g,u,100,9,37,cream,80);
  },
  groceries(g,a,b) {
    box(g,0,0,434,159,17,dark);
    box(g,0,0,434,24,146,a,17);
    for (const u of [0,426]) box(g,u,24,8,135,137,shade(a,0.90),17);
    for (let tier=0;tier<3;tier++) box(g,0,25,434,134,8,a,20+tier*48);
    // The front row sits under an open shelf, close enough to see the labels.
    for(let t=0;t<3;t++) {
      const z=20+t*48;
      for(let i=0;i<14;i++) {
        const u=9+i*30;
        const color=[0xbb6850,0xb49153,0x81935f,0x738d9f,0xa77782][(Math.floor(i/3)+t)%5];
        if (t === 0 || i > 8) {
          tube(g,u+8,145,8,23,color,z+8);
          tube(g,u+8,145,7,3,cream,z+31);
          tube(g,u+8,145,8,5,shade(color,1.23),z+15);
        } else {
          const h=24+i%3*4;
          box(g,u,128,21,27,h,color,z+8);
          wallQuad(g,'A',155,u+3,u+18,z+17,z+27,cream,0.8,false);
          wallQuad(g,'A',155,u+6,u+15,z+19,z+22,shade(color,0.68),0.6,false);
        }
      }
      wallQuad(g,'A',159,0,434,z+2,z+6,cream,0.7,false);
      for(let k=0;k<7;k++) wallQuad(g,'A',159,16+k*59,36+k*59,z+1,z+6,k%2?b:0xe5be63,0.8,false);
    }
  },
  freezer(g,a,b) {
    cupboard(g,369,190,70,a,5);
    for(let i=0;i<4;i++) {
      box(g,7+i*90,9,86,172,9,glass,70);
      for(let j=0;j<3;j++) box(g,15+i*90+j*19,43+j*31,15,22,1,j%2?cream:b,79);
    }
  },
  train(g,a,b) {
    for(const u of [28,488]) box(g,u,9,102,171,20,dark);
    box(g,0,0,620,192,142,a,20);
    box(g,10,8,600,176,15,cream,162);
    wallQuad(g,'A',192,2,618,42,57,b);
    for(let i=0;i<6;i++) {
      wallQuad(g,'A',192,15+i*100,93+i*100,81,145,i%2?0x778f9a:glass);
      if(i%2===0) wallQuad(g,'A',192,50+i*100,54+i*100,81,144,dark,1,false);
    }
  },
  ticket(g,a,b) {
    box(g,0,0,182,120,148,a);
    screen(g,22,102,126,68,68,glass);
    wallQuad(g,'A',120,41,137,43,61,b);
    wallQuad(g,'A',120,52,134,21,25,dark,1,false);
    box(g,0,0,182,120,19,cream,148);
  },
  art(g,a,b) {
    box(g,0,0,371,110,26,a);
    box(g,0,62,371,23,176,cream,26);
    for(let i=0;i<4;i++) face(g,49+i*91,85,118,()=>{
      g.rect(-36,-51,72,98).fill(i%2?a:b).stroke(ink);
      g.circle(-8,i%2?-12:18,20).fill(i%2?b:cream).stroke(detail);
      g.poly([-29,37,20,-44,30,34]).fill(shade(a,1.42)).stroke(detail);
      g.moveTo(-28,-32).lineTo(20,25).stroke({...detail,color:cream,width:3});
    });
  },
  sculpture(g,a,b) {
    box(g,0,0,192,172,40,cream);
    tube(g,92,82,36,46,b,40);
    box(g,57,41,66,81,29,a,86);
    tube(g,103,69,26,44,shade(a,1.25),115,33);
    const p=P(95,82,162);
    g.arc(p.x,p.y,39,-0.25,Math.PI*1.79).stroke({...ink,color:b,width:12});
  },
  gym(g,a,b) {
    for(let i=0;i<3;i++) {
      const u=4+i*121;
      box(g,u,10,101,198,18,dark);
      box(g,u+7,16,86,178,5,shade(a,1.22),18);
      for(const x of [u+10,u+78]) box(g,x,30,9,9,104,a,23);
      box(g,u+9,19,81,33,11,dark,127);
      screen(g,u+18,21,60,30,132,b);
    }
  },
  weights(g,a,b) {
    table(g,294,148,76,a);
    for(let i=0;i<7;i++) {
      const u=15+i*41;
      box(g,u,40,33,5,6,dark,76);
      box(g,u,32,7,21,18,i%2?b:dark,76);
      box(g,u+26,32,7,21,18,i%2?b:dark,76);
    }
  },
  car(g,a,b) {
    box(g,0,0,310,168,57,a,15);
    box(g,50,9,172,150,55,shade(a,1.16),72);
    wallQuad(g,'A',159,61,207,84,116,glass);
    box(g,46,4,179,162,8,cream,126);
    wallQuad(g,'A',168,12,45,28,40,scarlet);
    wallQuad(g,'A',168,263,302,34,54,cream);
    for(const u of [57,245]) face(g,u,170,26,()=>g.circle(0,0,24).fill(dark).stroke(ink).circle(0,0,11).fill(cream).stroke(detail));
    box(g,232,10,74,130,10,b,85);
    box(g,282,10,16,130,39,a,94);
  },
  trestle(g,a,b) {
    table(g,290,160,87,a);
    for(let i=0;i<6;i++) {
      const u=19+(i%3)*86,v=30+Math.floor(i/3)*64;
      if(i%2) tube(g,u+10,v,13,25,cream,87);
      else box(g,u,v,38,41,16,b,87);
    }
  },
  ink(g,a,b) {
    box(g,0,8,230,13,161,a);
    box(g,0,9,12,166,161,a);
    table(g,105,156,61,dark);
    box(g,17,54,84,88,14,b,61);
    box(g,17,30,82,43,55,b,72);
    box(g,147,50,70,73,78,cream);
    screen(g,155,59,52,29,78,glass);
    for(let i=0;i<3;i++) tube(g,158+i*20,105,6,13,i%2?b:dark,78);
  },
  flash(g,a,b) {
    box(g,0,0,305,116,20,dark);
    box(g,0,66,305,18,148,a,20);
    for(let i=0;i<5;i++) face(g,34+i*58,84,99,()=>{
      g.rect(-24,-43,48,79).fill(cream).stroke(detail);
      g.star(0,-8,5,14,7,0.3).fill(i%2?b:scarlet).stroke(detail);
      g.moveTo(-16,19).lineTo(9,19).moveTo(-16,24).lineTo(17,24).stroke(detail);
    });
  },
  shuttle(g,a,b) {
    const pad=shade(a,0.77);
    isoFloor(g,0,0,435,230,pad);
    for(const v of [21,200]) {
      isoFloor(g,0,v,435,3,cream,0.9,false);
      for(let i=0;i<10;i++) isoFloor(g,10+i*42,v+7,22,5,b,0.93,false);
    }
    box(g,63,37,303,157,18,dark,14);
    for(const u of [70,299]) box(g,u,61,41,112,13,dark,32);
    const hull = [
      P(74,59,61),P(332,59,61),P(409,106,53),P(329,177,61),P(72,174,61),P(32,118,56),
    ];
    const deck = [
      P(74,67,102),P(317,67,102),P(409,106,57),P(318,163,102),P(72,160,102),P(32,118,60),
    ];
    const facePoints = (points: {x:number;y:number}[]) => points.flatMap(p=>[p.x,p.y]);
    g.poly(facePoints(hull)).fill(shade(a,0.72)).stroke(ink);
    for(const i of [0,1,2,3,4,5]) {
      const j=(i+1)%6;
      g.poly(facePoints([hull[i],hull[j],deck[j],deck[i]])).fill(shade(a,i%2?1.12:0.8)).stroke(ink);
    }
    g.poly(facePoints(deck)).fill(cream).stroke(ink);
    g.poly(facePoints([P(120,155,90),P(278,153,88),P(239,222,52),P(103,222,52)]))
      .fill(a).stroke(ink);
    g.poly(facePoints([P(125,170,82),P(257,165,83),P(247,178,75),P(121,183,75)]))
      .fill(b).stroke(detail);
    box(g,172,78,116,71,27,a,101);
    box(g,209,81,54,51,15,b,128);
    for(let i=0;i<4;i++) wallQuad(g,'A',149,185+i*23,203+i*23,108,119,glass);
    for(const u of [85,111,137]) wallQuad(g,'A',174,u,u+16,65,74,shade(b,1.15));
    for(const u of [282,313,339]) box(g,u,209,5,6,8,b,52);
  },
  airlock(g,a,b) {
    box(g,0,0,226,196,181,a);
    face(g,113,196,93,()=>{
      g.circle(0,0,72).fill(dark).stroke(ink);
      g.circle(0,0,60).fill(glass).stroke(ink);
      g.circle(0,0,39).fill(shade(a,0.91)).stroke(detail);
      for(let i=0;i<8;i++) g.circle(Math.cos(i*Math.PI/4)*65,Math.sin(i*Math.PI/4)*65,3).fill(cream);
      g.moveTo(-26,0).lineTo(26,0).stroke({...detail,width:4,color:b});
    });
    box(g,0,0,226,196,18,cream,181);
  },
  bunk(g,a,b) {
    for (const u of [8,224]) for (const v of [8,129]) box(g,u,v,18,17,153,a);
    for (const z of [35,108]) {
      box(g,12,13,223,128,17,dark,z);
      box(g,16,18,214,117,14,cream,z+17);
      box(g,52,19,176,114,7,b,z+30);
      box(g,20,41,45,66,9,cream,z+29);
    }
    for (const z of [23,48,73,98,123]) box(g,178,143,46,16,7,a,z);
    for (const u of [176,220]) box(g,u,143,8,17,139,a);
  },
  playroom(g,a,b) {
    cupboard(g,255,130,75,a,4);
    for(const [u,v,z,c] of [[10,16,0,b],[55,63,0,cream],[119,22,0,0x986e61],[178,55,0,0xc19960],
      [173,88,15,b],[54,111,22,0x71988d],[101,86,11,b]]) {
      box(g,u,v,24,19,12,c,75+z);
    }
    tube(g,147,125,17,24,cream,75);
    tube(g,147,125,14,3,b,99);
  },
  sofa(g,a,b) {
    const fabric=shade(a,1.1);
    for (const u of [12,200]) for (const v of [10,104]) box(g,u,v,15,16,13,dark);
    box(g,9,8,216,115,28,a,12);
    box(g,8,1,222,28,69,fabric,32);
    for (const u of [10,84,157]) box(g,u,32,66,85,16,fabric,40);
    for (const u of [0,213]) box(g,u,22,21,100,58,a,23);
    for (const [u,c] of [[42,b],[151,cream]]) box(g,u,24,43,34,25,c,59);
    box(g,111,98,47,27,4,b,56);
  },
  'kitchen-island'(g,a,b) {
    cupboard(g,263,142,83,a,4);
    box(g,0,0,263,146,7,cream,83);
    for(const [u,v] of [[46,70],[180,45],[207,104]]) {
      crockery(g,u,v,91,b);
      tube(g,u+5,v-22,8,13,a,90);
    }
    box(g,74,65,54,40,20,b,90);
    tube(g,101,82,14,3,cream,110);
  },
  learner(g,a,b) {
    painters.car(g,a,b);
    box(g,124,64,42,17,15,cream,118);
    face(g,140,81,128,()=>g.moveTo(-6,-5).lineTo(-6,5).lineTo(6,5).stroke({...detail,width:3,color:scarlet}));
    box(g,70,139,49,5,19,cream,24);
    face(g,93,144,33,()=>g.moveTo(-6,-5).lineTo(-6,5).lineTo(6,5).stroke({...detail,width:3,color:scarlet}));
  },
  papers(g,a,b) {
    table(g,285,170,81,a);
    screen(g,186,38,66,48,81,glass);
    for (const [i,u] of [17,85,142,211].entries()) {
      for(let k=0;k<3+i;k++) box(g,u+k%2*5,100-k%3*7,43,31,3,k%4===0?b:cream,81+k*4);
    }
    tube(g,130,44,8,14,b,81);
  },
  'removal-van'(g,a,b) {
    box(g,5,13,355,159,24,dark,22);
    box(g,9,14,100,157,100,a,44);
    box(g,114,0,262,179,126,b,33);
    wallQuad(g,'A',171,31,89,91,125,glass);
    wallQuad(g,'A',179,132,358,56,145,shade(b,0.93));
    for (let j=0;j<9;j++) wallQuad(g,'A',179,133,356,58+j*9,61+j*9,shade(b,0.73),0.8,false);
    for (const u of [63,292]) face(g,u,174,31,()=>g.circle(0,0,25).fill(dark).stroke(ink).circle(0,0,11).fill(glass).stroke(detail));
    box(g,290,174,57,11,10,cream,45);
  },
  'moving-crates'(g,a,b) {
    for(const [u,v,w,h,z] of [[8,8,85,42,0],[16,15,67,34,42],[102,25,69,54,0],[77,89,103,49,0],[111,97,60,31,49]]) {
      box(g,u,v,w,w*0.7,h,iColor(u,b),z);
      box(g,u+w*0.45,v,w*0.12,w*0.7,1,cream,z+h);
      wallQuad(g,'A',v+w*0.7,u+10,u+31,z+9,z+17,a,1,false);
    }
  },
  ferry(g,a,b) {
    box(g,25,7,455,175,20,dark);
    box(g,30,11,438,166,42,a,20);
    box(g,111,30,273,130,18,cream,62);
    box(g,154,40,201,100,57,cream,80);
    box(g,173,37,161,106,9,b,137);
    for(let i=0;i<6;i++)wallQuad(g,'A',140,163+i*31,186+i*31,99,122,glass);
    for (const u of [69,400]) tube(g,u,121,11,65,b,62);
    for (const u of [86,419]) face(g,u,176,46,()=>g.circle(0,0,13).stroke({...ink,width:5,color:0xb95940}));
  },
  barrier(g,a,b) {
    for (const u of [10,113,220]) {
      box(g,u,29,22,25,8,dark);
      box(g,u+7,36,8,8,69,a,8);
    }
    box(g,14,38,222,8,11,b,63);
    for(let i=0;i<9;i++) box(g,28+i*22,37,8,9,11,cream,63);
    for(const u of [30,193]) {
      tube(g,u,72,13,8,a);
      tube(g,u,72,12,30,b,8,5);
    }
  },
};

const iColor = (i: number, color: number) => i % 2 ? color : cream;

export function paintFixture(g: Graphics, kind: FixtureKind, u: number, v: number, scale: number, accent: number, second: number) {
  const origin = P(u,v);
  const zero = P(0,0);
  g.context.save().setTransform(scale, 0, 0, scale, origin.x - zero.x * scale, origin.y - zero.y * scale);
  painters[kind](g,accent,second);
  g.context.restore();
}
