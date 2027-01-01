// Tunnel 57, Berlin 1964. r34: base script + loop ending, light engraving, no burst.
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
// ================================================================ Tunnel 57 sets (2027-01-01 18h). r34: base script + loop, light engraving, NO burst, accent = lamp orange.
let RAF = 0;   // stamp() reads it (no burst any more)
const TO = '#D8782A', TOD = '#8a4a1a', EARTH = '#9a7a56', EARTHD = '#7a5c3e';
const FUCHS = { coat: '#5a6a7a', coatD: '#3a4a5a', legs: '#3a3a44', hair: '#3a2a1c', skin: SKIN };
const DIGGER = { coat: '#8a7a62', coatD: '#5e523e', legs: '#4a4038', hair: '#5a4030', skin: SKIN };
const FLEE = { coat: '#7a4a5a', coatD: '#54323e', robe: true, hair: '#6a4028', longhair: '#6a4028', skin: SKIN };
const GRENZ = { coat: '#6a7a5a', coatD: '#4a5a3e', legs: '#4a5a3e', hat: 'helmet', capCol: '#4a5a3e', hair: '#6a4a2a', skin: SKIN, belt: '#3a2a1c', buttons: '#c9b060' };
const HELFER = { coat: '#4a4a52', coatD: '#2e2e34', legs: '#2a2a30', hair: '#8a8a8a', skin: SKIN };
function tOut(ctx, x, base, s = 1, open = 1, inside = null) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  shape(ctx, rect(-230, -760, 460, 760), { fill: '#8a6a44', line: 7, seed: 8100, grain: .45 }); for (let i = 1; i < 5; i++) ink(ctx, [[-230 + i * 92, -760], [-230 + i * 92, 0]], 3, { seed: 8101 + i, taper: false, color: '#5e4a30' });
  shape(ctx, [[-280, -740], [280, -740], [250, -840], [-250, -840]], { fill: '#6a5034', line: 6, seed: 8106, grain: .4 }); shape(ctx, rect(-180, -690, 360, 690), { fill: '#2e2620', line: 5, seed: 8107, grain: .1 });
  if (inside) inside(ctx); ctx.save(); ctx.translate(180, 0); ctx.scale(Math.cos(open * 1.25), 1); shape(ctx, rect(-360, -690, 360, 690), { fill: '#a0804e', line: 6, seed: 8108, grain: .4 });
  shape(ctx, spline([[-180, -560], [-205, -590], [-180, -600], [-155, -590]], true, 8), { fill: '#2e2620', line: 3, seed: 8109, grain: 0 }); ctx.restore(); ctx.restore(); }
function tSection(ctx, surf = 760, tunY = 1380, prog = 1, wall = 1) { sky(ctx, '#dfe4e0', '#f0e8d6'); shape(ctx, rect(-80, surf, W + 160, H), { fill: EARTH, line: 5, seed: 8110, grain: .5 });
  for (let i = 0; i < 4; i++) ink(ctx, [[-80, surf + 180 + i * 240], [1160, surf + 200 + i * 240]], 3, { seed: 8111 + i, taper: false, color: EARTHD });
  for (let i = 0; i < 30; i++) shape(ctx, ellipse(hash(i, 3) * 1080, surf + 60 + hash(i, 5) * 1100, 14, 9, 8), { fill: '#b8a07a', line: 2, seed: 8120, grain: 0 });
  shape(ctx, rect(120, surf - 180, 180, 180), { fill: '#d8c8a8', line: 4, seed: 8121, grain: .3 }); shape(ctx, rect(150, surf, 60, tunY - surf + 60), { fill: '#3a2e24', line: 4, seed: 8122, grain: .1 });
  const x1 = lerp(150, 900, prog); shape(ctx, rect(150, tunY - 40, x1 - 150, 100), { fill: '#3a2e24', line: 4, seed: 8123, grain: .1 }); if (prog >= 1) shape(ctx, rect(850, surf, 50, tunY - surf), { fill: '#3a2e24', line: 4, seed: 8124, grain: .1 });
  if (wall) { shape(ctx, rect(500, surf - 330, 90, 330), { fill: '#c8c4bc', line: 6, seed: 8125, grain: .3 }); for (let i = 0; i < 3; i++) shape(ctx, rect(470 + i * 60, surf - 380, 40, 60), { fill: 'rgba(0,0,0,0)', line: 3, seed: 8126, grain: 0 }); }
  if (prog >= 1) { ctx.save(); ctx.translate(875, surf); ctx.scale(.28, .28); tOut(ctx, 0, 0, 1, 0); ctx.restore(); }
  ctx.save(); ctx.font = '46px Slab'; ctx.fillStyle = '#24211c'; ctx.textAlign = 'center'; ctx.fillText('WEST', 210, surf - 220); ctx.fillText('OST', 875, surf - 260); ctx.restore(); }
function tCrawler(ctx, x, y, s = 1, col = '#7a4a5a', ph = 0, dir = -1) { ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); const a = Math.sin(ph * TAU) * .35;
  for (const [dx, k] of [[-60, 1], [60, -1]]) { ink(ctx, [[dx, 0], [dx + 20 * Math.sin(a * k), 70]], 22, { seed: 8130, taper: false, color: '#3a3a44' }); }
  shape(ctx, ellipse(0, -10, 110, 48, 20), { fill: col, line: 5, seed: 8131, grain: .3 }); ink(ctx, [[90, -10], [120 + 30 * Math.sin(a), 70]], 20, { seed: 8132, taper: false, color: col });
  shape(ctx, ellipse(150, -30, 44, 44, 16), { fill: SKIN, line: 5, seed: 8133, grain: .1 }); shape(ctx, ellipse(150, -56, 44, 22, 12), { fill: '#5a4030', line: 3, seed: 8134, grain: .1 }); shape(ctx, ellipse(166, -30, 5, 6, 6), { fill: '#1a1a1a', line: 0, grain: 0 }); ctx.restore(); }
function tTube(ctx, top = 700, h = 520) { ctx.fillStyle = EARTHD; ctx.fillRect(-80, -80, W + 160, H + 160); for (let i = 0; i < 40; i++) shape(ctx, ellipse(hash(i, 2) * 1080, hash(i, 4) * 1920, 30, 18, 8), { fill: EARTH, line: 2, seed: 8140, grain: .3 });
  shape(ctx, rect(-80, top, W + 160, h), { fill: '#6a5644', line: 7, seed: 8141, grain: .3 }); for (let i = 0; i < 6; i++) ink(ctx, [[i * 220, top], [i * 220, top + h]], 10, { seed: 8142 + i, taper: false, color: '#8a6a44' }); ink(ctx, [[-80, top + 14], [1160, top + 14]], 10, { seed: 8149, taper: false, color: '#8a6a44' }); }
function tBakery(ctx, x, base, s = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); shape(ctx, rect(-380, -900, 760, 900), { fill: '#d8c8a8', line: 6, seed: 8150, grain: .35 }); for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) shape(ctx, rect(-300 + c * 220, -820 + r * 220, 140, 150), { fill: '#6a7a8a', line: 4, seed: 8151, grain: .1 });
  shape(ctx, rect(-340, -360, 680, 90), { fill: TO, line: 5, seed: 8152, grain: .2 }); ctx.save(); ctx.font = '70px Slab'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f3eee2'; ctx.fillText('BÄCKEREI', 0, -314); ctx.restore();
  shape(ctx, rect(-300, -240, 260, 240), { fill: '#8aa0b0', line: 5, seed: 8153, grain: .1 }); shape(ctx, rect(60, -260, 200, 260), { fill: '#6a4a2e', line: 5, seed: 8154, grain: .2 }); ink(ctx, [[-300, -240], [-40, 0]], 4, { seed: 8155, taper: false }); ink(ctx, [[-40, -240], [-300, 0]], 4, { seed: 8156, taper: false }); ctx.restore(); }
function tShovel(ctx, x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ink(ctx, [[0, -260], [0, 120]], 16, { seed: 8160, taper: false, color: '#8a6a3e' }); shape(ctx, spline([[-70, 110], [70, 110], [60, 240], [0, 280], [-60, 240]], true, 8), { fill: '#8a8a8a', line: 5, seed: 8161, grain: .2 }); ctx.restore(); }
function tBucket(ctx, x, y, s = 1, full = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, [[-90, -100], [90, -100], [70, 100], [-70, 100]], { fill: '#8a8a8a', line: 5, seed: 8165, grain: .2 }); if (full) shape(ctx, ellipse(0, -100, 90, 30, 16), { fill: EARTH, line: 4, seed: 8166, grain: .4 }); ink(ctx, spline([[-90, -100], [0, -200], [90, -100]], false, 8), 5, { seed: 8167, taper: false }); ctx.restore(); }
function tFile(ctx, x, y, s = 1, open = 0, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); shape(ctx, rect(-260, -340, 520, 680), { fill: '#c8b48a', line: 6, seed: 8170, grain: .3 });
  ctx.save(); ctx.font = '64px Bebas'; ctx.textAlign = 'center'; ctx.fillStyle = '#24211c'; ctx.fillText('MINISTERIUM FÜR', 0, -200); ctx.fillText('STAATSSICHERHEIT', 0, -130); ctx.restore(); shape(ctx, rect(-180, -60, 360, 110), { fill: 'rgba(0,0,0,0)', line: 6, seed: 8171, grain: 0 });
  ctx.save(); ctx.font = '80px Bebas'; ctx.textAlign = 'center'; ctx.fillStyle = '#a82a2a'; ctx.fillText('GEHEIM', 0, 24); ctx.restore();
  if (open > 0) { ctx.save(); ctx.translate(0, 0); ctx.scale(1, 1); shape(ctx, rect(-230 + 40 * open, -300 - 40 * open, 480, 640), { fill: '#f3eee2', line: 5, seed: 8172, grain: .2 }); for (let i = 0; i < 12; i++) ink(ctx, [[-180 + 40 * open, -220 - 40 * open + i * 44], [180 + 40 * open - (i % 3) * 60, -220 - 40 * open + i * 44]], 5, { seed: 8173 + i, taper: false, color: '#6a6a6a' }); ctx.restore(); } ctx.restore(); }
function tCandle(ctx, x, y, s = 1, lt = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, rect(-40, -200, 80, 200), { fill: '#f3eee2', line: 5, seed: 8180, grain: .1 }); glowBurst(ctx, 0, -250, 240, 'rgba(255,200,120,.5)', .8 + .2 * Math.sin(lt * 20));
  shape(ctx, spline([[0, -300 + 6 * Math.sin(lt * 14)], [24, -240], [0, -214], [-24, -240]], true, 8), { fill: '#f0b040', line: 3, seed: 8181, grain: 0 }); ctx.restore(); }
function tGun(ctx, x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); shape(ctx, rect(-120, -16, 200, 32), { fill: '#3a3a3a', line: 4, seed: 8190, grain: .1 }); shape(ctx, rect(60, -10, 110, 20), { fill: '#2a2a2a', line: 3, seed: 8191, grain: 0 });
  shape(ctx, [[-120, -16], [-200, -30], [-200, 30], [-120, 16]], { fill: '#6a4a2a', line: 4, seed: 8192, grain: .2 }); shape(ctx, spline([[-10, 16], [10, 90], [40, 86], [30, 16]], true, 6), { fill: '#3a3a3a', line: 3, seed: 8193, grain: 0 }); ctx.restore(); }
function tMoon(ctx, x, y, r) { glowBurst(ctx, x, y, r * 3, 'rgba(240,235,200,.35)', 1); shape(ctx, ellipse(x, y, r, r, 30), { fill: '#f0ead0', line: 5, seed: 8195, grain: .1 }); }
function tNight(ctx) { sky(ctx, '#243048', '#3a4662'); for (let i = 0; i < 30; i++) shape(ctx, ellipse(hash(i, 9) * 1080, hash(i, 11) * 900, 4, 4, 6), { fill: '#f0ead0', line: 0, grain: 0 }); }
function tCourt(ctx, lt) { tNight(ctx); shape(ctx, rect(-80, 160, 360, 1400), { fill: '#6a6258', line: 6, seed: 8200, grain: .35 }); shape(ctx, rect(800, 160, 360, 1400), { fill: '#6a6258', line: 6, seed: 8201, grain: .35 });
  for (let r = 0; r < 5; r++) { shape(ctx, rect(40, 240 + r * 240, 120, 150), { fill: r === 2 ? '#e8c070' : '#2a3040', line: 4, seed: 8202, grain: .1 }); shape(ctx, rect(920, 240 + r * 240, 120, 150), { fill: '#2a3040', line: 4, seed: 8203, grain: .1 }); }
  shape(ctx, rect(-80, 1560, W + 160, H), { fill: '#5a5248', line: 5, seed: 8204, grain: .45 }); }
function tDigits(str, y, size = 300, col = '#24211c') { POST.push(g => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = `${size}px Bebas`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = '#f3eee2'; g.strokeText(str, 540, y); g.fillStyle = col; g.fillText(str, 540, y); g.restore(); }); }
function tCal(ctx, x, y, top, big, k, s = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); const p = back(clamp(k)); ctx.scale(s * p, s * p); shape(ctx, rect(-230, -260, 460, 500), { fill: '#f3eee2', line: 6, seed: 8210, grain: .2 }); shape(ctx, rect(-230, -260, 460, 120), { fill: TO, line: 6, seed: 8211, grain: .2 });
  for (const d of [-1, 1]) shape(ctx, rrect(d * 120 - 14, -290, 28, 70, 12), { fill: '#3a3a3a', line: 3, seed: 8212, grain: 0 }); ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f3eee2'; ctx.font = '70px Bebas'; ctx.fillText(top, 0, -196);
  ctx.fillStyle = '#24211c'; ctx.font = `${big.length > 4 ? 150 : 210}px Bebas`; ctx.fillText(big, 0, 40); ctx.restore(); ctx.restore(); }
function tWall(ctx, base, x0 = -80, x1 = 1160) { shape(ctx, rect(x0, base - 420, x1 - x0, 420), { fill: '#c8c4bc', line: 6, seed: 8220, grain: .35 }); for (let x = x0; x < x1; x += 160) ink(ctx, [[x, base - 420], [x, base]], 3, { seed: 8221, taper: false, color: '#9a968e' });
  shape(ctx, rect(x0, base - 450, x1 - x0, 40), { fill: '#a8a49c', line: 5, seed: 8222, grain: .3 }); }
function tPoster(ctx, x, y, s = 1, k = 1) { ctx.save(); ctx.translate(x, y); const p = back(clamp(k)); ctx.scale(s * p, s * p); shape(ctx, rect(-300, -420, 600, 840), { fill: '#b83a2e', line: 7, seed: 8230, grain: .3 }); shape(ctx, rect(-240, -340, 480, 480), { fill: '#e8d8b8', line: 5, seed: 8231, grain: .2 });
  ctx.save(); ctx.beginPath(); ctx.rect(-240, -340, 480, 480); ctx.clip(); person(ctx, { ...GRENZ, x: 0, y: feet(.9, -140), s: .9, face: 'neutral', look: [0, 0] }); ctx.restore();
  ctx.save(); ctx.font = '96px Bebas'; ctx.textAlign = 'center'; ctx.fillStyle = '#f3eee2'; ctx.fillText('HELD', 0, 280); ctx.font = '40px Slab'; ctx.fillText('DER GRENZE', 0, 340); ctx.restore(); ctx.restore(); }
function hookTitle(ctx, t) { POST.push(g => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const L = ['DURCH EIN KLO', 'IN DIE FREIHEIT.', 'KEIN WITZ.'], TT = [0, .8, HIT.witz - .45];
  const n = TT.filter(x => t >= x).length; g.font = '112px Bebas'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = Math.max(...L.map(l => g.measureText(l).width)) + 80;
  g.fillStyle = 'rgba(243,238,226,.95)'; g.strokeStyle = '#24211c'; g.lineWidth = 7; g.beginPath(); g.roundRect(540 - w / 2, 300, w, 320, 22); g.fill(); g.stroke();
  for (let i = 0; i < n; i++) { const k = i === 0 ? 1 : back(clamp((t - TT[i]) / .18)); g.save(); g.translate(540, 362 + i * 98); g.scale(k, k); g.fillStyle = i === 1 ? TO : '#24211c'; g.fillText(L[i], 0, 0); g.restore(); } g.restore(); }); }
// the hook / loop shot: a young woman at night in the doorway of an old outhouse, lit from below by the tunnel — wide-eyed. Same drawing at frame 0 and at the very end.
const FY = 830;
function hookShot(ctx, lt) { tCourt(ctx, lt); tOut(ctx, 540, 1700, 1.45, .95, c => { glowBurst(c, 0, -200, 420, 'rgba(255,180,90,.6)', .9 + .1 * Math.sin(lt * 20)); shape(c, ellipse(0, -60, 130, 40, 20), { fill: '#120e0a', line: 4, seed: 8240, grain: 0 }); });
  person(ctx, { ...FLEE, x: 540, y: feet(1.55, FY), s: 1.55, face: 'surprised', look: [0, 0], armF: { a1: .5, a2: -1.2 }, armB: { a1: 1.9, a2: 2.7 }, handF: 'open', handB: 'open' }); }
// ================================================================ scenes
const SC = {};
SC.HOOK = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.15, 2.45, 2.7, 540, FY); hookShot(ctx, lt); ctx.restore(); hookTitle(ctx, t); };
// 2.15–3.6: "Kein Witz" — the outhouse from a little further back, the door swings
SC.WITZ = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.45, 1.35, 1.2, 540, 1000); tCourt(ctx, lt); tOut(ctx, 540, 1640, 1.15, .95 * ss(clamp(lt / .6)) + .05 * Math.sin(lt * 8), c => glowBurst(c, 0, -200, 420, 'rgba(255,180,90,.6)', 1)); ctx.restore(); hookTitle(ctx, t); };
// 3.6–6.85: Berlin, October 1964
SC.BERLIN = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.25, 1.0, 1.1, 540, 900); sky(ctx, '#dfe4e0', '#f0e8d6'); town(ctx, 1500, 1.1, 57, 1); tWall(ctx, 1700); ctx.restore();
  tag(ctx, 'BERLIN', 540, 330, ss(seg(t, HIT.berlin - .3, HIT.berlin)), TO, S5, 76); tCal(ctx, 540, 900, 'OKTOBER', '1964', seg(t, HIT.y1964 - .2, HIT.y1964 + .15), 1.0); };
// 6.85–8.8: 57 people — counter
SC.PEOPLE = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.95, 1.05, 1.15, 540, 900); sepia(ctx, '#ead8ae', SEP0); glowBurst(ctx, 540, 820, 650, 'rgba(255,200,130,.55)', 1);
  for (let i = 0; i < 19; i++) { const k = clamp((lt - i * .05) / .3); if (k > 0) { const x = 90 + (i % 10) * 100, y = 1560 + Math.floor(i / 10) * 140; shape(ctx, ellipse(x, y - 60, 30 * k, 30 * k, 12), { fill: SKIN, line: 3, seed: 8250 + i, grain: 0 }); shape(ctx, rrect(x - 36 * k, y - 26, 72 * k, 100 * k, 26), { fill: ['#7a4a5a', '#5a6a7a', '#8a7a62', '#4a6a5a'][i % 4], line: 3, seed: 8270 + i, grain: .1 }); } } ctx.restore();
  tDigits(String(Math.round(57 * eo(clamp((t - HIT.n57 + .3) / .9)))), 820, 420, TOD); tag(ctx, 'MENSCHEN', 540, 1480, ss(seg(t, HIT.n57 + .5, HIT.n57 + .8)), TO, S5, 70); };
// 8.8–10.45: under the wall — cross-section, tunnel draws
SC.WALL = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.65, 1.0, 1.08, 540, 1000); tSection(ctx, 760, 1380, clamp(lt / 1.2), 1); ctx.restore(); tag(ctx, 'UNTER DER MAUER', 540, 330, ss(seg(t, HIT.mauer - .3, HIT.mauer)), TO, S5, 64); };
// 10.45–14.6: the promise — the lie that follows
SC.PROMISE = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 4.15, 1.0, 1.12, 540, 900); sepia(ctx, '#ead8ae', SEP0); tFile(ctx, 540, 860, 1.2, 0, Math.sin(lt * 1.5) * .04); ctx.restore();
  if (!globalThis.NOTAG) { stamp(ctx, 540, 1500, 'DIE LÜGE', seg(t, HIT.luege - .15, HIT.luege + .25), -.08, 120, '#a82a2a'); stamp(ctx, 540, 330, 'AM ENDE!', seg(t, HIT.ende - .15, HIT.ende + .25), .05, 100, TOD); } };
// 14.6–16.55: West Berlin, an old bakery
SC.WEST = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.95, 1.15, 1.0, 540, 1000); sky(ctx, '#dfe4e0', '#f0e8d6'); tBakery(ctx, 540, 1620, 1.15); shape(ctx, rect(-80, 1620, W + 160, 400), { fill: '#9a968e', line: 4, seed: 8300, grain: .4 }); ctx.restore();
  tag(ctx, 'WEST-BERLIN', 540, 330, 1, TO, S5, 72); };
// 16.55–18.8: in the cellar
SC.CELLAR = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.25, 1.0, 1.12, 540, 1000); cellar(ctx); lamp(ctx, 540, 520, lt, 1); shape(ctx, ellipse(540, 1560, 260, 70, 30), { fill: '#24180e', line: 5, seed: 8310, grain: 0 }); tShovel(ctx, 820, 1300, 1.2, .3); tBucket(ctx, 260, 1440, 1.0); ctx.restore();
  tag(ctx, t > HIT.baeckerei - .3 ? 'KELLER DER BÄCKEREI' : 'IM KELLER', 540, 330, 1, S5, BLK, 60); };
// 18.8–22.3: Wolfgang Fuchs has a plan
SC.FUCHS = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.5, 1.2, 1.35, 540, 640); cellar(ctx); lamp(ctx, 760, 380, lt, 1); person(ctx, { ...FUCHS, x: 540, y: feet(1.55, 650), s: 1.55, face: t > HIT.plan - .3 ? 'smile' : 'neutral', look: [1, 0], ...(t > HIT.plan - .3 ? P.point : P.hold) });
  if (t > HIT.plan - .3) { const k = back(clamp((t - HIT.plan + .3) / .35)); ctx.save(); ctx.translate(800, 760); ctx.rotate(.08); ctx.scale(k, k); shape(ctx, rect(-170, -120, 340, 240), { fill: '#f3eee2', line: 5, seed: 8320, grain: .2 }); ink(ctx, [[-130, 40], [-60, 40], [-60, 80], [130, 80], [130, 20]], 7, { seed: 8321, taper: false, color: TOD }); ink(ctx, [[-10, -80], [-10, 60]], 10, { seed: 8322, taper: false, color: '#8a8a8a' }); ctx.restore(); } ctx.restore();
  tag(ctx, 'WOLFGANG FUCHS', 540, 1480, ss(seg(t, HIT.fuchs - .3, HIT.fuchs)), TO, S5, 70); if (!globalThis.NOTAG) stamp(ctx, 540, 330, 'DER PLAN', seg(t, HIT.plan - .15, HIT.plan + .25), -.05, 90, TOD); };
// 22.3–25: over 30 helpers dig
SC.HELPERS = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.7, 1.05, 1.0, 540, 900); cellar(ctx); lamp(ctx, 540, 360, lt, 1);
  [[220, .0], [540, .25], [860, .5]].forEach(([x, d]) => { const ph = (lt * 1.4 + d) % 1; person(ctx, { ...DIGGER, x, y: feet(1.05, 820), s: 1.05, face: 'neutral', look: [0, 1], armF: { a1: .6 + .5 * Math.sin(ph * TAU), a2: .3 + .5 * Math.sin(ph * TAU) }, handF: 'grip' }); tShovel(ctx, x + 60, 1240 + 30 * Math.sin(ph * TAU), .8, -.3 + .4 * Math.sin(ph * TAU)); }); ctx.restore();
  tag(ctx, `${Math.round(30 * eo(clamp((t - HIT.n30 + .4) / .8)))}+ HELFER`, 540, 330, 1, TO, S5, 76); };
// 25–26.75: more than 10 metres deep — shaft with a depth ruler
SC.DEEP = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.75, 1.0, 1.15, 540, 1200); ctx.fillStyle = EARTHD; ctx.fillRect(-80, -80, W + 160, H + 160); shape(ctx, rect(380, -80, 320, 2100), { fill: '#3a2e24', line: 7, seed: 8330, grain: .2 });
  for (let i = 0; i < 24; i++) ink(ctx, [[380, i * 90], [700, i * 90]], 4, { seed: 8331, taper: false, color: '#8a6a44' }); const d = clamp(lt / 1.2); ink(ctx, [[540, -80], [540, 200 + 1200 * d]], 5, { seed: 8332, taper: false, color: '#c8c4bc' }); tBucket(ctx, 540, 280 + 1200 * d, .7);
  for (let m = 0; m <= 10; m++) { const y = 200 + m * 120; ink(ctx, [[760, y], [800 + (m % 5 ? 0 : 30), y]], 6, { seed: 8333, taper: false, color: '#f3eee2' }); } ctx.restore();
  tag(ctx, '> 10 METER TIEF', 540, 1480, ss(seg(t, HIT.n10 - .2, HIT.n10 + .1)), TO, S5, 76); };
// 26.75–28.95: then east — arrow along the tunnel
SC.EAST = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.2, 1.0, 1.08, 540, 1000); tSection(ctx, 760, 1380, .2 + .5 * clamp(lt / 1.8), 1); arrow(ctx, 260, 1240, 940, 1240, clamp((t - HIT.osten + .6) / .6), TO, 22); ctx.restore(); tag(ctx, 'NACH OSTEN →', 540, 330, ss(seg(t, HIT.osten - .3, HIT.osten)), TO, S5, 70); };
// 28.95–31.9: months, shovels and buckets — a bucket chain
SC.MONTHS = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.95, 1.05, 1.15, 540, 900); cellar(ctx); lamp(ctx, 540, 360, lt, 1); for (let i = 0; i < 5; i++) { const ph = (lt * .8 + i * .2) % 1; tBucket(ctx, -100 + ph * 1300, 1350 - 200 * Math.sin(ph * Math.PI), .8); }
  tShovel(ctx, 200, 900, 1.3, -.4 + .2 * Math.sin(lt * 6)); tShovel(ctx, 880, 900, 1.3, .4 - .2 * Math.sin(lt * 6 + 1)); ctx.restore(); tCal(ctx, 540, 700, 'MONATELANG', ['APR', 'MAI', 'JUN', 'JUL', 'AUG', 'SEP'][Math.min(5, Math.floor(lt / .45))], 1, .8); };
// 31.9–34.5: not even a metre high — a digger crawls, a "1 m" bar
SC.HIGH = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.6, 1.0, 1.1, 540, 900); tTube(ctx, 560, 420); lamp(ctx, 300, 600, lt, .8); tCrawler(ctx, 760 - 80 * lt, 900, 1.6, '#8a7a62', lt * 1.4, 1); ink(ctx, [[1000, 570], [1000, 970]], 8, { seed: 8340, taper: false, color: TO }); ink(ctx, [[970, 570], [1030, 570]], 8, { seed: 8341, taper: false, color: TO }); ink(ctx, [[970, 970], [1030, 970]], 8, { seed: 8342, taper: false, color: TO }); ctx.restore();
  tag(ctx, '< 1 METER HOCH', 540, 1480, ss(seg(t, HIT.hoch - .3, HIT.hoch)), TO, S5, 76); };
// 34.5–37.15: but 145 metres long — a ruler unrolls
SC.LONG = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.65, 1.1, 1.0, 540, 900); tSection(ctx, 760, 1380, 1, 1); const k = clamp((t - HIT.n145 + .3) / 1.2); ink(ctx, [[150, 1250], [150 + 750 * k, 1250]], 12, { seed: 8350, taper: false, color: TO });
  for (let i = 0; i <= 10; i++) if (i / 10 <= k) ink(ctx, [[150 + i * 75, 1230], [150 + i * 75, 1270]], 5, { seed: 8351, taper: false, color: TOD }); ctx.restore(); tDigits(`${Math.round(145 * eo(k))} M`, 440, 300, TOD); };
// 37.15–39.65: right under the wall — zoom on the wall over the tunnel, a guard walks above
SC.UNDER = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.5, 1.4, 1.7, 545, 1000); tSection(ctx, 760, 1380, 1, 1); person(ctx, { ...GRENZ, x: 700 - 60 * lt, y: 760, s: .5, face: 'neutral', walk: lt * 2, look: [-1, 0] }); tCrawler(ctx, 640 - 50 * lt, 1355, .6, '#7a4a5a', lt * 1.6, -1); ctx.restore();
  tag(ctx, 'DIREKT UNTER DER MAUER', 540, 330, ss(seg(t, HIT.mauer2 - .3, HIT.mauer2)), TO, S5, 58); };
// 39.65–41.25: where does it come out?
SC.WHERE = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.6, 1.0, 1.15, 540, 900); tSection(ctx, 760, 1380, .999, 1); ctx.restore(); if (!globalThis.NOTAG) stamp(ctx, 875, 560, '?', seg(t, HIT.raus - .2, HIT.raus + .2), .1, 260, TO); tag(ctx, 'WO KOMMT ER RAUS?', 540, 330, 1, S5, BLK, 62); };
// 41.25–43.55: a back yard in East Berlin
SC.COURT = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.3, 1.0, 1.15, 540, 1100); tCourt(ctx, lt); ctx.save(); ctx.translate(540, 1620); ctx.scale(.55, .55); tOut(ctx, 0, 0, 1, 0); ctx.restore(); ctx.restore(); tag(ctx, 'HINTERHOF, OST-BERLIN', 540, 330, ss(seg(t, HIT.hinterhof - .3, HIT.hinterhof)), TO, S5, 58); };
// 43.55–45.5: in an old outhouse — door flies open, glow inside
SC.KLO = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.95, 1.1, 1.35, 540, 1100); tCourt(ctx, lt); tOut(ctx, 540, 1700, 1.2, ss(clamp((t - HIT.klo2 + .2) / .4)), c => { glowBurst(c, 0, -200, 420, 'rgba(255,180,90,.7)', 1); shape(c, ellipse(0, -60, 130, 40, 20), { fill: '#120e0a', line: 4, seed: 8240, grain: 0 }); }); ctx.restore();
  if (!globalThis.NOTAG) stamp(ctx, 540, 330, 'EIN ALTES KLO!', seg(t, HIT.klo2 - .15, HIT.klo2 + .25), -.06, 110, TOD); };
// 45.5–48.05: two nights — two moons
SC.NIGHTS = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.55, 1.0, 1.1, 540, 900); tNight(ctx); tMoon(ctx, 340, 700, 120 * back(clamp((t - HIT.zwei + .3) / .4))); if (t > HIT.zwei + .15) tMoon(ctx, 740, 700, 120 * back(clamp((t - HIT.zwei - .15) / .4))); tWall(ctx, 1600); shape(ctx, rect(-80, 1600, W + 160, 400), { fill: '#4a4440', line: 4, seed: 8360, grain: .4 }); ctx.restore();
  tag(ctx, '2 NÄCHTE', 540, 330, 1, TO, S5, 80); };
// 48.05–50.1: men, women, children — three figures pop in
SC.FAMILY = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.05, 1.0, 1.08, 540, 800); tCourt(ctx, lt); const k = h => t > h - .25;
  if (k(HIT.maenner)) person(ctx, { ...FUCHS, coat: '#4a5a4a', coatD: '#2e3a2e', x: 240, y: feet(1.15, 640), s: 1.15, face: 'neutral', look: [1, 0] });
  if (k(HIT.frauen)) person(ctx, { ...FLEE, x: 560, y: feet(1.1, 660), s: 1.1, face: 'sad', look: [1, 0] }); if (k(HIT.kinder)) person(ctx, { ...DIGGER, coat: '#c87a3a', coatD: '#8a4a1a', x: 840, y: feet(.75, 860), s: .75, face: 'surprised', look: [-1, 0] }); ctx.restore();
  tag(ctx, t > HIT.kinder - .25 ? 'KINDER' : t > HIT.frauen - .25 ? 'FRAUEN' : 'MÄNNER', 540, 330, 1, TO, S5, 74); };
// 50.1–53.4: on all fours through dirt and darkness — crawlers file across, the lamp flickers
SC.CRAWL = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.3, 1.0, 1.1, 540, 880); tTube(ctx, 560, 420); lamp(ctx, 540, 600, lt, .5 + .3 * Math.abs(Math.sin(lt * 3)));
  [['#7a4a5a', 0], ['#4a6a5a', 330], ['#c87a3a', 620], ['#5a6a7a', 900]].forEach(([c, o], i) => tCrawler(ctx, 1300 + o * 1.4 - 380 * lt, 900, i === 2 ? 1.0 : 1.35, c, lt * 1.6 + i * .3, -1)); ctx.restore();
  tag(ctx, 'AUF ALLEN VIEREN', 540, 1480, ss(seg(t, HIT.vieren - .3, HIT.vieren)), TO, S5, 66); };
// 53.4–55.2: 57 people — dots fill a grid
SC.N57 = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.8, 1.05, 1.0, 540, 900); sepia(ctx, '#ead8ae', SEP0); for (let i = 0; i < 57; i++) { const k = clamp((lt - i * .018) / .2); if (k > 0) { const x = 150 + (i % 8) * 112, y = 520 + Math.floor(i / 8) * 112; shape(ctx, ellipse(x, y - 22, 20 * k, 20 * k, 10), { fill: SKIN, line: 3, seed: 8400 + i % 7, grain: 0 }); shape(ctx, rrect(x - 26 * k, y, 52 * k, 44 * k, 16), { fill: ['#7a4a5a', '#5a6a7a', '#8a7a62', '#4a6a5a', '#c87a3a'][i % 5], line: 3, seed: 8410 + i % 7, grain: 0 }); } } ctx.restore();
  tag(ctx, '57 MENSCHEN', 540, 330, 1, TO, S5, 80); };
// 55.2–58.65: the biggest tunnel escape under the Berlin Wall — medal
SC.RECORD = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.45, 1.1, 1.0, 540, 880); sepia(ctx, '#ead8ae', SEP0); glowBurst(ctx, 540, 820, 700, 'rgba(255,200,120,.6)', 1); const k = back(clamp((t - HIT.groesste + .3) / .4));
  ctx.save(); ctx.translate(540, 820); ctx.scale(k, k); ink(ctx, [[-120, -480], [0, -200], [120, -480]], 40, { seed: 8420, taper: false, color: TO }); shape(ctx, ellipse(0, 0, 230, 230, 40), { fill: '#e8b840', line: 8, seed: 8421, grain: .2 }); shape(ctx, ellipse(0, 0, 170, 170, 36), { fill: 'rgba(0,0,0,0)', line: 5, seed: 8422, grain: 0 });
  ctx.font = '150px Bebas'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#5a3a10'; ctx.fillText('57', 0, 10); ctx.restore(); ctx.restore(); tag(ctx, 'DIE GRÖSSTE TUNNELFLUCHT', 540, 1480, ss(seg(t, HIT.groesste - .3, HIT.groesste)), TO, S5, 56); };
// 58.65–61.5: second night: border soldiers — flashlights sweep
SC.SOLDIERS = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.85, 1.0, 1.12, 540, 800); tCourt(ctx, lt); ctx.save(); ctx.globalAlpha = .35; for (const [x, ph] of [[300, 0], [780, 1.3]]) { const a = -1.9 + .5 * Math.sin(lt * 1.5 + ph); shape(ctx, [[x, 700], [x + Math.cos(a) * 900 - 140, 700 - Math.sin(a) * -900], [x + Math.cos(a) * 900 + 140, 700 - Math.sin(a) * -900]], { fill: '#f0e8b0', line: 0, grain: 0 }); } ctx.restore();
  const k = clamp((t - HIT.grenz + .5) / .5); for (const [x, d] of [[300, 1], [780, -1]]) person(ctx, { ...GRENZ, x: x + d * (1 - k) * -400, y: feet(1.2, 640), s: 1.2, face: 'angry', look: [d, 0], walk: lt * 2 }); ctx.restore();
  tag(ctx, 'GRENZSOLDATEN', 540, 330, ss(seg(t, HIT.grenz - .3, HIT.grenz)), '#a82a2a', S5, 70); };
// 61.5–62.65: shots — the yard lights up (flashes only, nobody hit on screen)
SC.SHOTS = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.15, 1.2, 1.3, 540, 900); tCourt(ctx, lt); for (let i = 0; i < 3; i++) { const f = clamp(1 - Math.abs(lt - .15 - i * .28) / .1); if (f > 0) glowBurst(ctx, 300 + i * 240, 900 - i * 60, 500, `rgba(255,235,180,${.8 * f})`, 1); } ctx.restore();
  if (!globalThis.NOTAG) stamp(ctx, 540, 330, 'SCHÜSSE', seg(t, HIT.schuesse - .15, HIT.schuesse + .2), -.06, 130, '#a82a2a'); };
// 62.65–67.05: a young soldier dies: Egon Schultz, 21 — portrait in a frame + candle
SC.SCHULTZ = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 4.4, 1.0, 1.1, 540, 800); sepia(ctx, '#d8ccb4', SEP0); shape(ctx, rect(230, 340, 620, 820), { fill: '#3a3028', line: 7, seed: 8430, grain: .3 }); shape(ctx, rect(270, 380, 540, 740), { fill: '#e8dcc0', line: 4, seed: 8431, grain: .2 });
  ctx.save(); ctx.beginPath(); ctx.rect(270, 380, 540, 740); ctx.clip(); person(ctx, { ...GRENZ, x: 540, y: feet(1.2, 700), s: 1.2, face: 'neutral', look: [0, 0] }); ctx.restore(); ink(ctx, [[770, 380], [810, 420]], 20, { seed: 8432, taper: false, color: '#1a1a1a' });
  tCandle(ctx, 880, 1560, .9, lt); ctx.restore(); tag(ctx, 'EGON SCHULTZ, 21', 540, 1480, ss(seg(t, HIT.egon - .3, HIT.egon)), '#3a3028', S5, 70); };
// 67.05–69.4: the GDR celebrates him as a hero — propaganda poster
SC.HERO = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.35, 1.0, 1.12, 540, 880); sepia(ctx, '#ead8ae', SEP0); tPoster(ctx, 540, 640, 1.0, clamp((t - HIT.ddr + .3) / .35)); ctx.restore(); tag(ctx, 'DIE DDR FEIERT IHN', 540, 1480, 1, '#a82a2a', S5, 70); };
// 69.4–72.35: "murdered by escape helpers", they say — newspaper headline
SC.LIE = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.95, 1.0, 1.1, 540, 900); sepia(ctx, '#ead8ae', SEP0); ctx.save(); ctx.translate(540, 880); ctx.rotate(-.04); const k = back(clamp((t - HIT.ermordet + .4) / .35)); ctx.scale(k, k); shape(ctx, rect(-360, -460, 720, 920), { fill: '#efe6d2', line: 6, seed: 8440, grain: .3 });
  ctx.font = '60px Slab'; ctx.textAlign = 'center'; ctx.fillStyle = '#24211c'; ctx.fillText('NEUES DEUTSCHLAND', 0, -380); ink(ctx, [[-320, -350], [320, -350]], 5, { seed: 8441, taper: false }); ctx.font = '110px Bebas'; ctx.fillStyle = '#a82a2a'; ctx.fillText('ERMORDET!', 0, -220); ctx.font = '50px Bebas'; ctx.fillStyle = '#24211c'; ctx.fillText('VON FLUCHTHELFERN', 0, -150);
  for (let i = 0; i < 9; i++) ink(ctx, [[-300, -60 + i * 50], [300 - (i % 3) * 80, -60 + i * 50]], 5, { seed: 8442 + i, taper: false, color: '#8a8a8a' }); ctx.restore(); ctx.restore(); if (!globalThis.NOTAG) stamp(ctx, 540, 1520, '… HEISST ES', seg(t, HIT.fluchthelfer + .8, HIT.fluchthelfer + 1.1), -.06, 90, TOD); };
// 72.35–74.25: and now the craziest part
SC.CRAZY = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.9, 1.2, 1.5, 540, 640); cellar(ctx); glowBurst(ctx, 540, 640, 600, 'rgba(255,200,120,.6)', 1); person(ctx, { ...FUCHS, x: 540, y: feet(1.55, 650), s: 1.55, face: 'surprised', look: [0, 0], ...P.point }); ctx.restore();
  tag(ctx, 'DAS VERRÜCKTESTE:', 540, 1480, ss(seg(t, HIT.verr - .3, HIT.verr)), TO, S5, 66); };
// 74.25–77.55: after the GDR ended, Stasi files — the file opens
SC.FILES = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.3, 1.0, 1.1, 540, 880); sepia(ctx, '#ead8ae', SEP0); tFile(ctx, 540, 860, 1.2, ss(clamp((t - HIT.akten + .3) / .6)), -.03); ctx.restore(); tag(ctx, t > HIT.akten - .3 ? 'STASI-AKTEN' : 'NACH DEM ENDE DER DDR', 540, 330, 1, TO, S5, 62); };
// 77.55–80.85: the fatal shot came from a comrade — two soldiers, one rifle marked
SC.SHOT = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.3, 1.0, 1.1, 540, 800); tCourt(ctx, lt); person(ctx, { ...GRENZ, x: 330, y: feet(1.2, 640), s: 1.2, face: 'neutral', look: [1, 0] }); person(ctx, { ...GRENZ, x: 760, y: feet(1.2, 640), s: 1.2, face: 'neutral', look: [-1, 0] });
  const k = clamp((t - HIT.kamerad + .4) / .4); if (k > 0) { shape(ctx, ellipse(760, 640, 250 * back(k), 250 * back(k), 40), { fill: 'rgba(0,0,0,0)', line: 10, seed: 8450, grain: 0 }); } ctx.restore();
  tag(ctx, 'DER TÖDLICHE SCHUSS', 540, 330, ss(seg(t, HIT.schuss - .3, HIT.schuss)), '#a82a2a', S5, 62); tag(ctx, 'VON EINEM KAMERADEN', 540, 1480, ss(seg(t, HIT.kamerad - .3, HIT.kamerad)), TO, S5, 60); };
// 80.85–84.1: an escape helper believed until his death it was his fault
SC.HELPER = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.25, 1.2, 1.35, 540, 640); sepia(ctx, '#d8ccb4', SEP0); glowBurst(ctx, 540, 640, 520, 'rgba(255,210,150,.4)', 1); person(ctx, { ...HELFER, x: 540, y: feet(1.55, 650), s: 1.55, face: 'sad', look: [0, 1] }); ctx.restore();
  tag(ctx, 'EIN FLUCHTHELFER', 540, 330, ss(seg(t, HIT.helfer - .3, HIT.helfer)), S5, BLK, 60); tag(ctx, '„ICH BIN SCHULD“', 540, 1480, ss(seg(t, HIT.schuld - .3, HIT.schuld)), '#3a3028', S5, 64); };
// 84.1–end: but for 57 people the way led… back to the woman in the outhouse door; push in to the first frame (loop)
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
