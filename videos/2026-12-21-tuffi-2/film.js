// Tuffi (Unglaubliche Zufälle · FOLGE 4) — dark spotlight engraving + ONE accent (Tuffi's red circus blanket).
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
// ================================================================ Tuffi sets (2026-12-21). Accent = Tuffi's RED circus blanket (gold fringe).
const ELE = '#8e8a86', ELED = '#5e5a58', STL = '#2e3238', CREAM = '#d8cfb4', CARB = '#3e4a64', WAT = '#5e706c', WATL = '#8a9a92', BRZ = '#8a6a3a', BRZD = '#5a4022';
const DIRK = { coat: '#2e3a2a', coatD: '#1e2a1c', legs: '#2a2420', hat: 'top', hair: '#3a2a1c', beard: 'kaiser', skin: SKIN, buttons: GOLDT, collar: 'white' };
const FOT = { coat: '#4a4038', coatD: '#2e2820', legs: '#2a2420', hat: 'cap', capCol: '#2a2420', hair: '#3a2a1c', skin: SKIN };
const DAME = { coat: '#7a5a6a', coatD: '#54404a', robe: true, hair: '#3a2a1c', longhair: '#3a2a1c', skin: SKIN, hat: 'bowler', capCol: '#4a3a40' }, HERR = { coat: '#3e3630', coatD: '#26201c', legs: '#2a2420', hair: '#1a120c', skin: SKIN, tie: '#8a7a62', hat: 'bowler', capCol: '#221c18' };
const TOWN1 = { coat: '#7a6a54', coatD: '#54483a', robe: true, hair: '#6a5a44', skin: SKIN, longhair: '#6a5a44' }, TOWN2 = { coat: '#6a5a44', coatD: '#4a3e2e', legs: '#3a3026', hat: 'cap', capCol: '#3a3026', hair: '#3a2a1c', skin: SKIN };
function wroom(ctx, top = SEP2, bot = SEP0, floor = 1520) { sepia(ctx, top, bot); for (let i = 0; i < 9; i++) ink(ctx, [[i * 140, 0], [i * 140, floor]], 3, { seed: 1800 + i, taper: false, color: SEP3 }); shape(ctx, rect(-80, floor, W + 160, H), { fill: '#6a5038', line: 4, seed: 1810, grain: .45 }); }
// place an elephant by where its EYE must be (eye = x + 270·s, base − 470·s)
const efeet = (s, eyeY) => eyeY + 470 * s, ex = (s, eyeX, dir = 1) => eyeX - 270 * s * dir;
function tube(c, w0, w1) { const P = spline(c, false, 6), L = [], R = []; for (let i = 0; i < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, i / (P.length - 1)) / 2;
  L.push([P[i][0] - dy / d * w, P[i][1] + dx / d * w]); R.push([P[i][0] + dy / d * w, P[i][1] - dx / d * w]); } return L.concat(R.reverse()); }
function elephant(ctx, x, base, s = 1, o = {}) {
  const dir = o.dir ?? 1, col = o.col || ELE, dk = o.dk || ELED, sw = o.walk != null ? Math.sin(o.walk * TAU) : 0;
  ctx.save(); ctx.translate(x, base); ctx.scale(s * dir, s); if (o.rot) { ctx.translate(0, -350); ctx.rotate(o.rot); ctx.translate(0, 350); }
  for (const [lx, i] of [[-140, 0], [130, 1]]) shape(ctx, rect(lx - 34 + sw * 12 * (i ? 1 : -1), -240, 68, 238), { fill: dk, line: 4, seed: 3000 + i, grain: .3 });
  ink(ctx, [[-255, -400], [-290, -320 + Math.sin(CLOCK * 4) * 12], [-282, -250]], 7, { seed: 3005, taper: true, color: dk });
  shape(ctx, ellipse(0, -360, 275, 195, 40), { fill: col, line: 5, seed: 3010, grain: .35, shade: [{ pts: [[-290, -300], [290, -300], [290, -150], [-290, -150]], color: dk, alpha: .45 }] });
  for (const [lx, i] of [[-190, 2], [95, 3]]) { const off = sw * 14 * (i === 2 ? 1 : -1); shape(ctx, [[lx - 40, -270], [lx + 40, -270], [lx + 38 + off, -4], [lx - 38 + off, -4]], { fill: col, line: 4.5, seed: 3002 + i, grain: .3, shade: [{ pts: [[lx + 12, -270], [lx + 40, -270], [lx + 38 + off, -4], [lx + 12 + off, -4]], color: dk, alpha: .4 }] });
    for (let k = 0; k < 3; k++) shape(ctx, ellipse(lx - 22 + k * 22 + off, -12, 9, 7, 10), { fill: '#d8d0c0', line: 2, seed: 3015, grain: 0 }); }
  if (o.blanket !== false) { shape(ctx, [[-170, -530], [140, -535], [165, -300], [-190, -300]], { fill: ACC, line: 4, seed: 3020, grain: .25, shade: [{ pts: [[60, -535], [140, -535], [165, -300], [80, -300]], color: ACCD, alpha: .5 }] });
    ink(ctx, [[-190, -312], [165, -312]], 12, { seed: 3021, taper: false, color: GOLDT }); for (let k = 0; k < 9; k++) shape(ctx, ellipse(-172 + k * 40, -290, 8, 13, 8), { fill: GOLDT, line: 1.5, seed: 3022, grain: 0 }); }
  ctx.save(); ctx.translate(230, -440); ctx.rotate(o.headRot || 0);
  shape(ctx, ellipse(20, 0, 150, 150, 36), { fill: col, line: 5, seed: 3030, grain: .35, shade: [{ pts: [[80, -150], [170, -150], [170, 150], [80, 150]], color: dk, alpha: .35 }] });
  const up = clamp(o.trunk ?? 0), wg = Math.sin(CLOCK * 3 + (o.seed || 0)) * 14;
  const DN = [[110, 10], [160, 90], [170, 210], [155, 320], [120 + wg, 370]], UP = [[110, -10], [190, -60], [250, -170], [255, -300], [210 + wg, -370]];
  const tr = DN.map((p, i) => [lerp(p[0], UP[i][0], up), lerp(p[1], UP[i][1], up)]);
  shape(ctx, tube(tr, 92, 40), { fill: col, line: 4.5, seed: 3031, grain: .3 }); for (let k = 1; k < 4; k++) { const p = tr[k]; ink(ctx, [[p[0] - 26, p[1]], [p[0] + 26, p[1] + 4]], 2.4, { seed: 3032 + k, taper: false, color: dk }); }
  if (o.tusk !== false) shape(ctx, [[120, 50], [150, 60], [190, 110], [170, 112]], { fill: '#efe6d2', line: 2.5, seed: 3036, grain: 0 });
  // ear in front (big african-ish flap reads as "elephant" in silhouette)
  const fl = Math.sin(CLOCK * (o.panic ? 14 : 3)) * (o.panic ? .12 : .05);
  ctx.save(); ctx.translate(-70, -10); ctx.rotate(fl); ctx.scale(.62, .7); shape(ctx, spline([[0, -110], [-120, -120], [-170, 0], [-110, 150], [0, 120], [20, 0]], true, 8), { fill: col, line: 4.5, seed: 3037, grain: .35, shade: [{ pts: [[-170, -130], [-60, -130], [-60, 160], [-170, 160]], color: dk, alpha: .45 }] }); ctx.restore();
  // eye
  const f = o.face || 'calm';
  if (f === 'panic') { shape(ctx, ellipse(60, -30, 26, 30, 16), { fill: '#f6f0e2', line: 3.5, seed: 3040, grain: 0 }); shape(ctx, ellipse(64, -28, 8, 8, 10), { fill: '#120a06', line: 0, seed: 3041, grain: 0 }); ink(ctx, [[30, -76], [62, -86], [96, -70]], 5, { seed: 3042, color: '#2a2420' }); }
  else if (f === 'happy') ink(ctx, [[42, -30], [60, -44], [80, -30]], 6, { seed: 3043, color: '#120a06' });
  else { shape(ctx, ellipse(60, -30, 11, 13, 12), { fill: '#120a06', line: 0, seed: 3044, grain: 0 }); shape(ctx, ellipse(63, -35, 3, 3, 6), { fill: '#f6f0e2', line: 0, seed: 3045, grain: 0 }); ink(ctx, [[42, -52], [80, -50]], 3, { seed: 3046, color: dk }); }
  if (f === 'happy' || o.smile) ink(ctx, [[70, 60], [100, 80], [128, 66]], 4, { seed: 3047, color: '#2a2420' });
  if (o.mouth) shape(ctx, ellipse(100, 80, 26, 30, 14), { fill: '#5a2a24', line: 3, seed: 3048, grain: 0 });
  ctx.restore(); ctx.restore(); }
// the Schwebebahn: steel girder track high over the river (supports = slanted A-legs)
function girder(ctx, y, ground = 1500, off = 0) { const c = STL;
  for (const xs of [-160, 440, 1040]) { const X = xs - off % 600; for (const d of [-1, 1]) ink(ctx, [[X + d * 230, ground], [X + d * 40, y + 90]], 24, { seed: 3100, taper: false, color: c }); for (let k = 1; k < 4; k++) { const yy = lerp(y + 90, ground, k / 4), w = lerp(40, 230, k / 4); ink(ctx, [[X - w, yy], [X + w, yy]], 9, { seed: 3101, taper: false, color: c }); } }
  shape(ctx, rect(-80, y, W + 160, 28), { fill: c, line: 4, seed: 3102, grain: .2 }); shape(ctx, rect(-80, y + 72, W + 160, 20), { fill: c, line: 4, seed: 3103, grain: .2 });
  for (let i = -2; i < 18; i++) { const x = i * 72 - off % 144; ink(ctx, [[x, y + 26], [x + 36, y + 74]], 6, { seed: 3104, taper: false, color: c }); ink(ctx, [[x + 36, y + 74], [x + 72, y + 26]], 6, { seed: 3105, taper: false, color: c }); } }
function swcar(ctx, x, y, s = 1, o = {}) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.sway || 0);
  for (const bx of [-200, 200]) { shape(ctx, rect(bx - 60, -40, 120, 44), { fill: '#3a3e44', line: 4, seed: 3110, grain: .2 }); ink(ctx, [[bx, 0], [bx - 20, 130]], 14, { seed: 3111, taper: false, color: '#2a2e34' }); }
  shape(ctx, rrect(-340, 120, 680, 240, 46), { fill: CREAM, line: 5, seed: 3112, grain: .3, shade: [{ pts: rect(-340, 290, 680, 70), color: CARB, alpha: .9 }] });
  for (let i = 0; i < 7; i++) { const wx = -306 + i * 90; shape(ctx, rect(wx, 156, 64, 92), { fill: '#3a3e44', line: 3, seed: 3113 + i, grain: .1 }); if (o.ele && (i === 3 || i === 4)) shape(ctx, ellipse(wx + 32, 230, 34, 40, 12), { fill: ELE, line: 2, seed: 3120, grain: .2 }); if (o.heads) shape(ctx, ellipse(wx + 32, 222, 16, 18, 10), { fill: SKIN, line: 2, seed: 3121 + i, grain: 0 }); }
  if (o.hole > 0) { const k = clamp(o.hole), cx = 190, cy = 240, P = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = (60 + 50 * hash(i, 7)) * k; P.push([cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r]); }
    shape(ctx, P, { fill: '#1a1410', line: 4, seed: 3125, grain: 0 }); for (let i = 0; i < 8; i++) { const a = -1.2 + i * .35, r = 90 + k * 160 * hash(i, 3); shape(ctx, rect(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .8, 34, 12), { fill: CREAM, line: 2, seed: 3126 + i, grain: 0 }); } }
  ctx.restore(); }
function river(ctx, y, lt = 0) { const g = ctx.createLinearGradient(0, y, 0, H); g.addColorStop(0, WATL); g.addColorStop(1, WAT); ctx.fillStyle = g; ctx.fillRect(-80, y, W + 160, H - y + 80);
  for (let i = 0; i < 14; i++) { const yy = y + 30 + i * 40 + i * i * 2, x = (hash(i, 5) * 900 + lt * 40 * (i % 2 ? 1 : -1)) % 1100 - 60; ink(ctx, [[x, yy], [x + 120 + i * 8, yy]], 3, { seed: 3130 + i, taper: true, color: '#e6ecea' }); } }
function banks(ctx, y) { shape(ctx, [[-80, y - 40], [220, y - 10], [160, H + 80], [-80, H + 80]], { fill: '#6a5a3e', line: 4, seed: 3135, grain: .45 }); shape(ctx, [[W + 80, y - 40], [860, y - 10], [920, H + 80], [W + 80, H + 80]], { fill: '#6a5a3e', line: 4, seed: 3136, grain: .45 }); }
function splash(ctx, x, y, k, s = 1) { if (k <= 0 || k >= 1) return; const e = eo(k);
  shape(ctx, ellipse(x, y + 20 * s, (200 + 260 * e) * s, (40 + 40 * e) * s, 30), { fill: '#eef3f0', line: 3, seed: 3139, grain: .2, alpha: 1 - k * .6 });
  for (let i = 0; i < 18; i++) { const a = -Math.PI * (.12 + .76 * i / 17), r = (260 + 320 * hash(i, 11)) * s * e, x1 = x + Math.cos(a) * r * .9, y1 = y + Math.sin(a) * r * 1.5 + k * k * 300 * s;
    ink(ctx, [[x + Math.cos(a) * 60 * s, y], [lerp(x, x1, .6), lerp(y, y1, .6) - 40 * s], [x1, y1]], 22 * s * (1 - k * .6), { seed: 3140 + i, taper: true, color: '#eef3f0' });
    shape(ctx, ellipse(x1, y1 - 10 * s, 14 * s, 16 * s, 10), { fill: '#eef3f0', line: 2, seed: 3160 + i, grain: 0 }); } }
function tent(ctx, x, base, s = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); for (let i = 0; i < 8; i++) { const a = -380 + i * 95; shape(ctx, rect(a, -260, 95, 260), { fill: i % 2 ? '#e6d8bc' : '#8a5a36', line: 4, seed: 3160 + i, grain: .3 }); shape(ctx, [[0, -720], [a, -260], [a + 95, -260]], { fill: i % 2 ? '#e6d8bc' : '#8a5a36', line: 4, seed: 3170 + i, grain: .3 }); }
  shape(ctx, [[-60, 0], [60, 0], [40, -200], [-40, -200]], { fill: '#2a1e16', line: 4, seed: 3180, grain: .2 }); ink(ctx, [[0, -720], [0, -840]], 6, { seed: 3181, taper: false, color: '#2a2018' }); shape(ctx, [[0, -840], [90, -815], [0, -790]], { fill: GOLDT, line: 3, seed: 3182, grain: .1 }); ctx.restore(); }
function camera(ctx, x, y, s = 1, flash = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, rect(-56, -44, 112, 88), { fill: '#24201c', line: 4, seed: 3190, grain: .2 }); shape(ctx, ellipse(0, 0, 28, 28, 16), { fill: '#6a7078', line: 3, seed: 3191, grain: 0 }); shape(ctx, ellipse(0, 0, 14, 14, 12), { fill: '#141414', line: 0, seed: 3192, grain: 0 });
  ink(ctx, [[40, -44], [52, -90]], 5, { seed: 3193, taper: false, color: '#24201c' }); shape(ctx, ellipse(52, -110, 34, 22, 14), { fill: '#c9c2b2', line: 3, seed: 3194, grain: 0 }); ctx.restore(); if (flash > 0) glowBurst(ctx, x + 52 * s, y - 110 * s, 360 * s, 'rgba(255,250,230,.95)', flash); }
function inside(ctx, lt, sh = 0) { ctx.translate(sh * Math.sin(lt * 47) * 16, sh * Math.cos(lt * 39) * 10); sepia(ctx, '#b8a07a', '#8a7a5a');
  for (let i = 0; i < 3; i++) { const x = 70 + i * 330; shape(ctx, rect(x, 280, 280, 400), { fill: '#3a2e22', line: 5, seed: 3200 + i, grain: .2 }); shape(ctx, rect(x + 18, 298, 244, 364), { fill: SEP0, line: 3, seed: 3203 + i, grain: .1 });
    ctx.save(); ctx.beginPath(); ctx.rect(x + 18, 298, 244, 364); ctx.clip(); for (let k = -2; k < 6; k++) { const xx = x + 18 + k * 90 - (lt * 260) % 90; ink(ctx, [[xx, 298], [xx + 90, 662]], 6, { seed: 3206, taper: false, color: STL }); } ctx.restore(); }
  for (let i = 0; i < 6; i++) { const x = 120 + i * 170; ink(ctx, [[x, 0], [x, 180]], 4, { seed: 3210, taper: false, color: '#3a2e22' }); shape(ctx, ellipse(x, 200, 20, 24, 12), { fill: 'none', line: 4, seed: 3211, grain: 0 }); }
  shape(ctx, rect(-80, 1560, W + 160, 500), { fill: '#6a4a2e', line: 4, seed: 3212, grain: .45 }); }
function street(ctx, top = SEP2, bot = SEP0, ground = 1500, seed = 1, lt = 0) { sepia(ctx, top, bot); town(ctx, ground - 40, 1.1, seed, 0); shape(ctx, rect(-80, ground - 40, W + 160, H), { fill: '#8a7a5a', line: 4, seed: 2400, grain: .45 });
  for (let i = 0; i < 8; i++) for (let j = 0; j < 10; j++) { const y = ground + i * i * 10 + i * 20, x = ((j * 130 + (i % 2) * 65 - lt * 200 * (seed % 2 ? 1 : 0)) % 1300 + 1300) % 1300 - 110; ink(ctx, [[x, y], [x + 90, y]], 2.4, { seed: 2401 + i, taper: false, color: SEP3 }); } }
function plinth(ctx, x, base, w = 260) { shape(ctx, rect(x - w / 2, base - 120, w, 120), { fill: '#8a8478', line: 5, seed: 3220, grain: .4 }); }
// ================================================================ scenes
const SC = {};
// 0–5.4 HOOK: Tuffi's panicked face in the car (frame 0) — 1.22 the wall bursts — 2.2 wide: the hanging car — 3.47 she falls 10 m — 4.53 splash
SC.HOOK = (ctx, lt, t) => { ctx.save(); const shot = t < HIT.c1 ? 0 : t < HIT.c2 ? 1 : t < HIT.c3 ? 2 : t < HIT.c4 ? 3 : 4;
  if (shot === 0) { kenburns(ctx, t, 1.22, 1.0, 1.1, 640, 760); inside(ctx, lt, .8); person(ctx, { ...FOT, x: 900, y: feet(1.0, 880), s: 1.0, face: 'surprised', look: [-1, 0] }); elephant(ctx, ex(2.0, 640), efeet(2.0, 760), 2.0, { face: 'panic', panic: 1, trunk: 1, mouth: 1, seed: 1 }); }
  else if (shot === 1) { kenburns(ctx, t - HIT.c1, 1, 1.0, 1.08, 540, 700); sepia(ctx, SEP1, SEP0); girder(ctx, 120, 2400); swcar(ctx, 420, 250, 1.6, { hole: ss(seg(t, HIT.c1, HIT.c1 + .35)), heads: 1 }); elephant(ctx, lerp(560, 640, ss(seg(t, HIT.c1, HIT.c2))), efeet(1.0, 690), 1.0, { face: 'panic', panic: 1, trunk: .8, rot: .25 }); }
  else if (shot === 2) { kenburns(ctx, t - HIT.c2, 1.3, 1.0, 1.06, 540, 800); sepia(ctx, SEP1, SEP0); banks(ctx, 1300); river(ctx, 1300, lt); girder(ctx, 360, 1350, lt * 120); swcar(ctx, 540, 490, .9, { hole: 1, heads: 1, sway: .05 * Math.sin(lt * 5) }); const k = ss(seg(t, HIT.c2 + .3, HIT.c3)); elephant(ctx, 700, lerp(900, 1120, k), .45, { face: 'panic', trunk: 1, rot: .6 * k }); }
  else if (shot === 3) { kenburns(ctx, t - HIT.c3, 1.1, 1.0, 1.1, 540, 700); sepia(ctx, SEP1, SEP0); for (let i = 0; i < 9; i++) { const x = 120 + i * 110; ink(ctx, [[x, 200 + (i % 3) * 160 + (lt * 900) % 300], [x, 520 + (i % 3) * 160 + (lt * 900) % 300]], 5, { seed: 3230 + i, taper: true, color: SEP3 }); }
    elephant(ctx, ex(1.3, 600), efeet(1.3, 640 + lt * 60), 1.3, { face: 'panic', panic: 1, trunk: 1, rot: .35, mouth: 1 }); }
  else { kenburns(ctx, t - HIT.c4, .9, 1.15, 1.0, 540, 1300); sepia(ctx, SEP1, SEP0); banks(ctx, 1250); river(ctx, 1250, lt); splash(ctx, 540, 1330, seg(t, HIT.c4, HIT.c4 + .85), 1.5); }
  ctx.restore();
  if (t < 2.6) tag(ctx, 'ELEFANT SPRINGT AUS BAHN!', 540, 430, 1, ACC, S5, 58);
  if (shot === 3) stamp(ctx, 540, 1500, '10 METER', seg(t, HIT.c3, HIT.c3 + .5), -.08, 140, ACC); };
// 5.4–8.5 WUPPERTAL: the town, the Schwebebahn over the river — JULI 1950
SC.WUPPERTAL = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.1, 1.0, 1.1, 540, 900); sepia(ctx, SEP1, SEP0); town(ctx, 1260, 1.1, 3, 1); banks(ctx, 1300); river(ctx, 1300, lt); girder(ctx, 560, 1380, lt * 60); swcar(ctx, lerp(1300, 200, lt / 3.1), 690, .7, { heads: 1 }); ctx.restore();
  tag(ctx, 'WUPPERTAL', 540, 380, ss(seg(t, HIT.wupp, HIT.wupp + .3)), S5, BLK, 60); stamp(ctx, 540, 1500, 'JULI 1950', seg(t, HIT.juli, HIT.juli + .5), -.08, 130, ACC); };
// 8.5–10.7 CIRCUS: the big top in town
SC.CIRCUS = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.2, 1.0, 1.1, 540, 900); sepia(ctx, SEP1, SEP0); shape(ctx, rect(-80, 1500, W + 160, 600), { fill: '#8a7a5a', line: 4, seed: 3240, grain: .45 }); tent(ctx, 540, 1500, 1.15);
  for (let i = 0; i < 4; i++) person(ctx, { ...[DAME, HERR, TOWN1, TOWN2][i], x: ((lt * 110 + i * 300) % 1400) - 160, y: 1880, s: .85, walk: lt * 1.3 + i, face: 'smile', look: [1, 0] }); ctx.restore();
  tag(ctx, 'ZIRKUS ALTHOFF', 540, 380, ss(seg(t, HIT.althoff, HIT.althoff + .3)), S5, BLK, 58); };
// 10.7–13.7 DIRECTOR: the circus director gets an idea — WERBUNG!
SC.DIRECTOR = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); const c = t > HIT.idee; kenburns(ctx, c ? t - HIT.idee : lt, 1.5, c ? 1.3 : 1.0, c ? 1.4 : 1.1, 540, 640); tent(ctx, 900, 1540, .5);
  person(ctx, { ...DIRK, x: 540, y: feet(1.6, 640), s: 1.6, face: c ? 'laugh' : 'neutral', look: c ? [.3, -1] : [0, 0], ...(c ? P.point : {}) }); ctx.restore();
  if (c) glowBurst(ctx, 760, 420, 160, 'rgba(255,220,150,.7)', ss(seg(t, HIT.idee, HIT.idee + .3)));
  tag(ctx, 'WERBUNG!', 540, 1480, ss(seg(t, HIT.werbung, HIT.werbung + .3)), GOLDT, S0, 62); };
// 13.7–15.6 TUFFI: our heroine — young Tuffi in her red blanket
SC.TUFFI = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); kenburns(ctx, lt, 1.9, 1.15, 1.3, 660, 700); elephant(ctx, ex(1.4, 660), efeet(1.4, 700), 1.4, { face: 'calm', smile: 1, trunk: .3 + .2 * Math.sin(lt * 2), seed: 2 }); ctx.restore();
  tag(ctx, 'TUFFI', 540, 1480, ss(seg(t, HIT.tuffi, HIT.tuffi + .3)), GOLDT, S0, 66); };
// 15.6–20.0 BAHN: the Schwebebahn — the train that HANGS over the Wupper
SC.BAHN = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 4.4, 1.2, 1.0, 540, 700); sepia(ctx, SEP1, SEP0); banks(ctx, 1200); river(ctx, 1200, lt); girder(ctx, 330, 1250, lt * 80); swcar(ctx, lerp(900, 300, lt / 4.4), 460, 1.0, { heads: 1, sway: .03 * Math.sin(lt * 3) }); ctx.restore();
  tag(ctx, 'SCHWEBEBAHN', 540, 1480, ss(seg(t, HIT.schwebe, HIT.schwebe + .3)), S5, BLK, 58); arrow(ctx, 900, 1380, 900, 1250, ss(seg(t, HIT.wupper, HIT.wupper + .4)), ACC, 14); tag(ctx, 'WUPPER', 760, 1700, ss(seg(t, HIT.wupper, HIT.wupper + .3)), GOLDT, S0, 50); };
// 20.0–22.1 YOUNG: only four years old — small Tuffi next to the director
SC.YOUNG = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); kenburns(ctx, lt, 2.1, 1.0, 1.08, 540, 800); person(ctx, { ...DIRK, x: 280, y: feet(1.3, 700), s: 1.3, face: 'smile', look: [1, .3], armF: { a1: .4, a2: .9 }, handF: 'open' });
  elephant(ctx, ex(1.0, 820), efeet(1.0, 820), 1.0, { face: 'calm', smile: 1, trunk: .5, walk: null }); ctx.restore(); stamp(ctx, 540, 380, 'ERST 4 JAHRE', seg(t, HIT.vier, HIT.vier + .5), -.08, 110, ACC); };
// 22.1–26.6 PRESS: photographers (flash!), reporters, passengers squeeze in
SC.PRESS = (ctx, lt, t) => { street(ctx, SEP1, SEP0, 1500, 4, 0); ctx.save(); kenburns(ctx, lt, 4.5, 1.0, 1.1, 540, 760); girder(ctx, 120, 1500);
  person(ctx, { ...FOT, x: 220, y: feet(1.3, 700), s: 1.3, face: 'smile', look: [1, 0], armF: { a1: -.3, a2: -.9 }, handF: 'grip' }); camera(ctx, 300, 640, 1.2, 1 - ss(seg(t, HIT.foto, HIT.foto + .4)));
  if (t > HIT.reporter) person(ctx, { ...HERR, x: 540, y: feet(1.3, 720), s: 1.3, face: 'neutral', look: [0, .4], ...P.write(lt) });
  if (t > HIT.gaeste) for (let i = 0; i < 3; i++) person(ctx, { ...[DAME, TOWN2, TOWN1][i], x: 760 + i * 120 - lerp(0, 120, ss(seg(t, HIT.draengen, HIT.draengen + 1))), y: feet(1.1, 760 + i * 30), s: 1.1, face: 'surprised', look: [-1, 0] });
  ctx.restore(); tag(ctx, ['FOTOGRAFEN', 'REPORTER', 'FAHRGÄSTE'][t < HIT.reporter ? 0 : t < HIT.gaeste ? 1 : 2], 540, 1480, ss(seg(t, HIT.foto, HIT.foto + .3)), S5, BLK, 56); };
// 26.6–28.3 DEPART: the car pulls away, Tuffi in the windows
SC.DEPART = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.7, 1.0, 1.1, 540, 700); sepia(ctx, SEP1, SEP0); banks(ctx, 1250); river(ctx, 1250, lt); girder(ctx, 360, 1300, lt * 200); swcar(ctx, 540, 490, 1.2, { ele: 1, heads: 1, sway: .04 * Math.sin(lt * 6) }); ctx.restore(); };
// 28.3–30.3 INSIDE: in the car — it jolts (28.51), it's tight (29.65: closer)
SC.INSIDE = (ctx, lt, t) => { ctx.save(); const c = t > HIT.eng; kenburns(ctx, lt, 2, c ? 1.25 : 1.0, c ? 1.35 : 1.05, 540, 760); inside(ctx, lt, t > HIT.ruckelt ? 1 : 0);
  elephant(ctx, ex(1.3, 640), efeet(1.3, 760), 1.3, { face: 'calm', trunk: .2, seed: 3 }); for (let i = 0; i < 4; i++) person(ctx, { ...[FOT, HERR, DAME, TOWN2][i], x: [120, 960, 870, 200][i], y: feet([1.0, 1.0, .9, .9][i], [660, 660, 700, 700][i]), s: [1.0, 1.0, .9, .9][i], face: 'surprised', look: [i % 2 ? -1 : 1, 0] }); ctx.restore();
  tag(ctx, t < HIT.eng ? 'ES RUCKELT' : 'ES IST ENG', 540, 1480, ss(seg(t, HIT.ruckelt, HIT.ruckelt + .3)), S5, BLK, 56); };
// 30.3–31.9 PANIC: Tuffi's eye goes wide — PANIK
SC.PANIC = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.6, 1.6, 1.9, 640, 700); inside(ctx, lt, 1.2); elephant(ctx, ex(1.6, 640), efeet(1.6, 700), 1.6, { face: 'panic', panic: 1, trunk: 1, mouth: 1, seed: 4 }); ctx.restore();
  stamp(ctx, 540, 1500, 'PANIK!', seg(t, HIT.panik, HIT.panik + .4), -.1, 170, ACC); };
// 31.9–34.3 STOMP: she stamps and hits the side wall — cracks run up the wall
SC.STOMP = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.4, 1.0, 1.08, 540, 760); inside(ctx, lt, 1.6); const k = ss(seg(t, HIT.stoesst, HIT.wand + .3)); crack(ctx, 900, 300, 1500, k, 26, 3); crack(ctx, 980, 260, 1300, k * .8, 20, 5);
  elephant(ctx, ex(1.3, 600) + 60 * Math.sin(lt * 9) * k, efeet(1.3, 760) - Math.abs(Math.sin(lt * 7)) * 30, 1.3, { face: 'panic', panic: 1, trunk: .8, headRot: -.2 * k, walk: lt * 2 }); ctx.restore(); };
// 34.3–36.9 BREAK: the side wall bursts — daylight through the hole
SC.BREAK = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.6, 1.0, 1.15, 540, 700); sepia(ctx, SEP1, SEP0); girder(ctx, 120, 2400); swcar(ctx, 420, 250, 1.6, { hole: ss(seg(t, HIT.durch, HIT.durch + .4)), heads: 1, sway: .06 * Math.sin(lt * 9) });
  if (t > HIT.durch) elephant(ctx, lerp(520, 660, ss(seg(t, HIT.durch, HIT.durch + 1.2))), efeet(1.0, 690), 1.0, { face: 'panic', panic: 1, trunk: 1, rot: .2 }); ctx.restore();
  stamp(ctx, 540, 1500, 'DURCH DIE WAND!', seg(t, HIT.seite, HIT.seite + .5), -.08, 100, ACC); };
// 36.9–40.6 QUESTION: the passengers stare through the hole at you — what would you have done?
SC.QUESTION = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.7, 1.1, 1.25, 540, 680); inside(ctx, lt, .3); shape(ctx, [[700, 420], [1000, 380], [1060, 900], [760, 960], [720, 700]], { fill: SEP0, line: 6, seed: 3250, grain: .2 });
  person(ctx, { ...HERR, x: 330, y: feet(1.5, 660), s: 1.5, face: 'surprised', look: [0, 0], ...P.shrug(.6) }); person(ctx, { ...DAME, x: 700, y: feet(1.2, 720), s: 1.2, face: 'surprised', look: [0, 0] }); ctx.restore();
  tag(ctx, 'WAS HÄTTEST DU GEMACHT?', 540, 380, ss(seg(t, HIT.question + .9, HIT.question + 1.2)), S5, BLK, 48); tag(ctx, "SCHREIB'S MIR!", 540, 1490, ss(seg(t, HIT.write, HIT.write + .3)), GOLDT, S0, 56); };
// 40.6–42.4 FALL: Tuffi falls past the steel legs
SC.FALL = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.8, 1.0, 1.1, 540, 700); sepia(ctx, SEP1, SEP0); ctx.save(); ctx.translate(0, -lt * 500); girder(ctx, 60, 2600); ctx.restore();
  for (let i = 0; i < 9; i++) { const x = 120 + i * 110; ink(ctx, [[x, 100 + (i % 3) * 200 + (lt * 1200) % 400], [x, 400 + (i % 3) * 200 + (lt * 1200) % 400]], 5, { seed: 3260 + i, taper: true, color: SEP3 }); }
  elephant(ctx, ex(1.2, 600), efeet(1.2, 700), 1.2, { face: 'panic', panic: 1, trunk: 1, rot: .4 + lt * .1, mouth: 1 }); ctx.restore(); tag(ctx, 'IN DIE TIEFE', 540, 1480, ss(seg(t, HIT.tiefe, HIT.tiefe + .3)), S5, BLK, 56); };
// 42.4–43.9 WATER: SPLASH into the Wupper
SC.WATER = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.5, 1.0, 1.1, 540, 1200); sepia(ctx, SEP1, SEP0); banks(ctx, 1150); river(ctx, 1150, lt); girder(ctx, -40, 1200);
  if (t < HIT.wupper2) elephant(ctx, 420, lerp(700, 1300, ss(seg(t, SEC.WATER.t0, HIT.wupper2))), .7, { face: 'panic', trunk: 1, rot: .5 }); splash(ctx, 540, 1240, seg(t, HIT.wupper2, HIT.wupper2 + .8), 1.6); ctx.restore();
  tag(ctx, 'IN DIE WUPPER', 540, 380, ss(seg(t, HIT.wupper2, HIT.wupper2 + .3)), S5, BLK, 56); };
// 43.9–45.6 BREATH: on the bank people hold their breath
SC.BREATH = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.7, 1.0, 1.1, 540, 700); sepia(ctx, SEP1, SEP0); river(ctx, 1500, lt); for (const [o, x, i] of [[DAME, 200, 0], [HERR, 540, 1], [TOWN2, 880, 2]]) person(ctx, { ...o, x, y: feet(1.3, 680 + i * 20), s: 1.3, face: 'surprised', look: [0, .5], armF: { a1: -1.6, a2: -2.6 }, handF: 'open' }); ctx.restore();
  tag(ctx, 'STILLE …', 540, 1480, ss(seg(t, HIT.atem, HIT.atem + .3)), S5, BLK, 56); };
// 45.6–47.55 UP: she gets up! trunk high
SC.UP = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.9, 1.0, 1.12, 640, 700); sepia(ctx, SEP1, SEP0); river(ctx, 1150, lt); const k = ss(seg(t, HIT.steht - .2, HIT.auf));
  elephant(ctx, ex(1.4, 640), efeet(1.4, 700) + (1 - k) * 300, 1.4, { face: k > .5 ? 'calm' : 'panic', trunk: k, smile: k > .8, seed: 5 }); shape(ctx, rect(-80, 1500, W + 160, 500), { fill: WAT, line: 0, seed: 3270, grain: .3, alpha: .85 }); ctx.restore();
  tag(ctx, 'SIE STEHT AUF!', 540, 1480, ss(seg(t, HIT.auf, HIT.auf + .3)), GOLDT, S0, 60); };
// 47.55–51.3 MUD: shallow water, mud — only a few scratches
SC.MUD = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.7, 1.0, 1.1, 540, 800); sepia(ctx, SEP1, SEP0); banks(ctx, 1150); river(ctx, 1150, lt); shape(ctx, ellipse(560, 1640, 520, 160, 30), { fill: '#6a5038', line: 4, seed: 3275, grain: .5 });
  elephant(ctx, ex(1.1, 640), efeet(1.1, 820), 1.1, { face: 'calm', trunk: .3, seed: 6 }); if (t > HIT.kratzer) for (let i = 0; i < 3; i++) ink(ctx, [[460 + i * 30, 1320], [490 + i * 30, 1380]], 4, { seed: 3276 + i, taper: true, color: ACCD }); ctx.restore();
  tag(ctx, t < HIT.kratzer ? 'FLACHES WASSER' : 'NUR KRATZER', 540, 380, ss(seg(t, HIT.wasser, HIT.wasser + .3)), S5, BLK, 54); };
// 51.3–55.55 NOFOTO: the craziest part — no real photo of the jump
SC.NOFOTO = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); kenburns(ctx, lt, 4.2, 1.0, 1.12, 540, 700); camera(ctx, 540, 720, 3.0, 0); ctx.restore();
  tag(ctx, 'DAS VERRÜCKTESTE', 540, 380, ss(seg(t, HIT.verrueckt, HIT.verrueckt + .3)), GOLDT, S0, 54); stamp(ctx, 540, 1500, 'KEIN FOTO!', seg(t, HIT.kein, HIT.kein + .5), -.1, 150, ACC); };
// 55.55–57.95 INBAHN: the photographers were all IN the car
SC.INBAHN = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.4, 1.0, 1.1, 540, 700); inside(ctx, lt, .2); for (let i = 0; i < 3; i++) { person(ctx, { ...FOT, x: 220 + i * 320, y: feet(1.2, 680 + i * 20), s: 1.2, face: i === 1 ? 'surprised' : 'sad', look: [0, 0] }); camera(ctx, 220 + i * 320, 960, .9, 0); } ctx.restore();
  tag(ctx, 'ALLE IN DER BAHN', 540, 1480, ss(seg(t, HIT.bahn2 - .4, HIT.bahn2)), S5, BLK, 54); };
// 57.95–60.27 MONTAGE: the famous picture — cut and glued
SC.MONTAGE = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); kenburns(ctx, lt, 2.3, 1.0, 1.1, 540, 760); oldframe(ctx, 540, 740, 760, 860); ctx.save(); ctx.beginPath(); ctx.rect(160, 310, 760, 860); ctx.clip();
  sepia(ctx, '#c9b48a', '#e6d8bc'); river(ctx, 950, 0); girder(ctx, 400, 1000); swcar(ctx, 540, 520, .6, { hole: 1 }); elephant(ctx, 560, 860, .4, { face: 'panic', trunk: 1, rot: .5 }); ctx.restore();
  ink(ctx, [[160, 820], [920, 760]], 5, { seed: 3280, taper: false, breaks: .5, color: '#24201c' }); for (const x of [260, 820]) shape(ctx, rect(x - 50, 770, 100, 40), { fill: 'rgba(230,220,190,.8)', line: 2, seed: 3281, grain: .2 }); ctx.restore();
  stamp(ctx, 540, 1500, 'MONTAGE', seg(t, HIT.montage, HIT.montage + .5), -.08, 150, ACC); };
// 60.27–63.55 LIFE: Tuffi lives almost 40 more years in the circus
SC.LIFE = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.3, 1.0, 1.08, 540, 900); sepia(ctx, SEP1, SEP0); shape(ctx, rect(-80, 1500, W + 160, 600), { fill: '#8a7a5a', line: 4, seed: 3285, grain: .45 }); tent(ctx, 300, 1500, .8);
  elephant(ctx, ex(1.0, 760), efeet(1.0, 820), 1.0, { face: 'happy', trunk: .5 + .3 * Math.sin(lt * 2), seed: 7 }); ctx.restore(); tag(ctx, 'FAST 40 JAHRE', 540, 380, ss(seg(t, HIT.vierzig, HIT.vierzig + .3)), GOLDT, S0, 58); };
// 63.55–68.0 BRONZE: today a bronze elephant stands in the Wupper under the Schwebebahn
SC.BRONZE = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 4.4, 1.15, 1.0, 540, 760); sepia(ctx, SEP1, SEP0); banks(ctx, 1150); river(ctx, 1150, lt); girder(ctx, 200, 1150); swcar(ctx, lerp(1400, -300, lt / 4.4), 330, .7, { heads: 1 });
  plinth(ctx, 380, 1460, 600); elephant(ctx, ex(.9, 600), 1340, .9, { col: BRZ, dk: BRZD, blanket: false, face: 'calm', trunk: .9 }); ctx.restore(); tag(ctx, 'AUS BRONZE', 540, 1560, ss(seg(t, HIT.bronze, HIT.bronze + .3)), GOLDT, S0, 56); };
// 68.0–72.15 LESSON: Tuffi in the shallow water at sunrise, trunk up — MERK DIR
SC.LESSON = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 4.1, 1.0, 1.08, 640, 760); sepia(ctx, SEP1, SEP0); glowBurst(ctx, 540, 640, 600, 'rgba(255,220,150,.5)', 1); river(ctx, 1300, lt);
  elephant(ctx, ex(1.3, 660), efeet(1.3, 760), 1.3, { face: 'happy', trunk: ss(seg(t, HIT.courage, HIT.courage + .6)) * .9 + .1, seed: 8 }); shape(ctx, rect(-80, 1560, W + 160, 500), { fill: WAT, line: 0, seed: 3290, grain: .3, alpha: .8 }); ctx.restore();
  tag(ctx, 'MERK DIR', 540, 330, ss(seg(t, HIT.lesson, HIT.lesson + .3)), GOLDT, S0, 62); };
// 72.15–end SIGN: the Schwebebahn glides by, Tuffi waves her trunk — FOLG MIR
SC.SIGN = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 5.5, 1.0, 1.06, 540, 800); sepia(ctx, SEP1, SEP0); banks(ctx, 1250); river(ctx, 1250, lt); girder(ctx, 260, 1300, lt * 60); swcar(ctx, lerp(1300, 200, lt / 5.5), 390, .8, { heads: 1 });
  elephant(ctx, ex(.9, 600), efeet(.9, 880), .9, { face: 'happy', trunk: .6 + .4 * Math.sin(lt * 4), seed: 9 }); ctx.restore(); tag(ctx, '+ FOLG MIR', 540, 1460, ss(seg(t, SEC.SIGN.t0 + .7, SEC.SIGN.t0 + 1.1)), GOLDT, S0, 56); };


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
const SERIES = 'UNGLAUBLICHE ZUFÄLLE', FOLGE = 'FOLGE 4';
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
