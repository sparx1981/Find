import { Graphics } from 'pixi.js';
import { P, depth, isoFloor, shade, unproject, wallQuad } from '../engine/iso';
import { floorBoundary, rectangleFootprint } from '../engine/spatial';
import { box, drum, fine, gold, ink, ivory, lifebuoy, line, navy } from './iso-fittings';
import { looseDog } from './black-friday-props';
import { object, signBoard } from './moving-props';
import { raisedDeck, stairs } from './public-interiors';
import { distributeCast, supportedHunt, tiledDeck } from './scene-details';
import { seatGuest } from './seating';
import { bunting, chat, floorLitter, leaf, lineUp, longTable, lowWall, mint, oak, picnic, pink, player, roundTable, serviceCounter, sky, slate, stall, tillPoint, tomato, walnut } from './venue-kit';
import { bouncyCastle, faceDown, flowerArch, gateway, swimmer } from './venue-attractions';
import { helterSkelter, portaloo } from './venue-landmarks';
import { arcadeCabinet, building, cocktails, cone, inflatable, micStand, neon, performer, slotMachine, speaker, tat } from './venue-nightlife';
import type { PaintCtx, SceneBlueprint } from './schema';

const world = { width: 4096, height: 2732 };
const sand = 0xf0d9a4, water = 0x5fb9cf, lilac = 0x9b7fc4, aqua = 0x3fa7a3, paving = 0xd9d3c4;
const sashes = [neon, lilac, gold, tomato, aqua, sky, mint];

function ground(ctx: PaintCtx) {
  const g = ctx.ground.addChild(new Graphics());
  isoFloor(g, 1500, -1500, 3600, 6200, water);
  for (let i = 0; i < 1500; i++) { const u = 1560 + (i * 683) % 3300, v = -1400 + (i * 397) % 5600, p = P(u, v); if (p.x < -40 || p.x > 4140 || p.y < -20 || p.y > 2760) continue; const s = 10 + i % 3 * 4; g.moveTo(p.x - s, p.y).quadraticCurveTo(p.x - s / 2, p.y - 6, p.x, p.y).quadraticCurveTo(p.x + s / 2, p.y + 5, p.x + s, p.y).stroke({ color: i % 4 ? 0xa9dfe8 : 0x3f9cb6, width: 2.2 }); }
  isoFloor(g, 900, -1500, 620, 6200, sand);
  // A ragged line of surf
  for (const [c, off, w] of [[0xe3c68b, -16, 20], [0xffffff, 10, 15], [0xbfe8ee, 30, 8]] as const) { for (let v = -1300; v < 4300; v += 90) { const a = P(1512 + off, v), b = P(1512 + off + 26, v + 45), d = P(1512 + off, v + 90); g.moveTo(a.x, a.y).quadraticCurveTo(b.x, b.y, d.x, d.y).stroke({ color: c, width: w, cap: 'round' }); } }
  for (let i = 0; i < 620; i++) { const p = P(925 + (i * 211) % 560, -900 + (i * 523) % 4700); g.circle(p.x, p.y, 1.8 + i % 3 * .5).fill(i % 2 ? 0xd6b877 : 0xfbeec7); }
  tiledDeck(g, { u0: -1300, v0: -1300, u1: 900, v1: 4600 }, 0, paving, 84);
  isoFloor(g, 480, -1300, 14, 5900, 0xeae0cd); isoFloor(g, 494, -1300, 14, 5900, tomato, 1, false);
  // Pier: planks on legs above the water
  for (const [u0, v0, u1, v1] of [[900, 1000, 2660, 1850], [2640, 640, 3360, 2160]] as const) {
    for (let u = u0 + 60; u < u1; u += 150) { const p = P(u, v1, -112); box(g, u, v1 - 24, 20, 20, 112, 0x6f5138, -112); g.ellipse(p.x + 6, p.y + 3, 27, 9).stroke({ color: ivory, width: 2.5 }); }
    wallQuad(g, 'A', v1, u0, u1, -36, 0, 0x8a6544); if (u0 > 1000) wallQuad(g, 'B', u1, v0, v1, -36, 0, 0x74533a);
    for (let u = u0 + 40; u < u1; u += 44) line(g, P(u, v1, -34), P(u, v1, -2), 0x5c4230, 1.6);
    isoFloor(g, u0, v0, u1 - u0, v1 - v0, 0xcfa878);
    for (let v = v0 + 28; v < v1; v += 28) line(g, P(u0, v), P(u1, v), 0xaa835a, 1.7);
    for (let i = 0; i < (u1 - u0) * (v1 - v0) / 7000; i++) { const u = u0 + 20 + (i * 337) % (u1 - u0 - 40), v = v0 + 28 * (1 + (i * 7) % Math.floor((v1 - v0) / 28 - 1)); line(g, P(u, v), P(u, Math.min(v1, v + 28)), 0xaa835a, 1.7); }
  }
  isoFloor(g, 2620, 1000, 44, 850, 0xcfa878, 1, false);
  floorLitter(g, { u0: 920, v0: 1040, u1: 3300, v1: 1820 }, 140, [neon, gold, ivory, lilac], 7); floorLitter(g, { u0: 520, v0: 0, u1: 880, v1: 3000 }, 60, [ivory, neon, gold], 5);
}

/** A swan pedalo with two people who are no longer speaking. */
function pedalo(ctx: PaintCtx, u: number, v: number, color: number) {
  ctx.prop(depth(u + 60, v + 50), g => {
    const a = P(u + 50, v + 40); g.ellipse(a.x, a.y + 6, 82, 33).stroke({ color: ivory, width: 3 });
    box(g, u, v, 104, 26, 16, color); box(g, u, v + 54, 104, 26, 16, color); box(g, u + 6, v + 10, 84, 56, 8, ivory, 12); box(g, u + 12, v + 12, 14, 52, 34, color, 20);
    for (const [i, d] of [22, 50].entries()) { const p = P(u + 44, v + d, 26), skin = (u + i) % 3 ? 0xf1cda9 : 0x8c5b3e; g.ellipse(p.x, p.y - 10, 13, 17).fill(i ? navy : tomato).stroke(ink).circle(p.x, p.y - 38, 13).fill(skin).stroke(ink).moveTo(p.x - 13, p.y - 40).arc(p.x, p.y - 40, 13.5, Math.PI, 0).closePath().fill(i ? walnut : 0xd68b2e).stroke(fine); for (const x of [-5, 4]) g.circle(p.x + x, p.y - 36, 1.8).fill(navy); g.moveTo(p.x - 4, p.y - 29).quadraticCurveTo(p.x, p.y - 32, p.x + 4, p.y - 29).stroke({ ...fine, width: 1.8 }); }
    const p = P(u + 104, v + 40, 18); for (const [c, w] of [[0x26201e, 21], [0xffffff, 15]] as const) g.moveTo(p.x, p.y + 4).bezierCurveTo(p.x + 30, p.y - 20, p.x - 16, p.y - 40, p.x + 10, p.y - 66).stroke({ color: c, width: w, cap: 'round' }); g.poly([p.x + 16, p.y - 72, p.x + 34, p.y - 62, p.x + 15, p.y - 60]).fill(0xf2a93b).stroke(fine).circle(p.x + 9, p.y - 69, 2.4).fill(navy);
  });
}

function sea(ctx: PaintCtx) {
  for (const r of [{ u0: 1540, v0: -1400, u1: 5000, v1: 610 }, { u0: 1540, v0: 610, u1: 2600, v1: 985 }, { u0: 1540, v0: 1980, u1: 2560, v1: 4600 }, { u0: 2560, v0: 2300, u1: 5000, v1: 4600 }, { u0: 3390, v0: 610, u1: 5000, v1: 2300 }]) ctx.obstacle(rectangleFootprint(r));
  for (const [u, v, c] of [[1640, 640, neon], [1820, 420, lilac], [2080, 700, tomato], [2300, 260, aqua], [2620, 420, gold], [2900, 160, neon], [2380, 580, sky], [1680, 180, gold], [1700, 2250, neon], [1880, 2620, lilac], [2060, 2160, gold], [2300, 2400, tomato], [2500, 2720, aqua], [1650, 2920, sky], [2840, 2560, neon], [1980, 3000, tomato], [2240, 2900, gold], [1760, 3240, lilac], [3480, 2240, neon], [2700, 2420, lilac]] as const) swimmer(ctx, u, v, c, (u / 20) % 3 < 1 ? 'ring' : (u / 20) % 3 < 2 ? 'duck' : undefined);
  for (const [u, v, k, c] of [[1960, 260, 'flamingo', 0xf58fb5], [2480, 760, 'ring', gold], [1840, 2400, 'flamingo', 0xf58fb5], [2160, 2620, 'ring', neon], [2620, 2560, 'flamingo', lilac], [1620, 2620, 'ring', tomato], [2120, 480, 'ring', aqua], [3000, 420, 'flamingo', 0xf58fb5], [2420, 3000, 'ring', sky]] as const) inflatable(ctx, u, v, k, c);
  for (let i = 0; i < 26; i++) { const u = 1620 + (i * 457) % 1500, v = i % 2 ? 2060 + (i * 283) % 1500 : -500 + (i * 311) % 1080, p = P(u, v); if (p.x > 60 && p.x < 4040 && p.y > 60 && p.y < 2690 && ctx.r() > .1) i % 5 ? swimmer(ctx, u, v, sashes[i % 7], i % 3 ? undefined : 'duck') : inflatable(ctx, u, v, 'ring', sashes[i % 7]); }
  for (const [i, [u, v]] of [[2280, 2140], [1720, 2480], [2020, 2800], [2420, 2560], [1600, 3260], [2740, 2760], [1760, 60], [2360, 60], [2700, 250], [1960, 620], [2560, 700]].entries()) pedalo(ctx, u, v, sashes[i % 7]);
  // The banana boat, with a vicar who only wanted an ice cream
  for (const [u, v, vicar] of [[1980, 2380, true], [2160, 90, false]] as const) ctx.prop(depth(u + 100, v), g => {
    const a = P(u, v, 10), b = P(u + 330, v, 10); g.moveTo(a.x - 20, a.y - 26).quadraticCurveTo(a.x + 20, a.y + 26, b.x, b.y - 4).stroke({ ...ink, width: 50, cap: 'round' }).moveTo(a.x - 20, a.y - 26).quadraticCurveTo(a.x + 20, a.y + 26, b.x, b.y - 4).stroke({ color: gold, width: 43, cap: 'round' });
    line(g, { x: a.x, y: a.y + 8 }, { x: b.x - 10, y: b.y - 12 }, shade(gold, .82), 4); g.circle(a.x - 22, a.y - 34, 8).fill(walnut).stroke(fine);
    for (let i = 0; i < 5; i++) { const p = P(u + 50 + i * 60, v, 28), top = vicar && i === 3 ? 0x33363f : sashes[i]; g.ellipse(p.x, p.y - 12, 14, 19).fill(top).stroke(ink); for (const s of [-1, 1]) { line(g, { x: p.x + s * 9, y: p.y - 20 }, { x: p.x + s * 21, y: p.y - 48 - i % 2 * 5 }, 0x26201e, 10); line(g, { x: p.x + s * 9, y: p.y - 20 }, { x: p.x + s * 21, y: p.y - 48 - i % 2 * 5 }, i % 2 ? 0x8c5b3e : 0xf1cda9, 6.5); } g.circle(p.x, p.y - 43, 13).fill(i % 2 ? 0x8c5b3e : 0xf1cda9).stroke(ink); if (vicar && i === 3) g.rect(p.x - 6, p.y - 29, 12, 5).fill(ivory).stroke({ ...fine, width: 1.4 }); else g.moveTo(p.x - 13, p.y - 45).arc(p.x, p.y - 45, 13.5, Math.PI, 0).closePath().fill([walnut, 0x26201e, 0xd68b2e][i % 3]).stroke(fine).ellipse(p.x, p.y - 60, 15, 7).fill(ivory).stroke(fine); g.circle(p.x - 4, p.y - 41, 1.8).circle(p.x + 5, p.y - 41, 1.8).fill(navy).ellipse(p.x, p.y - 34, 4, 3).fill(0x7c2430); }
  });
}

function promenade(ctx: PaintCtx) {
  const fronts = [['CLIFTON B&B: NO REFUNDS', lilac, 0xe7dcef, true], ['THE FULL MONTY CARLO', neon, 0xf2c9d8, false], ['REGRET TATTOOS', navy, 0xd7e2ea, false], ['CRUSTY’S FISH BAR', aqua, 0xf3ead2, true], ['ROCK SHOP: SUCK IT & SEE', tomato, 0xf6e3b8, false], ['THE RANDY MERMAID', 0x2f6b8f, 0xcfe6e4, true], ['HOTEL BELLE VIEW-ISH', gold, 0xf0dcc0, true]] as const;
  for (const [i, [sign, plate, wall, tall]] of fronts.entries()) building(ctx, { rect: { u0: 90, v0: 330 + i * 372, u1: 400, v1: 660 + i * 372 }, h: tall ? 232 : 150, wall, roof: shade(plate, .8), sign, plate, windows: i === 1 ? 'curtains' : 'glass', upstairs: tall, door: shade(plate, .6) });
  for (const [i, v] of [860, 1240, 1620, 2010].entries()) building(ctx, { rect: { u0: -560, v0: v, u1: -260, v1: v + 300 }, h: 150, wall: [0xf0dcc0, 0xd7e2ea, 0xe7dcef, 0xcfe6e4][i], roof: 0x9a5a48, sign: ['DRY CLEANER: BUSY', 'LAST NIGHT’S CHIPS', 'BINGO (SEE NAN)', 'SPARE FLIP-FLOPS'][i], plate: sashes[i + 1] });
  for (const [a, b] of [[-900, 1000], [1850, 2170], [2350, 2700], [2880, 3700]] as const) lowWall(ctx, 'v', 890, a, b, 40, 0x5f8fa0);
  gateway(ctx, 'B', 890, 1230, 1620, 'COCKLESHELL PIER', 0x2f6b8f, gold);
  for (const v of [250, 880, 1760, 2560]) ctx.fixture({ u0: 830, v0: v - 14, u1: 858, v1: v + 14 }, g => { drum(g, 844, v, 8, 170, aqua); const p = P(844, v, 178); g.circle(p.x, p.y - 8, 17).fill(0xfff1c0).stroke(ink); });
  // The bride, cuffed to a lamp post. The key is in the sea.
  player(ctx, 868, 1766, { pose: 'gesture', flip: true, expression: 'stressed' }); signBoard(ctx, 790, 1840, 118, 'FREE TO A GOOD HOME', neon, ivory); chat(ctx, 720, 1760, 3);
  stall(ctx, 560, 700, 170, 'SASHES & L-PLATES', neon, tat); stall(ctx, 560, 2080, 170, 'ICE CREAM: 99 PROBLEMS', sky, cocktails); lineUp(ctx, [[600, 860], [860, 900]], 48); lineUp(ctx, [[600, 2230], [850, 2260]], 48);
  for (const [i, v] of [420, 1100, 1480, 2440, 2760].entries()) longTable(ctx, 610, v, 170, 'v', { laid: 'drinks', bench: sashes[i], top: oak });
  faceDown(ctx, 640, 1330, neon); looseDog(ctx, 700, 2060); for (const [i, v] of [120, 200, 280].entries()) portaloo(ctx, 560, v, sashes[i], i === 1 ? 'party' : 'shut');
}

function beach(ctx: PaintCtx) {
  for (const [i, [u, v]] of [[1010, 80], [1270, 260], [1050, 420], [1300, 640], [1080, 800], [1040, 2080], [1290, 2200], [1060, 2420], [1310, 2560], [1080, 2780], [1300, 2960], [1060, 3130], [1240, -120]].entries()) picnic(ctx, u, v, sashes[i % 7], i);
  // Sand sculpture. The council has been informed.
  object(ctx, 1200, 1990, 110, 84, g => { const p = P(1255, 2032); g.ellipse(p.x, p.y, 74, 34).fill(0xe3c68b).stroke(ink); g.moveTo(p.x - 40, p.y).quadraticCurveTo(p.x - 40, p.y - 44, p.x - 14, p.y - 40).quadraticCurveTo(p.x, p.y - 66, p.x + 14, p.y - 40).quadraticCurveTo(p.x + 44, p.y - 44, p.x + 40, p.y).closePath().fill(sand).stroke(ink); g.poly([p.x, p.y - 82, p.x + 20, p.y - 75, p.x, p.y - 68]).fill(tomato).stroke(fine); line(g, { x: p.x, y: p.y - 84 }, { x: p.x, y: p.y - 54 }, undefined, 3); });
  signBoard(ctx, 1160, 2130, 124, 'IT’S A CASTLE, SHARON', gold, navy); signBoard(ctx, 1380, 2380, 124, 'NO SKINNY DIPPING. AGAIN.', tomato, ivory); signBoard(ctx, 1360, 460, 124, 'LOST: ONE BRIDE', neon, ivory);
  for (const [i, [u, v]] of [[1420, 120], [1430, 830], [1400, 2740], [1180, 2660], [1180, 600]].entries()) object(ctx, u, v, 96, 40, g => { box(g, u, v, 96, 40, 12, oak); box(g, u, v + 2, 92, 36, 5, sashes[i], 12); box(g, u, v + 2, 20, 36, 26, sashes[i], 17); const p = P(u + 44, v + 20, 24); g.ellipse(p.x + 10, p.y + 3, 32, 13).fill(0xf0a184).stroke(ink).circle(p.x - 24, p.y - 14, 12).fill(0xf0a184).stroke(ink).roundRect(p.x - 34, p.y - 18, 20, 7, 3).fill(navy); });
  bouncyCastle(ctx, 1000, 2540, neon, gold); inflatable(ctx, 1390, 2160, 'cucumber', leaf); inflatable(ctx, 1120, 260, 'flamingo', 0xf58fb5);
}

function pier(ctx: PaintCtx) {
  for (const [a, b] of [[1520, 2660]] as const) { lowWall(ctx, 'u', 996, a, b, 44, 0xeaf0ee); lowWall(ctx, 'u', 1838, a, b, 44, 0xeaf0ee); }
  lowWall(ctx, 'u', 646, 2650, 3360, 44, 0xeaf0ee); lowWall(ctx, 'u', 2146, 2650, 3360, 44, 0xeaf0ee); lowWall(ctx, 'v', 3344, 650, 2160, 44, 0xeaf0ee); lowWall(ctx, 'v', 2650, 650, 990, 44, 0xeaf0ee); lowWall(ctx, 'v', 2650, 1860, 2150, 44, 0xeaf0ee);
  building(ctx, { rect: { u0: 1700, v0: 1016, u1: 2230, v1: 1190 }, h: 150, wall: 0xe9d9ee, roof: 0x7a5490, sign: 'TUPPENNY ARCADE: SLAP A MOLE', plate: neon, windows: 'arched' });
  for (const [i, u] of [1720, 1800, 1880, 1960, 2040, 2120].entries()) i % 2 ? slotMachine(ctx, u, 1290, 'v', sashes[i]) : arcadeCabinet(ctx, u, 1290, sashes[i], i ? 'claw' : 'screen');
  helterSkelter(ctx, 1290, 1150); signBoard(ctx, 1430, 1200, 124, 'ONE HEN AT A TIME', tomato, ivory); lineUp(ctx, [[1440, 1090], [1590, 1100]], 46);
  // Butlers in the Buff. It is nine degrees, so they kept everything on.
  raisedDeck(ctx, { u0: 2690, v0: 680, u1: 3080, v1: 920 }, 40, lilac, 6); stairs(ctx, 2840, 920, 110, 66, 40, 0, 4);
  for (const u of [2700, 3010]) speaker(ctx, u, 690, 'v', 40); for (const [i, u] of [2790, 2870, 2950, 3030].entries()) performer(ctx, u, 810 + i % 2 * 40, 40, i % 2 ? 'gesture' : 'carry', i % 2 ? 'amused' : 'stressed', i > 1); micStand(ctx, 2830, 870, 40);
  signBoard(ctx, 2690, 1010, 140, 'BUTLERS IN THE BUFF: CARDIGANS ON', neon, ivory); signBoard(ctx, 2990, 1010, 130, 'NO TOUCHING THE BUTLERS', navy, gold); lineUp(ctx, [[2760, 1130], [3280, 1140]], 44);
  // Real police officer. Nobody believes them.
  player(ctx, 2480, 1520, { pose: 'gesture', flip: false, expression: 'stressed', archetype: 'tall_lanky' }); for (const [u, v, f] of [[2410, 1470, false], [2560, 1480, true], [2420, 1590, false], [2560, 1590, true], [2490, 1640, true]] as const) player(ctx, u, v, { pose: u % 3 ? 'gesture' : 'phone', flip: f, expression: 'amused' }); signBoard(ctx, 2380, 1680, 126, 'REAL POLICE. STOP ASKING.', navy, ivory);
  // Hook a cucumber
  stall(ctx, 2320, 1060, 220, 'HOOK A CUCUMBER', leaf, tat); for (const [u, v] of [[2590, 1080], [2600, 1160], [2560, 1230]]) inflatable(ctx, u, v, 'cucumber', leaf);
  stall(ctx, 1060, 1640, 190, 'CANDY FLOSS & GIN', pink, cocktails); stall(ctx, 1420, 1650, 190, 'WILLY STRAWS 3 FOR £1', neon, tat);
  serviceCounter(ctx, 1820, 1660, 420, 'u', aqua, ivory, (g, u, v, z, i) => i % 4 === 3 ? tillPoint(g, u, v, z) : cocktails(g, u, v, z, i));
  signBoard(ctx, 2300, 1740, 130, 'SEX ON THE PIER £9 (IT’S A DRINK)', aqua, ivory); for (const u of [1880, 2100]) player(ctx, u, 1630, { pose: 'carry', flip: u > 2000, expression: 'annoyed' });
  flowerArch(ctx, 2760, 1330, 170, [neon, ivory, lilac, gold]); performer(ctx, 2830, 1400, 0, 'gesture', 'amused'); signBoard(ctx, 2950, 1300, 120, 'PRACTISE YOUR “I DO”', lilac, ivory);
  for (const [i, [u, v]] of [[3180, 1320], [3200, 1560], [2960, 1600], [2780, 1660], [3180, 1820], [2960, 1900], [2760, 1960], [3180, 2050], [2100, 1460], [1660, 1470], [1260, 1490], [1880, 1500]].entries()) roundTable(ctx, u, v, { umbrella: i % 3 ? undefined : sashes[i % 7], laid: 'drinks', seat: sashes[(i + 2) % 7], seed: i });
  bunting(ctx, P(1520, 1010, 120), P(2640, 1010, 120), [neon, ivory, gold, lilac], 26); cone(ctx, 1560, 1360); faceDown(ctx, 2900, 2060, lilac);
  for (const [u, v] of [[1700, 1800], [2250, 1420]] as const) object(ctx, u, v, 130, 40, g => { box(g, u, v, 130, 40, 26, slate); box(g, u, v, 130, 40, 7, oak, 26); lifebuoy(g, u + 128, v + 40, 18, 14); }); for (const u of [1735, 1795]) seatGuest(ctx, u, 1820, 33, 'left', depth(u, 1820) + 60);
}

function crowd(ctx: PaintCtx) {
  for (const [u, v, n] of [[1040, 1180, 4], [1100, 1400, 3], [1500, 1550, 4], [1560, 1250, 3], [2360, 1330, 4], [3080, 1460, 3], [2850, 1800, 4], [3080, 1980, 3], [3060, 1200, 4], [2720, 1180, 3], [560, 940, 3], [700, 1220, 4], [560, 1900, 3], [720, 2380, 3], [560, 2620, 3], [1180, 520, 3], [1400, 340, 3], [1420, 2900, 3], [1420, 2600, 2], [1200, 3080, 3], [2100, 1600, 3]] as const) chat(ctx, u, v, n);
  distributeCast(ctx, [[930, 1030, 1680, 1820, 10, 8, 0, ['walk', 'carry', 'gesture', 'phone']], [1680, 1380, 2640, 1640, 11, 3, 0, ['walk', 'gesture', 'carry']], [1700, 1740, 2600, 1820, 11, 1, 0, ['walk', 'phone']], [2680, 1050, 3320, 2110, 8, 11, 0, ['walk', 'gesture', 'carry', 'phone']], [440, -100, 860, 2950, 5, 34, 0, ['walk', 'carry', 'gesture', 'phone']], [930, -300, 1480, 950, 5, 11, 0, ['walk', 'gesture']], [930, 1900, 1480, 3200, 5, 12, 0, ['walk', 'gesture', 'carry']], [-220, 500, 60, 2300, 3, 18, 0, ['walk', 'phone', 'carry']], [3110, 680, 3320, 1000, 2, 3, 0, ['walk', 'gesture']]], ['amused', 'surprised', 'annoyed', 'focused']);
}

export function henDoBlueprint(): SceneBlueprint {
  return {
    id: 'hen-do', biome: 'hen-do', environmentMode: 'open', world, walkablePolygon: floorBoundary(world.width, world.height),
    style: {}, floorZones: [], decor: ground, landmarks: [], props: [sea, promenade, beach, pier, crowd],
    shadowTint: (x, y) => { const { u, v } = unproject(x, y); return (u > 900 && u < 2660 && v > 1000 && v < 1850) || (u > 2640 && u < 3360 && v > 640 && v < 2160) ? 0xcfa878 : u < 900 ? paving : u < 1500 ? sand : water; },
    targetTint: 0xfbf9f2, camouflageCount: 40, crowdIntensity: 0, pigeonWidth: 67,
    crowdConfig: { minPerSector: 0, maxCharacters: 680, spacingScale: 1, archetypeWeights: { average: 6, stocky: 2, tall_lanky: 1, elderly: 1 }, heldProps: ['carry', 'phone'] },
    queues: [], rings: [], microStories: [], microStoryCount: 0, clusters: { count: 0, per: 0 }, strays: 0,
    ...supportedHunt('hen-do', { u: 2620, v: 1420, z: 31 }, [{ u: 1960, v: 1694, z: 66 }, { u: 1420, v: 2230, z: 31 }, { u: 3200, v: 1560, z: 47 }], [{ u: 2160, v: 1694, z: 66 }, { u: 760, v: 1980, z: 31 }, { u: 1260, v: 1490, z: 47 }], 0xd9b77a),
  };
}
