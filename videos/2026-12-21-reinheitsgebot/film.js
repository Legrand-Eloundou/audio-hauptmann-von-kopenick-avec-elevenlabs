// Das Reinheitsgebot (Verrückte Ideen · FOLGE 7) — dark spotlight engraving + ONE accent (the gold beer glow).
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
// ================================================================ Reinheitsgebot sets (2026-12-21). Accent = the GOLD glow of beer (POST glow).
const BEER = '#e0a030', FOAM = '#f3eee2';
const TRINKER = { coat: '#6a5034', coatD: '#4a3624', legs: '#3a3026', hat: 'cap', capCol: '#4a3a2a', hair: '#5a4030', beard: 'full', skin: SKIN };
const BRAUER = { coat: '#4a4038', coatD: '#2e2824', legs: '#2a2420', hair: '#2a1c12', beard: 'kaiser', skin: SKIN, belt: '#2a1c12' };
const BAECKER = { coat: '#e8dcc4', coatD: '#c4b89c', legs: '#4a3a2a', hair: '#8a6a4a', skin: SKIN, hat: 'cap', capCol: '#efe6d2' };
const HERZOG = { coat: '#7a1e2c', coatD: '#4e0f1a', legs: '#2a2420', hat: 'crown', hair: '#6a4a2a', beard: 'full', skin: SKIN, buttons: GOLDT, sash: GOLDT };
const LUDWIG = { coat: '#2e3e66', coatD: '#1c2644', legs: '#2a2420', hat: 'crown', hair: '#4a3020', beard: 'kaiser', skin: SKIN, buttons: GOLDT };
const WIRTIN = { coat: '#7a5a6a', coatD: '#54404a', robe: true, hair: '#c9a060', longhair: '#c9a060', skin: SKIN, collar: 'white' };
function wroom(ctx, top = SEP2, bot = SEP0, floor = 1520) { sepia(ctx, top, bot); for (let i = 0; i < 9; i++) ink(ctx, [[i * 140, 0], [i * 140, floor]], 3, { seed: 1800 + i, taper: false, color: SEP3 });
  shape(ctx, rect(-80, floor, W + 160, H), { fill: '#8a6a48', line: 4, seed: 1810, grain: .45 }); for (let i = 0; i < 6; i++) ink(ctx, [[-80, floor + 40 + i * i * 14], [W + 80, floor + 40 + i * i * 14]], 3, { seed: 1811 + i, taper: false, color: SEP4 }); }
function tavern(ctx, top = SEP3, bot = SEP1) { wroom(ctx, top, bot, 1500); for (let i = 0; i < 3; i++) shape(ctx, rect(-80, 180 + i * 0, W + 160, 40), { fill: '#4a3624', line: 4, seed: 2600, grain: .4 }); for (let i = 0; i < 4; i++) ink(ctx, [[i * 300 + 60, 220], [i * 300 + 60, 560]], 10, { seed: 2601 + i, taper: false, color: '#4a3624' }); }
function table(ctx, y, x0 = 40, x1 = 1040) { shape(ctx, rect(x0, y, x1 - x0, 46), { fill: '#6a4a30', line: 5, seed: 2610, grain: .45 }); for (const x of [x0 + 50, x1 - 80]) shape(ctx, rect(x, y + 46, 30, 400), { fill: '#4a3624', line: 4, seed: 2611, grain: .4 }); }
function glow(ctx, x, y, r, k = 1) { if (!ctx.__post) { const M = ctx.getTransform(); POST.push(g => { g.save(); g.setTransform(M); g.__post = 1; glow(g, x, y, r, k); g.__post = 0; g.restore(); }); return; } glowBurst(ctx, x, y, r, 'rgba(255,190,70,.55)', k); }
function mug(ctx, x, y, s = 1, rot = 0, lit = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); shape(ctx, rect(-80, -220, 160, 220), { fill: '#8a7a64', line: 5, seed: 2620, grain: .3, shade: [{ pts: rect(20, -220, 60, 220), color: '#5e5040', alpha: .5 }] });
  for (const y of [-190, -40]) ink(ctx, [[-80, y], [80, y]], 5, { seed: 2621, taper: false, color: '#4a3e30' }); shape(ctx, spline([[-90, -210], [-70, -260], [-20, -270], [30, -262], [80, -270], [96, -220]], true, 6), { fill: FOAM, line: 4, seed: 2622, grain: .2 });
  shape(ctx, spline([[80, -180], [150, -170], [150, -60], [80, -50]], false, 6), { fill: 'none', line: 14, seed: 2623, grain: 0 }); if (lit) glow(ctx, 0, -240, 150 * lit, 1); ctx.restore(); }
function jug(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, spline([[-60, 0], [-90, -120], [-50, -230], [-40, -300], [40, -300], [50, -230], [90, -120], [60, 0]], true, 6), { fill: '#9ab0b8', line: 5, seed: 2630, grain: .25, shade: [{ pts: [[20, -300], [90, -300], [90, 0], [20, 0]], color: '#5e7a84', alpha: .5 }] }); ctx.restore(); }
function kettle(ctx, x, base, s = 1, lt = 0) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); shape(ctx, spline([[-260, -420], [260, -420], [240, -120], [160, 0], [-160, 0], [-240, -120]], true, 6), { fill: '#9a5a2a', line: 6, seed: 2640, grain: .3, shade: [{ pts: [[80, -420], [260, -420], [160, 0], [80, 0]], color: '#5e3418', alpha: .5 }] });
  shape(ctx, ellipse(0, -420, 260, 40, 30), { fill: BEER, line: 4, seed: 2641, grain: .2 }); for (let i = 0; i < 3; i++) { const ph = (lt * .5 + i / 3) % 1; ctx.save(); ctx.globalAlpha = .6 * (1 - ph); ink(ctx, [[-80 + i * 80, -440], [-70 + i * 80 + Math.sin(ph * 7) * 30, -440 - ph * 300]], 10, { seed: 2642 + i, taper: true, color: '#efe6d2' }); ctx.restore(); }
  glowBurst(ctx, 0, 60, 260, 'rgba(255,120,40,.6)', 1); ctx.restore(); }
function berries(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ink(ctx, [[0, 200], [0, -60], [-80, -160]], 7, { seed: 2650, taper: false, color: '#56703a' }); for (const [lx, ly] of [[-90, -40], [80, -100], [-60, 80]]) shape(ctx, spline([[0, 0], [lx * .5, ly - 40], [lx, ly], [lx * .5, ly + 30]], true, 5), { fill: '#6a8a4a', line: 3, seed: 2651, grain: .2 });
  for (const [bx, by] of [[30, -10], [-20, 20], [60, 40]]) shape(ctx, ellipse(bx, by, 26, 26, 16), { fill: '#1e1620', line: 3, seed: 2652, grain: 0, shade: [{ pts: rect(bx - 10, by - 20, 10, 10), color: '#efe6d2', alpha: .8 }] }); ctx.restore(); }
function thorn(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ink(ctx, [[0, 220], [0, 0]], 7, { seed: 2655, taper: false, color: '#56703a' }); shape(ctx, ellipse(0, -40, 70, 80, 24), { fill: '#7a9a4a', line: 4, seed: 2656, grain: .3 });
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; ink(ctx, [[Math.cos(a) * 62, -40 + Math.sin(a) * 72], [Math.cos(a) * 100, -40 + Math.sin(a) * 112]], 5, { seed: 2657, taper: true, color: '#3a4a24' }); } shape(ctx, [[-30, -200], [30, -200], [60, -110], [-60, -110]], { fill: '#efe6d2', line: 3, seed: 2658, grain: .1 }); ctx.restore(); }
function sack(ctx, x, y, s = 1, col = '#b8a074') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, spline([[-110, 0], [-130, -160], [-60, -250], [0, -270], [60, -250], [130, -160], [110, 0]], true, 6), { fill: col, line: 5, seed: 2660, grain: .45, shade: [{ pts: [[30, -270], [140, -270], [140, 0], [30, 0]], color: SEP3, alpha: .45 }] }); ctx.restore(); }
function ear(ctx, x, y, s = 1, col = '#c9a050') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ink(ctx, [[0, 300], [0, -100]], 6, { seed: 2665, taper: false, color: '#8a7a40' }); for (let i = 0; i < 7; i++) for (const d of [-1, 1]) { shape(ctx, ellipse(d * 18, -90 + i * 34, 14, 22, 12), { fill: col, line: 2.4, seed: 2666 + i, grain: .1 }); ink(ctx, [[d * 22, -100 + i * 34], [d * 60, -160 + i * 34]], 2, { seed: 2667, taper: true, color: '#8a7a40' }); } ctx.restore(); }
function hop(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (let r = 0; r < 5; r++) for (let c = -2 + (r > 2 ? r - 2 : 0); c <= 2 - (r > 2 ? r - 2 : 0); c++) shape(ctx, spline([[c * 34 - 26, r * 44 - 100], [c * 34, r * 44 - 130], [c * 34 + 26, r * 44 - 100], [c * 34, r * 44 - 70]], true, 5), { fill: '#9ab05a', line: 3, seed: 2670 + r * 5 + c, grain: .2 }); ctx.restore(); }
function bread(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, ellipse(0, 0, 120, 70, 30), { fill: '#b8783a', line: 4, seed: 2680, grain: .3 }); for (let i = 0; i < 3; i++) ink(ctx, [[-60 + i * 50, -40], [-30 + i * 50, 20]], 4, { seed: 2681, taper: false, color: '#7a4a1c' }); ctx.restore(); }
function shelf(ctx, x, y, w, n = 0) { shape(ctx, rect(x - w / 2, y, w, 30), { fill: '#6a4a30', line: 4, seed: 2685, grain: .4 }); for (let i = 0; i < n; i++) bread(ctx, x - w / 2 + 120 + i * 220, y - 50, .8); }
function scroll(ctx, x, y, w, h, k = 1, lines = 6) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(1, k); shape(ctx, rect(-w / 2, -h / 2, w, h), { fill: '#efe3c6', line: 5, seed: 2690, grain: .25 }); for (const d of [-1, 1]) shape(ctx, rrect(-w / 2 - 20, d * h / 2 - 18, w + 40, 36, 18), { fill: '#c9b48a', line: 4, seed: 2691, grain: .2 });
  for (let i = 0; i < lines; i++) ink(ctx, [[-w / 2 + 50, -h / 2 + 70 + i * (h - 120) / lines], [w / 2 - 50 - hash(i, 4) * 80, -h / 2 + 70 + i * (h - 120) / lines]], 4, { seed: 2692 + i, taper: false, color: '#5a4630' }); ctx.restore(); }
function seal(ctx, x, y, r, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(back(clamp(k)), back(clamp(k))); shape(ctx, ellipse(0, 0, r, r, 24), { fill: '#9a2a20', line: 4, seed: 2695, grain: .2 }); shape(ctx, ellipse(0, 0, r * .6, r * .6, 18), { fill: 'none', line: 3, seed: 2696, grain: 0 }); ctx.restore(); }
function coin(ctx, x, y, r = 30, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(Math.cos(rot), 1); shape(ctx, ellipse(0, 0, r, r, 20), { fill: '#c9a24a', line: 3, seed: 2700, grain: .15 }); shape(ctx, ellipse(0, 0, r * .62, r * .62, 16), { fill: 'none', line: 2.4, seed: 2701, grain: 0 }); ctx.restore(); }
function cells(ctx, x, y, r, lt) { shape(ctx, ellipse(x, y, r, r, 40), { fill: '#e8d8a8', line: 10, seed: 2710, grain: .2 }); for (let i = 0; i < 14; i++) { const a = hash(i, 3) * TAU, d = hash(i, 5) * r * .75, cx = x + Math.cos(a + lt * .2) * d, cy = y + Math.sin(a + lt * .2) * d, rr = 26 + hash(i, 7) * 18;
  shape(ctx, ellipse(cx, cy, rr, rr * .8, 14), { fill: '#c9b070', line: 3, seed: 2711 + i % 5, grain: .1 }); if (i % 3 === 0) shape(ctx, ellipse(cx + rr * .9, cy - rr * .4, rr * .4, rr * .35, 10), { fill: '#c9b070', line: 2.4, seed: 2716, grain: .1 }); }
  for (let i = 0; i < 8; i++) { const ph = (lt * .6 + i / 8) % 1; shape(ctx, ellipse(x + (hash(i, 9) - .5) * r * 1.4, y + r * .7 - ph * r * 1.4, 10, 10, 10), { fill: 'none', line: 2.4, seed: 2717, grain: 0 }); } }
function bottle(ctx, x, base, s = 1, seed = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); shape(ctx, spline([[-60, 0], [-60, -300], [-24, -380], [-24, -470], [24, -470], [24, -380], [60, -300], [60, 0]], true, 6), { fill: '#6a4a1a', line: 5, seed: 2720 + seed, grain: .25 }); shape(ctx, rect(-56, -260, 112, 150), { fill: '#efe6d2', line: 3, seed: 2725, grain: .2 }); ink(ctx, [[-40, -200], [40, -200]], 4, { seed: 2726, taper: false, color: '#7a1e2c' }); ink(ctx, [[-40, -160], [30, -160]], 3, { seed: 2727, taper: false, color: SEP4 }); glow(ctx, 0, -200, 120, .6); ctx.restore(); }
function cross(ctx, x, y, r, k) { if (k <= 0) return; const e = eo(clamp(k)); ink(ctx, [[x - r, y - r], [x - r + 2 * r * e, y - r + 2 * r * e]], 22, { seed: 2730, taper: false, color: ACC }); if (k > .5) { const e2 = eo(clamp(k * 2 - 1)); ink(ctx, [[x + r, y - r], [x + r - 2 * r * e2, y - r + 2 * r * e2]], 22, { seed: 2731, taper: false, color: ACC }); } }
function swirl(ctx, x, y, lt, k = 1) { if (k <= 0) return; for (let j = 0; j < 4; j++) { const pts = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU * 1.5 + lt * (1 + j * .3) + j; const rr = 40 + i * 8; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * .7]); }
  ctx.save(); ctx.globalAlpha = .7 * k; ink(ctx, pts, 6, { seed: 2740 + j, taper: true, color: ['#b8302a', '#d9a63a', '#5a7a9a', '#7a9a4a'][j] }); ctx.restore(); } }
const SC = {};
// 0–3.71 HOOK: a tavern drinker raises his mug, drinks… and the room starts to swirl. Close face first (frame 0), headline tag; cuts 1.2 / 2.4
SC.HOOK = (ctx, lt, t) => { ctx.save(); const shot = t < HIT.c1 ? 0 : t < HIT.c2 ? 1 : 2; const Z = [[2.1, 2.25, 540, 640], [1.2, 1.3, 540, 820], [1.6, 1.75, 540, 640]][shot], st = [0, HIT.c1, HIT.c2][shot]; kenburns(ctx, t - st, 1.3, Z[0], Z[1], Z[2], Z[3]);
  tavern(ctx); table(ctx, 1380); person(ctx, { ...TRINKER, x: 540, y: feet(1.6, 640), s: 1.6, face: shot === 0 ? 'laugh' : shot === 1 ? 'neutral' : 'surprised', look: shot === 2 ? [.3, -.6] : [0, 0], armF: { a1: -.2, a2: -1.2 }, handF: 'grip' });
  mug(ctx, 690, shot === 1 ? 640 : 700, .9, shot === 1 ? -.6 : -.2); swirl(ctx, 540, 600, lt * 2, shot === 2 ? 1 : 0); ctx.restore(); if (t < 2.6) tag(ctx, 'GIFT IM BIER?', 540, 430, 1, ACC, S5, 62); };
// 3.71–5.45 HALLU: what he sees — swirling colours, faces in the smoke
SC.HALLU = (ctx, lt, t) => { tavern(ctx, '#5a4634', '#7a6448'); ctx.save(); kenburns(ctx, lt, 1.7, 1.0, 1.25, 540, 700); swirl(ctx, 540, 700, lt * 2.5, 1); person(ctx, { ...TRINKER, x: 540, y: feet(1.6, 640) + Math.sin(lt * 9) * 10, s: 1.6, face: 'surprised', look: [Math.sin(lt * 4), -.3], ...P.shrug(.7) }); ctx.restore(); };
// 5.45–8.03 BAVARIA: Bavarian town, 500+ years ago (cut 6.9)
SC.BAVARIA = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); const c = t > HIT.c4; kenburns(ctx, lt, 2.6, c ? 1.25 : 1.0, c ? 1.35 : 1.1, 540, c ? 1100 : 900); town(ctx, 1400, 1.05, 13, 1); shape(ctx, rect(-80, 1400, W + 160, 600), { fill: '#8a7a5a', line: 4, seed: 2750, grain: .45 });
  for (let i = 0; i < 3; i++) person(ctx, { ...[TRINKER, WIRTIN, BRAUER][i], x: ((lt * 110 + i * 380) % 1300) - 120, y: 1860, s: .9, walk: lt * 1.3 + i, face: 'neutral', look: [1, 0] }); ctx.restore(); tag(ctx, 'BAYERN', 540, 380, ss(seg(t, HIT.bayern, HIT.bayern + .3)), S5, BLK, 58); tag(ctx, 'VOR ÜBER 500 JAHREN', 540, 1480, ss(seg(t, HIT.c4 - .3, HIT.c4)), GOLDT, S0, 50); };
// 8.03–9.74 TAVERN: everyone drinks — mugs clink
SC.TAVERN = (ctx, lt, t) => { tavern(ctx); ctx.save(); kenburns(ctx, lt, 1.7, 1.0, 1.1, 540, 700); table(ctx, 1380); const g = ss(clamp(lt / .6)); for (const [x, o, i] of [[220, TRINKER, 0], [540, WIRTIN, 1], [860, BRAUER, 2]]) { person(ctx, { ...o, x, y: feet(1.25, 660), s: 1.25, face: 'laugh', look: [0, 0] }); mug(ctx, x + (i - 1) * -60 * g + (i === 1 ? 0 : 0), 1000 - g * 160, .55, (1 - i) * .3 * g); } ctx.restore(); };
// 9.74–11.79 WHAT: close-up on the mug — what's inside?
SC.WHAT = (ctx, lt, t) => { tavern(ctx, SEP3, SEP2); ctx.save(); kenburns(ctx, lt, 2, 1.0, 1.15, 540, 900); table(ctx, 1380); mug(ctx, 540, 1380, 2.2, 0); ctx.restore(); tag(ctx, 'WAS IST DRIN?', 540, 380, ss(seg(t, HIT.what + .8, HIT.what + 1.1)), S5, BLK, 58); };
// 11.79–14.64 BREWER: a shady brewer stirs his kettle and throws things in
SC.BREWER = (ctx, lt, t) => { wroom(ctx, '#4a3a2c', '#6a5440', 1540); ctx.save(); kenburns(ctx, lt, 2.8, 1.0, 1.1, 540, 760); kettle(ctx, 640, 1540, 1.1, lt); person(ctx, { ...BRAUER, x: 280, y: feet(1.5, 640), s: 1.5, face: 'angry', look: [1, .4], ...P.write(lt) }); const ph = (lt * .8) % 1; berries(ctx, lerp(380, 600, ph), lerp(820, 1100, ph * ph), .5); ctx.restore(); };
// 14.64–17.94 POISON: the poison plants — Tollkirsche (cut 16.0 → Stechapfel)
SC.POISON = (ctx, lt, t) => { sepia(ctx, SEP2, SEP1); ctx.save(); const c = t > 16.0; kenburns(ctx, lt, 3.3, c ? 1.3 : 1.15, c ? 1.4 : 1.25, c ? 700 : 380, 760); berries(ctx, 330, 760, 2.0); thorn(ctx, 760, 820, 1.8); ctx.restore();
  tag(ctx, c ? 'STECHAPFEL' : 'TOLLKIRSCHE', 540, 380, 1, ACC, S5, 56); stamp(ctx, 540, 1480, 'GIFTIG', seg(t, 16.4, 16.9), -.08, 120, ACC); };
// 17.94–19.89 PROBLEM: the baker frowns at empty shelves
SC.PROBLEM = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); kenburns(ctx, lt, 2, 1.15, 1.0, 540, 700); shelf(ctx, 540, 520, 900, 1); person(ctx, { ...BAECKER, x: 540, y: feet(1.6, 680), s: 1.6, face: 'sad', look: [0, .2], ...P.shrug(.6) }); ctx.restore(); tag(ctx, 'NOCH EIN PROBLEM', 540, 1480, ss(seg(t, HIT.problem + .5, HIT.problem + .8)), S5, BLK, 50); };
// 19.89–22.1 GRAIN: sacks of wheat and rye carried into the brewery
SC.GRAIN = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 2.2, 1.0, 1.1, 540, 800); shape(ctx, rect(-80, 1500, W + 160, 600), { fill: '#8a7a5a', line: 4, seed: 2760, grain: .45 }); for (let i = 0; i < 4; i++) sack(ctx, 160 + i * 250, 1500, 1.0, i % 2 ? '#c9b07a' : '#b8a074'); ear(ctx, 300, 900, 1.6); ear(ctx, 780, 900, 1.6, '#a88a4a');
  person(ctx, { ...BRAUER, x: lerp(1200, 820, clamp(lt / 1.2)), y: feet(1.3, 640), s: 1.3, face: 'smile', look: [-1, 0], walk: lt < 1.2 ? lt * 1.4 : null, dir: -1, ...P.hold }); ctx.restore(); tag(ctx, 'WEIZEN · ROGGEN', 540, 380, ss(seg(t, HIT.grain + .9, HIT.grain + 1.2)), GOLDT, S0, 54); };
// 22.1–25.35 BAKER: for bread — the baker with one last loaf, a hungry child
SC.BAKER = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); kenburns(ctx, lt, 3.2, 1.0, 1.1, 540, 760); shelf(ctx, 540, 1280, 900, 0); bread(ctx, 380, 1240, 1); person(ctx, { ...BAECKER, x: 330, y: feet(1.5, 660), s: 1.5, face: 'sad', look: [1, .3] }); person(ctx, { ...WIRTIN, kid: 1, x: 800, y: feet(1.1, 760), s: 1.1, face: 'sad', look: [-1, -.2], ...P.point }); ctx.restore(); tag(ctx, 'BROT', 540, 380, ss(seg(t, HIT.brot, HIT.brot + .3)), GOLDT, S0, 62); };
// 25.35–29.04 DUKE: the duke steps in — Wilhelm IV of Bavaria
SC.DUKE = (ctx, lt, t) => { wroom(ctx, '#8a7458', SEP1, 1540); ctx.save(); kenburns(ctx, lt, 3.7, 1.3, 1.15, 540, 640); glowBurst(ctx, 540, 600, 500, 'rgba(255,220,150,.45)', ss(clamp(lt / .6))); person(ctx, { ...HERZOG, x: 540, y: feet(1.6, 640), s: 1.6, face: 'angry', look: [0, 0], ...P.point }); ctx.restore(); tag(ctx, 'HERZOG WILHELM IV.', 540, 1480, ss(seg(t, HIT.wilhelm, HIT.wilhelm + .3)), GOLDT, S0, 54); };
// 29.04–34.52 LAW: April 1516, Ingolstadt — the decree; his brother joins (32.25); the seal (33.56)
SC.LAW = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); const b = t > HIT.bruder; kenburns(ctx, lt, 5.5, b ? 1.0 : 1.2, b ? 1.05 : 1.3, 540, 700); scroll(ctx, 540, 1300, 520, 300, 1, 4);
  person(ctx, { ...HERZOG, x: b ? 330 : 540, y: feet(1.5, 640), s: 1.5, face: 'neutral', look: [b ? 1 : 0, .5], ...P.write(lt) }); if (b) person(ctx, { ...LUDWIG, x: 770, y: feet(1.5, 650), s: 1.5, face: 'smile', look: [-1, .3] }); seal(ctx, 700, 1340, 50, seg(t, HIT.gesetz, HIT.gesetz + .4)); ctx.restore();
  if (t < HIT.year + 1.6) stamp(ctx, 540, 1480, '1516', seg(t, HIT.year, HIT.year + .5), -.08, 150, ACC); else tag(ctx, 'INGOLSTADT', 540, 1480, ss(seg(t, HIT.year + 1.6, HIT.year + 1.9)), S5, BLK, 54); };
// 34.52–39.28 QUESTION: you at the table — beer or water? SCHREIB'S MIR
SC.QUESTION = (ctx, lt, t) => { tavern(ctx); ctx.save(); kenburns(ctx, lt, 4.8, 1.0, 1.1, 540, 700); table(ctx, 1380); person(ctx, { ...TRINKER, x: 540, y: feet(1.55, 640), s: 1.55, face: 'surprised', look: [Math.sin(lt * 1.5), .3], ...P.shrug(.5) }); mug(ctx, 260, 1380, .9, 0); jug(ctx, 820, 1380, 1.0); ctx.restore();
  tag(ctx, 'BIER ODER WASSER?', 540, 380, ss(seg(t, HIT.question + .9, HIT.question + 1.2)), S5, BLK, 52); tag(ctx, "SCHREIB'S MIR!", 540, 1490, ss(seg(t, HIT.write, HIT.write + .3)), GOLDT, S0, 56); };
// 39.28–43.81 THREE: only three things — barley (41.76), hops (42.4), water (43.0)
SC.THREE = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 4.5, 1.0, 1.06, 540, 800); const k1 = back(clamp(seg(t, HIT.gerste, HIT.gerste + .3))), k2 = back(clamp(seg(t, HIT.hopfen, HIT.hopfen + .3))), k3 = back(clamp(seg(t, HIT.wasser, HIT.wasser + .3)));
  const sk = 1 - ss(seg(t, HIT.gerste - .3, HIT.gerste)); if (sk > 0) { ctx.save(); ctx.globalAlpha = sk; scroll(ctx, 540, 760, 560, 760, 1, 8); seal(ctx, 700, 1060, 56, 1); person(ctx, { ...HERZOG, x: 540, y: feet(1.3, 640), s: 1.3, face: 'smile', look: [0, 0] }); ctx.restore(); }
  if (k1 > 0) ear(ctx, 220, 860, 1.6 * k1); if (k2 > 0) hop(ctx, 540, 760, 2.0 * k2); if (k3 > 0) jug(ctx, 860, 980, 1.4 * k3); ctx.restore(); stamp(ctx, 540, 300, 'NUR 3 ZUTATEN', seg(t, HIT.three + .3, HIT.three + .8), -.06, 100, '#a8781a');
  if (k1 > 0) tag(ctx, 'GERSTE', 220, 1480, 1, S5, BLK, 40); if (k2 > 0) tag(ctx, 'HOPFEN', 540, 1480, 1, S5, BLK, 40); if (k3 > 0) tag(ctx, 'WASSER', 860, 1480, 1, S5, BLK, 40); };
// 43.81–44.97 NOTHING: everything else — crossed out
SC.NOTHING = (ctx, lt, t) => { sepia(ctx, SEP2, SEP1); ctx.save(); kenburns(ctx, lt, 1.2, 1.1, 1.2, 540, 760); berries(ctx, 330, 760, 1.6); thorn(ctx, 760, 820, 1.5); cross(ctx, 540, 760, 360, clamp(lt / .6)); ctx.restore(); tag(ctx, 'SONST NICHTS!', 540, 1480, ss(clamp(lt / .3)), ACC, S5, 56); };
// 44.97–48.31 PRICE: a fixed price — coins counted onto the table, the innkeeper nods
SC.PRICE = (ctx, lt, t) => { tavern(ctx); ctx.save(); kenburns(ctx, lt, 3.3, 1.0, 1.1, 540, 760); table(ctx, 1380); person(ctx, { ...WIRTIN, x: 360, y: feet(1.5, 660), s: 1.5, face: 'smile', look: [1, .4] }); mug(ctx, 760, 1380, .9, 0); for (let i = 0; i < 3; i++) if (lt > .3 + i * .3) coin(ctx, 620 + i * 60, 1350 - i * 8, 30, 0); ctx.restore();
  tag(ctx, 'FESTER PREIS', 540, 380, ss(seg(t, HIT.preis + .6, HIT.preis + .9)), GOLDT, S0, 56); };
// 48.31–53.01 YEAST: "Aber halt" — the duke scratches his head: the yeast is missing!
SC.YEAST = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); kenburns(ctx, lt, 4.7, 1.2, 1.35, 540, 640); person(ctx, { ...HERZOG, x: 540, y: feet(1.6, 640), s: 1.6, face: t > HIT.hefe ? 'surprised' : 'neutral', look: [.4, -.5], armF: { a1: -1.2, a2: -2.6 }, handF: 'open' }); ctx.restore();
  tag(ctx, '???', 540, 330, ss(seg(t, HIT.halt + .3, HIT.halt + .6)), S5, BLK, 60); tag(ctx, 'DIE HEFE!', 540, 1480, ss(seg(t, HIT.hefe, HIT.hefe + .3)), ACC, S5, 62); };
// 53.01–56.86 MICRO: tiny fungi make beer ferment — a magnified bubbling drop
SC.MICRO = (ctx, lt, t) => { sepia(ctx, '#3a2e24', '#5a4634'); ctx.save(); kenburns(ctx, lt, 3.8, 1.0, 1.15, 540, 760); cells(ctx, 540, 760, 400, lt); glow(ctx, 540, 760, 460, .5); ctx.restore(); tag(ctx, 'WINZIGE PILZE', 540, 1480, ss(seg(t, HIT.pilze, HIT.pilze + .3)), GOLDT, S0, 56); };
// 56.86–61.0 LEGEND: the decree glows — DAS REINHEITSGEBOT
SC.LEGEND = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 4.1, 1.0, 1.12, 540, 760); glow(ctx, 540, 760, 520, 1); scroll(ctx, 540, 760, 640, 820, 1, 9); seal(ctx, 700, 1060, 60, 1); ctx.restore(); stamp(ctx, 540, 1500, 'REINHEITSGEBOT', seg(t, HIT.legende, HIT.legende + .5), -.06, 96, '#a8781a'); };
// 61.0–64.7 TODAY: today — bottles still say it on the label
SC.TODAY = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 3.7, 1.0, 1.08, 540, 900); shape(ctx, rect(-80, 1440, W + 160, 600), { fill: '#6a4a30', line: 4, seed: 2770, grain: .45 }); for (let i = 0; i < 5; i++) { const k = back(clamp((lt - i * .15) / .3)); if (k > 0) bottle(ctx, 140 + i * 200, 1440, 1.0 * k, i); } ctx.restore();
  tag(ctx, 'ÜBER 500 JAHRE', 540, 380, ss(seg(t, HIT.today, HIT.today + .3)), GOLDT, S0, 56); };
// 64.7–69.25 LESSON: friends toast happily at the tavern table — MERK DIR
SC.LESSON = (ctx, lt, t) => { tavern(ctx, SEP2, SEP0); ctx.save(); kenburns(ctx, lt, 4.5, 1.0, 1.08, 540, 760); glowBurst(ctx, 540, 600, 520, 'rgba(255,220,150,.45)', 1); table(ctx, 1380); for (const [x, o] of [[260, TRINKER], [540, WIRTIN], [820, BAECKER]]) person(ctx, { ...o, x, y: feet(1.25, 660), s: 1.25, face: 'laugh', look: [0, 0] });
  const g = ss(seg(t, HIT.courage, HIT.courage + .4)); for (const [x, d] of [[380, 1], [700, -1]]) mug(ctx, x + d * 60 * g, 1000 - 140 * g, .55, -d * .3 * g); ctx.restore(); tag(ctx, 'MERK DIR', 540, 330, ss(seg(t, HIT.lesson, HIT.lesson + .3)), GOLDT, S0, 62); };
// 69.25–end SIGN: the drinker raises his mug to you — FOLG MIR
SC.SIGN = (ctx, lt, t) => { tavern(ctx); ctx.save(); kenburns(ctx, lt, 5.5, 1.0, 1.08, 540, 700); table(ctx, 1380); person(ctx, { ...TRINKER, x: 480, y: feet(1.6, 640), s: 1.6, face: 'laugh', look: [0, 0], ...P.wave(ss(lt / .6)) }); mug(ctx, 780, 1380, .9, 0); ctx.restore();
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
const SERIES = 'VERRÜCKTE IDEEN', FOLGE = 'FOLGE 7';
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
