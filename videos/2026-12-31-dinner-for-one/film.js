// Dinner for One (Unglaubliche Zufälle). r34: base script + loop ending, light engraving, no burst.
import { PAL, setClock, shape, plane, ink, rays, ellipse, rect, rrect, spline, move, xform, star, sparkle, text, fit, measure,
  paperFinish, kidney, boomerang, clamp, lerp, seg, ss, eo, back, TAU, hash, starPts } from './engine/toon.js';
import { drawHand } from './engine/chars.js';
import { SEC, HIT, DUR as D, secAt } from './timeline.js';
import { CARDS } from './words.js';
import { engrave } from './engrave.js';
export const DUR = D;
const W = 1080, H = 1920, OX = 0, OY = 0;
const C = PAL;
// brand + grade colours
const GOLD = '#E8B04A', GOLDL = '#F6D88E', BORD = '#7A1E2C', BORDD = '#4E0F1A', PARCH = '#E9DCC0', NIGHT = '#14203A', NIGHT2 = '#22335A', DUSK = '#3A3F6A',
  BROWN = '#5A3A22', BROWNL = '#8A5A36', RED = '#FF3B2E', REDD = '#7A1410', GREEN = '#2FFF8A', GREEND = '#0E5A34', LENS = '#141414', HOUSING = '#2B2E2A';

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
    if (o.kit) { const L = [d * 6 - 2 + (d < 0 ? -36 : 0), d * 6 + 2 + (d < 0 ? 0 : 36)], u = .55, xa = L[0] + (fx - 18 - L[0]) * u, xb = L[1] + (fx + 18 - L[1]) * u, ya = -270 + 248 * u;
      shape(ctx, [[xa, ya], [xb, ya], [fx + 18, -22], [fx - 18, -22]], { fill: o.kit.socks, line: 3, seed: 14 + i, grain: .2 }); }
  });
  else shape(ctx, [[-60, -300], [60, -300], [82, -8], [-82, -8]], { fill: coat, line: 4, seed: 12, grain: .3, shade: [{ pts: [[20, -300], [90, -300], [90, 0], [30, 0]], color: coatD, alpha: .45 }] });
  if (o.kit) shape(ctx, [[-66, -290], [66, -290], [72, -175], [8, -175], [0, -205], [-8, -175], [-72, -175]], { fill: o.kit.shorts, line: 3.6, seed: 16, grain: .25 });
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
  ctx.save(); ctx.translate(0, -436); ctx.scale(o.kid ? .95 : HEADS, o.kid ? .95 : HEADS); ctx.translate(0, 436); head(ctx, o, skin); ctx.restore();   // adult proportions (engraving test)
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
const HEADS = .74;
function head(ctx, o, skin) {
  const f = o.face || 'neutral', lk = o.look || [0, 0];
  if (o.longhair) shape(ctx, spline([[-60, -520], [-70, -450], [-66, -392], [-30, -400], [-40, -470], [40, -470], [30, -400], [66, -392], [70, -450], [60, -520], [0, -556]], true, 6), { fill: o.longhair, line: 3, seed: 59, grain: .3 });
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
    else { shape(ctx, ellipse(ex, ey, 9, 6.5, 14), { fill: C.white, line: 2.4, seed: 65, grain: 0, off: [0, 0] }); shape(ctx, ellipse(ex + lk[0] * 3, ey + 1, 4.2, 4.6, 10), { fill: C.ink, line: 0, grain: 0, off: [0, 0] }); }
    const by = f === 'sad' ? [[ex - 11 * d, ey - 16], [ex + 11 * d, ey - 24]] : f === 'angry' ? [[ex - 12 * d, ey - 22], [ex + 10 * d, ey - 14]] : f === 'surprised' ? [[ex - 10, ey - 24], [ex + 10, ey - 26]] : [[ex - 11, ey - 18], [ex + 11, ey - 19]];
    ink(ctx, by, 4.4, { seed: 66, taper: false });
  }
  ink(ctx, spline([[3, -486], [-8, -458], [6, -454]], false, 4), 3.6, { seed: 67 });               // nose
  if (!HEADS) for (const d of [-1, 1]) { ctx.save(); ctx.globalAlpha = .35; ctx.fillStyle = C.coralL; ctx.beginPath(); ctx.ellipse(d * 32, -458, 11, 7, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  // mouth
  if (f === 'smile' || f === 'laugh') shape(ctx, spline([[-20, -440], [0, -428], [20, -440], [0, -420]], true, 4), { fill: f === 'laugh' ? C.coralD : C.ink, line: 2.6, seed: 68, grain: 0, off: [0, 0] });
  else if (f === 'angry') ink(ctx, spline([[-16, -428], [0, -436], [16, -428]], false, 4), 4, { seed: 68, taper: false });
  else if (f === 'surprised') shape(ctx, ellipse(0, -432, 8, 11, 14), { fill: C.ink, line: 0, grain: 0, off: [0, 0] });
  else if (f === 'sad') ink(ctx, spline([[-16, -428], [0, -438], [16, -428]], false, 4), 4, { seed: 68, taper: false });
  else ink(ctx, [[-12, -434], [12, -434]], 3.6, { seed: 68 });
  if (o.glasses) { for (const d of [-1, 1]) { ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.arc(d * 19, -489, 17, 0, TAU); ctx.stroke(); ctx.restore(); } ink(ctx, [[-3, -492], [3, -492]], 4, { seed: 74, taper: false }); }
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
  if (kind === 'tricorn') { shape(ctx, [[-86, -520], [0, -600], [86, -520], [0, -540]], { fill: C.ink, line: 3, seed: 94, grain: .2 }); shape(ctx, [[-86, -520], [86, -520], [60, -506], [-60, -506]], { fill: '#c99a3a', line: 2, seed: 95, grain: .1 }); }
  if (kind === 'crown') { shape(ctx, [[-50, -520], [-56, -590], [-28, -560], [0, -606], [28, -560], [56, -590], [50, -520]], { fill: '#c99a3a', line: 3, seed: 96, grain: .15 }); shape(ctx, ellipse(0, -560, 10, 10, 10), { fill: '#F2A53A', line: 2, seed: 97, grain: 0 }); }
  if (kind === 'helmet') { shape(ctx, spline([[-70, -500], [-62, -556], [-20, -590], [20, -590], [62, -556], [70, -500], [80, -490], [-80, -490]], true, 5), { fill: '#3e3e32', line: 3, seed: 98, grain: .25 }); }
  if (kind === 'bowler') { shape(ctx, spline([[-46, -520], [-44, -574], [0, -598], [44, -574], [46, -520]], true, 5), { fill: o.capCol || C.brown, line: 3, seed: 92, grain: .25 }); shape(ctx, rrect(-66, -528, 132, 14, 7), { fill: o.capCol || C.brown, line: 3, seed: 93, grain: .1 }); }
}
// cast presets (period costume in flat colour)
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

// ================================================================ engraving-test sets (2026-12-15): light, daytime, grey rain — the engrave pass
// turns tone into burin lines, so backgrounds stay light (paper) and subjects carry the darks. Colour = transparent wash.
const SKIN = '#e2c09a', WHITE = '#f3eee2', BLK = '#24211c', HRED = '#b8322a', HREDD = '#7e1c16', GR = '#7d9452', GRD = '#56703a', SKYL = '#dfe2dc', SKYD = '#a3acae',
  MUD = '#7a5a3a', STEEL = '#80868c', CAMPG = '#8c8778', CAMPD = '#5e5a4e', GOLDT = '#d9a63a', S0 = '#1c1510', S5 = '#efe6d2';
function glowBurst(ctx, x, y, r, col, a = 1) { ctx.save(); const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }
function sky(ctx, top = SKYD, bot = SKYL) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(-80, -80, W + 160, H + 160); }
function kenburns(ctx, lt, d, z0 = 1, z1 = 1.07, cx = 540, cy = 800) { const z = lerp(z0, z1, ss(lt / Math.max(d, .1))); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); }
function label(ctx, str, x, y, size = 48, col = C.ink, rot = 0, font = 'Slab', plateCol = null) { text(ctx, str, x, y, { font: `${size}px ${font}`, fill: col, plate: plateCol, align: 'center', base: 'middle', rot }); }
const POST = [];   // tags + stamps are drawn AFTER the engraving pass so their lettering stays sharp
function tag(ctx, str, x, y, k = 1, bg = S5, fg = C.ink, size = 46) { if (k <= 0 || globalThis.NOTAG) return; if (!ctx.__post) { const M = ctx.getTransform(); POST.push(g => { g.save(); g.setTransform(M); g.__post = 1; tag(g, str, x, y, k, bg, fg, size); g.__post = 0; g.restore(); }); return; } const p = back(clamp(k)); ctx.save(); ctx.translate(x, y); ctx.scale(p, p); const w = measure(ctx, str, `${size}px Slab`) + 60;
  shape(ctx, rrect(-w / 2, -size * .85, w, size * 1.7, 18), { fill: bg, line: 5, seed: 340, grain: .12 }); label(ctx, str, 0, 4, size, fg, 0, 'Slab', null); ctx.restore(); }
function stamp(ctx, x, y, str, k, rot = -.12, size = 110, col = HRED) { if (k <= 0 || RAF || globalThis.NOTAG) return; if (!ctx.__post) { const M = ctx.getTransform(); POST.push(g => { g.save(); g.setTransform(M); g.__post = 1; stamp(g, x, y, str, k, rot, size, col); g.__post = 0; g.restore(); }); return; } const sc = 1 + 1.4 * (1 - eo(clamp(k * 4))); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = clamp(k * 5);
  const w = measure(ctx, str, `${size}px Bebas`) + 70; ctx.lineWidth = 12; ctx.strokeStyle = col; ctx.strokeRect(-w / 2, -size * .62, w, size * 1.2); text(ctx, str, 0, size * .36, { font: `${size}px Bebas`, fill: col, align: 'center' }); ctx.restore(); }
const feet = (s, faceY) => faceY + 469 * s;          // place a figure by where its face must be (faces never behind the captions, y 1000–1260)
function ball(ctx, x, y, r, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); shape(ctx, ellipse(0, 0, r, r, 30), { fill: '#9a6634', line: Math.max(3, r * .06), seed: 500, grain: .3, shade: [{ pts: [[r * .2, -r], [r, -r], [r, r], [r * .2, r]], color: '#5e3a1c', alpha: .45 }] });
  for (const a of [-.9, 0, .9]) ink(ctx, spline([[Math.cos(a) * r * -.95, Math.sin(a) * r * -.3 - r * .55], [0, Math.sin(a) * r * .2], [Math.cos(a) * r * .95, Math.sin(a) * r * .3 + r * .55]], false, 6), Math.max(2, r * .045), { seed: 501, taper: false, color: '#3a220e' });
  for (let i = -2; i <= 2; i++) ink(ctx, [[-r * .12, i * r * .1 - r * .05], [r * .12, i * r * .1 - r * .05]], Math.max(2, r * .04), { seed: 502 + i, taper: false, color: '#f0e2c4' }); ctx.restore(); }
function goal(ctx, x, base, w, h, shake = 0) { ctx.save(); ctx.translate(Math.sin(shake * 40) * 6 * shake, 0);
  ctx.strokeStyle = 'rgba(60,60,60,.55)'; ctx.lineWidth = 2; for (let i = 0; i <= 14; i++) { ctx.beginPath(); ctx.moveTo(x - w / 2 + i * w / 14, base - h); ctx.lineTo(x - w / 2 + i * w / 14 + (i - 7) * 4, base); ctx.stroke(); }
  for (let j = 0; j <= 8; j++) { ctx.beginPath(); ctx.moveTo(x - w / 2, base - h + j * h / 8); ctx.lineTo(x + w / 2, base - h + j * h / 8); ctx.stroke(); }
  for (const p of [rect(x - w / 2 - 14, base - h - 14, 28, h + 14), rect(x + w / 2 - 14, base - h - 14, 28, h + 14), rect(x - w / 2 - 14, base - h - 14, w + 28, 28)]) shape(ctx, p, { fill: WHITE, line: 4, seed: 540, grain: .1 });
  ctx.restore(); }
function paper(ctx, x, y, w, h, rot = 0, seed = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); shape(ctx, rect(-w / 2, -h / 2, w, h), { fill: '#f1e8d2', line: 5, seed: 640 + seed, grain: .25 }); ctx.restore(); }
function boot(ctx, x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  shape(ctx, spline([[-260, -80], [-250, -230], [-120, -260], [-60, -170], [120, -150], [260, -110], [280, -40], [250, 0], [-250, 0]], true, 6), { fill: '#2c2622', line: 6, seed: 660, grain: .35, shade: [{ pts: [[-260, -60], [280, -60], [280, 0], [-260, 0]], color: '#120e0c', alpha: .6 }] });
  for (let i = 0; i < 5; i++) ink(ctx, [[-110 + i * 30, -230 + i * 12], [-60 + i * 30, -210 + i * 12]], 4, { seed: 661 + i, taper: false, color: '#e8dcc0' });
  ctx.restore(); }
function stud(ctx, x, y, len, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); shape(ctx, [[-20, 0], [20, 0], [14, len], [-14, len]], { fill: STEEL, line: 4, seed: 670, grain: .1, shade: [{ pts: [[4, 0], [20, 0], [14, len], [4, len]], color: '#4e5256', alpha: .6 }] }); for (let i = 1; i < 4; i++) ink(ctx, [[-16, len * i / 4], [16, len * i / 4 - 6]], 2.4, { seed: 671, taper: false, color: '#3a3e42' }); ctx.restore(); }
// ================================================================ Adidas vs Puma sets (2026-12-16): sepia engraving + ONE accent (crimson = the split)
const ACC = '#b8302a', ACCD = '#7a1a14', SEP0 = '#e6d8bc', SEP1 = '#cdb892', SEP2 = '#a88c62', SEP3 = '#7a6040', SEP4 = '#4e3c28', BRICK = '#9a7656';
const ADI = { coat: '#8a6a44', coatD: '#5e4a30', legs: '#4a3a2a', hair: '#2a1c12', skin: SKIN, belt: '#3a2a1c' };          // quiet tinkerer, work jacket
const RUDI = { coat: '#3e3630', coatD: '#26201c', legs: '#2a2420', hair: '#1a120c', skin: SKIN, tie: '#8a7a62', hat: 'bowler', capCol: '#221c18' };  // loud salesman, suit + hat
const ADI_OLD = { ...ADI, hair: '#cfc8ba' }, RUDI_OLD = { ...RUDI, hat: null, hair: '#d6d0c4' };
const OWENS = { coat: WHITE, coatD: '#cfc7b4', legs: '#6b4a32', kit: { shorts: WHITE, socks: '#6b4a32' }, hair: '#1a120c', skin: '#6b4a32' };
const FCH = { coat: '#e8dcc4', coatD: '#c4b89c', legs: SKIN, kit: { shorts: BLK, socks: BLK }, hair: '#3a2a1c', skin: SKIN };       // FC (Puma side)
const ASV = { coat: ACC, coatD: ACCD, legs: SKIN, kit: { shorts: WHITE, socks: ACC }, hair: '#5a4030', skin: SKIN };                // ASV (Adidas side)
const PEOPLE1 = { coat: '#6a5a44', coatD: '#4a3e2e', legs: '#3a3026', hat: 'cap', capCol: '#3a3026', hair: '#3a2a1c', skin: SKIN, long: true };
const PEOPLE2 = { coat: '#8c7a5c', coatD: '#5e523e', legs: '#4a4034', hat: 'bowler', capCol: '#2a2420', hair: '#5a4030', skin: SKIN, long: true };
const crossed = { armF: { a1: 2.4, a2: -.2 }, armB: { a1: .7, a2: 3.3 }, handF: 'grip', handB: 'grip' };
function sepia(ctx, top = SEP1, bot = SEP0) { sky(ctx, top, bot); }
// the crimson crack: a jagged line from (x, y0) to (x, y1), opening by k
function crack(ctx, x, y0, y1, k, w = 26, seed = 1) { if (k <= 0) return; const n = 14, pts = []; for (let i = 0; i <= n; i++) { const y = lerp(y0, y1, i / n); pts.push([x + (hash(i, seed) - .5) * 60, y]); }
  const L = pts.map(([a, b]) => [a - w * k, b]), R = pts.map(([a, b]) => [a + w * k, b]).reverse(); shape(ctx, L.concat(R), { fill: ACCD, line: 4, seed: 700 + seed, grain: .2 });
  ink(ctx, pts.slice(0, Math.max(2, Math.round(n * Math.min(1, k * 3)) + 1)), 6, { seed: 701, taper: false, color: ACC }); }
// gabled houses along a horizon, church tower in the middle
function town(ctx, base, s = 1, seed = 1, tower = 1) { ctx.save(); ctx.translate(540, base); ctx.scale(s, s); ctx.translate(-540, 0);
  for (let i = 0; i < 11; i++) { const x = -120 + i * 118 + hash(i, seed) * 20, w = 104, h = 150 + hash(i, seed + 3) * 120, col = [SEP2, SEP1, '#b89c72', SEP3][i % 4];
    shape(ctx, [[x, 0], [x + w, 0], [x + w, -h], [x + w / 2, -h - 70], [x, -h]], { fill: col, line: 4, seed: 710 + i, grain: .4, shade: [{ pts: [[x + w / 2, -h - 70], [x + w, -h], [x + w, 0], [x + w / 2, 0]], color: SEP4, alpha: .35 }] });
    shape(ctx, [[x - 10, -h + 4], [x + w / 2, -h - 74], [x + w + 10, -h + 4]].concat([[x + w + 10, -h - 6], [x + w / 2, -h - 86], [x - 10, -h - 6]]), { fill: '#6a3e2a', line: 3, seed: 730 + i, grain: .3 });
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) shape(ctx, rect(x + 18 + c * 46, -h + 30 + r * 60, 22, 30), { fill: '#3a2e22', line: 2, seed: 750, grain: 0 }); }
  if (tower) { shape(ctx, rect(490, -520, 100, 520), { fill: '#b09670', line: 5, seed: 760, grain: .4, shade: [{ pts: rect(540, -520, 50, 520), color: SEP4, alpha: .3 }] }); shape(ctx, [[480, -520], [600, -520], [540, -700]], { fill: '#5a3a28', line: 5, seed: 761, grain: .3 });
    shape(ctx, ellipse(540, -440, 26, 26, 20), { fill: SEP0, line: 3, seed: 762, grain: 0 }); }
  ctx.restore(); }
function factory(ctx, x, base, s = 1, seed = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  shape(ctx, rect(-300, -300, 600, 300), { fill: BRICK, line: 5, seed: 770 + seed, grain: .45, shade: [{ pts: rect(60, -300, 240, 300), color: SEP4, alpha: .3 }] });
  for (let i = 0; i < 4; i++) shape(ctx, [[-300 + i * 150, -300], [-300 + i * 150, -400], [-150 + i * 150, -300]], { fill: '#6a4a34', line: 4, seed: 775 + i, grain: .3 });
  shape(ctx, rect(200, -560, 50, 260), { fill: '#7a5a40', line: 4, seed: 780, grain: .4 });
  for (let i = 0; i < 5; i++) shape(ctx, rect(-270 + i * 110, -220, 70, 90), { fill: '#3a2e22', line: 3, seed: 781, grain: 0 }); shape(ctx, rect(-50, -110, 100, 110), { fill: '#3a2a1c', line: 3, seed: 782, grain: .1 });
  ctx.restore(); }
function smoke(ctx, x, y, lt, k = 1) { for (let i = 0; i < 6; i++) { const ph = (lt * .35 + i / 6) % 1; ctx.save(); ctx.globalAlpha = .45 * (1 - ph) * k; shape(ctx, ellipse(x + ph * 120 + Math.sin(i) * 20, y - ph * 300, 30 + ph * 60, 26 + ph * 40, 18), { fill: '#9a907e', line: 0, seed: 790 + i, grain: .3, off: [0, 0] }); ctx.restore(); } }
// a 1930s–40s sports shoe, side view (toe to the right when dir = 1)
function shoe(ctx, x, y, s = 1, col = '#8a5a30', dir = 1, spikes = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * dir, s);
  shape(ctx, spline([[-200, 0], [-210, -120], [-150, -170], [-60, -150], [60, -110], [180, -80], [230, -40], [220, 0]], true, 6), { fill: col, line: 6, seed: 800, grain: .35, shade: [{ pts: [[-220, -40], [240, -40], [240, 0], [-220, 0]], color: '#2a1c12', alpha: .45 }] });
  shape(ctx, rrect(-215, -14, 445, 26, 10), { fill: '#2a2018', line: 4, seed: 801, grain: .2 });
  for (let i = 0; i < 5; i++) ink(ctx, [[-50 + i * 30, -150 + i * 10], [-20 + i * 30, -130 + i * 10]], 4, { seed: 802 + i, taper: false, color: SEP0 });
  if (spikes) for (let i = 0; i < 4; i++) shape(ctx, [[60 + i * 40, 12], [76 + i * 40, 12], [68 + i * 40, 44]], { fill: STEEL, line: 2.6, seed: 806, grain: 0 });
  ctx.restore(); }
function globe(ctx, x, y, r, lt) { shape(ctx, ellipse(x, y, r, r, 50), { fill: '#c9b48a', line: 6, seed: 810, grain: .35, shade: [{ pts: [[x + r * .2, y - r], [x + r, y - r], [x + r, y + r], [x + r * .2, y + r]], color: SEP4, alpha: .35 }] });
  for (let i = -2; i <= 2; i++) ink(ctx, spline([[x - r * Math.cos(i * .35), y + i * r * .33], [x, y + i * r * .36], [x + r * Math.cos(i * .35), y + i * r * .33]], false, 6), 3, { seed: 811, taper: false, color: SEP4 });
  for (let i = 0; i < 5; i++) { const a = lt * .6 + i * 1.26, cx = x + Math.sin(a) * r * .9; ink(ctx, spline([[cx, y - r], [cx + Math.sin(a) * 18, y], [cx, y + r]], false, 6), 3, { seed: 812, taper: false, color: SEP4 }); }
  for (const [px, py] of [[-.4, -.3], [.2, -.5], [.5, .1], [-.2, .4], [.1, .05]]) shape(ctx, spline([[x + px * r - 50, y + py * r], [x + px * r, y + py * r - 40], [x + px * r + 60, y + py * r + 10], [x + px * r, y + py * r + 40]], true, 5), { fill: '#8c7a50', line: 3, seed: 813, grain: .3 }); }
function bomber(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const c = '#2e2a26';
  shape(ctx, ellipse(0, 0, 150, 22, 20), { fill: c, line: 3, seed: 820, grain: .2 }); shape(ctx, [[-30, -8], [30, -8], [10, -150], [-12, -150]], { fill: c, line: 3, seed: 821, grain: .2 }); shape(ctx, [[-30, 8], [30, 8], [10, 150], [-12, 150]], { fill: c, line: 3, seed: 822, grain: .2 });
  shape(ctx, [[-150, -4], [-120, -4], [-130, -60], [-150, -60]], { fill: c, line: 3, seed: 823, grain: .2 }); ctx.restore(); }
function cellar(ctx) { ctx.fillStyle = '#6a5440'; ctx.fillRect(-80, -80, W + 160, H + 160);
  for (let r = 0; r < 26; r++) for (let c = 0; c < 9; c++) { const x = -60 + c * 140 + (r % 2) * 70, y = r * 70; shape(ctx, rect(x, y, 130, 60), { fill: ['#8a6a50', '#7a5c44', '#946f52'][(r + c) % 3], line: 2.4, seed: 830 + (r * 9 + c) % 13, grain: .45 }); }
  shape(ctx, rect(-80, 1500, W + 160, 500), { fill: '#5a4636', line: 4, seed: 840, grain: .4 }); }
function lamp(ctx, x, y, lt, k = 1) { ink(ctx, [[x, 0], [x, y - 40]], 3, { seed: 845, taper: false, color: '#2a2018' }); shape(ctx, [[x - 40, y], [x + 40, y], [x + 20, y - 40], [x - 20, y - 40]], { fill: '#3a3028', line: 3, seed: 846, grain: .2 });
  glowBurst(ctx, x, y + 40, 420, 'rgba(255,190,110,.55)', k * (.8 + .2 * Math.sin(lt * 30))); }
function bench(ctx, x, base, w = 420) { shape(ctx, rect(x - w / 2, base - 160, w, 30), { fill: '#5a4030', line: 4, seed: 850, grain: .4 }); for (const d of [-1, 1]) shape(ctx, rect(x + d * (w / 2 - 30) - 12, base - 130, 24, 130), { fill: '#4a3424', line: 3, seed: 851, grain: .3 }); }
function bubble(ctx, x, y, w, h, tx, ty, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const p = back(clamp(k)); ctx.scale(p, p);
  shape(ctx, spline([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [tx - x + 40, h / 2], [tx - x, ty - y], [tx - x - 10, h / 2], [-w / 2, h / 2]], true, 3), { fill: SEP0, line: 5, seed: 860, grain: .15 }); ctx.restore(); }
function arrow(ctx, x0, y0, x1, y1, k, col = ACC, w = 14) { if (k <= 0) return; const x = lerp(x0, x1, eo(clamp(k))), y = lerp(y0, y1, eo(clamp(k))); ink(ctx, [[x0, y0], [x, y]], w, { seed: 870, taper: false, color: col });
  const a = Math.atan2(y1 - y0, x1 - x0); shape(ctx, [[x + Math.cos(a) * 40, y + Math.sin(a) * 40], [x + Math.cos(a + 2.4) * 40, y + Math.sin(a + 2.4) * 40], [x + Math.cos(a - 2.4) * 40, y + Math.sin(a - 2.4) * 40]], { fill: col, line: 3, seed: 871, grain: 0 }); }
function grave(ctx, x, base, s = 1, seed = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  shape(ctx, spline([[-90, 0], [-90, -220], [-60, -270], [60, -270], [90, -220], [90, 0]], true, 5), { fill: '#a39a88', line: 5, seed: 880 + seed, grain: .45, shade: [{ pts: rect(20, -280, 80, 290), color: SEP4, alpha: .35 }] });
  ink(ctx, [[0, -230], [0, -120]], 8, { seed: 882, taper: false, color: SEP4 }); ink(ctx, [[-36, -195], [36, -195]], 8, { seed: 883, taper: false, color: SEP4 }); ctx.restore(); }
function tree(ctx, x, base, s = 1, seed = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); shape(ctx, rect(-16, -200, 32, 200), { fill: '#5a4030', line: 4, seed: 890, grain: .4 });
  shape(ctx, spline([[-90, -180], [-110, -300], [-40, -420], [40, -420], [110, -300], [90, -180]], true, 6), { fill: '#6e6a48', line: 4, seed: 891 + seed, grain: .45 }); ctx.restore(); }
function pub(ctx, x, base, col, seed = 1) { shape(ctx, rect(x - 230, base - 520, 460, 520), { fill: col, line: 5, seed: 900 + seed, grain: .4 }); shape(ctx, [[x - 260, base - 510], [x + 260, base - 510], [x, base - 700]], { fill: '#5a3426', line: 5, seed: 905 + seed, grain: .3 });
  shape(ctx, rect(x - 60, base - 200, 120, 200), { fill: '#3a2a1c', line: 4, seed: 906, grain: .2 }); for (const d of [-1, 1]) shape(ctx, rect(x + d * 140 - 50, base - 400, 100, 120), { fill: '#e0c48a', line: 4, seed: 907, grain: .1 });
  ink(ctx, [[x + 230, base - 380], [x + 300, base - 380]], 6, { seed: 908, taper: false, color: '#2a2018' }); shape(ctx, ellipse(x + 300, base - 340, 26, 36, 16), { fill: '#c9a04a', line: 3, seed: 909, grain: .1 }); }
function flag(ctx, x, y, col, lt, seed = 1) { ink(ctx, [[x, y], [x, y + 520]], 8, { seed: 910, taper: false, color: '#3a2a1c' }); const pts = []; for (let i = 0; i <= 8; i++) pts.push([x + i * 34, y + Math.sin(lt * 5 + i * .7 + seed) * 14]);
  shape(ctx, pts.concat(pts.slice().reverse().map(([a, b]) => [a, b + 200])), { fill: col, line: 4, seed: 911 + seed, grain: .3 }); }
function track(ctx, lt, horizon = 980) { sepia(ctx, '#c4b08c', '#e4d6b8'); shape(ctx, rect(-80, horizon, W + 160, H), { fill: '#a8704a', line: 0, seed: 920, grain: .45 });
  for (let i = 0; i < 7; i++) { const y = horizon + 40 + i * i * 22; ink(ctx, [[-80, y], [W + 80, y]], 4 + i, { seed: 921 + i, taper: false, color: '#efe2c8' }); }
  shape(ctx, [[-80, horizon - 300], [W + 80, horizon - 240], [W + 80, horizon], [-80, horizon]], { fill: '#8a806c', line: 3, seed: 930, grain: .35 });
  for (let r = 0; r < 4; r++) for (let i = 0; i < 40; i++) { const x = -60 + i * 30 + (r % 2) * 15, y = horizon - 260 + r * 60 + 10 + x * .05; shape(ctx, ellipse(x, y, 9, 11, 8), { fill: ['#3e3a34', '#5c574c', '#2a2723', '#706a5c'][(i + r) % 4], line: 0, seed: 931, grain: .2, off: [0, 0] }); } }
function oldframe(ctx, x, y, w, h) { shape(ctx, rect(x - w / 2 - 30, y - h / 2 - 30, w + 60, h + 60), { fill: '#6a4a2e', line: 6, seed: 940, grain: .4 }); shape(ctx, rect(x - w / 2, y - h / 2, w, h), { fill: SEP0, line: 4, seed: 941, grain: .3 }); }


// ================================================================ Steiff sets (2026-12-19): warm SEPIA + ONE accent (gold = the felt animals / the bear)
// ================================================================ BER sets (2026-12-22). Accent = the RED "NEIN" / fire alarm (one accent).
const GLASS = '#9aa8a8', GLASSD = '#6a7878', STEELB = '#3a4046', SBR = '#8a3a2a', SBO = '#c9a040';
const PRUEF = { coat: '#c9a040', coatD: '#8a6a24', legs: '#2a2a30', hair: '#3a2a1c', longhair: '#3a2a1c', skin: SKIN, hat: 'helmet', capCol: '#efe6d2' };
const WORK = { coat: '#5a6a7a', coatD: '#3a4a5a', legs: '#2a2a30', hair: '#3a2a1c', skin: SKIN, hat: 'helmet', capCol: '#e8b04a' };
const BOSS = { coat: '#2a2e36', coatD: '#1a1e24', legs: '#2a2a30', hair: '#6a6a6a', skin: SKIN, tie: '#7a1e2c' };
const DAME = { coat: '#7a5a6a', coatD: '#54404a', robe: true, hair: '#3a2a1c', longhair: '#3a2a1c', skin: SKIN }, HERR = { coat: '#3e4650', coatD: '#26303a', legs: '#2a2420', hair: '#1a120c', skin: SKIN, tie: '#8a7a62' };
const TOWN1 = { coat: '#7a6a54', coatD: '#54483a', robe: true, hair: '#c9a060', skin: SKIN, longhair: '#c9a060' }, TOWN2 = { coat: '#4a5a44', coatD: '#2e3a2a', legs: '#3a3026', hair: '#3a2a1c', skin: SKIN };
function wroom(ctx, top = SEP2, bot = SEP0, floor = 1520) { sepia(ctx, top, bot); for (let i = 0; i < 9; i++) ink(ctx, [[i * 140, 0], [i * 140, floor]], 3, { seed: 1800 + i, taper: false, color: SEP3 }); shape(ctx, rect(-80, floor, W + 160, H), { fill: '#6a5038', line: 4, seed: 1810, grain: .45 }); }
// the terminal: a long glass hall with a flat roof and the BER sign
function terminal(ctx, base, s = 1, lights = 0) { ctx.save(); ctx.translate(540, base); ctx.scale(s, s);
  shape(ctx, rect(-640, -560, 1280, 560), { fill: GLASS, line: 5, seed: 4000, grain: .3, shade: [{ pts: rect(-640, -560, 1280, 140), color: GLASSD, alpha: .6 }] });
  for (let i = 0; i <= 16; i++) ink(ctx, [[-640 + i * 80, -560], [-640 + i * 80, 0]], 5, { seed: 4001, taper: false, color: STEELB }); for (let j = 1; j < 4; j++) ink(ctx, [[-640, -560 + j * 140], [640, -560 + j * 140]], 4, { seed: 4002, taper: false, color: STEELB });
  shape(ctx, rect(-720, -620, 1440, 70), { fill: '#d8d2c4', line: 5, seed: 4003, grain: .25 }); for (let i = 0; i < 10; i++) ink(ctx, [[-600 + i * 130, -550], [-620 + i * 130, 0]], 8, { seed: 4004, taper: false, color: '#c9c2b2' });
  shape(ctx, rect(-130, -720, 260, 90), { fill: '#24282e', line: 4, seed: 4005, grain: .1 }); label(ctx, 'BER', 0, -674, 70, '#efe6d2');
  if (lights) for (let i = 0; i < 16; i++) shape(ctx, ellipse(-600 + i * 80, -500, 10, 10, 8), { fill: '#f6e8b0', line: 0, seed: 4006, grain: 0 });
  ctx.restore(); }
function apron(ctx, y = 1500) { shape(ctx, rect(-80, y, W + 160, H), { fill: '#8a8a82', line: 4, seed: 4010, grain: .45 }); for (let i = 0; i < 6; i++) ink(ctx, [[i * 220 - 60, y + 160], [i * 220 + 60, y + 160]], 10, { seed: 4011, taper: false, color: '#e6dcbc' }); }
function jet(ctx, x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  shape(ctx, [[-60, -10], [120, -230], [190, -230], [80, -10]], { fill: '#c9c2b2', line: 4, seed: 4020, grain: .2 });
  shape(ctx, [[-420, -40], [-470, -170], [-410, -170], [-330, -40]], { fill: '#c9c2b2', line: 4, seed: 4021, grain: .2 });
  shape(ctx, spline([[-440, -40], [300, -50], [420, -10], [300, 40], [-440, 30]], true, 8), { fill: '#efe9da', line: 5, seed: 4022, grain: .25, shade: [{ pts: rect(-460, 10, 900, 40), color: '#a8a090', alpha: .6 }] });
  for (let i = 0; i < 14; i++) shape(ctx, ellipse(-340 + i * 44, -14, 9, 11, 8), { fill: '#3a4046', line: 0, seed: 4023, grain: 0 });
  shape(ctx, [[-50, 10], [140, 160], [210, 160], [60, 10]], { fill: '#d8d2c4', line: 4, seed: 4024, grain: .2 }); shape(ctx, ellipse(110, 60, 50, 22, 14), { fill: '#8a8a82', line: 3, seed: 4025, grain: .2 }); ctx.restore(); }
function board(ctx, x, y, w, h, red = 0) { shape(ctx, rect(x - w / 2, y - h / 2, w, h), { fill: '#1e2226', line: 6, seed: 4030, grain: .1 }); label(ctx, 'ABFLUG', x, y - h / 2 + 50, 46, '#e8b04a');
  const R = [['MÜNCHEN', 'LH 2041'], ['LONDON', 'BA 983'], ['PARIS', 'AF 1735'], ['ROM', 'AZ 431']]; R.forEach(([c, f], i) => { const yy = y - h / 2 + 130 + i * 80; label(ctx, f, x - w / 2 + 120, yy, 34, '#e6dcbc'); label(ctx, c, x - 30, yy, 34, '#e6dcbc');
    if (red > i * .2) label(ctx, 'ABGESAGT', x + w / 2 - 150, yy, 34, '#e0483c'); else label(ctx, 'PÜNKTLICH', x + w / 2 - 150, yy, 34, '#8ac07a'); }); }
function suitcase(ctx, x, base, s = 1, col = '#7a4a2e', seed = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); shape(ctx, rrect(-90, -240, 180, 240, 16), { fill: col, line: 5, seed: 4040 + seed, grain: .3, shade: [{ pts: rect(30, -240, 60, 240), color: '#2a1e16', alpha: .3 }] });
  ink(ctx, [[-40, -240], [-40, -290], [40, -290], [40, -240]], 8, { seed: 4045, taper: false, color: '#2a1e16' }); ink(ctx, [[-90, -120], [90, -120]], 4, { seed: 4046, taper: false, color: '#2a1e16' }); ctx.restore(); }
function balloons(ctx, x, y, lt) { for (let i = 0; i < 5; i++) { const bx = x + (i - 2) * 90, by = y + Math.sin(lt * 2 + i) * 12 - (i % 2) * 50; ink(ctx, [[bx, by + 60], [x, y + 360]], 2.5, { seed: 4050 + i, taper: false, color: '#3a2e22' }); shape(ctx, ellipse(bx, by, 48, 60, 16), { fill: ['#e8b04a', '#efe6d2', '#8aa0b0', '#e8b04a', '#c9b48a'][i], line: 4, seed: 4055 + i, grain: .2 }); } }
function ticket(ctx, x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); shape(ctx, rect(-170, -80, 340, 160), { fill: '#efe6d2', line: 4, seed: 4060, grain: .2 }); ink(ctx, [[80, -80], [80, 80]], 3, { seed: 4061, taper: false, color: '#7a6a54', breaks: .5 }); label(ctx, 'BER', -40, -30, 40, '#24201c'); label(ctx, 'BOARDING', -40, 30, 26, '#5a4a3a'); ctx.restore(); }
function clip(ctx, x, y, s = 1, rot = 0, red = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); shape(ctx, rect(-80, -110, 160, 220), { fill: '#8a6a44', line: 4, seed: 4070, grain: .3 }); shape(ctx, rect(-66, -90, 132, 190), { fill: '#efe6d2', line: 3, seed: 4071, grain: .1 });
  for (let i = 0; i < 5; i++) ink(ctx, [[-50, -60 + i * 34], [40, -60 + i * 34]], 3, { seed: 4072 + i, taper: false, color: '#7a6a54' }); if (red) { ink(ctx, [[-50, -70], [50, 80]], 10 * red, { seed: 4078, taper: false, color: ACC }); ink(ctx, [[50, -70], [-50, 80]], 10 * red, { seed: 4079, taper: false, color: ACC }); } ctx.restore(); }
function hall(ctx, lt = 0) { sepia(ctx, '#b8b8ac', '#8a8a80'); for (let i = 0; i < 4; i++) { const x = 90 + i * 300; shape(ctx, rect(x - 22, 260, 44, 1300), { fill: '#d8d2c4', line: 4, seed: 4080, grain: .2 }); }
  shape(ctx, rect(-80, 120, W + 160, 120), { fill: '#c9c2b2', line: 4, seed: 4081, grain: .2 }); for (let i = 0; i < 12; i++) shape(ctx, rect(-40 + i * 100, 150, 60, 50), { fill: '#3a4046', line: 2, seed: 4082, grain: 0 }); shape(ctx, rect(-80, 1560, W + 160, 500), { fill: '#a8a294', line: 4, seed: 4083, grain: .3 }); }
function fumes(ctx, x, y, lt, k = 1, s = 1) { for (let i = 0; i < 9; i++) { const ph = (lt * .3 + i / 9) % 1; ctx.save(); ctx.globalAlpha = .55 * k * (1 - ph * .6); shape(ctx, ellipse(x + Math.sin(i * 2.1 + lt) * 140 * s, y - ph * 380 * s, (90 + ph * 140) * s, (70 + ph * 90) * s, 18), { fill: '#4a4440', line: 0, seed: 4090 + i, grain: .4, off: [0, 0] }); ctx.restore(); } }
function vent(ctx, x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, ellipse(0, 0, 120, 120, 30), { fill: '#5a6066', line: 5, seed: 4095, grain: .2 }); for (let i = 0; i < 5; i++) { const a = rot + i * TAU / 5; shape(ctx, [[0, 0], [Math.cos(a) * 100, Math.sin(a) * 100], [Math.cos(a + .5) * 100, Math.sin(a + .5) * 100]], { fill: '#8a9096', line: 3, seed: 4096, grain: 0 }); } ctx.restore(); }
function longlist(ctx, x, y, k, lt) { const h = 300 + 1400 * eo(clamp(k)); shape(ctx, rect(x - 200, y, 400, h), { fill: '#efe6d2', line: 5, seed: 4100, grain: .2 }); for (let i = 0; i < h / 40 - 1; i++) { ink(ctx, [[x - 160, y + 40 + i * 40], [x + 120 - (i % 3) * 40, y + 40 + i * 40]], 3, { seed: 4101 + i % 5, taper: false, color: '#7a6a54' }); shape(ctx, rect(x - 190, y + 30 + i * 40, 18, 18), { fill: 'none', line: 2.5, seed: 4106, grain: 0 }); } }
function tunnel(ctx) { ctx.fillStyle = '#2e2a26'; ctx.fillRect(-80, -80, W + 160, H + 160); shape(ctx, spline([[-80, 1500], [-80, 500], [540, 160], [1160, 500], [1160, 1500]], false, 10).concat([[1160, 1600], [-80, 1600]]), { fill: '#6a6258', line: 5, seed: 4110, grain: .4 });
  for (let i = 0; i < 6; i++) shape(ctx, ellipse(120 + i * 170, 520, 26, 14, 10), { fill: '#e6dcbc', line: 0, seed: 4111, grain: 0 }); shape(ctx, rect(-80, 1500, W + 160, 600), { fill: '#4a4440', line: 4, seed: 4112, grain: .4 }); }
function sbahn(ctx, x, y, s = 1, ppl = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, rrect(-700, -300, 1400, 380, 40), { fill: SBO, line: 5, seed: 4120, grain: .3, shade: [{ pts: rect(-700, -60, 1400, 140), color: SBR, alpha: 1 }] });
  for (let i = 0; i < 9; i++) { shape(ctx, rect(-640 + i * 150, -250, 110, 150), { fill: '#3a4046', line: 3, seed: 4121, grain: .1 }); if (ppl) shape(ctx, ellipse(-585 + i * 150, -150, 26, 32, 10), { fill: SKIN, line: 2, seed: 4122, grain: 0 }); }
  for (const wx of [-520, -380, 380, 520]) shape(ctx, ellipse(wx, 90, 46, 46, 16), { fill: '#24201c', line: 3, seed: 4123, grain: 0 }); ctx.restore(); }
function calendar(ctx, x, y, str, k, s = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const p = back(clamp(k)); ctx.scale(s * p, s * p); shape(ctx, rect(-170, -200, 340, 380), { fill: '#efe6d2', line: 5, seed: 4130, grain: .2 }); shape(ctx, rect(-170, -200, 340, 90), { fill: '#5a4a3a', line: 5, seed: 4131, grain: .2 }); label(ctx, str, 0, 30, 90, '#24201c'); ctx.restore(); }
function newspaper(ctx, x, y, head, rot = 0, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(back(clamp(k)), back(clamp(k))); shape(ctx, rect(-260, -340, 520, 680), { fill: '#efe6d2', line: 5, seed: 4140, grain: .3 }); label(ctx, head, 0, -250, 54, '#24201c');
  for (let i = 0; i < 9; i++) ink(ctx, [[-220, -150 + i * 50], [220 - (i % 2) * 60, -150 + i * 50]], 4, { seed: 4141 + i % 4, taper: false, color: '#7a6a54' }); ctx.restore(); }
function sparkle2(ctx, x, y, r, k) { if (k <= 0) return; glowBurst(ctx, x, y, r, 'rgba(255,230,170,.8)', k); }
function street(ctx, top = SEP2, bot = SEP0, ground = 1500, seed = 1, lt = 0) { sepia(ctx, top, bot); town(ctx, ground - 40, 1.1, seed, 0); shape(ctx, rect(-80, ground - 40, W + 160, H), { fill: '#8a7a5a', line: 4, seed: 2400, grain: .45 });
  for (let i = 0; i < 8; i++) for (let j = 0; j < 10; j++) { const y = ground + i * i * 10 + i * 20, x = ((j * 130 + (i % 2) * 65 - lt * 200 * (seed % 2 ? 1 : 0)) % 1300 + 1300) % 1300 - 110; ink(ctx, [[x, y], [x + 90, y]], 2.4, { seed: 2401 + i, taper: false, color: SEP3 }); } }
// ================================================================ Dinner for One sets (2026-12-31 18h). r34: base script + loop, light engraving, NO burst, accent = wine red.
let RAF = 0;   // stamp() reads it (no burst any more)
const DW = '#A8323E', DWD = '#6a1a24', CLOTH = '#f3eee2', WOOD = '#7a5236', TIGER = '#e08a2a';
const BUT = { coat: '#2a2622', coatD: '#1a1714', legs: '#2a2622', hair: '#d6d0c4', skin: SKIN, collar: 'white', tie: '#1a1714', long: true };
const SOPH = { coat: '#7a6a8a', coatD: '#54486a', robe: true, hair: '#ece8e0', longhair: '#ece8e0', skin: SKIN };
const FRANK = { coat: '#9a8a62', coatD: '#6a5e40', legs: '#3a3530', hair: '#3a2a1c', skin: SKIN, tie: '#7a1e2c', glasses: 1 };
const FAM = [{ coat: '#5a6a8a', coatD: '#3a4a64', legs: '#3a3a44', hair: '#4a3a2a', skin: SKIN, tie: '#8a3a2a' }, { coat: '#a05a5a', coatD: '#7a3a3a', robe: true, hair: '#c9a060', longhair: '#c9a060', skin: SKIN },
  { coat: '#6a8a5a', coatD: '#4a6a3e', legs: '#3a3a30', hair: '#6a4022', skin: SKIN, kid: true }];
const BRIT = [{ coat: '#3a4a3a', coatD: '#26302a', legs: '#2a2a2a', hat: 'bowler', capCol: '#222', hair: '#6a5a4a', skin: SKIN, tie: '#24407a' }, { coat: '#8a6a7a', coatD: '#5e4a54', robe: true, hair: '#8a6a4a', longhair: '#8a6a4a', skin: SKIN }];
const dB = (ctx, o) => person(ctx, { ...BUT, ...o });
function dGlass(ctx, x, y, s = 1, fill = .7, col = '#e8c860') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ink(ctx, [[0, 0], [0, 90]], 6, { seed: 7300, taper: false, color: '#8a9aa0' }); shape(ctx, ellipse(0, 94, 44, 10, 14), { fill: '#d8e4e8', line: 3, seed: 7301, grain: 0 });
  if (fill > 0) shape(ctx, [[-38 * fill - 6, -20 - 60 * fill + 60], [38 * fill + 6, -20 - 60 * fill + 60], [8, 0], [-8, 0]], { fill: col, line: 0, seed: 7302, grain: 0 });
  shape(ctx, [[-50, -90], [50, -90], [10, 0], [-10, 0]], { fill: 'rgba(220,235,240,.35)', line: 4, seed: 7303, grain: 0 }); ctx.restore(); }
const glassProp = (c, [x, y]) => dGlass(c, x + 6, y - 70, .55);
// dining room: striped wallpaper, wainscot, framed portrait, floor
function dRoom(ctx, floor = 1560, grey = 0) { const wp = grey ? '#d8d4cc' : '#ecdcc4', st = grey ? '#bdb8b0' : '#d8b8a0'; sepia(ctx, wp, wp); for (let i = 0; i < 10; i++) shape(ctx, rect(-80 + i * 130, -80, 50, floor + 80), { fill: st, line: 0, seed: 7310, grain: .2, off: [0, 0] });
  shape(ctx, rect(-80, floor - 360, W + 160, 360), { fill: grey ? '#9a968e' : '#8a5a3e', line: 5, seed: 7311, grain: .35 }); ink(ctx, [[-80, floor - 360], [1160, floor - 360]], 8, { seed: 7312, taper: false });
  shape(ctx, rect(720, 300, 260, 320), { fill: grey ? '#7a7670' : '#b8924a', line: 6, seed: 7313, grain: .2 }); shape(ctx, rect(750, 330, 200, 260), { fill: grey ? '#c4c0b8' : '#c9b48a', line: 4, seed: 7314, grain: .3 });
  shape(ctx, ellipse(850, 430, 50, 60, 20), { fill: grey ? '#a8a49c' : '#d8b890', line: 3, seed: 7315, grain: .2 }); shape(ctx, rect(-80, floor, W + 160, H), { fill: grey ? '#8a8680' : '#6a4a30', line: 5, seed: 7316, grain: .45 }); }
function dCandle(ctx, x, y, s = 1, lt = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ink(ctx, [[0, 0], [0, -120]], 10, { seed: 7320, taper: false, color: '#c9a040' }); for (const d of [-1, 0, 1]) { shape(ctx, rect(d * 60 - 9, -200, 18, 80), { fill: CLOTH, line: 3, seed: 7321, grain: 0 });
  const f = 1 + .15 * Math.sin(lt * 14 + d); shape(ctx, ellipse(d * 60, -215, 7, 14 * f, 10), { fill: '#f2b040', line: 2, seed: 7322, grain: 0 }); } ink(ctx, [[-60, -120], [60, -120]], 8, { seed: 7323, taper: false, color: '#c9a040' }); ctx.restore(); }
function dChair(ctx, x, base, s = 1, ghost = 0) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); if (ghost) ctx.globalAlpha *= ghost; shape(ctx, rrect(-60, -420, 120, 230, 20), { fill: '#7a3a2e', line: 5, seed: 7330, grain: .3 });
  for (const d of [-1, 1]) ink(ctx, [[d * 55, -200], [d * 60, 0]], 12, { seed: 7331, taper: false, color: WOOD }); shape(ctx, rect(-75, -210, 150, 28), { fill: WOOD, line: 4, seed: 7332, grain: .3 }); ctx.restore(); }
function dTable(ctx, base, lt = 0, w = 900) { shape(ctx, rect(540 - w / 2, base - 330, w, 30), { fill: CLOTH, line: 5, seed: 7340, grain: .15 }); shape(ctx, [[540 - w / 2, base - 300], [540 + w / 2, base - 300], [540 + w / 2 + 10, base - 150], [540 - w / 2 - 10, base - 150]], { fill: CLOTH, line: 5, seed: 7341, grain: .15 });
  for (const d of [-1, 1]) ink(ctx, [[540 + d * (w / 2 - 50), base - 150], [540 + d * (w / 2 - 50), base]], 16, { seed: 7342, taper: false, color: WOOD }); dCandle(ctx, 540, base - 330, .9, lt); }
// tiger-skin rug with the head raised (side view on the floor)
function dTiger(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, spline([[-300, 0], [-260, -40], [-120, -50], [80, -46], [200, -30], [240, 0], [200, 24], [60, 30], [-140, 28], [-280, 20]], true, 8), { fill: TIGER, line: 5, seed: 7350, grain: .3 });
  for (let i = 0; i < 7; i++) ink(ctx, [[-220 + i * 60, -40], [-200 + i * 60, 20]], 7, { seed: 7351 + i, taper: true, color: '#2a1e16' }); for (const d of [-1, 1]) shape(ctx, ellipse(d * 230, 30, 60, 18, 12), { fill: TIGER, line: 4, seed: 7358, grain: .3 });
  shape(ctx, ellipse(270, -70, 70, 62, 24), { fill: TIGER, line: 5, seed: 7359, grain: .3 }); for (const d of [-1, 1]) shape(ctx, ellipse(270 + d * 50, -118, 12, 12, 10), { fill: TIGER, line: 4, seed: 7360, grain: .2 });
  for (const d of [-1, 0, 1]) ink(ctx, [[250 + d * 22, -130], [255 + d * 22, -100]], 6, { seed: 7362, taper: true, color: '#2a1e16' }); for (const d of [-1, 1]) ink(ctx, [[300, -50], [300 + 70, -50 + d * 20]], 3, { seed: 7363, taper: false, color: '#2a1e16' }); shape(ctx, ellipse(300, -50, 34, 22, 12), { fill: '#f3eee2', line: 3, seed: 7361, grain: .1 }); for (const d of [-1, 1]) shape(ctx, ellipse(270 + d * 24, -86, 8, 6, 8), { fill: '#2a1e16', line: 0, grain: 0 }); shape(ctx, ellipse(318, -60, 9, 7, 8), { fill: '#2a1e16', line: 0, grain: 0 }); ctx.restore(); }
// a 1960s/70s TV set; fn(ctx) draws the picture inside the screen (clipped, screen = 520 × 380 centred)
function dTV(ctx, x, y, s = 1, fn = null, glow = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, rrect(-340, -260, 680, 500, 40), { fill: '#7a5236', line: 6, seed: 7370, grain: .35 });
  shape(ctx, rrect(-290, -220, 520, 400, 50), { fill: '#3a3a3e', line: 5, seed: 7371, grain: .1 }); ctx.save(); ctx.beginPath(); ctx.roundRect(-280, -210, 500, 380, 46); ctx.clip(); ctx.fillStyle = '#cfd4d4'; ctx.fillRect(-280, -210, 500, 380); if (fn) fn(ctx); ctx.restore();
  for (let i = 0; i < 2; i++) shape(ctx, ellipse(285, -120 + i * 110, 26, 26, 14), { fill: '#c9b48a', line: 4, seed: 7372, grain: .1 }); for (const d of [-1, 1]) ink(ctx, [[d * 240, 240], [d * 270, 330]], 12, { seed: 7373, taper: false, color: '#4a3020' });
  for (const d of [-1, 1]) ink(ctx, [[0, -260], [d * 160, -420]], 4, { seed: 7374, taper: false, color: '#3a3a3a' }); ctx.restore(); }
// the scene inside the TV: a tiny butler at the table (grey)
const tvButler = (lt, ph = 0) => c => { c.save(); c.translate(-30, 0); c.fillStyle = '#b8b4ac'; c.fillRect(-300, 60, 600, 200); dChair(c, -170, 150, .35); dChair(c, 120, 150, .35); shape(c, rect(-200, 30, 360, 16), { fill: '#e8e6e0', line: 3, seed: 7375, grain: 0 });
  person(c, { ...BUT, coat: '#3a3a3a', hair: '#e0e0e0', x: -40 + Math.sin(lt * 3 + ph) * 60, y: 160, s: .42, face: 'laugh', look: [0, 0], armF: { a1: -.6, a2: -1.2 }, handF: 'grip', prop: (cc, [x, y]) => dGlass(cc, x, y - 70, .5, .7, '#d0d0d0') }); c.restore(); };
function dFire(ctx, lt, k = 1, n = 5) { for (let i = 0; i < n; i++) { const ph = (lt * .6 + i / n) % 1, cx = 120 + hash(i, 3) * 840, cy = 260 + hash(i, 5) * 500, r = 60 + 220 * eo(ph); ctx.save(); ctx.globalAlpha = k * (1 - ph);
  for (let j = 0; j < 14; j++) { const a = j / 14 * TAU; ink(ctx, [[cx + Math.cos(a) * r * .55, cy + Math.sin(a) * r * .55], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 6, { seed: 7380 + j, taper: true, color: ['#e8402a', '#f2d23a', '#5ab4e8', '#e8e8e8', '#e070c0'][i % 5] }); } ctx.restore(); } }
function dWindowNight(ctx, x, y, w, h, lt) { shape(ctx, rect(x, y, w, h), { fill: '#2a3450', line: 7, seed: 7385, grain: .1 }); ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x - 120 + w / 2 - 420, y - 120); ctx.scale(.8, .8); dFire(ctx, lt, 1, 4); ctx.restore();
  ink(ctx, [[x + w / 2, y], [x + w / 2, y + h]], 7, { seed: 7386, taper: false }); ink(ctx, [[x, y + h / 2], [x + w, y + h / 2]], 7, { seed: 7387, taper: false }); }
function dCouch(ctx, base) { shape(ctx, rrect(80, base - 360, 920, 200, 40), { fill: '#7a5a3a', line: 6, seed: 7390, grain: .35 }); shape(ctx, rrect(40, base - 200, 1000, 180, 40), { fill: '#8a6a44', line: 6, seed: 7391, grain: .35 });
  for (const d of [0, 1]) shape(ctx, rrect(d ? 960 : 20, base - 300, 100, 280, 40), { fill: '#6a4a2e', line: 6, seed: 7392, grain: .35 }); }
function dTower(ctx, x, base, s = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); const c = { seed: 7400, taper: false, color: '#8a3a2a' }; ink(ctx, [[-130, 0], [-20, -900]], 12, c); ink(ctx, [[130, 0], [20, -900]], 12, c);
  for (let i = 0; i < 9; i++) { const y = -i * 100, w = 130 - i * 12; ink(ctx, [[-w, y], [w - 12, y - 100]], 5, c); ink(ctx, [[w, y], [-w + 12, y - 100]], 5, c); ink(ctx, [[-w, y], [w, y]], 5, c); }
  shape(ctx, rect(-40, -980, 80, 90), { fill: '#c9b48a', line: 4, seed: 7401, grain: .2 }); ink(ctx, [[0, -980], [0, -1060]], 6, c); shape(ctx, rect(-220, -160, 440, 160), { fill: '#d8c4a0', line: 5, seed: 7402, grain: .3 }); ctx.restore(); }
function dSea(ctx, y, lt) { shape(ctx, rect(-80, y, W + 160, H), { fill: '#7aa0b0', line: 4, seed: 7405, grain: .3 }); for (let i = 0; i < 10; i++) { const xx = (i * 170 + lt * 80) % 1300 - 120, yy = y + 60 + (i % 4) * 90; ink(ctx, [[xx, yy], [xx + 40, yy - 14], [xx + 80, yy]], 5, { seed: 7406, taper: false, color: '#e8f0f0' }); } }
function dStage(ctx, lt, open = 1) { sepia(ctx, '#3a2a2a', '#5a4038'); glowBurst(ctx, 540, 900, 700, 'rgba(255,230,170,.7)', 1); shape(ctx, rect(-80, 1400, W + 160, 600), { fill: '#8a6040', line: 5, seed: 7410, grain: .45 });
  for (let i = 0; i < 9; i++) ink(ctx, [[-80, 1430 + i * 60], [1160, 1430 + i * 60]], 3, { seed: 7411, taper: false, color: '#5a3e2a' }); const w = 420 - 300 * open;
  for (const d of [-1, 1]) { const x0 = d < 0 ? -80 : W - w; shape(ctx, rect(x0, -80, w + 80, 1500), { fill: DW, line: 5, seed: 7412, grain: .3 }); for (let j = 0; j < 4; j++) ink(ctx, [[x0 + 30 + j * (w / 4), 0], [x0 + 40 + j * (w / 4), 1400]], 5, { seed: 7413, taper: false, color: DWD }); }
  shape(ctx, rect(-80, -80, W + 160, 220), { fill: DW, line: 5, seed: 7414, grain: .3 }); }
function dCam(ctx, x, base, s = 1, rec = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); for (const d of [-1, 0, 1]) ink(ctx, [[0, -420], [d * 180, 0]], 12, { seed: 7420, taper: false, color: '#3a3a3a' });
  shape(ctx, rrect(-200, -680, 380, 260, 24), { fill: '#5a5e62', line: 6, seed: 7421, grain: .2 }); shape(ctx, rect(180, -640, 140, 180), { fill: '#3a3a3a', line: 5, seed: 7422, grain: .1 }); shape(ctx, ellipse(320, -550, 40, 80, 16), { fill: '#7aa0b8', line: 4, seed: 7423, grain: 0 });
  ctx.save(); ctx.font = '70px Bebas'; ctx.textAlign = 'center'; ctx.fillStyle = '#f3eee2'; ctx.fillText('NDR', -10, -520); ctx.restore(); if (rec) shape(ctx, ellipse(-150, -640, 18, 18, 10), { fill: '#e8402a', line: 3, seed: 7424, grain: 0 }); ctx.restore(); }
function dCake(ctx, x, y, s = 1, lt = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, rect(-200, -160, 400, 160), { fill: '#f0e0c8', line: 6, seed: 7430, grain: .2 }); shape(ctx, spline([[-200, -160], [-120, -120], [-40, -160], [40, -120], [120, -160], [200, -120], [200, -170], [-200, -170]], true, 6), { fill: '#e8a0a8', line: 4, seed: 7431, grain: .1 });
  ctx.save(); ctx.font = '110px Bebas'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = DWD; ctx.fillText('90', 0, -70); ctx.restore(); for (const d of [-1, 1]) dCandle(ctx, d * 120, -170, .45, lt); ctx.restore(); }
function dCal(ctx, x, y, top, big, k, s = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const p = back(clamp(k)); ctx.scale(s * p, s * p); shape(ctx, rect(-230, -260, 460, 500), { fill: '#f3eee2', line: 6, seed: 7440, grain: .2 }); shape(ctx, rect(-230, -260, 460, 120), { fill: DW, line: 6, seed: 7441, grain: .2 });
  for (const d of [-1, 1]) shape(ctx, rrect(d * 120 - 14, -290, 28, 70, 12), { fill: '#3a3a3a', line: 3, seed: 7442, grain: 0 }); ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f3eee2'; ctx.font = '70px Bebas'; ctx.fillText(top, 0, -196);
  ctx.fillStyle = '#24211c'; ctx.font = `${big.length > 4 ? 150 : 230}px Bebas`; ctx.fillText(big, 0, 40); ctx.restore(); ctx.restore(); }
function dWatch(ctx, x, y, r, k) { shape(ctx, ellipse(x, y, r, r, 40), { fill: '#f3eee2', line: 8, seed: 7450, grain: .1 }); shape(ctx, rect(x - 30, y - r - 60, 60, 50), { fill: '#8a8a8a', line: 5, seed: 7451, grain: .1 }); const a = k * 18 / 60 * TAU;
  ctx.save(); ctx.globalAlpha *= .5; ctx.fillStyle = DW; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r * .85, -Math.PI / 2, -Math.PI / 2 + a); ctx.fill(); ctx.restore(); ink(ctx, [[x, y], [x + Math.sin(a) * r * .8, y - Math.cos(a) * r * .8]], 10, { seed: 7452, taper: false }); }
function dCard(ctx, x, y, s, a, b, k = 1, col = DW) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const p = back(clamp(k)); ctx.scale(s * p, s * p); shape(ctx, rrect(-260, -110, 520, 220, 20), { fill: '#f3eee2', line: 6, seed: 7460, grain: .2 });
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.font = '96px Bebas'; ctx.fillText(a, 0, b ? -24 : 6); if (b) { ctx.fillStyle = '#24211c'; ctx.font = '40px Slab'; ctx.fillText(b, 0, 60); } ctx.restore(); ctx.restore(); }
function dTitle(ctx, x, y, s = 1, k = 1) { if (k <= 0) return; POST.push(g => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(x, y); const p = back(clamp(k)); g.scale(s * p, s * p); g.fillStyle = '#1e1a18'; g.strokeStyle = '#c9a040'; g.lineWidth = 8; g.beginPath(); g.roundRect(-380, -150, 760, 300, 18); g.fill(); g.stroke();
  g.font = '150px Bebas'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#f3eee2'; g.fillText('DINNER FOR ONE', 0, 8); g.restore(); }); }
function hookTitle(ctx, t) { POST.push(g => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const L = ['JEDES JAHR AN SILVESTER', 'SCHAUEN MILLIONEN DEUTSCHE', 'EINEM BUTLER BEIM BETRINKEN ZU.'], TT = [0, HIT.schauen - .05, HIT.butler - .35];
  const n = TT.filter(x => t >= x).length; g.font = '100px Bebas'; const mw = Math.max(...L.map(l => g.measureText(l).width)); const fs = Math.min(100, 100 * 940 / mw); g.font = `${fs}px Bebas`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = mw * fs / 100 + 70;
  g.fillStyle = 'rgba(243,238,226,.95)'; g.strokeStyle = '#24211c'; g.lineWidth = 7; g.beginPath(); g.roundRect(540 - w / 2, 300, w, 320, 22); g.fill(); g.stroke();
  for (let i = 0; i < n; i++) { const k = i === 0 ? 1 : back(clamp((t - TT[i]) / .18)); g.save(); g.translate(540, 362 + i * 98); g.scale(k, k); g.fillStyle = i === 2 ? DW : '#24211c'; g.fillText(L[i], 0, 0); g.restore(); } g.restore(); }); }
// the hook / loop shot: the butler, tipsy, glass raised, at the birthday table. Same drawing at frame 0 and at the very end.
const FY = 830;
function hookShot(ctx, lt) { dRoom(ctx, 1560); dTable(ctx, 1560, lt, 1000); dChair(ctx, 160, 1560, 1.0); dChair(ctx, 920, 1560, 1.0);
  glowBurst(ctx, 540, FY, 520, 'rgba(255,220,150,.45)', 1); dB(ctx, { x: 540, y: feet(1.55, FY), s: 1.55, face: 'laugh', look: [0, 0], armF: { a1: -.5, a2: -1.3 }, handF: 'grip', prop: glassProp }); }
// ================================================================ scenes
const SC = {};
// 0–1.1: the butler's face, big, glass raised — the hook line slams in on top
SC.HOOK = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.1, 2.45, 2.65, 540, FY); hookShot(ctx, lt); ctx.restore(); hookTitle(ctx, t); };
// 1.1–2.55: a German living room on New Year's Eve, the family in front of the TV, fireworks outside
SC.TV = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.45, 1.15, 1.0, 540, 1200); dRoom(ctx, 1600); dWindowNight(ctx, 640, 260, 360, 420, lt); dTV(ctx, 300, 760, .7, tvButler(lt));
  FAM.forEach((f, i) => person(ctx, { ...f, x: 300 + i * 260, y: 1880 + (f.kid ? 40 : 0), s: 1.0, face: 'laugh', look: [-1, -1] })); dCouch(ctx, 1960); ctx.restore(); hookTitle(ctx, t); };
// 2.55–4.95: the butler staggers with his glass
SC.BUTLER = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.4, 1.0, 1.15, 540, 900); dRoom(ctx, 1560); dTable(ctx, 1560, lt, 1000);
  ctx.save(); ctx.translate(540, 1560); ctx.rotate(Math.sin(lt * 3) * .08); ctx.translate(-540, -1560); dB(ctx, { x: 540 + Math.sin(lt * 1.5) * 40, y: feet(1.4, 840), s: 1.4, face: 'laugh', look: [0, 0], armF: { a1: -.5, a2: -1.3 }, handF: 'grip', prop: glassProp, walk: lt * .8 }); ctx.restore(); ctx.restore();
  hookTitle(ctx, t); };
// 4.95–7.8: an English sketch → title card DINNER FOR ONE
SC.SKETCH = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.85, 1.0, 1.1, 540, 900); dStage(ctx, lt, ss(clamp(lt / 1.0))); dB(ctx, { x: 540, y: feet(1.25, 760), s: 1.25, face: 'smile', look: [0, 0], armF: { a1: .9, a2: .3 } }); ctx.restore();
  tag(ctx, 'EIN ENGLISCHER SKETCH', 540, 330, ss(seg(t, HIT.sketch - .4, HIT.sketch - .1)), S5, BLK, 58); dTitle(ctx, 540, 1520, 1, (t - HIT.dinner + .2) / .3); };
// 7.8–10.45: black and white, 18 minutes
SC.BW = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.65, 1.1, 1.0, 540, 900); dRoom(ctx, 1560, 1); dTable(ctx, 1560, lt, 1000); dB(ctx, { x: 540, y: feet(1.3, 760), s: 1.3, coat: '#3a3a3a', hair: '#e0e0e0', skin: '#c8c4bc', face: 'smile', look: [0, 0] });
  if (t > HIT.min18 - .3) { ctx.fillStyle = 'rgba(240,236,226,.7)'; ctx.fillRect(-80, -80, W + 160, H + 160); dWatch(ctx, 540, 800, 280, clamp((t - HIT.min18 + .3) / 1.0)); } ctx.restore();
  tag(ctx, t > HIT.min18 - .3 ? '18 MINUTEN' : 'SCHWARZ-WEISS', 540, 1480, 1, t > HIT.min18 - .3 ? DW : S5, t > HIT.min18 - .3 ? S5 : BLK, 66); };
// 10.45–14.65: the promise — why does England hardly know it?
SC.PROMISE = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 4.2, 1.0, 1.1, 540, 900); sky(ctx, '#dfe2e4', '#f2ece0'); dSea(ctx, 1300, lt); shape(ctx, spline([[160, 1300], [260, 900], [420, 760], [560, 840], [640, 1000], [760, 1300]], true, 8), { fill: '#9aae80', line: 5, seed: 7470, grain: .4 });
  BRIT.forEach((b, i) => person(ctx, { ...b, x: 380 + i * 300, y: feet(1.05, 760), s: 1.05, face: 'surprised', look: [0, 0], ...P.shrug(ss(clamp((lt - .6) / .4))) })); ctx.restore();
  tag(ctx, 'ENGLAND', 540, 330, ss(seg(t, HIT.england - .3, HIT.england)), S5, BLK, 66); if (!globalThis.NOTAG) { stamp(ctx, 540, 1480, '???', seg(t, HIT.england + .5, HIT.england + .9), -.06, 130, DW); stamp(ctx, 540, 1650, 'AM ENDE!', seg(t, HIT.ende - .15, HIT.ende + .25), -.08, 110, DWD); } };
// 14.65–16.4: Blackpool, England — seaside with the tower
SC.BLACKPOOL = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.75, 1.2, 1.05, 540, 1000); sky(ctx, '#dfe4e8', '#f4ecd8'); dTower(ctx, 540, 1350, 1.0); town(ctx, 1350, .7, 41, 0); dSea(ctx, 1350, lt); ctx.restore();
  tag(ctx, 'BLACKPOOL', 540, 330, ss(seg(t, HIT.blackpool - .2, HIT.blackpool + .1)), DW, S5, 76); };
// 16.4–19.45: Peter Frankenfeld, German showmaster
SC.FRANK = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.05, 1.15, 1.32, 540, 650); sepia(ctx, '#ead8ae', SEP0); glowBurst(ctx, 540, 640, 600, 'rgba(255,225,160,.5)', 1); person(ctx, { ...FRANK, x: 540, y: feet(1.55, 650), s: 1.55, face: 'smile', look: [0, 0], ...P.point }); ctx.restore();
  tag(ctx, 'DEUTSCHER SHOWMASTER', 540, 330, ss(seg(t, HIT.showmaster - .3, HIT.showmaster)), S5, BLK, 56); tag(ctx, 'PETER FRANKENFELD', 540, 1480, ss(seg(t, HIT.peter - .2, HIT.peter + .1)), DW, S5, 66); };
// 19.45–22.1: two British comedians on a stage
SC.STAGE = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.65, 1.0, 1.12, 540, 900); dStage(ctx, lt, 1); dB(ctx, { x: 380, y: feet(1.2, 760), s: 1.2, face: 'laugh', look: [1, 0], armF: { a1: -.5, a2: -1.3 }, handF: 'grip', prop: glassProp });
  person(ctx, { ...SOPH, x: 720, y: feet(1.2, 760), s: 1.2, face: 'smile', look: [-1, 0] }); ctx.restore(); tag(ctx, '2 BRITISCHE KOMIKER', 540, 330, 1, S5, BLK, 58); };
// 22.1–24.45: their names
SC.NAMES = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.35, 1.12, 1.22, 540, 760); dStage(ctx, lt, 1); dB(ctx, { x: 360, y: feet(1.3, 720), s: 1.3, face: 'smile', look: [1, 0] }); person(ctx, { ...SOPH, x: 730, y: feet(1.3, 720), s: 1.3, face: 'smile', look: [-1, 0] }); ctx.restore();
  tag(ctx, 'FREDDIE FRINTON', 330, 1480, ss(seg(t, HIT.freddie - .2, HIT.freddie + .1)), DW, S5, 50); tag(ctx, 'MAY WARDEN', 780, 1580, ss(seg(t, HIT.may - .2, HIT.may + .1)), DW, S5, 50); };
// 24.45–25.55: he is thrilled
SC.BEGEIST = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.1, 1.2, 1.4, 540, 650); sepia(ctx, '#ead8ae', SEP0); glowBurst(ctx, 540, 640, 600, 'rgba(255,225,160,.6)', 1); person(ctx, { ...FRANK, x: 540, y: feet(1.55, 660), s: 1.55, face: 'laugh', look: [0, 0], ...P.cheer(.6 + .4 * Math.sin(lt * 10)) }); ctx.restore();
  tag(ctx, 'BEGEISTERT!', 540, 1480, 1, DW, S5, 72); };
// 25.55–27.7: 1963
SC.Y1963 = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.15, 1.0, 1.1, 540, 800); sepia(ctx, '#e8d4a6', SEP0); dCal(ctx, 540, 800, 'DAS JAHR', '1963', seg(t, HIT.y1963 - .15, HIT.y1963 + .2), 1.2); ctx.restore(); };
// 27.7–29.85: the NDR brings them to Hamburg (arrow across the sea)
SC.HAMBURG = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.15, 1.05, 1.0, 540, 900); sky(ctx, '#dfe4e8', '#f4ecd8'); dSea(ctx, 700, lt * .5); dCard(ctx, 270, 1350, .8, 'ENGLAND', '', 1, BLK); dCard(ctx, 780, 600, .8, 'HAMBURG', '', ss(seg(t, HIT.hamburg - .3, HIT.hamburg)), DW);
  arrow(ctx, 330, 1220, 740, 720, clamp((t - SEC.HAMBURG.t0) / 1.3), DW, 16); ctx.restore(); tag(ctx, 'NDR', 540, 330, ss(seg(t, HIT.ndr - .2, HIT.ndr + .1)), DW, S5, 80); };
// 29.85–33.05: recorded in the studio, in English
SC.CAMERA = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.2, 1.0, 1.15, 540, 1000); sepia(ctx, '#d8d4cc', '#efe8da'); glowBurst(ctx, 780, 700, 500, 'rgba(255,240,200,.6)', 1); dCam(ctx, 380, 1700, 1.25, Math.floor(lt * 3) % 2);
  dB(ctx, { x: 820, y: feet(.95, 760), s: .95, face: 'smile', look: [-1, 0] }); ctx.restore(); tag(ctx, 'AUFGEZEICHNET', 540, 330, ss(seg(t, HIT.aufgez - .4, HIT.aufgez - .1)), S5, BLK, 60);
  tag(ctx, 'AUF ENGLISCH', 540, 1480, ss(seg(t, HIT.englisch - .2, HIT.englisch + .1)), DW, S5, 66); };
// 33.05–34.25: the story? curtain opens
SC.STORY = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.2, 1.0, 1.08, 540, 900); dStage(ctx, lt, ss(clamp(lt / 1.0))); dTable(ctx, 1560, lt, 900); ctx.restore(); tag(ctx, 'DIE GESCHICHTE?', 540, 330, 1, S5, BLK, 66); };
// 34.25–37.15: Miss Sophie's 90th birthday
SC.SOPHIE = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.9, 1.15, 1.3, 540, 700); dRoom(ctx, 1560); glowBurst(ctx, 540, 640, 600, 'rgba(255,225,170,.5)', 1); person(ctx, { ...SOPH, x: 540, y: feet(1.55, 650), s: 1.55, face: 'smile', look: [0, 0] });
  if (t > HIT.neunzig - .3) { ctx.save(); ctx.translate(540, 1700); const p = back(clamp((t - HIT.neunzig + .3) / .35)); ctx.scale(p, p); dCake(ctx, 0, 0, 1.2, lt); ctx.restore(); } ctx.restore();
  tag(ctx, 'MISS SOPHIE', 540, 330, ss(seg(t, HIT.sophie - .25, HIT.sophie)), DW, S5, 70); };
// 37.15–39.45: her four friends are long dead — four empty chairs
SC.TABLE = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.3, 1.0, 1.1, 540, 1000); dRoom(ctx, 1600); dTable(ctx, 1640, lt, 960);
  for (let i = 0; i < 4; i++) { const k = clamp((t - HIT.vier + .3 - i * .2) / .3); if (k > 0) dChair(ctx, 160 + i * 253, 1880, 1.05 * back(k), t > HIT.tot - .2 ? .45 : 1); } ctx.restore();
  tag(ctx, '4 FREUNDE', 540, 330, 1, S5, BLK, 66); if (!globalThis.NOTAG) stamp(ctx, 540, 1480, 'LÄNGST TOT', seg(t, HIT.tot - .15, HIT.tot + .25), -.06, 110, DW); };
// 39.45–42.15: Butler James plays all four (hops from chair to chair, a hat for each)
SC.PLAYS = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.7, 1.0, 1.06, 540, 900); dRoom(ctx, 1600); dTable(ctx, 1640, lt, 960); const i = Math.min(3, Math.floor(lt / .65)), HATS = ['bowler', 'pickel', 'top', 'cap'];
  for (let j = 0; j < 4; j++) dChair(ctx, 160 + j * 253, 1880, 1.05, .45); dB(ctx, { x: 160 + i * 253, y: feet(1.15, 760), s: 1.15, face: 'laugh', look: [0, 0], hat: HATS[i], capCol: '#3a3a3a' }); ctx.restore();
  tag(ctx, 'BUTLER JAMES', 540, 330, ss(seg(t, HIT.james - .3, HIT.james)), DW, S5, 66); tag(ctx, 'SPIELT ALLE 4', 540, 1480, ss(seg(t, HIT.alle - .2, HIT.alle + .1)), S5, BLK, 60); };
// 42.15–43.95: and drinks for each one
SC.DRINKS = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.8, 1.2, 1.38, 540, 640); dRoom(ctx, 1600); dB(ctx, { x: 540, y: feet(1.55, 650), s: 1.55, face: 'laugh', look: [0, -1], armF: { a1: -1.1, a2: -2.3 + .2 * Math.sin(lt * 6) }, handF: 'grip', prop: (c, [x, y]) => dGlass(c, x - 30, y - 40, .55, .2) }); ctx.restore();
  for (let k = 0; k < 4; k++) { const v = clamp((lt - k * .35) / .25); if (v > 0) dGlass(ctx, 210 + k * 220, 1460, .9 * back(v), .7); } tag(ctx, 'TRINKT FÜR JEDEN MIT', 540, 330, 1, DW, S5, 58); };
// 43.95–46.15: drunker with every course
SC.DRUNK = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.2, 1.0, 1.15, 540, 760); dRoom(ctx, 1600); dTable(ctx, 1640, lt, 960); const w = Math.sin(lt * 4) * (.08 + lt * .05);
  ctx.save(); ctx.translate(540, 1500); ctx.rotate(w); ctx.translate(-540, -1500); dB(ctx, { x: 540, y: feet(1.3, 700), s: 1.3, face: 'laugh', look: [0, 0], armF: { a1: -.5, a2: -1.3 }, handF: 'grip', prop: glassProp }); ctx.restore();
  for (let i = 0; i < 5; i++) { const a = lt * 3 + i * TAU / 5; shape(ctx, ellipse(540 + Math.cos(a) * 150, 480 + Math.sin(a) * 40, 14, 14, 8), { fill: '#f2d23a', line: 3, seed: 7480, grain: 0 }); } ctx.restore();
  tag(ctx, ['SUPPE', 'FISCH', 'HUHN', 'OBST'][Math.min(3, Math.floor(lt / .55))], 540, 330, 1, S5, BLK, 66); tag(ctx, 'IMMER BETRUNKENER', 540, 1480, ss(seg(t, HIT.betrunkener - .3, HIT.betrunkener)), DW, S5, 60); };
// 46.15–49.5: he trips over the tiger skin, again and again
SC.TIGER = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.35, 1.0, 1.1, 540, 1100); dRoom(ctx, 1600); dTiger(ctx, 480, 1740, 1.35); const ph = ((t - HIT.stolpert + .4) % 1.1 + 1.1) % 1.1, trip = ph < .5 ? Math.sin(ph / .5 * Math.PI) : 0;
  ctx.save(); ctx.translate(560, 1700); ctx.rotate(trip * .45); ctx.translate(-560, -1700); dB(ctx, { x: 420 + (lt * 40) % 120, y: feet(1.2, 760) - trip * 40, s: 1.2, face: trip > .2 ? 'surprised' : 'laugh', look: [1, 0], walk: lt * 1.5, armF: trip > .2 ? { a1: -.4, a2: -.8 } : REST_F, armB: trip > .2 ? { a1: Math.PI + .5, a2: Math.PI + .9 } : REST_B }); ctx.restore(); ctx.restore();
  tag(ctx, 'STOLPERT …', 540, 330, ss(seg(t, HIT.stolpert - .3, HIT.stolpert)), S5, BLK, 62); tag(ctx, 'ÜBER EIN TIGERFELL', 540, 1480, ss(seg(t, HIT.tigerfell - .3, HIT.tigerfell)), DW, S5, 60); };
// 49.5–50.85: 1972
SC.Y1972 = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.35, 1.0, 1.1, 540, 800); sepia(ctx, '#e8d4a6', SEP0); dCal(ctx, 540, 800, 'DANN …', '1972', seg(t, HIT.y1972 - .15, HIT.y1972 + .2), 1.2); ctx.restore(); };
// 50.85–54.35: the decision — only once a year
SC.ONCE = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.5, 1.0, 1.08, 540, 900); sepia(ctx, '#e8d4a6', SEP0); dTV(ctx, 540, 820, 1.2, tvButler(lt)); ctx.restore();
  tag(ctx, 'DIE ENTSCHEIDUNG', 540, 330, 1, S5, BLK, 62); tag(ctx, 'NUR 1× IM JAHR', 540, 1480, ss(seg(t, HIT.einmal - .2, HIT.einmal + .1)), DW, S5, 70); };
// 54.35–57.1: on New Year's Eve — fireworks, cult
SC.SILV = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.75, 1.1, 1.0, 540, 900); sky(ctx, '#2a3450', '#4a5478'); dFire(ctx, lt, 1, 6); town(ctx, 1500, 1.0, 45, 1); shape(ctx, rect(-80, 1500, W + 160, 500), { fill: '#3a3a44', line: 4, seed: 7490, grain: .4 }); ctx.restore();
  tag(ctx, 'SILVESTER · 31.12.', 540, 330, ss(seg(t, HIT.silvester - .3, HIT.silvester)), DW, S5, 64); if (!globalThis.NOTAG) stamp(ctx, 540, 1480, 'KULT!', seg(t, HIT.kult - .15, HIT.kult + .25), -.06, 150, '#f2d23a'); };
// 57.1–60.75: the most repeated show on German TV — a wall of TVs
SC.RECORD = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.65, 1.25, 1.0, 540, 900); sepia(ctx, '#e8d4a6', SEP0); const n = Math.min(9, 1 + Math.floor(lt * 3));
  for (let i = 0; i < n; i++) dTV(ctx, 210 + (i % 3) * 330, 520 + Math.floor(i / 3) * 420, .45, tvButler(lt, i)); ctx.restore();
  tag(ctx, 'SO OFT WIEDERHOLT WIE KEINE ANDERE', 540, 1650, ss(seg(t, HIT.wiederholt - .4, HIT.wiederholt)), DW, S5, 46); };
// 60.75–61.75: and the English?
SC.ENGLAND = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.0, 1.1, 1.25, 540, 700); sky(ctx, '#dfe2e4', '#f2ece0'); BRIT.forEach((b, i) => person(ctx, { ...b, x: 360 + i * 360, y: feet(1.35, 700), s: 1.35, face: 'surprised', look: [0, 0], ...P.shrug(ss(lt / .3)) })); ctx.restore();
  tag(ctx, 'UND DIE ENGLÄNDER?', 540, 1480, 1, S5, BLK, 64); };
// 61.75–66.6: only in 2018 does British TV show it in full for the first time
SC.Y2018 = (ctx, lt, t) => { ctx.save(); const tv = t > HIT.y2018 + 1.2; kenburns(ctx, lt, 4.85, 1.0, 1.1, 540, 900); sepia(ctx, '#e8d4a6', SEP0);
  if (!tv) dCal(ctx, 540, 800, 'ERST', '2018', seg(t, HIT.y2018 - .15, HIT.y2018 + .2), 1.2); else { dTV(ctx, 540, 800, 1.2, tvButler(lt)); } ctx.restore();
  if (tv) tag(ctx, 'IM BRITISCHEN FERNSEHEN', 540, 330, 1, S5, BLK, 54); if (!globalThis.NOTAG) stamp(ctx, 540, 1500, 'ZUM 1. MAL KOMPLETT', seg(t, HIT.komplett - .3, HIT.komplett + .1), -.05, 82, DW); };
// 66.6–70.0: an English joke that became famous only in Germany
SC.WITZ = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.4, 1.0, 1.1, 540, 900); sepia(ctx, '#ead8ae', SEP0); glowBurst(ctx, 540, 760, 650, 'rgba(255,215,140,.6)', 1); dCard(ctx, 540, 680, 1.05, 'ENGLAND', 'kaum bekannt', 1, BLK);
  dCard(ctx, 540, 1520, 1.15, 'DEUTSCHLAND', 'Kult', ss(seg(t, HIT.deutschland - .3, HIT.deutschland)), DW); ctx.restore(); tag(ctx, 'EIN ENGLISCHER WITZ', 540, 330, 1, S5, BLK, 60); };
// 70.0–71.95: and tonight it's on again
SC.TONIGHT = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.95, 1.0, 1.2, 540, 850); dRoom(ctx, 1600); dWindowNight(ctx, 640, 260, 360, 420, lt); dTV(ctx, 420, 850, .9, tvButler(lt)); ctx.restore();
  tag(ctx, 'HEUTE ABEND', 540, 1480, ss(seg(t, HIT.heute - .2, HIT.heute + .1)), DW, S5, 72); };
// 71.95–end: back to the butler; push in to his face = exactly the first frame (loop)
SC.END = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, SEC.END.dur, 1.0, 2.45, 540, FY); hookShot(ctx, lt); ctx.restore(); };

let CLOCK = 0;
const LIFT = .3, WASH = .9;
export function renderFilm(g, t) {
  CLOCK = t; const tt = Math.floor(t * 12 + 1e-6) / 12; setClock(tt);
  const sec = secAt(t), lt = Math.max(0, t - sec.t0);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#e6d8bc'; g.fillRect(0, 0, W, H);
  g.save(); SC[sec.name](g, lt, t); g.restore();
  const since = t - sec.t0; if (since < .1 && sec.t0 > 0 && sec.name !== 'END') { g.save(); g.fillStyle = S5; g.globalAlpha = .5 * (1 - since / .1); g.fillRect(0, 0, W, H); g.restore(); }
  engrave(g, t, { lift: LIFT, wash: WASH });
  for (const f of POST.splice(0)) f(g);
  chrome(g, t); karaoke(g, t);
  paperFinish(g, W, H, .7);
}

// brand: credibility tag (top left) + gold logo (top right), always on
function chrome(g, t) {
  if (t < 3 || t > DUR - 1.3) { g.save(); g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = '30px Slab'; g.lineWidth = 6; g.strokeStyle = BORDD; g.strokeText('ZEITREISE', 900, 186); g.fillStyle = GOLD; g.fillText('ZEITREISE', 900, 186); g.restore(); return; }
  g.save(); g.font = '600 26px Jost'; g.letterSpacing = '5px'; g.fillStyle = 'rgba(0,0,0,.45)'; const w = g.measureText('• ILLUSTRATIVE REKONSTRUKTION').width;
  g.fillRect(48, 168, w + 28, 46); g.fillStyle = PARCH; g.textBaseline = 'middle'; g.fillText('• ILLUSTRATIVE REKONSTRUKTION', 62, 192); g.restore();
  g.save(); g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = '30px Slab'; g.lineWidth = 6; g.strokeStyle = BORDD; g.strokeText('ZEITREISE', 900, 186); g.fillStyle = GOLD; g.fillText('ZEITREISE', 900, 186);
  g.font = '600 20px Jost'; g.letterSpacing = '6px'; g.fillStyle = PARCH; g.fillText('GESCHICHTE', 900, 216); g.restore();
}
// series band (0–1.2 s only, small — the big gold title lives ONLY on poster.jpg made by poster.py; rule of 2026-12-13:
// a 5-s title card on frame 0 read as an ad and viewers left at 4.7 s). Edit SERIES / FOLGE per video.
const SERIES = 'RÄTSEL & GEHEIMNISSE', FOLGE = 'FOLGE 2';
function cover(g, t) {
  if (t > 1.2 || globalThis.NOTAG) return; const a = 1 - ss((t - .9) / .3);
  g.save(); g.globalAlpha = a; g.translate(W / 2, 290); g.font = '600 26px Jost'; g.letterSpacing = '5px'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const s = SERIES + ' · ' + FOLGE, w = g.measureText(s).width; g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(-w / 2 - 20, -24, w + 40, 48); g.fillStyle = GOLDL; g.fillText(s, 0, 2); g.restore();
}
// karaoke captions: centred, current word white, coming words grey, keywords gold
const SUBY = 1130;
function karaoke(g, t) {
  if (globalThis.NOCAP) return;
  const c = CARDS.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const a = Math.min(c.t0 <= 0 ? 1 : ss((t - c.t0) / .06), 1 - ss((t - (c.t1 - .06)) / .06));
  const font = '800 84px Jost'; g.save(); g.font = font;
  // lines
  const lines = [[]]; let lw = 0; const sp = g.measureText(' ').width;
  for (const w of c.words) { const ww = g.measureText(w.w).width; if (lines[lines.length - 1].length && lw + sp + ww > 900) { lines.push([]); lw = 0; } lines[lines.length - 1].push({ ...w, ww }); lw += (lw ? sp : 0) + ww; }
  const lh = 100, y0 = SUBY - (lines.length - 1) * lh / 2;
  // soft dark band for legibility
  const bg = g.createLinearGradient(0, y0 - 150, 0, y0 + (lines.length - 1) * lh + 150); bg.addColorStop(0, 'rgba(0,0,0,0)'); bg.addColorStop(.35, 'rgba(0,0,0,.42)'); bg.addColorStop(.65, 'rgba(0,0,0,.42)'); bg.addColorStop(1, 'rgba(0,0,0,0)');
  g.globalAlpha = a; g.fillStyle = bg; g.fillRect(0, y0 - 150, W, (lines.length - 1) * lh + 300);
  g.textBaseline = 'middle'; g.lineJoin = 'round';
  lines.forEach((L, i) => { const tw = L.reduce((s, w) => s + w.ww, 0) + sp * (L.length - 1); let x = W / 2 - tw / 2; const y = y0 + i * lh;
    for (const w of L) { const said = t >= w.t, cur = said && !(L.concat(...lines).some(o => o.t > w.t && o.t <= t));
      const sc = cur ? 1 + .08 * (1 - ss((t - w.t) / .15)) : 1;
      g.save(); g.translate(x + w.ww / 2, y); g.scale(sc, sc);
      g.lineWidth = 14; g.strokeStyle = '#120a06'; g.strokeText(w.w, -w.ww / 2, 0);
      g.fillStyle = w.gold ? (said ? GOLD : '#a8854a') : (said ? '#FFFFFF' : '#9C9890'); g.fillText(w.w, -w.ww / 2, 0); g.restore(); x += w.ww + sp; } });
  g.restore();
}
// bordeaux theatre curtains: already half-open on frame 0 (the picture shows), fully open at 0.5 s
function curtains(g, t) {
  const k = t < .5 ? 1 - eo(t / .5) : 0; if (k <= 0) return; const w = 330 * k + 20;
  for (const d of [-1, 1]) { g.save(); const x0 = d < 0 ? 0 : W - w; const gr = g.createLinearGradient(x0, 0, x0 + w, 0);
    for (let i = 0; i <= 6; i++) gr.addColorStop(i / 6, i % 2 ? BORD : BORDD); g.fillStyle = gr; g.fillRect(x0, 0, w, H); g.restore(); }
}
export function cueAt(t) { const c = CARDS.find(c => t >= c.t0 && t < c.t1); return c ? { text: c.words.map(w => w.w).join(' ') } : null; }
export function events() { const ev = []; for (const k in SEC) ev.push({ t: SEC[k].t0, type: 'section', name: k }); for (const k in HIT) ev.push({ t: HIT[k], type: 'hit', name: k }); return ev.sort((a, b) => a.t - b.t); }
