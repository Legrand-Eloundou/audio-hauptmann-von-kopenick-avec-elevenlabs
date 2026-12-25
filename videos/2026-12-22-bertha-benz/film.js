// Bertha Benz (Verrückte Ideen · FOLGE 8) — dark spotlight engraving + ONE accent (the red seat of the Motorwagen).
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
function tag(ctx, str, x, y, k = 1, bg = S5, fg = C.ink, size = 46) { if (k <= 0) return; if (!ctx.__post) { const M = ctx.getTransform(); POST.push(g => { g.save(); g.setTransform(M); g.__post = 1; tag(g, str, x, y, k, bg, fg, size); g.__post = 0; g.restore(); }); return; } const p = back(clamp(k)); ctx.save(); ctx.translate(x, y); ctx.scale(p, p); const w = measure(ctx, str, `${size}px Slab`) + 60;
  shape(ctx, rrect(-w / 2, -size * .85, w, size * 1.7, 18), { fill: bg, line: 5, seed: 340, grain: .12 }); label(ctx, str, 0, 4, size, fg, 0, 'Slab', null); ctx.restore(); }
function stamp(ctx, x, y, str, k, rot = -.12, size = 110, col = HRED) { if (k <= 0) return; if (!ctx.__post) { const M = ctx.getTransform(); POST.push(g => { g.save(); g.setTransform(M); g.__post = 1; stamp(g, x, y, str, k, rot, size, col); g.__post = 0; g.restore(); }); return; } const sc = 1 + 1.4 * (1 - eo(clamp(k * 4))); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = clamp(k * 5);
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
// ================================================================ Bertha Benz sets (2026-12-22). Accent = the RED leather seat of the Motorwagen (+ red stamps).
const BERTHA = { coat: '#4a3a5a', coatD: '#2e243a', robe: true, hair: '#3a2a1c', longhair: '#3a2a1c', skin: SKIN, collar: 'white' };
const CARL = { coat: '#2e2a26', coatD: '#1a1614', legs: '#2a2420', hair: '#3a2a1c', beard: 'full', skin: SKIN, collar: 'white', tie: '#3a2e22' };
const EUGEN = { coat: '#4a5a6a', coatD: '#2e3a4a', legs: '#2a2420', hair: '#6a4a2a', skin: SKIN, hat: 'cap', capCol: '#3a3026', kid: true }, RICHARD = { coat: '#6a5a44', coatD: '#4a3e2e', legs: '#2a2420', hair: '#8a6a3a', skin: SKIN, kid: true };
const APO = { coat: '#e6e0d0', coatD: '#b8b0a0', legs: '#2a2420', hair: '#8a8a8a', beard: 'walrus', skin: SKIN, glasses: 1 }, SCHU = { coat: '#6a4a2e', coatD: '#4a3220', legs: '#2a2420', hair: '#3a2a1c', skin: SKIN, hat: 'cap', capCol: '#3a3026', belt: '#2a1e16' };
const TOWN1 = { coat: '#7a6a54', coatD: '#54483a', robe: true, hair: '#6a5a44', skin: SKIN, longhair: '#6a5a44', hat: 'bowler', capCol: '#3a3026' }, TOWN2 = { coat: '#6a5a44', coatD: '#4a3e2e', legs: '#3a3026', hat: 'cap', capCol: '#3a3026', hair: '#3a2a1c', skin: SKIN };
function wroom(ctx, top = SEP2, bot = SEP0, floor = 1520) { sepia(ctx, top, bot); for (let i = 0; i < 9; i++) ink(ctx, [[i * 140, 0], [i * 140, floor]], 3, { seed: 1800 + i, taper: false, color: SEP3 }); shape(ctx, rect(-80, floor, W + 160, H), { fill: '#6a5038', line: 4, seed: 1810, grain: .45 }); }
function spoked(ctx, x, y, r, rot) { shape(ctx, ellipse(x, y, r, r, 36), { fill: 'none', line: Math.max(5, r * .07), seed: 5000, grain: 0 }); shape(ctx, ellipse(x, y, r * .92, r * .92, 36), { fill: 'none', line: 3, seed: 5001, grain: 0 }); for (let i = 0; i < 12; i++) { const a = rot + i * TAU / 12; ink(ctx, [[x, y], [x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92]], Math.max(2.5, r * .025), { seed: 5002, taper: false, color: '#2a2018' }); } shape(ctx, ellipse(x, y, r * .12, r * .12, 12), { fill: '#3a2e22', line: 3, seed: 5003, grain: 0 }); }
// the Benz Patent-Motorwagen (side view): two big spoked rear wheels, one small front wheel, a red bench, tiller steering, the flywheel at the back
function motorwagen(ctx, x, base, s = 1, lt = 0, o = {}) { const rot = lt * 4 * (o.move ?? 1); ctx.save(); ctx.translate(x, base); ctx.scale(s * (o.dir || 1), s);
  ink(ctx, [[-330, -190], [330, -150]], 12, { seed: 5010, taper: false, color: '#2a2018' }); ink(ctx, [[-330, -230], [120, -210]], 10, { seed: 5011, taper: false, color: '#2a2018' });
  shape(ctx, rect(-380, -330, 110, 110), { fill: '#4a4a4e', line: 4, seed: 5012, grain: .2 }); shape(ctx, ellipse(-330, -350, 110, 24, 24), { fill: '#3a3a3e', line: 4, seed: 5013, grain: .1 });
  if (o.people) o.people(ctx);
  shape(ctx, rect(-260, -420, 300, 70), { fill: ACC, line: 4, seed: 5014, grain: .25, shade: [{ pts: rect(-260, -380, 300, 30), color: ACCD, alpha: .6 }] }); shape(ctx, [[-270, -360], [60, -360], [80, -200], [-250, -200]], { fill: '#2e2620', line: 4, seed: 5015, grain: .3 });
  ink(ctx, [[300, -90], [210, -470]], 8, { seed: 5016, taper: false, color: '#2a2018' }); ink(ctx, [[170, -480], [250, -460]], 10, { seed: 5017, taper: false, color: '#2a2018' });
  spoked(ctx, -150, -170, 170, rot); spoked(ctx, 300, -90, 90, rot * 1.9); if (o.smoke) smoke(ctx, -420, -300, lt, .8); ctx.restore(); }
// people on the bench: Bertha (front, at the tiller) + the two boys behind; face y = base − (200 + 469·ps)·s
function crew(o = {}) { return ctx => { if (o.boys !== false) { person(ctx, { ...RICHARD, x: -210, y: -200, s: .78, face: o.bface || 'smile', look: [1, 0] }); person(ctx, { ...EUGEN, x: -130, y: -200, s: .82, face: o.bface || 'smile', look: [1, 0] }); }
  person(ctx, { ...BERTHA, x: -20, y: -200, s: .9, face: o.face || 'smile', look: o.look || [1, 0], armF: { a1: .1, a2: -.3 }, handF: 'grip' }); }; }
function road2(ctx, lt, horizon = 1000, top = SEP1) { sepia(ctx, top, SEP0); shape(ctx, rect(-80, horizon, W + 160, H), { fill: '#8a9a6a', line: 0, seed: 5020, grain: .45 }); shape(ctx, [[500, horizon], [580, horizon], [1100, H], [-20, H]], { fill: '#b8a07a', line: 4, seed: 5021, grain: .4 });
  for (let i = 0; i < 5; i++) { const ph = (lt * .25 + i / 5) % 1, x = lerp(500, -200, ph), y = lerp(horizon, H, ph); shape(ctx, [[x, y], [x + 20 * (1 + ph * 4), y], [x + 10 * (1 + ph * 4), y - 200 * (.3 + ph)]], { fill: '#5a6a3a', line: 3, seed: 5022 + i, grain: .3 }); } }
function shelf(ctx, y0 = 300) { for (let r = 0; r < 4; r++) { const y = y0 + r * 260; shape(ctx, rect(-80, y + 200, W + 160, 24), { fill: '#5a4030', line: 4, seed: 5030, grain: .3 }); for (let i = 0; i < 9; i++) { const x = 40 + i * 120 + (r % 2) * 40; shape(ctx, rrect(x, y + 70, 70, 130, 14), { fill: ['#7a8a6a', '#8a6a44', '#c9b48a', '#5a6a7a'][(i + r) % 4], line: 3, seed: 5031 + i, grain: .2 }); shape(ctx, rect(x + 15, y + 50, 40, 22), { fill: '#3a2e22', line: 2, seed: 5040, grain: 0 }); } } }
function bottle(ctx, x, y, s = 1, lab = 'LIGROIN', k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * back(clamp(k)), s * back(clamp(k))); shape(ctx, rrect(-90, -150, 180, 300, 30), { fill: '#7a8a6a', line: 5, seed: 5050, grain: .2, shade: [{ pts: rect(30, -150, 60, 300), color: '#4a5a3a', alpha: .5 }] }); shape(ctx, rect(-36, -230, 72, 84), { fill: '#7a8a6a', line: 4, seed: 5051, grain: .2 }); shape(ctx, rect(-44, -262, 88, 36), { fill: '#5a4030', line: 4, seed: 5052, grain: .2 });
  shape(ctx, rect(-80, -50, 160, 100), { fill: '#efe6d2', line: 3, seed: 5053, grain: .1 }); label(ctx, lab, 0, 0, 34, '#24201c'); ctx.restore(); }
function tube2(ctx, x, y, w, k) { shape(ctx, rrect(x - w / 2, y - 40, w, 80, 40), { fill: '#a8884a', line: 5, seed: 5060, grain: .2 }); if (k < 1) for (let i = 0; i < 6; i++) shape(ctx, ellipse(x - 60 + i * 24, y, 12, 12, 8), { fill: '#3a2e22', line: 0, seed: 5061, grain: 0, alpha: 1 - k }); }
function pin(ctx, x0, y0, x1, y1) { ink(ctx, [[x0, y0], [x1, y1]], 6, { seed: 5070, taper: false, color: '#3a3e44' }); shape(ctx, ellipse(x0, y0, 30, 30, 14), { fill: '#e8b04a', line: 4, seed: 5071, grain: .1 }); }
function wire(ctx, x0, y, x1) { ink(ctx, [[x0, y], [(x0 + x1) / 2, y + 30], [x1, y]], 14, { seed: 5075, taper: false, color: '#3a2e22' }); }
function garter(ctx, x, y, k) { if (k <= 0) return; for (let i = 0; i < 6 * k; i++) shape(ctx, ellipse(x - 50 + i * 20, y + 10, 16, 40, 12), { fill: '#efe6d2', line: 3, seed: 5076 + i, grain: .1 }); }
function brakeblock(ctx, x, y, s, k) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, rect(-160, -50, 320, 100), { fill: '#6a6a6e', line: 5, seed: 5080, grain: .2 }); if (k > 0) shape(ctx, rect(-160, 50, 320 * k, 40), { fill: '#7a4a2e', line: 4, seed: 5081, grain: .3 }); ctx.restore(); }
function hammer(ctx, x, y, a) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ink(ctx, [[0, 0], [0, -160]], 12, { seed: 5085, taper: false, color: '#6a4a2e' }); shape(ctx, rect(-40, -190, 80, 40), { fill: '#4a4a4e', line: 4, seed: 5086, grain: .1 }); ctx.restore(); }
function telegram(ctx, x, y, k, s = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(-.04); ctx.scale(s * back(clamp(k)), s * back(clamp(k))); shape(ctx, rect(-300, -200, 600, 400), { fill: '#efe6d2', line: 5, seed: 5090, grain: .2 }); label(ctx, 'TELEGRAMM', 0, -140, 50, '#5a4030');
  ink(ctx, [[-260, -100], [260, -100]], 4, { seed: 5091, taper: false, color: '#7a6a54' }); label(ctx, 'WIR SIND DA!', 0, 10, 70, '#24201c'); label(ctx, 'BERTHA', 120, 120, 40, '#5a4030'); ctx.restore(); }
function hillroad(ctx, lt) { sepia(ctx, SEP1, SEP0); shape(ctx, [[-80, 1800], [1160, 900], [1160, H + 80], [-80, H + 80]], { fill: '#8a9a6a', line: 5, seed: 5095, grain: .45 }); }
function signpost(ctx, x, base, str, k = 1) { if (k <= 0) return; ink(ctx, [[x, base], [x, base - 400]], 14, { seed: 5098, taper: false, color: '#4a3424' }); shape(ctx, [[x - 30, base - 420], [x + 320, base - 420], [x + 370, base - 370], [x + 320, base - 320], [x - 30, base - 320]], { fill: '#efe6d2', line: 4, seed: 5099, grain: .2 }); label(ctx, str, x + 160, base - 370, 46, '#24201c'); }
function street(ctx, top = SEP2, bot = SEP0, ground = 1500, seed = 1, lt = 0) { sepia(ctx, top, bot); town(ctx, ground - 40, 1.1, seed, 0); shape(ctx, rect(-80, ground - 40, W + 160, H), { fill: '#8a7a5a', line: 4, seed: 2400, grain: .45 });
  for (let i = 0; i < 8; i++) for (let j = 0; j < 10; j++) { const y = ground + i * i * 10 + i * 20, x = ((j * 130 + (i % 2) * 65 - lt * 200 * (seed % 2 ? 1 : 0)) % 1300 + 1300) % 1300 - 110; ink(ctx, [[x, y], [x + 90, y]], 2.4, { seed: 2401 + i, taper: false, color: SEP3 }); } }
// ================================================================ scenes
const SC = {};
// 0–5.7 HOOK: Bertha's determined face (frame 0) — 1.53 the car — 2.92 driving off — 4.08 the road, 100 KM
SC.HOOK = (ctx, lt, t) => { ctx.save(); const shot = t < HIT.c1 ? 0 : t < HIT.c2 ? 1 : t < HIT.c3 ? 2 : 3;
  if (shot === 0) { kenburns(ctx, t, 1.53, 1.2, 1.35, 540, 640); wroom(ctx, SEP2, SEP0, 1540); person(ctx, { ...BERTHA, x: 540, y: feet(1.6, 640), s: 1.6, face: 'laugh', look: [.3, 0], armF: { a1: -.4, a2: -1.2 }, handF: 'point' }); }
  else if (shot === 1) { kenburns(ctx, t - HIT.c1, 1.4, 1.0, 1.1, 540, 900); wroom(ctx, SEP2, SEP0, 1540); motorwagen(ctx, 560, 1540, 1.6, 0, { move: 0 }); }
  else if (shot === 2) { kenburns(ctx, t - HIT.c2, 1.2, 1.0, 1.06, 540, 800); road2(ctx, lt, 1000); motorwagen(ctx, lerp(380, 560, clamp(lt)), 1600, 1.3, lt, { people: crew({ face: 'laugh' }), smoke: 1 }); }
  else { kenburns(ctx, t - HIT.c3, 1.6, 1.0, 1.1, 540, 1000); road2(ctx, lt * 2, 900); motorwagen(ctx, 560, 1300, .45, lt * 2, { people: crew(), smoke: 1 }); }
  ctx.restore();
  if (t < 2.6) tag(ctx, 'SIE NAHM HEIMLICH SEIN AUTO!', 540, 430, 1, ACC, S5, 54);
  if (shot === 3) stamp(ctx, 540, 1500, '100 KM', seg(t, HIT.c3, HIT.c3 + .5), -.08, 160, ACC); };
// 5.7–8.9 REHOOK: "Aber warte…" — Bertha winks at us
SC.REHOOK = (ctx, lt, t) => { ctx.save(); const c = t > HIT.verrueckt; kenburns(ctx, c ? t - HIT.verrueckt : lt, 1.8, c ? 1.35 : 1.0, c ? 1.5 : 1.1, 540, 640); wroom(ctx, SEP2, SEP0, 1540); person(ctx, { ...BERTHA, x: 540, y: feet(1.6, 640), s: 1.6, face: c ? 'laugh' : 'smile', look: [0, 0], armF: { a1: -.6, a2: -1.5 }, handF: 'point' }); ctx.restore();
  tag(ctx, 'ABER WARTE …', 540, 1480, ss(seg(t, HIT.warte, HIT.warte + .3)), GOLDT, S0, 60); };
// 8.9–12.3 MANNHEIM: the town, 1888
SC.MANNHEIM = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.4, 1.0, 1.1, 540, 900); street(ctx, SEP1, SEP0, 1500, 3, lt); for (let i = 0; i < 4; i++) person(ctx, { ...[TOWN1, TOWN2, TOWN1, TOWN2][i], x: ((lt * 110 + i * 320) % 1400) - 160, y: 1880, s: .9, walk: lt * 1.3 + i, face: 'neutral', look: [1, 0] }); ctx.restore();
  tag(ctx, 'MANNHEIM', 540, 380, ss(seg(t, SEC.MANNHEIM.t0 + .2, SEC.MANNHEIM.t0 + .5)), S5, BLK, 58); stamp(ctx, 540, 1500, 'AUGUST 1888', seg(t, HIT.jahr, HIT.jahr + .5), -.08, 120, ACC); };
// 12.3–14.6 BERTHA: portrait — Bertha Benz, 39
SC.BERTHA = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); kenburns(ctx, lt, 2.3, 1.3, 1.4, 540, 640); person(ctx, { ...BERTHA, x: 540, y: feet(1.6, 640), s: 1.6, face: 'smile', look: [0, 0] }); ctx.restore(); tag(ctx, 'BERTHA BENZ', 540, 1480, ss(seg(t, SEC.BERTHA.t0 + .2, SEC.BERTHA.t0 + .5)), GOLDT, S0, 60); };
// 14.6–18.5 CARL: Carl beside his invention — nobody wants to buy it (people shake heads)
SC.CARL = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); const c = t > HIT.niemand; kenburns(ctx, lt, 3.9, 1.0, 1.08, 540, 800); motorwagen(ctx, 640, 1560, 1.0, 0, { move: 0 }); person(ctx, { ...CARL, x: 200, y: feet(1.3, 660), s: 1.3, face: c ? 'sad' : 'smile', look: [1, 0], ...(c ? P.shrug(.5) : P.point) });
  if (c) for (const [x, i] of [[760, 0], [940, 1]]) person(ctx, { ...[TOWN1, TOWN2][i], x, y: feet(1.0, 720), s: 1.0, face: 'angry', look: [-1, 0] }); ctx.restore();
  tag(ctx, c ? 'NIEMAND KAUFT ES' : 'CARLS ERFINDUNG', 540, 380, ss(seg(t, HIT.erfunden, HIT.erfunden + .3)), S5, BLK, 52); };
// 18.5–20.5 IDEA: Bertha has an idea — golden spark
SC.IDEA = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); kenburns(ctx, lt, 2, 1.25, 1.4, 540, 640); person(ctx, { ...BERTHA, x: 540, y: feet(1.6, 640), s: 1.6, face: lt > .8 ? 'laugh' : 'neutral', look: [.3, -1], ...P.point }); ctx.restore();
  glowBurst(ctx, 760, 420, 160, 'rgba(255,220,150,.7)', ss(seg(t, HIT.idee, HIT.idee + .3))); tag(ctx, 'EINE IDEE', 540, 1480, ss(seg(t, HIT.idee, HIT.idee + .3)), GOLDT, S0, 58); };
// 20.5–26.5 DAWN: early morning — she and the boys push the car quietly out of the workshop; Carl sleeps
SC.DAWN = (ctx, lt, t) => { ctx.save(); const c = t > HIT.ohne - .1; kenburns(ctx, c ? t - HIT.ohne : lt, c ? 1.5 : 4.5, c ? 1.2 : 1.0, c ? 1.3 : 1.08, 540, c ? 640 : 900); sepia(ctx, '#8a7a8a', '#c9b48a');
  if (!c) { shape(ctx, rect(-80, 1500, W + 160, 600), { fill: '#6a5a44', line: 4, seed: 5100, grain: .45 }); shape(ctx, rect(560, 500, 600, 1000), { fill: '#7a5a40', line: 5, seed: 5101, grain: .4 }); shape(ctx, rect(620, 700, 460, 800), { fill: '#2e2620', line: 4, seed: 5102, grain: .2 });
    const x = lerp(860, 400, ss(clamp(lt / 4))); motorwagen(ctx, x, 1560, .9, lt * .3, {}); for (const [o, dx, sc] of [[BERTHA, 380, 1.1], [EUGEN, 300, .85], [RICHARD, 240, .8]]) person(ctx, { ...o, x: x + dx, y: feet(sc, 760 + (1.1 - sc) * 200), s: sc, face: 'smile', look: [-1, 0], armF: { a1: 3.0, a2: 3.1 }, handF: 'open', walk: lt * .8 }); }
  else { wroom(ctx, '#5a4a5a', '#8a7a6a', 1540); person(ctx, { ...CARL, x: 540, y: feet(1.6, 640), s: 1.6, face: 'neutral', look: [0, .6] }); for (let i = 0; i < 3; i++) label(ctx, 'z', 760 + i * 50, 420 - i * 60, 50 + i * 14, '#efe6d2'); }
  ctx.restore(); tag(ctx, c ? 'OHNE CARL ZU FRAGEN' : 'FRÜH AM MORGEN', 540, c ? 1480 : 380, c ? ss(seg(t, HIT.ohne, HIT.ohne + .3)) : ss(seg(t, SEC.DAWN.t0 + .3, SEC.DAWN.t0 + .6)), c ? GOLDT : S5, c ? S0 : BLK, 52); };
// 26.5–32.15 GOAL: the map — Mannheim → Pforzheim; nobody ever drove so far
SC.GOAL = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 5.6, 1.0, 1.1, 540, 900); road2(ctx, lt, 1000); signpost(ctx, 140, 1500, 'PFORZHEIM', ss(seg(t, HIT.pforzheim, HIT.pforzheim + .4))); motorwagen(ctx, lerp(1300, 640, ss(clamp(lt / 3))), 1420, 1.0, lt, { people: crew(), smoke: 1 }); ctx.restore();
  tag(ctx, 'ZU IHRER MUTTER', 540, 380, ss(seg(t, HIT.pforzheim - .5, HIT.pforzheim - .2)), S5, BLK, 54); stamp(ctx, 540, 1500, 'NOCH NIE GESCHAFFT', seg(t, HIT.nie, HIT.nie + .5), -.08, 90, ACC); };
// 32.15–35.9 FUEL: the car coughs and stops — no petrol, no petrol stations
SC.FUEL = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.75, 1.0, 1.12, 540, 640); road2(ctx, 0, 1000); motorwagen(ctx, 560, 1420, 1.0, Math.min(lt, 1.2), { people: crew({ face: 'surprised', bface: 'surprised' }) }); ctx.restore();
  tag(ctx, 'KEIN SPRIT!', 540, 380, ss(seg(t, HIT.sprit, HIT.sprit + .3)), S5, BLK, 58); stamp(ctx, 540, 1500, 'KEINE TANKSTELLEN', seg(t, HIT.tank, HIT.tank + .5), -.08, 90, ACC); };
// 35.9–41.85 PHARMACY: Wiesloch — the pharmacist hands her a bottle of cleaning benzine: the first petrol station
SC.PHARMACY = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 5.95, 1.0, 1.1, 540, 700); sepia(ctx, SEP1, SEP0); shelf(ctx, 120); shape(ctx, rect(-80, 1520, W + 160, 600), { fill: '#5a4030', line: 5, seed: 5110, grain: .4 });
  person(ctx, { ...APO, x: 780, y: feet(1.3, 660), s: 1.3, face: 'surprised', look: [-1, 0], ...P.hold }); person(ctx, { ...BERTHA, x: 300, y: feet(1.3, 680), s: 1.3, face: 'smile', look: [1, 0] }); bottle(ctx, 560, 900, .9, 'LIGROIN', seg(t, HIT.apotheke - .4, HIT.apotheke)); ctx.restore();
  tag(ctx, 'APOTHEKE WIESLOCH', 540, 380, ss(seg(t, HIT.wiesloch, HIT.wiesloch + .3)), S5, BLK, 50); stamp(ctx, 540, 1500, 'ERSTE TANKSTELLE DER WELT', seg(t, HIT.erste, HIT.erste + .5), -.06, 64, ACC); };
// 41.85–46.2 QUESTION: Bertha looks at you — would you have dared?
SC.QUESTION = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); kenburns(ctx, lt, 4.35, 1.15, 1.3, 540, 640); person(ctx, { ...BERTHA, x: 540, y: feet(1.6, 640), s: 1.6, face: 'smile', look: [0, 0], ...P.shrug(.5) }); ctx.restore();
  tag(ctx, 'HÄTTEST DU DICH GETRAUT?', 540, 380, ss(seg(t, HIT.question + .8, HIT.question + 1.1)), S5, BLK, 48); tag(ctx, 'SCHREIB: JA ODER NEIN', 540, 1490, ss(seg(t, HIT.write, HIT.write + .3)), GOLDT, S0, 54); };
// 46.2–50.6 HATPIN: a clogged fuel line — she frees it with her hatpin
SC.HATPIN = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); kenburns(ctx, lt, 4.4, 1.0, 1.12, 540, 760); const k = ss(seg(t, HIT.hutnadel, HIT.hutnadel + .8)); tube2(ctx, 540, 820, 800, k); pin(ctx, lerp(1000, 860, k), lerp(540, 800, k), lerp(600, 380, k), lerp(760, 820, k));
  person(ctx, { ...BERTHA, x: 880, y: feet(1.0, 380), s: 1.0, face: 'neutral', look: [-1, .5] }); ctx.restore(); tag(ctx, 'DIE HUTNADEL', 540, 1480, ss(seg(t, HIT.hutnadel, HIT.hutnadel + .3)), GOLDT, S0, 58); };
// 50.6–54.3 GARTER: a broken ignition wire — she wraps it with her garter
SC.GARTER = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); kenburns(ctx, lt, 3.7, 1.0, 1.12, 540, 760); wire(ctx, 120, 820, 960); garter(ctx, 540, 820, seg(t, HIT.strumpf - .8, HIT.strumpf + .2)); person(ctx, { ...BERTHA, x: 200, y: feet(1.0, 380), s: 1.0, face: 'smile', look: [1, .5] }); ctx.restore();
  tag(ctx, 'DAS STRUMPFBAND', 540, 1480, ss(seg(t, HIT.strumpf, HIT.strumpf + .3)), GOLDT, S0, 58); };
// 54.3–58.1 BRAKES: worn brakes — a cobbler nails leather on them
SC.BRAKES = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); kenburns(ctx, lt, 3.8, 1.0, 1.1, 540, 700); person(ctx, { ...SCHU, x: 320, y: feet(1.4, 640), s: 1.4, face: 'smile', look: [1, .5] }); brakeblock(ctx, 700, 1500, 1.0, ss(seg(t, HIT.leder, HIT.leder + .6)));
  hammer(ctx, 560, 1440, -.6 + Math.abs(Math.sin(lt * 9)) * .8); ctx.restore(); tag(ctx, 'LEDER AUF DIE BREMSEN', 540, 380, ss(seg(t, HIT.schuster, HIT.schuster + .3)), S5, BLK, 50); };
// 58.1–60.1 HILL: uphill — the boys push
SC.HILL = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2, 1.0, 1.08, 540, 900); hillroad(ctx, lt); ctx.save(); ctx.translate(540, 1420); ctx.rotate(-.33); motorwagen(ctx, 0, 0, .9, lt * .4, { people: crew({ boys: false }) }); for (const [o, dx] of [[EUGEN, -440], [RICHARD, -560]]) person(ctx, { ...o, x: dx, y: 0, s: .9, face: 'surprised', look: [1, 0], armF: { a1: -.1, a2: 0 }, armB: { a1: -.2, a2: -.1 }, walk: lt * 1.5 }); ctx.restore(); ctx.restore();
  tag(ctx, 'AM BERG: SCHIEBEN!', 540, 380, ss(seg(t, HIT.berg, HIT.berg + .3)), S5, BLK, 52); };
// 60.1–62.25 ARRIVE: evening — Pforzheim, she made it
SC.ARRIVE = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.15, 1.0, 1.1, 540, 900); street(ctx, '#c98a5a', '#e6c89a', 1500, 5, 0); motorwagen(ctx, lerp(-200, 520, ss(clamp(lt / 1.6))), 1420, 1.0, lt, { people: crew({ face: 'laugh', bface: 'laugh' }) }); ctx.restore();
  tag(ctx, 'PFORZHEIM', 540, 380, ss(seg(t, HIT.ankunft, HIT.ankunft + .3)), GOLDT, S0, 60); };
// 62.25–64.75 TELEGRAM: "WIR SIND DA!"
SC.TELEGRAM = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); kenburns(ctx, lt, 2.5, 1.0, 1.12, 540, 760); telegram(ctx, 540, 760, seg(t, HIT.telegramm - .3, HIT.telegramm), 1.4); ctx.restore(); };
// 64.75–69.75 FAMOUS: everyone talks about the car — Carl improves it with her tips (lower gear for hills)
SC.FAMOUS = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); kenburns(ctx, lt, 5, 1.0, 1.08, 540, 760); motorwagen(ctx, 600, 1560, 1.0, 0, { move: 0 }); person(ctx, { ...CARL, x: 860, y: feet(1.2, 720), s: 1.2, face: 'laugh', look: [-1, 0] }); person(ctx, { ...BERTHA, x: 200, y: feet(1.3, 660), s: 1.3, face: 'laugh', look: [1, 0], ...P.point }); ctx.restore();
  tag(ctx, 'ALLE REDEN DARÜBER', 540, 380, ss(seg(t, HIT.auto - .6, HIT.auto - .3)), S5, BLK, 50); tag(ctx, 'DANK IHRER TIPPS', 540, 1480, ss(seg(t, HIT.besser, HIT.besser + .3)), GOLDT, S0, 54); };
// 69.75–74.95 LESSON: Bertha at the tiller in the warm light — MERK DIR
SC.LESSON = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 5.2, 1.0, 1.08, 540, 800); road2(ctx, lt * .5, 1000, '#d8c09a'); glowBurst(ctx, 540, 640, 600, 'rgba(255,220,150,.5)', 1); motorwagen(ctx, 560, 1700, 1.45, lt * .5, { people: crew({ face: 'smile' }) }); ctx.restore();
  tag(ctx, 'MERK DIR', 540, 330, ss(seg(t, HIT.lesson, HIT.lesson + .3)), GOLDT, S0, 62); };
// 74.95–end SIGN: she waves and drives off towards the horizon — FOLG MIR
SC.SIGN = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 5.5, 1.0, 1.06, 540, 900); road2(ctx, lt, 1000, '#d8c09a'); const k = ss(clamp(lt / 5)); motorwagen(ctx, lerp(560, 600, k), lerp(1650, 1150, k), lerp(1.3, .4, k), lt, { people: crew({ face: 'laugh' }), smoke: 1 }); ctx.restore();
  tag(ctx, '+ FOLG MIR', 540, 1460, ss(seg(t, SEC.SIGN.t0 + .7, SEC.SIGN.t0 + 1.1)), GOLDT, S0, 56); };


let CLOCK = 0;
const LIFT = .3, WASH = .7;
export function renderFilm(g, t) {
  CLOCK = t; const tt = Math.floor(t * 12 + 1e-6) / 12; setClock(tt);
  const sec = secAt(t), lt = Math.max(0, t - sec.t0);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = NIGHT; g.fillRect(0, 0, W, H);
  g.save(); SC[sec.name](g, lt, t); g.restore();
  const since = t - sec.t0; if (since < .1 && sec.t0 > 0) { g.save(); g.fillStyle = [S5, GOLDT, '#c9c2b2'][Math.round(sec.t0 * 7) % 3]; g.globalAlpha = .6 * (1 - since / .1); g.fillRect(0, 0, W, H); g.restore(); }
  engrave(g, t, { lift: LIFT, wash: WASH });
  spotgrade(g, t);   // v2 2026-12-19: dark edges + red spotlight, AFTER the engraving so the darks stay dark   // hand-coloured engraving (test 2026-12-15)
  for (const f of POST.splice(0)) f(g);
  chrome(g, t); cover(g, t); karaoke(g, t);   // no curtains on the opening any more (2026-12-13)
  paperFinish(g, W, H, .7);
}
function spotgrade(g, t) {
  g.save(); g.globalCompositeOperation = 'multiply'; const v = g.createRadialGradient(W / 2, 760, 260, W / 2, 820, 1200); v.addColorStop(0, '#fff8f0'); v.addColorStop(.55, '#b08070'); v.addColorStop(1, '#0e0504'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'screen'; const c = g.createLinearGradient(0, 0, 0, 1500); c.addColorStop(0, 'rgba(200,30,24,.55)'); c.addColorStop(1, 'rgba(200,30,24,0)'); g.fillStyle = c; const sw = Math.sin(t * .6) * 30;
  g.beginPath(); g.moveTo(W / 2 - 70 + sw, -20); g.lineTo(W / 2 + 70 + sw, -20); g.lineTo(W / 2 + 520, 1500); g.lineTo(W / 2 - 520, 1500); g.closePath(); g.fill(); g.restore();
}
// warm cinematic grade: soft vignette + warm lift
function grade(g, t) {
  g.save(); const v = g.createRadialGradient(W / 2, H * .45, H * .3, W / 2, H * .5, H * .78); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(14,6,0,.7)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(200,140,70,.22)'; g.fillRect(0, 0, W, H); g.restore();
}
// brand: credibility tag (top left) + gold logo (top right), always on
function chrome(g, t) {
  g.save(); g.font = '600 26px Jost'; g.letterSpacing = '5px'; g.fillStyle = 'rgba(0,0,0,.45)'; const w = g.measureText('• ILLUSTRATIVE REKONSTRUKTION').width;
  g.fillRect(48, 168, w + 28, 46); g.fillStyle = PARCH; g.textBaseline = 'middle'; g.fillText('• ILLUSTRATIVE REKONSTRUKTION', 62, 192); g.restore();
  g.save(); g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = '30px Slab'; g.lineWidth = 6; g.strokeStyle = BORDD; g.strokeText('ZEITREISE', 900, 186); g.fillStyle = GOLD; g.fillText('ZEITREISE', 900, 186);
  g.font = '600 20px Jost'; g.letterSpacing = '6px'; g.fillStyle = PARCH; g.fillText('GESCHICHTE', 900, 216); g.restore();
}
// series band (0–1.2 s only, small — the big gold title lives ONLY on poster.jpg made by poster.py; rule of 2026-12-13:
// a 5-s title card on frame 0 read as an ad and viewers left at 4.7 s). Edit SERIES / FOLGE per video.
const SERIES = 'VERRÜCKTE IDEEN', FOLGE = 'FOLGE 8';
function cover(g, t) {
  if (t > 1.2) return; const a = 1 - ss((t - .9) / .3);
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
