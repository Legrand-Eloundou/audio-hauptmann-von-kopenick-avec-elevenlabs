// Mauerfall — Schabowski & Harald Jäger (Unglaubliche Zufälle). r31: light hand-coloured engraving + MARA burst.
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
// ================================================================ Mauerfall sets (2026-12-27). r31: LIGHT hand-coloured engraving (no spotgrade). Accent = the red/white Schlagbaum + warm hope gold.
const KR = '#D8343A', KRD = '#7a1420', CONC = '#c9c4b6', CONCD = '#9a9486';
const SCHAB = { coat: '#3a3e46', coatD: '#24282e', legs: '#2a2a30', hair: '#d8d4cc', skin: SKIN, glasses: 1, tie: '#5a4a3a' };
const JAEG = { coat: '#6a7058', coatD: '#484c3a', legs: '#4a4c3a', hat: 'cap', capCol: '#4a4e3c', hair: '#5a4a3a', skin: SKIN, belt: '#2a2a22', buttons: '#c9b060' };
const JOUR = { coat: '#7a6a54', coatD: '#54483a', legs: '#3a3026', hair: '#3a2a1c', skin: SKIN, tie: '#8a3a2a', beard: 'whiskers' };
const OST1 = { coat: '#8a6a4a', coatD: '#5e4a32', legs: '#3a3a44', hair: '#5a4030', skin: SKIN, long: true };
const OST2 = { coat: '#5a6a7a', coatD: '#3a4a5a', robe: true, hair: '#c9a060', longhair: '#c9a060', skin: SKIN };
const OST3 = { coat: '#7a4a4a', coatD: '#543232', legs: '#2a2a30', hat: 'cap', capCol: '#3a3026', hair: '#2a1c12', skin: SKIN, beard: 'walrus' };
const OST4 = { coat: '#4a6a5a', coatD: '#2e4a3a', robe: true, hair: '#3a2a1c', longhair: '#3a2a1c', skin: SKIN };
const CROWD = [OST1, OST2, OST3, OST4];
let RAF = 0;   // inside the opening burst: no labels/stamps from the borrowed scenes
const holdNote = (ctx, [x, y]) => note(ctx, x + 40, y - 70, .55, -.15);
function note(ctx, x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); shape(ctx, rect(-150, -200, 300, 400), { fill: '#f3eee2', line: 5, seed: 7000, grain: .2 }); for (let i = 0; i < 9; i++) ink(ctx, [[-110, -150 + i * 38], [110 - (i % 3) * 30, -152 + i * 38]], 4, { seed: 7001 + i % 4, taper: false, color: '#5a5048' }); ctx.restore(); }
function wall(ctx, base, h = 520, seed = 1, graffiti = 1) { for (let i = -1; i < 10; i++) { const x = i * 130; shape(ctx, rect(x, base - h, 124, h), { fill: [CONC, '#d2cdc0', '#bfb9aa'][(i + 9) % 3], line: 4, seed: 7010 + (i + seed) % 7, grain: .45, shade: [{ pts: rect(x + 90, base - h, 34, h), color: CONCD, alpha: .5 }] }); }
  shape(ctx, rect(-80, base - h - 50, W + 160, 60), { fill: '#d8d2c4', line: 4, seed: 7020, grain: .3 }); if (graffiti) for (let i = 0; i < 5; i++) ink(ctx, spline([[80 + i * 210, base - h * .4], [140 + i * 210, base - h * .6], [200 + i * 210, base - h * .35]], false, 5), 14, { seed: 7021 + i, taper: false, color: ['#c9a040', '#5a8aa0', KR, '#6a9a5a', '#c97a40'][i] }); }
function barrier(ctx, x, y, len, ang) { ctx.save(); ctx.translate(x, y); shape(ctx, rect(-40, -40, 80, 260), { fill: '#5a5a5a', line: 5, seed: 7030, grain: .3 }); ctx.rotate(-ang); for (let i = 0; i < 8; i++) shape(ctx, rect(20 + i * len / 8, -24, len / 8, 48), { fill: i % 2 ? '#f3eee2' : KR, line: 4, seed: 7031 + i, grain: .15 }); ctx.restore(); }
function booth(ctx, x, base, s = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s); shape(ctx, rect(-160, -420, 320, 420), { fill: '#a8a890', line: 5, seed: 7040, grain: .35 }); shape(ctx, rect(-120, -360, 240, 150), { fill: '#e8e0b0', line: 4, seed: 7041, grain: .1 }); shape(ctx, rect(-190, -460, 380, 50), { fill: '#6a6a5a', line: 4, seed: 7042, grain: .3 }); ctx.restore(); }
function lamps(ctx, base, n = 5, lt = 0) { for (let i = 0; i < n; i++) { const x = 100 + i * 220; ink(ctx, [[x, base], [x, base - 600]], 8, { seed: 7050, taper: false, color: '#3a3a3a' }); shape(ctx, ellipse(x + 30, base - 600, 40, 16, 12), { fill: '#f2e0a0', line: 3, seed: 7051, grain: 0 }); glowBurst(ctx, x + 30, base - 560, 220, 'rgba(255,220,140,.45)', 1); } }
function nightsky(ctx) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a6078'); g.addColorStop(1, '#a8a8b0'); ctx.fillStyle = g; ctx.fillRect(-80, -80, W + 160, H + 160); }
function ground(ctx, y, col = '#8a8a82') { shape(ctx, rect(-80, y, W + 160, H), { fill: col, line: 4, seed: 7060, grain: .45 }); }
function desk(ctx, y = 1400) { shape(ctx, rect(60, y, 960, 70), { fill: '#7a5a3a', line: 5, seed: 7070, grain: .4 }); shape(ctx, rect(60, y + 70, 960, 400), { fill: '#a8946a', line: 4, seed: 7071, grain: .3 });
  for (let i = 0; i < 4; i++) { const x = 250 + i * 190; ink(ctx, [[x, y], [x + 10, y - 110]], 6, { seed: 7072, taper: false, color: '#2a2a2a' }); shape(ctx, ellipse(x + 12, y - 120, 18, 24, 10), { fill: '#2a2a2a', line: 3, seed: 7073, grain: 0 }); } }
function clock(ctx, x, y, r, h, m, k = 1) { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(back(clamp(k)), back(clamp(k))); shape(ctx, ellipse(0, 0, r, r, 40), { fill: '#f3eee2', line: 8, seed: 7080, grain: .1 }); for (let i = 0; i < 12; i++) ink(ctx, [[Math.cos(i * TAU / 12) * r * .8, Math.sin(i * TAU / 12) * r * .8], [Math.cos(i * TAU / 12) * r * .92, Math.sin(i * TAU / 12) * r * .92]], 6, { seed: 7081, taper: false });
  const am = m / 60 * TAU - Math.PI / 2, ah = (h % 12 + m / 60) / 12 * TAU - Math.PI / 2; ink(ctx, [[0, 0], [Math.cos(ah) * r * .5, Math.sin(ah) * r * .5]], 12, { seed: 7082, taper: false }); ink(ctx, [[0, 0], [Math.cos(am) * r * .78, Math.sin(am) * r * .78]], 8, { seed: 7083, taper: false, color: KR }); ctx.restore(); }
function tv(ctx, x, y, s = 1, lt = 0) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, rrect(-260, -200, 520, 400, 30), { fill: '#6a4a30', line: 6, seed: 7090, grain: .35 }); shape(ctx, rrect(-210, -160, 360, 300, 40), { fill: '#c8d0c8', line: 5, seed: 7091, grain: .1 }); glowBurst(ctx, -30, -10, 260, 'rgba(220,240,255,.5)', 1);
  person(ctx, { ...SCHAB, x: -30, y: 300, s: .5, face: 'neutral', look: [0, 0] }); for (const d of [0, 1]) shape(ctx, ellipse(205, -80 + d * 80, 20, 20, 10), { fill: '#3a2a1c', line: 3, seed: 7092, grain: 0 }); ctx.restore(); }
function sofa(ctx, y) { shape(ctx, rrect(80, y - 220, 920, 240, 40), { fill: '#7a5a4a', line: 6, seed: 7093, grain: .4 }); }
function phone(ctx, x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shape(ctx, rrect(-120, -40, 240, 120, 20), { fill: '#3a3a3a', line: 5, seed: 7094, grain: .2 }); shape(ctx, spline([[-140, -60], [-120, -110], [120, -110], [140, -60], [100, -50], [-100, -50]], true, 6), { fill: '#2a2a2a', line: 5, seed: 7095, grain: .2 }); ctx.restore(); }
function firework(ctx, x, y, r, k, col) { if (k <= 0) return; for (let i = 0; i < 14; i++) { const a = i * TAU / 14; ink(ctx, [[x + Math.cos(a) * r * k * .4, y + Math.sin(a) * r * k * .4], [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k]], 6, { seed: 7096 + i, taper: true, color: col }); } glowBurst(ctx, x, y, r * 1.2, 'rgba(255,220,160,.5)', 1 - k * .5); }
function crowd(ctx, n, base, s, lt, walk = 1, seed = 0) { for (let i = 0; i < n; i++) { const x = ((i * 157 + seed * 61) % 1180) - 50 + (walk ? lt * 40 : 0); person(ctx, { ...CROWD[(i + seed) % 4], x, y: base + (i % 3) * 30, s: s * (1 - (i % 3) * .08), face: walk ? 'neutral' : 'laugh', look: [walk ? 1 : 0, 0], walk: walk ? lt * 1.2 + i * .3 : null }); } }
function hookTitle(ctx) { POST.push(g => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const L = ['EIN ZETTEL HAT DIE', 'BERLINER MAUER GEÖFFNET.']; g.font = '104px Bebas'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = Math.max(...L.map(l => g.measureText(l).width)) + 70; g.fillStyle = 'rgba(243,238,226,.94)'; g.strokeStyle = '#24211c'; g.lineWidth = 7; g.beginPath(); g.roundRect(540 - w / 2, 330, w, 250, 22); g.fill(); g.stroke();
  L.forEach((l, i) => { g.fillStyle = i ? KR : '#24211c'; g.fillText(l, 540, 400 + i * 112); }); g.restore(); }); }
// ================================================================ scenes
const SC = {};
// 0–3.05 HOOK: 0–1.5 MARA burst (12 frames of the story) UNDER the fixed hook title — BANG at 1.5 on Schabowski holding the note
const BURST = ['GATE', 'SOFORT', 'CROWD', 'WALL', 'TV', 'JAEGER', 'JOY', 'NOTE', 'FALL', 'DECIDE', 'BERLIN', 'JOURNALIST'];
SC.HOOK = (ctx, lt, t) => { ctx.save();
  if (t < HIT.bang) { const i = Math.min(BURST.length - 1, Math.floor(t / (HIT.bang / BURST.length))), nm = BURST[i]; RAF = 1; globalThis.NOTAG = (globalThis.NOTAG || 0) + 0; const keep = globalThis.NOTAG; globalThis.NOTAG = 1;
    ctx.save(); ctx.translate(540, 960); ctx.scale(1.08, 1.08); ctx.translate(-540, -960); SC[nm](ctx, .6, SEC[nm].t0 + .6 + (nm === 'GATE' ? 1 : 0)); ctx.restore(); globalThis.NOTAG = keep; RAF = 0; }
  else { const k = t - HIT.bang; ctx.translate(Math.sin(k * 60) * 18 * Math.max(0, 1 - k * 4), 0); kenburns(ctx, k, 1.55, 1.35, 1.5, 540, 640); wroom(ctx, SEP2, SEP0, 1540); person(ctx, { ...SCHAB, x: 520, y: feet(1.6, 640), s: 1.6, face: 'surprised', look: [0, 0], armF: { a1: .2, a2: -1.0 }, handF: 'grip', prop: holdNote }); }
  ctx.restore(); hookTitle(ctx); };
// 3.05–5.35 MAN: a man at the gate at night — the guard, from behind the barrier
SC.MAN = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.3, 1.2, 1.35, 540, 640); nightsky(ctx); wall(ctx, 1300, 600, 2, 0); lamps(ctx, 1300, 5, lt); ground(ctx, 1300); person(ctx, { ...JAEG, x: 540, y: feet(1.6, 640), s: 1.6, face: 'neutral', look: [0, 0] }); barrier(ctx, 60, 1250, 1000, 0); ctx.restore();
  tag(ctx, 'OHNE BEFEHL', 540, 1480, ss(seg(t, HIT.mann, HIT.mann + .3)), KR, S5, 60); };
// 5.35–7.75 NAMES: Schabowski (5.46) — Jäger (6.64)
SC.NAMES = (ctx, lt, t) => { ctx.save(); const j = t > HIT.jaeger - .1; kenburns(ctx, j ? t - HIT.jaeger : lt, 1.3, 1.2, 1.32, 540, 640);
  if (!j) { wroom(ctx, SEP2, SEP0, 1540); person(ctx, { ...SCHAB, x: 540, y: feet(1.6, 640), s: 1.6, face: 'neutral', look: [0, 0], ...P.hold }); }
  else { nightsky(ctx); lamps(ctx, 1500, 5, lt); ground(ctx, 1500); person(ctx, { ...JAEG, x: 540, y: feet(1.6, 640), s: 1.6, face: 'neutral', look: [-1, 0] }); }
  ctx.restore(); tag(ctx, j ? 'HARALD JÄGER' : 'GÜNTER SCHABOWSKI', 540, 1480, 1, S5, BLK, 60); };
// 7.75–9 REHOOK: Aber warte — Jäger looks at us
SC.REHOOK = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.25, 1.4, 1.55, 540, 620); nightsky(ctx); lamps(ctx, 1500, 5, lt); ground(ctx, 1500); person(ctx, { ...JAEG, x: 540, y: feet(1.6, 640), s: 1.6, face: 'surprised', look: [0, 0] }); ctx.restore();
  tag(ctx, 'ABER WARTE …', 540, 1480, ss(seg(t, HIT.warte, HIT.warte + .25)), KR, S5, 60); };
// 9–15.15 QUESTION: the closed barrier (9) — crowd behind it (11.3) — JA ODER NEIN (12.76)
SC.QUESTION = (ctx, lt, t) => { ctx.save(); const sh = t < HIT.ganz ? 0 : 1; kenburns(ctx, t - (sh ? HIT.ganz : SEC.QUESTION.t0), 2.5, 1.0, 1.12, 540, 900); nightsky(ctx); wall(ctx, 1250, 500, 3, 0); lamps(ctx, 1250, 5, lt); ground(ctx, 1250);
  if (sh) crowd(ctx, 7, 1700, .75, lt, 0, 2); booth(ctx, 900, 1300, .8); barrier(ctx, 80, 1500, 900, 0); ctx.restore();
  tag(ctx, 'HÄTTEST DU DAS TOR GEÖFFNET?', 540, 420, 1, S5, BLK, 46); tag(ctx, 'SCHREIB: JA ODER NEIN', 540, 1600, ss(seg(t, HIT.write, HIT.write + .3)), KR, S5, 56); };
// 15.15–19.15 BERLIN: the divided city — 9. NOVEMBER 1989
SC.BERLIN = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 4, 1.12, 1.0, 540, 900); sepia(ctx, '#c9b48a', SEP0); town(ctx, 1150, .9, 5, 1); wall(ctx, 1500, 360, 1, 1); ground(ctx, 1500, '#9a9a8a'); ctx.restore();
  tag(ctx, 'OSTBERLIN', 540, 380, ss(seg(t, SEC.BERLIN.t0 + .1, SEC.BERLIN.t0 + .4)), S5, BLK, 58); if (!RAF) stamp(ctx, 540, 1700, '9. NOVEMBER 1989', seg(t, HIT.datum, HIT.datum + .5), -.06, 96, KR); };
// 19.15–22.45 WALL: 28 years — the wall cuts through the street
SC.WALL = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.3, 1.0, 1.15, 540, 900); street(ctx, SEP2, SEP0, 1500, 4, 0); wall(ctx, 1500, 700, 4, 1); ctx.restore(); if (!RAF) stamp(ctx, 540, 420, '28 JAHRE', seg(t, HIT.jahre, HIT.jahre + .5), -.08, 140, KR); };
// 22.45–25.4 PRESS: the press conference — Schabowski at the desk with microphones
SC.PRESS = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3, 1.0, 1.12, 540, 760); wroom(ctx, SEP2, SEP0, 1540); person(ctx, { ...SCHAB, x: 540, y: feet(1.4, 700), s: 1.4, face: 'neutral', look: [0, 0], ...P.write(lt) }); desk(ctx, 1450); ctx.restore();
  tag(ctx, 'PRESSEKONFERENZ', 540, 380, ss(seg(t, HIT.presse - .4, HIT.presse - .1)), S5, BLK, 56); };
// 25.4–28.05 NOTE: 18:53 — the note comes out of his pocket
SC.NOTE = (ctx, lt, t) => { ctx.save(); const c = t > HIT.zettel - .2; kenburns(ctx, c ? t - HIT.zettel : lt, 1.5, c ? 1.3 : 1.0, c ? 1.45 : 1.1, 540, 680); wroom(ctx, SEP2, SEP0, 1540);
  if (!c) clock(ctx, 540, 720, 300, 18, 53, ss(seg(t, SEC.NOTE.t0, SEC.NOTE.t0 + .3)));
  else person(ctx, { ...SCHAB, x: 520, y: feet(1.6, 640), s: 1.6, face: 'neutral', look: [1, .5], armF: { a1: .2, a2: -1.0 }, handF: 'grip', prop: holdNote }); ctx.restore();
  if (!c) tag(ctx, '18:53 UHR', 540, 1480, 1, KR, S5, 64); else tag(ctx, 'DER ZETTEL', 540, 1480, 1, S5, BLK, 60); };
// 28.05–31.7 RULES: the note close-up — NEUE REISEREGELN
SC.RULES = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.6, 1.0, 1.12, 540, 760); wroom(ctx, '#a88c62', '#cdb892', 1540); note(ctx, 540, 760, 2.2, -.04); ctx.restore(); if (!RAF) stamp(ctx, 540, 1500, 'NEUE REISEREGELN', seg(t, HIT.regeln - .2, HIT.regeln + .3), -.06, 90, KR); };
// 31.7–34.55 JOURNALIST: a journalist raises his hand — AB WANN?
SC.JOURNALIST = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.8, 1.15, 1.3, 540, 640); wroom(ctx, SEP2, SEP0, 1540); person(ctx, { ...JOUR, x: 540, y: feet(1.6, 640), s: 1.6, face: 'surprised', look: [0, 0], armF: { a1: -.9, a2: -1.5 }, handF: 'open' }); ctx.restore();
  tag(ctx, 'AB WANN?', 540, 1480, ss(seg(t, HIT.abwann - .2, HIT.abwann + .1)), S5, BLK, 72); };
// 34.55–39.05 SOFORT: he shuffles his papers (35.04) — SOFORT. UNVERZÜGLICH. (36.96)
SC.SOFORT = (ctx, lt, t) => { ctx.save(); const c = t > HIT.sofort - .2; kenburns(ctx, c ? t - HIT.sofort : lt, 2, c ? 1.4 : 1.1, c ? 1.6 : 1.2, 540, 640); wroom(ctx, SEP2, SEP0, 1540);
  person(ctx, { ...SCHAB, x: 540, y: feet(1.6, 640), s: 1.6, face: c ? 'surprised' : 'sad', look: c ? [0, 0] : [0, 1], ...(c ? P.shrug(.5) : P.write(lt * 2)) }); if (!c) for (let i = 0; i < 4; i++) paper(ctx, 300 + i * 160 + Math.sin(lt * 6 + i) * 30, 1450, 220, 280, (i - 1.5) * .3 + Math.sin(lt * 5 + i) * .2, i); ctx.restore();
  if (!RAF) { stamp(ctx, 540, 1460, 'SOFORT.', seg(t, HIT.sofort, HIT.sofort + .4), -.08, 130, KR); stamp(ctx, 540, 1640, 'UNVERZÜGLICH.', seg(t, HIT.unverzueglich, HIT.unverzueglich + .4), -.05, 96, KR); } };
// 39.05–43.95 PLAN: never planned (39.05) — the clock: tomorrow morning 4:00 (41.08)
SC.PLAN = (ctx, lt, t) => { ctx.save(); const c = t > 41.0; kenburns(ctx, c ? t - 41.0 : lt, 2.4, 1.0, 1.12, 540, 760); wroom(ctx, '#a88c62', '#cdb892', 1540);
  if (!c) { note(ctx, 540, 760, 2.0, .05); ink(ctx, [[260, 420], [820, 1100]], 26, { seed: 7100, taper: false, color: KR }); ink(ctx, [[820, 420], [260, 1100]], 26, { seed: 7101, taper: false, color: KR }); }
  else { clock(ctx, 540, 720, 300, 4, 0, 1); } ctx.restore();
  tag(ctx, c ? 'ERST MORGEN, 4 UHR' : 'NIE SO GEPLANT', 540, 1480, ss(seg(t, c ? HIT.morgen - .3 : HIT.geplant - .4, c ? HIT.morgen : HIT.geplant - .1)), c ? KR : S5, c ? S5 : BLK, 58); };
// 43.95–45.85 TV: a family watches the news
SC.TV = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.9, 1.0, 1.15, 540, 700); wroom(ctx, '#a88c62', '#cdb892', 1540); tv(ctx, 540, 640, 1.3, lt); sofa(ctx, 1700); person(ctx, { ...OST1, x: 330, y: 1780, s: .9, face: 'surprised', look: [0, -1] }); person(ctx, { ...OST2, x: 740, y: 1780, s: .9, face: 'surprised', look: [0, -1] }); ctx.restore();
  tag(ctx, 'IM FERNSEHEN', 540, 1500, ss(seg(t, HIT.fernsehen - .4, HIT.fernsehen - .1)), S5, BLK, 54); };
// 45.85–49.55 CROWD: thousands walk to the border (45.94) — Bornholmer Straße (48.14)
SC.CROWD = (ctx, lt, t) => { ctx.save(); const c = t > HIT.bornholmer - .2; kenburns(ctx, c ? t - HIT.bornholmer : lt, 2, 1.0, 1.1, 540, 900); nightsky(ctx);
  if (!c) { street(ctx, '#5a6078', '#a8a8b0', 1450, 6, 0); crowd(ctx, 12, 1600, .8, lt, 1, 0); }
  else { lamps(ctx, 1300, 5, lt); ground(ctx, 1300); booth(ctx, 180, 1350, .9); barrier(ctx, 300, 1300, 700, 0); crowd(ctx, 10, 1700, .75, lt, 0, 1); } ctx.restore();
  tag(ctx, c ? 'BORNHOLMER STRASSE' : 'TAUSENDE', 540, 380, ss(seg(t, c ? HIT.bornholmer : HIT.tausende, (c ? HIT.bornholmer : HIT.tausende) + .3)), S5, BLK, 56); };
// 49.55–52.85 JAEGER: Harald Jäger in his booth, officer
SC.JAEGER = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3.3, 1.1, 1.25, 540, 640); nightsky(ctx); lamps(ctx, 1500, 5, lt); ground(ctx, 1500); booth(ctx, 900, 1500, 1.1); person(ctx, { ...JAEG, x: 460, y: feet(1.6, 640), s: 1.6, face: 'neutral', look: [1, 0], ...P.hold }); ctx.restore();
  tag(ctx, 'OFFIZIER', 540, 1480, ss(seg(t, HIT.offizier - .3, HIT.offizier)), S5, BLK, 60); };
// 52.85–56.6 ORDER: no order (53.22) — the phone: "Schick sie zurück" (54.5)
SC.ORDER = (ctx, lt, t) => { ctx.save(); const c = t > 54.4; kenburns(ctx, c ? t - 54.4 : lt, 2.2, c ? 1.0 : 1.2, c ? 1.12 : 1.35, 540, c ? 900 : 640);
  if (!c) { nightsky(ctx); lamps(ctx, 1500, 5, lt); ground(ctx, 1500); person(ctx, { ...JAEG, x: 540, y: feet(1.6, 640), s: 1.6, face: 'sad', look: [0, 0], ...P.shrug(.6) }); }
  else { wroom(ctx, '#8a8a72', '#b8b8a0', 1540); phone(ctx, 540, 700, 2.4); for (let i = 0; i < 3; i++) ink(ctx, [[840 + i * 40, 480 - i * 30], [900 + i * 40, 420 - i * 30]], 8, { seed: 7110 + i, taper: false, color: KR }); } ctx.restore();
  tag(ctx, c ? '„SCHICK SIE ZURÜCK“' : 'KEIN BEFEHL', 540, 1480, c ? ss(seg(t, HIT.zurueck - .4, HIT.zurueck - .1)) : ss(seg(t, HIT.befehl - .3, HIT.befehl)), c ? KR : S5, c ? S5 : BLK, 56); };
// 56.6–59.35 GROW: the crowd grows and grows
SC.GROW = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.75, 1.15, 1.0, 540, 1000); nightsky(ctx); lamps(ctx, 1150, 5, lt); ground(ctx, 1150); const n = 6 + Math.floor(lt * 6);
  for (let r = 0; r < 3; r++) crowd(ctx, Math.min(14, n - r * 3), 1350 + r * 220, .55 + r * .15, lt, 0, r * 3); ctx.restore();
  tag(ctx, 'IMMER MEHR', 540, 380, ss(seg(t, HIT.groesser - .6, HIT.groesser - .3)), KR, S5, 60); };
// 59.35–62.9 DECIDE: after 11 pm (59.66) — Jäger decides: WIR MACHEN AUF (61.82)
SC.DECIDE = (ctx, lt, t) => { ctx.save(); const c = t > 61.3; kenburns(ctx, c ? t - 61.3 : lt, 1.8, c ? 1.35 : 1.0, c ? 1.5 : 1.1, 540, 660);
  if (!c) { nightsky(ctx); clock(ctx, 540, 720, 300, 23, 20, ss(seg(t, SEC.DECIDE.t0, SEC.DECIDE.t0 + .3))); }
  else { nightsky(ctx); lamps(ctx, 1500, 5, lt); ground(ctx, 1500); person(ctx, { ...JAEG, x: 540, y: feet(1.6, 640), s: 1.6, face: 'angry', look: [0, 0], armF: { a1: -.5, a2: -1.3 }, handF: 'open' }); } ctx.restore();
  if (c) tag(ctx, '„WIR MACHEN AUF“', 540, 1480, ss(seg(t, HIT.auf - .4, HIT.auf - .1)), KR, S5, 62); else tag(ctx, 'NACH 23 UHR', 540, 1480, 1, S5, BLK, 58); };
// 62.9–64.65 GATE: the barrier goes up
SC.GATE = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 1.75, 1.0, 1.1, 540, 900); nightsky(ctx); wall(ctx, 1250, 500, 5, 0); lamps(ctx, 1250, 5, lt); ground(ctx, 1250); booth(ctx, 140, 1300, .8);
  const a = 1.25 * ss(seg(t, HIT.schlagbaum - .1, HIT.schlagbaum + .8)); crowd(ctx, 8, 1720, .78, lt, a > .6 ? 1 : 0, 3); barrier(ctx, 260, 1480, 820, a); glowBurst(ctx, 640, 1100, 700, 'rgba(255,220,150,.5)', a / 1.25); ctx.restore();
  if (!RAF) stamp(ctx, 540, 420, 'OFFEN!', seg(t, HIT.schlagbaum + .3, HIT.schlagbaum + .7), -.08, 150, KR); };
// 64.65–67.6 JOY: people cry, laugh, hug
SC.JOY = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.95, 1.1, 1.25, 540, 660); nightsky(ctx); lamps(ctx, 1500, 5, lt); ground(ctx, 1500); glowBurst(ctx, 540, 700, 700, 'rgba(255,215,150,.55)', 1);
  person(ctx, { ...OST2, x: 400, y: feet(1.45, 660), s: 1.45, face: 'laugh', look: [1, 0], ...P.cheer(ss(lt / .5)) }); person(ctx, { ...OST3, x: 700, y: feet(1.45, 670), s: 1.45, face: t > HIT.weinen + .8 ? 'laugh' : 'sad', look: [-1, 0], ...P.cheer(ss((lt - .6) / .5)) }); ctx.restore();
  tag(ctx, 'FREIHEIT', 540, 1480, ss(seg(t, HIT.weinen - .2, HIT.weinen + .1)), KR, S5, 64); };
// 67.6–70.05 FALL: people on top of the wall, fireworks — the Wall falls
SC.FALL = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.45, 1.0, 1.1, 540, 900); nightsky(ctx); for (let i = 0; i < 3; i++) firework(ctx, 220 + i * 320, 380 + (i % 2) * 120, 180, ((lt * .9 + i * .33) % 1), ['#f2c040', KR, '#f3eee2'][i]); wall(ctx, 1400, 520, 6, 1);
  for (let i = 0; i < 5; i++) person(ctx, { ...CROWD[i % 4], x: 120 + i * 210, y: 1400 - 520 - 60, s: .75, face: 'laugh', look: [0, 0], ...P.cheer(1) }); ground(ctx, 1400); ctx.restore();
  if (!RAF) stamp(ctx, 540, 1650, 'DIE MAUER FÄLLT', seg(t, HIT.faellt - .2, HIT.faellt + .3), -.06, 100, KR); };
// 70.05–73.05 HERO: "Ich bin kein Held."
SC.HERO = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 3, 1.0, 1.12, 540, 660); sepia(ctx, '#c9b48a', SEP0); glowBurst(ctx, 540, 640, 600, 'rgba(255,220,160,.5)', 1); person(ctx, { ...JAEG, hat: null, hair: '#cfc8ba', x: 540, y: feet(1.55, 650), s: 1.55, face: 'smile', look: [0, 0] }); ctx.restore();
  tag(ctx, '„ICH BIN KEIN HELD.“', 540, 1480, ss(seg(t, HIT.held - .5, HIT.held - .2)), S5, BLK, 60); };
// 73.05–77.45 LESSON: the open gate at dawn, the note in the light — MERK DIR
SC.LESSON = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 4.4, 1.0, 1.08, 540, 760); sepia(ctx, '#e0c89a', SEP0); glowBurst(ctx, 540, 700, 700, 'rgba(255,215,150,.6)', 1); note(ctx, 540, 720, 1.6, -.05); ctx.restore();
  tag(ctx, 'MERK DIR', 540, 330, ss(seg(t, HIT.lesson, HIT.lesson + .3)), KR, S5, 62); tag(ctx, 'EIN SATZ ÄNDERT DIE WELT', 540, 1480, ss(seg(t, HIT.satz - .3, HIT.satz)), S5, BLK, 52); };
// 77.45–end SIGN: Berlin at dawn, the open barrier, Jäger waves — FOLG MIR
SC.SIGN = (ctx, lt, t) => { ctx.save(); kenburns(ctx, lt, 2.8, 1.0, 1.06, 540, 900); sepia(ctx, '#e0c89a', SEP0); ground(ctx, 1450, '#a89a80'); barrier(ctx, 160, 1420, 700, 1.25); person(ctx, { ...JAEG, x: 640, y: feet(1.3, 700), s: 1.3, face: 'laugh', look: [0, 0], ...P.wave(ss(lt / .6)) }); ctx.restore();
  tag(ctx, '+ FOLG MIR', 540, 1480, ss(seg(t, SEC.SIGN.t0 + .6, SEC.SIGN.t0 + 1.0)), KR, S5, 60); };

let CLOCK = 0;
const LIFT = .3, WASH = .9;   // r31: the light engraving of Wunder von Bern
export function renderFilm(g, t) {
  CLOCK = t; const tt = t < HIT.bang ? t : Math.floor(t * 12 + 1e-6) / 12; setClock(tt);
  const sec = secAt(t), lt = Math.max(0, t - sec.t0);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#e6d8bc'; g.fillRect(0, 0, W, H);
  g.save(); SC[sec.name](g, lt, t); g.restore();
  const since = t - sec.t0; if (since < .1 && sec.t0 > 0) { g.save(); g.fillStyle = S5; g.globalAlpha = .5 * (1 - since / .1); g.fillRect(0, 0, W, H); g.restore(); }
  if (Math.abs(t - HIT.bang) < .08) { g.save(); g.fillStyle = '#fff'; g.globalAlpha = .7 * (1 - Math.abs(t - HIT.bang) / .08); g.fillRect(0, 0, W, H); g.restore(); }
  engrave(g, t, { lift: LIFT, wash: WASH });
  for (const f of POST.splice(0)) f(g);
  chrome(g, t); karaoke(g, t);
  paperFinish(g, W, H, .7);
}

// brand: credibility tag (top left) + gold logo (top right), always on
function chrome(g, t) {
  if (t < 3) { g.save(); g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = '30px Slab'; g.lineWidth = 6; g.strokeStyle = BORDD; g.strokeText('ZEITREISE', 900, 186); g.fillStyle = GOLD; g.fillText('ZEITREISE', 900, 186); g.restore(); return; }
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
