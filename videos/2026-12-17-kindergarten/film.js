// Fröbel und der verbotene Kindergarten (Verrückte Erfindungen & Befehle · FOLGE 2) — warm full-colour hand-coloured engraving, gold accent.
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


// ================================================================ Fröbel sets (2026-12-17): warm full colour (light, hopeful story) + gold accent
const SKY0 = '#b9cdd4', SKY1 = '#efe4c8', GRASS = '#86a056', GRASSD = '#5e7a3a', PRUS = '#2e3a5a', PRUSD = '#1e2640';
const FROEBEL = { coat: '#4e5a3a', coatD: '#343e26', legs: '#3a3228', hair: '#7a6a58', longhair: '#7a6a58', skin: SKIN, long: true, buttons: '#c9a04a' };
const FROEBEL_YOUNG = { ...FROEBEL, hair: '#5a4030', longhair: '#5a4030' };
const BOY = { coat: '#6a5a44', coatD: '#4a3e2e', legs: '#4a3a2a', hair: '#6a4a2c', skin: SKIN, kid: 1 };
const KIDS = [{ coat: '#c9483a', coatD: '#8a2e24', legs: '#3a3228', hair: '#e0b86a', skin: SKIN, kid: 1 }, { coat: '#3a6a9a', coatD: '#24486a', legs: '#3a3228', hair: '#3a2a1c', skin: SKIN, kid: 1 },
  { coat: '#d9a63a', coatD: '#9a7020', legs: '#3a3228', hair: '#8a5a30', skin: SKIN, kid: 1 }, { coat: '#6a8a4a', coatD: '#4a6030', legs: '#3a3228', hair: '#2a1c12', skin: '#b88a62', kid: 1 }];
const OFFICIAL = { coat: PRUS, coatD: PRUSD, legs: '#1e2130', hat: 'pickel', beard: 'walrus', beardCol: '#3a2a1c', skin: SKIN, long: true, buttons: '#c9a04a', belt: '#1a1410' };
const KARL = { coat: '#7a3a34', coatD: '#5a2620', legs: '#2a2420', hair: '#2a1c12', skin: SKIN, tie: '#e8dcc4' };
function warm(ctx, top = SKY0, bot = SKY1) { sky(ctx, top, bot); }
function lawn(ctx, y = 1000) { shape(ctx, rect(-80, y, W + 160, H - y + 80), { fill: GRASS, line: 0, seed: 1100, grain: .4 }); for (let i = 0; i < 5; i++) plane(ctx, [[-80, y + i * 200], [W + 80, y + i * 200], [W + 80, y + i * 200 + 90], [-80, y + i * 200 + 90]], GRASSD, { alpha: .3, grain: .3 }); }
function flower(ctx, x, y, s = 1, col = '#d94a3a', open = 1) { ink(ctx, [[x, y], [x + 4, y - 90 * s]], 5 * s, { seed: 1110, taper: false, color: GRASSD }); if (open <= 0) return; const r = 20 * s * open;
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; shape(ctx, ellipse(x + 4 + Math.cos(a) * r, y - 90 * s + Math.sin(a) * r, r * .7, r * .7, 12), { fill: col, line: 2.4, seed: 1111 + i, grain: .1 }); } shape(ctx, ellipse(x + 4, y - 90 * s, r * .6, r * .6, 12), { fill: '#e8b04a', line: 2.4, seed: 1117, grain: 0 }); }
function flowers(ctx, y0, n = 14, seed = 1, k = 1) { for (let i = 0; i < n; i++) flower(ctx, 40 + hash(i, seed) * 1000, y0 + hash(i, seed + 1) * 500, .9 + hash(i, seed + 2) * .6, ['#d94a3a', '#e8b04a', '#d97aa0', '#f0e6d0'][i % 4], clamp(k * 1.5 - i / n)); }
function fencegate(ctx, base, open = 0) { for (let i = 0; i < 14; i++) { const x = -40 + i * 84; if (x > 380 && x < 700) continue; shape(ctx, [[x - 14, base], [x + 14, base], [x + 14, base - 220], [x, base - 250], [x - 14, base - 220]], { fill: '#f0e6d0', line: 4, seed: 1120 + i, grain: .2 }); }
  ink(ctx, [[-80, base - 160], [400, base - 160]], 10, { seed: 1121, taper: false, color: '#c9b890' }); ink(ctx, [[680, base - 160], [W + 80, base - 160]], 10, { seed: 1122, taper: false, color: '#c9b890' });
  for (const d of [-1, 1]) { ctx.save(); ctx.translate(540 + d * 150, base); ctx.scale(1 - open * .85, 1); shape(ctx, rect(d < 0 ? 0 : -140, -260, 140, 260), { fill: '#e6d6b0', line: 5, seed: 1125 + d, grain: .25 }); ctx.restore(); } }
function cball(ctx, x, y, r, rot = 0, col = '#c9483a') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); shape(ctx, ellipse(0, 0, r, r, 28), { fill: col, line: 4, seed: 1130, grain: .15 }); shape(ctx, [[-r, -r * .2], [r, -r * .2], [r, r * .2], [-r, r * .2]], { fill: '#f0e6d0', line: 2, seed: 1131, grain: 0 }); ctx.restore(); }
function block(ctx, x, y, s, col, rot = 0, ch = '') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); shape(ctx, rect(-s / 2, -s / 2, s, s), { fill: col, line: 5, seed: 1140, grain: .2, shade: [{ pts: rect(s * .1, -s / 2, s * .4, s), color: '#2a1c12', alpha: .2 }] }); ctx.restore(); }
function note(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, ellipse(0, 0, 22, 16, 14), { fill: S0, line: 0, seed: 1150, grain: 0, off: [0, 0] }); ink(ctx, [[20, 0], [20, -90], [50, -70]], 6, { seed: 1151, taper: false, color: S0 }); ctx.restore(); }
function cradle(ctx, x, y, rock = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rock); shape(ctx, spline([[-260, -160], [-240, 0], [240, 0], [260, -160], [200, -130], [-200, -130]], true, 6), { fill: '#9a6a3a', line: 6, seed: 1160, grain: .4 });
  shape(ctx, spline([[-200, -130], [-150, -200], [150, -200], [200, -130]], true, 5), { fill: '#f0e6d0', line: 4, seed: 1161, grain: .2 }); shape(ctx, ellipse(-150, -190, 60, 52, 20), { fill: SKIN, line: 4, seed: 1162, grain: .1 });
  ink(ctx, [[-170, -192], [-160, -196]], 4, { seed: 1163, taper: false }); ink(ctx, [[-138, -192], [-128, -196]], 4, { seed: 1163, taper: false }); ctx.restore(); }
function candle(ctx, x, y, lit, lt) { shape(ctx, rect(x - 30, y - 200, 60, 200), { fill: '#f0e6d0', line: 4, seed: 1170, grain: .2 }); shape(ctx, ellipse(x, y, 90, 20, 20), { fill: '#c9a04a', line: 4, seed: 1171, grain: .1 });
  if (lit > 0) { glowBurst(ctx, x, y - 260, 300, 'rgba(255,200,110,.6)', lit); shape(ctx, spline([[x, y - 300 + Math.sin(lt * 20) * 6], [x + 18, y - 240], [x, y - 210], [x - 18, y - 240]], true, 5), { fill: '#f6c04a', line: 3, seed: 1172, grain: 0 }); }
  else { for (let i = 0; i < 4; i++) ink(ctx, [[x + Math.sin(lt * 3 + i) * 20, y - 220 - i * 60], [x + Math.sin(lt * 3 + i + 1) * 20, y - 260 - i * 60]], 4, { seed: 1173 + i, taper: false, color: '#9a9488' }); } }
function chair(ctx, x, base, s = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); shape(ctx, rect(-110, -260, 220, 30), { fill: '#7a5434', line: 5, seed: 1180, grain: .4 }); shape(ctx, rect(-110, -560, 30, 300), { fill: '#6a4428', line: 5, seed: 1181, grain: .4 });
  for (const d of [-1, 1]) shape(ctx, rect(d * 95 - 12, -230, 24, 230), { fill: '#6a4428', line: 4, seed: 1182, grain: .3 }); ctx.restore(); }
function roomwall(ctx, col = '#d8c49c') { ctx.fillStyle = col; ctx.fillRect(-80, -80, W + 160, H + 160); for (let i = 0; i < 9; i++) plane(ctx, rect(-60 + i * 140, -60, 70, H + 120), '#b8a47c', { alpha: .2, grain: .25 }); shape(ctx, rect(-80, 1500, W + 160, 500), { fill: '#8a6a44', line: 4, seed: 1190, grain: .4 }); }
function window_(ctx, x, y, w, h, lt) { shape(ctx, rect(x - w / 2, y - h / 2, w, h), { fill: SKY0, line: 6, seed: 1195, grain: .2 }); ink(ctx, [[x, y - h / 2], [x, y + h / 2]], 8, { seed: 1196, taper: false, color: '#5a4030' }); ink(ctx, [[x - w / 2, y], [x + w / 2, y]], 8, { seed: 1197, taper: false, color: '#5a4030' }); }
function sprout(ctx, x, base, g, s = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); const h = 40 + 360 * g; ink(ctx, spline([[0, 0], [10, -h * .5], [0, -h]], false, 6), 12, { seed: 1200, taper: false, color: GRASSD });
  for (let i = 1; i <= 3; i++) { if (g < i * .25) break; const y = -h * i / 4, d = i % 2 ? 1 : -1; shape(ctx, spline([[0, y], [d * 60, y - 40], [d * 110, y - 10], [d * 50, y + 10]], true, 5), { fill: GRASS, line: 3, seed: 1201 + i, grain: .2 }); }
  if (g > .9) flower(ctx, -4, -h + 90, 1.3, '#e8b04a', (g - .9) * 10); ctx.restore(); }
function pot(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, spline([[-300, -200], [-280, 120], [-200, 200], [200, 200], [280, 120], [300, -200]], true, 6), { fill: '#4a4a48', line: 6, seed: 1210, grain: .4, shade: [{ pts: rect(60, -200, 260, 420), color: '#1a1a18', alpha: .35 }] });
  shape(ctx, ellipse(0, -200, 310, 50, 30), { fill: '#2a2a28', line: 5, seed: 1211, grain: .3 }); for (const d of [-1, 1]) shape(ctx, rrect(d * 340 - 30, -140, 60, 40, 14), { fill: '#3a3a38', line: 4, seed: 1212, grain: .2 }); ctx.restore(); }
function wcan(ctx, x, y, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); shape(ctx, rrect(-80, -70, 160, 140, 20), { fill: '#6a8a9a', line: 5, seed: 1220, grain: .2 }); shape(ctx, [[70, -20], [200, -110], [210, -95], [80, 10]], { fill: '#6a8a9a', line: 4, seed: 1221, grain: .2 }); ctx.restore(); }
function drops(ctx, x, y, lt) { for (let i = 0; i < 10; i++) { const ph = (lt * 2 + i / 10) % 1; shape(ctx, ellipse(x + i * 8 - 30 + ph * 30, y + ph * 260, 5, 9, 8), { fill: '#8ab4c8', line: 0, seed: 1225, grain: 0, off: [0, 0] }); } }
function bookP(ctx, x, y, s = 1, col = '#7a3a34') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, rect(-70, -95, 140, 190), { fill: col, line: 5, seed: 1230, grain: .3 }); ink(ctx, [[-50, -40], [50, -40]], 4, { seed: 1231, taper: false, color: '#e8b04a' }); ctx.restore(); }
function qmark(ctx, x, y, s, k) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * back(clamp(k)), s * back(clamp(k))); label(ctx, '?', 0, 0, 300, '#c9483a', 0, 'Bebas'); ctx.restore(); }
function globeKG(ctx, x, y, r, lt) { shape(ctx, ellipse(x, y, r, r, 50), { fill: '#7aa0b8', line: 6, seed: 1240, grain: .3, shade: [{ pts: [[x + r * .2, y - r], [x + r, y - r], [x + r, y + r], [x + r * .2, y + r]], color: '#24486a', alpha: .3 }] });
  for (const [px, py] of [[-.4, -.3], [.2, -.5], [.5, .1], [-.2, .4], [.1, .05]]) shape(ctx, spline([[x + px * r - 60, y + py * r], [x + px * r, y + py * r - 50], [x + px * r + 70, y + py * r + 10], [x + px * r, y + py * r + 50]], true, 5), { fill: GRASS, line: 3, seed: 1241, grain: .3 });
  for (let i = -2; i <= 2; i++) ink(ctx, spline([[x - r * Math.cos(i * .35), y + i * r * .33], [x, y + i * r * .36], [x + r * Math.cos(i * .35), y + i * r * .33]], false, 6), 2.6, { seed: 1242, taper: false, color: '#24486a' }); }
function kidsRow(ctx, lt, y, s = .8, n = 4, x0 = 160, dx = 250, run = 0) { for (let i = 0; i < n; i++) person(ctx, { ...KIDS[i % 4], x: x0 + i * dx + (run ? Math.sin(lt * 2 + i) * 30 : 0), y, s, walk: run ? lt * 1.8 + i * .3 : null, face: 'laugh', look: [i % 2 ? -1 : 1, 0], ...(run ? {} : P.cheer(.6 + .4 * Math.sin(lt * 5 + i))) }); }

const SC = {};
// 0–2.76: Fröbel among children playing in a garden — moving from frame 0
SC.HOOK = (ctx, lt, t) => { warm(ctx); ctx.save(); kenburns(ctx, lt, 2.76, 1.1, 1.0, 540, 700); tree(ctx, 120, 1000, 1.4, 1); tree(ctx, 980, 1000, 1.2, 2); lawn(ctx, 1000); flowers(ctx, 1450, 12, 3, 1);
  person(ctx, { ...FROEBEL, x: 540, y: feet(1.45, 700), s: 1.45, face: 'smile', look: [0, 0], ...P.wave(.5) });
  person(ctx, { ...KIDS[0], x: 220, y: 1620, s: .75, face: 'laugh', look: [1, 0], walk: lt * 1.8 }); person(ctx, { ...KIDS[1], x: 860, y: 1620, s: .75, face: 'laugh', look: [-1, 0], ...P.cheer(.8) });
  cball(ctx, 540 + Math.sin(lt * 3) * 260, 1700 - Math.abs(Math.sin(lt * 5)) * 120, 50, lt * 4); ctx.restore(); };
// 2.76–4.96: a Prussian official nails VERBOTEN on the garden gate
SC.BAN = (ctx, lt, t) => { warm(ctx, '#9aa4a8', '#d8ccb0'); ctx.save(); kenburns(ctx, lt, 2.2, 1.0, 1.1, 540, 800); lawn(ctx, 1100); fencegate(ctx, 1150, 0);
  person(ctx, { ...OFFICIAL, x: 760, y: feet(1.5, 700), s: 1.5, face: 'angry', look: [-1, 0], armF: { a1: -.2, a2: -.8 + .25 * Math.sin(lt * 14) }, handF: 'grip' }); ctx.restore();
  stamp(ctx, 400, 620, 'VERBOTEN', seg(t, HIT.ban, HIT.ban + .6), -.1, 130, HRED); };
// 4.96–5.77: Thuringia
SC.THUR = (ctx, lt, t) => { warm(ctx); ctx.save(); kenburns(ctx, lt, .8, 1.12, 1.0, 540, 800); for (let i = 0; i < 3; i++) shape(ctx, spline([[-100, 900 + i * 120], [300, 760 + i * 120], [700, 860 + i * 120], [1180, 740 + i * 120], [1180, 2000], [-100, 2000]], true, 8), { fill: ['#6a8a4a', '#58783c', '#46662e'][i], line: 4, seed: 1250 + i, grain: .4 });
  for (let i = 0; i < 9; i++) shape(ctx, [[60 + i * 120, 900], [120 + i * 120, 900], [90 + i * 120, 720 - hash(i, 4) * 80]], { fill: '#3e5a2a', line: 3, seed: 1260 + i, grain: .3 }); town(ctx, 1100, .6, 9, 1); ctx.restore();
  tag(ctx, 'THÜRINGEN', 540, 1440, ss(seg(t, HIT.thur, HIT.thur + .3)), S5, S0, 54); };
// 5.77–7.71: 1782
SC.YEAR = (ctx, lt, t) => { ctx.fillStyle = '#b89c70'; ctx.fillRect(-80, -80, W + 160, H + 160); ctx.save(); kenburns(ctx, lt, 1.9, 1.15, 1.0, 540, 700); paper(ctx, 540, 640, 700, 760, -.04, 3);
  for (let i = 0; i < 8; i++) ink(ctx, [[260, 400 + i * 60], [820 - hash(i, 3) * 200, 400 + i * 60]], 5, { seed: 1270 + i, taper: false, color: '#8a7a62' }); ctx.restore(); stamp(ctx, 540, 680, '1782', seg(t, HIT.year, HIT.year + .6), -.1, 200, '#a8781a'); };
// 7.71–9.65: the baby Friedrich in his cradle
SC.BABY = (ctx, lt, t) => { roomwall(ctx); ctx.save(); kenburns(ctx, lt, 1.9, 1.0, 1.12, 540, 700); window_(ctx, 760, 420, 300, 360, lt); cradle(ctx, 540, 900, Math.sin(lt * 2.5) * .06); ctx.restore();
  tag(ctx, 'FRIEDRICH FRÖBEL', 540, 1440, ss(seg(t, HIT.baby + .1, HIT.baby + .4)), GOLDT, S0, 52); };
// 9.65–12.26: his mother dies — the candle goes out beside an empty chair
SC.MOTHER = (ctx, lt, t) => { roomwall(ctx, '#bfae8c'); ctx.save(); kenburns(ctx, lt, 2.6, 1.0, 1.08, 540, 700); chair(ctx, 380, 1000, 1.3); candle(ctx, 760, 880, lt < 1.1 ? 1 - lt / 1.1 * .3 : 0, lt); cradle(ctx, 540, 1700, 0); ctx.restore(); };
// 12.26–13.76: the boy grows up alone, at the window
SC.LONELY = (ctx, lt, t) => { roomwall(ctx, '#bfae8c'); ctx.save(); kenburns(ctx, lt, 1.5, 1.1, 1.0, 540, 700); window_(ctx, 540, 520, 420, 520, lt); for (let i = 0; i < 3; i++) person(ctx, { ...KIDS[i], x: 420 + i * 110, y: 700, s: .3, walk: lt * 2 + i });
  person(ctx, { ...BOY, x: 540, y: 1820, s: 1.0, face: 'sad', look: [0, -1] }); ctx.restore(); tag(ctx, 'EINSAM', 540, 260, ss(seg(t, HIT.lonely + .1, HIT.lonely + .4)), S5, S0, 52); };
// 13.76–16.20: the idea — grown-up Fröbel, a warm light
SC.IDEA = (ctx, lt, t) => { warm(ctx, '#d8c49c', '#f2e8d0'); ctx.save(); kenburns(ctx, lt, 2.4, 1.0, 1.08, 540, 700); const k = ss(seg(t, HIT.idea + .5, HIT.idea + 1.2)); rays(ctx, 540, 380, 20, 900, 'rgba(255,210,120,.45)', { rot: lt * .3, alpha: k });
  glowBurst(ctx, 540, 380, 260, 'rgba(255,210,120,.8)', k); person(ctx, { ...FROEBEL_YOUNG, x: 540, y: feet(1.55, 720), s: 1.55, face: k > .5 ? 'surprised' : 'neutral', look: [0, -1], armF: { a1: -.3, a2: -1.2 }, handF: 'point' }); ctx.restore();
  tag(ctx, 'EINE VERRÜCKTE IDEE', 540, 1460, ss(seg(t, HIT.idea + .8, HIT.idea + 1.1)), GOLDT, S0, 50); };
// 16.20–18.22: children are like little plants — a child and a sprout grow side by side
SC.PLANT = (ctx, lt, t) => { warm(ctx); ctx.save(); kenburns(ctx, lt, 2, 1.0, 1.06, 540, 800); lawn(ctx, 1000); const g = ss(lt / 1.8);
  person(ctx, { ...KIDS[2], x: 330, y: 1000, s: .5 + .45 * g, face: 'smile', look: [1, 0], ...P.cheer(g) }); sprout(ctx, 760, 1000, g, 1.3); ctx.restore(); };
// 18.22–20.84: not drill (18.22) — but care (19.5)
SC.DRILL = (ctx, lt, t) => { const care = t > HIT.care; if (!care) { roomwall(ctx, '#b8a888'); ctx.save(); kenburns(ctx, lt, 1.3, 1.0, 1.06, 540, 700);
    person(ctx, { ...OFFICIAL, hat: null, hair: '#3a2a1c', x: 540, y: feet(1.4, 700), s: 1.4, face: 'angry', look: [0, 1], armF: { a1: -.3, a2: -1 + .5 * Math.sin(lt * 12) }, handF: 'grip', prop: (c, [x, y, a]) => { c.save(); c.translate(x, y); c.rotate(a); shape(c, rect(0, -6, 230, 12), { fill: '#5a4030', line: 3, seed: 1280, grain: .2 }); c.restore(); } }); ctx.restore();
    stamp(ctx, 540, 1460, 'NICHT DRILLEN', seg(t, HIT.drill + .2, HIT.drill + .7), -.08, 90, HRED); }
  else { warm(ctx); ctx.save(); kenburns(ctx, lt - 1.3, 1.3, 1.08, 1.0, 540, 800); lawn(ctx, 1000); flowers(ctx, 1050, 10, 5, ss((t - HIT.care) / 1)); wcan(ctx, 640, 640, .5); drops(ctx, 800, 600, lt); ctx.restore(); tag(ctx, 'PFLEGEN', 540, 1460, ss(seg(t, HIT.care, HIT.care + .3)), GOLDT, S0, 56); } };
// 20.84–21.96: like a gardener
SC.GARDENER = (ctx, lt, t) => { warm(ctx); ctx.save(); kenburns(ctx, lt, 1.12, 1.1, 1.0, 540, 700); lawn(ctx, 1000); flowers(ctx, 1050, 14, 6, 1);
  person(ctx, { ...FROEBEL_YOUNG, x: 420, y: feet(1.45, 720), s: 1.45, face: 'smile', look: [1, 1], armF: { a1: .2, a2: .2 }, handF: 'grip', prop: (c, [x, y, a]) => wcan(c, x + 60, y + 20, .5) }); drops(ctx, 760, 820, lt); ctx.restore(); tag(ctx, 'WIE EIN GÄRTNER', 540, 260, 1, S5, S0, 50); };
// 21.96–24.51: 1840, Bad Blankenburg
SC.YEAR2 = (ctx, lt, t) => { warm(ctx); ctx.save(); kenburns(ctx, lt, 2.6, 1.0, 1.08, 540, 800); for (let i = 0; i < 2; i++) shape(ctx, spline([[-100, 900 + i * 140], [400, 780 + i * 140], [1180, 860 + i * 140], [1180, 2000], [-100, 2000]], true, 8), { fill: ['#6a8a4a', '#58783c'][i], line: 4, seed: 1290 + i, grain: .4 }); town(ctx, 1080, .75, 10, 1); ctx.restore();
  stamp(ctx, 540, 520, '1840', seg(t, HIT.year2, HIT.year2 + .6), -.1, 190, '#a8781a'); tag(ctx, 'BAD BLANKENBURG', 540, 1440, ss(seg(t, HIT.blank, HIT.blank + .3)), S5, S0, 52); };
// 24.51–26.52: he opens a garden for children — the gate swings open, children run in
SC.OPEN = (ctx, lt, t) => { warm(ctx); ctx.save(); kenburns(ctx, lt, 2, 1.0, 1.08, 540, 800); lawn(ctx, 1100); flowers(ctx, 1150, 10, 7, 1); const o = eo(seg(t, HIT.open, HIT.open + .8)); fencegate(ctx, 1150, o);
  person(ctx, { ...FROEBEL_YOUNG, x: 860, y: feet(1.3, 720), s: 1.3, face: 'laugh', look: [-1, 0], ...P.wave(o) }); for (let i = 0; i < 3; i++) person(ctx, { ...KIDS[i], x: lerp(400 + i * 90, 240 + i * 200, o), y: lerp(1150, 1700, o), s: .55 + .25 * o, walk: lt * 2 + i, face: 'laugh', look: [0, 1] }); ctx.restore(); };
// 26.52–28.79: balls (26.52), blocks (27.4), songs (28.0)
SC.TOYS = (ctx, lt, t) => { warm(ctx, '#e0d0a8', '#f4ead4'); ctx.save(); kenburns(ctx, lt, 2.3, 1.08, 1.0, 540, 700); lawn(ctx, 1200);
  cball(ctx, 280, 620 - Math.abs(Math.sin(lt * 4)) * 120, 90, lt * 3, '#c9483a'); cball(ctx, 470, 780 - Math.abs(Math.sin(lt * 4 + 1)) * 80, 60, lt * 3, '#3a6a9a');
  if (t > HIT.blocks) { const b = ss(seg(t, HIT.blocks, HIT.blocks + .5)); block(ctx, 760, 820, 140 * b, '#d9a63a', .05); block(ctx, 760, 680, 120 * b, '#6a8a4a', -.08); block(ctx, 900, 820, 120 * b, '#c9483a', .1); }
  if (t > HIT.song) for (let i = 0; i < 4; i++) note(ctx, 300 + i * 170, 380 + Math.sin(lt * 4 + i) * 30, ss(seg(t, HIT.song + i * .12, HIT.song + i * .12 + .3)) * 1.2); ctx.restore();
  tag(ctx, 'BÄLLE · BAUKLÖTZE · LIEDER', 540, 1460, ss(seg(t, HIT.toys + .2, HIT.toys + .5)), S5, S0, 44); };
// 28.79–31.60: he gives it a name — the sign "KINDERGARTEN" (30.57)
SC.NAME = (ctx, lt, t) => { warm(ctx); ctx.save(); kenburns(ctx, lt, 2.8, 1.0, 1.06, 540, 700); lawn(ctx, 1100); fencegate(ctx, 1150, 1); shape(ctx, rect(200, 300, 680, 220), { fill: '#e6d6b0', line: 6, seed: 1300, grain: .3 });
  for (const x of [260, 820]) shape(ctx, rect(x - 14, 520, 28, 630), { fill: '#7a5434', line: 4, seed: 1301, grain: .3 });
  person(ctx, { ...FROEBEL_YOUNG, x: 860, y: feet(1.0, 760), s: 1.0, face: 'smile', look: [-1, -1], armF: { a1: -.5, a2: -1.0 + .3 * Math.sin(lt * 8) }, handF: 'grip' }); kidsRow(ctx, lt, 1720, .6, 3, 220, 220, 0); ctx.restore();
  tag(ctx, 'KINDERGARTEN', 540, 410, ss(seg(t, HIT.sign - .1, HIT.sign + .3)), GOLDT, S0, 70); if (t > HIT.sign) glowBurst(ctx, 540, 410, 400, 'rgba(255,210,120,.4)', 1 - ss((t - HIT.sign) / 1.2)); };
// 31.60–35.47: the idea spreads — gardens bloom across the map
SC.SPREAD = (ctx, lt, t) => { ctx.fillStyle = '#d8c49c'; ctx.fillRect(-80, -80, W + 160, H + 160); ctx.save(); kenburns(ctx, lt, 3.9, 1.12, 1.0, 540, 760); paper(ctx, 540, 760, 900, 1100, .02, 5);
  shape(ctx, spline([[300, 340], [620, 300], [820, 420], [860, 800], [760, 1180], [420, 1240], [240, 900], [260, 560]], true, 8), { fill: '#c9b48a', line: 5, seed: 1310, grain: .35 });
  for (let i = 0; i < 16; i++) { const k = ss(seg(t, HIT.spread + i * .2, HIT.spread + i * .2 + .4)); if (k > 0) flower(ctx, 320 + hash(i, 21) * 480, 420 + hash(i, 22) * 760, .6, ['#d94a3a', '#e8b04a', '#d97aa0'][i % 3], k); } ctx.restore();
  tag(ctx, 'IN VIELEN STÄDTEN', 540, 1460, ss(seg(t, HIT.cities, HIT.cities + .3)), GOLDT, S0, 52); };
// 35.47–39.88: 1851 — Prussia bans them all
SC.BAN51 = (ctx, lt, t) => { warm(ctx, '#8a949a', '#cfc4aa'); ctx.save(); kenburns(ctx, lt, 4.4, 1.0, 1.08, 540, 700); lawn(ctx, 1100); fencegate(ctx, 1150, 0); flowers(ctx, 1200, 8, 8, 1 - ss(seg(t, HIT.verbot, HIT.verbot + 1)));
  person(ctx, { ...OFFICIAL, x: 540, y: feet(1.5, 700), s: 1.5, face: 'angry', look: [0, 0], ...(t > HIT.verbot ? P.point : {}) }); ctx.restore();
  stamp(ctx, 540, 360, '1851', seg(t, HIT.ban51, HIT.ban51 + .6), -.1, 160, HRED); stamp(ctx, 540, 1480, 'VERBOTEN', seg(t, HIT.verbot, HIT.verbot + .6), .06, 120, HRED); };
// 39.88–42.01: too godless, too dangerous
SC.GOTTLOS = (ctx, lt, t) => { roomwall(ctx, '#a8987c'); ctx.save(); kenburns(ctx, lt, 2.1, 1.0, 1.14, 540, 640); person(ctx, { ...OFFICIAL, x: 540, y: feet(2.2, 700), s: 2.2, face: 'angry', look: [0, 0], armF: { a1: -.2, a2: -1.1 + .3 * Math.sin(lt * 9) }, handF: 'point' }); ctx.restore();
  tag(ctx, 'ZU GOTTLOS!', 540, 260, ss(seg(t, HIT.gottlos, HIT.gottlos + .3)), HRED, S5, 54); tag(ctx, 'ZU GEFÄHRLICH!', 540, 1460, ss(seg(t, HIT.gottlos + .9, HIT.gottlos + 1.2)), HRED, S5, 54); };
// 42.01–44.37: the reason? a mix-up
SC.WHY = (ctx, lt, t) => { warm(ctx, '#d8c49c', '#f0e4c8'); ctx.save(); kenburns(ctx, lt, 2.4, 1.1, 1.0, 540, 700); qmark(ctx, 540, 640, 2.4, seg(t, HIT.why, HIT.why + .4)); ctx.restore();
  tag(ctx, 'EINE VERWECHSLUNG', 540, 1460, ss(seg(t, HIT.mixup, HIT.mixup + .3)), GOLDT, S0, 52); };
// 44.37–50.91: nephew Karl and his book (45.8) — the officials throw both Fröbels into one pot (48.17)
SC.NEPHEW = (ctx, lt, t) => { warm(ctx, '#d0bc94', '#ece0c4'); ctx.save(); kenburns(ctx, lt, 6.5, 1.0, 1.06, 540, 700); const p = eo(seg(t, HIT.pot, HIT.pot + 1));
  if (p > 0) pot(ctx, 540, 1550, .9 * ss(seg(t, HIT.pot - .2, HIT.pot + .3)));
  person(ctx, { ...FROEBEL, x: lerp(300, 470, p), y: lerp(feet(1.3, 700), 1540, p), s: lerp(1.3, .8, p), face: p > .5 ? 'surprised' : 'neutral', look: [1, 0] });
  person(ctx, { ...KARL, x: lerp(780, 620, p), y: lerp(feet(1.3, 700), 1540, p), s: lerp(1.3, .8, p), face: p > .5 ? 'surprised' : 'smile', look: [-1, 0], ...(p < .2 ? { armF: { a1: 1.0, a2: .1 }, handF: 'grip', prop: (c, [x, y]) => bookP(c, x + 30, y - 40, .8) } : {}) });
  if (p > 0) pot(ctx, 540, 1550, 0); ctx.restore();
  tag(ctx, 'NEFFE KARL', 780, 260, ss(seg(t, HIT.nephew + .3, HIT.nephew + .6)) * (1 - ss(seg(t, HIT.pot - .3, HIT.pot))), S5, S0, 48); tag(ctx, 'FRIEDRICH', 300, 260, ss(seg(t, HIT.nephew + .5, HIT.nephew + .8)) * (1 - ss(seg(t, HIT.pot - .3, HIT.pot))), S5, S0, 48);
  tag(ctx, 'IN EINEN TOPF', 540, 260, ss(seg(t, HIT.pot + .3, HIT.pot + .6)), HRED, S5, 54); };
// 50.91–53.56: the question to the viewer — Fröbel looks at you
SC.QUESTION = (ctx, lt, t) => { warm(ctx, '#e0cca0', '#f4ead4'); ctx.save(); kenburns(ctx, lt, 2.6, 1.12, 1.0, 540, 640); person(ctx, { ...FROEBEL, x: 540, y: feet(2.0, 720), s: 2.0, face: 'neutral', look: [0, 0], ...P.shrug(ss(lt / .5)) }); ctx.restore();
  tag(ctx, 'WAS HÄTTEST DU GEMACHT?', 540, 260, ss(seg(t, HIT.question, HIT.question + .3)), GOLDT, S0, 48); tag(ctx, 'SCHREIB\u2019S MIR! \u2193', 540, 1460, ss(seg(t, HIT.write - .2, HIT.write + .1)), HRED, S5, 56); };
// 53.56–57.78: Fröbel dies a year later — never sees the ban fall
SC.DEATH = (ctx, lt, t) => { roomwall(ctx, '#a8987c'); ctx.save(); kenburns(ctx, lt, 4.2, 1.0, 1.08, 540, 700); chair(ctx, 400, 1000, 1.3); cball(ctx, 400, 700, 55, 0, '#c9483a'); candle(ctx, 780, 900, lt < 1.6 ? 1 : 0, lt); ctx.restore();
  stamp(ctx, 540, 1480, '1852', seg(t, HIT.death + .3, HIT.death + .9), -.08, 120, '#5a4636'); };
// 57.78–60.77: 1860 — the kindergartens may reopen
SC.REOPEN = (ctx, lt, t) => { warm(ctx); ctx.save(); kenburns(ctx, lt, 3, 1.0, 1.08, 540, 800); lawn(ctx, 1100); flowers(ctx, 1150, 14, 9, ss(lt / 1.5)); const o = eo(seg(t, HIT.reopen + .4, HIT.reopen + 1.2)); fencegate(ctx, 1150, o);
  for (let i = 0; i < 4; i++) person(ctx, { ...KIDS[i], x: lerp(420 + i * 70, 180 + i * 240, o), y: lerp(1150, 1720, o), s: .55 + .25 * o, walk: lt * 2 + i, face: 'laugh', look: [0, 1] }); ctx.restore();
  stamp(ctx, 540, 560, '1860', seg(t, HIT.reopen, HIT.reopen + .6), -.1, 180, '#a8781a'); tag(ctx, 'WIEDER OFFEN', 540, 300, ss(seg(t, HIT.reopen + 1, HIT.reopen + 1.3)), GOLDT, S0, 52); };
// 60.77–65.19: and today? even in English: kindergarten (62.6) — all over the world (64.0)
SC.TODAY = (ctx, lt, t) => { warm(ctx, '#b9cdd4', '#efe4c8'); ctx.save(); kenburns(ctx, lt, 4.4, 1.1, 1.0, 540, 640); globeKG(ctx, 540, 640, 360, lt);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + lt * .4, k = ss(seg(t, HIT.world + i * .08, HIT.world + i * .08 + .3)); if (k > 0) person(ctx, { ...KIDS[i % 4], x: 540 + Math.cos(a) * 440, y: 640 + Math.sin(a) * 440 + 160, s: .45 * k, face: 'laugh', ...P.cheer(1) }); } ctx.restore();
  tag(ctx, '\u201EKINDERGARTEN\u201C', 540, 1460, ss(seg(t, HIT.english, HIT.english + .3)), GOLDT, S0, 60); };
// 65.19–69.99: the lesson — a flower breaks through the VERBOTEN sign
SC.LESSON = (ctx, lt, t) => { warm(ctx); ctx.save(); kenburns(ctx, lt, 4.8, 1.0, 1.08, 540, 800); lawn(ctx, 1000); const g = ss(seg(t, HIT.stop - .4, HIT.stop + 1.4));
  ctx.save(); ctx.translate(540, 900); ctx.rotate(-.06 - g * .3); ctx.translate(-g * 120, g * 60); shape(ctx, rect(-300, -110, 600, 220), { fill: '#e6d6b0', line: 6, seed: 1320, grain: .3 }); label(ctx, 'VERBOTEN', 0, 10, 110, HRED, 0, 'Bebas'); ctx.restore();
  sprout(ctx, 560, 1000, .25 + .75 * g, 1.5); kidsRow(ctx, lt, 1760, .55, 4, 180, 240, 1); ctx.restore(); tag(ctx, 'MERK DIR', 540, 330, ss(seg(t, HIT.lesson, HIT.lesson + .3)), GOLDT, S0, 62); };
// 69.99–end: Fröbel waves among the children — follow call
SC.SIGN = (ctx, lt, t) => { warm(ctx); ctx.save(); kenburns(ctx, lt, 6.2, 1.0, 1.08, 540, 700); tree(ctx, 120, 1000, 1.4, 1); tree(ctx, 980, 1000, 1.2, 2); lawn(ctx, 1000); flowers(ctx, 1450, 12, 3, 1);
  person(ctx, { ...FROEBEL, x: 540, y: feet(1.45, 720), s: 1.45, face: 'smile', look: [0, 0], ...P.wave(ss(lt / .6)) }); person(ctx, { ...KIDS[0], x: 220, y: 1640, s: .75, face: 'laugh', ...P.cheer(.8) }); person(ctx, { ...KIDS[3], x: 860, y: 1640, s: .75, face: 'laugh', ...P.cheer(.8) }); ctx.restore();
  tag(ctx, '+ FOLG MIR', 540, 1460, ss(seg(t, SEC.SIGN.t0 + .7, SEC.SIGN.t0 + 1.1)), GOLDT, S0, 56); };

let CLOCK = 0;
const LIFT = .3, WASH = .9;
export function renderFilm(g, t) {
  CLOCK = t; const tt = Math.floor(t * 12 + 1e-6) / 12; setClock(tt);
  const sec = secAt(t), lt = Math.max(0, t - sec.t0);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = NIGHT; g.fillRect(0, 0, W, H);
  g.save(); SC[sec.name](g, lt, t); g.restore();
  const since = t - sec.t0; if (since < .1 && sec.t0 > 0) { g.save(); g.fillStyle = [S5, GOLDT, '#c9c2b2'][Math.round(sec.t0 * 7) % 3]; g.globalAlpha = .6 * (1 - since / .1); g.fillRect(0, 0, W, H); g.restore(); }
  engrave(g, t, { lift: LIFT, wash: WASH });   // hand-coloured engraving (test 2026-12-15)
  for (const f of POST.splice(0)) f(g);
  chrome(g, t); cover(g, t); karaoke(g, t);   // no curtains on the opening any more (2026-12-13)
  paperFinish(g, W, H, .7);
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
const SERIES = 'VERRÜCKTE ERFINDUNGEN & BEFEHLE', FOLGE = 'FOLGE 2';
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
