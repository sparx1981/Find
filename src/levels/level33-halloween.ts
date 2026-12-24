import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, unproject } from '../engine/iso';
import { floorBoundary } from '../engine/spatial';
import { box, drum, fine, gold, ink, ivory, line, navy } from './iso-fittings';
import { looseDog } from './black-friday-props';
import { floorLamp, object, signBoard, sofa, sofaSize } from './moving-props';
import { tree } from './outdoor-details';
import { distributeCast, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { bunting, chat, floorLitter, hang, lineUp, longTable, lowWall, oak, plaque, player, roundTable, serviceCounter, slate, steel, tomato, venueWall, walnut } from './venue-kit';
import { carpet, checker, meadow, parked, roadway } from './venue-props';
import { chestFreezer, faceDown } from './venue-attractions';
import { bath, doubleBed, portaloo, toiletPan } from './venue-landmarks';
import { building, cauldron, cobweb, cocktails, coffin, djBooth, glitterBall, gravestone, performer, pints, pumpkin, pumpkinSkin, speaker } from './venue-nightlife';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const lawn = 0x7f9a72, slime = 0x9ccc4a, violet = 0x7a5aa8, path = 0xcbb9a0, bat = 0x4a3a5e;
const spooky = [pumpkinSkin, violet, slime, tomato, bat, gold, 0x4f8f8a];

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics()); meadow(g, { u0: -1300, v0: -1300, u1: 4700, v1: 4700 }, lawn);
  tiledDeck(g, { u0: 640, v0: 1920, u1: 2400, v1: 2060 }, .4, path, 50); tiledDeck(g, { u0: 1360, v0: 2060, u1: 1620, v1: 2640 }, .4, path, 50); tiledDeck(g, { u0: -1300, v0: 2640, u1: 4700, v1: 2790 }, .3, 0xb9b3bd, 70); tiledDeck(g, { u0: -1300, v0: 3110, u1: 4700, v1: 3260 }, .3, 0xb9b3bd, 70); roadway(g, { u0: -1300, v0: 2804, u1: 4700, v1: 3096 }, 0x6d6f84, 0xd8d2da);
  // Dug-over earth and moonlight
  for (const [u, v, w, d] of [[180, 560, 330, 880], [2520, 1420, 620, 640]] as const) { isoFloor(g, u, v, w, d, 0x8d6f55); for (let i = 0; i < w * d / 5200; i++) { const p = P(u + (i * 97) % w, v + (i * 173) % d); g.ellipse(p.x, p.y, 7, 3).fill(i % 2 ? 0x745841 : 0xa48365); } }
  for (let i = 0; i < 150; i++) { const p = P(-900 + (i * 487) % 4600, -900 + (i * 761) % 4800); g.ellipse(p.x, p.y, 8, 4).fill([0xe08a3c, 0xc9532f, 0xe6b84a][i % 3]).stroke({ ...fine, width: 1 }); }
  carpet(g, { u0: 760, v0: 460, u1: 1560, v1: 1180 }, violet, 56); checker(g, { u0: 1560, v0: 460, u1: 2280, v1: 1180 }, 0xf0ead8, 0xe29a4e, 56); carpet(g, { u0: 760, v0: 1180, u1: 1320, v1: 1880 }, 0x99455e, 54); checker(g, { u0: 1320, v0: 1180, u1: 1720, v1: 1880 }, 0xe8f0ea, 0x8fbf8c, 48); tiledDeck(g, { u0: 1720, v0: 1180, u1: 2280, v1: 1880 }, .5, 0xb98556, 58);
  floorLitter(g, { u0: 780, v0: 480, u1: 2260, v1: 1860 }, 200, [ivory, pumpkinSkin, slime, violet], 6);
}

function house(ctx: PaintCtx) {
  for (const [a, b, c, t, k] of [[760, 1560, 0x9b82c4, bat, 'stripe'], [1560, 2280, 0xf0c98a, pumpkinSkin, 'tile']] as const) venueWall(ctx, 'A', 460, a, b, 214, c, t, k); for (const [a, b, c, t, k] of [[460, 1180, 0x9b82c4, bat, 'stripe'], [1180, 1880, 0xd98a9c, 0x7a2f48, 'panel']] as const) venueWall(ctx, 'B', 760, a, b, 214, c, t, k);
  for (const [v, a, b] of [[1180, 760, 900], [1180, 1120, 1600], [1180, 1800, 2280]] as const) lowWall(ctx, 'u', v, a, b, 62, bat); for (const [u, a, b] of [[1560, 460, 700], [1560, 920, 1180], [1320, 1180, 1420], [1320, 1620, 1880], [1720, 1180, 1420], [1720, 1620, 1880]] as const) lowWall(ctx, 'v', u, a, b, 62, bat);
  for (const [a, b] of [[760, 1370], [1610, 2296]] as const) lowWall(ctx, 'u', 1880, a, b, 48, 0x8a5a44); lowWall(ctx, 'v', 2280, 460, 1880, 48, 0x8a5a44); for (const u of [1366, 1594]) object(ctx, u, 1876, 20, 20, g => box(g, u, 1876, 20, 20, 150, ivory)); ctx.prop(depth(1614, 1930), g => box(g, 1340, 1868, 300, 44, 50, bat, 150)); plaque(ctx, 'No. 13: COME IN, THEN', 'A', 1913, 1352, 1628, 175, pumpkinSkin, bat, 28);
  plaque(ctx, 'MONSTER MASH(ED)', 'A', 460, 830, 1500, 198, bat, pumpkinSkin, 42); plaque(ctx, 'SNACKS THAT MOVED', 'A', 460, 1620, 2220, 198, pumpkinSkin, navy, 40); plaque(ctx, 'COUNT & COUNTESS: KNOCK FIRST', 'B', 760, 1220, 1840, 198, 0x7a2f48, ivory, 34);
  for (const [axis, at, s] of [['A', 460, 770], ['A', 460, 1570], ['B', 760, 470], ['B', 760, 1190]] as const) cobweb(ctx, axis, at, s, 206, 90); for (const [i, u] of [850, 1020, 1190, 1360].entries()) hang(ctx, 'A', 460, u, 96, 86, 86, i % 2 ? 'window' : 'frame', spooky[i], gold); for (const [i, v] of [600, 790, 980].entries()) hang(ctx, 'B', 760, v, 110, 86, 86, i % 2 ? 'mirror' : 'poster', spooky[i], ivory); hang(ctx, 'A', 460, 1650, 190, 76, 96, 'shelf', slime); hang(ctx, 'A', 460, 1920, 100, 84, 84, 'clock', ivory); hang(ctx, 'A', 460, 2080, 130, 84, 86, 'window', gold); for (const [i, v] of [1260, 1470, 1680].entries()) hang(ctx, 'B', 760, v, 110, 86, 86, i === 1 ? 'heart' : 'frame', tomato, gold);
}

function lounge(ctx: PaintCtx) {
  djBooth(ctx, 1040, 500, bat); for (const u of [960, 1260]) speaker(ctx, u, 500); glitterBall(ctx, 1160, 860, 330, 34); for (const [i, v] of [560, 760, 960].entries()) { const { w, d } = sofaSize; object(ctx, 790, v, w, d, g => sofa(g, 790, v, spooky[i])); for (const k of [38, 98]) seatGuest(ctx, 832, v + k, 42, 'right', depth(790 + w, v + d) + 3); }
  for (let i = 0; i < 20; i++) performer(ctx, 960 + i % 5 * 112 + i % 2 * 18, 690 + Math.floor(i / 5) * 112, 0, i % 3 ? 'gesture' : 'carry', i % 2 ? 'amused' : 'surprised', i % 4 === 0); signBoard(ctx, 1380, 620, 120, 'BEST COSTUME: THE FRIDGE', pumpkinSkin, navy); signBoard(ctx, 1420, 1080, 118, 'SEXY TAX INSPECTOR WINS', violet, ivory); bunting(ctx, P(780, 474, 178), P(1540, 474, 178), spooky, 26);
}

function kitchen(ctx: PaintCtx) {
  chestFreezer(ctx, 1600, 500, 190, 'u'); object(ctx, 1830, 500, 80, 70, g => { box(g, 1830, 500, 80, 70, 140, ivory); const p = P(1850, 571, 90); g.roundRect(p.x - 4, p.y - 20, 7, 34, 3).fill(steel).stroke(fine); }); object(ctx, 1950, 500, 180, 66, g => { box(g, 1950, 500, 180, 66, 56, bat); for (const u of [1970, 2060]) { const p = P(u + 20, 532, 57); g.ellipse(p.x, p.y, 28, 13).fill(0x26201e); drum(g, u + 20, 532, 22, 22, steel, 57); g.ellipse(p.x, p.y - 23, 22, 9).fill(slime).stroke(fine); } });
  serviceCounter(ctx, 1700, 860, 420, 'u', pumpkinSkin, ivory, (g, u, v, z, i) => i % 3 === 0 ? cocktails(g, u, v, z, i) : i % 3 === 1 ? (() => { const p = P(u, v, z); g.ellipse(p.x, p.y, 21, 11).fill(ivory).stroke(fine); for (let k = 0; k < 5; k++) { line(g, { x: p.x - 12 + k * 6, y: p.y }, { x: p.x - 12 + k * 6, y: p.y - 13 }, 0xe0ab84, 6); g.circle(p.x - 12 + k * 6, p.y - 14, 2.4).fill(tomato); } })() : pints(g, u, v, z, i));
  cauldron(ctx, 1640, 760, slime); cauldron(ctx, 2190, 760, tomato); signBoard(ctx, 1600, 1060, 118, 'PUNCH: 90% GERALD', slime, navy); signBoard(ctx, 2020, 1040, 116, 'LADY FINGERS (MOSTLY)', tomato, ivory); chat(ctx, 1900, 740, 3); chat(ctx, 2160, 1060, 3); for (const u of [1760, 2030]) player(ctx, u, 1000, { pose: 'carry', flip: u > 1900, expression: 'surprised' }); lineUp(ctx, [[1660, 990], [1960, 990]], 56);
}

function upstairs(ctx: PaintCtx) {
  // The Count is entertaining. Two sets of feet and one cape on the door.
  doubleBed(ctx, 830, 1240, 0x7a2f48, 2); coffin(ctx, 1050, 1240, tomato, false); signBoard(ctx, 1010, 1470, 120, 'IF THE COFFIN’S ROCKING', 0x7a2f48, ivory); floorLamp(ctx, 1000, 1236, gold); player(ctx, 1150, 1560, { pose: 'gesture', flip: true, expression: 'surprised' }); object(ctx, 800, 1560, 150, 50, g => { box(g, 800, 1560, 150, 50, 66, walnut); for (const [i, u] of [815, 850, 888, 920].entries()) drum(g, u, 1585, 8, 12 + i * 5, spooky[i], 66); }); coffin(ctx, 830, 1670, violet); chat(ctx, 1180, 1740, 4); chat(ctx, 1020, 1660, 3);
  // Bobbing for apples. In the bath. Someone is still in the bath.
  object(ctx, 1380, 1240, 150, 74, g => bath(g, 1380, 1240)); ctx.prop(depth(1530, 1320) + 6, g => { const p = P(1455, 1280, 44); g.ellipse(p.x, p.y, 58, 22).fill(0x7cc3dc).stroke(fine); for (const [x, y, c] of [[-34, 2, tomato], [-10, 9, slime], [22, 5, tomato], [38, -3, slime]] as const) g.circle(p.x + x, p.y + y, 8).fill(c).stroke(fine); g.circle(p.x + 4, p.y - 15, 14).fill(0xf1cda9).stroke(ink).moveTo(p.x - 10, p.y - 18).arc(p.x + 4, p.y - 17, 14.5, Math.PI, 0).closePath().fill(walnut).stroke(fine).circle(p.x - 2, p.y - 13, 2.2).circle(p.x + 9, p.y - 13, 2.2).fill(navy).circle(p.x + 4, p.y - 5, 6).fill(tomato).stroke(fine); }); signBoard(ctx, 1580, 1330, 108, 'NOT AN APPLE, MARGARET', slime, navy);
  object(ctx, 1640, 1220, 60, 80, g => toiletPan(g, 1642, 1226)); player(ctx, 1560, 1250, { pose: 'gesture', flip: false, expression: 'stressed' });
  // A mummy, a loo roll shortage and an honest mistake
  { const g = ctx.ground.addChild(new Graphics()), pts = [[1660, 1310], [1590, 1450], [1450, 1500], [1500, 1640], [1400, 1760]].map(([u, v]) => P(u, v)); for (const [c, w] of [[0x26201e, 15], [0xffffff, 11]] as const) { g.moveTo(pts[0].x, pts[0].y); for (const p of pts.slice(1)) g.lineTo(p.x, p.y); g.stroke({ color: c, width: w, cap: 'round', join: 'round' }); } } player(ctx, 1400, 1790, { pose: 'gesture', flip: false, expression: 'stressed', archetype: 'tall_lanky' }); lineUp(ctx, [[1660, 1500], [1660, 1840]], 52); signBoard(ctx, 1500, 1770, 110, 'WE’RE OUT OF ROLL', ivory, navy);
  for (const [i, [u, v]] of [[1840, 1290], [2060, 1330], [1860, 1560], [2110, 1590], [1960, 1760]].entries()) roundTable(ctx, u, v, { laid: i % 2 ? 'cards' : 'drinks', seat: spooky[i], top: walnut, seed: i }); signBoard(ctx, 2110, 1430, 118, 'SÉANCE: GRAN SAYS NO', bat, slime); pumpkin(ctx, 2230, 1240, 30, 'sick');
}

function ghost(ctx: PaintCtx, u: number, v: number, s: number, pants: number) {
  ctx.prop(depth(u, v), g => { const p = P(u, v); for (const x of [-10, 10]) { line(g, { x: p.x + x * s, y: p.y - 26 * s }, { x: p.x + x * s, y: p.y }, 0x26201e, 11 * s); line(g, { x: p.x + x * s, y: p.y - 26 * s }, { x: p.x + x * s, y: p.y - 1 }, 0xe0ab84, 7 * s); g.ellipse(p.x + x * 1.2 * s, p.y + 2, 9 * s, 5 * s).fill(navy).stroke(fine); } g.roundRect(p.x - 18 * s, p.y - 38 * s, 36 * s, 17 * s, 5).fill(pants).stroke(fine); for (const x of [-9, 1, 10]) g.circle(p.x + x * s, p.y - 30 * s, 2.4 * s).fill(ivory); g.moveTo(p.x - 34 * s, p.y - 32 * s).bezierCurveTo(p.x - 38 * s, p.y - 96 * s, p.x - 22 * s, p.y - 118 * s, p.x, p.y - 118 * s).bezierCurveTo(p.x + 22 * s, p.y - 118 * s, p.x + 38 * s, p.y - 96 * s, p.x + 34 * s, p.y - 32 * s).quadraticCurveTo(p.x + 24 * s, p.y - 44 * s, p.x + 14 * s, p.y - 34 * s).quadraticCurveTo(p.x, p.y - 48 * s, p.x - 14 * s, p.y - 34 * s).quadraticCurveTo(p.x - 24 * s, p.y - 44 * s, p.x - 34 * s, p.y - 32 * s).fill(0xffffff).stroke(ink); for (const x of [-9, 9]) g.ellipse(p.x + x * s, p.y - 90 * s, 5 * s, 8 * s).fill(0x26201e); g.ellipse(p.x, p.y - 70 * s, 6 * s, 7 * s).fill(0x26201e); });
}

function garden(ctx: PaintCtx) {
  const stones = ['GARY. STILL LYING', 'TOLD YOU I WAS ILL', 'DIED ON THE LOO', 'CLICKED “I AGREE”', 'HOLD MY PINT', 'ATE THE MUSHROOM', 'FINALLY, SLEEP', 'WI-FI: NONE', 'SHE WAS RIGHT', 'ONE MORE SHOT', 'BEWARE OF DOUG', 'BACK IN FIVE'];
  for (const [i, text] of stones.entries()) gravestone(ctx, 200 + i % 3 * 112, 600 + Math.floor(i / 3) * 215, text, [0xa7aeb4, 0xb8b2a6, 0x9aa5a0][i % 3]); signBoard(ctx, 540, 520, 122, 'GRAVEYARD SMOOCH AREA', violet, ivory);
  // The ghost only wore pants under the sheet. The wind picked up.
  for (const [i, [u, v, s]] of [[560, 860, 1], [600, 1340, .95], [2440, 1000, 1], [1200, 2240, 1], [2520, 2280, .95], [130, 1600, 1], [1900, 2300, .95], [2760, 700, 1]].entries()) ghost(ctx, u, v, s, spooky[(i * 3 + 3) % 7]); signBoard(ctx, 640, 1010, 118, 'MIND THE DRAUGHT, KEVIN', slime, navy);
  for (let i = 0; i < 26; i++) { const u = 2570 + (i * 173) % 540, v = 1460 + (i * 97) % 560; if (Math.hypot(u - 2830, v - 1700) > 90) pumpkin(ctx, u, v, 19 + i % 4 * 5, (['grin', 'none', 'grin', 'sick'] as const)[i % 4]); } signBoard(ctx, 2560, 1370, 124, 'PICK YOUR OWN. SOBERLY.', pumpkinSkin, navy); for (const [i, [u, v]] of [[1330, 1950], [1650, 1950], [1340, 2140], [1640, 2150], [1340, 2340], [1640, 2350], [1340, 2540], [1640, 2540]].entries()) pumpkin(ctx, u, v, 26, i % 3 === 2 ? 'sick' : 'grin');
  coffin(ctx, 1000, 2140, slime); signBoard(ctx, 1110, 2160, 118, 'NAP TIME. DO NOT BURY.', bat, ivory); cauldron(ctx, 760, 2240, violet); chat(ctx, 700, 2340, 3); cauldron(ctx, 2380, 620, slime); chat(ctx, 2480, 560, 4); for (const [i, u] of [2060, 2140, 2220].entries()) portaloo(ctx, u, 2170, spooky[i], i === 1 ? 'party' : 'shut'); signBoard(ctx, 2320, 2230, 118, 'LITTLE HORRORS’ ROOM', violet, ivory);
  // A witch who parked badly
  object(ctx, 420, 2080, 110, 26, g => { const a = P(420, 2090, 8), b = P(560, 2090, 40); line(g, a, b, walnut, 9); g.poly([a.x - 8, a.y - 14, a.x - 52, a.y - 26, a.x - 58, a.y + 12, a.x - 8, a.y + 8]).fill(gold).stroke(ink); }); player(ctx, 560, 2170, { pose: 'gesture', flip: true, expression: 'annoyed' }); signBoard(ctx, 440, 2240, 122, 'BROOM CLAMPED: £60', gold, navy); faceDown(ctx, 260, 2300, tomato); faceDown(ctx, 1760, 2480, violet); looseDog(ctx, 900, 2420);
  for (const [i, [u, v]] of [[220, 1800], [520, 1960], [2420, 1300], [2460, 2420], [2860, 2180], [440, 2480], [820, 2540], [2060, 2520], [2560, 900], [2900, 1100], [300, 180], [900, 200], [1500, 180], [2100, 220]].entries()) longTable(ctx, u, v, 170, i % 2 ? 'u' : 'v', { laid: i % 3 ? 'drinks' : 'brunch', bench: spooky[i % 7], top: oak });
  for (const [i, [u, v, s]] of [[60, 460, 100], [620, 340, 96], [1160, 300, 90], [1760, 280, 98], [2360, 340, 92], [2900, 420, 100], [60, 1300, 96], [60, 2060, 90], [2480, 1880 - 260, 84], [3260, 900, 98], [3260, 1500, 92], [3240, 2060, 100], [2980, 2440, 90], [980, 2500 - 160, 80], [180, 2560, 92], [2280, 2560, 88]].entries()) tree(ctx, u, v, s, [0xe0893a, 0xc65a34, 0xe3b04a, 0xb5743a][i % 4], i % 2);
}

function lane(ctx: PaintCtx) {
  const homes = ['No. 11: ASLEEP', 'No. 9: SWINGERS (SWINGS)', 'No. 7: NO SWEETS LEFT', 'No. 5: RAISINS', 'No. 3: BEWARE OF NAN', 'No. 1: WE’VE MOVED'];
  for (const [i, sign] of homes.entries()) building(ctx, { rect: { u0: 120 + i * 440, v0: 3300, u1: 460 + i * 440, v1: 3600 }, h: i % 2 ? 232 : 150, wall: [0xe3cfae, 0xcfc1dc, 0xc9d6c0][i % 3], roof: [bat, 0x9a4f38, 0x5f6b52][i % 3], sign, plate: spooky[i], ink: i === 2 || i === 5 ? navy : ivory, upstairs: i % 2 === 1, windows: 'curtains' });
  for (const [i, v] of [100, 540, 980, 1420, 1860].entries()) building(ctx, { rect: { u0: -480, v0: v + 160, u1: -160, v1: v + 480 }, h: i % 2 ? 150 : 232, wall: [0xcfc1dc, 0xc9d6c0, 0xe3cfae][i % 3], roof: [0x9a4f38, bat, 0x5f6b52][i % 3], sign: ['No. 15: SEND HELP', 'No. 17: EARPLUGS IN', 'No. 19: STILL UP TOO', 'No. 21: ACTUAL WITCH', 'No. 23: FOR SALE'][i], plate: spooky[(i + 3) % 7], ink: (i + 3) % 7 === 5 ? navy : ivory, upstairs: i % 2 === 0, windows: 'curtains' });
  for (const [i, u] of [320, 760, 1200, 1640, 2080, 2520].entries()) building(ctx, { rect: { u0: u, v0: -460, u1: u + 320, v1: -160 }, h: i % 2 ? 150 : 232, wall: [0xe3cfae, 0xc9d6c0, 0xcfc1dc][i % 3], roof: [0x5f6b52, 0x9a4f38, bat][i % 3], sign: ['CRYPT TO LET', 'BLOOD BANK', 'THE DEAD CENTRE', 'FANGS DENTAL', 'BONES & CO', 'GHOST WRITER'][i], plate: spooky[(i + 1) % 7], upstairs: i % 2 === 0, ink: (i + 1) % 7 === 2 || (i + 1) % 7 === 5 ? navy : ivory });
  for (const [i, v] of [760, 1180, 1600, 2020].entries()) building(ctx, { rect: { u0: 3480, v0: v, u1: 3800, v1: v + 320 }, h: i % 2 ? 232 : 150, wall: [0xcfc1dc, 0xe3cfae][i % 2], roof: [0x9a4f38, 0x5f6b52, bat][i % 3], sign: ['No. 2: HAUNTED (DAMP)', 'No. 4: NOT AGAIN', 'No. 6: DOORBELL BROKE', 'No. 8: LIGHTS OFF, HIDING'][i], plate: spooky[[1, 3, 4, 6][i]], upstairs: i % 2 === 1, windows: 'curtains' });
  parked(ctx, [[-100, 2830, 'hatch', violet], [300, 2970, 'van', bat], [840, 2830, 'estate', pumpkinSkin], [1900, 2970, 'hatch', slime], [2300, 2830, 'van', tomato], [2700, 2970, 'hatch', gold]]); lineUp(ctx, [[1400, 2600], [1420, 2440]], 40); lineUp(ctx, [[1520, 2680], [2340, 2700]], 48); signBoard(ctx, 1700, 2640, 130, 'TRICK OR TREAT OR TEQUILA', pumpkinSkin, navy); signBoard(ctx, 1200, 2660, 118, 'HEADLESS HORSE PARKING', bat, ivory); for (const [u, v] of [[1120, 2660], [2420, 2660]] as const) object(ctx, u, v, 36, 41, g => { box(g, u, v, 36, 41, 56, slate); });
}

function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[100, 760, 3], [640, 640, 2], [600, 1560, 4], [360, 1660, 3], [160, 2160, 3], [860, 2060, 3], [1180, 2380, 3], [1840, 2100, 4], [2480, 1180, 3], [2700, 1240, 4], [2380, 2040, 3], [2700, 2140, 3], [3080, 1300, 3], [2960, 860, 3], [2640, 520, 3], [1300, 340, 3], [1960, 360, 3], [980, 360, 3], [2220, 2420, 3], [600, 2660, 3], [2720, 2660, 4], [1000, 3180, 3], [1900, 3190, 3], [600, 60, 3], [1240, 60, 3], [2420, 40, 3]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [[790, 1160, 2260, 1860, 9, 5, 0, ['walk', 'gesture', 'carry']], [1590, 620, 2260, 1160, 6, 4, 0, ['walk', 'carry', 'gesture']], [80, 1480, 720, 2560, 6, 8, 0, ['walk', 'gesture', 'carry']], [740, 1910, 2420, 2060, 15, 1, 0, ['walk', 'carry', 'gesture']], [760, 2080, 2440, 2600, 12, 5, 0, ['walk', 'gesture', 'phone', 'carry']], [2310, 480, 3180, 1400, 7, 8, 0, ['walk', 'gesture', 'carry']], [2480, 2100, 3180, 2600, 6, 4, 0, ['walk', 'phone', 'gesture']], [2580, 1480, 3100, 2020, 4, 4, 0, ['walk', 'carry']], [3220, 700, 3440, 2300, 2, 13, 0, ['walk', 'gesture', 'carry']], [100, 330, 2900, 440, 20, 1, 0, ['walk', 'gesture', 'carry']], [40, 2650, 3000, 2780, 24, 1, 0, ['walk', 'carry', 'phone']], [60, 3120, 2800, 3250, 22, 1, 0, ['walk', 'carry']], [200, -100, 2900, 240, 18, 2, 0, ['walk', 'gesture']], [-110, 260, 150, 2560, 2, 14, 0, ['walk', 'phone']]], ['surprised', 'stressed', 'amused', 'annoyed']);
}

export function halloweenBlueprint(): SceneBlueprint {
  return {
    id: 'halloween', biome: 'halloween', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [house, lounge, kitchen, upstairs, garden, lane, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return v > 2804 && v < 3096 ? 0x6d6f84 : u > 760 && u < 2280 && v > 460 && v < 1880 ? 0xb98556 : lawn; },
    targetTint: 0xf8f5ee, camouflageCount: 40, crowdIntensity: 0, pigeonWidth: 67,
    crowdConfig: { minPerSector: 0, maxCharacters: 680, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['carry', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('halloween', { u: 2300, v: 2520, z: 31 }, [{ u: 1840, v: 894, z: 66 }, { u: 480, v: 1760, z: 31 }, { u: 2110, v: 1590, z: 47 }], [{ u: 2020, v: 894, z: 66 }, { u: 2480, v: 780, z: 31 }, { u: 1860, v: 1560, z: 47 }], 0xc98a4c),
  };
}
