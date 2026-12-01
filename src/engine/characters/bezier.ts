// @ts-nocheck
/**
 * GENERATED from public/character-workbench.html (the source of truth for the look). Do not edit by hand:
 * tweak the workbench, then re-run `python3 scripts/gen-bezier-chars.py`.
 */

/* ============================================================================================
   BÉZIER CHARACTER LIBRARY  (every part is a smooth cubic path; Catmull-Rom -> cubic Bézier)
   Character faces +x ("right"). Facing left = the whole character group mirrored.
   Coordinates: x centred on 0, feet on y = 0, head top at y = -240.
   ============================================================================================ */
const INK = '#231F20';
const SKIN = ['#8D5836', '#9A6037', '#B87D52', '#D9A077', '#F0C2A2', '#FCE0CE'];
const HAIR = ['#2b1d14', '#4a3021', '#6b4426', '#8a5a2b', '#b9772f', '#d6b25e', '#9a9a9a', '#1c1c1e', '#8f3a2a'];
const TOPS = ['#E0A93B', '#3E8E8B', '#C45D3E', '#2F4B6E', '#8DA37B', '#F2E8D5', '#E6A5A0', '#9A7B9C', '#4F6D8F', '#D64545', '#6F7A3E', '#F4F0E6'];
const TROUSERS = ['#4F6D8F', '#3B3F4A', '#B9A07A', '#2B2D35', '#7A4B3A', '#5B6B54'];
const SHOES = ['#2B2D35', '#F4F0E6', '#B5483A', '#3E5C8A', '#6B4A32'];
const f = (n) => Math.round(n * 100) / 100;

function rng(seed) { let s = (seed >>> 0) || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); }
const pick = (r, a) => a[Math.floor(r() * a.length)];

/* ---- smooth closed/open path through points (Catmull-Rom converted to cubic Béziers) ---- */
function smooth(pts, closed = true, k = 1) {
  const n = pts.length;
  const g = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  const lim = closed ? n : n - 1;
  for (let i = 0; i < lim; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    d += ` C${f(p1[0] + ((p2[0] - p0[0]) / 6) * k)} ${f(p1[1] + ((p2[1] - p0[1]) / 6) * k)} ${f(p2[0] - ((p3[0] - p1[0]) / 6) * k)} ${f(p2[1] - ((p3[1] - p1[1]) / 6) * k)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return closed ? d + ' Z' : d;
}

/* ---- tapered limb: smooth outline around a polyline with per-joint widths and rounded ends ---- */
function tube(pts, ws) {
  const n = pts.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    L.push([pts[i][0] - ty * ws[i] / 2, pts[i][1] + tx * ws[i] / 2]);
    R.push([pts[i][0] + ty * ws[i] / 2, pts[i][1] - tx * ws[i] / 2]);
  }
  const t0 = [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]], l0 = Math.hypot(...t0) || 1;
  const t1 = [pts[n - 1][0] - pts[n - 2][0], pts[n - 1][1] - pts[n - 2][1]], l1 = Math.hypot(...t1) || 1;
  const cap0 = [pts[0][0] - (t0[0] / l0) * ws[0] * 0.5, pts[0][1] - (t0[1] / l0) * ws[0] * 0.5];
  const cap1 = [pts[n - 1][0] + (t1[0] / l1) * ws[n - 1] * 0.5, pts[n - 1][1] + (t1[1] / l1) * ws[n - 1] * 0.5];
  return smooth([...L, cap1, ...R.reverse(), cap0], true);
}

const dark = (hex, k = 0.78) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const add = (a, b) => [a[0] + b[0], a[1] + b[1]];

/* ---- svg helpers (stroke scales with head width: outer = W/30, inner = 2/3 of that) ---- */
let SW = 2, SWI = 1.35;
const path = (d, fill = 'none', sw = SW, extra = '') =>
  `<path d="${d}" fill="${fill}" stroke="${sw ? INK : 'none'}" stroke-width="${f(sw)}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const line = (d) => path(d, 'none', SWI);
let uid = 0;

/* ============================== HEAD TEMPLATES (6 Bézier jaws) =============================== */
/* anchors: x in [-0.5, 0.5] of head width, y in [0,1] of head height (top -> chin) */
const HEADS = {
  uJaw:      [[0,0],[.34,.04],[.49,.30],[.47,.62],[.33,.88],[.12,1],[-.12,1],[-.33,.88],[-.47,.62],[-.49,.30],[-.34,.04]],
  roundSq:   [[0,0],[.36,.02],[.5,.24],[.5,.64],[.38,.92],[.14,1],[-.14,1],[-.38,.92],[-.5,.64],[-.5,.24],[-.36,.02]],
  pear:      [[0,0],[.30,.04],[.42,.28],[.5,.64],[.38,.92],[.14,1],[-.14,1],[-.38,.92],[-.5,.64],[-.42,.28],[-.30,.04]],
  bean:      [[0,0],[.36,.05],[.50,.32],[.43,.66],[.30,.92],[.08,1],[-.16,.98],[-.38,.86],[-.5,.60],[-.49,.28],[-.34,.04]],
  softOval:  [[0,0],[.33,.05],[.47,.32],[.43,.70],[.24,.94],[0,1],[-.24,.94],[-.43,.70],[-.47,.32],[-.33,.05]],
  softChin:  [[0,0],[.37,.04],[.50,.34],[.42,.70],[.20,.94],[0,1.01],[-.20,.94],[-.42,.70],[-.50,.34],[-.37,.04]],
};
const HEAD_KEYS = Object.keys(HEADS);

/* ============================== HAIR: two layers (back + front), flowing Béziers ============================== */
/* anchors in head-normalised space (x * W, y * H from head top-centre); facing +x */
const cloud = (cx, cy, r, bumps, wob) => Array.from({ length: bumps * 2 }, (_, i) => { const a = (i / (bumps * 2)) * Math.PI * 2 - Math.PI / 2, rr = r * (i % 2 ? 1 - wob : 1); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.92]; });
/* scalloped cloud outline: quadratic bulges between points on an ellipse (soft curls, never a polygon) */
function scallop(cx, cy, rx, ry, n, bulge) {
  const pt = (i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; };
  let d = `M${f(pt(0)[0])} ${f(pt(0)[1])}`;
  for (let i = 0; i < n; i++) {
    const a1 = ((i + 0.5) / n) * Math.PI * 2 - Math.PI / 2, p2 = pt(i + 1);
    d += ` Q${f(cx + Math.cos(a1) * rx * (1 + bulge))} ${f(cy + Math.sin(a1) * ry * (1 + bulge))} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + ' Z';
}
const HAIRSTYLES = {
  bob: {
    back: [[0,-.08],[.42,-.03],[.58,.3],[.6,.78],[.5,1.04],[.2,1.0],[-.2,1.0],[-.5,1.04],[-.6,.78],[-.58,.3],[-.42,-.03]],
    front: [[-.5,.5],[-.52,.2],[-.38,0],[0,-.06],[.38,0],[.52,.2],[.5,.5],[.42,.3],[.2,.17],[-.05,.22],[-.3,.3],[-.44,.42]],
    strands: [[[-.2,0],[-.1,.12],[-.14,.22]], [[.14,.0],[.26,.1],[.3,.2]]], long: 0.6,
  },
  bun: {
    back: [[0,-.05],[.4,0],[.52,.3],[.48,.56],[.3,.5],[0,.42],[-.3,.5],[-.48,.56],[-.52,.3],[-.4,0]],
    bun: [-.22, -.2, .26],
    front: [[-.5,.4],[-.5,.12],[-.3,-.03],[.1,-.07],[.45,.05],[.52,.3],[.4,.16],[.15,.1],[-.1,.14],[-.35,.3]],
    strands: [[[-.3,-.02],[-.05,.04],[.2,.1]]], long: 0.15,
  },
  sidePart: {
    back: [[0,-.04],[.45,0],[.54,.4],[.5,.62],[.3,.46],[-.3,.46],[-.5,.62],[-.54,.4],[-.45,0]],
    front: [[-.52,.46],[-.5,.12],[-.25,-.05],[.2,-.07],[.5,.06],[.53,.42],[.38,.2],[.1,.1],[-.12,.22],[-.36,.4]],
    strands: [[[-.26,-.02],[-.05,.02],[.12,.14]]], long: 0.2,
  },
  curls: {
    scallopBack: [0, .3, .6, .6, 9, .22], scallopFront: [0, .1, .5, .34, 8, .26],
    strands: [[[-.1,.08],[0,.0],[.12,.08]]], long: 0.1,
  },
  wavy: {
    back: [[0,-.06],[.45,0],[.58,.3],[.52,.6],[.62,.9],[.5,1.22],[.32,1.0],[.22,1.28],[-.22,1.28],[-.32,1.0],[-.5,1.22],[-.62,.9],[-.52,.6],[-.58,.3],[-.45,0]],
    // asymmetric side-part: the hairline dips low on the left, lifts on the right (no helmet edge)
    front: [[.04,-.06],[.40,0],[.52,.24],[.50,.50],[.40,.34],[.26,.22],[.10,.16],[0,.22],[-.10,.38],[-.28,.30],[-.42,.44],[-.50,.62],[-.53,.30],[-.40,0]],
    strands: [[[-.02,-.03],[-.1,.1],[-.16,.3]], [[.3,.3],[.4,.5],[.36,.66]]], long: 1.0,
    loose: [[.5,.42,.6,.95,.12], [-.5,.46,-.6,.9,-.12]],
  },
  tufts: { // bald on top with side tufts
    back: [[-.5,.28],[-.6,.42],[-.58,.62],[-.46,.7],[-.44,.55],[-.46,.4]], back2: [[.5,.28],[.6,.42],[.58,.62],[.46,.7],[.44,.55],[.46,.4]],
    front: null, strands: [], long: 0, noFront: true,
  },
  crop: {
    back: [[0,-.03],[.44,0],[.52,.3],[.46,.46],[.2,.38],[-.2,.38],[-.46,.46],[-.52,.3],[-.44,0]],
    front: [[-.5,.38],[-.5,.12],[-.3,-.03],[.1,-.06],[.42,.02],[.52,.2],[.5,.36],[.36,.22],[.1,.16],[-.15,.2],[-.38,.28]],
    strands: [[[.05,-.04],[.18,.04],[.3,.12]]], long: 0,
  },
};
const HAIR_KEYS = Object.keys(HAIRSTYLES);

/* ============================== BODY: shoes, hands, garments ============================== */
function shoePath(kind) {
  if (kind === 'welly') return 'M-11 -46 Q-3 -51 8 -46 L7 -9 Q9 -3 19 0 Q27 4 23 9 L-10 9 Z';
  if (kind === 'boot') return 'M-8 -22 L-9 6 L-9 9 L20 9 C25 9 24 3 18 1 C13 -1 9 -4 6 -8 L5 -22 Z';
  if (kind === 'loafer') return 'M-8 -6 C-9 -2 -10 4 -9 8 L19 8 C24 8 23 3 17 1 C11 -2 6 -4 3 -8 C0 -10 -4 -9 -8 -6 Z';
  return 'M-8 -8 C-10 -3 -10 4 -9 8 L20 8 C24 8 24 3 18 1 C12 -2 8 -5 5 -9 C2 -12 -4 -12 -8 -8 Z'; // sneaker
}
const SOLE = 'M-9.5 8 L21 8 C25 8 25 12 21.5 12 L-9 12 C-12 12 -12 8 -9.5 8 Z';
const HAND = 'M-4.6 -1 C-5.4 5 -5.2 11 -2.2 13.4 C1 15.6 5.2 14.2 6.2 10 C7.2 6 6.6 2 4.6 -1 Z';
const THUMB = 'M4.6 1.5 C8.6 2 10.6 5.6 8.6 9.4';

function drawShoe(ankle, angleDeg, kind, col, sole) {
  return `<g transform="translate(${f(ankle[0])} ${f(ankle[1] - 3)}) rotate(${f(angleDeg)})">` +
    path(shoePath(kind), col) + path(SOLE, sole, SWI) +
    (kind === 'welly' ? line('M-10 -41 Q-2 -45 8 -41 M-6 5 Q5 3 15 6') : '') +
    (kind === 'sneaker' ? line('M2 -6 L7 -2 M-1 -8 L4 -4') : '') + `</g>`;
}
function drawHand(wrist, elbow, skin) {
  const ang = (Math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0]) * 180) / Math.PI - 90;
  return `<g transform="translate(${f(wrist[0])} ${f(wrist[1])}) rotate(${f(ang)})">` + path(HAND, skin) + line(THUMB) + `</g>`;
}

/* ============================== POSE RIGS (10) ============================== */
/* Joints for a character facing +x. S = shoulder centre, P = pelvis centre, head = offset of head top-centre from S.
   arms: far (-x) and near (+x): [shoulder offset, elbow, wrist]; legs: [hip, knee, ankle, footAngle].   */
export const POSES = [
  { name: 'Walking mid-stride', S: [5, -159], P: [0, -98], head: [4, -82], tilt: 2, spine: 2,
    far:  { sh: [-20, -152], el: [-4, -124], wr: [16, -112] }, near: { sh: [28, -152], el: [16, -122], wr: [4, -98] },
    legF: { hip: [-9, -98], knee: [-10, -52], ank: [-32, -18], ft: 58 }, legN: { hip: [10, -98], knee: [27, -54], ank: [38, -8], ft: 0 } },
  { name: 'Hands in pockets', S: [-3, -158], P: [-3, -97], head: [8, -82], tilt: 4, spine: -4, pockets: true,
    far:  { sh: [-24, -152], el: [-32, -122], wr: [-16, -99] }, near: { sh: [24, -152], el: [34, -122], wr: [16, -99] },
    legF: { hip: [-11, -97], knee: [-18, -50], ank: [-26, -7], ft: -8 }, legN: { hip: [9, -97], knee: [14, -50], ank: [18, -7], ft: 4 } },
  { name: 'Leaning / looking closely', S: [18, -151], P: [-8, -98], head: [12, -82], tilt: 8, spine: 14,
    far:  { sh: [-4, -146], el: [-2, -124], wr: [10, -104] }, near: { sh: [40, -146], el: [58, -126], wr: [74, -108] },
    legF: { hip: [-18, -98], knee: [-26, -52], ank: [-36, -7], ft: -4 }, legN: { hip: [0, -98], knee: [8, -52], ank: [10, -7], ft: 0 } },
  { name: 'Listening with arms folded', S: [2, -158], P: [-7, -97], head: [4, -82], tilt: -3, spine: -8, crossed: true,
    far:  { sh: [-22, -152], el: [-31, -124], wr: [20, -138] }, near: { sh: [26, -152], el: [32, -126], wr: [-14, -136] },
    legF: { hip: [-15, -96], knee: [-27, -54], ank: [-34, -7], ft: -14 }, legN: { hip: [7, -97], knee: [11, -50], ank: [13, -7], ft: 0 } },
  { name: 'Coffee with weight on one leg', S: [5, -156], P: [12, -99], head: [8, -82], tilt: -6, spine: -9, holdCup: true,
    far:  { sh: [-19, -150], el: [-22, -122], wr: [-4, -101] }, near: { sh: [29, -149], el: [39, -125], wr: [15, -132] },
    legF: { hip: [1, -100], knee: [-8, -51], ank: [-23, -7], ft: -10 }, legN: { hip: [23, -99], knee: [27, -53], ank: [27, -7], ft: 5 } },
  { name: 'Carrying a box', S: [-6, -158], P: [-2, -98], head: [-2, -82], tilt: -3, spine: -7, box: true,
    far:  { sh: [-22, -152], el: [-4, -124], wr: [32, -116] }, near: { sh: [26, -152], el: [32, -122], wr: [52, -112] },
    legF: { hip: [-12, -98], knee: [-18, -52], ank: [-26, -7], ft: -6 }, legN: { hip: [9, -98], knee: [20, -52], ank: [24, -7], ft: 2 } },
  { name: 'Chatting, mid-gesture', S: [3, -158], P: [-2, -97], head: [6, -82], tilt: 4, spine: 3,
    far:  { sh: [-22, -152], el: [-26, -124], wr: [-18, -100] }, near: { sh: [26, -152], el: [40, -126], wr: [58, -116] },
    legF: { hip: [-11, -97], knee: [-14, -50], ank: [-20, -7], ft: -6 }, legN: { hip: [9, -97], knee: [16, -50], ank: [22, -7], ft: 4 } },
  { name: 'Walking away (back 3/4)', S: [4, -159], P: [0, -98], head: [4, -82], tilt: 0, spine: 2, back: true, backpack: true,
    far:  { sh: [-22, -152], el: [-10, -124], wr: [8, -108] }, near: { sh: [26, -152], el: [18, -122], wr: [6, -98] },
    legF: { hip: [-9, -98], knee: [-10, -52], ank: [-30, -18], ft: 58 }, legN: { hip: [10, -98], knee: [26, -54], ank: [36, -8], ft: 0 } },
  { name: 'Turning back mid-step', S: [-6, -157], P: [-7, -99], head: [9, -80], tilt: -9, spine: 7, back: true, overShoulder: true,
    far:  { sh: [-27, -152], el: [-36, -128], wr: [-31, -103] }, near: { sh: [21, -148], el: [39, -124], wr: [33, -99] },
    legF: { hip: [-15, -99], knee: [-25, -52], ank: [-37, -18], ft: 44 }, legN: { hip: [4, -98], knee: [13, -53], ank: [21, -7], ft: 1 } },
  { name: 'Seated, chin on hand', S: [7, -115], P: [-8, -56], head: [12, -78], tilt: 8, spine: 13, seated: true,
    far:  { sh: [-16, -110], el: [22, -61], wr: [24, -116] }, near: { sh: [32, -108], el: [41, -74], wr: [52, -50] },
    legF: { hip: [-15, -56], knee: [30, -59], ank: [33, -7], ft: -7 }, legN: { hip: [5, -56], knee: [54, -53], ank: [58, -7], ft: 9 } },
  { name: 'Two-handed shrug', S: [2, -157], P: [-4, -99], head: [5, -82], tilt: -9, spine: 7, shrug: true,
    far:  { sh: [-21, -151], el: [-46, -132], wr: [-71, -149] }, near: { sh: [28, -154], el: [56, -127], wr: [81, -149] },
    legF: { hip: [-14, -99], knee: [-20, -54], ank: [-29, -7], ft: -8 }, legN: { hip: [7, -99], knee: [13, -52], ank: [15, -7], ft: 4 } },
];

/* ============================== CHARACTER BUILDER ============================== */
export function buildCharacter(seed, poseIdx, mode, opts = {}) {
  const r = rng(seed * 9973 + poseIdx * 131 + 7);
  const arch = opts.archetype || 'average'; // average | stocky | tall_lanky | elderly | child
  const W0 = opts.wardrobe || {};
  let pose = POSES[poseIdx];
  if (arch === 'elderly') pose = { ...pose, S: [pose.S[0] + 7, pose.S[1] + 4], head: [pose.head[0] + 9, pose.head[1] + 6], tilt: pose.tilt + 6, spine: pose.spine + 8 }; // slight hunch
  const acting = rng(seed * 113 + poseIdx * 47 + 91);
  if (pose.seated && opts.seatRise !== undefined) {
    // Hip is anchored to the cushion. Adjust the shins for its height, leaving the thighs supported.
    const floorY = pose.P[1] + opts.seatRise;
    const planted = (leg) => ({ ...leg, ank: [leg.ank[0], floorY - 7] });
    pose = { ...pose, legF: planted(pose.legF), legN: planted(pose.legN) };
  }
  if (!pose.back && !pose.box && !pose.seated && (pose.pockets || pose.crossed || pose.holdCup || poseIdx === 6)) {
    // Small weight shifts keep both soles planted while the pelvis and shoulders counterbalance.
    const shift = (acting() - 0.5) * 32;
    const dy = Math.abs(shift) * 0.18;
    const arm = (a, slope) => ({
      sh: add(a.sh, [-shift * 0.38, slope]),
      el: add(a.el, [-shift * 0.2, slope * 0.55]),
      wr: add(a.wr, [pose.pockets ? shift * 0.7 : -shift * 0.2, slope * 0.32]),
    });
    const leg = (l) => ({ ...l, hip: add(l.hip, [shift, dy]), knee: add(l.knee, [shift * 0.38, dy * 0.4]) });
    pose = {
      ...pose,
      S: add(pose.S, [-shift * 0.38, dy]),
      P: add(pose.P, [shift, dy]),
      tilt: pose.tilt - shift * 0.56,
      spine: pose.spine + shift * 0.55,
      far: arm(pose.far, dy - shift * 0.18),
      near: arm(pose.near, dy + shift * 0.18),
      legF: leg(pose.legF),
      legN: leg(pose.legN),
    };
  }
  const skin = opts.skin || pick(r, SKIN);
  let hairCol = opts.hairCol || pick(r, HAIR);
  if (arch === 'elderly') hairCol = pick(r, ['#9a9a9a', '#c9c9c9', '#e6e6e6']);
  const build = arch === 'stocky' ? 1.22 : arch === 'tall_lanky' ? 0.88 : arch === 'child' ? 0.9 : pick(r, [0.92, 1, 1, 1.06]);
  const hsc = arch === 'child' ? 1.32 : arch === 'tall_lanky' ? 1.04 : 1.12; // children keep proportionally big heads
  const headKey = opts.headKey || pick(r, HEAD_KEYS);
  let hairKey = opts.hairKey || pick(r, HAIR_KEYS.filter((k) => k !== 'tufts'));
  if (!opts.hairKey && (arch === 'elderly' ? r() < 0.22 : arch !== 'child' && r() < 0.04)) hairKey = 'tufts';
  const hs = HAIRSTYLES[hairKey];
  const garment = opts.garment || (pose.seated ? pick(r, ['sweater', 'shirt', 'jacket']) : pick(r, ['sweater', 'sweater', 'shirt', 'jacket', 'dress', 'scarf']));
  let top = opts.top || pick(r, W0.tops || TOPS), under = opts.under || pick(r, W0.tops || TOPS);
  // mascot camouflage echo outfits: white / red / yellow (#FFFFFF / #E63946 / #FFD166)
  if (opts.camo) { top = { white: '#FFFFFF', red: '#E63946', yellow: '#FFD166' }[opts.camo]; under = opts.camo === 'white' ? '#E63946' : '#FFFFFF'; }
  const trousers = opts.trousers || pick(r, W0.trousers || TROUSERS), shoeCol = pick(r, SHOES), shoeKind = opts.overlay === 'wellies' ? 'welly' : pick(r, ['sneaker', 'sneaker', 'loafer', 'boot']);
  // modular accessories (eyewear / facial hair / headwear), overridable, otherwise weighted
  const eyewear = opts.overlay === 'sunglasses' ? 'sun' : opts.eyewear || (() => { const x = r(); return arch === 'child' ? (x < 0.08 ? 'round' : 'none') : x < 0.14 ? 'round' : x < 0.21 ? 'thick' : x < 0.26 ? 'sun' : 'none'; })();
  const facial = opts.facial || (() => { const x = r(); const k = arch === 'elderly' ? 2 : 1; return arch === 'child' ? 'none' : x < 0.06 * k ? 'beard' : x < 0.11 * k ? 'moustache' : x < 0.15 * k ? 'goatee' : 'none'; })();
  const overlay = opts.overlay || 'none';
  const headwear = overlay === 'bucketHat' ? 'bucket' : overlay==='hardHat' ? 'hard' : (overlay==='glassHelmet'||overlay==='snorkel') ? 'none' : opts.headwear || (() => { const x = r(); return arch === 'child' ? (x < 0.1 ? 'cap' : 'none') : x < 0.045 ? 'beanie' : x < 0.095 ? 'cap' : x < 0.125 ? 'scarf' : 'none'; })();
  const pattern = r() < 0.3 ? (r() < 0.5 ? 'stripes' : 'checks') : null;
  const isDress = garment === 'dress';

  // facing mode: 'F' three-quarter, 'P' profile head, 'B' back
  const isBack = pose.back || mode === 'B';
  const headMode = pose.overShoulder ? 'P' : isBack ? 'B' : mode;
  // back-view detail: backpack 35%, hood over collar 25%, jacket seam + collar flaps 25%, low ponytail / hair clip 15%
  const backDetail = isBack ? (pose.backpack || opts.held === 'backpack' ? 'backpack' : (() => { const x = r(); return x < 0.35 ? 'backpack' : x < 0.6 ? 'hood' : x < 0.85 ? 'flaps' : (r() < 0.5 ? 'ponytail' : 'clip'); })()) : null;
  const Hh = 74 * hsc, Wh = 62 * hsc;
  SW = (Wh / 29) * (opts.ink || 1); SWI = SW * 0.57; // opts.ink thickens lines for in-game sprites (small on screen)

  const S = pose.S, P = pose.P;
  const out = [];
  const defs = [];
  const sw = 26 * build, hw = 15 * build;

  /* ---- joints ---- */
  const shFar = add(S, [pose.far.sh[0] - S[0] + S[0] * 0, 0]); // absolute via rig numbers
  const J = {
    farSh: pose.far.sh, farEl: pose.far.el, farWr: pose.far.wr, nearSh: pose.near.sh, nearEl: pose.near.el, nearWr: pose.near.wr,
  };
  void shFar;
  const lean = pose.spine;

  /* ---- ground shadow (flat, warm) ---- */
  if (!opts.noShadow) out.push(`<path d="M-44 2 C-40 -4 40 -4 50 2 C40 9 -38 9 -44 2 Z" fill="#E7DFCA"/>`);

  /* ---- chair for the seated pose ---- */
  if (pose.seated && !opts.noChair) {
    out.push(path('M-34 -54 C-34 -58 22 -58 22 -54 L22 -46 C22 -43 -34 -43 -34 -46 Z', '#B58A55'));
    out.push(path('M-30 -46 L-28 0 L-22 0 L-22 -44 Z', '#9C7444', SWI));
    out.push(path('M14 -46 L16 0 L22 0 L22 -44 Z', '#9C7444', SWI));
    out.push(path('M-36 -58 C-40 -92 -40 -112 -36 -140 L-27 -140 C-30 -112 -30 -92 -28 -58 Z', '#B58A55'));
  }

  /* ---- hair back layer (behind head/neck/ears) ---- */
  const hc = [S[0] + pose.head[0], S[1] + pose.head[1] - (Hh - 74)]; // head top-centre
  const HX = (nx) => hc[0] + nx * Wh, HY = (ny) => hc[1] + ny * Hh;
  // Use a conservative head-to-sole measurement. The uniform child and tall rigs
  // scale the accessory with the body, so this limit also holds in world space.
  const characterHeight = -hc[1] - 8;
  const boundHeldProp = (svg, width, height, x, y) => {
    const scale = Math.min(1, 0.45 * characterHeight / Math.max(width + SW * 2, height + SW * 2));
    return scale === 1 ? svg : `<g transform="translate(${f(x)} ${f(y)}) scale(${scale}) translate(${f(-x)} ${f(-y)})">${svg}</g>`;
  };
  const tilt = pose.tilt;
  const hairPts = (arr, dx = 0) => arr.map(([x, y]) => [HX(x) + dx, HY(y)]);
  const backOff = headMode === 'P' ? -0.1 * Wh : 0;
  const headGroupOpen = `<g transform="rotate(${tilt} ${f(hc[0])} ${f(hc[1] + Hh)})">`;

  /* ---- hair back layer sits BEHIND the body (falls behind the shoulders) ---- */
  const hairBackD = () => hs.scallopBack ? scallop(HX(hs.scallopBack[0]), HY(hs.scallopBack[1]), hs.scallopBack[2] * Wh, hs.scallopBack[3] * Hh * 1.2, hs.scallopBack[4], hs.scallopBack[5]) : smooth(hairPts(hs.back, headMode === 'P' ? -4 : 0), true) + (hs.back2 ? ' ' + smooth(hairPts(hs.back2, headMode === 'P' ? -4 : 0), true) : '');
  if (headMode !== 'B') {
    out.push(headGroupOpen + path(hairBackD(), hairCol) + (hs.bun ? path(smooth(cloud(HX(hs.bun[0]), HY(hs.bun[1]), hs.bun[2] * Wh, 5, 0.08), true), hairCol) : '') + '</g>');
  }

  /* ---- legs ---- */
  const leg = (L, far) => {
    const kneeW = 13.5 * build, hipW = 17 * build, ankW = 10.5;
    const pts = [L.hip, L.knee, L.ank], ws = [hipW, kneeW, ankW];
    let s = '';
    if (isDress && !pose.seated) { // bare legs below a skirt
      s += path(tube([add(L.hip, [0, 30]), L.knee, L.ank], [kneeW * 0.8, kneeW * 0.72, ankW * 0.9]), skin);
    } else s += path(tube(pts, ws), trousers);
    if (!isDress || pose.seated) s += line(`M${f(L.knee[0] - 4)} ${f(L.knee[1] - 4)} C${f(L.knee[0])} ${f(L.knee[1] - 1)} ${f(L.knee[0] + 3)} ${f(L.knee[1] - 2)} ${f(L.knee[0] + 5)} ${f(L.knee[1] - 5)}`);
    s += drawShoe(L.ank, L.ft, shoeKind, shoeCol, '#F4F0E6');
    return s;
  };
  out.push(leg(pose.legF, true));
  out.push(leg(pose.legN, false));

  /* ---- torso (curved, tapered, shoulder-tilted) ---- */
  const mid1 = lerp(S, P, 0.38), mid2 = lerp(S, P, 0.72);
  const sl = lean * 0.15;
  const torsoPts = isDress && !pose.seated ? [
    [S[0] - 8, S[1] - 1], [S[0] - sw, S[1] + 5 + sl], [mid1[0] - 21 * build, mid1[1]], [mid2[0] - 16 * build, mid2[1]],
    [P[0] - 34 * build, P[1] + 40], [P[0] - 8, P[1] + 50], [P[0] + 14, P[1] + 44], [P[0] + 36 * build, P[1] + 42],
    [mid2[0] + 17 * build, mid2[1]], [mid1[0] + 22 * build, mid1[1]], [S[0] + sw, S[1] + 5 - sl], [S[0] + 8, S[1] - 1]] : [
    [S[0] - 8, S[1] - 1], [S[0] - sw, S[1] + 5 + sl], [mid1[0] - 21 * build, mid1[1]], [mid2[0] - 17 * build, mid2[1]], [P[0] - hw - 3, P[1] + 8],
    [P[0], P[1] + 15], [P[0] + hw + 3, P[1] + 8], [mid2[0] + 18 * build, mid2[1]], [mid1[0] + 22 * build, mid1[1]], [S[0] + sw, S[1] + 5 - sl], [S[0] + 8, S[1] - 1]];
  const torsoD = smooth(torsoPts, true);
  const clipId = 'c' + (uid++);
  defs.push(`<clipPath id="${clipId}"><path d="${torsoD}"/></clipPath>`);

  /* ---- arms (sleeves, cuffs, skin hands) ---- */
  const sleeveCol = garment === 'jacket' ? (r() < 0.5 ? '#6B4A32' : '#3B3F4A') : garment === 'dress' ? top : top;
  const rolled = garment === 'shirt' && r() < 0.4;
  const arm = (a) => {
    const el = a.el, wr = a.wr, sh = a.sh;
    const elb = lerp(sh, wr, 0.5);
    const bend = [el[0], el[1]];
    void elb;
    let s = path(tube([sh, bend, wr], [14 * build, 12 * build, 9.5 * build]), sleeveCol);
    if (rolled) s += path(tube([lerp(bend, wr, 0.15), wr], [10.5, 9]), skin);
    const cuff = lerp(bend, wr, 0.82);
    s += line(`M${f(cuff[0] - 5)} ${f(cuff[1] - 1)} Q${f(cuff[0])} ${f(cuff[1] + 3)} ${f(cuff[0] + 5)} ${f(cuff[1] - 1)}`);
    if (!pose.pockets) s += drawHand(wr, bend, skin);
    return s;
  };

  /* ---- garment surface ---- */
  const garmentSvg = () => {
    let s = path(torsoD, top);
    if (pattern === 'stripes') { let st = ''; for (let y = S[1]; y < P[1] + 50; y += 11) st += `<path d="M${S[0] - 40} ${f(y)} C${S[0] - 10} ${f(y + 2)} ${S[0] + 10} ${f(y - 2)} ${S[0] + 40} ${f(y)}" stroke="${under}" stroke-width="3.2" fill="none" opacity=".85"/>`; s += `<g clip-path="url(#${clipId})">${st}</g>`; }
    if (pattern === 'checks') { let st = ''; for (let y = S[1]; y < P[1] + 50; y += 13) st += `<path d="M${S[0] - 40} ${f(y)} L${S[0] + 40} ${f(y)}" stroke="${under}" stroke-width="2" fill="none" opacity=".7"/>`; for (let x = S[0] - 34; x < S[0] + 36; x += 13) st += `<path d="M${f(x)} ${S[1] - 4} L${f(x + (P[0] - S[0]) * 0.1)} ${P[1] + 50}" stroke="${under}" stroke-width="2" fill="none" opacity=".7"/>`; s += `<g clip-path="url(#${clipId})">${st}</g>`; }
    if (garment === 'sweater') {
      const x = P[0], y = P[1];
      s += line(`M${f(x - hw - 1)} ${f(y + 4)} Q${f(x)} ${f(y + 12)} ${f(x + hw + 1)} ${f(y + 4)}`);
      for (const dx of [-10, -3, 4, 11]) {
        const rise = Math.abs(dx) * 0.25;
        s += line(`M${f(x + dx)} ${f(y + 8 - rise)} L${f(x + dx + 0.6)} ${f(y + 13 - rise)}`);
      }
    }
    s += path(torsoD, 'none');
    return s;
  };

  /* ---- assemble ---- */
  // far arm first
  out.push(arm({ sh: J.farSh, el: J.farEl, wr: J.farWr }));
  out.push(garmentSvg());
  // neck + collar / neckline
  const neckTop = [hc[0] + 2, hc[1] + Hh - 6], neckBase = [S[0] + 1, S[1] - 2];
  const neckD = tube([neckTop, neckBase], [13, 17]);
  const garmentFront = !isBack;
  out.push(path(neckD, skin));
  if (garmentFront) {
    if (garment === 'sweater' || garment === 'dress') out.push(path(`M${f(S[0] - 10)} ${f(S[1] - 2)} C${f(S[0] - 6)} ${f(S[1] + 7)} ${f(S[0] + 6)} ${f(S[1] + 7)} ${f(S[0] + 10)} ${f(S[1] - 2)} C${f(S[0] + 6)} ${f(S[1] - 5)} ${f(S[0] - 6)} ${f(S[1] - 5)} ${f(S[0] - 10)} ${f(S[1] - 2)} Z`, top, SWI));
    if (garment === 'shirt') { out.push(path(`M${f(S[0] - 11)} ${f(S[1] - 3)} C${f(S[0] - 14)} ${f(S[1] + 6)} ${f(S[0] - 4)} ${f(S[1] + 10)} ${f(S[0] + 1)} ${f(S[1] + 8)} L${f(S[0] - 3)} ${f(S[1] - 3)} Z`, '#FBF8EF', SWI)); out.push(path(`M${f(S[0] + 11)} ${f(S[1] - 3)} C${f(S[0] + 14)} ${f(S[1] + 6)} ${f(S[0] + 4)} ${f(S[1] + 10)} ${f(S[0] - 1)} ${f(S[1] + 8)} L${f(S[0] + 3)} ${f(S[1] - 3)} Z`, '#FBF8EF', SWI)); out.push(line(`M${f(S[0])} ${f(S[1] + 9)} L${f(S[0])} ${f(P[1] - 6)}`)); }
    if (garment === 'jacket') { out.push(path(smooth([[S[0] - 9, S[1] - 2], [S[0] + 9, S[1] - 2], [S[0] + 6, S[1] + 20], [S[0] + 3, P[1] - 4], [S[0] - 3, P[1] - 4], [S[0] - 6, S[1] + 20]], true), under, SWI)); out.push(line(`M${f(S[0] - 9)} ${f(S[1] - 2)} C${f(S[0] - 14)} ${f(S[1] + 14)} ${f(S[0] - 12)} ${f(mid2[1])} ${f(S[0] - 6)} ${f(P[1] + 6)}`)); out.push(line(`M${f(S[0] + 9)} ${f(S[1] - 2)} C${f(S[0] + 14)} ${f(S[1] + 14)} ${f(S[0] + 12)} ${f(mid2[1])} ${f(S[0] + 6)} ${f(P[1] + 6)}`)); }
    if (garment === 'scarf') out.push(path(smooth([[S[0] - 15, S[1] - 6], [S[0], S[1] - 1], [S[0] + 15, S[1] - 6], [S[0] + 13, S[1] + 7], [S[0], S[1] + 12], [S[0] - 13, S[1] + 7]], true), '#C45D3E', SWI) + path(smooth([[S[0] + 4, S[1] + 8], [S[0] + 14, S[1] + 8], [S[0] + 16, S[1] + 38], [S[0] + 6, S[1] + 40]], true), '#C45D3E', SWI));
  } else { // back view: collar line + coat seam
    out.push(line(`M${f(S[0] - 9)} ${f(S[1] - 1)} C${f(S[0] - 3)} ${f(S[1] + 4)} ${f(S[0] + 3)} ${f(S[1] + 4)} ${f(S[0] + 9)} ${f(S[1] - 1)}`));
    if (garment === 'jacket') out.push(line(`M${f(S[0])} ${f(S[1] + 4)} L${f(S[0] + 1)} ${f(P[1] + 10)}`));
    if (backDetail === 'hood') { // hood draped over the collar
      out.push(path(smooth([[S[0] - 23, S[1] + 4], [S[0] - 16, S[1] - 11], [S[0], S[1] - 15], [S[0] + 16, S[1] - 11], [S[0] + 23, S[1] + 4], [S[0] + 17, S[1] + 21], [S[0], S[1] + 27], [S[0] - 17, S[1] + 21]], true), dark(top), SW));
      out.push(line(`M${f(S[0] - 13)} ${f(S[1] + 8)} C${f(S[0] - 5)} ${f(S[1] + 18)} ${f(S[0] + 5)} ${f(S[1] + 18)} ${f(S[0] + 13)} ${f(S[1] + 8)}`));
    }
    if (backDetail === 'flaps') { // collar flaps + centre seam
      out.push(path(`M${f(S[0] - 13)} ${f(S[1] - 3)} C${f(S[0] - 18)} ${f(S[1] + 4)} ${f(S[0] - 14)} ${f(S[1] + 12)} ${f(S[0] - 4)} ${f(S[1] + 12)} L${f(S[0] - 2)} ${f(S[1] - 1)} Z`, dark(top, 0.88), SWI));
      out.push(path(`M${f(S[0] + 13)} ${f(S[1] - 3)} C${f(S[0] + 18)} ${f(S[1] + 4)} ${f(S[0] + 14)} ${f(S[1] + 12)} ${f(S[0] + 4)} ${f(S[1] + 12)} L${f(S[0] + 2)} ${f(S[1] - 1)} Z`, dark(top, 0.88), SWI));
      out.push(line(`M${f(S[0])} ${f(S[1] + 12)} C${f(S[0] + 2)} ${f(mid1[1])} ${f(S[0] - 1)} ${f(mid2[1])} ${f(S[0])} ${f(P[1] + 12)}`));
    }
  }
  // trouser waist / belt hint under hem for non-dress
  if (!isDress) out.push(line(`M${f(P[0] - hw - 1)} ${f(P[1] + 5)} C${f(P[0] - 6)} ${f(P[1] + 9)} ${f(P[0] + 6)} ${f(P[1] + 9)} ${f(P[0] + hw + 1)} ${f(P[1] + 5)}`));
  // backpack (back view) or tote bag
  let backpackSvg = ''; if (backDetail === 'backpack') backpackSvg = boundHeldProp(path(smooth([[S[0] - 24, S[1] + 8], [S[0] - 8, S[1] + 4], [S[0] + 20, S[1] + 8], [S[0] + 22, S[1] + 46], [S[0] + 4, S[1] + 52], [S[0] - 22, S[1] + 44]], true), pick(r, ['#B5483A', '#3E5C8A', '#6F7A3E']), SW), 52, 53, S[0], S[1] + 24);
  else if (!isBack && r() < 0.28 && !pose.crossed && !pose.box) { out.push(line(`M${f(S[0] - 14)} ${f(S[1] - 1)} C${f(S[0] + 4)} ${f(mid1[1])} ${f(S[0] + 16)} ${f(mid2[1])} ${f(P[0] + 22)} ${f(P[1] + 8)}`)); out.push(boundHeldProp(path(smooth([[P[0] + 12, P[1] + 6], [P[0] + 40, P[1] + 4], [P[0] + 42, P[1] + 40], [P[0] + 14, P[1] + 42]], true), '#F2E8D5', SW), 36, 45, P[0] + 22, P[1] + 8)); }
  // near arm over the torso
  out.push(arm({ sh: J.nearSh, el: J.nearEl, wr: J.nearWr }));
  if (pose.crossed) out.push(arm({ sh: J.farSh, el: J.farEl, wr: J.farWr }));
  if (pose.holdCup && opts.held === 'pint') {
    const w = J.nearWr;
    out.push(boundHeldProp(`<g transform="translate(${f(w[0])} ${f(w[1])})">` +
      path('M-9 -18 Q0 -22 9 -18 L6 9 Q0 12 -6 9 Z', '#FFF6D8', SWI) +
      path('M-7 -12 Q0 -9 7 -12 L5 7 Q0 9 -5 7 Z', '#D68A36', SWI) +
      line('M-9 -18 Q0 -14 9 -18 M-4 -8 L-3 4') + '</g>', 40, 36, w[0], w[1]));
    out.push(drawHand(w, J.nearEl, skin));
  } else if (pose.holdCup) {
    const w = J.nearWr;
    out.push(boundHeldProp(`<g transform="translate(${f(w[0] + 11)} ${f(w[1] - 3)})">`
      + path('M8 -13 C23 -17 26 3 9 4 L9 -1 C18 -3 19 -12 9 -9 Z', '#F4EADD', SWI)
      + path('M-11 -16 C-5 -22 7 -21 12 -16 L10 7 C6 12 -6 12 -9 7 Z', '#FFF9EF', SWI)
      + path('M-10 -16 Q1 -10 11 -16 Q0 -21 -10 -16 Z', '#80543F', SWI)
      + line('M-6 -7 L-5 3') + '</g>', 40, 36, w[0], w[1]));
    out.push(drawHand(w, J.nearEl, skin));
  }
  if (arch === 'elderly' && [0, 6, 7, 8, 9].includes(poseIdx) && !pose.seated) { const w = J.nearWr; out.push(`<path d="M${f(w[0])} ${f(w[1] + 6)} L${f(w[0] + 5)} -2" stroke="${INK}" stroke-width="${f(SW * 1.8 + 3)}" stroke-linecap="round" fill="none"/><path d="M${f(w[0])} ${f(w[1] + 6)} L${f(w[0] + 5)} -2" stroke="#8A6A44" stroke-width="3" stroke-linecap="round" fill="none"/>`); }
  if (overlay === 'lanyard' && garmentFront) {
    const x = S[0], y = S[1];
    out.push(`<g transform="translate(${f(x)} ${f(y)})">` +
      path('M-12 1 L2 41 L16 3 L12 3 L2 34 L-8 1 Z', '#E63946', SWI) +
      path('M-6 39 L10 39 L10 57 L-6 57 Z', '#FFFFFF', SWI) + line('M-3 45 L7 45 M-3 49 L5 49') + '</g>');
  }
  if (overlay === 'poncho') { const px=S[0], py=S[1]; out.push(path(smooth([[px-30,py-6],[px,py-14],[px+30,py-6],[px+40,py+78],[px+10,py+92],[px-24,py+90],[px-42,py+76]], true, 0.4), '#FFD166', SW) + line(`M${f(px-8)} ${f(py-12)} L${f(px-2)} ${f(py+84)}`)); }
  if (backpackSvg) out.push(backpackSvg); // back view: backpack drawn AFTER torso and arms so sleeves never cover its top
  if (pose.box && opts.held === 'campChair') {
    out.push(boundHeldProp(path('M23 -133 Q48 -145 78 -131 L73 -104 Q46 -113 27 -102 Z', '#569494', SW) +
      line('M28 -131 L72 -73 M74 -129 L31 -73 M36 -130 Q54 -136 71 -129 M33 -110 L71 -111'), 65, 75, J.nearWr[0], J.nearWr[1]));
    out.push(drawHand(J.nearWr, J.nearEl, skin));
  } else if (pose.box) out.push(boundHeldProp(path(smooth([[22, -138], [76, -142], [80, -88], [24, -84]], true, 0.5), '#C99B5E', SW) + line('M28 -124 C45 -122 62 -124 76 -126') + line('M50 -141 C50 -120 51 -104 50 -87'), 65, 67, J.nearWr[0], J.nearWr[1]));

  /* ---- head (skin + ears + face), then front hair ---- */
  out.push(headGroupOpen);
  const outline = HEADS[headKey].map(([x, y]) => [HX(x), HY(y)]);
  const dFace = headMode === 'F' ? 0.15 : 0;
  // head skin: 3/4 uses a soft jaw template; PROFILE uses a contour whose nose protrudes past the face with a mouth notch below it
  const eyeY = HY(0.575);
  const noseTip = pick(r, [0.63, 0.68]); // button vs slight hook
  const profileD = () => { const X = (n) => f(HX(n)), Y = (n) => f(HY(n)); return `M${X(-.10)} ${Y(0)} C${X(.18)} ${Y(-.01)} ${X(.40)} ${Y(.08)} ${X(.46)} ${Y(.28)} C${X(.49)} ${Y(.38)} ${X(.49)} ${Y(.47)} ${X(.50)} ${Y(.52)} C${X(.54)} ${Y(.56)} ${X(noseTip)} ${Y(.59)} ${X(noseTip)} ${Y(.65)} C${X(noseTip)} ${Y(.70)} ${X(.58)} ${Y(.71)} ${X(.51)} ${Y(.70)} C${X(.49)} ${Y(.72)} ${X(.51)} ${Y(.74)} ${X(.49)} ${Y(.755)} C${X(.45)} ${Y(.775)} ${X(.45)} ${Y(.79)} ${X(.49)} ${Y(.80)} C${X(.52)} ${Y(.82)} ${X(.50)} ${Y(.85)} ${X(.46)} ${Y(.88)} C${X(.42)} ${Y(.96)} ${X(.32)} ${Y(1)} ${X(.18)} ${Y(1)} C${X(-.04)} ${Y(1)} ${X(-.30)} ${Y(.96)} ${X(-.44)} ${Y(.78)} C${X(-.52)} ${Y(.64)} ${X(-.54)} ${Y(.30)} ${X(-.42)} ${Y(.14)} C${X(-.34)} ${Y(.04)} ${X(-.22)} ${Y(0)} ${X(-.10)} ${Y(0)} Z`; };
  const headD = headMode === 'P' ? profileD() : smooth(outline, true);
  out.push(path(headD, skin));
  // ear: slightly behind centre in profile, on the near side in 3/4
  const earX = headMode === 'P' ? HX(-0.08) : HX(-0.5);
  if (headMode !== 'B') out.push(path(`M${f(earX + 1)} ${f(eyeY - 8)} C${f(earX - 9)} ${f(eyeY - 9)} ${f(earX - 9)} ${f(eyeY + 9)} ${f(earX + 1)} ${f(eyeY + 8)}`, skin) + line(`M${f(earX - 3)} ${f(eyeY - 3)} C${f(earX - 5)} ${f(eyeY)} ${f(earX - 4)} ${f(eyeY + 3)} ${f(earX - 1)} ${f(eyeY + 4)}`));
  // face
  if (headMode !== 'B') {
    const fcx = HX(dFace), er = Wh * 0.058; // punchy dot eyes (5.8% of head width)
    // Match the expression to the action. An authored vignette can override both mood and gaze.
    const mood = opts.expression || (pose.overShoulder ? 'surprised'
      : pose.holdCup || pose.box || poseIdx === 2 ? 'focused'
      : (poseIdx === 6 || pose.shrug) ? pick(acting, ['smile', 'smile', 'amused', 'neutral'])
      : pick(acting, ['neutral', 'neutral', 'smile', 'smile', 'amused']));
    const expr = { neutral: 'flat', smile: 'smile', amused: 'laugh', focused: 'flat', surprised: 'panic' }[mood];
    const gaze = opts.gaze || (pose.holdCup || pose.box || poseIdx === 2 ? 'down' : pose.overShoulder ? 'back' : 'ahead');
    const pupilX = gaze === 'back' ? -2.0 : gaze === 'ahead' ? 1.35 : 0;
    const pupilY = gaze === 'down' ? 1.4 : 0;
    const eyesX = headMode === 'F' ? [fcx - Wh * 0.145, fcx + Wh * 0.145] : [HX(0.36)];
    for (const [i, x] of eyesX.entries()) {
      const y = eyeY, showWhite = gaze !== 'ahead' || mood !== 'neutral';
      if (showWhite) {
        const rw = headMode === 'P' ? 4.8 : 5.8, rh = mood === 'surprised' ? 5.5 : 4.6;
        out.push(path(`M${f(x - rw)} ${f(y)} Q${f(x)} ${f(y - rh * 1.35)} ${f(x + rw)} ${f(y)} Q${f(x)} ${f(y + rh * 1.55)} ${f(x - rw)} ${f(y)} Z`, '#FFFAEC', SWI * 0.75));
      }
      const radius = showWhite ? Math.min(2.1, er * 0.62) : er;
      const px = x + pupilX, py = y + pupilY;
      out.push(`<path d="M${f(px - radius)} ${f(py)} a${f(radius)} ${f(radius)} 0 1 0 ${f(radius * 2)} 0 a${f(radius)} ${f(radius)} 0 1 0 ${f(-radius * 2)} 0 Z" fill="${INK}"/>`);
      if (mood === 'neutral' && !showWhite) continue;
      const lift = mood === 'surprised' ? 10 : 7.5 + (i === 1 && mood === 'amused' ? 1.4 : 0);
      out.push(line(`M${f(x - 4.7)} ${f(y - lift)} Q${f(x)} ${f(y - lift - (mood === 'surprised' ? 5 : 2.6))} ${f(x + 4.5)} ${f(y - lift + 0.5)}`));
    }
    // nose: tiny single stroke between the eyes (3/4 only; profile has the protruding silhouette)
    if (headMode === 'F') {
      const nx = fcx + Wh * 0.05, ny = eyeY + 3.5;
      const noseK = pick(r, ['C', 'L', 'button']);
      out.push(line(noseK === 'C' ? `M${f(nx - 0.2)} ${f(ny - 2.6)} C${f(nx + 2.6)} ${f(ny - 0.6)} ${f(nx + 2.6)} ${f(ny + 2)} ${f(nx - 1.2)} ${f(ny + 2.8)}` : noseK === 'L' ? `M${f(nx - 0.4)} ${f(ny - 3.4)} L${f(nx - 0.8)} ${f(ny + 2)} L${f(nx + 2.6)} ${f(ny + 2.2)}` : `M${f(nx - 2)} ${f(ny + 1.6)} C${f(nx - 0.8)} ${f(ny + 3.2)} ${f(nx + 0.8)} ${f(ny + 3.2)} ${f(nx + 2)} ${f(ny + 1.6)}`));
    }
    // mouth: bolder and wider, with open D-smiles (pink tongue) and white-toothed grins
    const ms = headMode === 'P' ? 0.55 : 1;
    const mx = headMode === 'F' ? fcx + Wh * 0.03 : HX(0.41), my = eyeY + Hh * 0.18;
    const mline = (d) => path(d, 'none', SWI * 1.35);
    const dShape = () => `M${f(mx - 7 * ms)} ${f(my - 1.5)} C${f(mx - 3 * ms)} ${f(my - 2.4)} ${f(mx + 3 * ms)} ${f(my - 2.4)} ${f(mx + 7 * ms)} ${f(my - 1.5)} C${f(mx + 6 * ms)} ${f(my + 7)} ${f(mx - 6 * ms)} ${f(my + 7)} ${f(mx - 7 * ms)} ${f(my - 1.5)} Z`;
    if (expr === 'smile') out.push(mline(`M${f(mx - 6.5 * ms)} ${f(my)} C${f(mx - 2.5 * ms)} ${f(my + 4.4)} ${f(mx + 2.5 * ms)} ${f(my + 4.4)} ${f(mx + 6.5 * ms)} ${f(my - 0.8)}`));
    else if (expr === 'flat') out.push(mline(`M${f(mx - 5 * ms)} ${f(my + 0.6)} L${f(mx + 5 * ms)} ${f(my + 0.6)}`));
    else if (expr === 'panic') out.push(`<path d="M${f(mx)} ${f(my - 3)} C${f(mx + 4.6)} ${f(my - 3)} ${f(mx + 4.6)} ${f(my + 5.6)} ${f(mx)} ${f(my + 5.6)} C${f(mx - 4.6)} ${f(my + 5.6)} ${f(mx - 4.6)} ${f(my - 3)} ${f(mx)} ${f(my - 3)} Z" fill="#7B2D26" stroke="${INK}" stroke-width="${f(SWI)}" stroke-linejoin="round"/>`);
    else if (expr === 'laugh') out.push(path(dShape(), '#7B2D26', SWI) + `<path d="M${f(mx - 3.8 * ms)} ${f(my + 5.2)} C${f(mx - 2 * ms)} ${f(my + 2.6)} ${f(mx + 2 * ms)} ${f(my + 2.6)} ${f(mx + 3.8 * ms)} ${f(my + 5.2)} C${f(mx + 2 * ms)} ${f(my + 6.8)} ${f(mx - 2 * ms)} ${f(my + 6.8)} ${f(mx - 3.8 * ms)} ${f(my + 5.2)} Z" fill="#E98A9A"/>`);
    // optional soft blush (30%): flat peach oval, no outline
    if (r() < 0.3 && headMode === 'F') out.push(`<path d="M${f(eyesX[eyesX.length - 1] + 2)} ${f(eyeY + 7)} c4 -4 10 -2 9 3 c-1 4 -8 5 -9 -3 Z" fill="#F4A58A" opacity=".3"/>`);
  }
  // front hair (bangs / fringe / curls) wrapping the forehead + temples
  if (headMode === 'B') {
    out.push(path(hairBackD(), hairCol));
    out.push(path(smooth(outline.map(([x, y]) => [hc[0] + (x - hc[0]) * 1.05, hc[1] + (y - hc[1]) * 1.04 - 1]), true), hairCol));
    if (backDetail === 'ponytail') { // low ponytail with a hair tie
      out.push(path(smooth([[HX(-0.13), HY(0.62)], [HX(0.13), HY(0.62)], [HX(0.2), HY(1.0)], [HX(0.12), HY(1.5)], [HX(0.0), HY(1.72)], [HX(-0.13), HY(1.45)], [HX(-0.17), HY(1.0)]], true), hairCol));
      out.push(path(smooth([[HX(-0.15), HY(0.7)], [HX(0.15), HY(0.7)], [HX(0.15), HY(0.8)], [HX(-0.15), HY(0.8)]], true), '#C45D3E', SWI));
    }
    if (backDetail === 'clip') out.push(path(smooth([[HX(0.2), HY(0.36)], [HX(0.36), HY(0.4)], [HX(0.34), HY(0.5)], [HX(0.18), HY(0.46)]], true), '#E0A93B', SWI));
    out.push(line(`M${f(HX(0))} ${f(HY(-0.02))} C${f(HX(0.05))} ${f(HY(0.22))} ${f(HX(-0.04))} ${f(HY(0.42))} ${f(HX(0.02))} ${f(HY(0.6))}`));
    if (hs.bun) out.push(path(smooth(cloud(HX(hs.bun[0]), HY(hs.bun[1]), hs.bun[2] * Wh, 5, 0.08), true), hairCol));
  } else if (!hs.noFront && headwear === 'none') {
    out.push(path(hs.scallopFront ? scallop(HX(hs.scallopFront[0]), HY(hs.scallopFront[1]), hs.scallopFront[2] * Wh, hs.scallopFront[3] * Hh, hs.scallopFront[4], hs.scallopFront[5]) : smooth(hairPts(hs.front, 0), true), hairCol));
    for (const s of hs.strands.slice(0, 2)) out.push(line(smooth(s.map(([x, y]) => [HX(x), HY(y)]), false)));
    for (const [x0, y0, x1, y1, bend] of hs.loose || []) { // loose strands curving past the cheek
      const ax = HX(x0), ay = HY(y0), bx = HX(x1), by = HY(y1), cx = (ax + bx) / 2 + bend * Wh, cy = (ay + by) / 2, w = 2.4;
      out.push(path(`M${f(ax - w)} ${f(ay)} Q${f(cx - w)} ${f(cy)} ${f(bx)} ${f(by)} Q${f(cx + w + 2)} ${f(cy)} ${f(ax + w)} ${f(ay)} Z`, hairCol, SWI));
    }
  }
  // ---- modular accessories: facial hair, headwear, eyewear ----
  const fOff = headMode === 'F' ? dFace + 0.03 : headMode === 'P' ? 0.34 : 0, fSc = headMode === 'P' ? 0.55 : 1;
  const fp = (arr) => smooth(arr.map(([x, y]) => [HX(x * fSc + fOff), HY(y)]), true);
  if (headMode !== 'B') {
    if (facial === 'beard') out.push(path(smooth([[-.40,.64],[-.36,.82],[-.18,1.0],[0,1.05],[.18,1.0],[.36,.82],[.40,.64],[.28,.8],[.14,.88],[0,.9],[-.14,.88],[-.28,.8]].map(([x, y]) => [HX(x * (headMode === 'P' ? 0.8 : 1) + (headMode === 'P' ? 0.06 : dFace * 0.5)), HY(y)]), true), hairCol));
    if (facial === 'moustache') out.push(path(fp([[-.14,.69],[-.04,.665],[0,.685],[.04,.665],[.14,.69],[.1,.735],[0,.715],[-.1,.735]]), hairCol, SWI));
    if (facial === 'goatee') out.push(path(fp([[-.08,.86],[.08,.86],[.1,.98],[0,1.03],[-.1,.98]]), hairCol, SWI));
  }
  if (headwear !== 'none') {
    const hat = pick(rng(seed + 11), ['#C45D3E', '#3E5C8A', '#2F4B6E', '#8DA37B', '#6F7A3E', '#E0A93B', '#3B3F4A']);
    const hp = (arr) => smooth(arr.map(([x, y]) => [HX(x), HY(y)]), true);
    const lowY = headMode === 'B' ? 0.3 : 0;
    if (headwear === 'bucket') {
      out.push(path(hp([[-.63,.36],[-.69,.29],[-.48,.13],[-.37,-.17],[.34,-.18],[.48,.12],[.69,.29],[.64,.37],[0,.42]]), hat));
      out.push(path(hp([[-.51,.15],[0,.22],[.51,.15],[.58,.28],[0,.34],[-.58,.28]]), dark(hat, .82), SWI));
    }
    if (headwear === 'hard') { out.push(path(hp([[-.58,.26+lowY],[-.54,-.02],[-.3,-.17],[.1,-.19],[.42,-.1],[.58,.12],[.6,.26+lowY],[0,.2]]), '#F2C230')); out.push(line(`M${f(HX(-.02))} ${f(HY(-.18))} L${f(HX(.02))} ${f(HY(.2))}`)); }
    if (headwear === 'beanie') { out.push(path(hp([[-.55,.34+lowY],[-.55,.12],[-.36,-.06],[0,-.16],[.36,-.06],[.55,.12],[.55,.34+lowY],[.3,.30],[0,.28],[-.3,.30]]), hat)); out.push(path(hp([[-.56,.27+lowY],[.56,.27+lowY],[.58,.4+lowY],[-.58,.4+lowY]]), dark(hat, 0.85), SWI)); }
    if (headwear === 'cap') { out.push(path(hp([[-.53,.3+lowY],[-.5,.05],[-.3,-.09],[.1,-.11],[.42,-.03],[.54,.18],[.52,.32+lowY],[0,.26],[-.3,.3]]), hat)); if (headMode !== 'B') out.push(path(hp([[.28,.25],[.74,.29],[.8,.36],[.3,.36]]), dark(hat, 0.8), SWI)); }
    if (headwear === 'scarf') { out.push(path(hp([[-.55,.42+lowY],[-.54,.1],[-.34,-.05],[0,-.1],[.34,-.05],[.54,.1],[.55,.42+lowY],[.3,.28],[0,.2],[-.3,.28]]), hat)); out.push(path(hp([[-.58,.5],[-.7,.56],[-.64,.7],[-.52,.58]]), dark(hat, 0.85), SWI)); out.push(line(`M${f(HX(-.3))} ${f(HY(.02))} C${f(HX(-.1))} ${f(HY(.12))} ${f(HX(.2))} ${f(HY(.12))} ${f(HX(.4))} ${f(HY(.02))}`)); }
  }
  if (headMode === 'F' || headMode === 'P') {
    const fcx = HX(dFace), single = headMode === 'P', ex = single ? [HX(0.36)] : [fcx - Wh * 0.145, fcx + Wh * 0.145];
    if (eyewear === 'round') { for (const x of ex) out.push(`<path d="M${f(x - 7)} ${f(eyeY)} C${f(x - 7)} ${f(eyeY - 6)} ${f(x + 7)} ${f(eyeY - 6)} ${f(x + 7)} ${f(eyeY)} C${f(x + 7)} ${f(eyeY + 6)} ${f(x - 7)} ${f(eyeY + 6)} ${f(x - 7)} ${f(eyeY)} Z" fill="none" stroke="${INK}" stroke-width="${f(SWI)}"/>`); if (!single) out.push(line(`M${f(ex[0] + 7)} ${f(eyeY)} L${f(ex[1] - 7)} ${f(eyeY)}`)); }
    if (eyewear === 'thick') { for (const x of ex) out.push(`<path d="M${f(x - 8)} ${f(eyeY - 4)} C${f(x - 4)} ${f(eyeY - 6)} ${f(x + 4)} ${f(eyeY - 6)} ${f(x + 8)} ${f(eyeY - 4)} L${f(x + 8)} ${f(eyeY + 3)} C${f(x + 4)} ${f(eyeY + 6)} ${f(x - 4)} ${f(eyeY + 6)} ${f(x - 8)} ${f(eyeY + 3)} Z" fill="#FFFFFF" fill-opacity=".35" stroke="${INK}" stroke-width="${f(SWI * 2.1)}" stroke-linejoin="round"/>`); if (!single) out.push(path(`M${f(ex[0] + 8)} ${f(eyeY - 1)} L${f(ex[1] - 8)} ${f(eyeY - 1)}`, 'none', SWI * 1.6)); }
    if (eyewear === 'sun') { for (const x of ex) out.push(`<path d="M${f(x - 8)} ${f(eyeY - 5)} C${f(x - 3)} ${f(eyeY - 7)} ${f(x + 3)} ${f(eyeY - 7)} ${f(x + 8)} ${f(eyeY - 5)} C${f(x + 9)} ${f(eyeY + 3)} ${f(x + 3)} ${f(eyeY + 7)} ${f(x)} ${f(eyeY + 6)} C${f(x - 3)} ${f(eyeY + 7)} ${f(x - 9)} ${f(eyeY + 3)} ${f(x - 8)} ${f(eyeY - 5)} Z" fill="#2b2b30" stroke="${INK}" stroke-width="${f(SWI)}" stroke-linejoin="round"/>`); if (!single) out.push(line(`M${f(ex[0] + 8)} ${f(eyeY - 3)} L${f(ex[1] - 8)} ${f(eyeY - 3)}`)); }
  }
  if (overlay === 'snorkel' && headMode !== 'B') { const x0=HX(headMode==='F'?dFace+.3:.36), y0=HY(.62); out.push(path(smooth([[x0-12,y0-3],[x0+12,y0-3],[x0+12,y0+9],[x0-12,y0+9]],true,0.3),'#3E5C8A',SWI)); out.push(line(`M${f(x0+12)} ${f(y0)} C${f(x0+30)} ${f(y0-20)} ${f(x0+30)} ${f(y0-60)} ${f(x0+24)} ${f(y0-86)}`)); }
  if (overlay === 'glassHelmet') { const cx=HX(headMode==='F'?dFace:0.3), cy=HY(.45), R=Wh*0.78; out.push(`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(R)}" ry="${f(R*1.02)}" fill="#BFE3F2" fill-opacity="0.28" stroke="${INK}" stroke-width="${SW}"/><path d="M${f(cx-R*.6)} ${f(cy-R*.4)} Q${f(cx-R*.35)} ${f(cy-R*.8)} ${f(cx)} ${f(cy-R*.85)}" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>`); }
  out.push('</g>');
  const wrap = arch === 'child' ? 'scale(0.64 0.64)' : arch === 'tall_lanky' ? 'scale(0.97 1.15)' : '';
  return { svg: `<defs>${defs.join('')}</defs>${wrap ? `<g transform="${wrap}">${out.join('')}</g>` : out.join('')}`, label: `${pose.name} · ${headMode === 'F' ? '3/4' : headMode === 'P' ? 'profile' : 'back'} · ${headKey}/${hairKey}` };
}


export { INK, SKIN, HAIR, TOPS, TROUSERS, SHOES, HAIR_KEYS, HEAD_KEYS };
