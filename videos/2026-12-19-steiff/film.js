// Margarete Steiff (Verrückte Ideen · FOLGE 4) — warm sepia hand-coloured engraving + ONE accent (gold felt / teddy).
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
const BEAR = '#d9a04a', BEARD = '#9a6a2a', FELT = '#c9a050';
const MARG_K = { coat: '#8a7458', coatD: '#5e4e3a', robe: true, hair: '#4e3a26', longhair: '#4e3a26', skin: SKIN, kid: 1, collar: 'white' };
const MARG = { coat: '#5e4a38', coatD: '#3e3024', robe: true, hair: '#3e2c1c', skin: SKIN, collar: 'white', long: true };
const RICH = { coat: '#6a5a44', coatD: '#4a3e2e', legs: '#3a3026', hair: '#2a1c12', beard: 'kaiser', skin: SKIN, tie: '#3a2a1c' };
const YANK = { coat: '#4a4038', coatD: '#2e2824', legs: '#2a2420', hat: 'bowler', capCol: '#221c18', hair: '#5a4030', skin: SKIN, tie: ACC };
const TOWN1 = { coat: '#7a6a54', coatD: '#54483a', robe: true, hair: '#6a5a44', skin: SKIN, longhair: '#6a5a44' }, TOWN2 = { coat: '#6a5a44', coatD: '#4a3e2e', legs: '#3a3026', hat: 'cap', capCol: '#3a3026', hair: '#3a2a1c', skin: SKIN };
function wroom(ctx, top = SEP2, bot = SEP0, floor = 1520) { sepia(ctx, top, bot); for (let i = 0; i < 9; i++) ink(ctx, [[i * 140, 0], [i * 140, floor]], 3, { seed: 1800 + i, taper: false, color: SEP3 });
  shape(ctx, rect(-80, floor, W + 160, H), { fill: '#8a6a48', line: 4, seed: 1810, grain: .45 }); for (let i = 0; i < 6; i++) ink(ctx, [[-80, floor + 40 + i * i * 14], [W + 80, floor + 40 + i * i * 14]], 3, { seed: 1811 + i, taper: false, color: SEP4 }); }
function wtable(ctx, y, x0 = 60, x1 = 1020) { shape(ctx, rect(x0, y, x1 - x0, 40), { fill: '#7a5a3a', line: 5, seed: 1820, grain: .45 }); for (const x of [x0 + 40, x1 - 70]) shape(ctx, rect(x, y + 40, 30, 380), { fill: SEP4, line: 4, seed: 1821, grain: .4 }); }
// wheelchair drawn in front of a seated (robe) figure: big wheel + small wheel + back frame
function wchair(ctx, x, base, s = 1, roll = 0) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); const R = 150;
  shape(ctx, rect(-120, -330, 220, 26), { fill: '#5a4030', line: 4, seed: 1830, grain: .3 }); ink(ctx, [[100, -560], [100, -300]], 14, { seed: 1831, taper: false, color: '#3a2a1c' });
  ctx.save(); ctx.translate(20, -R); ctx.rotate(roll); shape(ctx, ellipse(0, 0, R, R, 36), { fill: 'rgba(0,0,0,0)', line: 10, seed: 1832, grain: 0 }); for (let i = 0; i < 8; i++) ink(ctx, [[0, 0], [Math.cos(i * TAU / 8) * R, Math.sin(i * TAU / 8) * R]], 5, { seed: 1833, taper: false, color: '#3a2a1c' }); ctx.restore();
  shape(ctx, ellipse(-150, -40, 40, 40, 16), { fill: '#5a4030', line: 4, seed: 1834, grain: .2 }); ctx.restore(); }
function sewing(ctx, x, y, s = 1, ph = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(ctx, rect(-260, -20, 520, 40), { fill: '#6a4a2e', line: 5, seed: 1840, grain: .4 }); shape(ctx, spline([[-200, -20], [-200, -220], [-120, -260], [180, -260], [200, -220], [200, -160], [60, -160], [40, -120], [40, -20]], true, 5), { fill: '#24201c', line: 5, seed: 1841, grain: .2 });
  for (let i = 0; i < 5; i++) ink(ctx, [[-170 + i * 60, -230], [-140 + i * 60, -238]], 5, { seed: 1842, taper: false, color: GOLDT }); label(ctx, 'NÄHMASCHINE', 0, -200, 0, GOLDT);
  ink(ctx, [[170, -160], [170, -60 + Math.sin(ph * 12) * 20]], 8, { seed: 1843, taper: false, color: STEEL });
  ctx.save(); ctx.translate(-230, -150); ctx.rotate(ph * 6); shape(ctx, ellipse(0, 0, 70, 70, 24), { fill: 'rgba(0,0,0,0)', line: 8, seed: 1844, grain: 0 }); for (let i = 0; i < 5; i++) ink(ctx, [[0, 0], [Math.cos(i * TAU / 5) * 66, Math.sin(i * TAU / 5) * 66]], 5, { seed: 1845, taper: false, color: '#24201c' }); ctx.restore(); ctx.restore(); }
// felt elephant (side view, trunk to the right)
function eleph(ctx, x, y, s = 1, col = FELT, ph = 0, seed = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(ph) * .05);
  for (const lx of [-70, -20, 30, 80]) shape(ctx, rrect(lx - 22, -40, 44, 90, 12), { fill: mix(col, '#3a2a1c', .25), line: 4, seed: 1850 + seed, grain: .3 });
  shape(ctx, ellipse(0, -80, 130, 90, 30), { fill: col, line: 5, seed: 1851 + seed, grain: .35 }); shape(ctx, ellipse(130, -120, 70, 66, 24), { fill: col, line: 5, seed: 1852 + seed, grain: .3 });
  shape(ctx, spline([[180, -110], [220, -60], [210, 20], [240, 40], [250, 20], [230, -40], [200, -130]], true, 5), { fill: col, line: 4, seed: 1853 + seed, grain: .3 });
  shape(ctx, ellipse(100, -120, 46, 60, 20), { fill: mix(col, '#ffffff', .2), line: 4, seed: 1854 + seed, grain: .2 }); shape(ctx, ellipse(150, -140, 7, 7, 8), { fill: BLK, line: 0, grain: 0 });
  shape(ctx, rect(-60, -150, 120, 40), { fill: ACC, line: 3, seed: 1855 + seed, grain: .2 }); ctx.restore(); }
// jointed teddy bear, front view; arm = raise angle 0..1
function teddy(ctx, x, y, s = 1, arm = 0, seed = 1, btn = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const d of [-1, 1]) shape(ctx, ellipse(d * 50, -40, 44, 60, 20), { fill: BEAR, line: 5, seed: 1860 + seed, grain: .4 });
  shape(ctx, ellipse(0, -170, 90, 120, 30), { fill: BEAR, line: 5, seed: 1861 + seed, grain: .45, shade: [{ pts: [[30, -300], [100, -300], [100, -40], [30, -40]], color: BEARD, alpha: .35 }] });
  for (const d of [-1, 1]) { ctx.save(); ctx.translate(d * 80, -230); ctx.rotate(d * (.3 + arm * 1.6)); shape(ctx, ellipse(0, 60, 30, 70, 18), { fill: BEAR, line: 5, seed: 1862 + seed, grain: .4 }); ctx.restore(); }
  for (const d of [-1, 1]) shape(ctx, ellipse(d * 62, -390, 32, 32, 16), { fill: BEAR, line: 5, seed: 1863 + seed, grain: .4 });
  shape(ctx, ellipse(0, -330, 82, 74, 28), { fill: BEAR, line: 5, seed: 1864 + seed, grain: .45 }); shape(ctx, ellipse(0, -305, 34, 26, 16), { fill: '#e8c88a', line: 3, seed: 1865 + seed, grain: .2 });
  shape(ctx, ellipse(0, -318, 12, 9, 10), { fill: BLK, line: 0, grain: 0 }); for (const d of [-1, 1]) shape(ctx, ellipse(d * 30, -350, 8, 8, 10), { fill: BLK, line: 0, grain: 0 });
  if (btn) { shape(ctx, ellipse(-62, -388, 12, 12, 12), { fill: '#e8d8a0', line: 3, seed: 1866, grain: 0 }); } ctx.restore(); }
function beast(ctx, x, y, s, kind, seed = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const col = ['#a8865a', '#8a6a44', '#c4a070'][seed % 3];
  for (const lx of [-70, -30, 40, 80]) shape(ctx, rrect(lx - 14, -50, 28, kind === 'horse' ? 130 : 70, 8), { fill: col, line: 4, seed: 1870 + seed, grain: .3 });
  shape(ctx, ellipse(0, -80, 110, 60, 26), { fill: col, line: 5, seed: 1871 + seed, grain: .35 });
  if (kind === 'horse') { shape(ctx, [[80, -120], [130, -230], [200, -220], [210, -190], [150, -170], [120, -80]], { fill: col, line: 5, seed: 1872, grain: .3 }); ink(ctx, spline([[90, -130], [120, -210], [140, -230]], false, 5), 16, { seed: 1873, color: SEP4 }); }
  if (kind === 'dog') { shape(ctx, ellipse(120, -140, 56, 46, 20), { fill: col, line: 5, seed: 1874, grain: .3 }); shape(ctx, ellipse(100, -170, 22, 40, 12, 0, TAU, .4), { fill: SEP4, line: 3, seed: 1875, grain: .2 }); shape(ctx, ellipse(170, -130, 10, 8, 8), { fill: BLK, line: 0, grain: 0 }); }
  if (kind === 'monkey') { shape(ctx, ellipse(110, -150, 54, 54, 20), { fill: col, line: 5, seed: 1876, grain: .3 }); shape(ctx, ellipse(120, -140, 34, 30, 16), { fill: '#e0c49a', line: 3, seed: 1877, grain: .2 }); ink(ctx, spline([[-110, -80], [-180, -160], [-150, -230]], false, 6), 12, { seed: 1878, color: col }); }
  shape(ctx, ellipse(kind === 'horse' ? 180 : 130, kind === 'horse' ? -205 : -155, 6, 6, 8), { fill: BLK, line: 0, grain: 0 }); ctx.restore(); }
function stall(ctx, x, base, w, col, seed) { shape(ctx, rect(x - w / 2, base - 260, w, 260), { fill: '#a88c62', line: 5, seed: 1880 + seed, grain: .4 }); shape(ctx, [[x - w / 2 - 30, base - 260], [x + w / 2 + 30, base - 260], [x + w / 2, base - 360], [x - w / 2, base - 360]], { fill: col, line: 5, seed: 1881 + seed, grain: .3 });
  for (let i = 0; i < 5; i++) shape(ctx, [[x - w / 2 + i * w / 5, base - 260], [x - w / 2 + (i + .5) * w / 5, base - 230], [x - w / 2 + (i + 1) * w / 5, base - 260]], { fill: i % 2 ? col : SEP0, line: 3, seed: 1882, grain: .2 }); }
function crate(ctx, x, base, s = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); shape(ctx, rect(-160, -200, 320, 200), { fill: '#a88c62', line: 5, seed: 1890, grain: .45 }); for (let i = 0; i < 3; i++) ink(ctx, [[-160, -170 + i * 70], [160, -170 + i * 70]], 4, { seed: 1891, taper: false, color: SEP4 });
  label(ctx, 'NEW YORK', 0, -100, 52, SEP4, 0, 'Bebas'); ctx.restore(); }

const SC = {};
// 0–2.58 HOOK: a little girl in her wheelchair at the window, hugging her felt elephant — push-in cut at 1.3
SC.HOOK = (ctx, lt, t) => { wroom(ctx); ctx.save(); const c = lt > 1.3; kenburns(ctx, lt, 2.6, c ? 1.35 : 1.0, c ? 1.5 : 1.1, 540, c ? 620 : 800);
  shape(ctx, rect(560, 260, 380, 520), { fill: '#e6d8bc', line: 6, seed: 1900, grain: .2 }); ink(ctx, [[750, 260], [750, 780]], 8, { seed: 1901, taper: false, color: SEP4 }); ink(ctx, [[560, 520], [940, 520]], 8, { seed: 1902, taper: false, color: SEP4 });
  person(ctx, { ...MARG_K, x: 420, y: feet(1.5, 640), s: 1.5, face: 'sad', look: [1, -.3], ...P.hold }); wchair(ctx, 420, feet(1.5, 640) + 10, 1.25, lt * .2); eleph(ctx, 470, 860, .6, FELT, lt * 3, 1); ctx.restore(); };
// 2.58–5.4 WORLD: her animals conquer the world — bears multiply across a globe
SC.WORLD = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 2.8, 1.1, 1.0, 540, 700); globe(ctx, 540, 640, 360, lt); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + lt * .3, k = back(clamp(seg(t, HIT.world + i * .12, HIT.world + i * .12 + .3))); if (k > 0) teddy(ctx, 540 + Math.cos(a) * 470, 640 + Math.sin(a) * 470 + 80, .35 * k, .5, i, 0); }
  ctx.restore(); person(ctx, { ...MARG, x: 540, y: 1900 + 200, s: 1.3, face: 'smile', look: [0, -1] }); };
// 5.4–7.08 TOWN: Giengen an der Brenz
SC.TOWN = (ctx, lt, t) => { sepia(ctx, SEP2, SEP0); ctx.save(); kenburns(ctx, lt, 1.7, 1.0, 1.12, 540, 1000); town(ctx, 1300, 1.0, 7, 1); shape(ctx, rect(-80, 1300, W + 160, 700), { fill: '#8a7a5a', line: 4, seed: 1910, grain: .45 }); for (let i = 0; i < 6; i++) ink(ctx, [[-80, 1380 + i * 50], [W + 80, 1370 + i * 50]], 4, { seed: 1911 + i, taper: false, color: '#a8986e' }); ctx.restore();
  tag(ctx, 'GIENGEN AN DER BRENZ', 540, 420, ss(seg(t, HIT.town, HIT.town + .3)), S5, BLK, 50); };
// 7.08–11.45 CHILD: the little girl in bed, a doctor shakes his head (polio 9.6)
SC.CHILD = (ctx, lt, t) => { wroom(ctx, SEP3, SEP1); ctx.save(); kenburns(ctx, lt, 4.4, 1.0, 1.1, 540, 700); const p = t > HIT.polio; shape(ctx, rect(140, 1300, 800, 200), { fill: '#e6d8bc', line: 6, seed: 1920, grain: .3 }); shape(ctx, rect(100, 1100, 60, 420), { fill: SEP4, line: 4, seed: 1921, grain: .3 });
  person(ctx, { ...MARG_K, x: 300, y: feet(1.2, 680), s: 1.2, face: p ? 'sad' : 'neutral', look: [1, 0] }); person(ctx, { coat: '#2e2622', coatD: '#1e1814', legs: '#2a2420', hair: '#cfc8ba', beard: 'white', glasses: 1, skin: SKIN, x: 760, y: feet(1.4, 640), s: 1.4, face: 'sad', look: [-1, .3], ...P.shrug(p ? .4 : 0) }); ctx.restore();
  tag(ctx, 'KINDERLÄHMUNG', 540, 380, ss(seg(t, HIT.polio, HIT.polio + .3)), ACC, S5, 56); };
// 11.45–13.14 LEGS: her legs stay paralysed — empty little shoes
SC.LEGS = (ctx, lt, t) => { wroom(ctx, SEP3, SEP1); ctx.save(); kenburns(ctx, lt, 1.7, 1.15, 1.0, 540, 1500); for (const d of [-1, 1]) shoe(ctx, 540 + d * 170, 1560, .7, '#5a4030', d, 0); person(ctx, { ...MARG_K, x: 540, y: feet(1.3, 640), s: 1.3, face: 'sad', look: [0, 1] }); wchair(ctx, 540, feet(1.3, 640) + 10, 1.1, 0); ctx.restore(); };
// 13.14–14.89 ARM: the right arm is weak — her hand trembles on a cup
SC.ARM = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0); ctx.save(); kenburns(ctx, lt, 1.75, 1.2, 1.0, 540, 760); drawHand(ctx, 540 + Math.sin(lt * 30) * 6, 800, -Math.PI / 2 + .3, 'open', 1, 8, SKIN); ctx.restore(); tag(ctx, 'RECHTER ARM: SCHWACH', 540, 1480, ss(seg(t, HIT.arm + .3, HIT.arm + .6)), S5, BLK, 48); };
// 14.89–17.9 GOSSIP: townspeople whisper — "nothing will come of her"
SC.GOSSIP = (ctx, lt, t) => { sepia(ctx, SEP2, SEP0); ctx.save(); kenburns(ctx, lt, 3, 1.12, 1.0, 540, 700); town(ctx, 1500, .9, 4, 0); shape(ctx, rect(-80, 1500, W + 160, 500), { fill: '#8a7a5a', line: 4, seed: 1930, grain: .45 });
  person(ctx, { ...TOWN1, x: 300, y: feet(1.5, 680), s: 1.5, face: 'angry', look: [1, 0], ...P.point }); person(ctx, { ...TOWN2, x: 780, y: feet(1.5, 700), s: 1.5, face: 'sad', look: [-1, 0], ...P.shrug(.5) }); ctx.restore();
  tag(ctx, '\u201EAUS DER WIRD NIE WAS.\u201C', 540, 1480, ss(seg(t, HIT.never, HIT.never + .3)), BLK, S5, 46); };
// 17.9–20.74 SEW: grown up, she learns to sew — with pain
SC.SEW = (ctx, lt, t) => { wroom(ctx); ctx.save(); kenburns(ctx, lt, 2.8, 1.0, 1.1, 540, 700); lamp(ctx, 760, 420, lt, .8); wtable(ctx, 1520); person(ctx, { ...MARG, x: 440, y: feet(1.5, 680), s: 1.5, face: t > HIT.pain ? 'sad' : 'neutral', look: [1, .6], ...P.write(lt) }); wchair(ctx, 440, feet(1.5, 680) + 10, 1.25, 0);
  paper(ctx, 760, 1500, 260, 40, 0, 2); ctx.restore(); };
// 20.74–23.16 MACHINE: the first sewing machine in Giengen — the wheel spins
SC.MACHINE = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0); ctx.save(); kenburns(ctx, lt, 2.4, 1.0, 1.15, 540, 900); wtable(ctx, 1100); sewing(ctx, 540, 1080, 1.5, lt); ctx.restore(); tag(ctx, 'DIE ERSTE IN GIENGEN', 540, 420, ss(seg(t, HIT.machine + .6, HIT.machine + .9)), GOLDT, S0, 52); };
// 23.16–25.57 LEFT: rebuilt so she can sew with her left hand
SC.LEFT = (ctx, lt, t) => { wroom(ctx); ctx.save(); kenburns(ctx, lt, 2.4, 1.2, 1.05, 540, 1000); wtable(ctx, 1500); sewing(ctx, 640, 1480, 1.1, lt); person(ctx, { ...MARG, x: 260, y: feet(1.4, 640), s: 1.4, face: 'smile', look: [1, .6], armF: { a1: .3, a2: .4 }, handF: 'open' }); ctx.restore();
  arrow(ctx, 540, 520, 400, 820, seg(t, HIT.left, HIT.left + .4), GOLDT, 16); tag(ctx, 'MIT LINKS', 540, 420, ss(seg(t, HIT.left, HIT.left + .3)), GOLDT, S0, 56); };
// 25.57–29.65 FELT: 1879 — she sews a little felt elephant (accent gold)
SC.FELT = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0); ctx.save(); kenburns(ctx, lt, 4.1, 1.0, 1.15, 540, 800); wtable(ctx, 1500); const k = ss(seg(t, HIT.elephant - .4, HIT.elephant + .6));
  ctx.save(); ctx.globalAlpha = .3 + .7 * k; eleph(ctx, 470, 1480, 1.6 * (.6 + .4 * k), FELT, lt * 2, 2); ctx.restore(); drawHand(ctx, 840, 1300, -2.4, 'grip', 1, 5, SKIN); ink(ctx, [[790, 1260], [620, 1150]], 4, { seed: 1940, taper: false, color: STEEL }); ctx.restore();
  stamp(ctx, 540, 480, '1879', seg(t, HIT.felt, HIT.felt + .5), -.08, 160, '#a8781a'); };
// 29.65–31.15 CUSHION: actually a pincushion — needles in its back
SC.CUSHION = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 1.5, 1.2, 1.05, 540, 800); eleph(ctx, 470, 1000, 2.2, FELT, 0, 3); for (let i = 0; i < 6; i++) { ink(ctx, [[260 + i * 70, 640 + Math.abs(i - 2.5) * 20], [240 + i * 70, 480]], 5, { seed: 1950 + i, taper: false, color: STEEL }); shape(ctx, ellipse(240 + i * 70, 470, 14, 14, 10), { fill: ACC, line: 2, seed: 1956, grain: 0 }); } ctx.restore();
  tag(ctx, 'NADELKISSEN', 540, 1480, ss(lt / .3), S5, BLK, 54); };
// 31.15–33.73 PLAY: but the children only want to play with it
SC.PLAY = (ctx, lt, t) => { wroom(ctx); ctx.save(); kenburns(ctx, lt, 2.6, 1.0, 1.1, 540, 800); [MARG_K, { ...MARG_K, coat: '#6a5a44', longhair: null, robe: false, legs: '#3a3026', hair: '#6a4a2a' }, { ...MARG_K, coat: '#8a6a50', longhair: '#c9a060', hair: '#c9a060' }].forEach((o, i) => person(ctx, { ...o, x: 220 + i * 320, y: feet(.95, 720 + (i % 2) * 40), s: .95, face: 'laugh', look: [0, .4], ...P.cheer(.7) }));
  eleph(ctx, 300 + Math.sin(lt * 3) * 240 + 200, 1700 - Math.abs(Math.sin(lt * 4)) * 200, .7, FELT, lt * 4, 4); ctx.restore(); };
// 33.73–37.09 QUESTION: Margarete at the window, alone — would you have believed in her?
SC.QUESTION = (ctx, lt, t) => { wroom(ctx); ctx.save(); kenburns(ctx, lt, 3.4, 1.12, 1.0, 540, 640); person(ctx, { ...MARG, x: 540, y: feet(1.8, 700), s: 1.8, face: 'neutral', look: [0, 0] }); wchair(ctx, 540, feet(1.8, 700) + 10, 1.5, 0); eleph(ctx, 760, 1640, .6, FELT, lt, 5); ctx.restore();
  tag(ctx, 'HÄTTEST DU AN SIE GEGLAUBT?', 540, 330, ss(seg(t, HIT.question, HIT.question + .3)), GOLDT, S0, 46); tag(ctx, 'SCHREIB\u2019S MIR! \u2193', 540, 1460, ss(seg(t, HIT.write - .2, HIT.write + .1)), ACC, S5, 56); };
// 37.09–40.0 FIRM: 1880 her own company — the sign goes up
SC.FIRM = (ctx, lt, t) => { sepia(ctx, SEP2, SEP0); ctx.save(); kenburns(ctx, lt, 2.9, 1.0, 1.08, 540, 800); pub(ctx, 540, 1500, '#b89c72', 2); shape(ctx, rect(-80, 1500, W + 160, 500), { fill: '#8a7a5a', line: 4, seed: 1960, grain: .45 });
  const k = back(clamp(seg(t, HIT.firm + .8, HIT.firm + 1.3))); if (k > 0) { ctx.save(); ctx.translate(540, 820); ctx.scale(k, k); shape(ctx, rect(-300, -70, 600, 140), { fill: '#3a2a1c', line: 5, seed: 1961, grain: .3 }); label(ctx, 'M. STEIFF', 0, 6, 90, GOLDT, 0, 'Bebas'); ctx.restore(); } ctx.restore();
  stamp(ctx, 540, 1640, '1880', seg(t, HIT.firm, HIT.firm + .5), -.08, 140, '#a8781a'); };
// 40.0–41.9 CHAIR: a woman in a wheelchair — proud, in front of her factory
SC.CHAIR = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 1.9, 1.15, 1.0, 540, 700); factory(ctx, 540, 1000, 1.2, 2); shape(ctx, rect(-80, 1000, W + 160, 1000), { fill: '#9a8a68', line: 4, seed: 1965, grain: .45 });
  person(ctx, { ...MARG, x: 540, y: feet(1.6, 760), s: 1.6, face: 'smile', look: [0, 0] }); wchair(ctx, 540, feet(1.6, 760) + 10, 1.35, 0); ctx.restore(); };
// 41.9–44.17 SALES: thousands of elephants — rows multiplying
SC.SALES = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 2.3, 1.0, 1.15, 540, 800); for (let r = 0; r < 6; r++) for (let i = 0; i < 5; i++) { const k = clamp(seg(t, HIT.sales + (r * 5 + i) * .05, HIT.sales + (r * 5 + i) * .05 + .2)); if (k > 0) eleph(ctx, 110 + i * 210, 480 + r * 260 - (r > 1 ? 0 : 0), .5 * k, FELT, lt * 3 + i, r * 5 + i); } ctx.restore();
  tag(ctx, '5000+', 540, 330, ss(seg(t, HIT.sales + 1, HIT.sales + 1.3)), GOLDT, S0, 62); };
// 44.17–46.4 ANIMALS: horses (44.2), monkeys and dogs (45.0)
SC.ANIMALS = (ctx, lt, t) => { wroom(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 2.2, 1.05, 1.0, 540, 800); wtable(ctx, 1500); beast(ctx, 260, 1480, 1.3, 'horse', 1); if (t > 44.95) beast(ctx, 620, 1480, 1.1, 'monkey', 2); if (t > 45.5) beast(ctx, 860, 1480, 1.0, 'dog', 3); eleph(ctx, 540, 900, .8, FELT, lt, 6); ctx.restore(); };
// 46.4–48.5 RICHARD: her nephew draws a bear
SC.RICHARD = (ctx, lt, t) => { wroom(ctx); ctx.save(); kenburns(ctx, lt, 2.1, 1.0, 1.1, 540, 700); person(ctx, { ...RICH, x: 330, y: feet(1.5, 680), s: 1.5, face: 'smile', look: [1, .4], ...P.write(lt) }); paper(ctx, 780, 780, 380, 480, .05, 3);
  ctx.save(); ctx.globalAlpha = clamp(lt / 1.2); teddy(ctx, 780, 960, .45, 0, 7, 0); ctx.restore(); ctx.restore(); tag(ctx, 'NEFFE RICHARD', 540, 380, ss(seg(t, HIT.richard + .5, HIT.richard + .8)), GOLDT, S0, 52); };
// 48.5–50.68 JOINTS: movable arms and legs (accent: the bear waves)
SC.JOINTS = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 2.2, 1.2, 1.0, 540, 800); teddy(ctx, 540, 1600, 2.2, .5 + .5 * Math.sin(lt * 5), 8, 0); for (const [x, y] of [[360, 1110], [720, 1110]]) shape(ctx, ellipse(x, y, 16, 16, 10), { fill: GOLDT, line: 3, seed: 1970, grain: 0 }); ctx.restore(); tag(ctx, 'BEWEGLICH!', 540, 330, ss(seg(t, HIT.joints + .4, HIT.joints + .7)), GOLDT, S0, 56); };
// 50.68–53.8 FAIR: 1903, Leipzig toy fair — busy stalls
SC.FAIR = (ctx, lt, t) => { sepia(ctx, SEP2, SEP0); ctx.save(); kenburns(ctx, lt, 3.1, 1.0, 1.1, 540, 900); stall(ctx, 260, 1300, 360, ACC, 1); stall(ctx, 800, 1300, 360, '#5a7a6a', 2); shape(ctx, rect(-80, 1300, W + 160, 700), { fill: '#9a8a68', line: 4, seed: 1975, grain: .45 });
  teddy(ctx, 260, 1240, .4, 0, 9, 0); for (let i = 0; i < 4; i++) person(ctx, { ...[TOWN1, TOWN2, YANK, TOWN1][i], hat: i === 2 ? 'top' : undefined, x: ((lt * 120 + i * 300) % 1400) - 160, y: 1880, s: .9, walk: lt * 1.4 + i, face: 'neutral', look: [1, 0] }); ctx.restore();
  stamp(ctx, 540, 520, '1903', seg(t, HIT.fair, HIT.fair + .5), -.08, 160, '#a8781a'); tag(ctx, 'LEIPZIG', 540, 380, ss(seg(t, HIT.leipzig, HIT.leipzig + .3)), S5, BLK, 54); };
// 53.8–55.24 NOBODY: nobody wants the bear — alone on the table
SC.NOBODY = (ctx, lt, t) => { sepia(ctx, SEP3, SEP1); ctx.save(); kenburns(ctx, lt, 1.5, 1.0, 1.15, 540, 1500); wtable(ctx, 1720); teddy(ctx, 540, 1710, 1.0, 0, 10, 0); ctx.restore(); person(ctx, { ...RICH, x: 900, y: feet(1.2, 560), s: 1.2, face: 'sad', look: [-1, .5] }); };
// 55.24–57.8 AMERICAN: but then a dealer from America walks up
SC.AMERICAN = (ctx, lt, t) => { sepia(ctx, SEP2, SEP0); ctx.save(); kenburns(ctx, lt, 2.6, 1.0, 1.08, 540, 800); wtable(ctx, 1500); teddy(ctx, 300, 1490, .9, 0, 10, 0);
  person(ctx, { ...YANK, x: lerp(1200, 720, eo(clamp(lt / 1.4))), y: feet(1.5, 680), s: 1.5, face: lt > 1.4 ? 'surprised' : 'neutral', look: [-1, .3], walk: lt < 1.4 ? lt * 1.5 : null }); ctx.restore(); tag(ctx, 'AUS AMERIKA', 540, 380, ss(seg(t, HIT.american + 1.2, HIT.american + 1.5)), S5, BLK, 54); };
// 57.8–59.81 ORDER: he orders 3000
SC.ORDER = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 2, 1.15, 1.0, 540, 700); person(ctx, { ...YANK, x: 380, y: feet(1.5, 680), s: 1.5, face: 'laugh', look: [1, 0], ...P.point }); person(ctx, { ...RICH, x: 800, y: feet(1.4, 700), s: 1.4, face: 'surprised', look: [-1, 0] }); ctx.restore();
  stamp(ctx, 540, 1500, '3000 STÜCK', seg(t, HIT.three, HIT.three + .5), -.1, 130, ACC); };
// 59.81–61.74 HIT: a world success — crates of bears to New York
SC.HIT = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 1.9, 1.0, 1.1, 540, 900); shape(ctx, rect(-80, 1500, W + 160, 500), { fill: '#9a8a68', line: 4, seed: 1980, grain: .45 }); for (let i = 0; i < 3; i++) crate(ctx, 200 + i * 340, 1520, 1); for (let i = 0; i < 7; i++) teddy(ctx, 120 + i * 140, 1300 - (i % 2) * 40, .35, .4, 11 + i, 0); ctx.restore(); tag(ctx, 'WELTERFOLG', 540, 380, ss(seg(t, HIT.hit + .8, HIT.hit + 1.1)), GOLDT, S0, 60); };
// 61.74–62.96 TEDDY: they call him Teddy
SC.TEDDY = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 1.2, 1.1, 1.2, 540, 800); teddy(ctx, 540, 1700, 2.6, .5, 12, 0); ctx.restore(); tag(ctx, 'TEDDY', 540, 330, ss(seg(t, HIT.teddy + .4, HIT.teddy + .7)), GOLDT, S0, 72); };
// 62.96–66.21 BUTTON: to this day — the button in the ear (close-up)
SC.BUTTON = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); const k = ss(seg(t, 64.2, 65.4)); kenburns(ctx, lt, 3.2, 1.0 + k * .9, 1.0 + k * .9, 320, 760); teddy(ctx, 540, 1900, 3.0, .2, 13, 1); glowBurst(ctx, 354, 736, 120, 'rgba(255,220,140,.7)', k); ctx.restore(); tag(ctx, 'KNOPF IM OHR', 540, 1480, ss(seg(t, 64.7, 65)), GOLDT, S0, 56); };
// 66.21–70.72 LESSON: Margarete, smiling, with children holding bears — MERK DIR
SC.LESSON = (ctx, lt, t) => { wroom(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 4.5, 1.0, 1.08, 540, 800); person(ctx, { ...MARG, x: 540, y: feet(1.4, 640), s: 1.4, face: 'smile', look: [0, 0] }); wchair(ctx, 540, feet(1.4, 640) + 10, 1.2, 0);
  const g = ss(seg(t, HIT.courage, HIT.courage + .5)); for (const [x, i] of [[160, 0], [920, 1]]) { person(ctx, { ...MARG_K, longhair: i ? '#c9a060' : '#4e3a26', hair: i ? '#c9a060' : '#4e3a26', x, y: 1900, s: .8, face: 'laugh', look: [0, -1], ...P.cheer(g) }); teddy(ctx, x + (i ? -90 : 90), 1700, .35, g, 20 + i, 0); } ctx.restore();
  tag(ctx, 'MERK DIR', 540, 330, ss(seg(t, HIT.lesson, HIT.lesson + .3)), GOLDT, S0, 62); };
// 70.72–end: Margarete waves, bear on her lap — follow call
SC.SIGN = (ctx, lt, t) => { wroom(ctx); ctx.save(); kenburns(ctx, lt, 6, 1.0, 1.08, 540, 700); lamp(ctx, 760, 420, lt, .7); person(ctx, { ...MARG, x: 480, y: feet(1.6, 680), s: 1.6, face: 'smile', look: [0, 0], ...P.wave(ss(lt / .6)) }); wchair(ctx, 480, feet(1.6, 680) + 10, 1.35, 0); teddy(ctx, 820, 1700, .7, .6, 30, 1); ctx.restore();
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
const SERIES = 'VERRÜCKTE IDEEN', FOLGE = 'FOLGE 4';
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
