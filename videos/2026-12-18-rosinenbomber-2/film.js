// Der Rosinenbomber (Verrückte Ideen · FOLGE 3) — warm full-colour hand-coloured engraving, accent: white handkerchief chutes + chocolate gold.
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


// ================================================================ Rosinenbomber sets (2026-12-18 #2): warm full colour, light summer sky; accent = the white handkerchief chutes + chocolate gold
const SKY1 = '#8fb4cc', SKY0 = '#e8e4d0', GRASS = '#8a9a52', GRASSD = '#5e6e36', OLIVE = '#6a6a46', OLIVED = '#46462c', ALU = '#c4c8c8', ALUD = '#8a9090', CHOC = '#6a3a1e', HANK = '#f6f2e6';
const GAIL = { coat: OLIVE, coatD: OLIVED, legs: '#4e4a32', hair: '#7a5a30', skin: SKIN, hat: 'cap', capCol: OLIVED, tie: '#3a3a26' };
const GAIL_OLD = { ...GAIL, hat: null, hair: '#e6e2d6' };
const KIDS = [{ coat: '#9a4a3a', legs: '#4a3a2a', hair: '#e0c070', skin: SKIN, kid: 1 }, { coat: '#4a6a8a', legs: '#3a3026', hair: '#6a4026', skin: SKIN, kid: 1, hat: 'cap', capCol: '#3a3a3a' },
  { coat: '#c9a050', robe: true, longhair: '#8a5a2a', hair: '#8a5a2a', skin: SKIN, kid: 1 }, { coat: '#6a7a4a', legs: '#3a3026', hair: '#3a2a1c', skin: SKIN, kid: 1 }, { coat: '#b8687a', robe: true, longhair: '#d8b060', hair: '#d8b060', skin: SKIN, kid: 1 }];
const MERC = KIDS[2], MERC_OLD = { coat: '#8a5a6a', coatD: '#5a3a46', robe: true, hair: '#d6d0c6', skin: SKIN };
function summer(ctx, top = SKY1, bot = SKY0) { sky(ctx, top, bot); }
function ground(ctx, y, col = GRASS) { shape(ctx, rect(-80, y, W + 160, H), { fill: col, line: 4, seed: 1600, grain: .45 }); }
function cloud(ctx, x, y, s = 1, seed = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); for (const [a, b, r] of [[-90, 10, 60], [-30, -20, 80], [50, 0, 70], [110, 20, 50]]) shape(ctx, ellipse(a, b, r, r * .8, 20), { fill: '#f6f2ea', line: 0, seed: 1601 + seed, grain: .1 }); ctx.restore(); }
// C-54 Skymaster, side view (nose to the right when dir = 1); roll = wing wiggle
function c54(ctx, x, y, s = 1, dir = 1, roll = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(roll * .25); ctx.scale(s * dir, s);
  shape(ctx, spline([[-300, -10], [-200, -40], [180, -40], [260, -20], [290, 0], [260, 20], [180, 34], [-200, 26], [-300, 6]], true, 6), { fill: ALU, line: 5, seed: 1610, grain: .25, shade: [{ pts: [[-300, 8], [300, 8], [300, 40], [-300, 40]], color: ALUD, alpha: .6 }] });
  shape(ctx, [[-260, -20], [-300, -130], [-250, -130], [-200, -30]], { fill: ALU, line: 4, seed: 1611, grain: .2 }); shape(ctx, [[-290, -4], [-200, -8], [-210, 10]], { fill: ALUD, line: 3, seed: 1612, grain: .2 });
  shape(ctx, [[-30, 0], [60, 0], [40 - roll * 40, 30], [-60 - roll * 40, 30]], { fill: ALUD, line: 4, seed: 1613, grain: .2 }); for (const ex of [-10, 70]) shape(ctx, ellipse(ex, 34, 30, 16, 14), { fill: '#5a5e60', line: 3, seed: 1614, grain: .2 });
  for (let i = 0; i < 7; i++) shape(ctx, ellipse(-150 + i * 46, -14, 10, 9, 10), { fill: '#2a3440', line: 2, seed: 1615, grain: 0 }); shape(ctx, [[220, -30], [262, -20], [250, -8], [214, -14]], { fill: '#2a3440', line: 2.4, seed: 1616, grain: 0 });
  label(ctx, '★', -240, -70, 50, '#2a3a6a', 0, 'Slab'); ctx.restore(); }
// a handkerchief parachute with a chocolate bar
function chute(ctx, x, y, s = 1, seed = 1, sway = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(sway) * .2); ctx.scale(s, s);
  shape(ctx, spline([[-90, 0], [-80, -60], [-30, -96], [30, -96], [80, -60], [90, 0], [45, -14], [0, -4], [-45, -14]], true, 6), { fill: HANK, line: 4, seed: 1620 + seed, grain: .15, shade: [{ pts: [[20, -100], [100, -100], [100, 0], [20, 0]], color: '#d8d0bc', alpha: .6 }] });
  for (const d of [-90, -45, 0, 45, 90]) ink(ctx, [[d, d === 0 ? -4 : -10], [0, 110]], 2, { seed: 1621, taper: false, color: '#5a5040' });
  shape(ctx, rrect(-34, 104, 68, 40, 4), { fill: CHOC, line: 3, seed: 1622, grain: .2 }); shape(ctx, rect(-34, 116, 68, 14), { fill: GOLDT, line: 0, seed: 1623, grain: 0 }); ctx.restore(); }
function fence(ctx, y, h = 420) { for (let i = 0; i < 9; i++) shape(ctx, rect(-40 + i * 150, y - h, 18, h + 20), { fill: '#6a5a46', line: 3, seed: 1630 + i, grain: .3 });
  for (let r = 0; r < 4; r++) { const yy = y - h + 40 + r * 100; ink(ctx, [[-80, yy], [W + 80, yy]], 4, { seed: 1640 + r, taper: false, color: '#3a3430' }); for (let i = 0; i < 24; i++) ink(ctx, [[-60 + i * 50, yy - 10], [-50 + i * 50, yy + 10]], 3, { seed: 1650, taper: false, color: '#3a3430' }); } }
function gum(ctx, x, y, s = 1, rot = 0, half = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); shape(ctx, rect(-110, -24, half ? 110 : 220, 48), { fill: '#e8dcb8', line: 4, seed: 1660, grain: .15 }); shape(ctx, rect(-110, -24, half ? 60 : 120, 48), { fill: '#c9ccd0', line: 3, seed: 1661, grain: .1 }); ctx.restore(); }
function sack(ctx, x, y, s, lbl, col = '#d8c8a0') { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, spline([[-100, 0], [-110, -140], [-70, -200], [70, -200], [110, -140], [100, 0]], true, 6), { fill: col, line: 5, seed: 1670, grain: .4 }); label(ctx, lbl, 0, -90, 56, BLK, 0, 'Bebas'); ctx.restore(); }
function chicken(ctx, x, y, s = 1, ph = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(ph) * .08); shape(ctx, ellipse(0, 0, 70, 50, 20), { fill: WHITE, line: 4, seed: 1680, grain: .15 }); shape(ctx, ellipse(60, -50, 30, 30, 14), { fill: WHITE, line: 4, seed: 1681, grain: .1 });
  shape(ctx, [[50, -80], [60, -96], [70, -80], [80, -92], [84, -74]], { fill: HRED, line: 2, seed: 1682, grain: 0 }); shape(ctx, [[88, -52], [110, -46], [88, -40]], { fill: GOLDT, line: 2, seed: 1683, grain: 0 }); shape(ctx, ellipse(68, -56, 4, 4, 8), { fill: BLK, line: 0, grain: 0 });
  for (const d of [-14, 14]) ink(ctx, [[d, 44], [d, 80]], 5, { seed: 1684, taper: false, color: GOLDT }); ctx.restore(); }
function house(ctx, x, base, s = 1, col = '#d8b890') { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); shape(ctx, rect(-160, -220, 320, 220), { fill: col, line: 5, seed: 1690, grain: .4 }); shape(ctx, [[-190, -210], [190, -210], [0, -380]], { fill: '#9a4a36', line: 5, seed: 1691, grain: .35 });
  for (const d of [-1, 1]) shape(ctx, rect(d * 90 - 35, -170, 70, 70), { fill: '#3a4a5a', line: 3, seed: 1692, grain: 0 }); shape(ctx, rect(-30, -110, 60, 110), { fill: '#5a3a22', line: 3, seed: 1693, grain: .2 }); ctx.restore(); }
function letter(ctx, x, y, s = 1, rot = 0, open = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); shape(ctx, rect(-200, -130, 400, 260), { fill: '#efe6d0', line: 5, seed: 1700, grain: .25 });
  if (open) for (let i = 0; i < 5; i++) ink(ctx, spline([[-160, -80 + i * 40], [-60, -86 + i * 40], [40, -78 + i * 40], [i === 4 ? 40 : 160, -84 + i * 40]], false, 5), 4, { seed: 1701 + i, color: '#3a4a7a' });
  else { ink(ctx, [[-200, -130], [0, 20], [200, -130]], 5, { seed: 1706, taper: false, color: '#8a7a5a' }); shape(ctx, rect(110, -110, 60, 70), { fill: HRED, line: 3, seed: 1707, grain: .1 }); } ctx.restore(); }
function paperNews(ctx, x, y, rot, head, k, seed = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); shape(ctx, rect(-300, -380, 600, 760), { fill: '#efe6d0', line: 6, seed: 1710 + seed, grain: .3 }); label(ctx, head, 0, -310, 76, BLK, 0, 'Bebas');
  shape(ctx, rect(-240, -240, 480, 300), { fill: '#a8a89a', line: 4, seed: 1711, grain: .3 }); c54(ctx, 0, -100, .55, 1, 0); chute(ctx, -120, -170, .45, 1); chute(ctx, 150, -150, .4, 2);
  for (let i = 0; i < 6; i++) ink(ctx, [[-240, 110 + i * 40], [i === 5 ? 0 : 240, 110 + i * 40]], 7, { seed: 1712 + i, taper: false, color: '#8a8070' }); ctx.restore(); }
function airlift(ctx, lt, n = 5, y0 = 360) { for (let i = 0; i < n; i++) { const p = ((lt * .18 + i / n) % 1); c54(ctx, lerp(-260, W + 260, p), y0 + i * 110 - p * 120, .45 + i * .06, 1, 0); } }
function rain(ctx, lt, n = 14, s = .7, y0 = 0) { for (let i = 0; i < n; i++) { const p = ((lt * .25 + hash(i, 7)) % 1); chute(ctx, 80 + hash(i, 3) * 920, y0 - 200 + p * 1700, s * (.7 + hash(i, 5) * .5), i, lt * 2 + i); } }

const SC = {};
// 0–2.98 HOOK: chocolate chutes rain over Berlin kids — cut at 1.5 to the plane dropping them
SC.HOOK = (ctx, lt, t) => { summer(ctx); ctx.save(); const c = lt > 1.5; kenburns(ctx, lt, 3, c ? 1.2 : 1.0, c ? 1.3 : 1.1, 540, c ? 500 : 800); town(ctx, 1500, 1.0, 2, 0); ground(ctx, 1500); cloud(ctx, 220, 260, 1.1); cloud(ctx, 860, 380, .9, 2);
  c54(ctx, lerp(200, 760, lt / 3), 420, .9, 1, Math.sin(lt * 7)); rain(ctx, lt + 2, 9, .75, 400); KIDS.forEach((o, i) => person(ctx, { ...o, x: 140 + i * 200, y: 1880, s: .62, face: 'laugh', look: [0, -1], ...P.cheer(.9) })); ctx.restore(); };
// 2.98–4.5 NOPERM: the pilot at the window, finger on lips — "ohne Erlaubnis"
SC.NOPERM = (ctx, lt, t) => { summer(ctx, '#a8c4d4', '#f0ead8'); ctx.save(); kenburns(ctx, lt, 1.5, 1.15, 1.0, 540, 700); person(ctx, { ...GAIL, x: 540, y: feet(2.0, 720), s: 2.0, face: 'smile', look: [1, 0], armF: { a1: -1.9, a2: -1.6 }, handF: 'point' }); ctx.restore();
  stamp(ctx, 540, 1500, 'OHNE ERLAUBNIS', seg(t, HIT.noperm + .2, HIT.noperm + .6), -.1, 100, HRED); };
// 4.5–6.5 YEAR: ruined Berlin 1948
SC.YEAR = (ctx, lt, t) => { summer(ctx, '#b8b4a4', '#e8e0cc'); ctx.save(); kenburns(ctx, lt, 2, 1.0, 1.1, 540, 900); town(ctx, 1400, 1.1, 5, 1); ground(ctx, 1400, '#9a8a70');
  for (let i = 0; i < 8; i++) shape(ctx, ellipse(80 + i * 140, 1420, 90, 40, 12), { fill: '#a08a6a', line: 3, seed: 1730 + i, grain: .4 }); ctx.restore(); stamp(ctx, 540, 500, '1948', seg(t, HIT.year, HIT.year + .5), -.08, 180, '#a8781a'); };
// 6.5–9.29 BLOCK: map — Soviets close every road (cut at 8.0 to the barrier)
SC.BLOCK = (ctx, lt, t) => { const c = t > HIT.berlin; if (!c) { sky(ctx, '#d8ccac', '#efe6cc'); ctx.save(); kenburns(ctx, lt, 1.5, 1.0, 1.08, 540, 700);
    shape(ctx, spline([[160, 300], [900, 260], [960, 900], [800, 1500], [200, 1560], [100, 900]], true, 8), { fill: '#c9b48a', line: 5, seed: 1740, grain: .35 }); shape(ctx, ellipse(560, 700, 120, 100, 30), { fill: '#e8dcc0', line: 5, seed: 1741, grain: .2 }); label(ctx, 'WEST-BERLIN', 560, 700, 40, BLK, 0, 'Bebas');
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .4; ink(ctx, [[560 + Math.cos(a) * 130, 700 + Math.sin(a) * 110], [560 + Math.cos(a) * 520, 700 + Math.sin(a) * 600]], 14, { seed: 1742 + i, taper: false, color: '#8a6a3a' }); const k = seg(t, HIT.block + .3 + i * .2, HIT.block + .6 + i * .2); if (k > 0) label(ctx, '✕', 560 + Math.cos(a) * 260, 700 + Math.sin(a) * 260, 120 * k, HRED, 0, 'Slab'); }
    ctx.restore(); return; }
  summer(ctx, '#a8b8c4', '#ece4d0'); ctx.save(); kenburns(ctx, lt, 1.3, 1.1, 1.0, 540, 900); ground(ctx, 1400, '#9a8a70'); shape(ctx, rect(60, 1220, 960, 60), { fill: WHITE, line: 5, seed: 1750, grain: .2 }); for (let i = 0; i < 6; i++) shape(ctx, rect(60 + i * 180, 1220, 90, 60), { fill: HRED, line: 0, seed: 1751, grain: .1 });
  person(ctx, { coat: '#6a6a4a', legs: '#3a3a2a', hat: 'helmet', skin: SKIN, x: 540, y: feet(1.5, 700), s: 1.5, face: 'angry', look: [0, 0], ...P.fist(0) }); ctx.restore(); tag(ctx, 'BLOCKADE', 540, 380, ss(seg(t, HIT.berlin, HIT.berlin + .3)), HRED, S5, 60); };
// 9.29–11.51 PEOPLE: two million locked in — crowds at windows
SC.PEOPLE = (ctx, lt, t) => { summer(ctx, '#b8b4a4', '#e8e0cc'); ctx.save(); kenburns(ctx, lt, 2.2, 1.12, 1.0, 540, 800);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) person(ctx, { ...[KIDS[0], KIDS[1], GAIL_OLD, KIDS[3], MERC_OLD, KIDS[4]][(i + r) % 6], coat: ['#7a6a5a', '#5a5a6a', '#8a6a4a'][(i + r) % 3], hat: null, kid: 0, x: 90 + i * 180 + (r % 2) * 60, y: 900 + r * 820, s: .6 + r * .2, face: 'sad', look: [0, 0] }); ctx.restore();
  tag(ctx, '2 000 000', 540, 380, ss(seg(t, HIT.people + .2, HIT.people + .5)), GOLDT, S0, 64); };
// 11.51–14.18 LIFT: the airlift — planes in a stream
SC.LIFT = (ctx, lt, t) => { summer(ctx); ctx.save(); kenburns(ctx, lt, 2.7, 1.0, 1.1, 540, 700); cloud(ctx, 200, 300); cloud(ctx, 900, 820, 1.2, 3); airlift(ctx, lt + 1, 6, 300); town(ctx, 1700, .8, 5, 0); ground(ctx, 1700, '#9a8a70'); ctx.restore(); tag(ctx, 'LUFTBRÜCKE', 540, 1480, ss(seg(t, HIT.lift + .4, HIT.lift + .7)), S5, BLK, 56); };
// 14.18–16.15 GOODS: flour, coal, milk — one per beat
SC.GOODS = (ctx, lt, t) => { summer(ctx, '#c4ccc8', '#efe8d6'); ctx.save(); kenburns(ctx, lt, 2, 1.0, 1.08, 540, 800); ground(ctx, 1500, '#8a8070');
  [['MEHL', 230, '#e8dcc0'], ['KOHLE', 540, '#5a5450'], ['MILCH', 850, '#d8e0e4']].forEach(([l, x, c], i) => { const k = back(clamp(seg(t, HIT.goods + i * .5, HIT.goods + i * .5 + .3))); if (k > 0) sack(ctx, x, 1500 - (1 - k) * 600, 1.3 * k, l, c); }); c54(ctx, 540, 520, 1.1, -1, 0); ctx.restore(); };
// 16.15–20.77 FENCE: Tempelhof — kids behind barbed wire, the young pilot walks up (name 18.6)
SC.FENCE = (ctx, lt, t) => { summer(ctx); ctx.save(); kenburns(ctx, lt, 4.6, 1.0, 1.1, 540, 800); ground(ctx, 1500); c54(ctx, 760, 560, .9, -1, 0);
  KIDS.forEach((o, i) => person(ctx, { ...o, x: 120 + i * 210, y: 1820, s: 1.0, face: 'neutral', look: [0, 0] })); fence(ctx, 1860, 700);
  person(ctx, { ...GAIL, x: lerp(1200, 820, eo(clamp(lt / 2))), y: 1900 + 40, s: 1.0, face: 'smile', look: [-1, 0], walk: lt < 2 ? lt * 1.5 : null }); ctx.restore();
  tag(ctx, 'TEMPELHOF', 540, 380, ss(seg(t, HIT.fence + .4, HIT.fence + .7)), S5, BLK, 54); tag(ctx, 'GAIL HALVORSEN', 540, 470, ss(seg(t, HIT.name, HIT.name + .3)), GOLDT, S0, 50); };
// 20.77–22.54 GUM: only two sticks of gum — close on his hand
SC.GUM = (ctx, lt, t) => { summer(ctx, '#a8c0cc', '#efe8d6'); ctx.save(); kenburns(ctx, lt, 1.8, 1.2, 1.0, 540, 700); drawHand(ctx, 540, 820, -Math.PI / 2, 'open', 1, 7, SKIN); gum(ctx, 470, 620, 1.1, -.2); gum(ctx, 610, 660, 1.1, .15); ctx.restore(); tag(ctx, 'NUR 2', 540, 1480, ss(seg(t, HIT.gum + .5, HIT.gum + .8)), GOLDT, S0, 64); };
// 22.54–24.89 SHARE: the kids tear it into tiny pieces
SC.SHARE = (ctx, lt, t) => { summer(ctx); ctx.save(); kenburns(ctx, lt, 2.4, 1.0, 1.1, 540, 800); ground(ctx, 1600);
  for (let i = 0; i < 4; i++) person(ctx, { ...KIDS[i], x: 200 + i * 230, y: feet(1.0, 700 + (i % 2) * 40), s: 1.0, face: 'smile', look: [i < 2 ? 1 : -1, .6], ...P.hold });
  for (let i = 0; i < 10; i++) { const k = seg(t, HIT.share + .3 + i * .1, HIT.share + .6 + i * .1); if (k > 0) gum(ctx, 300 + i * 50, 1420 + Math.sin(i) * 60, .25, i, 1); } ctx.restore(); };
// 24.89–27.14 SMELL: a girl who got nothing sniffs the wrapper
SC.SMELL = (ctx, lt, t) => { summer(ctx, '#b8ccd4', '#f0ead8'); ctx.save(); kenburns(ctx, lt, 2.3, 1.15, 1.0, 540, 700); person(ctx, { ...KIDS[4], x: 540, y: feet(2.2, 700), s: 2.2, face: 'laugh', look: [0, 0] });
  ctx.save(); ctx.translate(560, 760); ctx.rotate(-.1); shape(ctx, rect(-110, -30, 220, 60), { fill: '#c9ccd0', line: 4, seed: 1760, grain: .1 }); ctx.restore(); for (let i = 0; i < 3; i++) ink(ctx, spline([[480 + i * 50, 700], [470 + i * 50, 650], [490 + i * 50, 600]], false, 5), 4, { seed: 1761 + i, color: '#8a7a6a' }); ctx.restore(); };
// 27.14–30.51 PROMISE: at the fence he promises — tomorrow, sweets from the sky
SC.PROMISE = (ctx, lt, t) => { summer(ctx); ctx.save(); kenburns(ctx, lt, 3.4, 1.1, 1.0, 540, 700); ground(ctx, 1500); fence(ctx, 1560, 520);
  person(ctx, { ...GAIL, x: 540, y: feet(1.5, 680), s: 1.5, face: 'smile', look: [0, 0], ...(t > HIT.sweets ? P.point : P.wave(ss(lt / .5))) }); const k = ss(seg(t, HIT.sweets + .4, HIT.sweets + 1)); if (k > 0) chute(ctx, 860, 420 + k * 60, 1.1 * k, 3, lt * 2); ctx.restore(); };
// 30.51–33.09 WINGS: "I'll wiggle my wings" — the plane rocks
SC.WINGS = (ctx, lt, t) => { summer(ctx); ctx.save(); kenburns(ctx, lt, 2.6, 1.0, 1.1, 540, 700); cloud(ctx, 200, 1500, 1.2); cloud(ctx, 880, 300, 1, 2); const w = t > HIT.wiggle ? Math.sin((t - HIT.wiggle) * 10) : 0; c54(ctx, lerp(300, 700, lt / 2.6), 760, 1.4, 1, w * 2.2); ctx.restore();
  tag(ctx, 'WACKEL, WACKEL!', 540, 1480, ss(seg(t, HIT.wiggle, HIT.wiggle + .3)), GOLDT, S0, 56); };
// 33.09–36.58 QUESTION: the pilot, thinking — would you have risked your job?
SC.QUESTION = (ctx, lt, t) => { summer(ctx, '#b8ccd4', '#f0ead8'); ctx.save(); kenburns(ctx, lt, 3.4, 1.12, 1.0, 540, 640); person(ctx, { ...GAIL, x: 540, y: feet(2.0, 720), s: 2.0, face: 'neutral', look: [0, 0], ...P.shrug(ss(lt / .5)) }); ctx.restore();
  tag(ctx, 'HÄTTEST DU DEINEN JOB RISKIERT?', 540, 330, ss(seg(t, HIT.question, HIT.question + .3)), GOLDT, S0, 42); tag(ctx, 'SCHREIB\u2019S MIR! \u2193', 540, 1460, ss(seg(t, HIT.write - .2, HIT.write + .1)), HRED, S5, 56); };
// 36.58–39.66 CHUTES: at night he ties handkerchief parachutes
SC.CHUTES = (ctx, lt, t) => { sky(ctx, '#6a6070', '#b8a088'); ctx.save(); kenburns(ctx, lt, 3, 1.0, 1.1, 540, 900); lamp(ctx, 540, 440, lt, 1); shape(ctx, rect(40, 1500, 1000, 40), { fill: '#8a5a36', line: 5, seed: 1770, grain: .4 });
  person(ctx, { ...GAIL, hat: null, x: 540, y: feet(1.4, 680), s: 1.4, face: 'smile', look: [0, .8], ...P.write(lt) }); for (let i = 0; i < Math.min(6, 1 + Math.floor(lt * 2)); i++) chute(ctx, 160 + i * 150, 1400, .5, i, 0); ctx.restore(); };
// 39.66–42.45 RAIN: it rains chocolate — kids cheer (choc 41.3 push in)
SC.RAIN = (ctx, lt, t) => { summer(ctx); ctx.save(); const c = t > HIT.choc; kenburns(ctx, lt, 2.8, c ? 1.15 : 1.0, c ? 1.25 : 1.05, 540, 700); cloud(ctx, 240, 260); c54(ctx, lerp(100, 900, lt / 2.8), 330, .8, 1, Math.sin(lt * 8)); rain(ctx, lt, 16, .8, 300); ground(ctx, 1600);
  KIDS.forEach((o, i) => person(ctx, { ...o, x: 120 + i * 210, y: 1900, s: .7, face: 'laugh', look: [0, -1], ...P.cheer(1) })); ctx.restore(); };
// 42.45–45.02 UNCLE: the kids call him Onkel Wackelflügel
SC.UNCLE = (ctx, lt, t) => { summer(ctx); ctx.save(); kenburns(ctx, lt, 2.6, 1.1, 1.0, 540, 700); c54(ctx, 540, 520, 1.1, 1, Math.sin(lt * 10)); ground(ctx, 1500); KIDS.forEach((o, i) => person(ctx, { ...o, x: 120 + i * 210, y: 1880, s: .72, face: 'laugh', look: [0, -1], ...P.wave(1) })); ctx.restore();
  tag(ctx, 'ONKEL WACKELFLÜGEL', 540, 1460, ss(seg(t, HIT.uncle + 1.2, HIT.uncle + 1.5)), GOLDT, S0, 54); };
// 45.02–47.31 PAPER: his photo in the newspaper
SC.PAPER = (ctx, lt, t) => { sky(ctx, '#c9b894', '#ece2c8'); ctx.save(); kenburns(ctx, lt, 2.3, 1.0, 1.1, 540, 700); paperNews(ctx, 540, 760, -.06 + .06 * eo(clamp(lt / .5)), 'SCHOKOLADE AUS DEM HIMMEL', back(clamp(lt / .5)), 1); ctx.restore(); };
// 47.31–49.35 FIRED: "now I'm out" — worried pilot in an office
SC.FIRED = (ctx, lt, t) => { sky(ctx, '#9a8a74', '#c9b896'); ctx.save(); kenburns(ctx, lt, 2, 1.12, 1.0, 540, 640); person(ctx, { ...GAIL, x: 540, y: feet(2.0, 720), s: 2.0, face: t > HIT.fired ? 'sad' : 'surprised', look: [0, 0] }); ctx.restore(); };
// 49.35–52.2 GO: instead of punishment — WEITERMACHEN!
SC.GO = (ctx, lt, t) => { sky(ctx, '#c9b894', '#efe6cc'); ctx.save(); kenburns(ctx, lt, 2.8, 1.0, 1.08, 540, 700); const g = t > HIT.go; person(ctx, { coat: OLIVED, legs: '#3a3a26', hat: 'cap', capCol: '#2a2a1c', hair: '#d6d0c4', skin: SKIN, x: 300, y: feet(1.3, 700), s: 1.3, face: g ? 'smile' : 'angry', look: [1, 0], ...(g ? P.point : {}) });
  person(ctx, { ...GAIL, x: 760, y: feet(1.3, 720), s: 1.3, face: g ? 'laugh' : 'sad', look: [-1, 0], ...(g ? P.cheer(ss(seg(t, HIT.go, HIT.go + .4))) : {}) }); ctx.restore();
  stamp(ctx, 540, 1500, 'WEITERMACHEN!', seg(t, HIT.go, HIT.go + .5), -.08, 110, '#2a7a3a'); };
// 52.2–53.8 OTHERS: other pilots join
SC.OTHERS = (ctx, lt, t) => { summer(ctx); ctx.save(); kenburns(ctx, lt, 1.6, 1.0, 1.08, 540, 800); ground(ctx, 1600); for (let i = 0; i < 4; i++) person(ctx, { ...GAIL, hair: ['#7a5a30', '#2a1c12', '#c9a050', '#5a3a22'][i], x: 160 + i * 250, y: feet(1.0, 700 + (i % 2) * 50), s: 1.0, face: 'laugh', look: [0, 0], ...P.cheer(ss(seg(t, HIT.others + i * .15, HIT.others + i * .15 + .3))) }); ctx.restore(); };
// 53.8–57.18 TONS: over twenty tons float over Berlin
SC.TONS = (ctx, lt, t) => { summer(ctx); ctx.save(); kenburns(ctx, lt, 3.4, 1.0, 1.12, 540, 800); airlift(ctx, lt, 4, 260); rain(ctx, lt + 3, 26, .55, 400); town(ctx, 1720, .8, 2, 1); ground(ctx, 1720); ctx.restore(); stamp(ctx, 540, 700, '23 TONNEN', seg(t, HIT.tons + .4, HIT.tons + .9), -.08, 150, '#a8781a'); };
// 57.18–59.62 GIRL: Mercedes writes a letter
SC.GIRL = (ctx, lt, t) => { sky(ctx, '#d8c8a8', '#f0e6d0'); ctx.save(); kenburns(ctx, lt, 2.4, 1.12, 1.0, 540, 700); person(ctx, { ...MERC, x: 400, y: feet(1.7, 700), s: 1.7, face: 'smile', look: [1, .6], ...P.write(lt) }); letter(ctx, 800, 1480, .9, .1, 1); ctx.restore(); tag(ctx, 'MERCEDES', 540, 380, ss(seg(t, HIT.mercedes, HIT.mercedes + .3)), GOLDT, S0, 56); };
// 59.62–62.91 HOUSE: "drop it on my house — where the white chickens are"
SC.HOUSE = (ctx, lt, t) => { summer(ctx); ctx.save(); kenburns(ctx, lt, 3.3, 1.0, 1.12, 540, 1100); ground(ctx, 1300); house(ctx, 540, 1300, 1.6); for (let i = 0; i < 5; i++) { const k = back(clamp(seg(t, HIT.chicken + i * .12, HIT.chicken + i * .12 + .3))); if (k > 0) chicken(ctx, 160 + i * 190, 1580 + (i % 2) * 120, .9 * k, lt * 6 + i); } ctx.restore();
  tag(ctx, 'WEISSE HÜHNER', 540, 380, ss(seg(t, HIT.chicken, HIT.chicken + .3)), S5, BLK, 54); };
// 62.91–64.09 NEVER: from above, all roofs look the same
SC.NEVER = (ctx, lt, t) => { summer(ctx, '#9ab0b8', '#d8dcc8'); ctx.save(); kenburns(ctx, lt, 1.2, 1.0, 1.12, 540, 900); for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) house(ctx, 140 + i * 270 + (r % 2) * 60, 500 + r * 330, .55, ['#d8b890', '#c9a880', '#e0c4a0'][(r + i) % 3]); ctx.restore(); label(ctx, '?', 540, 760, 260, HRED, .1, 'Bebas'); };
// 64.09–66.71 POST: so he mails her the chocolate
SC.POST = (ctx, lt, t) => { sky(ctx, '#d8c8a8', '#f0e6d0'); ctx.save(); kenburns(ctx, lt, 2.6, 1.0, 1.1, 540, 800); const k = eo(clamp(lt / 1.4)); letter(ctx, lerp(200, 600, k), lerp(1500, 700, k), 1.1, -.2 + .2 * k, 0); shape(ctx, rrect(lerp(200, 600, k) - 90, lerp(1500, 700, k) + 150, 180, 70, 6), { fill: CHOC, line: 4, seed: 1780, grain: .2 });
  person(ctx, { ...MERC, x: 860, y: 1900, s: .8, face: 'laugh', look: [-1, -1], ...P.cheer(ss(lt / 2)) }); ctx.restore(); tag(ctx, 'PER POST', 540, 380, ss(seg(t, HIT.post + 1.2, HIT.post + 1.5)), GOLDT, S0, 56); };
// 66.71–68.61 MEET: years later they meet (1972)
SC.MEET = (ctx, lt, t) => { summer(ctx, '#b8ccd4', '#f0ead8'); ctx.save(); kenburns(ctx, lt, 1.9, 1.0, 1.08, 540, 700); ground(ctx, 1600); const k = eo(clamp(lt / 1.2));
  person(ctx, { ...GAIL_OLD, coat: '#3a4a6a', coatD: '#26324a', x: lerp(120, 380, k), y: feet(1.4, 700), s: 1.4, face: 'smile', look: [1, 0], walk: lt < 1.2 ? lt * 1.5 : null }); person(ctx, { ...MERC_OLD, x: lerp(960, 700, k), y: feet(1.35, 720), s: 1.35, face: 'smile', look: [-1, 0], walk: lt < 1.2 ? lt * 1.5 : null }); ctx.restore();
  stamp(ctx, 540, 1500, '1972', seg(t, HIT.meet + .2, HIT.meet + .7), -.08, 130, '#a8781a'); };
// 68.61–70.66 FRIENDS: friends for life — a hug, little chutes around
SC.FRIENDS = (ctx, lt, t) => { summer(ctx); ctx.save(); kenburns(ctx, lt, 2, 1.1, 1.0, 540, 700); ground(ctx, 1600); person(ctx, { ...GAIL_OLD, coat: '#3a4a6a', coatD: '#26324a', x: 430, y: feet(1.4, 700), s: 1.4, face: 'laugh', look: [1, 0], ...P.cheer(.6) });
  person(ctx, { ...MERC_OLD, x: 650, y: feet(1.35, 720), s: 1.35, face: 'laugh', look: [-1, 0], ...P.cheer(.6) }); rain(ctx, lt, 6, .5, 100); ctx.restore(); tag(ctx, 'FREUNDE FÜRS LEBEN', 540, 1480, ss(seg(t, HIT.friends + .7, HIT.friends + 1)), GOLDT, S0, 54); };
// 70.66–75.07 LESSON: a small gesture — one chute lands in a child's hands, the whole city smiles
SC.LESSON = (ctx, lt, t) => { summer(ctx); ctx.save(); kenburns(ctx, lt, 4.4, 1.0, 1.08, 540, 800); town(ctx, 1560, .9, 2, 1); ground(ctx, 1560); const k = ss(seg(t, HIT.lesson + .3, HIT.smile));
  chute(ctx, 540, lerp(420, 1300, k), 1.2, 5, lt * 2); KIDS.forEach((o, i) => person(ctx, { ...o, x: 120 + i * 210, y: 1900, s: .7, face: t > HIT.smile - .6 ? 'laugh' : 'neutral', look: [0, -1], ...(t > HIT.smile - .6 ? P.cheer(1) : {}) })); ctx.restore();
  tag(ctx, 'MERK DIR', 540, 330, ss(seg(t, HIT.lesson, HIT.lesson + .3)), GOLDT, S0, 62); };
// 75.07–end: the pilot waves from the cockpit window — follow call
SC.SIGN = (ctx, lt, t) => { summer(ctx); ctx.save(); kenburns(ctx, lt, 6, 1.0, 1.08, 540, 700); cloud(ctx, 220, 300); cloud(ctx, 880, 1500, 1.1, 2); person(ctx, { ...GAIL, x: 540, y: feet(1.6, 700), s: 1.6, face: 'laugh', look: [0, 0], ...P.wave(ss(lt / .6)) }); chute(ctx, 220, 560 + lt * 30, .9, 4, lt * 2); chute(ctx, 860, 420 + lt * 40, .8, 6, lt * 2 + 1); ctx.restore();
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
const SERIES = 'VERRÜCKTE IDEEN', FOLGE = 'FOLGE 3';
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
