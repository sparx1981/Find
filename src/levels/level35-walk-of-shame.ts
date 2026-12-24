import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, unproject, wallQuad } from '../engine/iso';
import { ellipseFootprint, floorBoundary, rectangleFootprint } from '../engine/spatial';
import { looseDog } from './black-friday-props';
import { box, drum, fine, gold, ink, ivory, lamp, line, navy } from './iso-fittings';
import { object, refuseBin, signBoard } from './moving-props';
import { tree } from './outdoor-details';
import { distributeCast, supportedHunt, tiledDeck } from './scene-details';
import { bicycle, chat, floorLitter, leaf, lineUp, longTable, lowWall, oak, picnic, pink, plaque, player, pram, roundTable, serviceCounter, sky, slate, stall, tillPoint, tomato, walnut } from './venue-kit';
import { crossing, meadow, parked, roadway, washingLine } from './venue-props';
import { faceDown } from './venue-attractions';
import { doubleBed } from './venue-landmarks';
import { bottles, building, chipCones, cocktails, cone, gravestone, inflatable, neon, performer, sleeperBench, tat, taxi } from './venue-nightlife';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const paving = 0xe6d9c6, tarmac = 0x9a9ca3, grass = 0xa8c67f, stone = 0xe3d3b4, dawn = 0xf3b56b;
const shop = [tomato, 0x4a8fa8, leaf, dawn, 0x9270b5, 0xd9688f, 0x3f8f7a];

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics()); tiledDeck(g, { u0: -1300, v0: -1300, u1: 4700, v1: 4700 }, -2, paving, 82);
  meadow(g, { u0: 620, v0: -600, u1: 1340, v1: 1340 }, grass); meadow(g, { u0: 1960, v0: 2000, u1: 4400, v1: 4400 }, grass); meadow(g, { u0: -900, v0: 2360, u1: 1300, v1: 4400 }, 0xb4cd8a);
  roadway(g, { u0: -1300, v0: 1520, u1: 4700, v1: 1800 }, tarmac, 0xf4ead8); roadway(g, { u0: 1520, v0: -1300, u1: 1800, v1: 1506 }, tarmac, 0xf4ead8); roadway(g, { u0: 1520, v0: 1814, u1: 1800, v1: 4700 }, tarmac, 0xf4ead8); isoFloor(g, 1520, 1500, 280, 330, tarmac, 1, false);
  crossing(g, 1240, 1530, 240, 260, 'u'); crossing(g, 1840, 1530, 240, 260, 'u'); crossing(g, 1530, 1240, 260, 240, 'v'); crossing(g, 1530, 1850, 260, 240, 'v');
  tiledDeck(g, { u0: 900, v0: 1000, u1: 1060, v1: 1360 }, .4, stone, 46); tiledDeck(g, { u0: 2400, v0: 1990, u1: 2560, v1: 4300 }, .4, stone, 46); tiledDeck(g, { u0: 1960, v0: 2480, u1: 4300, v1: 2620 }, .4, stone, 46);
  // Park pond, with last night's flamingo
  { const p = P(2880, 2280); g.ellipse(p.x, p.y, 250, 118).fill(0xd9cfa8).stroke(ink).ellipse(p.x, p.y, 226, 102).fill(0x6fc0d2).stroke(fine); for (let i = 0; i < 20; i++) { const a = i * 2.4, r = 30 + (i * 37) % 165; g.moveTo(p.x + Math.cos(a) * r - 12, p.y + Math.sin(a) * r * .42).quadraticCurveTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * .42 - 6, p.x + Math.cos(a) * r + 12, p.y + Math.sin(a) * r * .42).stroke({ color: 0xd5eff2, width: 2.2 }); } }
  floorLitter(g, { u0: 200, v0: 1380, u1: 3600, v1: 1500 }, 90, [ivory, gold, neon], 6); floorLitter(g, { u0: 200, v0: 1820, u1: 1500, v1: 2300 }, 90, [ivory, gold, neon], 5); floorLitter(g, { u0: 1860, v0: 300, u1: 2300, v1: 1480 }, 80, [ivory, gold, tomato], 4);
}

function church(ctx: PaintCtx) {
  // St Judith of the Raised Eyebrow
  const r = { u0: 780, v0: 420, u1: 1180, v1: 900 };
  ctx.fixture(r, g => {
    box(g, r.u0, r.v0, 400, 480, 150, stone); const a = P(r.u0, r.v1, 150), b = P(r.u1, r.v1, 150), t = P(980, r.v1, 300), b2 = P(r.u1, r.v0, 150), t2 = P(980, r.v0, 300); g.poly([a.x, a.y, b.x, b.y, t.x, t.y]).fill(stone).stroke(ink).poly([b.x + 8, b.y + 4, b2.x + 8, b2.y - 2, t2.x, t2.y, t.x, t.y]).fill(0x8a6a78).stroke(ink); for (let i = 1; i < 6; i++) { const k = i / 6; line(g, { x: t.x + (b.x - t.x) * k, y: t.y + (b.y - t.y) * k }, { x: t2.x + (b2.x - t2.x) * k, y: t2.y + (b2.y - t2.y) * k }, 0x6e5260, 2.2); }
    for (const v of [470, 570, 670, 770]) { wallQuad(g, 'B', r.u1 + .8, v, v + 54, 30, 100, ivory); wallQuad(g, 'B', r.u1 + 1.2, v + 6, v + 48, 34, 96, [0x74a9c9, 0xe0a84f, 0xc96a7f, 0x7fb08a][v / 100 % 4 | 0]); const p = P(r.u1 + 1.4, v + 27, 34), q = P(r.u1 + 1.4, v + 27, 96); line(g, p, q, ivory, 3); }
    { const p = P(1070, r.v1 + 1, 190); g.circle(p.x, p.y, 24).fill(0xe0a84f).stroke(ink); for (let i = 0; i < 4; i++) { const k = i * Math.PI / 4; line(g, { x: p.x - Math.cos(k) * 22, y: p.y - Math.sin(k) * 22 }, { x: p.x + Math.cos(k) * 22, y: p.y + Math.sin(k) * 22 }, ivory, 3); } }
  });
  ctx.fixture({ u0: 800, v0: 860, u1: 960, v1: 1010 }, g => { box(g, 800, 860, 160, 150, 330, 0xd8c6a4); box(g, 792, 852, 176, 166, 14, stone, 330); const t = P(880, 935, 500), c = [P(792, 1018, 344), P(968, 1018, 344), P(968, 852, 344)]; g.poly([c[0].x, c[0].y, c[1].x, c[1].y, t.x, t.y]).fill(0x7c5d6b).stroke(ink).poly([c[1].x, c[1].y, c[2].x, c[2].y, t.x, t.y]).fill(0x68495a).stroke(ink); line(g, t, { x: t.x, y: t.y - 34 }, gold, 5); line(g, { x: t.x - 11, y: t.y - 23 }, { x: t.x + 11, y: t.y - 23 }, gold, 5); wallQuad(g, 'A', 1010.8, 842, 918, 0, 96, 0x7a4a34); for (const [u, z] of [[880, 270]]) { const p = P(u, 1011, z); g.circle(p.x, p.y, 28).fill(ivory).stroke(ink); line(g, p, { x: p.x - 13, y: p.y - 13 }, navy, 4); line(g, p, { x: p.x, y: p.y - 21 }, navy, 3); } wallQuad(g, 'A', 1011, 850, 910, 140, 206, 0x5b4a5a); wallQuad(g, 'B', 960.8, 905, 965, 236, 300, 0x5b4a5a); });
  signBoard(ctx, 1080, 1080, 140, 'SUNDAY SERVICE: WE SAW YOU', 0x7c5d6b, ivory); player(ctx, 1010, 1090, { pose: 'gesture', flip: false, expression: 'annoyed', archetype: 'elderly' }); lineUp(ctx, [[930, 1330], [930, 1080]], 46);
  for (const [i, [u, v, t]] of ([[660, 460, 'SLEPT IN'], [660, 620, 'MISSED THE BUS'], [660, 780, 'ONE LAST ONE'], [680, 1130, 'HERE LIES DAVE’S ALIBI'], [1210, 1000, 'NOT EVEN TIRED'], [1220, 1160, 'DO NOT DISTURB'], [700, 260, 'GONE TO PUB'], [900, 260, 'LEFT ON READ'], [1100, 250, 'HE CHOSE DARE']] as const).entries()) gravestone(ctx, u, v, t, [0xb6b9b8, 0xc6bda9][i % 2]); sleeperBench(ctx, 700, 1010, neon); inflatable(ctx, 1270, 820, 'ring', sky);
  for (const [i, t] of ['STILL ON MUTE', 'BLOCKED HIM', 'JUST RESTING', 'WENT FOR MILK', 'TOLD THE TRUTH', 'WORE IT ANYWAY', 'ONLY POPPED OUT', 'NO REFUNDS'].entries()) gravestone(ctx, 700 + i % 4 * 150, -330 + Math.floor(i / 4) * 210, t, [0xc6bda9, 0xb6b9b8][i % 2]); signBoard(ctx, 1180, -420, 122, 'QUIET PLEASE. SO HUNGOVER', leaf, ivory); sleeperBench(ctx, 1090, 120, tomato); faceDown(ctx, 760, 60, 0x9270b5); picnic(ctx, 1200, -120, shop[5], 4); tree(ctx, 1280, -250, 92, 0xeaa6b4, 1); tree(ctx, 660, -160, 88, 0x7fae6b, 0);
  for (const [a, b] of [[620, 860], [1100, 1340]] as const) lowWall(ctx, 'u', 1340, a, b, 40, 0xcdbd9c); lowWall(ctx, 'v', 1340, -200, 1340, 40, 0xcdbd9c);
}

function highStreet(ctx: PaintCtx) {
  const rows = [['BEANS & BAD IDEAS', shop[1], 0xf1e2cc, false], ['CHEMIST: AGAIN?', shop[2], 0xe4ecdf, true], ['WALK-IN WAXING (OW)', shop[5], 0xf3d6dd, false], ['HEAD OFFICE: PARACETAMOL', shop[4], 0xe0d6ea, true]] as const;
  for (const [i, [sign, plate, wall, tall]] of rows.entries()) building(ctx, { rect: { u0: 2080 + i * 430, v0: 860, u1: 2450 + i * 430, v1: 1180 }, h: tall ? 232 : 150, wall, roof: 0xb8735a, sign, plate, upstairs: tall, windows: tall ? 'curtains' : 'glass' });
  for (const [i, u] of [2060, 2490, 2920].entries()) building(ctx, { rect: { u0: u, v0: 330, u1: u + 360, v1: 640 }, h: i % 2 ? 150 : 232, wall: [0xe0d6ea, 0xf1e2cc, 0xe4ecdf][i], roof: 0xa9675a, sign: ['FLATS: HIS PLACE', 'NAN’S. SHE’S UP.', 'YOGA: ALREADY FULL'][i], plate: shop[i + 3], ink: i === 0 ? navy : ivory, upstairs: i % 2 === 0, windows: 'curtains' }); for (const [i, u] of [2060, 2490].entries()) building(ctx, { rect: { u0: u, v0: -160, u1: u + 360, v1: 130 }, h: 150, wall: [0xf3d6dd, 0xf1e2cc][i], roof: 0xb8735a, sign: ['PILLOW SHOP', 'SHOE REPAIRS: 1 HEEL'][i], plate: shop[i] });
  for (const [i, u] of [2100, 2300, 2520, 2740, 2960, 3180, 3400].entries()) roundTable(ctx, u, 1290 + i % 2 * 40, { umbrella: i % 2 ? undefined : shop[i % 7], laid: 'brunch', seat: shop[(i + 2) % 7], top: oak, seed: i }); signBoard(ctx, 2200, 1400, 124, 'FULL ENGLISH, HALF PRICE, NO JUDGING', shop[1], ivory); signBoard(ctx, 2860, 1400, 120, 'BLOODY MARYS. BLOODY GARYS.', tomato, ivory);
  // Bus stop: glitter, one heel, last night's tux
  ctx.fixture({ u0: 1880, v0: 1400, u1: 2060, v1: 1440 }, g => { box(g, 1880, 1400, 180, 8, 110, 0x9fc9d3); for (const u of [1880, 2052]) box(g, u, 1400, 8, 40, 122, slate); box(g, 1890, 1410, 160, 24, 8, oak, 28); box(g, 1872, 1392, 196, 60, 8, tomato, 122); }); for (const [u, v, f] of [[1910, 1470, false], [1970, 1470, true], [2030, 1465, true]] as const) player(ctx, u, v, { pose: u === 1970 ? 'phone' : 'carry', flip: f, expression: 'stressed' }); signBoard(ctx, 1860, 1330, 116, 'NEXT BUS: SHAME O’CLOCK', tomato, ivory);
  parked(ctx, [[2140, 1540, 'bus', tomato], [2700, 1680, 'hatch', dawn], [3200, 1540, 'van', shop[1]], [-60, 1680, 'estate', shop[4]], [700, 1540, 'hatch', shop[2]]]); for (const u of [300, 1080, 2460]) taxi(ctx, u, u === 1080 ? 1690 : 1540);
}

function terrace(ctx: PaintCtx) {
  const homes = ['No. 2: DON’T CALL ME', 'No. 4: WRONG HOUSE', 'No. 6: HIS WIFE’S IN', 'No. 8: AIRBNB, SORRY']; for (const [i, sign] of homes.entries()) building(ctx, { rect: { u0: 60 + i * 340, v0: 1960, u1: 340 + i * 340, v1: 2200 }, h: 232, wall: [0xe6b79a, 0xf1e2cc, 0xd7dfe3, 0xe9cf9a][i], roof: 0x95584a, sign, plate: shop[(i + 1) % 7], upstairs: true, windows: 'curtains', ink: i === 2 ? navy : ivory });
  // Leaving by the bedroom window, in a duvet, as is tradition
  ctx.prop(depth(1000, 2206) + 60, g => { const p = P(930, 2206, 206); for (let i = 0; i < 6; i++) g.ellipse(p.x + (i % 2) * 5, p.y + 20 + i * 21, 11, 14).fill([ivory, pink, sky][i % 3]).stroke(fine); g.ellipse(p.x + 2, p.y + 92, 15, 21).fill(0xffffff).stroke(ink).circle(p.x + 2, p.y + 65, 13).fill(0xe0ab84).stroke(ink).moveTo(p.x - 11, p.y + 63).arc(p.x + 2, p.y + 63, 13.5, Math.PI, 0).closePath().fill(walnut).stroke(fine); for (const x of [-5, 9]) { line(g, { x: p.x + x, y: p.y + 108 }, { x: p.x + x, y: p.y + 128 }, 0x26201e, 10); line(g, { x: p.x + x, y: p.y + 108 }, { x: p.x + x, y: p.y + 128 }, 0xe0ab84, 6); } for (const x of [-3, 8]) g.circle(p.x + x, p.y + 66, 2).fill(navy); }); signBoard(ctx, 1060, 2290, 112, 'CALL ME? (DON’T)', shop[5], ivory);
  washingLine(ctx, [140, 2520], [560, 2520], 3); washingLine(ctx, [740, 2560], [1180, 2560], 7); washingLine(ctx, [140, 2900], [560, 2900], 12); signBoard(ctx, 620, 2440, 118, 'WHOSE PANTS ARE THESE?', neon, ivory); chat(ctx, 660, 2660, 4);
  for (const [i, [u, v]] of [[300, 2700], [900, 2760], [1160, 2900], [640, 2960], [1000, 3120], [260, 3120], [1260, 2560], [700, 3260], [1240, 3300]].entries()) i % 3 === 1 ? picnic(ctx, u, v, shop[i % 7], i) : longTable(ctx, u, v, 170, 'u', { laid: 'brunch', bench: shop[i % 7], top: oak }); doubleBed(ctx, 420, 2560 + 60, 0x9270b5, 2); signBoard(ctx, 300, 2790 + 60, 116, 'HE SAID “MY PLACE”', 0x9270b5, ivory); for (const [a, b] of [[-200, 420], [560, 1300]] as const) lowWall(ctx, 'u', 2360, a, b, 40, leaf, true);
  for (const [i, u] of [120, 460, 800, 1140].entries()) object(ctx, u + 170, 2240, 36, 41, g => refuseBin(g, u + 170, 2240, i % 2 ? leaf : slate)); faceDown(ctx, 560, 2270, shop[3]);
}

function squareWest(ctx: PaintCtx) {
  for (const [i, v] of [140, 520, 900].entries()) building(ctx, { rect: { u0: 160, v0: v, u1: 480, v1: v + 310 }, h: i % 2 ? 150 : 232, wall: [0xe4ecdf, 0xf3d6dd, 0xf1e2cc][i], roof: 0xb8735a, sign: ['THE CROWN (SHUT, GO HOME)', 'KEBAB: STILL WARM', 'BAKERY: LOAFERS WELCOME'][i], plate: shop[i + 2], ink: i === 1 ? navy : ivory, upstairs: i % 2 === 0 }); for (const [i, v] of [420, 800, 1180].entries()) building(ctx, { rect: { u0: -320, v0: v, u1: -20, v1: v + 300 }, h: 150, wall: [0xe0d6ea, 0xe4ecdf, 0xf1e2cc][i], roof: 0xa9675a, sign: ['LOCKSMITH: BUSY', 'EX-HUSBAND STORAGE', 'GYM: TOMORROW'][i], plate: shop[i + 4] });
  for (const [i, [u, v]] of [[-740, 960], [-740, 1300 - 20], [1980, -560], [2380, -560]].entries()) building(ctx, { rect: { u0: u, v0: v, u1: u + 320, v1: v + 280 }, h: 150, wall: [0xe4ecdf, 0xf3d6dd, 0xe0d6ea, 0xe4ecdf][i], roof: 0xb8735a, sign: ['TOWELS & TEARS', 'CASH, NO JUDGING', 'FLORIST: GROVEL', 'GP: WALK IN, LIMP OUT'][i], plate: shop[i + 1], ink: i === 2 ? navy : ivory });
  stall(ctx, 240, 1290, 180, 'LOST SHOES', shop[5], tat);
}

function park(ctx: PaintCtx) {
  ctx.obstacle(rectangleFootprint({ u0: 2700, v0: 2130, u1: 3060, v1: 2430 })); inflatable(ctx, 2880, 2280, 'flamingo', 0xf58fb5); ctx.prop(depth(2960, 2320), g => { for (const [u, v] of [[2800, 2260], [2950, 2330], [2840, 2370]]) { const p = P(u, v); g.ellipse(p.x, p.y - 4, 14, 8).fill(ivory).stroke(fine).circle(p.x + 11, p.y - 14, 7).fill(leaf).stroke(fine).poly([p.x + 17, p.y - 14, p.x + 25, p.y - 11, p.x + 17, p.y - 10]).fill(gold).stroke({ ...fine, width: 1 }); } }); signBoard(ctx, 2680, 2460, 122, 'NO BATHING. NOT AGAIN, PHIL.', leaf, ivory);
  stall(ctx, 2020, 2080, 180, 'FARMERS’ MARKET', leaf, tat); stall(ctx, 2020, 2300, 180, 'HAIR OF THE DOG', shop[4], cocktails); stall(ctx, 2020, 2700, 180, 'CURE: £4', tomato, bottles); stall(ctx, 2270, 2700, 120, 'CHIPS', dawn, chipCones); looseDog(ctx, 2260, 2360); looseDog(ctx, 2660, 2060); lineUp(ctx, [[2250, 2090], [2330, 2380]], 44);
  // Sunrise yoga meets people who have not been to bed
  signBoard(ctx, 2620, 2760, 126, 'SUNRISE YOGA: DOWNWARD SPIRAL', shop[5], ivory); for (let i = 0; i < 12; i++) { const u = 2640 + i % 4 * 110, v = 2860 + Math.floor(i / 4) * 105; { const g = ctx.ground.addChild(new Graphics()); isoFloor(g, u - 34, v - 26, 74, 48, shop[i % 7]); } if (i === 5) faceDown(ctx, u - 40, v - 20, neon); else performer(ctx, u, v, 0, 'gesture', i % 3 ? 'focused' : 'stressed', i % 2 === 0); }
  for (const [u, v, c] of [[2620, 2000 - 60, neon], [3120, 2060, leaf], [2200, 2900, dawn], [2090, 3100, 0x9270b5], [3200, 2440, tomato]] as const) sleeperBench(ctx, u, v, c); for (const [i, [u, v]] of [[2220, 2540 - 60], [2360, 3060], [3160, 2260], [3080, 2680], [2160, 3240], [3260, 2160]].entries()) picnic(ctx, u, v, shop[i], i + 3);
  // A jogger herd, disgusting
  for (let i = 0; i < 9; i++) player(ctx, 2000 + i * 104, 2550 + i % 2 * 34, { pose: 'walk', flip: false, expression: 'focused' }); signBoard(ctx, 2980, 2640, 118, 'PARK RUN (PARK WALK, KEITH)', shop[1], ivory); bicycle(ctx, 1900, 2000, tomato); bicycle(ctx, 1880, 2520, shop[1]); pram(ctx, 2460, 2220, sky); pram(ctx, 1960, 1240, pink);
  for (const [i, [u, v, s]] of [[1920, 1960, 88], [2600, 2260 - 60, 90], [3260, 1980, 94], [3380, 2320, 90], [2160, 2560 + 90, 84], [2560, 3180, 92], [1920, 2980, 90], [1920, 3400, 88], [600, 120, 90], [1240, 420, 88], [1260, 620, 84], [620, 940, 84], [1240, 60, 92], [80, 2480, 84], [1360, 2700, 88], [1360, 3060, 90], [60, 2780, 88], [860, 2940, 86]].entries()) tree(ctx, u, v, s, [0x7fae6b, 0x92b56a, 0x6d9f72, 0xeaa6b4][i % 4], i % 2);
}

function pavements(ctx: PaintCtx) {
  for (const [u, v] of [[1450, 1450], [1870, 1870], [560, 1440], [2600, 1450], [3200, 1450], [1450, 2400], [1450, 700], [1870, 700], [700, 1860], [1870, 2700]] as const) ctx.fixture(ellipseFootprint(u, v, 14, 14), g => lamp(g, u, v, 158));
  // One silver heel, a traffic cone wedding and a street sweeper who has seen it all
  ctx.prop(depth(1420, 1880), g => { const p = P(1420, 1880); g.moveTo(p.x - 14, p.y - 14).quadraticCurveTo(p.x - 4, p.y - 2, p.x + 14, p.y).lineTo(p.x + 17, p.y - 4).quadraticCurveTo(p.x + 2, p.y - 10, p.x - 8, p.y - 24).closePath().fill(0xd4dbe4).stroke(ink); line(g, { x: p.x - 13, y: p.y - 14 }, { x: p.x - 13, y: p.y + 2 }, undefined, 3); }); signBoard(ctx, 1300, 1860, 108, 'CINDERELLA WENT THAT WAY', 0x9270b5, ivory); for (const [u, v] of [[1400, 1930], [1900, 1100], [1880, 1180], [1900, 2240]]) cone(ctx, u, v); object(ctx, 1000, 1400, 90, 54, g => { box(g, 1000, 1400, 90, 54, 46, dawn, 14); for (const a of [16, 74]) { const p = P(1000 + a, 1455, 12); g.circle(p.x, p.y, 11).fill(slate).stroke(ink); } for (let i = 0; i < 5; i++) { const p = P(1015 + i * 15, 1426, 62 + i % 2 * 8); g.circle(p.x, p.y, 10).fill([ivory, neon, sky, leaf, gold][i]).stroke(fine); } }); player(ctx, 1120, 1440, { pose: 'carry', flip: true, expression: 'detached' }); signBoard(ctx, 1160, 1400, 110, 'FOUND: 9 SHOES, 1 TOOTH', leaf, ivory);
  serviceCounter(ctx, 1880, 540, 260, 'v', shop[1], ivory, (g, u, v, z, i) => { if (i % 3 === 2) return tillPoint(g, u, v, z); drum(g, u, v, 8, 22, ivory, z); drum(g, u, v, 9, 5, walnut, z + 22); }); plaque(ctx, 'COFFEE. NOW.', 'B', 1951, 550, 790, 34, shop[1], ivory, 26); player(ctx, 1860, 640, { pose: 'carry', flip: false, expression: 'amused' }); lineUp(ctx, [[2000, 560], [2010, 820]], 46); faceDown(ctx, 1400, 320, tomato); sleeperBench(ctx, 1860, 2300 + 60, dawn);
}

function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[1420, 1000, 3], [1420, 1220, 3], [560, 1240, 3], [540, 700, 3], [1240, 1440, 2], [360, 1420, 3], [2380, 1470, 3], [3000, 1470, 3], [3420, 1440, 3], [1900, 900, 3], [1900, 320, 3], [220, 1880, 3], [980, 1880, 3], [1420, 2200, 4], [1420, 2560, 3], [2460, 720, 3], [2900, 740, 3], [1200, 2700, 3], [2460, 2420, 3], [2320, 1920, 3], [3300, 2620, 3], [1880, 2820, 3], [760, 1240, 2], [1180, 720, 2]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [[-200, 1390, 1480, 1500, 18, 1, 0, ['walk', 'phone', 'carry', 'walkAway']], [1360, -300, 1500, 1360, 2, 15, 0, ['walk', 'phone', 'carry']], [500, 100, 610, 1360, 1, 11, 0, ['walk', 'phone']], [660, -420, 1300, 360, 6, 6, 0, ['walk', 'gesture', 'carry']], [640, 1050, 1320, 1320, 7, 2, 0, ['walk', 'gesture']], [1820, 100, 2040, 1480, 2, 13, 0, ['walk', 'phone', 'carry']], [2060, 1200, 3600, 1500, 15, 3, 0, ['walk', 'carry', 'gesture', 'phone']], [2060, 660, 3500, 840, 13, 2, 0, ['walk', 'phone', 'carry']], [2060, 150, 3000, 310, 9, 2, 0, ['walk', 'phone']], [-100, 1820, 1490, 1940, 16, 1, 0, ['walk', 'phone', 'walkAway']], [40, 2230, 1490, 2340, 15, 1, 0, ['walk', 'phone', 'gesture']], [1330, 1960, 1500, 3700, 2, 15, 0, ['walk', 'phone', 'carry']], [80, 2400, 1300, 3300, 9, 7, 0, ['walk', 'gesture', 'carry']], [1820, 1830, 3500, 1960, 16, 1, 0, ['walk', 'phone', 'carry']], [1980, 2020, 3400, 3400, 11, 11, 0, ['walk', 'gesture', 'phone']], [1250, 1540, 1470, 1780, 2, 2, 0, ['walk']], [1540, 1860, 1780, 2080, 2, 2, 0, ['walk']]], ['stressed', 'detached', 'annoyed', 'amused', 'surprised']);
}

export function walkOfShameBlueprint(): SceneBlueprint {
  return {
    id: 'walk-of-shame', biome: 'walk-of-shame', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [church, highStreet, terrace, squareWest, park, pavements, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return (v > 1520 && v < 1800) || (u > 1520 && u < 1800) ? tarmac : (u > 1960 && v > 2000) || (u < 1300 && v > 2360) || (u > 620 && u < 1340 && v < 1340) ? grass : paving; },
    targetTint: 0xfdf8ef, camouflageCount: 40, crowdIntensity: 0, pigeonWidth: 67,
    crowdConfig: { minPerSector: 0, maxCharacters: 680, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['carry', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('walk-of-shame', { u: 2360, v: 1980, z: 31 }, [{ u: 2300, v: 1330, z: 47 }, { u: 1300, v: 960, z: 31 }, { u: 780, v: 2480, z: 31 }], [{ u: 2960, v: 1290, z: 47 }, { u: 1914, v: 700, z: 66 }, { u: 2480, v: 2800, z: 31 }], 0xe3b878),
  };
}
