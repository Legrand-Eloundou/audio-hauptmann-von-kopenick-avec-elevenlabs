// Röntgen und die Hand seiner Frau (Unglaubliche Zufälle · FOLGE 3) — warm full-colour hand-coloured engraving, accent: fluorescent green-gold.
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


// ================================================================ Röntgen sets (2026-12-18): warm full colour + ONE accent (fluorescent green = the rays)
const XG = '#7dff9a', XGD = '#2f9a58', WALL = '#cfae7c', WALLL = '#ecd9b4', WOOD = '#8a5a36', WOODD = '#5e3c22', DRESS = '#7a3a52', DRESSD = '#4e2234';
const ROE = { coat: '#3e3228', coatD: '#26201a', legs: '#2a221c', hair: '#2a1c12', beard: 'full', skin: SKIN, collar: 'white' };
const BER = { coat: DRESS, coatD: DRESSD, robe: true, hair: '#6a4026', skin: SKIN, collar: 'white' };
const DOC = { coat: WHITE, coatD: '#cfc7b4', legs: '#3a3026', hair: '#5a4030', beard: 'kaiser', skin: SKIN };
const KID = { coat: '#3e6a8a', coatD: '#2a4a62', legs: '#3a3026', hair: '#8a5a30', skin: SKIN, kid: 1 };
function room(ctx, top = WALL, bot = WALLL, floor = 1500) { sky(ctx, top, bot); for (let i = 0; i < 9; i++) ink(ctx, [[i * 140, 0], [i * 140, floor]], 3, { seed: 1400 + i, taper: false, color: '#b08e60' });
  shape(ctx, rect(-80, floor, W + 160, H), { fill: WOOD, line: 4, seed: 1410, grain: .45 }); for (let i = 0; i < 6; i++) ink(ctx, [[-80, floor + 40 + i * i * 14], [W + 80, floor + 40 + i * i * 14]], 3, { seed: 1411 + i, taper: false, color: WOODD }); }
function dark(ctx) { sky(ctx, '#3a3046', '#5a4a52'); shape(ctx, rect(-80, 1500, W + 160, H), { fill: '#3e2c22', line: 4, seed: 1415, grain: .45 }); }
function table(ctx, y, x0 = 60, x1 = 1020) { shape(ctx, rect(x0, y, x1 - x0, 40), { fill: WOOD, line: 5, seed: 1420, grain: .45 }); for (const x of [x0 + 40, x1 - 70]) shape(ctx, rect(x, y + 40, 30, 380), { fill: WOODD, line: 4, seed: 1421, grain: .4 }); }
// Crookes tube: glass pear with two electrodes; wrap = black carton box over it; glow = inner violet-green
function tube(ctx, x, y, s = 1, wrap = 0, glow = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const d of [-1, 1]) { ink(ctx, [[d * 150, 0], [d * 230, 0]], 8, { seed: 1430, taper: false, color: STEEL }); shape(ctx, ellipse(d * 240, 0, 16, 16, 12), { fill: GOLDT, line: 3, seed: 1431, grain: 0 }); }
  shape(ctx, spline([[-160, 0], [-110, -60], [0, -110], [110, -70], [160, 0], [110, 70], [0, 110], [-110, 60]], true, 6), { fill: '#d8e8dc', line: 5, seed: 1432, grain: .15 });
  if (glow) glowBurst(ctx, 20, 0, 160, 'rgba(160,255,190,.8)', glow);
  if (wrap > 0) { ctx.save(); ctx.globalAlpha = Math.min(1, wrap); shape(ctx, rrect(-190 * wrap, -130, 380 * wrap, 260, 10), { fill: '#1e1a18', line: 5, seed: 1433, grain: .3 }); ctx.restore(); }
  ctx.restore(); }
// fluorescent screen on a little stand
function screen_(ctx, x, y, w, h, k) { shape(ctx, rect(x - 10, y + h / 2, 20, 120), { fill: WOODD, line: 3, seed: 1440, grain: .3 }); shape(ctx, rect(x - w / 2 - 14, y - h / 2 - 14, w + 28, h + 28), { fill: WOOD, line: 4, seed: 1441, grain: .4 });
  shape(ctx, rect(x - w / 2, y - h / 2, w, h), { fill: k > 0 ? mix('#6a6a5a', XG, Math.min(1, k)) : '#6a6a5a', line: 3, seed: 1442, grain: .2 }); if (k > 0) glowBurst(ctx, x, y, Math.max(w, h) * 1.1, 'rgba(140,255,170,.55)', k); }
// X-ray hand: ghost flesh + bones (+ ring). wrist at (x, y), fingers up
function xhand(ctx, x, y, s = 1, k = 1, ring = 1, flesh = .35) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const F = [[-120, -170, -1.0, 120], [-55, -250, -.25, 150], [0, -262, -.05, 165], [55, -250, .15, 155], [105, -225, .35, 125]];
  if (flesh > 0) { ctx.save(); ctx.globalAlpha = flesh; shape(ctx, spline([[-70, 40], [-90, -120], [-170, -260], [-130, -280], [-70, -200], [-80, -400], [-40, -420], [-20, -280], [-10, -440], [30, -440], [30, -280], [55, -420], [90, -400], [80, -250], [130, -360], [160, -340], [110, -160], [80, 40]], true, 4), { fill: '#9ab8a0', line: 3, seed: 1450, grain: .1 }); ctx.restore(); }
  const bone = (a, b, w) => { ink(ctx, [a, b], w, { seed: 1451, taper: false, color: '#f4f2e6' }); shape(ctx, ellipse(b[0], b[1], w * .62, w * .62, 10), { fill: '#f4f2e6', line: 2, seed: 1452, grain: 0 }); };
  for (let i = 0; i < 8; i++) shape(ctx, ellipse(-50 + (i % 4) * 34, -40 - Math.floor(i / 4) * 34, 18, 16, 10), { fill: '#f4f2e6', line: 2.4, seed: 1453 + i, grain: 0 });
  bone([-30, 60], [-36, -20], 26); bone([30, 60], [36, -20], 22);
  F.forEach(([bx, by, a, L], i) => { if (k < (i + 1) / 6) return; const base = [bx * .45, -90], m1 = [bx, by], dx = Math.sin(a), dy = -Math.cos(a);
    bone(base, m1, 20); let p = m1; const segs = i === 0 ? [.45, .35] : [.42, .3, .22]; for (const f of segs) { const q = [p[0] + dx * L * f * 1.2, p[1] + dy * L * f * 1.2]; bone(p, q, 16 - segs.indexOf(f) * 2); p = q; }
    if (ring && i === 3) { const r = [m1[0] + dx * L * .25, m1[1] + dy * L * .25]; ctx.save(); ctx.strokeStyle = '#1a140e'; ctx.lineWidth = 22; ctx.beginPath(); ctx.ellipse(r[0], r[1], 28, 12, a, 0, TAU); ctx.stroke(); ctx.strokeStyle = GOLD; ctx.lineWidth = 14; ctx.stroke(); ctx.restore(); } });
  ctx.restore(); }
function plate(ctx, x, y, w, h, k = 1, ring = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); shape(ctx, rect(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32), { fill: '#5a4636', line: 5, seed: 1460, grain: .3 });
  shape(ctx, rect(-w / 2, -h / 2, w, h), { fill: '#24303a', line: 3, seed: 1461, grain: .2 }); xhand(ctx, 0, h * .38, h / 620, k, ring); ctx.restore(); }
function medal(ctx, x, y, r, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ink(ctx, [[-r * .5, -r * 2.2], [0, -r * .9], [r * .5, -r * 2.2]], r * .28, { seed: 1470, taper: false, color: '#2a4a8a' });
  shape(ctx, ellipse(0, 0, r, r, 40), { fill: GOLDT, line: 6, seed: 1471, grain: .25, shade: [{ pts: [[r * .2, -r], [r, -r], [r, r], [r * .2, r]], color: '#8a6a1a', alpha: .4 }] }); shape(ctx, ellipse(0, 0, r * .78, r * .78, 40), { fill: '#e8c060', line: 3, seed: 1472, grain: .2 });
  shape(ctx, ellipse(-r * .05, -r * .1, r * .3, r * .36, 20), { fill: '#c99a3a', line: 3, seed: 1473, grain: .2 }); ctx.restore(); }
function coinbag(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, spline([[-90, 0], [-110, -110], [-40, -170], [-60, -210], [60, -210], [40, -170], [110, -110], [90, 0]], true, 6), { fill: '#b8925a', line: 5, seed: 1480, grain: .4 }); label(ctx, 'M', 0, -80, 80, '#5a3a1a', 0, 'Bebas'); ctx.restore(); }
function uni(ctx, x, base, s = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); shape(ctx, rect(-420, -420, 840, 420), { fill: '#e0c89c', line: 5, seed: 1490, grain: .4 }); shape(ctx, [[-460, -420], [460, -420], [0, -620]], { fill: '#b09068', line: 5, seed: 1491, grain: .4 });
  for (let i = 0; i < 6; i++) shape(ctx, rect(-360 + i * 136, -400, 50, 400), { fill: WHITE, line: 4, seed: 1492 + i, grain: .25 }); shape(ctx, rect(-60, -200, 120, 200), { fill: '#3a2a1c', line: 4, seed: 1499, grain: .2 }); ctx.restore(); }
function newspaper(ctx, x, y, rot, head, seed) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); shape(ctx, rect(-200, -140, 400, 280), { fill: '#efe6d0', line: 5, seed: 1500 + seed, grain: .3 }); label(ctx, head, 0, -80, 50, BLK, 0, 'Bebas');
  for (let i = 0; i < 4; i++) ink(ctx, [[-170, -20 + i * 34], [i === 3 ? 40 : 170, -20 + i * 34]], 6, { seed: 1501 + i, taper: false, color: '#8a8070' }); plate(ctx, 120, 40, 90, 110, 1, 0); ctx.restore(); }
function rays_(ctx, x, y, r, k, n = 14) { if (k <= 0) return; ctx.save(); ctx.globalAlpha = .55 * k; for (let i = 0; i < n; i++) { const a = i / n * TAU + CLOCK * .3; ink(ctx, [[x + Math.cos(a) * 60, y + Math.sin(a) * 60], [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]], 10, { seed: 1520 + i, taper: true, color: XG }); } ctx.restore(); glowBurst(ctx, x, y, r * .6, 'rgba(150,255,180,.6)', k); }

const SC = {};
// 0–2.99 HOOK: Bertha holds up the plate of her own bones — 1.4 s push in to the plate
SC.HOOK = (ctx, lt, t) => { room(ctx); ctx.save(); const c = lt > 1.4; kenburns(ctx, lt, 3, c ? 1.35 : 1.0, c ? 1.5 : 1.12, 540, c ? 560 : 700);
  person(ctx, { ...BER, x: 720, y: feet(1.6, 700), s: 1.6, face: 'surprised', look: [-1, -.4], armF: { a1: -.9, a2: -1.6 }, handF: 'grip', armB: { a1: Math.PI + .5, a2: Math.PI + 1.0 - TAU }, handB: 'open' });
  plate(ctx, 330, 540, 380, 470, 1, 1, -.08); rays_(ctx, 330, 540, 380, .5 + .2 * Math.sin(lt * 6)); ctx.restore(); };
// 2.99–4.92 ALIVE: the living hand next to its bones — split at 4.0
SC.ALIVE = (ctx, lt, t) => { dark(ctx); ctx.save(); kenburns(ctx, lt, 2, 1.0, 1.1, 540, 700); screen_(ctx, 540, 640, 700, 760, 1); xhand(ctx, 540, 900, 1.25, 1, 1, .4); ctx.restore();
  if (lt > 1.0) { person(ctx, { ...BER, x: 540, y: 1900 + 260, s: 1.3, face: 'surprised', look: [0, -1] }); } };
// 4.92–7.65 CITY: Würzburg at night 1895 — stamp 5.6, cut to the lit window at 6.6
SC.CITY = (ctx, lt, t) => { sky(ctx, '#4a4a6a', '#c9a878'); ctx.save(); const c = t > 6.6; kenburns(ctx, lt, 2.7, c ? 1.6 : 1.0, c ? 1.8 : 1.1, c ? 760 : 540, c ? 900 : 1000);
  town(ctx, 1300, 1.0, 3, 1); glowBurst(ctx, 760, 960, 200, 'rgba(255,200,120,.7)', 1); shape(ctx, rect(-80, 1300, W + 160, 700), { fill: '#6a5a4a', line: 4, seed: 1530, grain: .45 }); ctx.restore();
  tag(ctx, 'WÜRZBURG', 540, 420, ss(seg(t, HIT.city, HIT.city + .3)), S5, BLK, 54); stamp(ctx, 540, 1520, '1895', seg(t, HIT.year, HIT.year + .5), -.08, 160, '#a8781a'); };
// 7.65–10.4 PROF: the quiet professor at his desk at night, name tag 9.0
SC.PROF = (ctx, lt, t) => { room(ctx, '#9a8060', '#c9a878'); ctx.save(); kenburns(ctx, lt, 2.8, 1.12, 1.0, 540, 700); lamp(ctx, 820, 640, lt, 1); table(ctx, 1500);
  person(ctx, { ...ROE, x: 460, y: feet(1.55, 690), s: 1.55, face: 'neutral', look: [1, .5], ...P.write(lt) }); paper(ctx, 760, 1480, 240, 40, 0, 2); ctx.restore();
  tag(ctx, 'WILHELM CONRAD RÖNTGEN', 540, 380, ss(seg(t, HIT.name, HIT.name + .3)), GOLDT, S0, 46); };
// 10.4–13.35 TUBE: the glass tube on the table, crackling
SC.TUBE = (ctx, lt, t) => { room(ctx, '#8a7258', '#b89a70'); ctx.save(); kenburns(ctx, lt, 3, 1.0, 1.15, 540, 760); table(ctx, 1000); tube(ctx, 540, 760, 1.7, 0, .4 + .3 * Math.abs(Math.sin(lt * 9)));
  person(ctx, { ...ROE, x: 900, y: feet(1.1, 460), s: 1.1, face: 'neutral', look: [-1, .6], ...P.pointL }); ctx.restore(); };
// 13.35–15.46 WRAP: he wraps it in black carton
SC.WRAP = (ctx, lt, t) => { room(ctx, '#7a6450', '#a88c68'); ctx.save(); kenburns(ctx, lt, 2.1, 1.1, 1.0, 540, 760); table(ctx, 1000); tube(ctx, 540, 760, 1.7, eo(clamp(lt / 1.2)), .5);
  person(ctx, { ...ROE, x: 540, y: feet(1.2, 380), s: 1.2, face: 'neutral', look: [0, 1], ...P.hold }); ctx.restore(); tag(ctx, 'SCHWARZER KARTON', 540, 1480, ss(seg(t, HIT.wrap + .6, HIT.wrap + .9)), BLK, S5, 50); };
// 15.46–16.91 DARK: lights out — no light can escape
SC.DARK = (ctx, lt, t) => { dark(ctx); ctx.save(); kenburns(ctx, lt, 1.5, 1.0, 1.1, 540, 760); table(ctx, 1000, 60, 1020); tube(ctx, 540, 760, 1.7, 1, 0); ctx.restore(); tag(ctx, 'KEIN LICHT', 540, 1480, ss(seg(t, HIT.dark, HIT.dark + .3)), BLK, S5, 56); };
// 16.91–21.31 GLOW: a small screen lights up in the dark (accent green)
SC.GLOW = (ctx, lt, t) => { dark(ctx); ctx.save(); const c = t > HIT.dunkel; kenburns(ctx, lt, 4.4, c ? 1.3 : 1.0, c ? 1.4 : 1.1, c ? 760 : 540, 700); table(ctx, 1000); tube(ctx, 300, 760, 1.1, 1, 0);
  screen_(ctx, 780, 700, 300, 340, ss(seg(t, HIT.glow - .4, HIT.glow + .4)) * (.85 + .15 * Math.sin(lt * 14)));
  person(ctx, { ...ROE, x: 540, y: feet(.9, 420), s: .9, face: c ? 'surprised' : 'neutral', look: [1, .4] }); ctx.restore(); };
// 21.31–25.63 HAND: he holds his hand between — and sees his own bones (23.33)
SC.HAND = (ctx, lt, t) => { dark(ctx); ctx.save(); const b = t > HIT.bones; kenburns(ctx, lt, 4.3, b ? 1.1 : 1.0, b ? 1.2 : 1.08, 540, 640); screen_(ctx, 540, 640, 760, 860, 1);
  xhand(ctx, 540, 960, 1.35, b ? 1 : 0, 0, b ? .35 : 1); if (!b) drawHand(ctx, 540, 760, -Math.PI / 2, 'open', 1, 8, SKIN); ctx.restore();
  person(ctx, { ...ROE, x: 540, y: 1900 + 300, s: 1.4, face: b ? 'surprised' : 'neutral', look: [0, -1] }); };
// 25.63–28.46 NIGHTS: weeks of work — clock/calendar pages + sleeping by the table
SC.NIGHTS = (ctx, lt, t) => { room(ctx, '#7a6450', '#a88c68'); ctx.save(); kenburns(ctx, lt, 2.8, 1.0, 1.1, 540, 700); lamp(ctx, 540, 560, lt, 1); table(ctx, 1500);
  person(ctx, { ...ROE, x: 540, y: feet(1.5, 700), s: 1.5, face: 'neutral', look: [0, .8], ...P.write(lt) });
  for (let i = 0; i < 6; i++) { const ph = (lt * 1.6 + i / 6) % 1; paper(ctx, 200 + i * 130, 300 + ph * 500, 120, 150, ph * 2 + i, i); label(ctx, String(8 + i * 3), 200 + i * 130, 300 + ph * 500, 50, BLK, ph * 2 + i, 'Bebas'); } ctx.restore(); };
// 28.46–30.45 BERTHA: he fetches his wife
SC.BERTHA = (ctx, lt, t) => { room(ctx); ctx.save(); kenburns(ctx, lt, 2, 1.1, 1.0, 540, 700); person(ctx, { ...ROE, x: 330, y: feet(1.35, 700), s: 1.35, face: 'smile', look: [1, 0], ...P.shrug(ss(lt / .6)) });
  person(ctx, { ...BER, x: lerp(1000, 760, eo(clamp(lt / 1))), y: feet(1.3, 720), s: 1.3, face: 'neutral', look: [-1, 0], walk: lt < 1 ? lt * 1.5 : null }); ctx.restore(); tag(ctx, 'BERTHA', 760, 380, ss(seg(t, HIT.bertha + .7, HIT.bertha + 1)), GOLDT, S0, 52); };
// 30.45–33.57 PLATE: her hand on the plate, minutes — clock ticking (32.26)
SC.PLATE = (ctx, lt, t) => { room(ctx, '#9a8060', '#c9a878'); ctx.save(); kenburns(ctx, lt, 3.1, 1.0, 1.12, 540, 1500); table(ctx, 1640); tube(ctx, 540, 620, 1.3, 1, 0);
  shape(ctx, rect(240, 1560, 600, 80), { fill: '#24303a', line: 4, seed: 1540, grain: .2 }); drawHand(ctx, 540, 1580, -Math.PI / 2, 'open', 1, 6, SKIN); ctx.restore();
  const m = seg(t, HIT.minutes, HIT.minutes + 1.3); if (m > 0) { ctx.save(); ctx.translate(860, 420); shape(ctx, ellipse(0, 0, 110, 110, 30), { fill: WHITE, line: 6, seed: 1541, grain: .2 }); ink(ctx, [[0, 0], [Math.sin(m * TAU * 2) * 80, -Math.cos(m * TAU * 2) * 80]], 8, { seed: 1542, taper: false, color: BLK }); ink(ctx, [[0, 0], [Math.sin(m * 2) * 50, -Math.cos(m * 2) * 50]], 10, { seed: 1543, taper: false, color: BLK }); ctx.restore(); }
  tag(ctx, '15 MINUTEN', 300, 420, ss(seg(t, HIT.minutes, HIT.minutes + .3)), S5, BLK, 48); };
// 33.57–37.2 IMAGE: the picture — only bones. and her wedding ring (35.71)
SC.IMAGE = (ctx, lt, t) => { dark(ctx); ctx.save(); const r = t > HIT.ring; kenburns(ctx, lt, 3.6, r ? 1.6 : 1.0, r ? 1.75 : 1.08, r ? 600 : 540, r ? 560 : 700); plate(ctx, 540, 700, 620, 800, 1, 1, 0); rays_(ctx, 540, 700, 520, .35); ctx.restore();
  tag(ctx, '22.12.1895', 540, 1480, ss(seg(t, HIT.image + .3, HIT.image + .6)), S5, BLK, 50); tag(ctx, 'EHERING', 540, 380, ss(seg(t, HIT.ring, HIT.ring + .3)), GOLDT, S0, 56); };
// 37.2–40.64 QUESTION: her hand hovers above the plate — would you?
SC.QUESTION = (ctx, lt, t) => { room(ctx, '#9a8060', '#c9a878'); ctx.save(); kenburns(ctx, lt, 3.4, 1.12, 1.0, 540, 900); table(ctx, 1640); shape(ctx, rect(240, 1560, 600, 80), { fill: '#24303a', line: 4, seed: 1540, grain: .2 });
  drawHand(ctx, 540, 1400 + Math.sin(lt * 3) * 30, -Math.PI / 2, 'open', 1, 6, SKIN); person(ctx, { ...BER, x: 540, y: feet(1.2, 560), s: 1.2, face: 'neutral', look: [0, 1] }); ctx.restore();
  tag(ctx, 'HÄTTEST DU DICH GETRAUT?', 540, 330, ss(seg(t, HIT.question, HIT.question + .3)), GOLDT, S0, 48); tag(ctx, 'SCHREIB\u2019S MIR! \u2193', 540, 1460, ss(seg(t, HIT.write - .2, HIT.write + .1)), HRED, S5, 56); };
// 40.64–44.41 DEATH: Bertha, pale, whispers — her bones glow behind her
SC.DEATH = (ctx, lt, t) => { dark(ctx); ctx.save(); kenburns(ctx, lt, 3.8, 1.0, 1.12, 540, 640); plate(ctx, 780, 520, 360, 460, 1, 1, .06); rays_(ctx, 780, 520, 300, .3);
  person(ctx, { ...BER, x: 400, y: feet(1.7, 700), s: 1.7, face: 'sad', look: [-.4, 0] }); ctx.restore();
  tag(ctx, '\u201EICH HABE MEINEN TOD GESEHEN.\u201C', 540, 1480, ss(seg(t, HIT.quote, HIT.quote + .3)), BLK, S5, 42); };
// 44.41–46.0 WORLD: the world is thrilled — newspapers
SC.WORLD = (ctx, lt, t) => { room(ctx, '#d8c49c', '#f2e6cc'); ctx.save(); kenburns(ctx, lt, 1.6, 1.15, 1.0, 540, 760);
  [['NEUE STRAHLEN!', 300, 480, -.12], ['SENSATION', 780, 760, .1], ['X-RAYS!', 330, 1520, .08], ['RAYONS X', 800, 1600, -.1]].forEach(([h, x, y, r], i) => { const k = eo(seg(t, HIT.world + i * .2, HIT.world + i * .2 + .4)); if (k > 0) newspaper(ctx, x, y + (1 - k) * 600, r, h, i); }); ctx.restore(); };
// 46.0–50.26 DOCTOR: a doctor looks inside a patient — no knife (49.12)
SC.DOCTOR = (ctx, lt, t) => { room(ctx, '#d0c4a8', '#efe6d0'); ctx.save(); kenburns(ctx, lt, 4.2, 1.0, 1.1, 540, 700); screen_(ctx, 700, 640, 420, 560, 1); xhand(ctx, 700, 840, .8, 1, 0);
  person(ctx, { ...DOC, x: 300, y: feet(1.4, 700), s: 1.4, face: 'smile', look: [1, 0], ...P.point }); ctx.restore();
  const k = ss(seg(t, 49.12, 49.5)); if (k > 0) { ctx.save(); ctx.translate(820, 1560); ctx.rotate(-.5); shape(ctx, rect(-160, -14, 260, 28), { fill: STEEL, line: 4, seed: 1550, grain: .1 }); ctx.restore(); ink(ctx, [[640, 1420], [1000, 1700]], 22 * k, { seed: 1551, taper: false, color: HRED }); ink(ctx, [[1000, 1420], [640, 1700]], 22 * k, { seed: 1552, taper: false, color: HRED }); }
  tag(ctx, 'IN DEN KÖRPER SCHAUEN', 540, 380, ss(seg(t, HIT.doctor + .4, HIT.doctor + .7)), GOLDT, S0, 46); };
// 50.26–55.23 RICH: money offered — he says no: no patent (53.6)
SC.RICH = (ctx, lt, t) => { room(ctx); ctx.save(); kenburns(ctx, lt, 5, 1.0, 1.08, 540, 700); const no = t > HIT.nopatent - .4;
  person(ctx, { ...ROE, x: 540, y: feet(1.6, 700), s: 1.6, face: no ? 'smile' : 'neutral', look: [0, 0], ...(no ? P.shrug(ss(seg(t, HIT.nopatent - .4, HIT.nopatent))) : {}) });
  for (let i = 0; i < 4; i++) { const k = eo(seg(t, HIT.rich + 1 + i * .2, HIT.rich + 1.4 + i * .2)) * (no ? 1 - ss(seg(t, HIT.nopatent, HIT.nopatent + .6)) : 1); if (k > 0) coinbag(ctx, [170, 910, 190, 890][i], [560, 520, 1560, 1600][i], .9 * k); } ctx.restore();
  stamp(ctx, 540, 1500, 'KEIN PATENT', seg(t, HIT.nopatent, HIT.nopatent + .5), -.1, 120, HRED); };
// 55.23–56.67 ALL: it should belong to everyone — light spreads to people
SC.ALL = (ctx, lt, t) => { sky(ctx, '#e8d0a0', '#f6ecd4'); ctx.save(); kenburns(ctx, lt, 1.5, 1.0, 1.1, 540, 800); rays_(ctx, 540, 640, 700, ss(lt / .8), 20); person(ctx, { ...ROE, x: 540, y: feet(1.0, 520), s: 1.0, face: 'smile', ...P.cheer(1) });
  const C2 = [DOC, KID, BER, { ...KID, coat: '#8a3a3a', longhair: '#5a3a1a' }, DOC, KID]; C2.forEach((o, i) => person(ctx, { ...o, x: 120 + i * 168, y: 1800, s: .7, face: 'laugh', look: [0, -1], ...P.cheer(.7) })); ctx.restore(); tag(ctx, 'FÜR ALLE', 540, 380, ss(lt / .3), GOLDT, S0, 60); };
// 56.67–60.46 NOBEL: 1901, the very first Nobel Prize in physics
SC.NOBEL = (ctx, lt, t) => { sky(ctx, '#3a2a40', '#8a6a5a'); ctx.save(); kenburns(ctx, lt, 3.8, 1.1, 1.0, 540, 700); medal(ctx, 540, 640, 260 * back(clamp(lt / .6)), Math.sin(lt * 1.5) * .08); glowBurst(ctx, 540, 640, 520, 'rgba(255,210,120,.5)', 1); ctx.restore();
  stamp(ctx, 540, 1500, '1901', seg(t, HIT.nobel, HIT.nobel + .5), -.08, 150, '#a8781a'); tag(ctx, 'DER ALLERERSTE NOBELPREIS', 540, 330, ss(seg(t, HIT.nobel + 1.6, HIT.nobel + 1.9)), GOLDT, S0, 44); };
// 60.46–62.87 UNI: he gives the prize money to his university
SC.UNI = (ctx, lt, t) => { sky(ctx, '#c9d4d8', '#f0e6cc'); ctx.save(); kenburns(ctx, lt, 2.4, 1.0, 1.08, 540, 800); uni(ctx, 540, 980, 1.0); shape(ctx, rect(-80, 980, W + 160, 1000), { fill: '#b8a07a', line: 4, seed: 1560, grain: .45 });
  const k = eo(seg(t, HIT.uni + .3, HIT.uni + 1.6)); coinbag(ctx, lerp(300, 540, k), lerp(1760, 960, k), lerp(1.2, .5, k)); person(ctx, { ...ROE, x: 260, y: 1880, s: .8, face: 'smile', look: [1, -1], ...P.point }); ctx.restore(); };
// 62.87–65.69 NAME: today — a child holds her X-ray, sign "RÖNTGEN"
SC.NAME = (ctx, lt, t) => { room(ctx, '#d6dcd8', '#f2ede0'); ctx.save(); kenburns(ctx, lt, 2.8, 1.12, 1.0, 540, 700); shape(ctx, rect(240, 260, 600, 150), { fill: '#2a4a6a', line: 5, seed: 1570, grain: .2 }); label(ctx, 'RÖNTGEN', 540, 340, 110, WHITE, 0, 'Bebas');
  person(ctx, { ...KID, x: 420, y: feet(1.6, 760), s: 1.6, face: 'laugh', look: [1, 0], armF: { a1: -.5, a2: -1.3 }, handF: 'grip' }); plate(ctx, 760, 620, 260, 330, 1, 0, .1); ctx.restore(); };
// 65.69–70.16 LESSON: he hands the glowing light on — MERK DIR
SC.LESSON = (ctx, lt, t) => { sky(ctx, '#e8d0a0', '#f6ecd4'); ctx.save(); kenburns(ctx, lt, 4.5, 1.0, 1.08, 540, 800); const k = ss(seg(t, HIT.share, HIT.share + 1.6));
  person(ctx, { ...ROE, x: 330, y: feet(1.3, 700), s: 1.3, face: 'smile', look: [1, 0], armF: { a1: .1, a2: -.3 }, handF: 'open' }); rays_(ctx, lerp(520, 760, k), 820, 300 + 300 * k, 1, 16);
  person(ctx, { ...KID, x: 820, y: feet(1.1, 1360), s: 1.1, face: 'laugh', look: [-1, -1], ...P.cheer(k) }); ctx.restore(); tag(ctx, 'MERK DIR', 540, 330, ss(seg(t, HIT.lesson, HIT.lesson + .3)), GOLDT, S0, 62); };
// 70.16–end: Röntgen and Bertha, warm lamp — follow call
SC.SIGN = (ctx, lt, t) => { room(ctx); ctx.save(); kenburns(ctx, lt, 6.2, 1.0, 1.08, 540, 700); lamp(ctx, 540, 480, lt, .8); person(ctx, { ...BER, x: 720, y: feet(1.3, 720), s: 1.3, face: 'smile', look: [-1, 0] });
  person(ctx, { ...ROE, x: 380, y: feet(1.4, 700), s: 1.4, face: 'smile', look: [0, 0], ...P.wave(ss(lt / .6)) }); plate(ctx, 860, 1560, 200, 250, 1, 1, .1); ctx.restore();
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
const SERIES = 'UNGLAUBLICHE ZUFÄLLE', FOLGE = 'FOLGE 3';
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
