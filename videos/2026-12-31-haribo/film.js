// Haribo, Bonn 1920 (Verrückte Ideen). r34: base script + loop ending, light engraving, no burst.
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
// ================================================================ Haribo sets (2026-12-31 12h). r34: base script + loop, light engraving, NO burst, accent = gold.
let RAF = 0;   // stamp() reads it (no burst any more)
const HG = '#D9A21B', HGD = '#8a620c', COPPER = '#c0703a', COPPERD = '#7e4420', BURLAP = '#c9a873', BURLAPD = '#8e7246';
const GB = ['#e8402a', '#f0a020', '#f2d23a', '#efe9d8', '#5ab43a'];   // gummy colours: red, orange, yellow, clear, green
const HANS = { coat: '#f0ebe0', coatD: '#c8bfab', legs: '#3a3530', hair: '#4a3220', skin: SKIN, buttons: '#8a7a62' };
const GERT = { coat: '#8a5a6a', coatD: '#5e3e4a', robe: true, hair: '#6a4a2a', longhair: '#6a4a2a', skin: SKIN };
const KID1 = { coat: '#5a7aa0', coatD: '#3a5a7a', legs: '#3a3a44', hair: '#c9a060', skin: SKIN, kid: true, collar: 'sailor' };
const KID2 = { coat: '#b85a4a', coatD: '#8a3a2e', robe: true, hair: '#6a4022', longhair: '#6a4022', skin: SKIN, kid: true };
const KID3 = { coat: '#7a8a4a', coatD: '#56643a', legs: '#4a3a2a', hat: 'cap', capCol: '#4a3a2a', hair: '#3a2416', skin: SKIN, kid: true };
// a gummy bear, feet at (x, y); s = 1 → ~300 px tall; arm 0 = down, 1 = up; sq = squash (1 = none)
function hBear(ctx, x, y, s = 1, col = GB[0], rot = 0, arm = .2, sq = 1, a = .94) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s / Math.sqrt(sq), s * sq); ctx.globalAlpha *= a;
  const dk = mix(col, '#2B2420', .35);
  for (const d of [-1, 1]) shape(ctx, ellipse(d * 40, -34, 34, 38, 16), { fill: col, line: 4, seed: 7000 + (d > 0), grain: .15 });
  for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 62, -150); ctx.rotate(d * (-.35 - arm * 2.2)); shape(ctx, ellipse(0, 40, 24, 46, 14), { fill: col, line: 4, seed: 7002, grain: .15 }); ctx.restore(); }
  shape(ctx, ellipse(0, -112, 74, 88, 26), { fill: col, line: 4.4, seed: 7003, grain: .15, shade: [{ pts: [[24, -210], [90, -210], [90, -20], [24, -20]], color: dk, alpha: .35 }] });
  for (const d of [-1, 1]) shape(ctx, ellipse(d * 46, -270, 22, 22, 12), { fill: col, line: 4, seed: 7004, grain: .15 });
  shape(ctx, ellipse(0, -226, 64, 58, 24), { fill: col, line: 4.4, seed: 7005, grain: .15, shade: [{ pts: [[24, -290], [80, -290], [80, -170], [24, -170]], color: dk, alpha: .3 }] });
  shape(ctx, ellipse(0, -208, 26, 18, 12), { fill: mix(col, '#ffffff', .35), line: 3, seed: 7006, grain: 0 });
  for (const d of [-1, 1]) shape(ctx, ellipse(d * 22, -240, 6, 7, 8), { fill: BLK, line: 0, grain: 0 });
  ctx.globalAlpha *= .55; shape(ctx, ellipse(-34, -128, 12, 36, 10), { fill: '#ffffff', line: 0, grain: 0 }); shape(ctx, ellipse(-26, -246, 9, 14, 8), { fill: '#ffffff', line: 0, grain: 0 }); ctx.restore(); }
// a brown dancing bear (the fairground bear of 1920): same shape, fur colour, red collar, opaque
function hFairBear(ctx, x, y, s, lt) { const w = Math.sin(lt * 6); hBear(ctx, x, y, s, '#7a5030', w * .12, .7 + .3 * w, 1, 1); ctx.save(); ctx.translate(x, y); ctx.rotate(w * .12); ctx.scale(s, s); shape(ctx, rrect(-56, -184, 112, 22, 10), { fill: '#b8322a', line: 3, seed: 7010, grain: .1 }); ctx.restore(); }
function hSack(ctx, x, y, s = 1, rot = 0, lbl = 'ZUCKER') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  shape(ctx, spline([[-150, 0], [-170, -160], [-130, -300], [-60, -340], [60, -340], [130, -300], [170, -160], [150, 0]], true, 8), { fill: BURLAP, line: 6, seed: 7020, grain: .5, shade: [{ pts: [[50, -340], [180, -340], [180, 0], [50, 0]], color: BURLAPD, alpha: .45 }] });
  shape(ctx, spline([[-70, -330], [-40, -400], [40, -400], [70, -330]], true, 6), { fill: BURLAP, line: 5, seed: 7021, grain: .5 }); shape(ctx, rrect(-70, -350, 140, 24, 10), { fill: '#8a6a42', line: 4, seed: 7022, grain: .2 });
  if (lbl) { ctx.save(); ctx.font = '62px Slab'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#4a3420'; ctx.fillText(lbl, 0, -160); ctx.restore(); } ctx.restore(); }
function hKessel(ctx, x, y, s = 1, lt = 0, syrup = 0, steam = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const d of [-1, 1]) shape(ctx, ellipse(d * 250, -10, 34, 24, 12), { fill: 'rgba(0,0,0,0)', line: 10, seed: 7030, grain: 0 });
  shape(ctx, spline([[-230, 0], [-215, 110], [-120, 190], [0, 210], [120, 190], [215, 110], [230, 0]], false, 10).concat([[230, 0]]), { fill: COPPER, line: 6, seed: 7031, grain: .3, shade: [{ pts: [[70, 0], [240, 0], [240, 220], [70, 220]], color: COPPERD, alpha: .45 }] });
  shape(ctx, ellipse(0, 0, 232, 52, 40), { fill: '#a85a2a', line: 6, seed: 7032, grain: .2 }); if (syrup > 0) shape(ctx, ellipse(0, 6, 200 * syrup, 40 * syrup, 36), { fill: HG, line: 3, seed: 7033, grain: .1 });
  ctx.globalAlpha *= .5; shape(ctx, ellipse(-120, 90, 18, 60, 10), { fill: '#f6d8a8', line: 0, grain: 0 }); ctx.globalAlpha *= 2;
  if (steam) for (let i = 0; i < 3; i++) ink(ctx, spline([[-90 + i * 90, -40], [-110 + i * 90, -130 - ((lt * 50 + i * 20) % 60)], [-80 + i * 90, -230]], false, 6), 6, { seed: 7034 + i, taper: true, color: '#d8d0c0' }); ctx.restore(); }
// sugar grains falling from (x0, y0) to (x1, y1)
function hStream(ctx, x0, y0, x1, y1, lt, k = 1) { if (k <= 0) return; for (let i = 0; i < 40; i++) { const ph = (lt * 1.6 + i / 40) % 1; const x = lerp(x0, x1, ph) + Math.sin(i * 7.1) * 18, y = lerp(y0, y1, ph * ph);
  shape(ctx, ellipse(x, y, 6, 6, 6), { fill: '#fbf7ee', line: 1.5, seed: 7040, grain: 0 }); } }
// kitchen backdrop: tiled wall, window, floor
function hKitchen(ctx, floor = 1560) { sepia(ctx, '#efe0bc', SEP0); for (let i = 0; i < 12; i++) ink(ctx, [[-80, 300 + i * 110], [1160, 300 + i * 110]], 2.5, { seed: 7050 + i, taper: false, color: '#c9b896' });
  shape(ctx, rect(700, 360, 300, 380), { fill: '#dce6e8', line: 7, seed: 7062, grain: .1 }); ink(ctx, [[850, 360], [850, 740]], 7, { seed: 7063, taper: false }); ink(ctx, [[700, 550], [1000, 550]], 7, { seed: 7064, taper: false });
  shape(ctx, rect(60, 520, 360, 22), { fill: '#8a6a42', line: 4, seed: 7065, grain: .3 }); for (let i = 0; i < 4; i++) shape(ctx, rrect(90 + i * 80, 430, 54, 90, 10), { fill: ['#c9b48a', '#b8c4c0', '#d8c49a', '#c0a080'][i], line: 4, seed: 7066 + i, grain: .2 });
  shape(ctx, rect(-80, floor, W + 160, H), { fill: '#a8865a', line: 5, seed: 7070, grain: .45 }); for (let i = 0; i < 8; i++) ink(ctx, [[i * 160 - 40, floor], [i * 160 - 200, H]], 3, { seed: 7071, taper: false, color: '#7a5e3e' }); }
function hSlab(ctx, x, base, s = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); for (const d of [-1, 1]) shape(ctx, rect(d * 160 - 14, -300, 28, 300), { fill: '#6a4a2e', line: 4, seed: 7080, grain: .3 });
  shape(ctx, rect(-220, -340, 440, 50), { fill: '#e8e6e0', line: 6, seed: 7081, grain: .2 }); for (let i = 0; i < 4; i++) ink(ctx, spline([[-200 + i * 110, -336], [-170 + i * 110, -316], [-150 + i * 110, -296]], false, 4), 3, { seed: 7082 + i, taper: true, color: '#9a9a96' }); ctx.restore(); }
function hStool(ctx, x, base, s = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); for (const d of [-1, 0, 1]) ink(ctx, [[d * 50, -220], [d * 80, 0]], 16, { seed: 7085, taper: false, color: '#6a4a2e' }); shape(ctx, ellipse(0, -230, 110, 30, 20), { fill: '#8a6a42', line: 5, seed: 7086, grain: .3 }); ctx.restore(); }
function hStove(ctx, x, base, s = 1, lt = 0) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); shape(ctx, rect(-200, -380, 400, 380), { fill: '#3e3a36', line: 6, seed: 7090, grain: .2 }); shape(ctx, rect(-210, -400, 420, 30), { fill: '#2a2624', line: 5, seed: 7091, grain: .1 });
  shape(ctx, rrect(-120, -260, 240, 150, 16), { fill: '#1e1a18', line: 5, seed: 7092, grain: .1 }); const f = .8 + .2 * Math.sin(lt * 12); shape(ctx, spline([[-90, -120], [-60, -200 * f], [-20, -150], [10, -230 * f], [40, -150], [80, -210 * f], [100, -120]], true, 6), { fill: '#f08a2a', line: 3, seed: 7093, grain: .1 });
  ink(ctx, [[150, -400], [150, -820]], 40, { seed: 7094, taper: false, color: '#3e3a36' }); ctx.restore(); }
function hPin(ctx, x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); shape(ctx, rrect(-170, -38, 340, 76, 34), { fill: '#d8b47a', line: 5, seed: 7095, grain: .35 }); for (const d of [-1, 1]) shape(ctx, rrect(d * 170 + (d > 0 ? 0 : -90), -16, 90, 32, 14), { fill: '#b8925a', line: 4, seed: 7096, grain: .3 }); ctx.restore(); }
function hBox(ctx, x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); shape(ctx, rect(-80, -70, 160, 70), { fill: '#c9a46a', line: 4, seed: 7097, grain: .35 }); ink(ctx, [[0, -70], [0, 0]], 3, { seed: 7098, taper: false, color: '#7a5e3e' }); ctx.restore(); }
// bicycle: wheels r 110, rear wheel at x-170, front at x+170; n boxes on the rear rack
function hBike(ctx, x, base, s = 1, wr = 0, n = 3) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  for (const wx of [-170, 170]) { ctx.save(); ctx.translate(wx, -110); shape(ctx, ellipse(0, 0, 110, 110, 30), { fill: 'rgba(0,0,0,0)', line: 10, seed: 7100, grain: 0 }); for (let i = 0; i < 6; i++) { const a = wr + i * Math.PI / 6; ink(ctx, [[Math.cos(a) * -100, Math.sin(a) * -100], [Math.cos(a) * 100, Math.sin(a) * 100]], 2.5, { seed: 7101, taper: false, color: '#4a4a4a' }); } ctx.restore(); }
  const fr = { seed: 7102, taper: false, color: '#2a3a4a' }; ink(ctx, [[-170, -110], [-20, -110], [-60, -300]], 10, fr); ink(ctx, [[-20, -110], [130, -290], [-60, -290], [-170, -110]], 10, fr); ink(ctx, [[130, -290], [170, -110]], 10, fr); ink(ctx, [[130, -290], [120, -350], [180, -350]], 10, fr);
  shape(ctx, rrect(-110, -316, 100, 26, 12), { fill: '#3a2a1c', line: 3, seed: 7103, grain: .1 }); ink(ctx, [[-250, -230], [-100, -230]], 8, fr); for (let i = 0; i < n; i++) hBox(ctx, -175, -232 - i * 70, 1, 0); ctx.restore(); }
function hTent(ctx, x, base, s = 1, c1 = '#b8322a', seed = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); for (let i = 0; i < 6; i++) shape(ctx, [[-240 + i * 80, 0], [-160 + i * 80, 0], [-160 + i * 80, -360], [-240 + i * 80, -360]], { fill: i % 2 ? '#f3eee2' : c1, line: 4, seed: 7110 + seed + i % 2, grain: .2 });
  shape(ctx, [[-280, -360], [280, -360], [0, -560]], { fill: c1, line: 5, seed: 7115 + seed, grain: .25 }); ink(ctx, [[0, -560], [0, -640]], 6, { seed: 7116, taper: false }); shape(ctx, [[0, -640], [70, -615], [0, -590]], { fill: HG, line: 3, seed: 7117, grain: .1 }); ctx.restore(); }
function hBunting(ctx, y, lt) { const pts = []; for (let i = 0; i <= 12; i++) pts.push([-80 + i * 110, y + Math.sin(i / 12 * Math.PI) * 60]); ink(ctx, pts, 3, { seed: 7120, taper: false, color: '#4a3a2a' });
  for (let i = 0; i < 12; i++) { const [a, b] = pts[i], sw = Math.sin(lt * 4 + i) * 6; shape(ctx, [[a + 20, b], [a + 90, b + 4], [a + 55 + sw, b + 70]], { fill: GB[i % 5], line: 3, seed: 7121 + i % 3, grain: .1 }); } }
function hCoin(ctx, x, y, r, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const p = back(clamp(k)); ctx.scale(p, p); shape(ctx, ellipse(0, 0, r, r, 40), { fill: '#c0703a', line: 7, seed: 7130, grain: .25, shade: [{ pts: [[r * .2, -r], [r, -r], [r, r], [r * .2, r]], color: COPPERD, alpha: .4 }] });
  shape(ctx, ellipse(0, 0, r * .84, r * .84, 36), { fill: 'rgba(0,0,0,0)', line: 4, seed: 7131, grain: 0 }); ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#4a2410'; ctx.font = `${Math.round(r * .9)}px Bebas`; ctx.fillText('1', 0, -r * .12); ctx.font = `${Math.round(r * .22)}px Slab`; ctx.fillText('PFENNIG', 0, r * .48); ctx.restore(); ctx.restore(); }
function hHouse(ctx, x, base, s = 1, seed = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); shape(ctx, rect(-200, -360, 400, 360), { fill: '#e2d2b0', line: 5, seed: 7140 + seed, grain: .35 }); shape(ctx, [[-240, -350], [240, -350], [0, -560]], { fill: '#9a5a3a', line: 5, seed: 7141 + seed, grain: .3 });
  shape(ctx, rect(-60, -200, 120, 200), { fill: '#6a4a2e', line: 5, seed: 7142, grain: .3 }); for (const d of [-1, 1]) shape(ctx, rect(d * 130 - 45, -290, 90, 90), { fill: '#f0d890', line: 4, seed: 7143, grain: .1 }); ctx.restore(); }
// letter tiles H A R I B O (drawn sharp, after the engraving). n = tiles shown, q = 1 → question marks, split 0..1 → gaps HA | RI | BO, hi = lit group (0, 1, 2) or -1
function hTiles(y, n, q, split, hi, s = 1, pop = 1) { POST.push(g => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const L = 'HARIBO', tw = 132 * s, gap = 14 * s, sg = 70 * s * split, total = 6 * tw + 5 * gap + 2 * sg; let x = 540 - total / 2;
  g.font = `${Math.round(150 * s)}px Bebas`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 6; i++) { if (i === 2 || i === 4) x += sg; if (i < n) { const grp = i >> 1, lit = grp === hi, k = i === n - 1 ? back(clamp(pop)) : 1; g.save(); g.translate(x + tw / 2, y); g.scale(k, k);
      g.fillStyle = lit ? HG : '#f3eee2'; g.strokeStyle = '#24211c'; g.lineWidth = 7; g.beginPath(); g.roundRect(-tw / 2, -tw * .62, tw, tw * 1.24, 16); g.fill(); g.stroke();
      g.fillStyle = q ? HGD : (lit ? '#24211c' : '#24211c'); g.fillText(q ? '?' : L[i], 0, 8 * s); g.restore(); } x += tw + gap; } g.restore(); }); }
// two-line calendar sheet (month band + big number)
function hCal(ctx, x, y, top, big, k, s = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const p = back(clamp(k)); ctx.scale(s * p, s * p); shape(ctx, rect(-230, -260, 460, 500), { fill: '#f3eee2', line: 6, seed: 7150, grain: .2 }); shape(ctx, rect(-230, -260, 460, 120), { fill: HGD, line: 6, seed: 7151, grain: .2 });
  for (const d of [-1, 1]) shape(ctx, rrect(d * 120 - 14, -290, 28, 70, 12), { fill: '#3a3a3a', line: 3, seed: 7152, grain: 0 }); ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f3eee2'; ctx.font = '70px Bebas'; ctx.fillText(top, 0, -196);
  ctx.fillStyle = '#24211c'; ctx.font = '230px Bebas'; ctx.fillText(big, 0, 40); ctx.restore(); ctx.restore(); }
function hBonn(ctx, base, lt = 0) { sky(ctx, '#e4e6e0', '#f6eedc'); town(ctx, base, 1.05, 21, 1); shape(ctx, rect(-80, base, W + 160, 260), { fill: '#8aa4b0', line: 4, seed: 7160, grain: .3 }); for (let i = 0; i < 6; i++) ink(ctx, [[(i * 190 + lt * 60) % 1300 - 120, base + 70 + (i % 3) * 60], [(i * 190 + lt * 60) % 1300 - 20, base + 70 + (i % 3) * 60]], 4, { seed: 7161, taper: false, color: '#e8f0f0' });
  shape(ctx, rect(-80, base + 260, W + 160, 600), { fill: '#9a8a6a', line: 4, seed: 7162, grain: .45 }); }
function hookTitle(ctx, t) { POST.push(g => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const L = ['EIN SACK ZUCKER.', 'EIN KUPFERKESSEL.', 'UND DARAUS: HARIBO.'], TT = [0, HIT.kessel - .05, HIT.daraus - .05];
  const n = TT.filter(x => t >= x).length; g.font = '104px Bebas'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = Math.max(...L.map(l => g.measureText(l).width)) + 80;
  g.fillStyle = 'rgba(243,238,226,.95)'; g.strokeStyle = '#24211c'; g.lineWidth = 7; g.beginPath(); g.roundRect(540 - w / 2, 300, w, 330, 22); g.fill(); g.stroke();
  for (let i = 0; i < n; i++) { const k = i === 0 ? 1 : back(clamp((t - TT[i]) / .18)); g.save(); g.translate(540, 368 + i * 100); g.scale(k, k); g.fillStyle = i === 2 ? HGD : '#24211c'; g.fillText(L[i], 0, 0); g.restore(); } g.restore(); }); }
const hH = (ctx, o) => person(ctx, { ...HANS, ...o });
// the hook / loop shot: Hans in his kitchen, sack on the floor, copper kettle on the stove. Same drawing at frame 0 and at the very end.
const FY = 830;
function hookShot(ctx, lt, face) { hKitchen(ctx, 1560); hStove(ctx, 880, 1560, .9, lt); hKessel(ctx, 880, 1180, .62, lt, 1, 1); hSack(ctx, 230, 1560, .9, -.05);
  glowBurst(ctx, 540, FY, 520, 'rgba(255,220,150,.45)', 1); hH(ctx, { x: 540, y: feet(1.55, FY), s: 1.55, face, look: [0, 0] }); }
// ================================================================ scenes
const SC = {};
// 0–1.5: Hans's face, big (close-up), the hook line slams in on top
SC.HOOK = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.5, 2.45, 2.7, 540, FY); hookShot(ctx, lt, 'surprised'); ctx.restore(); hookTitle(ctx, t); };
// 1.5–3.1: the copper kettle, sugar pouring in from the sack
SC.KESSEL = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.6, 1.25, 1.05, 540, 1300); hKitchen(ctx, 1700); hStove(ctx, 560, 1900, 1.1, lt); hKessel(ctx, 560, 1440, 1.05, lt, clamp(lt / 1.4), 1);
  hSack(ctx, 260 + 60 * ss(clamp(lt / .4)), 1060, .8, -2.1); hStream(ctx, 440, 900, 520, 1420, lt, 1); ctx.restore(); hookTitle(ctx, t); };
// 3.1–5.5: gummy bears burst out of the kettle
SC.HARIBO = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.4, 1.0, 1.12, 540, 1200); hKitchen(ctx, 1700); hStove(ctx, 560, 1900, 1.1, lt); hKessel(ctx, 560, 1440, 1.05, lt, 1, 0);
  for (let i = 0; i < 14; i++) { const k = clamp((lt - .2 - i * .06) / 1.4); if (k <= 0) continue; const ang = -Math.PI / 2 + (hash(i, 3) - .5) * 2.2, d = 900 * eo(k);
    hBear(ctx, 560 + Math.cos(ang) * d, 1400 + Math.sin(ang) * d * .9 + 600 * k * k, .55 + hash(i, 5) * .25, GB[i % 5], (hash(i, 7) - .5) * 4 * k, .5); } ctx.restore();
  hookTitle(ctx, t); if (!globalThis.NOTAG) stamp(ctx, 540, 1640, 'HARIBO', seg(t, HIT.haribo - .15, HIT.haribo + .25), -.06, 130, HGD); };
// 5.5–8.1: Bonn 1920, the Rhine
SC.BONN = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.6, 1.2, 1.0, 540, 1100); hBonn(ctx, 1300, lt); ctx.restore();
  tag(ctx, 'BONN', 540, 380, ss(seg(t, HIT.bonn - .15, HIT.bonn + .1)), HG, BLK, 80); if (!globalThis.NOTAG) stamp(ctx, 540, 1560, '1920', seg(t, HIT.y1920 - .1, HIT.y1920 + .3), -.06, 150, HGD); };
// 8.1–10.5: Hans Riegel, the young sweets cook
SC.HANS = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.4, 1.15, 1.3, 540, 700); hKitchen(ctx, 1600); glowBurst(ctx, 540, 640, 600, 'rgba(255,225,160,.5)', 1); hH(ctx, { x: 540, y: feet(1.55, 650), s: 1.55, face: 'smile', look: [0, 0], ...P.hold }); ctx.restore();
  tag(ctx, 'BONBONKOCHER', 540, 330, ss(seg(t, SEC.HANS.t0 + .3, SEC.HANS.t0 + .6)), S5, BLK, 58); tag(ctx, 'HANS RIEGEL', 540, 1480, ss(seg(t, HIT.hans - .2, HIT.hans + .1)), HG, BLK, 72); };
// 10.5–12.2: he risks everything — fast push-in, fist up
SC.ALLES = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.7, 1.0, 1.35, 540, 640); hKitchen(ctx, 1600); hH(ctx, { x: 540, y: feet(1.5, 680), s: 1.5, face: 'laugh', look: [0, 0], ...P.fist(lt * 2) }); ctx.restore();
  tag(ctx, 'ER WAGT ALLES', 540, 1480, ss(seg(t, HIT.alles - .3, HIT.alles)), HG, BLK, 72); };
// 12.2–14.45: the promise — what does the name mean? tiles flip in
SC.PROMISE = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.3, 1.0, 1.08, 540, 900); sepia(ctx, '#ead8ae', SEP0); glowBurst(ctx, 540, 760, 700, 'rgba(255,215,140,.5)', 1); ctx.restore();
  const n = Math.min(6, Math.floor(clamp((t - HIT.haribo2 + .3) / .9) * 6.99)); if (n > 0) hTiles(760, n, 0, 0, -1, 1, ((t - HIT.haribo2 + .3) / .9 * 6) % 1 * 2);
  tag(ctx, 'WAS BEDEUTET DER NAME?', 540, 1480, ss(seg(t, SEC.PROMISE.t0 + .2, SEC.PROMISE.t0 + .5)), S5, BLK, 58); };
// 14.45–16.45: letters turn into question marks, "AM ENDE" stamp
SC.TILES = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2, 1.08, 1.0, 540, 900); sepia(ctx, '#ead8ae', SEP0); glowBurst(ctx, 540, 760, 700, 'rgba(255,215,140,.5)', 1); ctx.restore();
  hTiles(760, 6, lt > .5 ? 1 : 0, 0, -1, 1, 1); if (!globalThis.NOTAG) stamp(ctx, 540, 1560, 'AM ENDE!', seg(t, HIT.ende - .15, HIT.ende + .25), -.08, 120, HGD); };
// 16.45–19.7: 13 December 1920 → the firm is founded
SC.DATE = (ctx, lt, t) => { ctx.save(); const f = t > HIT.firma - .3; kenburns(ctx, lt, 3.2, 1.0, 1.1, 540, 800); sepia(ctx, '#e8d4a6', SEP0); if (!f) hCal(ctx, 540, 760, 'DEZEMBER 1920', '13', seg(t, HIT.datum - .15, HIT.datum + .2), 1.15);
  else { paper(ctx, 540, 780, 620, 800, -.04, 3); ctx.save(); ctx.translate(540, 780); ctx.rotate(-.04); ctx.font = '62px Slab'; ctx.textAlign = 'center'; ctx.fillStyle = '#24211c'; ctx.fillText('FIRMA', 0, -260); ctx.font = '84px Bebas'; ctx.fillText('HANS RIEGEL', 0, -150); ctx.font = '44px Slab'; ctx.fillText('BONN', 0, -70);
    for (let j = 0; j < 6; j++) ink(ctx, [[-230, 10 + j * 50], [230 - (j % 3) * 60, 10 + j * 50]], 4, { seed: 7170 + j, taper: false, color: '#8a8070' }); ctx.restore(); } ctx.restore();
  if (f && !globalThis.NOTAG) stamp(ctx, 600, 1520, 'GEGRÜNDET', seg(t, HIT.firma - .1, HIT.firma + .3), -.1, 110, HGD); };
// 19.7–22.8: a little house in Kessenich, push in to the window
SC.KITCHEN = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.1, 1.0, 1.45, 540, 1100); sky(ctx, '#e4e6e0', '#f6eedc'); town(ctx, 1300, .8, 27, 1); shape(ctx, rect(-80, 1300, W + 160, 700), { fill: '#9a8a6a', line: 4, seed: 7175, grain: .45 }); hHouse(ctx, 540, 1500, 1.3, 2); ctx.restore();
  tag(ctx, 'EINE KLEINE KÜCHE', 540, 380, 1, S5, BLK, 58); tag(ctx, 'KESSENICH', 540, 1480, ss(seg(t, HIT.kessenich - .3, HIT.kessenich)), HG, BLK, 72); };
// 22.8–28.4: the kit, one item flies in per word
SC.GEAR = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 5.6, 1.05, 1.0, 540, 1100); hKitchen(ctx, 1600); const k = h => back(clamp((t - h + .25) / .3));
  if (t > HIT.marmor - .25) { ctx.save(); ctx.translate(320, 1600); const p = k(HIT.marmor); ctx.scale(p, p); hSlab(ctx, 0, 0, 1.0); ctx.restore(); }
  if (t > HIT.hocker - .25) { ctx.save(); ctx.translate(520, 1840); const p = k(HIT.hocker); ctx.scale(p, p); hStool(ctx, 0, 0, 1.0); ctx.restore(); }
  if (t > HIT.herd - .25) { ctx.save(); ctx.translate(800, 1600); const p = k(HIT.herd); ctx.scale(p, p); hStove(ctx, 0, 0, .95, lt); ctx.restore(); }
  if (t > HIT.walze - .25) hPin(ctx, 330, lerp(400, 1226, eo(clamp((t - HIT.walze + .25) / .35))), .9, -.1 + .1 * eo(clamp((t - HIT.walze + .25) / .35))); ctx.restore();
  const cur = t > HIT.walze - .3 ? 'EINE WALZE' : t > HIT.herd - .3 ? 'EIN HERD' : t > HIT.hocker - .3 ? 'EIN HOCKER' : t > HIT.marmor - .3 ? 'EINE MARMORPLATTE' : 'SEINE AUSRÜSTUNG?';
  tag(ctx, cur, 540, 380, 1, t > HIT.marmor - .3 ? HG : S5, BLK, 62); };
// 28.4–29.6: that's all — Hans shrugs among his four things
SC.NOMORE = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.2, 1.0, 1.08, 540, 900); hKitchen(ctx, 1600); hSlab(ctx, 220, 1600, .8); hStove(ctx, 880, 1600, .75, lt); hPin(ctx, 220, 1310, .7, -.1);
  hH(ctx, { x: 540, y: feet(1.3, 700), s: 1.3, face: 'smile', look: [0, 0], ...P.shrug(ss(lt / .4)) }); ctx.restore(); tag(ctx, 'MEHR NICHT.', 540, 380, 1, S5, BLK, 66); };
// 29.6–32.65: Gertrud, his wife, first employee
SC.GERTRUD = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3, 1.2, 1.35, 540, 640); hKitchen(ctx, 1600); glowBurst(ctx, 540, 640, 600, 'rgba(255,225,170,.5)', 1); person(ctx, { ...GERT, x: 540, y: feet(1.55, 650), s: 1.55, face: 'smile', look: [0, 0] }); ctx.restore();
  tag(ctx, 'GERTRUD', 540, 330, ss(seg(t, HIT.gertrud - .25, HIT.gertrud)), HG, BLK, 70); tag(ctx, 'ERSTE MITARBEITERIN', 540, 1480, ss(seg(t, HIT.erste - .2, HIT.erste + .1)), S5, BLK, 56); };
// 32.65–34.3: boxes drop onto the bicycle rack
SC.PACK = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.65, 1.3, 1.15, 540, 1300); sky(ctx, '#e4e6e0', '#f6eedc'); hHouse(ctx, 200, 1700, 1.3, 4); shape(ctx, rect(-80, 1700, W + 160, 300), { fill: '#9a8a6a', line: 4, seed: 7180, grain: .45 });
  const n = Math.min(3, Math.floor(lt / .4)); hBike(ctx, 600, 1700, 1.6, 0, n); if (n < 3) { const ph = (lt % .4) / .4; hBox(ctx, 600 - 175 * 1.6, lerp(700, 1700 - (232 + n * 70) * 1.6, ph * ph), 1.6, 0); } ctx.restore();
  tag(ctx, 'JEDEN TAG', 540, 380, 1, S5, BLK, 60); };
// 34.3–37.0: Gertrud rides through Bonn and delivers herself
SC.RIDE = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.7, 1.0, 1.06, 540, 1000); sky(ctx, '#e4e6e0', '#f6eedc'); ctx.save(); ctx.translate(-((lt * 260) % 600), 0); town(ctx, 1320, 1.0, 31, 1); ctx.translate(600, 0); town(ctx, 1320, 1.0, 31, 1); ctx.restore();
  shape(ctx, rect(-80, 1320, W + 160, 700), { fill: '#9a8a6a', line: 4, seed: 7181, grain: .45 }); for (let i = 0; i < 6; i++) ink(ctx, [[(i * 220 - lt * 500) % 1320 + 1320 * (i * 220 - lt * 500 < 0) - 100, 1560], [(i * 220 - lt * 500) % 1320 + 1320 * (i * 220 - lt * 500 < 0) - 20, 1560]], 6, { seed: 7182, taper: false, color: '#c9b896' });
  const bx = 540, base = 1530, bs = 1.3; hBike(ctx, bx, base, bs, -lt * 8, 3); person(ctx, { ...GERT, x: bx - 50 * bs, y: base - 100 * bs, s: .75 * bs, face: 'laugh', look: [1, 0], armF: { a1: -.1, a2: -.05 }, armB: { a1: -.2, a2: -.1 }, handF: 'grip', handB: 'grip' }); ctx.restore();
  tag(ctx, 'MIT DEM FAHRRAD', 540, 380, ss(seg(t, HIT.fahrrad - .3, HIT.fahrrad)), HG, BLK, 62); };
// 37.0–39.55: 1922
SC.Y1922 = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.5, 1.0, 1.1, 540, 800); sepia(ctx, '#e8d4a6', SEP0); const y = t < HIT.y1922 - .5 ? '1920' : t < HIT.y1922 - .25 ? '1921' : '1922';
  hCal(ctx, 540, 800, 'DANN …', y, 1, 1.2); ctx.restore(); };
// 39.55–42.4: fairgrounds with dancing bears
SC.FAIR = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.85, 1.0, 1.15, 540, 1100); sky(ctx, '#e4e6e0', '#f6eedc'); hTent(ctx, 200, 1350, 1.1, '#b8322a', 1); hTent(ctx, 900, 1300, .9, '#3a6a9a', 3); hBunting(ctx, 420, lt);
  shape(ctx, rect(-80, 1350, W + 160, 700), { fill: '#a8946a', line: 4, seed: 7185, grain: .45 }); hFairBear(ctx, 540, 1800, 1.75, lt); ctx.restore();
  tag(ctx, 'JAHRMARKT', 540, 1480, ss(seg(t, SEC.FAIR.t0 + .3, SEC.FAIR.t0 + .6)), S5, BLK, 62); tag(ctx, 'TANZENDE BÄREN', 540, 330, ss(seg(t, HIT.baeren - .3, HIT.baeren)), HG, BLK, 62); };
// 42.4–44.15: Hans gets the idea
SC.IDEA = (ctx, lt, t) => { ctx.save(); const i = t > HIT.idee - .2; kenburns(ctx, lt, 1.75, 1.2, 1.45, 540, 640); hKitchen(ctx, 1600); if (i) glowBurst(ctx, 540, 420, 500 * ss(clamp((t - HIT.idee + .2) / .3)), 'rgba(255,220,120,.8)', 1);
  hH(ctx, { x: 540, y: feet(1.55, 700), s: 1.55, face: i ? 'surprised' : 'neutral', look: [0, i ? -1 : 0], ...(i ? P.point : {}) }); ctx.restore(); tag(ctx, 'EINE IDEE!', 540, 1480, ss(seg(t, HIT.idee - .2, HIT.idee + .1)), HG, BLK, 72); };
// 44.15–46.35: a bear made of fruit gum
SC.GUMMY = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.2, 1.1, 1.0, 540, 900); sepia(ctx, '#f0dcae', SEP0); glowBurst(ctx, 540, 800, 700, 'rgba(255,210,120,.6)', 1); const k = back(clamp((t - HIT.fruchtgummi + .4) / .4));
  if (k > 0) hBear(ctx, 540, 1480, 2.6 * k, GB[0], 0, .25, 1, .95); ctx.restore(); tag(ctx, 'AUS FRUCHTGUMMI', 540, 330, ss(seg(t, HIT.fruchtgummi - .3, HIT.fruchtgummi)), HG, BLK, 64); };
// 46.35–48.3: the Tanzbär dances
SC.TANZ = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.95, 1.0, 1.1, 540, 900); sepia(ctx, '#f0dcae', SEP0); glowBurst(ctx, 540, 800, 700, 'rgba(255,210,120,.6)', 1);
  const b = Math.abs(Math.sin(lt * 7)); hBear(ctx, 540, 1480 - b * 90, 2.4, GB[0], Math.sin(lt * 7) * .18, .5 + .5 * Math.sin(lt * 14), 1 - .06 * (1 - b), .95); ctx.restore();
  tag(ctx, 'DER TANZBÄR', 540, 330, 1, HG, BLK, 76); if (!globalThis.NOTAG) stamp(ctx, 540, 1600, '1922', seg(t, HIT.geboren - .15, HIT.geboren + .25), -.06, 110, HGD); };
// 48.3–49.45: soft (squish) and sweet (sparkle)
SC.SOFT = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.15, 1.15, 1.3, 540, 1100); sepia(ctx, '#f0dcae', SEP0); const sq = 1 - .22 * Math.max(0, Math.sin(clamp(lt / .6) * Math.PI));
  hBear(ctx, 540, 1500, 2.4, GB[0], 0, .25, sq, .95); if (t > HIT.suess - .1) for (let i = 0; i < 6; i++) sparkle2(ctx, 300 + hash(i, 2) * 480, 700 + hash(i, 4) * 600, 90, 1 - clamp((t - HIT.suess) / .5)); ctx.restore();
  tag(ctx, t > HIT.suess - .15 ? 'SÜSS' : 'WEICH', 540, 330, 1, HG, BLK, 80); };
// 49.45–52.4: two bears for one pfennig
SC.PFENNIG = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.95, 1.0, 1.08, 540, 900); sepia(ctx, '#f0dcae', SEP0); hBear(ctx, 330, 900, 1.3, GB[0], -.1, .3); hBear(ctx, 750, 900, 1.3, GB[1], .1, .3);
  hCoin(ctx, 540, 1500, 220, (t - HIT.pfennig + .35) / .35); ctx.restore(); tag(ctx, '2 STÜCK', 540, 330, ss(seg(t, HIT.zwei - .2, HIT.zwei + .1)), HG, BLK, 70); };
// 52.4–53.9: the children love it
SC.KIDS = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.5, 1.0, 1.1, 540, 900); sky(ctx, '#e4e6e0', '#f6eedc'); town(ctx, 1350, .9, 35, 0); shape(ctx, rect(-80, 1350, W + 160, 700), { fill: '#9a8a6a', line: 4, seed: 7190, grain: .45 });
  [KID1, KID2, KID3].forEach((k, i) => person(ctx, { ...k, x: 220 + i * 320, y: feet(1.25, 780 + (i % 2) * 40), s: 1.25, face: 'laugh', look: [0, 0], ...P.cheer(.6 + .4 * Math.sin(lt * 9 + i)) })); ctx.restore();
  tag(ctx, 'DIE KINDER LIEBEN IHN', 540, 330, 1, HG, BLK, 58); };
// 53.9–56.8: from the kitchen to a factory
SC.FACTORY = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.9, 1.1, 1.0, 540, 1100); sky(ctx, '#e4e6e0', '#f6eedc'); shape(ctx, rect(-80, 1500, W + 160, 500), { fill: '#9a8a6a', line: 4, seed: 7191, grain: .45 });
  const f = t > HIT.fabrik - .35; if (!f) hHouse(ctx, 540, 1500, 1.2, 6); else { const k = back(clamp((t - HIT.fabrik + .35) / .4)); ctx.save(); ctx.translate(540, 1500); ctx.scale(k, k); factory(ctx, 0, 0, 1.6, 3); ctx.restore(); smoke(ctx, 640, 600, lt, k); } ctx.restore();
  tag(ctx, f ? 'EINE FABRIK' : 'DIE KLEINE KÜCHE', 540, 330, 1, f ? HG : S5, BLK, 64); };
// 56.8–59.7: a world company — bears circle the globe
SC.WORLD = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.9, 1.0, 1.1, 540, 860); sepia(ctx, '#e8d4a6', SEP0); globe(ctx, 540, 820, 330, lt);
  for (let i = 0; i < 8; i++) { const a = lt * 1.2 + i * TAU / 8; hBear(ctx, 540 + Math.cos(a) * 420, 900 + Math.sin(a) * 420, .45, GB[i % 5], Math.cos(a) * .3, .5); } ctx.restore();
  tag(ctx, 'WELTKONZERN', 540, 1480, ss(seg(t, HIT.welt - .3, HIT.welt)), HG, BLK, 72); };
// 59.7–63.25: 1960 — the bears get their famous name
SC.Y1960 = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.55, 1.0, 1.08, 540, 900); sepia(ctx, '#e8d4a6', SEP0); const b = t > HIT.y1960 + 1.4;
  if (!b) hCal(ctx, 540, 800, 'DAS JAHR', '1960', seg(t, HIT.y1960 - .15, HIT.y1960 + .2), 1.2); else { for (let i = 0; i < 5; i++) hBear(ctx, 140 + i * 200, 1000 + Math.abs(Math.sin(lt * 5 + i)) * -40, .9, GB[i], 0, .3); paper(ctx, 540, 1520, 760, 200, 0, 5); } ctx.restore();
  if (b) tag(ctx, 'IHR NAME?', 540, 330, 1, S5, BLK, 64); };
// 63.25–64.4: GOLDBÄREN
SC.GOLD = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.15, 1.08, 1.18, 540, 1100); sepia(ctx, '#f0dcae', SEP0); glowBurst(ctx, 540, 1200, 800, 'rgba(255,205,90,.7)', 1);
  for (let i = 0; i < 5; i++) hBear(ctx, 140 + i * 200, 1000 - Math.abs(Math.sin(lt * 8 + i)) * 120, .9, GB[i], 0, .9); ctx.restore();
  if (!globalThis.NOTAG) stamp(ctx, 540, 1520, 'GOLDBÄREN', seg(t, HIT.gold - .15, HIT.gold + .2), -.04, 140, HGD); };
// 64.4–67.25: billions — a rain of bears + a counter
SC.MILLI = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.85, 1.0, 1.1, 540, 900); sepia(ctx, '#f0dcae', SEP0);
  for (let i = 0; i < 26; i++) { const ph = (lt * .55 + hash(i, 9)) % 1; hBear(ctx, 40 + hash(i, 11) * 1000, -200 + ph * 2300, .45 + hash(i, 13) * .3, GB[i % 5], (hash(i, 15) - .5) * 2 + lt * (hash(i, 17) - .5) * 3, .5); } ctx.restore();
  const k = clamp((t - SEC.MILLI.t0) / 1.6); const num = Math.floor(Math.pow(10, 3 + 7 * k)).toLocaleString('de-DE'); tag(ctx, t > HIT.milliarden - .2 ? 'MILLIARDEN' : num, 540, 380, 1, HG, BLK, 84); };
// 67.25–68.75: and the name Haribo?
SC.NAME = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.5, 1.1, 1.0, 540, 900); sepia(ctx, '#ead8ae', SEP0); glowBurst(ctx, 540, 760, 700, 'rgba(255,215,140,.5)', 1); ctx.restore();
  hTiles(760, 6, 0, 0, -1, 1, 1); tag(ctx, 'UND DER NAME?', 540, 1480, 1, S5, BLK, 64); };
// 68.75–70.7: three syllables — the word splits
SC.SILBEN = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.95, 1.0, 1.06, 540, 900); sepia(ctx, '#ead8ae', SEP0); glowBurst(ctx, 540, 760, 700, 'rgba(255,215,140,.5)', 1); ctx.restore();
  hTiles(760, 6, 0, eo(clamp((t - HIT.silben + .5) / .4)), -1, 1, 1); tag(ctx, '3 SILBEN', 540, 1480, ss(seg(t, HIT.silben - .3, HIT.silben)), HG, BLK, 72); };
// 70.7–72.2: HA = Hans (his face above the tiles)
SC.HA = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.5, 1.15, 1.25, 540, 620); hKitchen(ctx, 1600); glowBurst(ctx, 540, 600, 520, 'rgba(255,225,160,.5)', 1); hH(ctx, { x: 540, y: feet(1.5, 610), s: 1.5, face: 'smile', look: [0, 0] }); ctx.restore();
  hTiles(1450, 6, 0, 1, 0, .82, 1); tag(ctx, 'HA = HANS', 540, 300, 1, HG, BLK, 66); };
// 72.2–73.7: RI = Riegel (his brass name plate)
SC.RI = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.5, 1.2, 1.05, 540, 700); hKitchen(ctx, 1600); ctx.restore(); ctx.save(); ctx.translate(540, 720); const p = back(clamp(lt / .3)); ctx.scale(p, p);
  shape(ctx, rrect(-380, -150, 760, 300, 26), { fill: '#c9a040', line: 7, seed: 7195, grain: .2 }); shape(ctx, rrect(-350, -122, 700, 244, 18), { fill: 'rgba(0,0,0,0)', line: 4, seed: 7196, grain: 0 }); ctx.restore();
  POST.push(g => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(540, 720); const p = back(clamp(lt / .3)); g.scale(p, p); g.font = '150px Bebas'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3a2410'; g.fillText('H. RIEGEL', 0, 10); g.restore(); });
  hTiles(1450, 6, 0, 1, 1, .82, 1); tag(ctx, 'RI = RIEGEL', 540, 300, 1, HG, BLK, 66); };
// 73.7–75.05: BO = Bonn
SC.BO = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.35, 1.1, 1.0, 540, 1000); hBonn(ctx, 1150, lt); ctx.restore(); hTiles(1450, 6, 0, 1, 2, .82, 1); tag(ctx, 'BO = BONN', 540, 300, 1, HG, BLK, 66); };
// 75.05–end: back into the kitchen; the camera pushes in to Hans's face = exactly the first frame (loop)
SC.END = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, SEC.END.dur, 1.0, 2.45, 540, FY); hookShot(ctx, lt, t > HIT.war - .5 ? 'surprised' : 'smile'); ctx.restore(); };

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
