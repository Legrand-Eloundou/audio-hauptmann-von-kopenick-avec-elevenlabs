// Der Eiserne Gustav (Verrückte Ideen · FOLGE 6) — dark spotlight engraving + ONE accent (the gold cab lantern).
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
// ================================================================ Eiserner Gustav sets (2026-12-20). Accent = the GOLD lantern of his cab (POST glow).
const CAB = '#2e2a26', CABD = '#1a1614', HORSE = '#9a5a2e', HORSED = '#6a3a1c', MANE = '#4a2a14';
const GUS = { coat: '#2a2a2e', coatD: '#18181c', legs: '#2a2420', hat: 'top', hair: '#d6d0c4', beard: 'walrus', skin: SKIN, buttons: '#a88c62', collar: 'white' };
const TOWN1 = { coat: '#7a6a54', coatD: '#54483a', robe: true, hair: '#6a5a44', skin: SKIN, longhair: '#6a5a44' }, TOWN2 = { coat: '#6a5a44', coatD: '#4a3e2e', legs: '#3a3026', hat: 'cap', capCol: '#3a3026', hair: '#3a2a1c', skin: SKIN };
const DAME = { coat: '#7a5a6a', coatD: '#54404a', robe: true, hair: '#3a2a1c', longhair: '#3a2a1c', skin: SKIN, hat: 'bowler', capCol: '#4a3a40' }, HERR = { coat: '#3e3630', coatD: '#26201c', legs: '#2a2420', hair: '#1a120c', skin: SKIN, tie: '#8a7a62', hat: 'bowler', capCol: '#221c18' };
const FR1 = { coat: '#3a4a6a', coatD: '#24304a', legs: '#2a2420', hat: 'cap', capCol: '#2a3450', hair: '#3a2a1c', skin: SKIN }, FR2 = { coat: '#8a3a3a', coatD: '#5e2424', robe: true, hair: '#c9a060', longhair: '#c9a060', skin: SKIN };
function wroom(ctx, top = SEP2, bot = SEP0, floor = 1520) { sepia(ctx, top, bot); for (let i = 0; i < 9; i++) ink(ctx, [[i * 140, 0], [i * 140, floor]], 3, { seed: 1800 + i, taper: false, color: SEP3 });
  shape(ctx, rect(-80, floor, W + 160, H), { fill: '#8a6a48', line: 4, seed: 1810, grain: .45 }); for (let i = 0; i < 6; i++) ink(ctx, [[-80, floor + 40 + i * i * 14], [W + 80, floor + 40 + i * i * 14]], 3, { seed: 1811 + i, taper: false, color: SEP4 }); }
function street(ctx, top = SEP2, bot = SEP0, ground = 1500, seed = 1, lt = 0) { sepia(ctx, top, bot); town(ctx, ground - 40, 1.1, seed, 0); shape(ctx, rect(-80, ground - 40, W + 160, H), { fill: '#8a7a5a', line: 4, seed: 2400, grain: .45 });
  for (let i = 0; i < 8; i++) for (let j = 0; j < 10; j++) { const y = ground + i * i * 10 + i * 20, x = ((j * 130 + (i % 2) * 65 - lt * 200 * (seed % 2 ? 1 : 0)) % 1300 + 1300) % 1300 - 110; ink(ctx, [[x, y], [x + 90, y]], 2.4, { seed: 2401 + i, taper: false, color: SEP3 }); } }
function lantern(ctx, x, y, s = 1, k = 1) { shape(ctx, rect(x - 18 * s, y - 30 * s, 36 * s, 54 * s), { fill: '#3a2e22', line: 3, seed: 2410, grain: .1 }); if (!ctx.__post) { const M = ctx.getTransform(); POST.push(g => { g.save(); g.setTransform(M); g.__post = 1; lantern(g, x, y, s, k); g.__post = 0; g.restore(); }); return; }
  ctx.save(); ctx.shadowColor = 'rgba(255,190,80,.95)'; ctx.shadowBlur = 40 * s; ctx.fillStyle = '#f2c050'; ctx.fillRect(x - 12 * s, y - 24 * s, 24 * s, 40 * s); ctx.restore(); glowBurst(ctx, x, y - 4 * s, 120 * s, 'rgba(255,200,90,.5)', k); }
function wheel(ctx, x, y, r, rot) { shape(ctx, ellipse(x, y, r, r, 36), { fill: 'none', line: Math.max(5, r * .09), seed: 2420, grain: 0 }); for (let i = 0; i < 8; i++) { const a = rot + i * TAU / 8; ink(ctx, [[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r]], Math.max(3, r * .04), { seed: 2421, taper: false, color: '#2a2018' }); } shape(ctx, ellipse(x, y, r * .14, r * .14, 12), { fill: '#3a2e22', line: 3, seed: 2422, grain: 0 }); }
function horse(ctx, x, base, s = 1, ph = 0, dir = 1, head = 0) { ctx.save(); ctx.translate(x, base); ctx.scale(s * dir, s); const sw = Math.sin(ph * TAU);
  for (const [lx, o] of [[-150, 0], [-110, .5], [120, .5], [160, 0]]) { const a = Math.sin((ph + o) * TAU) * .35; ctx.save(); ctx.translate(lx, -300); ctx.rotate(a); shape(ctx, [[-16, 0], [16, 0], [12, 290], [-12, 290]], { fill: o ? HORSED : HORSE, line: 4, seed: 2430 + lx, grain: .3 }); shape(ctx, rect(-18, 276, 36, 24), { fill: '#2a2018', line: 3, seed: 2434, grain: 0 }); ctx.restore(); }
  shape(ctx, ellipse(0, -360 + sw * 4, 210, 100, 40), { fill: HORSE, line: 5, seed: 2440, grain: .35, shade: [{ pts: [[-210, -330], [210, -330], [210, -260], [-210, -260]], color: HORSED, alpha: .5 }] });
  ink(ctx, [[-200, -390], [-260, -330 + sw * 20], [-270, -250]], 16, { seed: 2441, taper: true, color: MANE });
  ctx.save(); ctx.translate(170, -400 + sw * 4); ctx.rotate(-.5 + head + sw * .05); shape(ctx, [[-40, 0], [40, -10], [60, -200], [10, -210]], { fill: HORSE, line: 5, seed: 2442, grain: .3 }); ink(ctx, [[-30, 0], [10, -200]], 14, { seed: 2443, taper: false, color: MANE });
  ctx.save(); ctx.translate(40, -200); ctx.rotate(1.1); shape(ctx, spline([[-30, -30], [40, -34], [130, -20], [140, 20], [40, 34], [-30, 30]], true, 6), { fill: HORSE, line: 5, seed: 2444, grain: .3 }); shape(ctx, ellipse(10, -6, 9, 9, 10), { fill: BLK, line: 0, seed: 2445, grain: 0, off: [0, 0] }); shape(ctx, [[-20, -30], [-6, -70], [8, -32]], { fill: HORSED, line: 3, seed: 2446, grain: .2 }); ctx.restore(); ctx.restore(); ctx.restore(); }
// the cab (Droschke) with Gustav on the box; returns nothing. faceY = where Gustav's face must be.
function cab(ctx, x, base, s = 1, lt = 0, o = {}) { const rot = lt * 3 * (o.move ?? 1); ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  if (o.horse !== false) horse(ctx, 520, 0, .95, lt * 1.6 * (o.move ?? 1), 1, 0);
  ink(ctx, [[160, -330], [420, -380]], 10, { seed: 2450, taper: false, color: '#3a2a1c' });
  if (o.gus !== false) person(ctx, { ...GUS, x: 120, y: -230, s: 1.3, face: o.face || 'smile', look: o.look || [1, 0], ...(o.pose || { armF: { a1: .5, a2: .2 }, handF: 'grip' }) });
  shape(ctx, [[-60, -500], [180, -500], [200, -300], [-60, -300]], { fill: CAB, line: 5, seed: 2451, grain: .3 });   // the box
  shape(ctx, spline([[-420, -260], [-430, -560], [-360, -640], [-120, -640], [-60, -560], [-60, -260]], true, 6), { fill: CAB, line: 6, seed: 2452, grain: .3, shade: [{ pts: [[-200, -640], [-60, -640], [-60, -260], [-200, -260]], color: CABD, alpha: .5 }] });
  shape(ctx, rect(-370, -560, 220, 160), { fill: '#c8b48a', line: 4, seed: 2453, grain: .25 }); lantern(ctx, -40, -540, 1.1, 1);
  shape(ctx, rect(-440, -270, 640, 40), { fill: CABD, line: 4, seed: 2454, grain: .2 }); wheel(ctx, -300, -150, 150, rot); wheel(ctx, 110, -110, 110, rot * 1.36); ctx.restore(); }
function car(ctx, x, base, s = 1, lt = 0, col = '#3a3a40') { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); shape(ctx, [[-300, -100], [300, -100], [300, -230], [140, -240], [80, -380], [-200, -380], [-240, -240], [-300, -230]], { fill: col, line: 5, seed: 2460, grain: .3 });
  shape(ctx, rect(-180, -360, 240, 110), { fill: '#c8c4b4', line: 3, seed: 2461, grain: .2 }); wheel(ctx, -180, -90, 90, lt * 8); wheel(ctx, 190, -90, 90, lt * 8); shape(ctx, ellipse(300, -200, 24, 30, 12), { fill: '#efe6d2', line: 3, seed: 2462, grain: 0 }); ctx.restore(); }
function eiffel(ctx, x, base, s = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); const c = '#3a2e24';
  shape(ctx, [[-260, 0], [-170, 0], [-60, -420], [60, -420], [170, 0], [260, 0], [120, -500], [40, -900], [10, -1200], [-10, -1200], [-40, -900], [-120, -500]], { fill: '#6a5440', line: 5, seed: 2470, grain: .3 });
  shape(ctx, spline([[-170, 0], [-120, -170], [0, -230], [120, -170], [170, 0], [100, 0], [0, -120], [-100, 0]], true, 6), { fill: SEP0, line: 4, seed: 2471, grain: .2 });
  for (const y of [-420, -500, -900]) ink(ctx, [[-130 + (y + 420) * -.12, y], [130 - (y + 420) * -.12, y]], 8, { seed: 2472, taper: false, color: c });
  for (let i = 0; i < 9; i++) { const y = -60 - i * 100; ink(ctx, [[-200 + i * 18, y], [200 - i * 18, y - 90]], 2.4, { seed: 2473 + i, taper: false, color: c }); } ctx.restore(); }
function paper2(ctx, x, y, w, h, head, rot = 0, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(back(clamp(k)), back(clamp(k))); shape(ctx, rect(-w / 2, -h / 2, w, h), { fill: '#efe6d2', line: 5, seed: 2480, grain: .3 });
  label(ctx, head, 0, -h / 2 + 70, 54, BLK, 0, 'Slab'); ink(ctx, [[-w / 2 + 30, -h / 2 + 120], [w / 2 - 30, -h / 2 + 120]], 4, { seed: 2481, taper: false, color: BLK });
  shape(ctx, rect(-w / 2 + 40, -h / 2 + 150, w * .45, h * .4), { fill: SEP2, line: 3, seed: 2482, grain: .3 }); for (let i = 0; i < 8; i++) ink(ctx, [[w * .05, -h / 2 + 170 + i * 30], [w / 2 - 40, -h / 2 + 170 + i * 30]], 3, { seed: 2483 + i, taper: false, color: SEP4 }); ctx.restore(); }
function gate(ctx, x, base, s = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); shape(ctx, rect(-420, -560, 840, 90), { fill: '#c8b48a', line: 5, seed: 2490, grain: .3 }); shape(ctx, rect(-380, -640, 760, 80), { fill: '#b8a074', line: 5, seed: 2491, grain: .3 });
  for (let i = 0; i < 6; i++) shape(ctx, rect(-400 + i * 152, -470, 44, 470), { fill: '#d8c8a0', line: 4, seed: 2492 + i, grain: .25, shade: [{ pts: rect(-380 + i * 152, -470, 22, 470), color: SEP3, alpha: .35 }] });
  shape(ctx, rect(-110, -760, 220, 120), { fill: '#6a7a5a', line: 4, seed: 2498, grain: .3 }); ctx.restore(); }
function book(ctx, x, y, s = 1, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * back(clamp(k)), s * back(clamp(k))); shape(ctx, rect(-220, -300, 440, 600), { fill: '#7a1e2c', line: 6, seed: 2500, grain: .3, shade: [{ pts: rect(-220, -300, 40, 600), color: '#4e0f1a', alpha: .8 }] });
  label(ctx, 'HANS FALLADA', 0, -200, 34, GOLDL, 0, 'Slab'); label(ctx, 'DER EISERNE', 0, -60, 52, GOLDL, 0, 'Slab'); label(ctx, 'GUSTAV', 0, 10, 70, GOLDL, 0, 'Slab'); ctx.restore(); }
function screen(ctx, x, y, w, h) { shape(ctx, rect(x - w / 2 - 30, y - h / 2 - 30, w + 60, h + 60), { fill: '#3a1e1a', line: 6, seed: 2510, grain: .3 }); shape(ctx, rect(x - w / 2, y - h / 2, w, h), { fill: '#e6dcc4', line: 4, seed: 2511, grain: .2 }); }
function road(ctx, lt, horizon = 900, top = SEP1) { sepia(ctx, top, SEP0); shape(ctx, rect(-80, horizon, W + 160, H), { fill: '#8a9a6a', line: 0, seed: 2520, grain: .45 }); shape(ctx, [[480, horizon], [600, horizon], [1100, H], [-20, H]], { fill: '#b8a07a', line: 4, seed: 2521, grain: .4 });
  for (let i = 0; i < 6; i++) { const u = ((lt * .4 + i / 6) % 1), y = horizon + u * u * (H - horizon); tree(ctx, 540 - 60 - u * 700, y, .3 + u * 1.2, i); tree(ctx, 540 + 60 + u * 700, y, .3 + u * 1.2, i + 7); } }
function pin(ctx, x, y, str, k) { if (k <= 0) return; shape(ctx, ellipse(x, y, 16, 16, 12), { fill: ACC, line: 3, seed: 2530, grain: 0 }); tag(ctx, str, x, y - 60, k, S5, BLK, 40); }
function mapde(ctx) { sepia(ctx, '#d8c8a4', SEP0); shape(ctx, spline([[640, 380], [900, 420], [980, 700], [940, 1000], [760, 1120], [600, 1000], [560, 700]], true, 8), { fill: '#c8b48a', line: 5, seed: 2540, grain: .4 });
  shape(ctx, spline([[120, 800], [460, 760], [560, 1000], [520, 1400], [200, 1500], [60, 1200]], true, 8), { fill: '#b8c0a0', line: 5, seed: 2541, grain: .4 }); label(ctx, 'DEUTSCHLAND', 780, 760, 34, SEP4); label(ctx, 'FRANKREICH', 300, 1160, 34, SEP4); }
const SC = {};
// 0–5.2 HOOK: an old coachman drives his horse cab down the road — cuts 1.2 (his face), 2.4 (the horse), 3.5 (wide, the road to Paris)
SC.HOOK = (ctx, lt, t) => { ctx.save(); const shot = t < HIT.c1 ? 0 : t < HIT.c2 ? 1 : t < HIT.c3 ? 2 : 3; const Z = [[2.3, 2.45, 420, 860], [1.2, 1.3, 540, 900], [1.7, 1.85, 860, 1200], [1.1, 1.0, 540, 900]][shot], st = [0, HIT.c1, HIT.c2, HIT.c3][shot];
  kenburns(ctx, t - st, 1.2, Z[0], Z[1], Z[2], Z[3]); road(ctx, lt, 980); cab(ctx, 300, 1700, 1.0, lt, { face: t < HIT.c1 ? 'surprised' : 'smile', look: t < HIT.c1 ? [0, 0] : [1, -.2] }); ctx.restore();
  if (t < 2.6) tag(ctx, 'MIT FAST 70 NACH PARIS!', 540, 430, 1, ACC, S5, 58);
  if (t > HIT.c3) tag(ctx, 'NACH PARIS', 540, 1480, ss(seg(t, HIT.c3, HIT.c3 + .3)), GOLDT, S0, 54); };
// 5.2–8.5 BERLIN: Berlin street 1928 — stamp; cut 7.3 closer
SC.BERLIN = (ctx, lt, t) => { ctx.save(); const c = t > HIT.c4; kenburns(ctx, lt, 3.3, c ? 1.3 : 1.0, c ? 1.4 : 1.1, 540, c ? 1100 : 900); street(ctx, SEP1, SEP0, 1500, 4, lt); gate(ctx, 540, 1460, .9); for (let i = 0; i < 4; i++) person(ctx, { ...[DAME, HERR, TOWN2, TOWN1][i], x: ((lt * 120 + i * 320) % 1400) - 160, y: 1880, s: .9, walk: lt * 1.3 + i, face: 'neutral', look: [1, 0] }); ctx.restore();
  tag(ctx, 'BERLIN', 540, 380, ss(seg(t, HIT.berlin, HIT.berlin + .3)), S5, BLK, 58); stamp(ctx, 540, 1480, '1928', seg(t, HIT.year, HIT.year + .5), -.08, 170, ACC); };
// 8.5–10.62 CARS: motor cars roar past — honk
SC.CARS = (ctx, lt, t) => { street(ctx, SEP1, SEP0, 1500, 2, 0); ctx.save(); kenburns(ctx, lt, 2.1, 1.0, 1.08, 540, 1300); car(ctx, lerp(-400, 1500, lt / 1.6), 1640, 1.2, lt, '#3a3a40'); car(ctx, lerp(1500, 300, clamp(lt / 2)), 1880, 1.4, lt, '#5a2a24'); ctx.restore(); tag(ctx, 'AUTOS', 540, 380, ss(seg(t, HIT.cars + .2, HIT.cars + .5)), S5, BLK, 58); };
// 10.62–12.69 FADE: an empty horse cab at the rank, fading
SC.FADE = (ctx, lt, t) => { street(ctx, SEP2, SEP1, 1500, 5, 0); ctx.save(); kenburns(ctx, lt, 2.1, 1.12, 1.0, 540, 1300); ctx.globalAlpha = 1 - .5 * clamp(lt / 2); cab(ctx, 420, 1840, .9, 0, { gus: false, move: 0 }); ctx.restore(); };
// 12.69–14.95 DRIVERS: three old coachmen, hats in hand, sad
SC.DRIVERS = (ctx, lt, t) => { street(ctx, SEP2, SEP1, 1500, 6, 0); ctx.save(); kenburns(ctx, lt, 2.3, 1.0, 1.1, 540, 700); for (const [x, i] of [[200, 0], [540, 1], [880, 2]]) person(ctx, { ...GUS, hair: ['#cfc8ba', '#8a7a6a', '#e0dcd4'][i], beard: ['white', 'kaiser', 'walrus'][i], hat: i === 1 ? 'bowler' : 'top', capCol: '#221c18', x, y: feet(1.25, 640 + i * 20), s: 1.25, face: 'sad', look: [0, .4] }); ctx.restore(); };
// 14.95–17.35 GUSTAV: our hero — Gustav Hartmann, portrait, kind smile
SC.GUSTAV = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); kenburns(ctx, lt, 2.4, 1.3, 1.4, 540, 640); person(ctx, { ...GUS, x: 540, y: feet(1.6, 640), s: 1.6, face: 'smile', look: [0, 0] }); ctx.restore(); tag(ctx, 'GUSTAV HARTMANN', 540, 1480, ss(seg(t, HIT.gustav + .6, HIT.gustav + .9)), GOLDT, S0, 56); };
// 17.35–19.45 YEARS: on his box, decades of driving — the lantern glows
SC.YEARS = (ctx, lt, t) => { street(ctx, SEP1, SEP0, 1500, 7, lt * .5); ctx.save(); kenburns(ctx, lt, 2.1, 1.0, 1.06, 540, 900); cab(ctx, 300, 1700, 1.0, lt * .6, { face: 'smile' }); ctx.restore(); tag(ctx, 'SEIT JAHRZEHNTEN', 540, 380, ss(seg(t, HIT.years + .6, HIT.years + .9)), S5, BLK, 50); };
// 19.45–22.21 EMPTY: passengers walk past him and climb into a motor taxi
SC.EMPTY = (ctx, lt, t) => { street(ctx, SEP2, SEP1, 1500, 8, 0); ctx.save(); kenburns(ctx, lt, 2.7, 1.0, 1.1, 360, 800); cab(ctx, 260, 1720, .9, 0, { move: 0, face: 'sad', look: [1, 0] }); car(ctx, 900, 1900, 1.0, 0, '#5a2a24');
  person(ctx, { ...DAME, x: lerp(500, 820, clamp(lt / 2.4)), y: 1880, s: .95, walk: lt * 1.2, face: 'neutral', look: [1, 0] }); ctx.restore(); };
// 22.21–24.63 IDEA: Gustav gets a crazy idea — eyes up, a golden spark
SC.IDEA = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); kenburns(ctx, lt, 2.4, 1.2, 1.35, 540, 640); person(ctx, { ...GUS, x: 540, y: feet(1.6, 640), s: 1.6, face: lt > .8 ? 'laugh' : 'neutral', look: [.3, -1], ...P.point }); const k = ss(seg(t, HIT.idea + .8, HIT.idea + 1.2)); glowBurst(ctx, 760, 300, 240, 'rgba(255,210,110,.8)', k); ctx.restore();
  tag(ctx, 'VERRÜCKTE IDEE', 540, 1480, ss(seg(t, HIT.idea + 1.0, HIT.idea + 1.3)), GOLDT, S0, 56); };
// 24.63–27.34 SHOW: "show them what a coachman can do" — he cracks the whip, fist up
SC.SHOW = (ctx, lt, t) => { street(ctx, SEP1, SEP0, 1500, 9, lt); ctx.save(); kenburns(ctx, lt, 2.7, 1.0, 1.08, 540, 900); cab(ctx, 300, 1700, 1.0, lt, { face: 'laugh', look: [1, -.3], pose: P.fist(lt) }); ctx.restore(); };
// 27.34–28.99 HORSE: his gelding Grasmus — close-up
SC.HORSE = (ctx, lt, t) => { road(ctx, 0, 1100); ctx.save(); kenburns(ctx, lt, 1.7, 1.0, 1.1, 640, 900); horse(ctx, 420, 1900, 2.0, lt * .4, 1, .1 * Math.sin(lt * 3)); ctx.restore(); tag(ctx, 'GRASMUS', 540, 380, ss(seg(t, HIT.horse + .7, HIT.horse + 1)), GOLDT, S0, 62); };
// 28.99–30.37 PARIS: map — arrow from Berlin to Paris
SC.PARIS = (ctx, lt, t) => { mapde(ctx); ctx.save(); kenburns(ctx, lt, 1.4, 1.0, 1.08, 540, 900); pin(ctx, 820, 640, 'BERLIN', 1); pin(ctx, 300, 1000, 'PARIS', ss(seg(t, HIT.paris + .3, HIT.paris + .6))); arrow(ctx, 800, 660, 330, 990, ss(seg(t, HIT.paris, HIT.paris + .9)), ACC, 16); ctx.restore(); };
// 30.37–31.56 LAUGH: people laugh at him
SC.LAUGH = (ctx, lt, t) => { street(ctx, SEP2, SEP1, 1500, 10, 0); ctx.save(); kenburns(ctx, lt, 1.2, 1.1, 1.0, 540, 700); person(ctx, { ...HERR, x: 300, y: feet(1.5, 640), s: 1.5, face: 'laugh', look: [1, 0], ...P.shrug(.4) }); person(ctx, { ...DAME, x: 780, y: feet(1.5, 660), s: 1.5, face: 'laugh', look: [-1, 0] }); ctx.restore(); };
// 31.56–33.48 OLDMAN: "ein alter Mann" — Gustav's wrinkled face close
SC.OLDMAN = (ctx, lt, t) => { wroom(ctx, SEP3, SEP1, 1540); ctx.save(); kenburns(ctx, lt, 1.9, 2.0, 2.2, 540, 620); person(ctx, { ...GUS, x: 540, y: feet(1.6, 640), s: 1.6, face: 'sad', look: [0, .2] }); ctx.restore(); tag(ctx, 'FAST 70', 540, 1480, ss(seg(t, HIT.oldman + .3, HIT.oldman + .6)), S5, BLK, 58); };
// 33.48–35.89 KM: a long road to the horizon — 1000 KM
SC.KM = (ctx, lt, t) => { road(ctx, lt * .6, 900); ctx.save(); kenburns(ctx, lt, 2.4, 1.0, 1.1, 540, 1000); cab(ctx, 600, 1200, .35, lt, {}); ctx.restore(); stamp(ctx, 540, 380, 'ÜBER 1000 KM', seg(t, HIT.km + 1.2, HIT.km + 1.7), -.08, 110, ACC); };
// 35.89–38.26 ENEMY: the border post, ten years after the war
SC.ENEMY = (ctx, lt, t) => { road(ctx, 0, 1000, '#b8b0a0'); ctx.save(); kenburns(ctx, lt, 2.4, 1.0, 1.1, 540, 900); ink(ctx, [[-80, 1500], [W + 80, 1500]], 14, { seed: 2550, taper: false, color: '#3a2a1c' }); shape(ctx, rect(140, 900, 200, 600), { fill: '#efe6d2', line: 5, seed: 2551, grain: .3, shade: [{ pts: rect(140, 900, 200, 600), color: BLK, alpha: .0 }] });
  for (let i = 0; i < 6; i++) shape(ctx, rect(140, 900 + i * 100, 200, 50), { fill: i % 2 ? '#3a3a3a' : '#efe6d2', line: 2, seed: 2552, grain: .2 }); flag(ctx, 760, 520, '#3a4a8a', lt, 1); ctx.restore(); tag(ctx, 'GRENZE', 540, 380, ss(seg(t, HIT.enemy + 1, HIT.enemy + 1.3)), S5, BLK, 58); };
// 38.26–41.76 QUESTION: Gustav looks straight at you — would you have believed in him?
SC.QUESTION = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); kenburns(ctx, lt, 3.5, 1.15, 1.3, 540, 640); person(ctx, { ...GUS, x: 540, y: feet(1.6, 640), s: 1.6, face: 'smile', look: [0, 0], ...P.shrug(.5) }); ctx.restore();
  tag(ctx, 'HÄTTEST DU ES IHM ZUGETRAUT?', 540, 380, ss(seg(t, HIT.question + .8, HIT.question + 1.1)), S5, BLK, 44); tag(ctx, "SCHREIB'S MIR!", 540, 1490, ss(seg(t, HIT.write, HIT.write + .3)), GOLDT, S0, 56); };
// 41.76–43.56 START: departure — he waves from the box, people wave back
SC.START = (ctx, lt, t) => { street(ctx, SEP1, SEP0, 1500, 11, lt); ctx.save(); kenburns(ctx, lt, 1.8, 1.0, 1.08, 540, 900); cab(ctx, 300, 1700, 1.0, lt, { face: 'laugh', look: [0, 0], pose: P.wave(ss(lt / .5)) }); ctx.restore(); stamp(ctx, 540, 380, 'APRIL 1928', seg(t, HIT.start + .2, HIT.start + .7), -.08, 110, '#a8781a'); };
// 43.56–46.06 WEATHER: wind and rain, day after day
SC.WEATHER = (ctx, lt, t) => { road(ctx, lt * .5, 1000, '#9aa0a0'); ctx.save(); kenburns(ctx, lt, 2.5, 1.0, 1.08, 540, 900); cab(ctx, 300, 1700, 1.0, lt * .8, { face: 'neutral', look: [1, .2] }); ctx.restore();
  for (let i = 0; i < 60; i++) { const x = (hash(i, 9) * 1300 + lt * 300) % 1300 - 100, y = ((hash(i, 4) * 2000 + lt * 1600) % 2000) - 40; ink(ctx, [[x, y], [x - 30, y + 90]], 3, { seed: 2560, taper: false, color: '#5e6a70' }); } tag(ctx, 'TAG FÜR TAG', 540, 380, ss(seg(t, HIT.weather + 1.1, HIT.weather + 1.4)), S5, BLK, 54); };
// 46.06–47.57 NEWS: newspapers report
SC.NEWS = (ctx, lt, t) => { sepia(ctx, SEP2, SEP0); ctx.save(); kenburns(ctx, lt, 1.5, 1.0, 1.12, 540, 800); paper2(ctx, 380, 700, 520, 680, 'BERLINER ZEITUNG', -.12, seg(t, HIT.news, HIT.news + .3)); paper2(ctx, 700, 820, 520, 680, 'DER KUTSCHER', .1, seg(t, HIT.news + .4, HIT.news + .7)); ctx.restore(); };
// 47.57–50.13 CROWD: people line the roadside and wave
SC.CROWD = (ctx, lt, t) => { road(ctx, lt * .5, 1000); ctx.save(); kenburns(ctx, lt, 2.6, 1.0, 1.1, 540, 900); for (let i = 0; i < 5; i++) { const g = .5 + .5 * Math.sin(lt * 4 + i); person(ctx, { ...[DAME, HERR, TOWN1, TOWN2, DAME][i], x: 80 + i * 230, y: feet(1.1, 660 + (i % 2) * 30), s: 1.1, face: 'laugh', look: [0, 0], ...P.cheer(g) }); } ctx.restore(); };
// 50.13–52.61 ARRIVE: Paris — the Eiffel Tower, the cab rolls in; 4. JUNI
SC.ARRIVE = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 2.5, 1.0, 1.08, 540, 900); eiffel(ctx, 760, 1500, 1.0); shape(ctx, rect(-80, 1500, W + 160, 600), { fill: '#8a7a5a', line: 4, seed: 2570, grain: .45 }); cab(ctx, lerp(-300, 300, eo(clamp(lt / 1.6))), 1640, .8, lt, { face: 'laugh', look: [1, -.4] }); ctx.restore();
  tag(ctx, 'PARIS', 540, 380, ss(seg(t, HIT.arrive + .7, HIT.arrive + 1)), S5, BLK, 60); stamp(ctx, 540, 1500, '4. JUNI', seg(t, HIT.juni, HIT.juni + .5), -.08, 120, ACC); };
// 52.61–55.17 CHEER: the French cheer — hats in the air
SC.CHEER = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 2.6, 1.1, 1.0, 540, 700); eiffel(ctx, 900, 1500, .7); const g = ss(seg(t, HIT.jubel - .2, HIT.jubel + .3)); for (const [x, o, i] of [[200, FR1, 0], [540, FR2, 1], [880, HERR, 2]]) person(ctx, { ...o, x, y: feet(1.3, 640 + i * 20), s: 1.3, face: g > .5 ? 'laugh' : 'surprised', look: [0, 0], ...P.cheer(g) }); ctx.restore();
  tag(ctx, 'BRAVO!', 540, 1480, ss(seg(t, HIT.jubel, HIT.jubel + .3)), GOLDT, S0, 64); };
// 55.17–58.32 FAMOUS: posters & papers — DER EISERNE GUSTAV
SC.FAMOUS = (ctx, lt, t) => { sepia(ctx, SEP2, SEP0); ctx.save(); kenburns(ctx, lt, 3.1, 1.0, 1.1, 540, 760); person(ctx, { ...GUS, x: 540, y: feet(1.5, 640), s: 1.5, face: 'laugh', look: [0, 0], ...P.wave(ss(lt / .6)) }); ctx.restore(); stamp(ctx, 540, 1500, 'DER EISERNE GUSTAV', seg(t, HIT.eisern, HIT.eisern + .5), -.06, 84, '#a8781a'); };
// 58.32–62.09 HOME: back in Berlin, under the Brandenburg Gate — thousands celebrate
SC.HOME = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 3.7, 1.0, 1.08, 540, 1000); gate(ctx, 540, 1380, 1.15); shape(ctx, rect(-80, 1380, W + 160, 700), { fill: '#8a7a5a', line: 4, seed: 2580, grain: .45 }); cab(ctx, 360, 1500, .62, lt * .5, { face: 'laugh', look: [0, 0] });
  const g = ss(seg(t, HIT.tausende - .2, HIT.tausende + .3)); for (let i = 0; i < 7; i++) person(ctx, { ...[DAME, HERR, TOWN1, TOWN2][i % 4], x: 60 + i * 160, y: 1940, s: .75, face: 'laugh', look: [0, -1], ...P.cheer(g * (.6 + .4 * Math.sin(lt * 5 + i))) }); ctx.restore();
  tag(ctx, 'SEPTEMBER', 540, 380, ss(seg(t, HIT.home + .2, HIT.home + .5)), S5, BLK, 56); };
// 62.09–64.8 BOOK: Hans Fallada's novel
SC.BOOK = (ctx, lt, t) => { wroom(ctx, SEP2, SEP0, 1540); ctx.save(); kenburns(ctx, lt, 2.7, 1.0, 1.1, 540, 760); book(ctx, 540, 720, 1.3, seg(t, HIT.book + .3, HIT.book + .8)); ctx.restore(); };
// 64.8–67.05 CINEMA: in the cinema — Gustav on the big screen, audience heads
SC.CINEMA = (ctx, lt, t) => { ctx.save(); ctx.fillStyle = '#3a2a20'; ctx.fillRect(0, 0, W, H); kenburns(ctx, lt, 2.2, 1.0, 1.08, 540, 700); screen(ctx, 540, 640, 900, 700); ctx.save(); ctx.beginPath(); ctx.rect(90, 290, 900, 700); ctx.clip(); cab(ctx, 420, 1130, .55, lt, { face: 'laugh' }); ctx.restore();
  for (let i = 0; i < 6; i++) shape(ctx, ellipse(100 + i * 180, 1760, 70, 80, 20), { fill: '#1e1612', line: 3, seed: 2590, grain: .1 }); ctx.restore(); tag(ctx, 'IM KINO', 540, 1480, ss(seg(t, HIT.cinema + 1.2, HIT.cinema + 1.5)), GOLDT, S0, 56); };
// 67.05–71.35 WORLD: an old man, an old horse — and the whole world watches (globe with the little cab)
SC.WORLD = (ctx, lt, t) => { sepia(ctx, SEP1, SEP0); ctx.save(); kenburns(ctx, lt, 4.3, 1.0, 1.1, 540, 760); globe(ctx, 540, 760, 400, lt); cab(ctx, 560 + Math.sin(lt * .8) * 20, 400, .3, lt, {}); ctx.restore(); };
// 71.35–74.86 LESSON: Gustav pats Grasmus, smiling — MERK DIR
SC.LESSON = (ctx, lt, t) => { road(ctx, 0, 1100, SEP1); ctx.save(); kenburns(ctx, lt, 3.5, 1.0, 1.08, 540, 800); glowBurst(ctx, 540, 600, 520, 'rgba(255,220,150,.45)', 1); horse(ctx, 640, 1900, 1.5, 0, 1, .15);
  person(ctx, { ...GUS, x: 300, y: feet(1.5, 640), s: 1.5, face: 'smile', look: [1, 0], armF: { a1: -.2, a2: -.3 }, handF: 'open' }); ctx.restore(); tag(ctx, 'MERK DIR', 540, 330, ss(seg(t, HIT.lesson, HIT.lesson + .3)), GOLDT, S0, 62); };
// 74.86–end SIGN: he tips his top hat from the box and drives off — FOLG MIR
SC.SIGN = (ctx, lt, t) => { road(ctx, lt * .4, 980); ctx.save(); kenburns(ctx, lt, 5.5, 1.0, 1.06, 540, 900); cab(ctx, 300, 1700, 1.0, lt * .5, { face: 'laugh', look: [0, 0], pose: P.wave(ss(lt / .6)) }); ctx.restore();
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
const SERIES = 'VERRÜCKTE IDEEN', FOLGE = 'FOLGE 6';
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
