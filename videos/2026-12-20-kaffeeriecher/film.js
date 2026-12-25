// Die Kaffeeriecher (Verrückte Ideen · FOLGE 5) — dark spotlight engraving + ONE accent (the gold coffee aroma).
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
// ================================================================ Kaffeeriecher sets (2026-12-20). Accent = the GOLD coffee aroma.
const BEANC = '#4a2a16', BEANL = '#7a4a26', AROMA = '#e8b04a', PBLUE = '#2e3e66', PBLUED = '#1c2644';
const ANNA = { coat: '#6e4c36', coatD: '#4a3224', robe: true, hair: '#4e3222', longhair: '#4e3222', skin: SKIN, collar: 'white', long: true };
const SNIF = { coat: '#4a5670', coatD: '#2e384c', legs: '#3a3026', hat: 'tricorn', hair: '#cfc8ba', beard: 'walrus', skin: SKIN, buttons: '#a88c62' };
const FRITZ = { coat: PBLUE, coatD: PBLUED, legs: '#d8ccb0', hat: 'tricorn', hair: '#d6d0c4', skin: SKIN, buttons: GOLDT, sash: '#a8781a' };
const HERALD = { coat: '#7a1e2c', coatD: '#4e0f1a', legs: '#2a2420', hat: 'tricorn', hair: '#3a2a1c', skin: SKIN, buttons: GOLDT };
const TOWN1 = { coat: '#7a6a54', coatD: '#54483a', robe: true, hair: '#6a5a44', skin: SKIN, longhair: '#6a5a44' }, TOWN2 = { coat: '#6a5a44', coatD: '#4a3e2e', legs: '#3a3026', hat: 'cap', capCol: '#3a3026', hair: '#3a2a1c', skin: SKIN };
function wroom(ctx, top = SEP2, bot = SEP0, floor = 1520) { sepia(ctx, top, bot); for (let i = 0; i < 9; i++) ink(ctx, [[i * 140, 0], [i * 140, floor]], 3, { seed: 1800 + i, taper: false, color: SEP3 });
  shape(ctx, rect(-80, floor, W + 160, H), { fill: '#8a6a48', line: 4, seed: 1810, grain: .45 }); for (let i = 0; i < 6; i++) ink(ctx, [[-80, floor + 40 + i * i * 14], [W + 80, floor + 40 + i * i * 14]], 3, { seed: 1811 + i, taper: false, color: SEP4 }); }
function wall(ctx, top = SEP2, bot = SEP1, ground = 1340) { sepia(ctx, top, bot); for (let r = 0; r < 14; r++) for (let c = 0; c < 7; c++) { const x = c * 180 - (r % 2) * 90, y = r * 96; ink(ctx, [[x, y], [x + 170, y]], 2.4, { seed: 2000 + r, taper: false, color: SEP3 }); ink(ctx, [[x, y], [x, y + 96]], 2.4, { seed: 2020 + c, taper: false, color: SEP3 }); }
  shape(ctx, rect(-80, ground, W + 160, H), { fill: '#7a6a50', line: 4, seed: 2040, grain: .5 }); for (let i = 0; i < 7; i++) ink(ctx, [[-80, ground + 30 + i * i * 12], [W + 80, ground + 24 + i * i * 12]], 3, { seed: 2041 + i, taper: false, color: SEP4 }); }
function bean(ctx, x, y, r = 14, rot = 0, seed = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); shape(ctx, ellipse(0, 0, r, r * .72, 14), { fill: hash(seed, 3) > .5 ? BEANC : BEANL, line: Math.max(1.6, r * .12), seed: 2100 + seed % 7, grain: .2 }); ink(ctx, [[-r * .7, 0], [0, r * .12], [r * .7, 0]], Math.max(1.4, r * .1), { seed: 2108, taper: false, color: '#1c100a' }); ctx.restore(); }
function pan(ctx, x, y, s = 1, lt = 0, smoke = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, rect(150, -16, 260, 26), { fill: '#2a2420', line: 4, seed: 2110, grain: .2 });
  shape(ctx, [[-170, -40], [170, -40], [140, 30], [-140, 30]], { fill: '#2e2a26', line: 5, seed: 2111, grain: .25, shade: [{ pts: [[40, -40], [170, -40], [140, 30], [40, 30]], color: '#161210', alpha: .5 }] });
  for (let i = 0; i < 16; i++) { const j = Math.max(0, Math.sin(lt * 9 + i * 1.7)) * 26; bean(ctx, -130 + (i % 8) * 37 + (i > 7 ? 18 : 0), -46 - (i > 7 ? 16 : 0) - j, 16, i + lt * 2 * (i % 3), i); }
  if (smoke) aroma(ctx, 0, -90, lt, 1, 0); ctx.restore(); }
// the ACCENT: golden coffee aroma curls (dir: where they drift, 1 = right)
function aroma(ctx, x, y, lt, k = 1, dir = 0, len = 520) { if (k <= 0) return; if (!ctx.__post) { const M = ctx.getTransform(); POST.push(g => { g.save(); g.setTransform(M); g.__post = 1; g.shadowColor = 'rgba(255,190,80,.9)'; g.shadowBlur = 18; aroma(g, x, y, lt, k, dir, len); g.__post = 0; g.restore(); }); return; } for (let i = 0; i < 4; i++) { const ph = (lt * .5 + i / 4) % 1, pts = []; for (let j = 0; j <= 14; j++) { const u = j / 14 * ph; pts.push([x + (i - 1.5) * 30 + dir * u * len + Math.sin(u * 9 + lt * 3 + i) * 34, y - u * len * (1 - .6 * Math.abs(dir))]); }
  ctx.save(); ctx.globalAlpha = k * (1 - ph * .7); ink(ctx, pts, 14 - ph * 6, { seed: 2120 + i, taper: true, color: AROMA }); ctx.restore(); } }
function stove(ctx, x, base, s = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); shape(ctx, rect(-230, -300, 460, 300), { fill: '#2a2420', line: 5, seed: 2130, grain: .3, shade: [{ pts: rect(60, -300, 170, 300), color: '#120e0c', alpha: .5 }] });
  shape(ctx, rect(-150, -200, 140, 110), { fill: '#c8501e', line: 4, seed: 2131, grain: .2 }); glowBurst(ctx, -80, -145, 120, 'rgba(255,150,60,.6)', .8); ctx.restore(); }
function win(ctx, x, y, w, h, lit = '#e8cfa0') { shape(ctx, rect(x - 18, y - 18, w + 36, h + 36), { fill: '#4e3a28', line: 5, seed: 2140, grain: .3 }); shape(ctx, rect(x, y, w, h), { fill: lit, line: 4, seed: 2141, grain: .25 }); }
function winbars(ctx, x, y, w, h) { ink(ctx, [[x + w / 2, y], [x + w / 2, y + h]], 9, { seed: 2142, taper: false, color: '#3a2a1c' }); ink(ctx, [[x, y + h * .45], [x + w, y + h * .45]], 9, { seed: 2143, taper: false, color: '#3a2a1c' }); }
function crutch(ctx, x, base, s = 1, rot = 0) { ctx.save(); ctx.translate(x, base); ctx.rotate(rot); ctx.scale(s, s); ink(ctx, [[0, 0], [0, -420]], 12, { seed: 2150, taper: false, color: '#6a4a30' }); shape(ctx, rrect(-50, -440, 100, 24, 10), { fill: '#6a4a30', line: 3, seed: 2151, grain: .2 }); ctx.restore(); }
function coin(ctx, x, y, r = 30, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(Math.cos(rot), 1); shape(ctx, ellipse(0, 0, r, r, 20), { fill: '#c9a24a', line: 3, seed: 2160, grain: .15 }); shape(ctx, ellipse(0, 0, r * .62, r * .62, 16), { fill: 'none', line: 2.4, seed: 2161, grain: 0 }); ctx.restore(); }
function ship(ctx, x, y, s = 1, lt = 0) { ctx.save(); ctx.translate(x, y + Math.sin(lt * 2) * 6); ctx.scale(s, s); shape(ctx, [[-200, 0], [200, 0], [150, 70], [-160, 70]], { fill: '#5a3a24', line: 5, seed: 2170, grain: .35 }); ink(ctx, [[0, 0], [0, -300]], 8, { seed: 2171, taper: false, color: '#3a2a1c' });
  shape(ctx, [[10, -290], [150, -150], [10, -40]], { fill: '#e6d8bc', line: 4, seed: 2172, grain: .3 }); shape(ctx, [[-10, -260], [-130, -120], [-10, -40]], { fill: '#e6d8bc', line: 4, seed: 2173, grain: .3 }); ctx.restore(); }
function sea(ctx, y, lt) { shape(ctx, rect(-80, y, W + 160, H), { fill: '#7a8a8c', line: 0, seed: 2175, grain: .4 }); for (let i = 0; i < 8; i++) ink(ctx, [[-80, y + 20 + i * 40], [W + 80, y + 20 + i * 40 + Math.sin(lt + i) * 6]], 3, { seed: 2176 + i, taper: false, color: '#4e5e62' }); }
function scroll(ctx, x, y, w, h, k = 1, lines = 6) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(1, k); shape(ctx, rect(-w / 2, -h / 2, w, h), { fill: '#efe3c6', line: 5, seed: 2180, grain: .25 }); for (const d of [-1, 1]) shape(ctx, rrect(-w / 2 - 20, d * h / 2 - 18, w + 40, 36, 18), { fill: '#c9b48a', line: 4, seed: 2181, grain: .2 });
  for (let i = 0; i < lines; i++) ink(ctx, [[-w / 2 + 50, -h / 2 + 70 + i * (h - 120) / lines], [w / 2 - 50 - hash(i, 4) * 80, -h / 2 + 70 + i * (h - 120) / lines]], 4, { seed: 2182 + i, taper: false, color: '#5a4630' }); ctx.restore(); }
function bowl(ctx, x, y, s = 1, lt = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, ellipse(0, -30, 150, 36, 30), { fill: '#d8b878', line: 4, seed: 2190, grain: .3 }); shape(ctx, [[-150, -30], [150, -30], [100, 60], [-100, 60]], { fill: '#e8dcc4', line: 5, seed: 2191, grain: .25, shade: [{ pts: [[40, -30], [150, -30], [100, 60], [40, 60]], color: SEP2, alpha: .5 }] });
  for (let i = 0; i < 3; i++) { const ph = (lt * .6 + i / 3) % 1; ctx.save(); ctx.globalAlpha = .5 * (1 - ph); ink(ctx, [[-60 + i * 60, -60], [-40 + i * 60 + Math.sin(ph * 6) * 20, -60 - ph * 200]], 6, { seed: 2192 + i, taper: true, color: '#efe6d2' }); ctx.restore(); } ctx.restore(); }
function mug(ctx, x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); shape(ctx, rect(-80, -220, 160, 220), { fill: '#c98a2a', line: 5, seed: 2200, grain: .25, shade: [{ pts: rect(20, -220, 60, 220), color: '#8a5a1a', alpha: .5 }] });
  shape(ctx, spline([[-90, -210], [-70, -260], [-20, -270], [30, -262], [80, -270], [96, -220]], true, 6), { fill: '#f3eee2', line: 4, seed: 2201, grain: .2 }); shape(ctx, spline([[80, -180], [150, -170], [150, -60], [80, -50]], false, 6), { fill: 'none', line: 14, seed: 2202, grain: 0 }); ctx.restore(); }
function cup(ctx, x, y, s = 1, lt = 0, steam = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, ellipse(0, 10, 150, 26, 30), { fill: '#e8dcc4', line: 4, seed: 2210, grain: .2 });
  shape(ctx, [[-100, -120], [100, -120], [70, 0], [-70, 0]], { fill: '#f1e8d2', line: 5, seed: 2211, grain: .2, shade: [{ pts: [[30, -120], [100, -120], [70, 0], [30, 0]], color: SEP1, alpha: .6 }] }); shape(ctx, ellipse(0, -120, 100, 18, 24), { fill: BEANC, line: 3, seed: 2212, grain: .1 });
  shape(ctx, spline([[96, -100], [150, -90], [140, -30], [80, -30]], false, 6), { fill: 'none', line: 12, seed: 2213, grain: 0 }); if (steam) aroma(ctx, 0, -150, lt, steam, 0, 260); ctx.restore(); }
function sack(ctx, x, y, s = 1, label = '') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, spline([[-110, 0], [-130, -160], [-60, -250], [0, -270], [60, -250], [130, -160], [110, 0]], true, 6), { fill: '#b8a074', line: 5, seed: 2220, grain: .45, shade: [{ pts: [[30, -270], [140, -270], [140, 0], [30, 0]], color: SEP3, alpha: .45 }] });
  for (let i = 0; i < 5; i++) bean(ctx, -40 + i * 22, -270 - (i % 2) * 12, 12, i, i + 3); ctx.restore(); }
function moon(ctx, x, y, r) { glowBurst(ctx, x, y, r * 3, 'rgba(255,240,200,.35)', 1); shape(ctx, ellipse(x, y, r, r, 30), { fill: '#efe6d2', line: 4, seed: 2230, grain: .2 }); }
function candle(ctx, x, y, s = 1, lt = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, rect(-20, -140, 40, 140), { fill: '#efe6d2', line: 3, seed: 2235, grain: .1 }); shape(ctx, ellipse(Math.sin(lt * 12) * 3, -170, 14, 30, 14), { fill: '#f2b040', line: 2, seed: 2236, grain: 0 }); glowBurst(ctx, 0, -170, 260, 'rgba(255,180,80,.55)', 1); ctx.restore(); }
function chicory(ctx, x, y, s = 1, k = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ink(ctx, [[0, 0], [0, -340]], 8, { seed: 2240, taper: false, color: '#56703a' }); for (const [px, py] of [[0, -340], [-90, -240], [80, -200]]) { if (px) ink(ctx, [[0, py + 60], [px, py]], 6, { seed: 2241, taper: false, color: '#56703a' });
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; shape(ctx, [[px, py], [px + Math.cos(a - .14) * 56 * k, py + Math.sin(a - .14) * 56 * k], [px + Math.cos(a + .14) * 56 * k, py + Math.sin(a + .14) * 56 * k]], { fill: '#7a96d0', line: 2.4, seed: 2242 + i, grain: .1 }); } shape(ctx, ellipse(px, py, 10, 10, 10), { fill: '#3a4a8a', line: 2, seed: 2252, grain: 0 }); }
  shape(ctx, spline([[-30, 0], [30, 0], [22, 140], [6, 300], [-6, 300], [-22, 140]], true, 6), { fill: '#c9a878', line: 4, seed: 2253, grain: .4 }); ctx.restore(); }
function balance(ctx, x, y, s = 1, tilt = 0, lt = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, [[-20, 0], [20, 0], [60, 420], [-60, 420]], { fill: '#8a6a40', line: 5, seed: 2260, grain: .3 }); ctx.rotate(tilt);
  ink(ctx, [[-360, 0], [360, 0]], 14, { seed: 2261, taper: false, color: '#6a4a2a' }); for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 340, 0); ctx.rotate(-tilt); ink(ctx, [[0, 0], [-90, 160]], 3, { seed: 2262, taper: false, color: '#3a2a1c' }); ink(ctx, [[0, 0], [90, 160]], 3, { seed: 2263, taper: false, color: '#3a2a1c' });
  shape(ctx, ellipse(0, 166, 120, 20, 24), { fill: '#b8904a', line: 4, seed: 2264, grain: .2 }); if (d < 0) cup(ctx, 0, 150, .55, lt, .6); else mug(ctx, 0, 150, .5); ctx.restore(); } ctx.restore(); }
function eagle(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, rect(-110, -130, 220, 260), { fill: '#efe6d2', line: 5, seed: 2270, grain: .2 });
  shape(ctx, [[0, -90], [24, -60], [90, -80], [60, -10], [80, 40], [20, 20], [0, 90], [-20, 20], [-80, 40], [-60, -10], [-90, -80], [-24, -60]], { fill: BLK, line: 3, seed: 2271, grain: .1 }); ctx.restore(); }
const SC = {};
// 0–4.3 HOOK: night street — a woman roasts coffee at her window, the golden smell drifts out… an old soldier outside sniffs it. Cuts 1.2 / 2.4 / 3.4.
function hookShot(ctx, lt, t) { wall(ctx, SEP3, SEP2, 1380); win(ctx, 110, 360, 470, 660, '#e8c890');
  ctx.save(); ctx.beginPath(); ctx.rect(110, 360, 470, 660); ctx.clip(); glowBurst(ctx, 340, 760, 420, 'rgba(255,170,80,.5)', 1); person(ctx, { ...ANNA, x: 330, y: feet(1.3, 620), s: 1.3, face: t > 2.4 ? 'surprised' : 'neutral', look: t > 2.4 ? [1, 0] : [0, 1], ...P.hold }); pan(ctx, 360, 950, .8, lt, 0); ctx.restore(); winbars(ctx, 110, 360, 470, 660);
  aroma(ctx, 470, 700, lt * 1.2, 1, 1, 420); person(ctx, { ...SNIF, x: 820, y: feet(1.5, 600), s: 1.5, face: t > 1.2 ? 'surprised' : 'neutral', look: [-1, -.2], dir: -1 }); crutch(ctx, 950, feet(1.5, 600), 1.3, .08); }
SC.HOOK = (ctx, lt, t) => { ctx.save(); const shot = t < HIT.c1 ? 0 : t < HIT.c2 ? 1 : t < HIT.c3 ? 2 : 3;
  const Z = [[1.0, 1.08, 540, 760], [1.9, 2.05, 800, 600], [1.8, 1.95, 330, 640], [1.15, 1.0, 600, 760]][shot], st = [0, HIT.c1, HIT.c2, HIT.c3][shot]; kenburns(ctx, t - st, 1.2, Z[0], Z[1], Z[2], Z[3]); hookShot(ctx, lt, t); ctx.restore(); };
// 4.3–7.7 PRUSSIA: Prussian town square, the eagle; 1781 stamp; cut at 6.9 to the street at dusk
SC.PRUSSIA = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); const c = t > HIT.c4; kenburns(ctx, lt, 3.4, c ? 1.25 : 1.0, c ? 1.35 : 1.12, 540, c ? 1100 : 900); town(ctx, 1400, 1.05, 11, 1); shape(ctx, rect(-80, 1400, W + 160, 600), { fill: '#8a7a5a', line: 4, seed: 2300, grain: .45 });
  for (let i = 0; i < 3; i++) person(ctx, { ...[TOWN1, TOWN2, SNIF][i], x: ((lt * 110 + i * 380) % 1300) - 120, y: 1860, s: .9, walk: lt * 1.3 + i, face: 'neutral', look: [1, 0] }); ctx.restore();
  ctx.save(); const k = back(clamp(seg(t, HIT.prussia, HIT.prussia + .35))); if (k > 0) { ctx.translate(540, 560); ctx.scale(k, k); eagle(ctx, 0, 0, 1.3); } ctx.restore(); tag(ctx, 'PREUSSEN', 540, 380, ss(seg(t, HIT.prussia, HIT.prussia + .3)), S5, BLK, 56);
  stamp(ctx, 540, 1500, '1781', seg(t, HIT.year, HIT.year + .5), -.08, 170, ACC); };
// 7.7–9.34 KITCHEN: "Stell dir vor" — you, in your kitchen at the stove
SC.KITCHEN = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1560); ctx.save(); kenburns(ctx, lt, 1.7, 1.0, 1.12, 540, 760); stove(ctx, 620, 1560, 1.2); person(ctx, { ...ANNA, x: 330, y: feet(1.5, 640), s: 1.5, face: 'smile', look: [1, .5], ...P.hold }); pan(ctx, 640, 1170, .9, lt); ctx.restore(); tag(ctx, 'STELL DIR VOR …', 540, 380, ss(seg(t, SEC.KITCHEN.t0 + .3, SEC.KITCHEN.t0 + .6)), S5, BLK, 50); };
// 9.34–11.99 BEANS: close-up — beans dance in the hot pan
SC.BEANS = (ctx, lt, t) => { sepia(ctx, SEP3, SEP2); ctx.save(); kenburns(ctx, lt, 2.6, 1.0, 1.15, 540, 800); glowBurst(ctx, 540, 1000, 600, 'rgba(255,140,50,.45)', 1); pan(ctx, 470, 900, 2.4, lt, 0); aroma(ctx, 540, 700, lt, 1, 0, 600); ctx.restore(); tag(ctx, 'KAFFEEBOHNEN', 540, 1480, ss(seg(t, HIT.beans + .9, HIT.beans + 1.2)), GOLDT, S0, 56); };
// 11.99–14.42 SMELL: outside — the smell pours from the window down the street
SC.SMELL = (ctx, lt, t) => { wall(ctx, SEP2, SEP1, 1380); ctx.save(); kenburns(ctx, lt, 2.4, 1.15, 1.0, 400, 700); win(ctx, 140, 380, 420, 560, '#e8c890'); winbars(ctx, 140, 380, 420, 560); glowBurst(ctx, 350, 660, 300, 'rgba(255,170,80,.4)', 1);
  aroma(ctx, 460, 620, lt, 1, 1, 700); aroma(ctx, 420, 760, lt + .7, .8, 1, 760); ctx.restore(); };
// 14.42–16.69 SNIFF: a man in the street stops dead
SC.SNIFF = (ctx, lt, t) => { wall(ctx, SEP2, SEP1, 1380); ctx.save(); kenburns(ctx, lt, 2.3, 1.0, 1.1, 640, 700); aroma(ctx, 60, 640, lt, 1, 1, 500); const x = lerp(1180, 700, eo(clamp(lt / 1.3)));
  person(ctx, { ...SNIF, x, y: feet(1.6, 620), s: 1.6, face: lt > 1.3 ? 'surprised' : 'neutral', look: [-1, 0], walk: lt < 1.3 ? lt * 1.4 : null, dir: -1 }); crutch(ctx, x + 140, feet(1.6, 620), 1.35, .06); ctx.restore(); };
// 16.69–17.86 NOSE: extreme close-up — he sniffs (whisper "und riecht")
SC.NOSE = (ctx, lt, t) => { wall(ctx, SEP3, SEP2, 1380); ctx.save(); kenburns(ctx, lt, 1.2, 2.6, 2.9, 560, 610); aroma(ctx, 200, 640, lt, 1, 1, 340); person(ctx, { ...SNIF, x: 600, y: feet(1.6, 620), s: 1.6, face: 'surprised', look: [-1, -.3] }); ctx.restore(); };
// 17.86–19.47 WHO: "Er ist ein Kaffeeriecher" — he points at the window
SC.WHO = (ctx, lt, t) => { wall(ctx, SEP2, SEP1, 1380); ctx.save(); kenburns(ctx, lt, 1.6, 1.12, 1.0, 540, 700); win(ctx, 60, 420, 300, 420, '#e8c890'); winbars(ctx, 60, 420, 300, 420); person(ctx, { ...SNIF, x: 640, y: feet(1.6, 620), s: 1.6, face: 'angry', look: [-1, 0], ...P.pointL }); crutch(ctx, 820, feet(1.6, 620), 1.35, .06); ctx.restore();
  stamp(ctx, 540, 330, 'KAFFEERIECHER', seg(t, HIT.who + .5, HIT.who + 1), -.06, 92, ACC); };
// 19.47–22.1 VET: an old soldier, wounded in the war — bandaged leg, crutch, old uniform (cut 20.67)
SC.VET = (ctx, lt, t) => { sepia(ctx, SEP2, SEP0); ctx.save(); const c = t > HIT.wound; kenburns(ctx, lt, 2.6, c ? 1.4 : 1.0, c ? 1.5 : 1.08, 540, c ? 1235 : 760); shape(ctx, rect(-80, 1343, W + 160, 800), { fill: '#7a6a50', line: 4, seed: 2310, grain: .45 });
  person(ctx, { ...SNIF, x: 520, y: feet(1.5, 640), s: 1.5, face: 'sad', look: [0, .2] }); crutch(ctx, 700, feet(1.5, 640), 1.4, .05); shape(ctx, rect(462, 1200, 60, 70), { fill: '#efe6d2', line: 3, seed: 2311, grain: .2 }); ctx.restore(); tag(ctx, 'VERWUNDET IM KRIEG', 540, 1480, ss(seg(t, HIT.wound, HIT.wound + .3)), S5, BLK, 50); };
// 22.1–24.87 MANY: rows of sniffers march through the town — ≈ 400
SC.MANY = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 2.8, 1.0, 1.1, 540, 1000); town(ctx, 980, .8, 3, 0); shape(ctx, rect(-80, 980, W + 160, 1000), { fill: '#8a7a5a', line: 4, seed: 2320, grain: .45 });
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const s = [.5, .95][r], x = ((lt * 60 * (r + 1) + i * 230 + r * 90) % 1400) - 160; person(ctx, { ...SNIF, x, y: [980, 1880][r], s, walk: lt * 1.2 + i * .3, face: 'neutral', look: [1, 0] }); } ctx.restore();
  tag(ctx, 'RUND 400', 540, 380, ss(seg(t, HIT.many + .5, HIT.many + .8)), GOLDT, S0, 64); };
// 24.87–27.54 KING: "Ihr Auftraggeber" — a silhouette in the palace door … light → Friedrich der Große
SC.KING = (ctx, lt, t) => { wroom(ctx, '#8a7458', SEP1, 1540); ctx.save(); kenburns(ctx, lt, 2.7, 1.25, 1.0, 540, 640); const k = ss(seg(t, HIT.fried - .2, HIT.fried + .2));
  shape(ctx, rect(260, 200, 560, 1340), { fill: '#3a2c20', line: 6, seed: 2330, grain: .3 }); glowBurst(ctx, 540, 700, 560, 'rgba(255,220,150,.5)', k);
  person(ctx, { ...FRITZ, x: 540, y: feet(1.6, 620), s: 1.6, face: 'angry', look: [0, 0], armF: { a1: 1.2, a2: 1.6 }, handF: 'grip' }); crutch(ctx, 660, feet(1.6, 620), 1.4, 0); if (k < 1) { ctx.save(); ctx.globalAlpha = .85 * (1 - k); ctx.fillStyle = '#120c08'; ctx.fillRect(250, 190, 580, 1360); ctx.restore(); } ctx.restore();
  tag(ctx, 'FRIEDRICH DER GROSSE', 540, 1480, ss(seg(t, HIT.fried, HIT.fried + .3)), GOLDT, S0, 54); };
// 27.54–29.5 WHY: "Warum?" — the king frowns over a ledger
SC.WHY = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); kenburns(ctx, lt, 2, 1.35, 1.2, 540, 620); person(ctx, { ...FRITZ, x: 540, y: feet(1.6, 620), s: 1.6, face: 'angry', look: [0, .3], ...P.write(lt) }); ctx.restore(); tag(ctx, 'WARUM?', 540, 330, ss(seg(t, HIT.why, HIT.why + .3)), ACC, S5, 64); };
// 29.5–32.04 COINS: Prussian money flies out across the sea to buy coffee
SC.COINS = (ctx, lt, t) => { sepia(ctx, '#b8c0bc', SEP0); ctx.save(); kenburns(ctx, lt, 2.5, 1.0, 1.1, 540, 900); sea(ctx, 1180, lt); ship(ctx, 800 + lt * 40, 1190, 1.1, lt); for (let i = 0; i < 10; i++) { const u = clamp((lt - i * .12) / 1.4); if (u <= 0) continue; coin(ctx, lerp(120, 800, u), 900 - Math.sin(u * Math.PI) * 600 + i * 6, 34, lt * 6 + i); }
  sack(ctx, 140, 1500, 1.1); ctx.restore(); tag(ctx, 'GELD INS AUSLAND', 540, 330, ss(seg(t, HIT.coins + .6, HIT.coins + .9)), S5, BLK, 52); };
// 32.04–33.24 DECREE: a herald unrolls the royal decree in the square
SC.DECREE = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 1.2, 1.1, 1.2, 540, 700); town(ctx, 1500, .9, 6, 1); person(ctx, { ...HERALD, x: 360, y: feet(1.5, 640), s: 1.5, face: 'neutral', look: [1, 0], ...P.hold }); scroll(ctx, 760, 760, 380, 560, ss(clamp(lt / .5))); ctx.restore(); };
// 33.24–36.9 SOUP: "mit Biersuppe groß geworden" — the king with a steaming bowl; cut at 35.64 ("gesünder") to the bowl close-up
SC.SOUP = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); const c = t > HIT.healthy; kenburns(ctx, lt, 3.6, c ? 1.25 : 1.0, c ? 1.35 : 1.1, 540, c ? 1200 : 760); shape(ctx, rect(80, 1480, 920, 40), { fill: '#7a5a3a', line: 5, seed: 2340, grain: .45 });
  person(ctx, { ...FRITZ, x: 540, y: feet(1.5, 640), s: 1.5, face: 'smile', look: [0, .5], armF: { a1: 1.0, a2: .4 }, handF: 'grip' }); bowl(ctx, 540, 1460, 1.2, lt); ctx.restore(); tag(ctx, 'BIERSUPPE', 540, 330, ss(seg(t, HIT.soup + 1.2, HIT.soup + 1.5)), GOLDT, S0, 62); };
// 36.9–38.17 BEER: "Trinkt Bier!" — a beer mug slams down
SC.BEER = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 1.3, 1.2, 1.0, 540, 900); const k = clamp((t - HIT.beer + .2) / .25); mug(ctx, 540, lerp(500, 1500, eo(k)), 2.6, (1 - k) * .3); ctx.restore(); stamp(ctx, 540, 380, 'TRINKT BIER!', seg(t, HIT.beer + .1, HIT.beer + .6), -.08, 120, ACC); };
// 38.17–42.12 QUESTION: you, at night, a candle, the pan … would you keep roasting? SCHREIB'S MIR
SC.QUESTION = (ctx, lt, t) => { wroom(ctx, '#4a3a2c', '#6a5440', 1560); ctx.save(); kenburns(ctx, lt, 4, 1.0, 1.15, 540, 700); candle(ctx, 860, 1500, 1.1, lt); person(ctx, { ...ANNA, x: 430, y: feet(1.5, 640), s: 1.5, face: 'surprised', look: [1, -.2], ...P.hold }); pan(ctx, 520, 1240, .8, lt * .5); ctx.restore();
  tag(ctx, 'HÄTTEST DU WEITERGERÖSTET?', 540, 380, ss(seg(t, HIT.question + .8, HIT.question + 1.1)), S5, BLK, 46); tag(ctx, "SCHREIB'S MIR!", 540, 1490, ss(seg(t, HIT.write, HIT.write + .3)), GOLDT, S0, 56); };
// 42.12–46.36 STATE: only the royal roastery may roast — sacks priced high
SC.STATE = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 4.2, 1.0, 1.1, 540, 900); factory(ctx, 540, 1250, 1.4, 3); smoke(ctx, 870, 460, lt, 1); aroma(ctx, 870, 480, lt, .7, 0, 400); eagle(ctx, 540, 860, .8); shape(ctx, rect(-80, 1250, W + 160, 800), { fill: '#8a7a5a', line: 4, seed: 2350, grain: .45 });
  ctx.restore(); tag(ctx, 'KÖNIGLICHE RÖSTEREI', 540, 330, ss(seg(t, HIT.state + .4, HIT.state + .7)), S5, BLK, 50); stamp(ctx, 540, 1500, 'TEUER', seg(t, HIT.teuer, HIT.teuer + .5), -.1, 140, ACC); };
// 46.36–49.16 FINE: caught — the sniffer bursts in, points at the pan; STRAFE
SC.FINE = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1560); ctx.save(); kenburns(ctx, lt, 2.8, 1.12, 1.0, 540, 700); person(ctx, { ...ANNA, x: 220, y: feet(1.45, 660), s: 1.45, face: 'sad', look: [1, 0], ...P.shrug(.6) }); pan(ctx, 260, 1480, .7, 0);
  person(ctx, { ...SNIF, x: 860, y: feet(1.6, 620), s: 1.6, face: 'angry', look: [-1, 0], ...P.pointL }); ctx.restore(); stamp(ctx, 540, 360, 'STRAFE!', seg(t, HIT.fine, HIT.fine + .5), -.1, 130, ACC); };
// 49.16–51.09 CLEVER: but people get clever — neighbours whisper, a wink
SC.CLEVER = (ctx, lt, t) => { wall(ctx, SEP2, SEP1, 1380); ctx.save(); kenburns(ctx, lt, 1.9, 1.0, 1.12, 540, 680); person(ctx, { ...ANNA, x: 330, y: feet(1.5, 640), s: 1.5, face: 'laugh', look: [1, 0] }); person(ctx, { ...TOWN2, x: 760, y: feet(1.5, 660), s: 1.5, face: 'smile', look: [-1, 0], ...P.shrug(.4) }); ctx.restore();
  tag(ctx, 'ERFINDERISCH', 540, 380, ss(seg(t, HIT.clever + .9, HIT.clever + 1.2)), GOLDT, S0, 56); };
// 51.09–52.28 NIGHT: roasting at night — moon, closed shutters, a thin golden curl
SC.NIGHT = (ctx, lt, t) => { wall(ctx, '#4a4038', '#6a5a48', 1380); ctx.save(); kenburns(ctx, lt, 1.2, 1.1, 1.2, 540, 700); moon(ctx, 820, 300, 90); win(ctx, 240, 520, 420, 520, '#c89a50'); winbars(ctx, 240, 520, 420, 520); aroma(ctx, 450, 520, lt, .9, .4, 400); ctx.restore(); tag(ctx, 'NACHTS', 540, 1480, ss(seg(t, HIT.night + .2, HIT.night + .5)), S5, BLK, 56); };
// 52.28–53.52 SMUGGLE: a man slips a sack of beans under his coat
SC.SMUGGLE = (ctx, lt, t) => { wall(ctx, SEP3, SEP2, 1380); ctx.save(); kenburns(ctx, lt, 1.2, 1.0, 1.15, 540, 700); const x = lerp(900, 520, eo(clamp(lt / 1.0))); person(ctx, { ...TOWN2, coat: '#3a3026', coatD: '#221c16', x, y: feet(1.6, 620), s: 1.6, face: 'neutral', look: [-1, 0], walk: lt * 1.2, dir: -1, ...P.hold }); sack(ctx, x + 150, 1560, .8); ctx.restore(); };
// 53.52–55.69 ROOTS: whoever has no money digs up roots
SC.ROOTS = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 2.2, 1.0, 1.1, 540, 800); shape(ctx, rect(-80, 1440, W + 160, 600), { fill: '#6a5034', line: 4, seed: 2360, grain: .5 }); person(ctx, { ...TOWN1, x: 380, y: feet(1.5, 680), s: 1.5, face: 'neutral', look: [1, .6], ...P.hold }); chicory(ctx, 780, 1440, 1.2, 1);
  ctx.restore(); tag(ctx, 'KEIN GELD?', 540, 380, ss(seg(t, HIT.roots + .1, HIT.roots + .4)), S5, BLK, 54); };
// 55.69–56.7 CHICORY: close-up — the blue flower, the root
SC.CHICORY = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 1, 1.2, 1.35, 540, 800); chicory(ctx, 540, 1000, 2.0, 1); ctx.restore(); tag(ctx, 'ZICHORIE', 540, 1480, ss(seg(t, HIT.chicory, HIT.chicory + .3)), GOLDT, S0, 64); };
// 56.7–59.39 CUP: the ersatz coffee — brown, bitter, cheap (three beats: cup, grimace, coin)
SC.CUP = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1560); ctx.save(); kenburns(ctx, lt, 2.7, 1.0, 1.1, 540, 760); person(ctx, { ...ANNA, x: 360, y: feet(1.5, 640), s: 1.5, face: t > 57.38 && t < 58.0 ? 'sad' : 'smile', look: [1, .4] }); cup(ctx, 760, 1480, 1.3, lt, .5); if (t > 58.0) coin(ctx, 860, 1300, 40, lt * 4); ctx.restore();
  tag(ctx, 'BRAUN · BITTER · BILLIG', 540, 380, ss(seg(t, HIT.cup, HIT.cup + .3)), S5, BLK, 46); };
// 59.39–61.52 DEATH: the old king dies (1786) — his tricorn and stick by a guttering candle
SC.DEATH = (ctx, lt, t) => { wroom(ctx, SEP3, SEP1, 1540); ctx.save(); kenburns(ctx, lt, 2.1, 1.0, 1.12, 540, 900); shape(ctx, rect(200, 1300, 680, 40), { fill: '#5a4030', line: 5, seed: 2370, grain: .4 }); ctx.save(); ctx.translate(540, 1290); ctx.scale(2.2, 2.2); ctx.translate(0, 510); hat(ctx, 'tricorn', {}); ctx.restore(); crutch(ctx, 820, 1540, 1.3, -.4); candle(ctx, 300, 1300, 1, lt); ctx.restore();
  stamp(ctx, 540, 360, '1786', seg(t, HIT.death + .3, HIT.death + .8), -.06, 150, '#7a6040'); };
// 61.52–64.06 FREE: the roasting ban is over — the decree tears, neighbours cheer with cups
SC.FREE = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 2.5, 1.0, 1.08, 540, 760); town(ctx, 1500, .9, 9, 1); const g = ss(seg(t, HIT.free - .3, HIT.free + .3));
  person(ctx, { ...ANNA, x: 300, y: feet(1.4, 680), s: 1.4, face: 'laugh', look: [0, -.5], ...P.cheer(g) }); person(ctx, { ...TOWN2, x: 780, y: feet(1.4, 700), s: 1.4, face: 'laugh', look: [0, -.5], ...P.cheer(g) }); aroma(ctx, 540, 1400, lt, g, 0, 700); ctx.restore();
  stamp(ctx, 540, 380, 'VORBEI!', seg(t, HIT.free, HIT.free + .5), -.08, 140, '#a8781a'); };
// 64.06–65.92 GONE: the last sniffer walks off into the fog
SC.GONE = (ctx, lt, t) => { sepia(ctx, '#c8bca4', SEP0); ctx.save(); kenburns(ctx, lt, 1.9, 1.1, 1.0, 540, 900); shape(ctx, rect(-80, 1500, W + 160, 600), { fill: '#a89878', line: 4, seed: 2380, grain: .45 }); const k = clamp(lt / 1.8);
  ctx.globalAlpha = 1 - .7 * k; person(ctx, { ...SNIF, x: lerp(540, 860, k), y: lerp(1900, 1560, k), s: lerp(1.2, .6, k), walk: lt * 1.1, face: 'sad', look: [1, 0] }); ctx.restore(); };
// 65.92–69.18 TODAY: today — the scale tips: more coffee than beer
SC.TODAY = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 3.3, 1.0, 1.06, 540, 800); const tilt = lerp(0, -.22, ss(seg(t, HIT.more - .3, HIT.more + .5))); balance(ctx, 540, 720, 1.25, -tilt, lt); ctx.restore();
  tag(ctx, 'HEUTE', 540, 330, ss(seg(t, HIT.today, HIT.today + .3)), S5, BLK, 58); tag(ctx, 'KAFFEE > BIER', 540, 1480, ss(seg(t, HIT.more, HIT.more + .3)), GOLDT, S0, 60); };
// 69.18–73.05 LESSON: Anna smiles over her cup in the morning light — MERK DIR
SC.LESSON = (ctx, lt, t) => { wroom(ctx, SEP1, SEP0, 1560); ctx.save(); kenburns(ctx, lt, 3.9, 1.0, 1.08, 540, 760); glowBurst(ctx, 540, 600, 520, 'rgba(255,220,150,.45)', 1); person(ctx, { ...ANNA, x: 420, y: feet(1.55, 640), s: 1.55, face: 'smile', look: [1, .3], ...P.hold }); cup(ctx, 640, 1440, 1.0, lt, 1); ctx.restore();
  tag(ctx, 'MERK DIR', 540, 330, ss(seg(t, HIT.lesson, HIT.lesson + .3)), GOLDT, S0, 62); };
// 73.05–end SIGN: at her window she raises her cup and waves — FOLG MIR
SC.SIGN = (ctx, lt, t) => { wall(ctx, SEP2, SEP1, 1380); ctx.save(); kenburns(ctx, lt, 5.5, 1.0, 1.08, 540, 700); win(ctx, 110, 300, 860, 760, '#e8c890'); ctx.save(); ctx.beginPath(); ctx.rect(110, 300, 860, 760); ctx.clip(); glowBurst(ctx, 540, 700, 520, 'rgba(255,170,80,.5)', 1);
  person(ctx, { ...ANNA, x: 540, y: feet(1.55, 620), s: 1.55, face: 'smile', look: [0, 0], ...P.wave(ss(lt / .6)) }); ctx.restore(); winbars(ctx, 110, 300, 860, 760); cup(ctx, 820, 1180, .8, lt, 1); ctx.restore();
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
  g.save(); g.globalCompositeOperation = 'multiply'; const v = g.createRadialGradient(W / 2, 760, 160, W / 2, 820, 1150); v.addColorStop(0, '#fff4ea'); v.addColorStop(.45, '#a07060'); v.addColorStop(1, '#0e0504'); g.fillStyle = v; g.fillRect(0, 0, W, H);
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
const SERIES = 'VERRÜCKTE IDEEN', FOLGE = 'FOLGE 5';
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
