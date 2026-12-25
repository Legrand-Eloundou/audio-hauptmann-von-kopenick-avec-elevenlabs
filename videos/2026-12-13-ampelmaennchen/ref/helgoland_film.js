// Helgoland gegen Sansibar — COLOUR version, Mid-century Cartoon style (1950s flat colour, off-register cels).
// Same timeline, same audio as the silent-film version; only the picture is redrawn. Vertical 1080×1920.
// Picture zone y 0..1390 (stage coords: 1000×1240 translated by (40,120)); subtitles on a plate at y≈1420.
import { PAL, setClock, shape, plane, ink, rays, ellipse, rect, rrect, spline, move, xform, star, sparkle, text, fit, measure,
  paperFinish, kidney, boomerang, clamp, lerp, seg, ss, eo, back, TAU, hash, starPts } from './engine/toon.js';
import { drawHand } from './engine/chars.js';
import { SEC, HIT, DUR as D, secAt } from './timeline.js';
import { CUES } from './subs.js';

export const DUR = D;
const W = 1080, H = 1920, OX = 40, OY = 120, PIC = 1260;   // PIC: picture bottom; subtitles at PIC+40 stay inside TikTok's safe zone (bottom ≤ 1500)
const ROCK = '#D4483A', ROCKD = '#A8322A', ROCKL = '#E8796B', GRASS = '#8DB04F', SEA = '#3E9BB5', SEAD = '#2D7A93', SEAL = '#7CC3D4', SKY = '#BFE0E8';
const C = PAL;

// ================================================================ people
// o: x,y (feet), s scale (1 = 560 px tall), coat, coatD, legs, hat, beard, face, armF/armB {a1,a2} (screen angles, 0 = right, π/2 = down),
//    handF/handB, robe, collar ('white'|'sailor'|null), skin, hair, walk (phase), look [dx,dy]
const REST_F = { a1: 1.42, a2: 1.52 }, REST_B = { a1: 1.72, a2: 1.62 };
function person(ctx, o) {
  const s = o.s ?? 1, skin = o.skin || C.skin, coat = o.coat || C.blue, coatD = o.coatD || shadeOf(coat), legs = o.legs || C.ink;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s);
  ctx.save(); ctx.globalAlpha = .18; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(6, 2, 95, 12, 0, 0, TAU); ctx.fill(); ctx.restore();
  const wk = o.walk != null ? Math.sin(o.walk * TAU) : 0, bob = o.walk != null ? Math.abs(Math.sin(o.walk * TAU)) * -8 : 0;
  ctx.translate(0, bob);
  // legs + shoes
  if (!o.robe) [[-1, wk], [1, -wk]].forEach(([d, w], i) => {
    const fx = d * 24 + w * 26;
    shape(ctx, [[d * 6 - 2 + (d < 0 ? -36 : 0), -270], [d * 6 + 2 + (d < 0 ? 0 : 36), -270], [fx + 18, -22], [fx - 18, -22]], { fill: legs, line: 3.6, seed: 10 + i, grain: .25 });
    shape(ctx, ellipse(fx + 8 * (o.dir || 1), -10, 26, 11, 16), { fill: C.ink, line: 0, off: [0, 0], grain: 0 });
  });
  else shape(ctx, [[-60, -300], [60, -300], [82, -8], [-82, -8]], { fill: coat, line: 4, seed: 12, grain: .3, shade: [{ pts: [[20, -300], [90, -300], [90, 0], [30, 0]], color: coatD, alpha: .45 }] });
  // back arm
  arm(ctx, o.armB || REST_B, -52, o.handB || 'open', coat, skin, 70, 1);
  // coat / torso
  const hem = o.long ? -150 : -235;
  const torso = spline([[-56, -402], [-30, -412], [30, -412], [56, -402], [62, -330], [70, hem], [0, hem + 6], [-70, hem], [-62, -330]], true, 5);
  shape(ctx, torso, { fill: coat, line: 4.2, seed: 50, grain: .35, breaks: .2, shade: [{ pts: [[22, -420], [90, -420], [90, hem + 10], [26, hem + 10]], color: coatD, alpha: .5 }] });
  if (o.collar === 'white') shape(ctx, [[-22, -410], [22, -410], [0, -340]], { fill: C.white, line: 3, seed: 51, grain: 0 });
  if (o.collar === 'sailor') shape(ctx, [[-56, -404], [56, -404], [44, -350], [0, -330], [-44, -350]], { fill: C.white, line: 3, seed: 51, grain: .1, shade: [{ pts: [[-50, -372], [50, -372], [50, -362], [-50, -362]], color: C.blue, alpha: 1 }] });
  if (o.tie) shape(ctx, [[-8, -404], [8, -404], [12, -330], [0, -316], [-12, -330]], { fill: o.tie, line: 2.6, seed: 52, grain: 0 });
  if (o.buttons) for (let i = 0; i < 4; i++) shape(ctx, ellipse(0, -390 + i * 36, 6, 6, 10), { fill: o.buttons, line: 2, seed: 53 + i, grain: 0 });
  if (o.belt) shape(ctx, rrect(-64, -300, 128, 16, 5), { fill: o.belt, line: 2.6, seed: 57, grain: .1 });
  if (o.sash) shape(ctx, [[-50, -400], [-30, -404], [60, -300], [44, -290]], { fill: o.sash, line: 2.6, seed: 58, grain: .1 });
  // neck + head
  shape(ctx, rect(-14, -436, 28, 30), { fill: skin, line: 0, seed: 59, grain: 0 });
  head(ctx, o, skin);
  // front arm
  arm(ctx, o.armF || REST_F, 52, o.handF || 'open', coat, skin, 60, -1);
  if (o.prop) o.prop(ctx, armEnd(o.armF || REST_F, 52));
  ctx.restore();
}
const shadeOf = c => mix(c, '#2B2420', .25);
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
function mix(a, b, k) { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); }
function armEnd(A, sx) { const sh = [sx, -392], el = [sh[0] + Math.cos(A.a1) * 104, sh[1] + Math.sin(A.a1) * 104]; return [el[0] + Math.cos(A.a2) * 96, el[1] + Math.sin(A.a2) * 96, A.a2]; }
function arm(ctx, A, sx, hand, coat, skin, seed, side) {
  const sh = [sx, -392], el = [sh[0] + Math.cos(A.a1) * 104, sh[1] + Math.sin(A.a1) * 104], ha = [el[0] + Math.cos(A.a2) * 96, el[1] + Math.sin(A.a2) * 96];
  const P = spline([sh, el, ha], false, 6);
  ink(ctx, P, 34, { seed, taper: false, wob: .06 });
  ink(ctx, move(P, 3, 2), 24, { seed: seed + 1, taper: false, wob: .05, color: coat });
  drawHand(ctx, ha[0], ha[1], A.a2, hand, side, 1.25, skin);
}
function head(ctx, o, skin) {
  const f = o.face || 'neutral', lk = o.look || [0, 0];
  if (o.hair) shape(ctx, spline([[-56, -470], [-58, -520], [-20, -552], [30, -552], [60, -516], [58, -470], [40, -500], [-40, -500]], true, 5), { fill: o.hair, line: 0, seed: 60, grain: .3 });
  shape(ctx, ellipse(0, -480, 52, 62, 36), { fill: skin, line: 4, seed: 61, grain: .12, breaks: .25 });
  if (o.hair) shape(ctx, spline([[-54, -500], [-40, -546], [10, -556], [56, -510], [24, -524], [-20, -516]], true, 5), { fill: o.hair, line: 0, seed: 62, grain: .3 });
  // ears
  for (const d of [-1, 1]) shape(ctx, ellipse(d * 52, -478, 9, 15, 10), { fill: skin, line: 3, seed: 63, grain: 0 });
  // eyes
  const blink = (hash(Math.floor(CLOCK * 2), o.x | 0) > .93) ? 1 : 0;
  for (const d of [-1, 1]) {
    const ex = d * 19 + lk[0] * 5, ey = -490 + lk[1] * 4;
    if (blink || f === 'laugh') ink(ctx, [[ex - 9, ey + 2], [ex, ey - 4], [ex + 9, ey + 2]], 4, { seed: 64, taper: false });
    else { shape(ctx, ellipse(ex, ey, 9, 11, 14), { fill: C.white, line: 2.4, seed: 65, grain: 0, off: [0, 0] }); shape(ctx, ellipse(ex + lk[0] * 3, ey + 2, 4.6, 5.5, 10), { fill: C.ink, line: 0, grain: 0, off: [0, 0] }); }
    const by = f === 'angry' ? [[ex - 12 * d, ey - 22], [ex + 10 * d, ey - 14]] : f === 'surprised' ? [[ex - 10, ey - 24], [ex + 10, ey - 26]] : [[ex - 11, ey - 18], [ex + 11, ey - 19]];
    ink(ctx, by, 4.4, { seed: 66, taper: false });
  }
  ink(ctx, spline([[3, -486], [-8, -458], [6, -454]], false, 4), 3.6, { seed: 67 });               // nose
  for (const d of [-1, 1]) { ctx.save(); ctx.globalAlpha = .35; ctx.fillStyle = C.coralL; ctx.beginPath(); ctx.ellipse(d * 32, -458, 11, 7, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  // mouth
  if (f === 'smile' || f === 'laugh') shape(ctx, spline([[-20, -440], [0, -428], [20, -440], [0, -420]], true, 4), { fill: f === 'laugh' ? C.coralD : C.ink, line: 2.6, seed: 68, grain: 0, off: [0, 0] });
  else if (f === 'angry') ink(ctx, spline([[-16, -428], [0, -436], [16, -428]], false, 4), 4, { seed: 68, taper: false });
  else if (f === 'surprised') shape(ctx, ellipse(0, -432, 8, 11, 14), { fill: C.ink, line: 0, grain: 0, off: [0, 0] });
  else ink(ctx, [[-12, -434], [12, -434]], 3.6, { seed: 68 });
  // beards
  if (o.beard === 'walrus') shape(ctx, spline([[-34, -444], [-14, -454], [0, -450], [14, -454], [34, -444], [26, -434], [0, -440], [-26, -434]], true, 4), { fill: o.beardCol || C.hair, line: 2.4, seed: 69, grain: .2 });
  if (o.beard === 'kaiser') { ink(ctx, spline([[-2, -448], [-22, -454], [-40, -470]], false, 4), 9, { seed: 70, color: C.hair }); ink(ctx, spline([[2, -448], [22, -454], [40, -470]], false, 4), 9, { seed: 71, color: C.hair }); }
  if (o.beard === 'full' || o.beard === 'white') shape(ctx, spline([[-50, -470], [-46, -420], [-20, -384], [0, -376], [20, -384], [46, -420], [50, -470], [30, -440], [0, -432], [-30, -440]], true, 5), { fill: o.beard === 'white' ? C.white : C.hair, line: 3, seed: 72, grain: .25 });
  if (o.beard === 'whiskers') for (const d of [-1, 1]) shape(ctx, spline([[d * 50, -490], [d * 54, -446], [d * 36, -430], [d * 40, -470]], true, 4), { fill: C.brown, line: 2.4, seed: 73, grain: .2 });
  hat(ctx, o.hat, o);
}
function hat(ctx, kind, o) {
  if (kind === 'top') { shape(ctx, rrect(-42, -640, 84, 112, 6), { fill: C.ink, line: 3, seed: 80, grain: .25, shade: [{ pts: rect(-42, -548, 84, 14), color: C.coral, alpha: 1 }] }); shape(ctx, rrect(-70, -540, 140, 16, 8), { fill: C.ink, line: 3, seed: 81, grain: .2 }); }
  if (kind === 'pickel') { shape(ctx, spline([[-58, -510], [-54, -560], [-24, -590], [24, -590], [54, -560], [58, -510], [72, -500], [-60, -500]], true, 5), { fill: C.ink, line: 3, seed: 82, grain: .25 });
    shape(ctx, [[-8, -588], [8, -588], [3, -650], [-3, -650]], { fill: C.mustard, line: 2.6, seed: 83, grain: .1 }); shape(ctx, ellipse(0, -548, 16, 18, 14), { fill: C.mustard, line: 2.4, seed: 84, grain: .1 }); }
  if (kind === 'turban') { shape(ctx, spline([[-62, -500], [-66, -560], [-30, -604], [30, -604], [66, -560], [62, -500], [0, -516]], true, 6), { fill: C.white, line: 3.4, seed: 85, grain: .2, shade: [{ pts: [[-60, -560], [60, -580], [60, -566], [-60, -546]], color: C.paperDD, alpha: 1 }] });
    shape(ctx, ellipse(0, -560, 12, 14, 12), { fill: C.teal, line: 2.4, seed: 86, grain: 0 }); }
  if (kind === 'sailor') { shape(ctx, spline([[-60, -520], [-56, -556], [0, -572], [56, -556], [60, -520], [0, -530]], true, 5), { fill: C.white, line: 3, seed: 87, grain: .1 }); shape(ctx, rrect(-58, -530, 116, 16, 6), { fill: C.ink, line: 2, seed: 88, grain: 0 }); }
  if (kind === 'souwester') shape(ctx, spline([[-86, -500], [-56, -550], [-20, -578], [24, -578], [56, -550], [92, -498], [40, -514], [-40, -514]], true, 6), { fill: C.mustard, line: 3.4, seed: 89, grain: .25 });
  if (kind === 'cap') { shape(ctx, spline([[-56, -510], [-52, -550], [0, -566], [52, -550], [56, -516], [0, -524]], true, 5), { fill: o.capCol || C.brown, line: 3, seed: 90, grain: .25 }); shape(ctx, spline([[0, -520], [80, -514], [84, -504], [0, -506]], true, 3), { fill: o.capCol || C.brown, line: 3, seed: 91, grain: .1 }); }
  if (kind === 'bowler') { shape(ctx, spline([[-46, -520], [-44, -574], [0, -598], [44, -574], [46, -520]], true, 5), { fill: o.capCol || C.brown, line: 3, seed: 92, grain: .25 }); shape(ctx, rrect(-66, -528, 132, 14, 7), { fill: o.capCol || C.brown, line: 3, seed: 93, grain: .1 }); }
}
// cast presets (period costume in flat colour)
const BRIT = { coat: C.ink, coatD: '#1a1512', legs: '#5a5a66', hat: 'top', beard: 'walrus', beardCol: C.paperDD, collar: 'white', long: true, tie: C.coral };
const GERMAN = { coat: '#3B4766', coatD: '#2A3350', legs: C.ink, hat: 'pickel', beard: 'kaiser', buttons: C.mustard, belt: C.ink };
const SULTAN = { coat: C.white, coatD: C.paperDD, robe: true, hat: 'turban', beard: 'full', skin: '#B9835A', sash: C.teal };
const POET = { coat: C.plum, coatD: '#4f344c', legs: C.ink, hair: C.brown, beard: 'whiskers', collar: 'white', long: true };
const SAILOR = { coat: '#2E4A7A', coatD: '#22375c', legs: '#2E4A7A', hat: 'sailor', collar: 'sailor' };
const FISHER = { coat: C.mustard, coatD: C.mustardD, legs: C.brown, hat: 'souwester', beard: 'white', long: true };
const KAISER = { coat: C.white, coatD: C.paperDD, legs: C.ink, hat: 'pickel', beard: 'kaiser', buttons: C.mustard, sash: C.coral, belt: C.mustard };
const CITIZEN = [{ coat: C.brown, hat: 'bowler', capCol: C.ink, beard: 'walrus', legs: C.ink, tie: C.mustard }, { coat: C.avocado, hat: 'cap', capCol: C.brownL, legs: C.brown },
  { coat: C.plum, hat: 'top', legs: C.ink, collar: 'white', long: true }, { coat: C.teal, hat: 'bowler', capCol: C.brown, legs: '#5a5a66', beard: 'walrus' }];
// poses
const P = {
  point: { armF: { a1: -.15, a2: -.1 }, handF: 'point' },
  pointL: { armB: { a1: Math.PI + .15, a2: Math.PI + .1 }, handB: 'point' },
  wave: k => ({ armF: { a1: lerp(1.42, .2, k), a2: lerp(1.52, -1.2 + .25 * Math.sin(CLOCK * 10) * k, k) }, handF: 'open' }),
  cheer: k => ({ armF: { a1: lerp(1.42, -.5, k), a2: lerp(1.52, -1.35, k) }, armB: { a1: lerp(1.72, Math.PI + .5, k), a2: lerp(1.62, Math.PI + 1.35 - TAU, k) }, handF: 'open', handB: 'open' }),
  shrug: k => ({ armF: { a1: lerp(1.42, .5, k), a2: lerp(1.52, -.2, k) }, armB: { a1: lerp(1.72, Math.PI - .5, k), a2: lerp(1.62, Math.PI + .2, k) }, handF: 'open', handB: 'open' }),
  fist: ph => ({ armF: { a1: .35, a2: -1.3 + .25 * Math.sin(ph * TAU) }, handF: 'grip' }),
  write: ph => ({ armF: { a1: .9, a2: .15 + .08 * Math.sin(ph * 14) }, handF: 'grip' }),
  hold: { armF: { a1: 1.1, a2: .3 }, armB: { a1: 2.04, a2: 2.84 }, handF: 'grip', handB: 'grip' },
};

// ================================================================ sets
function bgCol(ctx, col) { ctx.fillStyle = col; ctx.fillRect(-OX - 20, -OY - 20, W + 40, H + 40); }
function deco(ctx, kind, x, y, s, col, rot = 0) { if (kind === 'kidney') plane(ctx, kidney(x, y, s, rot), col); else if (kind === 'boom') plane(ctx, boomerang(x, y, s, rot), col); else rays(ctx, x, y, 26, s, col, { rot, alpha: .35 }); }
function skyBand(ctx, y1, col = SKY) { plane(ctx, rect(-OX - 20, -OY - 20, W + 40, y1 + OY + 20), col); }
function clouds(ctx, lt, seed = 1, y0 = 80) { for (let i = 0; i < 3; i++) { const x = ((hash(i, seed) * 1200 + lt * 14) % 1300) - 150, y = y0 + hash(i + 7, seed) * 220; shape(ctx, spline([[x - 90, y], [x - 60, y - 34], [x - 10, y - 46], [x + 40, y - 36], [x + 90, y], [0 + x, y + 8]], true, 5), { fill: C.white, line: 0, grain: .1, seed: 400 + i }); } }
function sea(ctx, y0, lt, col = SEA, colD = SEAD) {
  plane(ctx, rect(-OX - 20, y0, W + 40, 1400 - y0 + OY), col);
  for (let r = 0; r < 9; r++) { const y = y0 + 30 + r * r * 14, off = (lt * (24 + r * 6) + r * 70) % 180; if (y > 1300) break;
    for (let x = -200 + off; x < W; x += 180) ink(ctx, [[x, y], [x + 30, y - 8], [x + 60, y]], 4 + r * .4, { color: r % 2 ? SEAL : colD, seed: 410 + r, taper: true }); }
}
function islandShape(x, base, s) {
  const main = spline([[x - 330 * s, base], [x - 322 * s, base - 130 * s], [x - 292 * s, base - 214 * s], [x - 240 * s, base - 236 * s], [x - 40 * s, base - 248 * s], [x + 140 * s, base - 240 * s], [x + 252 * s, base - 222 * s], [x + 270 * s, base - 140 * s], [x + 300 * s, base]], false, 4);
  const stack = [[x + 330 * s, base], [x + 336 * s, base - 120 * s], [x + 344 * s, base - 198 * s], [x + 374 * s, base - 202 * s], [x + 382 * s, base - 110 * s], [x + 394 * s, base]];
  return { main, stack, top: base - 248 * s };
}
function island(ctx, x, base, s, o = {}) {
  const I = islandShape(x, base, s);
  if (o.houses !== false) for (let i = 0; i < 6; i++) { const hx0 = x - 220 * s + i * 40 * s, hy = I.top + 6 * s; shape(ctx, rect(hx0, hy - 30 * s, 30 * s, 30 * s), { fill: [C.white, C.mustardL, C.blueL][i % 3], line: 2.4, seed: 420 + i, grain: .1 });
    shape(ctx, [[hx0 - 3 * s, hy - 30 * s], [hx0 + 15 * s, hy - 46 * s], [hx0 + 33 * s, hy - 30 * s]], { fill: C.coralD, line: 2.2, seed: 427 + i, grain: .1 }); }
  if (o.light !== false) { const lx = x + 60 * s, ly = I.top + 6 * s; shape(ctx, [[lx - 18 * s, ly], [lx + 18 * s, ly], [lx + 11 * s, ly - 100 * s], [lx - 11 * s, ly - 100 * s]], { fill: C.white, line: 2.6, seed: 434, grain: .1, shade: [{ pts: rect(lx - 20 * s, ly - 70 * s, 40 * s, 18 * s), color: ROCK, alpha: 1 }] });
    shape(ctx, rect(lx - 15 * s, ly - 124 * s, 30 * s, 24 * s), { fill: C.mustardL, line: 2.6, seed: 435, grain: 0 }); }
  shape(ctx, [...I.main, [x - 330 * s, base]], { fill: ROCK, line: 4, seed: 430, grain: .35, shade: [{ pts: [[x + 120 * s, base - 260 * s], [x + 320 * s, base - 260 * s], [x + 320 * s, base], [x + 160 * s, base]], color: ROCKD, alpha: .7 }] });
  shape(ctx, I.stack, { fill: ROCK, line: 3.6, seed: 431, grain: .35, shade: [{ pts: [[x + 362 * s, base - 220 * s], [x + 400 * s, base - 220 * s], [x + 400 * s, base], [x + 368 * s, base]], color: ROCKD, alpha: .7 }] });
  for (let i = 1; i < 6; i++) ink(ctx, [[x - 300 * s, base - i * 38 * s], [x + 250 * s, base - i * 38 * s + 6 * s]], 3 * Math.max(.5, s), { color: ROCKL, seed: 440 + i, breaks: .4, taper: true });
  shape(ctx, [[x - 246 * s, I.top + 14 * s], [x - 40 * s, I.top], [x + 140 * s, I.top + 8 * s], [x + 252 * s, I.top + 26 * s], [x + 250 * s, I.top + 40 * s], [x - 252 * s, I.top + 34 * s]], { fill: GRASS, line: 3, seed: 446, grain: .25 });
  return I;
}
function gulls(ctx, lt, n = 4, seed = 3, y0 = 200) { for (let i = 0; i < n; i++) { const x = ((hash(i, seed) * W + lt * (50 + i * 14)) % (W + 120)) - 60, y = y0 + hash(i + 4, seed) * 160 + Math.sin(lt * 2 + i) * 10, f = Math.sin(lt * 8 + i * 2) * 10;
  ink(ctx, spline([[x - 24, y - f], [x - 10, y - 12], [x, y], [x + 10, y - 12], [x + 24, y - f]], false, 3), 5, { seed: 450 + i, taper: true }); } }
function flag(ctx, x, y, w, h, kind, t, k = 1) {
  const n = 10, Y = (u, v) => y + v * h + Math.sin(t * 6 - u * 5) * 10 * u * k, X = u => x + u * w;
  const band = (v0, v1, col, sd) => shape(ctx, [...Array(n + 1).keys()].map(i => [X(i / n), Y(i / n, v0)]).concat([...Array(n + 1).keys()].reverse().map(i => [X(i / n), Y(i / n, v1)])), { fill: col, line: 0, seed: sd, grain: .15, off: [0, 0] });
  if (kind === 'de') { band(0, 1 / 3, C.ink, 460); band(1 / 3, 2 / 3, C.white, 461); band(2 / 3, 1, '#C8322B', 462); }
  else { band(0, 1, '#2C3E7A', 463); const ln = (a, b, wd, col) => { const pts = []; for (let i = 0; i <= 10; i++) { const u = lerp(a[0], b[0], i / 10), v = lerp(a[1], b[1], i / 10); pts.push([X(u), Y(u, v)]); } ink(ctx, pts, wd, { color: col, taper: false, wob: 0, seed: 464 }); };
    ln([0, 0], [1, 1], h * .2, C.white); ln([0, 1], [1, 0], h * .2, C.white); ln([0, 0], [1, 1], h * .07, '#C8322B'); ln([0, 1], [1, 0], h * .07, '#C8322B');
    ln([0, .5], [1, .5], h * .32, C.white); ln([.5, 0], [.5, 1], h * .32, C.white); ln([0, .5], [1, .5], h * .19, '#C8322B'); ln([.5, 0], [.5, 1], h * .19, '#C8322B'); }
  ink(ctx, [[x, y], [x + w, Y(1, 0)], [x + w, Y(1, 1)], [x, y + h], [x, y]], 3, { taper: false, seed: 465, wob: .1 });
}
function pole(ctx, x, base, h) { shape(ctx, rect(x - 7, base - h, 14, h), { fill: C.chrome, line: 3, seed: 470, grain: .1 }); shape(ctx, ellipse(x, base - h - 8, 12, 12, 14), { fill: C.mustard, line: 3, seed: 471, grain: 0 }); }
function balance(ctx, cx, cy, s, tilt, L, R) {
  shape(ctx, rect(cx - 16 * s, cy, 32 * s, 560 * s), { fill: C.mustard, line: 4, seed: 480, grain: .2, shade: [{ pts: rect(cx + 4 * s, cy, 14 * s, 560 * s), color: C.mustardD, alpha: .7 }] });
  shape(ctx, [[cx - 150 * s, cy + 570 * s], [cx + 150 * s, cy + 570 * s], [cx + 110 * s, cy + 520 * s], [cx - 110 * s, cy + 520 * s]], { fill: C.mustardD, line: 4, seed: 481, grain: .2 });
  const c = Math.cos(tilt), sn = Math.sin(tilt), arm = 330 * s, lx = cx - arm * c, ly = cy - arm * sn, rx = cx + arm * c, ry = cy + arm * sn;
  ink(ctx, [[lx, ly], [rx, ry]], 20 * s, { seed: 482, taper: false, wob: .05 }); ink(ctx, [[lx + 2, ly + 1], [rx + 2, ry + 1]], 12 * s, { seed: 483, taper: false, color: C.mustard });
  shape(ctx, ellipse(cx, cy, 26 * s, 26 * s, 20), { fill: C.coral, line: 4, seed: 484, grain: 0 });
  for (const [px, py, fn] of [[lx, ly, L], [rx, ry, R]]) { const by = py + 260 * s;
    ink(ctx, [[px, py], [px - 110 * s, by]], 4, { seed: 485, taper: false }); ink(ctx, [[px, py], [px + 110 * s, by]], 4, { seed: 486, taper: false });
    shape(ctx, [[px - 135 * s, by], [px + 135 * s, by], [px + 92 * s, by + 36 * s], [px - 92 * s, by + 36 * s]], { fill: C.mustard, line: 4, seed: 487, grain: .2 });
    if (fn) fn(px, by); }
  return { L: [lx, ly + 260 * s], R: [rx, ry + 260 * s] };
}
const scaleXY = (cx, cy, s, tilt) => { const c = Math.cos(tilt), sn = Math.sin(tilt), arm = 330 * s; return { L: [cx - arm * c, cy - arm * sn + 260 * s], R: [cx + arm * c, cy + arm * sn + 260 * s] }; };
function paper(ctx, x, y, w, h, rot = 0, col = C.white, lines = 3) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); shape(ctx, rect(-w / 2, -h / 2, w, h), { fill: col, line: 3.4, seed: 490 + (w | 0), grain: .1 });
  for (let i = 0; i < lines; i++) ink(ctx, [[-w * .36, -h * .3 + i * h * .16], [w * (.3 - hash(i, 4) * .2), -h * .3 + i * h * .16]], 3, { color: C.blueD, seed: 491 + i, taper: false }); ctx.restore(); }
function label(ctx, str, x, y, size = 48, col = C.ink, rot = 0, font = 'Slab', plateCol = C.coral) { text(ctx, str, x, y, { font: `${size}px ${font}`, fill: col, plate: plateCol, align: 'center', base: 'middle', rot }); }
function sign(ctx, x, y, w, h, str, size, bg = C.white, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); shape(ctx, rrect(-w / 2, -h / 2, w, h, 10), { fill: bg, line: 4, seed: 500 + (w | 0), grain: .15 }); label(ctx, str, 0, 4, size, C.ink, 0, 'Slab', null); ctx.restore(); }
function stamp(ctx, x, y, str, k, rot = -.12, size = 74, col = C.coral) { if (k <= 0) return; const sc = 1 + 1.4 * (1 - eo(k * 4)); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = clamp(k * 5);
  ctx.font = `${size}px Slab`; const tw = ctx.measureText(str).width; ink(ctx, rrect(-tw / 2 - 26, -size * .78, tw + 52, size * 1.5, 12), 9, { closed: true, color: col, seed: 510, taper: false, breaks: .15 });
  text(ctx, str, 0, 4, { font: `${size}px Slab`, fill: col, align: 'center', base: 'middle' }); ctx.restore(); }
function palm(ctx, x, base, h, seed = 520, sway = 0) { const top = [x + h * .18 + sway, base - h];
  ink(ctx, spline([[x, base], [x + h * .06, base - h * .5], top], false, 6), h * .08, { seed, taper: false, color: C.brown });
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * .55; const e = [top[0] + Math.cos(a) * h * .5, top[1] + Math.sin(a) * h * .32 + h * .14];
    shape(ctx, spline([top, [lerp(top[0], e[0], .5), lerp(top[1], e[1], .5) - h * .08], e, [lerp(top[0], e[0], .5), lerp(top[1], e[1], .5) + h * .02]], true, 3), { fill: i % 2 ? C.avocado : C.avocadoD, line: 3, seed: seed + i, grain: .2 }); } }
function warship(ctx, x, base, s, seed = 530) {
  shape(ctx, [[x - 270 * s, base - 46 * s], [x + 290 * s, base - 46 * s], [x + 240 * s, base], [x - 236 * s, base]], { fill: '#5B6577', line: 4, seed, grain: .2, shade: [{ pts: rect(x - 280 * s, base - 20 * s, 580 * s, 20 * s), color: C.coralD, alpha: 1 }] });
  shape(ctx, rect(x - 140 * s, base - 100 * s, 240 * s, 54 * s), { fill: C.white, line: 3.4, seed: seed + 1, grain: .1 });
  for (const fx of [-70, 20]) shape(ctx, rect(x + fx * s, base - 176 * s, 34 * s, 76 * s), { fill: C.mustard, line: 3.4, seed: seed + 2, grain: .1, shade: [{ pts: rect(x + fx * s, base - 176 * s, 34 * s, 16 * s), color: C.ink, alpha: 1 }] });
  ink(ctx, [[x - 190 * s, base - 46 * s], [x - 190 * s, base - 240 * s]], 5 * s, { seed: seed + 3, taper: false }); ink(ctx, [[x + 180 * s, base - 46 * s], [x + 180 * s, base - 220 * s]], 5 * s, { seed: seed + 4, taper: false });
}
function notes(ctx, x, y, w, rows = 4, seed = 540, title = '') {
  shape(ctx, rect(x, y, w, w * 1.3), { fill: C.white, line: 4, seed, grain: .1 });
  if (title) text(ctx, title, x + w / 2, y + w * .13, { font: `${(w * .085) | 0}px Oleo`, fill: C.ink, align: 'center', base: 'middle' });
  for (let r = 0; r < rows; r++) { const y0 = y + w * .25 + r * w * .26; for (let l = 0; l < 5; l++) ink(ctx, [[x + w * .08, y0 + l * w * .026], [x + w * .92, y0 + l * w * .026]], 1.8, { seed: seed + l, taper: false, color: C.blueD });
    for (let k = 0; k < 7; k++) { const nx = x + w * (.16 + k * .11), ny = y0 + Math.floor(hash(k + r * 7, seed) * 7) * w * .013; shape(ctx, ellipse(nx, ny, w * .02, w * .015, 10, 0, TAU, -.4), { fill: C.ink, line: 0, grain: 0, off: [0, 0] }); ink(ctx, [[nx + w * .018, ny], [nx + w * .018, ny - w * .075]], 2.4, { seed: seed + 50 + k, taper: false }); } }
}
function islandOnPan(ctx, px, py, s = .32) { island(ctx, px, py, s, { houses: false }); }

// ================================================================ scenes (stage coords 1000×1260)
const SC = {};
SC.HOOK = (ctx, lt) => { const z = 1 + .06 * ss(lt / 5.4); ctx.save(); ctx.translate(500, 820); ctx.scale(z, z); ctx.translate(-500, -820);
  skyBand(ctx, 720); rays(ctx, 470, 600, 28, 900, C.mustardL, { rot: lt * .05, alpha: .45 }); clouds(ctx, lt, 2, 380); sea(ctx, 720, lt); island(ctx, 470, 860, 1.3); gulls(ctx, lt, 5, 3, 420); ctx.restore(); };
const tiltAt = (t, a, b) => lerp(a, b, eo(seg(t, HIT.scaleTip - .2, HIT.scaleTip + .5)));
SC.SCALE = (ctx, lt, t) => { bgCol(ctx, C.pink); deco(ctx, 'kidney', 500, 1060, 420, C.pinkD); deco(ctx, 'rays', 500, 700, 700, C.white);
  balance(ctx, 500, 440, 1, tiltAt(t, 0, -.22), (x, y) => islandOnPan(ctx, x, y), (x, y) => { paper(ctx, x, y - 50, 170, 110, .08); label(ctx, '?', x, y - 54, 80, C.ink); }); };
SC.TRUE = (ctx, lt, t) => { bgCol(ctx, C.teal); deco(ctx, 'boom', 180, 1100, 260, C.tealD, .4); deco(ctx, 'kidney', 860, 200, 200, C.tealL);
  const z = 1 + .04 * lt; ctx.save(); ctx.translate(500, 640); ctx.scale(z, z); ctx.rotate(-.04);
  shape(ctx, rect(-330, -440, 660, 880), { fill: C.white, line: 5, seed: 600, grain: .12 }); label(ctx, 'VERTRAG', 0, -340, 70, C.ink, 0, 'Slab', C.mustard);
  text(ctx, 'über die Kolonien und Helgoland', 0, -270, { font: '38px Oleo', fill: C.inkSoft, align: 'center', base: 'middle' });
  for (let i = 0; i < 8; i++) ink(ctx, [[-260, -190 + i * 48], [260 - hash(i, 5) * 120, -190 + i * 48]], 4, { color: C.blueL, seed: 601 + i, taper: false });
  text(ctx, 'Berlin, den 1. Juli 1890', 0, 250, { font: '42px Oleo', fill: C.ink, align: 'center', base: 'middle' }); ctx.restore();
  stamp(ctx, 520, 900, 'WAHR', seg(t, HIT.stampTrue - .1, HIT.stampTrue + .5), -.14, 120); };
SC.TEASE = (ctx, lt) => { bgCol(ctx, C.plum); rays(ctx, 500, 560, 30, 900, '#7f5a7b', { rot: lt * .1, alpha: .6 });
  const z = 1 + .05 * ss(lt / 3.4); ctx.save(); ctx.translate(500, 700); ctx.scale(z, z); ctx.translate(-500, -700);
  ink(ctx, [[500, 760], [500, 1140]], 16, { seed: 610, taper: false }); for (const d of [-1, 1]) ink(ctx, [[500, 1110], [500 + d * 170, 1190]], 12, { seed: 611, taper: false });
  shape(ctx, [[230, 290], [770, 290], [790, 790], [210, 790]], { fill: C.ink, line: 0, seed: 612, grain: .2 }); notes(ctx, 285, 320, 430, 4, 613); label(ctx, '? ? ?', 500, 372, 60, C.coral, 0, 'Slab', C.ink); ctx.restore();
  for (let i = 0; i < 5; i++) { const k = (lt * .35 + i * .2) % 1, x = 140 + i * 180 + Math.sin(lt * 2 + i) * 30, y = 260 - k * 230; ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI); label(ctx, i % 2 ? '♪' : '♫', x, y, 70, C.mustard, 0, 'Jost', null); ctx.restore(); } };
SC.CARD1 = (ctx, lt) => { bgCol(ctx, C.mustard); rays(ctx, 500, 640, 32, 1000, C.mustardL, { rot: lt * .08, alpha: .8 }); shape(ctx, rrect(110, 400, 780, 480, 30), { fill: C.paper, line: 6, seed: 620, grain: .15 });
  text(ctx, 'Berlin', 500, 540, { font: '96px Oleo', fill: C.coral, plate: C.ink, align: 'center', base: 'middle' }); label(ctx, '1. Juli 1890', 500, 720, 104, C.ink, 0, 'Slab', C.teal); };
SC.SIGN = (ctx, lt, t) => { bgCol(ctx, C.blueL); deco(ctx, 'kidney', 500, 300, 340, C.blue);
  shape(ctx, rect(330, 130, 340, 240), { fill: C.brownL, line: 4, seed: 630, grain: .2 }); shape(ctx, rect(352, 152, 296, 196), { fill: C.paper, line: 3, seed: 631, grain: .1 }); island(ctx, 500, 300, .25, { houses: false, light: false });
  person(ctx, { ...BRIT, x: 230, y: 1300, s: 1.55, face: 'smile', look: [.6, 0] });
  const w = t < HIT.pen + .6 ? Math.sin(lt * 16) * .1 : 0;
  person(ctx, { ...GERMAN, x: 770, y: 1300, s: 1.55, face: 'neutral', look: [-.6, .5], armF: { a1: 2.3, a2: 2.9 + w }, handF: 'grip' });
  shape(ctx, rect(-40, 880, 1080, 60), { fill: C.brown, line: 5, seed: 632, grain: .3 }); shape(ctx, rect(-40, 940, 1080, 340), { fill: C.brownL, line: 5, seed: 633, grain: .3 });
  paper(ctx, 520, 855, 320, 70, .02); const k = seg(t, SEC.SIGN.t0 + .3, HIT.pen + .5);
  const pts = []; for (let i = 0; i <= 30 * k; i++) pts.push([440 + i * 5, 858 + Math.sin(i * 1.3) * 7]); if (pts.length > 1) ink(ctx, pts, 4, { seed: 634, taper: false, color: C.blueD }); };
const AFRICA = [[300, 700], [420, 640], [560, 660], [640, 720], [700, 800], [760, 850], [720, 980], [680, 1100], [600, 1240], [520, 1260], [470, 1150], [430, 1000], [330, 930], [250, 860], [240, 760]];
const EUROPE = [[260, 150], [380, 120], [470, 140], [520, 200], [600, 180], [700, 220], [720, 330], [650, 420], [560, 470], [470, 520], [360, 500], [300, 430], [320, 330], [270, 260]];
const DOT = [420, 228];
SC.MAP = (ctx, lt, t) => { bgCol(ctx, C.brown); shape(ctx, rect(40, 40, 920, 1180), { fill: '#9FCFD9', line: 6, seed: 640, grain: .2 });
  shape(ctx, spline(AFRICA, true, 4), { fill: C.mustardL, line: 4, seed: 641, grain: .2 }); shape(ctx, spline(EUROPE, true, 4), { fill: C.avocadoL, line: 4, seed: 642, grain: .2 });
  shape(ctx, ellipse(808, 1010, 30, 20, 16), { fill: C.mustardL, line: 3, seed: 643, grain: 0 });
  label(ctx, 'OSTAFRIKA', 560, 960, 46, C.ink, 0, 'Slab', C.mustard); label(ctx, 'NORDSEE', 300, 190, 46, C.ink, 0, 'Slab', C.white); text(ctx, 'Sansibar', 860, 1065, { font: '34px Oleo', fill: C.ink, align: 'center', base: 'middle' });
  shape(ctx, ellipse(DOT[0], DOT[1], 20, 15, 16), { fill: ROCK, line: 3, seed: 644, grain: 0 });
  const k = ss(seg(t, SEC.MAP.t0 + .2, HIT.pointer)), tip = [lerp(730, DOT[0] + 22, k), lerp(1000, DOT[1] + 18, k)];
  ink(ctx, [tip, [tip[0] + 520, tip[1] + 560]], 18, { seed: 645, taper: false, color: C.brown }); shape(ctx, ellipse(tip[0], tip[1], 9, 9, 10), { fill: C.coral, line: 2, grain: 0 });
  if (t > HIT.pointer) { const r = 40 + 10 * Math.sin((t - HIT.pointer) * 8); ink(ctx, ellipse(DOT[0], DOT[1], r, r * .8, 30), 6, { closed: true, color: C.coral, seed: 646, breaks: .2 }); sparkle(ctx, DOT[0] + 60, DOT[1] - 50, 30, { fill: C.mustard }); } };
SC.ROCK = (ctx, lt, t) => { const z = 1 + .05 * ss(lt / 3.7); ctx.save(); ctx.translate(500, 820); ctx.scale(z, z); ctx.translate(-500, -820);
  skyBand(ctx, 900); clouds(ctx, lt, 5, 100); sea(ctx, 900, lt); const I = island(ctx, 480, 1020, 1.45); pole(ctx, 300, I.top + 20, 280); flag(ctx, 300, I.top - 254, 220, 140, 'uk', t); gulls(ctx, lt, 4, 6, 180); ctx.restore();
  sign(ctx, 500, 1160, 560, 100, 'HELGOLAND', 64, C.mustard); };
SC.BATHERS = (ctx, lt, t) => { skyBand(ctx, 620); rays(ctx, 820, 160, 22, 500, C.mustardL, { alpha: .6 }); shape(ctx, ellipse(820, 160, 70, 70, 30), { fill: C.mustard, line: 0, grain: .1 });
  sea(ctx, 620, lt); island(ctx, 250, 700, .5, { light: false }); plane(ctx, [[-60, 830], [1060, 790], [1060, 1400], [-60, 1400]], C.kraftL);
  for (let i = 0; i < 2; i++) { const x0 = 440 + i * 120; shape(ctx, rect(x0, 640, 90, 150), { fill: C.white, line: 4, seed: 650 + i, grain: .1, shade: [0, 1, 2].map(j => ({ pts: rect(x0 + j * 30, 640, 15, 150), color: i ? C.teal : C.coral, alpha: 1 })) }); shape(ctx, [[x0 - 10, 640], [x0 + 45, 600], [x0 + 100, 640]], { fill: C.coralD, line: 3, seed: 653, grain: 0 }); }
  for (let i = 0; i < 3; i++) { const ph = lt * 2 + i; person(ctx, { coat: [C.coral, C.teal, C.mustard][i], legs: [C.coral, C.teal, C.mustard][i], hair: C.hair, x: 110 + i * 110, y: 860 - Math.abs(Math.sin(ph * 3)) * 14, s: .45, face: 'smile', ...P.cheer(.8) }); }
  person(ctx, { ...BRIT, x: 760, y: 1340, s: 1.6, face: 'neutral', look: [-.4, 0], armF: { a1: 1.2, a2: 1.9 }, handF: 'grip', prop: (c, [hx, hy]) => ink(c, [[hx, hy], [hx - 10, hy + 330]], 10, { seed: 654, taper: false, color: C.brown }) }); };
SC.ZANZI = (ctx, lt, t) => { skyBand(ctx, 700, C.mustardL); rays(ctx, 680, 330, 24, 700, C.mustard, { rot: lt * .05, alpha: .5 }); shape(ctx, ellipse(680, 330, 90, 90, 30), { fill: C.coral, line: 0, grain: .1 });
  sea(ctx, 700, lt, C.teal, C.tealD); shape(ctx, spline([[420, 740], [560, 690], [760, 680], [920, 710], [960, 750], [400, 760]], true, 4), { fill: C.kraftL, line: 4, seed: 660, grain: .2 });
  for (let i = 0; i < 4; i++) palm(ctx, 520 + i * 115, 730, 200 + (i % 2) * 50, 661 + i * 7, Math.sin(lt * 1.5 + i) * 8);
  sign(ctx, 690, 880, 400, 96, 'SANSIBAR', 58, C.white, -.03);
  person(ctx, { ...BRIT, x: 220, y: 1340, s: 1.6, face: 'smile', look: [1, -.3], ...(lt > .3 ? P.point : {}) }); };
SC.WAIVE = (ctx, lt, t) => { bgCol(ctx, C.avocadoL); deco(ctx, 'boom', 760, 280, 300, C.avocado, -.3);
  const k = ss(seg(t, HIT.waive - .3, HIT.waive + .1));
  person(ctx, { ...GERMAN, x: 620, y: 1420, s: 1.7, face: k > .5 ? 'smile' : 'neutral', look: [-.7, .2], ...(k > 0 ? P.wave(k) : {}) });
  shape(ctx, rect(-40, 900, 1080, 56), { fill: C.brown, line: 5, seed: 670, grain: .3 }); shape(ctx, rect(-40, 956, 1080, 320), { fill: C.brownL, line: 5, seed: 671, grain: .3 });
  const sx = lerp(560, 170, eo(seg(t, HIT.waive, HIT.waive + .7))); paper(ctx, sx, 870, 320, 80, -.03 * k, C.white, 0); label(ctx, 'SANSIBAR', sx, 872, 46, C.ink, 0, 'Slab', C.mustard); };
const dropK = t => eo(seg(t, HIT.scaleDrop - .35, HIT.scaleDrop));
const swapTilt = t => lerp(.12, -.18, ss(seg(t, HIT.scaleDrop, HIT.scaleDrop + .4)));
SC.SWAP = (ctx, lt, t) => { bgCol(ctx, C.pink); deco(ctx, 'kidney', 500, 1060, 420, C.pinkD); deco(ctx, 'rays', 500, 700, 700, C.white);
  const Pp = balance(ctx, 500, 440, 1, swapTilt(t), null, (x, y) => { paper(ctx, x, y - 40, 230, 80, .05, C.white, 0); label(ctx, 'SANSIBAR', x, y - 40, 38, C.ink, 0, 'Slab', null); });
  islandOnPan(ctx, Pp.L[0], lerp(-220, Pp.L[1], dropK(t))); if (t > HIT.scaleDrop) for (let i = 0; i < 3; i++) sparkle(ctx, Pp.L[0] - 120 + i * 110, Pp.L[1] - 160 - i * 20, 26 * ss((t - HIT.scaleDrop) / .3), { fill: C.white }); };
SC.SULTAN = (ctx, lt, t) => { bgCol(ctx, C.teal); rays(ctx, 500, 640, 30, 900, C.tealL, { rot: lt * .05, alpha: .5 });
  shape(ctx, [...spline([[120, 380], [500, 60], [880, 380]], false, 10), [880, 1300], [780, 1300], [780, 400], ...spline([[780, 400], [500, 180], [220, 400]], false, 10), [220, 1300], [120, 1300]], { fill: C.white, line: 5, seed: 680, grain: .2 });
  shape(ctx, rrect(330, 560, 340, 620, 30), { fill: C.coral, line: 5, seed: 681, grain: .25, shade: [{ pts: rect(330, 560, 340, 40), color: C.mustard, alpha: 1 }] });
  person(ctx, { ...SULTAN, x: 500, y: 1340, s: 1.6, face: 'neutral', look: [0, 0], armF: { a1: 1.9, a2: 3.0 }, armB: { a1: 1.24, a2: .14 }, handF: 'open', handB: 'open' });
  sign(ctx, 500, 230, 470, 96, 'SULTANAT', 60, C.mustard); };
SC.EMPTY = (ctx, lt, t) => { bgCol(ctx, C.blueL); deco(ctx, 'kidney', 500, 640, 420, C.white);
  const k = ss(seg(t, HIT.emptyHands - .4, HIT.emptyHands)), S = 1.75, G = 1420;
  person(ctx, { ...GERMAN, x: 500, y: G, s: S, face: k > .5 ? 'surprised' : 'neutral', ...P.shrug(k) });
  for (const d of [-1, 1]) if (k > .3) shape(ctx, [[500 + d * 60 * S, G - 280 * S], [500 + d * 96 * S, G - 280 * S], [500 + d * 92 * S, G - (280 - 60 * k) * S], [500 + d * 64 * S, G - (280 - 64 * k) * S]], { fill: C.white, line: 3.4, seed: 690 + d, grain: 0 });
  if (t > HIT.moth) { const m = t - HIT.moth, x = 660 + m * 130 + Math.sin(m * 9) * 30, y = 820 - m * 280, f = Math.abs(Math.sin(m * 30));
    for (const d of [-1, 1]) shape(ctx, ellipse(x + d * 24 * (.4 + f * .6), y, 24 * (.4 + f * .6) + 4, 16, 12, 0, TAU, d * .4), { fill: C.kraftL, line: 3, seed: 693, grain: 0 }); shape(ctx, ellipse(x, y, 6, 16, 10), { fill: C.brown, line: 2, seed: 694, grain: 0 }); } };
SC.RAGE = (ctx, lt, t) => { skyBand(ctx, 500, C.coralL); plane(ctx, rect(-60, 300, 1120, 700), C.kraft);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) shape(ctx, rect(60 + i * 190, 420 + j * 210, 100, 140), { fill: C.blueL, line: 4, seed: 700 + i + j * 5, grain: .1 });
  plane(ctx, rect(-60, 960, 1120, 440), C.chromeD); sign(ctx, 500, 230, 640, 130, 'SKANDAL!', 92, C.mustard, -.03);
  [[130, 1280, 1.05], [380, 1340, 1.2], [640, 1300, 1.12], [880, 1360, 1.25]].forEach(([x, y, s], i) => person(ctx, { ...CITIZEN[i], x, y, s, face: 'angry', look: [i < 2 ? .4 : -.4, 0], ...(t > HIT.fist - .4 + i * .1 ? P.fist(lt * 2.2 + i * .3) : {}) })); };
const btnK = t => eo(seg(t, HIT.button - .35, HIT.button));
function suit(ctx, x, y, s) { shape(ctx, spline([[x - 110 * s, y - 150 * s], [x + 110 * s, y - 150 * s], [x + 150 * s, y + 80 * s], [x + 100 * s, y + 100 * s], [x, y + 90 * s], [x - 100 * s, y + 100 * s], [x - 150 * s, y + 80 * s]], true, 3), { fill: C.blue, line: 4, seed: 710, grain: .3, shade: [{ pts: rect(x, y - 160 * s, 160 * s, 270 * s), color: C.blueD, alpha: .5 }] });
  shape(ctx, [[x - 40 * s, y - 150 * s], [x, y - 40 * s], [x + 40 * s, y - 150 * s]], { fill: C.white, line: 3, seed: 711, grain: 0 }); shape(ctx, [[x - 8 * s, y - 140 * s], [x + 8 * s, y - 140 * s], [x + 10 * s, y - 60 * s], [x - 10 * s, y - 60 * s]], { fill: C.coral, line: 2, seed: 712, grain: 0 }); }
SC.BUTTON = (ctx, lt, t) => { bgCol(ctx, C.mustardL); deco(ctx, 'rays', 500, 640, 800, C.white);
  const Pp = balance(ctx, 500, 420, 1, .2, (x, y) => suit(ctx, x, y - 100, .7), null);
  const by = lerp(-140, Pp.R[1] - 34, btnK(t)); shape(ctx, ellipse(Pp.R[0], by, 36, 32, 24), { fill: C.coral, line: 4, seed: 713, grain: .1 }); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) shape(ctx, ellipse(Pp.R[0] + a * 9, by + b * 8, 4, 4, 8), { fill: C.ink, line: 0, grain: 0, off: [0, 0] });
  label(ctx, 'ein Anzug', Pp.L[0], Pp.L[1] + 100, 48, C.ink, 0, 'Oleo', null); if (t > HIT.button) label(ctx, 'ein Hosenknopf', Pp.R[0], Pp.R[1] + 100, 48, C.ink, 0, 'Oleo', null); };
SC.NAVY = (ctx, lt, t) => { skyBand(ctx, 760); clouds(ctx, lt, 9, 120); sea(ctx, 760, lt); island(ctx, 900, 790, .2, { houses: false }); warship(ctx, 470 - lt * 16, 810, .5);
  const k = ss(seg(t, HIT.cheer - .3, HIT.cheer + .1)), k2 = ss(seg(t, HIT.cheer, HIT.cheer + .4));
  person(ctx, { ...SAILOR, x: 270, y: 1360, s: 1.55, face: k > .5 ? 'laugh' : 'smile', ...P.cheer(k) }); person(ctx, { ...SAILOR, x: 700, y: 1400, s: 1.45, face: k2 > .5 ? 'laugh' : 'smile', ...P.cheer(k2) });
  if (t > HIT.cheer) { const c = t - HIT.cheer, cx = 300 + c * 70, cy = 130 + 260 * (c - 1.1) ** 2 - 160; if (cy < 1300) shape(ctx, ellipse(cx, cy, 46, 18, 16, 0, TAU, c * 3), { fill: C.white, line: 3, seed: 720, grain: 0 }); } };
SC.KAISER = (ctx, lt, t) => { skyBand(ctx, 700); sea(ctx, 700, lt); warship(ctx, 760, 770, .7, 731); plane(ctx, rect(-60, 880, 1120, 520), C.kraft); for (let i = 0; i < 8; i++) ink(ctx, [[-60, 910 + i * 52], [1060, 910 + i * 52]], 3, { color: C.kraftD, seed: 732 + i, taper: false });
  for (const sx of [110, 260]) person(ctx, { ...GERMAN, x: sx, y: 1020, s: .7, face: 'neutral', look: [.5, 0] });
  const w = Math.max(0, t - HIT.kaiserStep), x = lerp(820, 560, Math.min(1, w / 2));
  person(ctx, { ...KAISER, x, y: 1370, s: 1.6, face: 'smile', look: [-.6, 0], walk: w > 0 && w < 2 ? w * .8 : null, dir: -1 }); };
SC.FLAG = (ctx, lt, t) => { skyBand(ctx, 1080, C.blueL); clouds(ctx, lt, 11, 120); sea(ctx, 1100, lt); const I = island(ctx, 520, 1320, 1.6, { light: false, houses: false }); pole(ctx, 500, I.top + 30, 900);
  const dn = ss(seg(t, HIT.flagDown, HIT.flagDown + .9)), up = ss(seg(t, HIT.flagUp, HIT.flagUp + 1.0));
  if (dn < 1) flag(ctx, 507, lerp(120, 540, dn), 300, 190, 'uk', t, 1 - dn * .6); if (t > HIT.flagUp - .1) flag(ctx, 507, lerp(540, 120, up), 300, 190, 'de', t);
  person(ctx, { ...CITIZEN[0], x: 250, y: I.top + 46, s: .95, face: 'surprised', look: [.6, -.6] }); person(ctx, { ...GERMAN, x: 780, y: I.top + 50, s: 1.0, face: 'neutral', look: [-.6, -.6] }); };
SC.LOCALS = (ctx, lt, t) => { skyBand(ctx, 620); sea(ctx, 620, lt); plane(ctx, [[-60, 760], [1060, 740], [1060, 1400], [-60, 1400]], C.kraftL);
  shape(ctx, [[20, 770], [380, 770], [340, 840], [60, 840]], { fill: C.coral, line: 4, seed: 740, grain: .2, shade: [{ pts: rect(20, 770, 360, 16), color: C.white, alpha: 1 }] });
  person(ctx, { ...FISHER, x: 320, y: 1400, s: 1.65, face: t > HIT.exempt ? 'laugh' : 'smile', look: [.6, 0], armF: { a1: 1.0, a2: -.3 }, handF: 'grip' });
  paper(ctx, 740, 990, 400, 270, .05, C.white, 0); label(ctx, 'WEHRPFLICHT', 740, 900, 40, C.ink, .05, 'Slab', null); stamp(ctx, 740, 1010, 'BEFREIT', seg(t, HIT.exempt - .1, HIT.exempt + .5), -.14, 70, C.teal); };
SC.CARD2 = (ctx, lt) => { bgCol(ctx, C.coral); rays(ctx, 500, 640, 32, 1000, C.coralL, { rot: -lt * .2, alpha: .8 }); const sh = Math.sin(lt * 40) * 4 * (1 - ss(lt / .4));
  shape(ctx, rrect(90, 420, 820, 440, 30), { fill: C.paper, line: 6, seed: 750, grain: .15 }); label(ctx, 'Das', 500 + sh, 540, 90, C.ink, 0, 'Slab', C.mustard); label(ctx, 'Verrückteste?', 500 - sh, 700, 104, C.coral, 0, 'Slab', C.ink); };
SC.POET = (ctx, lt, t) => { bgCol(ctx, C.mustardL); shape(ctx, rect(520, 140, 420, 540), { fill: C.brownL, line: 5, seed: 760, grain: .2 });
  ctx.save(); ctx.beginPath(); ctx.rect(545, 165, 370, 490); ctx.clip(); plane(ctx, rect(545, 165, 370, 330), SKY); sea(ctx, 495, lt); island(ctx, 760, 560, .42, { light: false }); ctx.restore();
  ink(ctx, [[730, 165], [730, 655]], 12, { color: C.brown, seed: 761, taper: false }); ink(ctx, [[545, 410], [915, 410]], 12, { color: C.brown, seed: 762, taper: false });
  sign(ctx, 250, 240, 300, 130, '1841', 90, C.white, -.04);
  person(ctx, { ...POET, x: 300, y: 1330, s: 1.5, face: 'neutral', look: [lt < 4.5 ? .8 : .3, lt < 4.5 ? -.6 : .6], ...P.write(lt) });
  shape(ctx, rect(-40, 950, 1080, 56), { fill: C.brown, line: 5, seed: 763, grain: .3 }); shape(ctx, rect(-40, 1006, 1080, 300), { fill: C.brownL, line: 5, seed: 764, grain: .3 });
  paper(ctx, 600, 930, 330, 60, -.03, C.white, 0); shape(ctx, ellipse(830, 915, 32, 22, 16), { fill: C.ink, line: 3, seed: 765, grain: 0 }); };
SC.QUILL = (ctx, lt, t) => { bgCol(ctx, C.plum); deco(ctx, 'rays', 500, 640, 900, '#8a6487');
  shape(ctx, rect(100, 120, 800, 1020), { fill: C.paper, line: 6, seed: 770, grain: .15 }); text(ctx, 'H. Hoffmann von Fallersleben', 500, 230, { font: '48px Oleo', fill: C.inkSoft, align: 'center', base: 'middle' });
  const txt = 'Das Lied der Deutschen', k = seg(t, HIT.quill - 1.2, HIT.quill + .8), n = Math.floor(txt.length * k); ctx.font = '52px Slab'; const tw = ctx.measureText(txt).width, x0 = 500 - tw / 2;
  text(ctx, txt.slice(0, n), x0, 420, { font: '52px Slab', fill: C.ink, plate: C.coralL }); const tipX = x0 + measure(ctx, txt.slice(0, n), '52px Slab'), tipY = 410 + Math.sin(lt * 20) * 6 * (k < 1 ? 1 : 0);
  for (let i = 0; i < 6; i++) ink(ctx, [[180, 560 + i * 84], [820 - hash(i, 9) * 260, 560 + i * 84]], 4, { color: C.blueL, seed: 771 + i, taper: false, alpha: clamp(k * 2 - .5) });
  shape(ctx, spline([[tipX, tipY], [tipX + 20, tipY - 26], [tipX + 300, tipY - 430], [tipX + 360, tipY - 480], [tipX + 320, tipY - 390], [tipX + 36, tipY - 12]], true, 3), { fill: C.white, line: 4, seed: 778, grain: .1, shade: [{ pts: [[tipX, tipY], [tipX + 360, tipY - 480], [tipX + 380, tipY - 470]], color: C.coralL, alpha: 1 }] }); };
SC.ANTHEM = (ctx, lt, t) => { skyBand(ctx, 900, C.blueL); rays(ctx, 500, 300, 26, 900, C.white, { rot: lt * .05, alpha: .45 }); sea(ctx, 900, lt); const I = island(ctx, 500, 1080, 1.5, { light: false }); pole(ctx, 760, I.top + 20, 320); flag(ctx, 760, I.top - 300, 210, 134, 'uk', t);
  person(ctx, { ...POET, x: 330, y: I.top + 40, s: .9, face: 'smile', look: [.6, -.5], armF: { a1: .4, a2: -.6 }, handF: 'grip' });
  ctx.save(); ctx.translate(560 + Math.sin(lt * 2) * 10, 210); ctx.rotate(.08 + Math.sin(lt * 1.6) * .05); notes(ctx, -130, -160, 260, 3, 780, 'Lied der Deutschen'); ctx.restore(); };
SC.FREE = (ctx, lt, t) => { skyBand(ctx, 560); clouds(ctx, lt, 13, 60); island(ctx, 560, 600, .75); plane(ctx, rect(-60, 600, 1120, 130), SEA); plane(ctx, rect(-60, 720, 1120, 680), C.paperDD);
  for (let i = 0; i < 3; i++) { const x = 30 + i * 330, col = [C.teal, C.coral, C.avocado][i]; shape(ctx, rect(x, 560, 280, 230), { fill: C.white, line: 4, seed: 790 + i, grain: .1 }); shape(ctx, [[x - 14, 560], [x + 294, 560], [x + 270, 496], [x + 10, 496]], { fill: col, line: 4, seed: 793 + i, grain: .2, shade: [0, 1, 2, 3].map(j => ({ pts: rect(x + 10 + j * 70, 496, 35, 64), color: C.white, alpha: 1 })) }); sign(ctx, x + 140, 630, 230, 64, 'ZOLLFREI', 36, C.mustardL); }
  for (let i = 0; i < 3; i++) { const x = ((i * 380 + lt * (i % 2 ? -80 : 80)) % 1200 + 1200) % 1200 - 100, dir = i % 2 ? -1 : 1;
    person(ctx, { ...CITIZEN[i + 1], x, y: 1180 + i * 70, s: .95 + i * .12, face: 'smile', walk: lt * .9 + i * .3, dir, armF: { a1: 1.5, a2: 1.6 }, handF: 'grip', prop: (c, [hx, hy]) => shape(c, rect(hx - 40, hy, 80, 90), { fill: [C.pink, C.mustard, C.teal][i], line: 3.4, seed: 800 + i, grain: .1 }) }); } };
SC.SHOP = (ctx, lt, t) => { bgCol(ctx, C.tealL); for (let r = 0; r < 3; r++) { shape(ctx, rect(60, 200 + r * 170, 880, 20), { fill: C.brown, line: 3, seed: 810 + r, grain: .2 }); for (let i = 0; i < 7; i++) shape(ctx, rrect(90 + i * 122, 116 + r * 170, 74, 84, 8), { fill: [C.coral, C.mustard, C.blue, C.pink, C.avocado, C.plum, C.white][(i + r) % 7], line: 3, seed: 820 + i + r * 7, grain: .2 }); }
  person(ctx, { ...CITIZEN[0], x: 280, y: 1440, s: 1.6, face: 'laugh', ...P.hold, prop: (c, [hx, hy]) => { shape(c, rect(hx - 40, hy - 20, 90, 110), { fill: C.coral, line: 3.4, seed: 830, grain: .1 }); } });
  shape(ctx, rect(500, 930, 560, 56), { fill: C.brown, line: 5, seed: 831, grain: .3 }); shape(ctx, rect(520, 986, 540, 320), { fill: C.brownL, line: 5, seed: 832, grain: .3 });
  paper(ctx, 760, 770, 380, 250, .04, C.white, 0); label(ctx, 'Mehrwertsteuer', 760, 720, 44, C.ink, .04, 'Oleo', null); label(ctx, '0 %', 760, 800, 80, C.ink, .04, 'Slab', C.mustard);
  stamp(ctx, 770, 790, 'STEUERFREI', seg(t, HIT.steuer - .1, HIT.steuer + .5), -.16, 54, C.coral); };
SC.CARD3 = (ctx, lt) => { bgCol(ctx, C.teal); rays(ctx, 500, 640, 32, 1000, C.tealL, { rot: lt * .1, alpha: .7 }); shape(ctx, rrect(70, 320, 860, 640, 30), { fill: C.paper, line: 6, seed: 840, grain: .15 });
  label(ctx, 'Helgoland', 500, 470, 108, ROCK, 0, 'Slab', C.ink); text(ctx, 'gegen', 500, 620, { font: '80px Oleo', fill: C.inkSoft, align: 'center', base: 'middle' }); label(ctx, 'Sansibar', 500, 770, 108, C.teal, 0, 'Slab', C.ink); };
SC.END = (ctx, lt) => { const z = 1 + .08 * ss(lt / 4); ctx.save(); ctx.translate(500, 760); ctx.scale(z, z); ctx.translate(-500, -760);
  skyBand(ctx, 720, C.mustardL); rays(ctx, 470, 600, 28, 900, C.white, { rot: lt * .05, alpha: .5 }); sea(ctx, 720, lt); island(ctx, 470, 860, 1.3); gulls(ctx, lt, 3, 4, 400);
  for (let i = 0; i < 4; i++) { const k = (lt * .3 + i * .25) % 1; ctx.save(); ctx.globalAlpha = Math.sin(k * Math.PI); label(ctx, '♪', 300 + i * 130, 560 - k * 260, 64, C.coral, 0, 'Jost', null); ctx.restore(); } ctx.restore(); };

// ================================================================ frame
let CLOCK = 0;
const HOOK_TITLE = ['Eine Insel getauscht', 'gegen gar nichts?'];
export function renderFilm(g, t) {
  CLOCK = t; const tt = Math.floor(t * 12 + 1e-6) / 12; setClock(tt);                  // limited animation: on twos (12 fps)
  const sec = secAt(t), lt = Math.max(0, tt - sec.t0);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = C.paper; g.fillRect(0, 0, W, H);
  g.save(); g.beginPath(); g.rect(0, 0, W, PIC); g.clip(); g.translate(OX, OY);
  SC[sec.name](g, lt, tt); g.restore();
  // a quick colour wipe on every cut (0.12 s), mid-century style
  const since = t - sec.t0; if (since < .12 && sec.t0 > 0) { g.save(); g.fillStyle = [C.mustard, C.coral, C.teal][Math.floor(sec.t0) % 3]; g.globalAlpha = 1 - since / .12; g.fillRect(0, 0, W, PIC); g.restore(); }
  // the lower band: a warm stage for the captions
  g.save(); g.fillStyle = C.ink; g.fillRect(0, PIC, W, H - PIC); for (let i = 0; i < 6; i++) { g.fillStyle = [C.coral, C.mustard, C.teal][i % 3]; g.fillRect(i * W / 6, PIC, W / 6, 14); } g.restore();
  hookTitle(g, t); subtitle(g, t);
  if (t < .5) { g.save(); g.globalAlpha = 0; g.restore(); }
  // end: iris to a circle on the rock, then to paper colour
  if (t > HIT.irisClose) { const r = t < HIT.burn - .5 ? lerp(1500, 430, ss((t - HIT.irisClose) / 1.0)) : 430 * (1 - ss((t - (HIT.burn - .5)) / .45));
    g.save(); g.beginPath(); g.rect(0, 0, W, PIC); g.arc(OX + 480, OY + 640, Math.max(.5, r), 0, TAU, true); g.fillStyle = C.ink; g.fill('evenodd'); g.restore(); }
  if (t > HIT.burn) { const k = ss((t - HIT.burn) / .6); g.save(); g.fillStyle = C.ink; g.globalAlpha = k; g.fillRect(0, 0, W, PIC); g.restore();
    g.save(); g.globalAlpha = k; text(g, 'Kurioses aus der Geschichte', W / 2, 640, { font: '62px Oleo', fill: C.mustard, plate: C.coralD, align: 'center', base: 'middle' }); g.restore(); }
  paperFinish(g, W, H, .8);
}
function hookTitle(g, t) {
  if (t > 5.0) return; const a = 1 - ss((t - 4.5) / .5), pop = back(seg(t, 0, .35));
  g.save(); g.globalAlpha = a; g.translate(W / 2, 330); g.scale(.6 + .4 * pop, .6 + .4 * pop); g.rotate(-.03);
  shape(g, rrect(-470, -130, 940, 260, 28), { fill: C.mustard, line: 7, seed: 900, grain: .15 });
  HOOK_TITLE.forEach((l, i) => text(g, l, 0, -44 + i * 92, { font: '74px Slab', fill: C.ink, plate: C.white, align: 'center', base: 'middle', maxW: 880 }));
  g.restore();
}
export function cueAt(t) { return CUES.find(c => t >= c.t0 && t < c.t1); }
function subtitle(g, t) {
  const c = cueAt(t); if (!c) return;
  const a = Math.min(ss((t - c.t0) / .08), 1 - ss((t - (c.t1 - .08)) / .08));
  const F = fit(g, c.text, '600 {px}px Jost', 58, 900, 2, 44), lh = F.px * 1.22, ph = 70 + F.lines.length * lh, py = PIC + 40;
  g.save(); g.globalAlpha = a;
  shape(g, rrect(50, py, 980, ph, 26), { fill: C.paper, line: 5, seed: 910, grain: .08, off: [0, 0] });
  F.lines.forEach((l, i) => text(g, l, W / 2, py + 35 + lh / 2 + i * lh, { font: F.font, fill: C.ink, align: 'center', base: 'middle' }));
  g.restore();
}
export function events() { const ev = []; for (const k in SEC) ev.push({ t: SEC[k].t0, type: 'section', name: k }); for (const k in HIT) ev.push({ t: HIT[k], type: 'hit', name: k }); return ev.sort((a, b) => a.t - b.t); }
