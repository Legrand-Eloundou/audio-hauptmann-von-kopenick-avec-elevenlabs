// Das Wunder von Bern — hand-coloured engraving test, full 9:16 frame (no black band). Karaoke captions centred (y≈1130).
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
  ctx.save(); ctx.translate(0, -436); ctx.scale(HEADS, HEADS); ctx.translate(0, 436); head(ctx, o, skin); ctx.restore();   // adult proportions (engraving test)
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
// rain: slanted streaks + splashes; k = density 0..1
function rain(ctx, lt, k = 1, seed = 1) { if (k <= 0) return; ctx.save(); ctx.strokeStyle = 'rgba(70,80,92,.55)'; ctx.lineCap = 'round';
  const n = Math.round(160 * k); for (let i = 0; i < n; i++) { const sp = 1500 + hash(i, seed) * 900, x0 = hash(i, 3 + seed) * (W + 400) - 200, y = ((lt * sp + hash(i, 5 + seed) * (H + 200)) % (H + 200)) - 100, x = x0 + (y - 0) * .18;
    ctx.lineWidth = 2 + hash(i, 7) * 2.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 14, y + 70 + hash(i, 9) * 40); ctx.stroke(); }
  ctx.restore(); }
function puddleSplash(ctx, lt, y0, k = 1) { ctx.save(); ctx.strokeStyle = 'rgba(70,80,92,.5)'; ctx.lineWidth = 3; for (let i = 0; i < 26 * k; i++) { const ph = (lt * 2.2 + hash(i, 11)) % 1, x = hash(i, 12) * W, y = y0 + hash(i, 13) * (H - y0);
  ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.ellipse(x, y, 10 + ph * 40, 3 + ph * 10, 0, 0, TAU); ctx.stroke(); } ctx.restore(); }
// the 1954 leather ball (brown, laced panels)
function ball(ctx, x, y, r, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); shape(ctx, ellipse(0, 0, r, r, 30), { fill: '#9a6634', line: Math.max(3, r * .06), seed: 500, grain: .3, shade: [{ pts: [[r * .2, -r], [r, -r], [r, r], [r * .2, r]], color: '#5e3a1c', alpha: .45 }] });
  for (const a of [-.9, 0, .9]) ink(ctx, spline([[Math.cos(a) * r * -.95, Math.sin(a) * r * -.3 - r * .55], [0, Math.sin(a) * r * .2], [Math.cos(a) * r * .95, Math.sin(a) * r * .3 + r * .55]], false, 6), Math.max(2, r * .045), { seed: 501, taper: false, color: '#3a220e' });
  for (let i = -2; i <= 2; i++) ink(ctx, [[-r * .12, i * r * .1 - r * .05], [r * .12, i * r * .1 - r * .05]], Math.max(2, r * .04), { seed: 502 + i, taper: false, color: '#f0e2c4' }); ctx.restore(); }
function stadium(ctx, lt, horizon = 860, crowd = 1) {
  sky(ctx, '#8f989c', '#d6d9d3');
  shape(ctx, [[-80, horizon - 380], [W + 80, horizon - 300], [W + 80, horizon], [-80, horizon]], { fill: '#7b776c', line: 3, seed: 510, grain: .3 });
  for (let r = 0; r < 7; r++) { const y = horizon - 360 + r * 50 + 30; ink(ctx, [[-80, y], [W + 80, y + 12]], 3, { seed: 511 + r, taper: false, color: '#4e4b44' });
    if (crowd) for (let i = 0; i < 40; i++) { const x = -60 + i * 30 + (r % 2) * 15 + Math.sin(lt * 6 + i + r) * 2 * crowd; shape(ctx, ellipse(x, y - 14, 9, 11, 8), { fill: ['#3e3a34', '#5c574c', '#2a2723', '#706a5c'][(i + r) % 4], line: 0, seed: 520, grain: .2, off: [0, 0] }); } }
  shape(ctx, rect(-80, horizon, W + 160, H - horizon + 80), { fill: GR, line: 0, seed: 530, grain: .35 });
  for (let i = 0; i < 6; i++) plane(ctx, [[-80, horizon + i * 180], [W + 80, horizon + i * 180], [W + 80, horizon + i * 180 + 90], [-80, horizon + i * 180 + 90]], GRD, { alpha: .35, grain: .3 });
  ink(ctx, [[-80, horizon + 120], [W + 80, horizon + 140]], 6, { seed: 531, taper: false, color: '#f4f1e8' }); }
function goal(ctx, x, base, w, h, shake = 0) { ctx.save(); ctx.translate(Math.sin(shake * 40) * 6 * shake, 0);
  ctx.strokeStyle = 'rgba(60,60,60,.55)'; ctx.lineWidth = 2; for (let i = 0; i <= 14; i++) { ctx.beginPath(); ctx.moveTo(x - w / 2 + i * w / 14, base - h); ctx.lineTo(x - w / 2 + i * w / 14 + (i - 7) * 4, base); ctx.stroke(); }
  for (let j = 0; j <= 8; j++) { ctx.beginPath(); ctx.moveTo(x - w / 2, base - h + j * h / 8); ctx.lineTo(x + w / 2, base - h + j * h / 8); ctx.stroke(); }
  for (const p of [rect(x - w / 2 - 14, base - h - 14, 28, h + 14), rect(x + w / 2 - 14, base - h - 14, 28, h + 14), rect(x - w / 2 - 14, base - h - 14, w + 28, 28)]) shape(ctx, p, { fill: WHITE, line: 4, seed: 540, grain: .1 });
  ctx.restore(); }
function scoreboard(ctx, x, y, a, b, k = 1, flip = 0) { ctx.save(); ctx.translate(x, y); const p = back(clamp(k)); ctx.scale(p, p);
  shape(ctx, rect(-420, -170, 840, 340), { fill: '#2a2824', line: 6, seed: 550, grain: .3 });
  label(ctx, 'DEUTSCHLAND', -210, -105, 48, '#efe6d2', 0, 'Slab'); label(ctx, 'UNGARN', 210, -105, 48, '#efe6d2', 0, 'Slab');
  for (const [v, cx] of [[a, -210], [b, 210]]) { shape(ctx, rect(cx - 90, -60, 180, 200), { fill: '#efe6d2', line: 4, seed: 551, grain: .15 });
    ctx.save(); ctx.translate(cx, 40); ctx.scale(1, flip && cx < 0 ? Math.abs(Math.cos(flip * Math.PI)) : 1); label(ctx, String(v), 0, 8, 170, S0, 0, 'Bebas'); ctx.restore(); }
  label(ctx, ':', 0, 40, 140, '#efe6d2', 0, 'Bebas'); ctx.restore(); }
// the World Cup trophy (golden winged figure holding a cup, on a dark base)
function trophy(ctx, x, y, s, glow = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (glow) glowBurst(ctx, 0, -200, 360, 'rgba(255,210,120,.5)', glow);
  shape(ctx, [[-90, 0], [90, 0], [70, -90], [-70, -90]], { fill: '#3e3428', line: 5, seed: 560, grain: .3 });
  shape(ctx, spline([[-26, -90], [-34, -200], [-14, -260], [14, -260], [34, -200], [26, -90]], true, 6), { fill: GOLDT, line: 5, seed: 561, grain: .15, shade: [{ pts: [[8, -270], [60, -270], [60, -90], [8, -90]], color: '#9a6c1c', alpha: .5 }] });
  for (const d of [-1, 1]) shape(ctx, [[d * 14, -250], [d * 150, -360], [d * 120, -300], [d * 90, -230], [d * 30, -200]], { fill: GOLDT, line: 5, seed: 562 + d, grain: .15 });
  shape(ctx, spline([[-80, -330], [-70, -390], [70, -390], [80, -330], [40, -300], [-40, -300]], true, 6), { fill: GOLDT, line: 5, seed: 564, grain: .15, shade: [{ pts: [[10, -400], [90, -400], [90, -290], [10, -290]], color: '#9a6c1c', alpha: .5 }] });
  ctx.restore(); }
function fence(ctx, base, lt = 0) { for (let i = 0; i < 8; i++) { const x = -40 + i * 170; shape(ctx, rect(x - 12, base - 640, 24, 680), { fill: '#5a4632', line: 4, seed: 570 + i, grain: .4 }); }
  for (let r = 0; r < 6; r++) { const y = base - 600 + r * 100; ink(ctx, [[-80, y], [W + 80, y + 10]], 3.4, { seed: 580 + r, taper: false, color: '#3a3530' });
    for (let i = 0; i < 26; i++) { const x = -60 + i * 46 + (r % 2) * 23, yy = y + (x + 80) / (W + 160) * 10; ink(ctx, [[x - 9, yy - 9], [x + 9, yy + 9]], 2.6, { seed: 590, taper: false, color: '#3a3530' }); ink(ctx, [[x - 9, yy + 9], [x + 9, yy - 9]], 2.6, { seed: 591, taper: false, color: '#3a3530' }); } } }
function tower(ctx, x, base, s = 1) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  for (const d of [-1, 1]) shape(ctx, [[d * 110, 0], [d * 130, 0], [d * 70, -700], [d * 50, -700]], { fill: '#5a4632', line: 4, seed: 600 + d, grain: .4 });
  for (let i = 1; i < 5; i++) ink(ctx, [[-110 + i * 12, -i * 140], [110 - i * 12, -i * 140 - 60]], 5, { seed: 603 + i, taper: false, color: '#3a2a1c' });
  shape(ctx, rect(-110, -860, 220, 160), { fill: '#6a5440', line: 5, seed: 610, grain: .4 }); shape(ctx, [[-140, -860], [140, -860], [0, -960]], { fill: '#3a2e24', line: 5, seed: 611, grain: .3 });
  shape(ctx, rect(-80, -830, 160, 70), { fill: '#2a2018', line: 3, seed: 612, grain: .2 }); ctx.restore(); }
function boxcar(ctx, x, base, s = 1, open = 0) { ctx.save(); ctx.translate(x, base); ctx.scale(s, s);
  shape(ctx, rect(-420, -420, 840, 360), { fill: '#7a5638', line: 6, seed: 620, grain: .45 }); for (let i = 1; i < 12; i++) ink(ctx, [[-420 + i * 70, -420], [-420 + i * 70, -60]], 3, { seed: 621 + i, taper: false, color: '#4e3420' });
  shape(ctx, rect(-130 + open * 220, -400, 260, 330), { fill: '#5e3e26', line: 5, seed: 635, grain: .4 }); shape(ctx, rect(-440, -440, 880, 30), { fill: '#3a2a1c', line: 4, seed: 636, grain: .3 });
  for (const wx of [-300, 300]) { shape(ctx, ellipse(wx, -40, 60, 60, 24), { fill: '#2a2420', line: 4, seed: 637, grain: .3 }); shape(ctx, ellipse(wx, -40, 18, 18, 12), { fill: '#7a746a', line: 2, seed: 638, grain: 0 }); }
  ctx.restore(); }
function paper(ctx, x, y, w, h, rot = 0, seed = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); shape(ctx, rect(-w / 2, -h / 2, w, h), { fill: '#f1e8d2', line: 5, seed: 640 + seed, grain: .25 }); ctx.restore(); }
function sun(ctx, x, y, r, lt) { rays(ctx, x, y, 24, r * 4, 'rgba(255,190,80,.55)', { rot: lt * .2, alpha: .9 }); glowBurst(ctx, x, y, r * 3, 'rgba(255,200,90,.8)'); shape(ctx, ellipse(x, y, r, r, 40), { fill: '#f6c04a', line: 5, seed: 650, grain: .15 }); }
function boot(ctx, x, y, s = 1, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  shape(ctx, spline([[-260, -80], [-250, -230], [-120, -260], [-60, -170], [120, -150], [260, -110], [280, -40], [250, 0], [-250, 0]], true, 6), { fill: '#2c2622', line: 6, seed: 660, grain: .35, shade: [{ pts: [[-260, -60], [280, -60], [280, 0], [-260, 0]], color: '#120e0c', alpha: .6 }] });
  for (let i = 0; i < 5; i++) ink(ctx, [[-110 + i * 30, -230 + i * 12], [-60 + i * 30, -210 + i * 12]], 4, { seed: 661 + i, taper: false, color: '#e8dcc0' });
  ctx.restore(); }
function stud(ctx, x, y, len, rot = 0) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); shape(ctx, [[-20, 0], [20, 0], [14, len], [-14, len]], { fill: STEEL, line: 4, seed: 670, grain: .1, shade: [{ pts: [[4, 0], [20, 0], [14, len], [4, len]], color: '#4e5256', alpha: .6 }] }); for (let i = 1; i < 4; i++) ink(ctx, [[-16, len * i / 4], [16, len * i / 4 - 6]], 2.4, { seed: 671, taper: false, color: '#3a3e42' }); ctx.restore(); }
function mosquito(ctx, x, y, s, lt) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ink(ctx, [[-30, 0], [30, 0]], 8, { seed: 680, taper: false, color: S0 }); ink(ctx, [[30, 0], [70, 14]], 3, { seed: 681, taper: false, color: S0 });
  for (const d of [-1, 1]) { ctx.save(); ctx.globalAlpha = .6; shape(ctx, ellipse(-4, d * 26 * Math.abs(Math.sin(lt * 60)) - 6, 30, 12, 12), { fill: '#dfe6ea', line: 2, seed: 682, grain: 0, off: [0, 0] }); ctx.restore(); }
  for (let i = 0; i < 3; i++) for (const d of [-1, 1]) ink(ctx, [[-14 + i * 16, 4], [-24 + i * 20, 4 + d * 0 + 40]], 2, { seed: 683, taper: false, color: S0 }); ctx.restore(); }
function cot(ctx, x, y) { shape(ctx, rect(x - 380, y, 760, 60), { fill: '#6a5440', line: 5, seed: 690, grain: .4 }); for (const d of [-1, 1]) shape(ctx, rect(x + d * 350 - 12, y, 24, 200), { fill: '#5a4632', line: 4, seed: 691, grain: .3 });
  shape(ctx, rect(x - 380, y - 30, 760, 40), { fill: '#b8ae98', line: 4, seed: 692, grain: .3 }); }
// cast (1954 kits: Germany white shirt + black shorts; Hungary cherry-red + white shorts)
const FRITZ = { coat: WHITE, coatD: '#cfc7b4', legs: SKIN, kit: { shorts: BLK, socks: BLK }, hair: '#3a2a1c', skin: SKIN };
const RAHN = { ...FRITZ, hair: '#1e1610' };
const TEAMMATE = { ...FRITZ, hair: '#6a4a2c' };
const HUN = { coat: HRED, coatD: HREDD, legs: SKIN, kit: { shorts: WHITE, socks: HRED }, hair: '#2a1c12', skin: SKIN };
const PRIS = { coat: CAMPG, coatD: CAMPD, legs: '#4e4a40', hat: 'cap', capCol: CAMPD, hair: '#3a2a1c', skin: SKIN, long: true };
const FRITZ_P = { ...PRIS, hat: null };
const GUARDH = { coat: '#6b6a44', coatD: '#4c4b30', legs: '#3c3b26', hat: 'cap', capCol: '#4c4b30', belt: '#3a2a1c', beard: 'walrus', beardCol: '#3a2a1c', skin: SKIN, long: true, buttons: '#c9a04a' };
const DASSLER = { coat: '#2f3346', coatD: '#1e2130', legs: '#1e2130', hair: '#5a4632', skin: SKIN };

const SC = {};
// 0–1.25: Fritz alone in the pouring rain, ball at his feet, looking up — moving from frame 0
SC.HOOK = (ctx, lt, t) => { stadium(ctx, lt, 900); ctx.save(); kenburns(ctx, lt, 1.25, 1.12, 1.0, 540, 700);
  person(ctx, { ...FRITZ, x: 540, y: feet(1.7, 640), s: 1.7, face: 'neutral', look: [.2, -1], ...P.cheer(ss(lt / 1.1) * .55) });
  ball(ctx, 760 + lt * 40, 1640, 70, lt * 2); ctx.restore(); rain(ctx, lt, 1, 1); puddleSplash(ctx, lt, 1500); };
// 1.25–3.08: the ball that saved his life — barbed wire behind, the ball in close-up
SC.BALL = (ctx, lt, t) => { sky(ctx, '#9a978c', '#d8d4c8'); ctx.save(); kenburns(ctx, lt, 1.8, 1.0, 1.12, 540, 700); fence(ctx, 1100); ctx.restore();
  ctx.save(); const k = ss(seg(t, HIT.ball, HIT.ball + .5)); ball(ctx, 540, 640, lerp(120, 250, k), lt * .6); ctx.restore();
  person(ctx, { ...FRITZ_P, x: 540, y: feet(1.5, 300) + 1200, s: 1.5, face: 'sad', look: [0, -1] }); };
// 3.08–4.2: rain begins over the stadium; Fritz lifts his face to it, arms up (elbows bent)
SC.RAIN = (ctx, lt, t) => { stadium(ctx, lt, 980); ctx.save(); kenburns(ctx, lt, 1.1, 1.0, 1.08, 540, 800);
  person(ctx, { ...FRITZ, x: 540, y: feet(1.6, 880), s: 1.6, face: 'smile', look: [0, -1], ...P.cheer(ss(lt / .6)) }); ctx.restore(); rain(ctx, lt, ss(lt / .4), 2); };
// 4.2–5.75: the trophy, gleaming through the rain
SC.TROPHY = (ctx, lt, t) => { sky(ctx, '#6e7174', '#c9c6ba'); ctx.save(); kenburns(ctx, lt, 1.5, 1.15, 1.0, 540, 700); trophy(ctx, 540, 1080, 1.8, 1); ctx.restore(); rain(ctx, lt, .7, 3);
  label(ctx, '1954', 540, 1420, 120, BLK, 0, 'Bebas'); };
// 5.75–7.1: the man — Fritz Walter, captain (label below the captions)
SC.NAME = (ctx, lt, t) => { stadium(ctx, lt, 1000, .5); ctx.save(); kenburns(ctx, lt, 1.35, 1.0, 1.1, 540, 600);
  person(ctx, { ...FRITZ, x: 540, y: feet(2.0, 700), s: 2.0, face: 'neutral', look: [.3, 0], armF: { a1: 1.1, a2: .3 }, handF: 'grip' }); ctx.restore();
  tag(ctx, 'Fritz Walter', 540, 1360, ss(seg(t, HIT.name, HIT.name + .3)), S5, S0, 56); tag(ctx, 'Kapitän', 540, 1470, ss(seg(t, HIT.name + .4, HIT.name + .7)), BLK, '#efe6d2', 40); };
// 7.1–8.3: the national team in line
SC.TEAM = (ctx, lt, t) => { stadium(ctx, lt, 1000); ctx.save(); kenburns(ctx, lt, 1.2, 1.08, 1.0, 540, 700);
  [[200, TEAMMATE], [870, RAHN], [540, FRITZ]].forEach(([x, o], i) => person(ctx, { ...o, x, y: feet(1.25, 760 + (i < 2 ? 40 : 0)), s: 1.25, face: 'neutral', look: [0, 0] })); ctx.restore(); rain(ctx, lt, .25, 4); };
// 8.3–9.22: hard cut back in time — the year card
SC.YEAR = (ctx, lt, t) => { sky(ctx, '#7a776c', '#cdc8ba'); ctx.save(); kenburns(ctx, lt, .9, 1.2, 1.0, 540, 800); fence(ctx, 1400); ctx.restore();
  label(ctx, '1945', 540, 640, 260 * (1 + .1 * (1 - ss(lt / .4))), S0, 0, 'Bebas'); };
// 9.22–11.17: the prison camp — fence, tower, prisoners in grey
SC.CAMP = (ctx, lt, t) => { sky(ctx, '#8a877c', '#d4cfc0'); ctx.save(); kenburns(ctx, lt, 2, 1.0, 1.08, 540, 800); tower(ctx, 900, 1300, .9); fence(ctx, 1300);
  shape(ctx, rect(-80, 1300, W + 160, 700), { fill: '#9a8e76', line: 0, seed: 700, grain: .4 });
  [[240, .95], [420, 1.0], [720, 1.0]].forEach(([x, s], i) => person(ctx, { ...PRIS, x, y: feet(s, 880 - i * 10), s, face: 'sad', look: [i - 1, .2], walk: i === 1 ? lt * .5 : null }));
  person(ctx, { ...FRITZ_P, x: 560, y: feet(1.35, 860), s: 1.35, face: 'sad', look: [-.3, 0] }); ctx.restore(); };
// 11.17–13.21: Romania — the camp gate with its sign
SC.GATE = (ctx, lt, t) => { sky(ctx, '#86837a', '#d0cbbd'); ctx.save(); kenburns(ctx, lt, 2, 1.06, 1.0, 540, 700);
  for (const x of [150, 930]) shape(ctx, rect(x - 36, 260, 72, 1500), { fill: '#5a4632', line: 5, seed: 710, grain: .4 }); shape(ctx, rect(100, 300, 880, 70), { fill: '#5a4632', line: 5, seed: 711, grain: .4 });
  tag(ctx, 'GEFANGENENLAGER', 540, 470, 1, S5, S0, 48); tag(ctx, 'RUMÄNIEN · 1945', 540, 570, 1, HREDD, '#efe6d2', 38);
  fence(ctx, 1500); person(ctx, { ...FRITZ_P, x: 540, y: feet(1.2, 820), s: 1.2, face: 'sad', look: [0, -.4], walk: lt * .4 }); ctx.restore(); };
// 13.21–16.72: the train to the Soviet labour camps; prisoners loaded
SC.TRAIN = (ctx, lt, t) => { sky(ctx, '#6c6a64', '#bdb8aa'); ctx.save(); kenburns(ctx, lt, 3.5, 1.0, 1.06, 540, 900);
  shape(ctx, rect(-80, 1500, W + 160, 500), { fill: '#8a7e68', line: 0, seed: 720, grain: .4 }); ink(ctx, [[-80, 1520], [W + 80, 1520]], 8, { seed: 721, taper: false, color: '#3a3530' });
  const dx = -ss(seg(t, HIT.train + 2.2, SEC.TRAIN.t1)) * 140; boxcar(ctx, 540 + dx, 1510, 1.15, .8);
  for (let i = 0; i < 3; i++) person(ctx, { ...PRIS, x: 160 + i * 170 + lt * 30, y: feet(.85, 1060), s: .85, face: 'sad', walk: lt * .7 + i * .3, look: [1, 0] });
  ctx.restore(); tag(ctx, '→ SOWJETUNION', 540, 1440, ss(seg(t, HIT.train + .6, HIT.train + 1)), HREDD, '#efe6d2', 50); };
// 16.72–18.28: the list — WALTER, F. circled in red
SC.LIST = (ctx, lt, t) => { sky(ctx, '#5a564e', '#8a8474'); ctx.save(); kenburns(ctx, lt, 1.6, 1.0, 1.15, 540, 640); paper(ctx, 540, 620, 760, 860, .03, 4);
  ['MÜLLER, H.', 'SCHNEIDER, K.', 'BECKER, J.', 'WALTER, F.', 'HOFFMANN, W.', 'KLEIN, O.'].forEach((n, i) => label(ctx, n, 540, 300 + i * 120, 58, i === 3 ? S0 : '#5a5248', .03, 'Slab'));
  const k = ss(seg(t, HIT.list, HIT.list + .6)); if (k > 0) { ctx.save(); ctx.strokeStyle = HRED; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(548, 660, 260, 70, .03, -1.6, -1.6 + k * TAU * 1.05); ctx.stroke(); ctx.restore(); }
  ctx.restore(); };
// 18.28–22.32: the Hungarian guard stops — he recognises him
SC.GUARD = (ctx, lt, t) => { sky(ctx, '#8a877c', '#d4cfc0'); ctx.save(); kenburns(ctx, lt, 4, 1.0, 1.1, 540, 700); fence(ctx, 1200);
  shape(ctx, rect(-80, 1200, W + 160, 800), { fill: '#9a8e76', line: 0, seed: 730, grain: .4 });
  const k = ss(seg(t, HIT.guard + .4, HIT.guard + 1.2));
  person(ctx, { ...GUARDH, x: 300, y: feet(1.5, 760), s: 1.5, face: k > .5 ? 'surprised' : 'angry', look: [1, 0], ...(k > .5 ? P.point : {}) });
  person(ctx, { ...FRITZ_P, x: 790, y: feet(1.45, 790), s: 1.45, face: 'sad', look: [-1, 0] }); ctx.restore();
  if (t > HIT.guard + 2.2) { ctx.save(); ctx.globalAlpha = ss(seg(t, HIT.guard + 2.2, HIT.guard + 2.6)); shape(ctx, ellipse(300, 1420, 120, 120, 30), { fill: S5, line: 5, seed: 731, grain: .1 }); ball(ctx, 300, 1420, 80, lt); ctx.restore(); } };
// 22.32–25.97: "Der ist kein Deutscher. Der ist aus dem Saarland."
SC.SAAR = (ctx, lt, t) => { wallbg(ctx); ctx.save(); kenburns(ctx, lt, 3.6, 1.06, 1.0, 540, 700);
  person(ctx, { ...GUARDH, x: 540, y: feet(1.9, 700), s: 1.9, face: 'angry', look: [.4, 0], ...P.fist(lt * 2) }); ctx.restore();
  tag(ctx, 'KEIN DEUTSCHER', 540, 1380, ss(seg(t, SEC.SAAR.t0 + .9, SEC.SAAR.t0 + 1.2)), S5, S0, 46); stamp(ctx, 540, 1520, 'SAARLAND', seg(t, HIT.saar, HIT.saar + .5), -.08, 110, HRED); };
function wallbg(ctx) { ctx.fillStyle = '#b6ad98'; ctx.fillRect(-80, -80, W + 160, H + 160); for (let i = 0; i < 9; i++) plane(ctx, rect(-60 + i * 140, -60, 70, H + 120), '#8e8670', { alpha: .25, grain: .25 }); }
// 25.97–27.33: he stays — the train leaves without him
SC.STAY = (ctx, lt, t) => { sky(ctx, '#7c796e', '#cbc6b6'); ctx.save(); kenburns(ctx, lt, 1.4, 1.0, 1.06, 540, 900);
  shape(ctx, rect(-80, 1500, W + 160, 500), { fill: '#8a7e68', line: 0, seed: 740, grain: .4 }); boxcar(ctx, 1000 + lt * 700, 1510, .9, 0);
  person(ctx, { ...FRITZ_P, x: 420, y: feet(1.5, 780), s: 1.5, face: 'neutral', look: [1, 0] }); ctx.restore(); };
// 27.33–31.99: malaria — fever on the camp cot, a mosquito, sweat
SC.MALARIA = (ctx, lt, t) => { wallbg(ctx); ctx.save(); kenburns(ctx, lt, 4.6, 1.0, 1.1, 540, 600); cot(ctx, 540, 860);
  ctx.save(); ctx.translate(540, 840); ctx.rotate(-Math.PI / 2); person(ctx, { ...FRITZ_P, x: 0, y: 360, s: 1.1, face: 'sad', look: [0, 0] }); ctx.restore();
  for (let i = 0; i < 4; i++) { const ph = (lt * .8 + i * .25) % 1; ctx.save(); ctx.globalAlpha = 1 - ph; shape(ctx, ellipse(270 + i * 20, 640 + ph * 60, 7, 11, 10), { fill: '#bcd2dc', line: 2, seed: 750, grain: 0 }); ctx.restore(); }
  mosquito(ctx, 680 + Math.sin(lt * 3) * 120, 440 + Math.cos(lt * 4) * 60, 1.4, lt); ctx.restore();
  tag(ctx, 'MALARIA', 540, 1420, ss(seg(t, HIT.malaria, HIT.malaria + .4)), HREDD, '#efe6d2', 54); };
// 31.99–33.66: sun = no strength
SC.SUN = (ctx, lt, t) => { sky(ctx, '#e8c88a', '#f4e6c0'); sun(ctx, 820, 320, 130, lt); ctx.save(); kenburns(ctx, lt, 1.6, 1.0, 1.06, 540, 800);
  shape(ctx, rect(-80, 1400, W + 160, 600), { fill: '#b8a062', line: 0, seed: 760, grain: .35 });
  person(ctx, { ...FRITZ, x: 460, y: feet(1.5, 820), s: 1.5, face: 'sad', look: [0, .6], ...P.shrug(.3) }); ctx.restore(); };
// 33.66–35.73: rain = free — he dribbles, the ball flying
SC.RAINJOY = (ctx, lt, t) => { stadium(ctx, lt, 900); ctx.save(); kenburns(ctx, lt, 2, 1.0, 1.08, 540, 800);
  person(ctx, { ...FRITZ, x: 300 + lt * 120, y: feet(1.45, 830), s: 1.45, face: 'smile', look: [1, .3], walk: lt * 1.6, dir: 1 }); ball(ctx, 560 + lt * 120, 1660 - Math.abs(Math.sin(lt * 5)) * 60, 60, lt * 6);
  ctx.restore(); rain(ctx, lt, 1, 5); };
// 35.73–38.89: nine years later — the final in Bern (Wankdorf), the crowd
SC.BERN = (ctx, lt, t) => { stadium(ctx, lt, 1000, 1); ctx.save(); kenburns(ctx, lt, 3.2, 1.15, 1.0, 540, 700); goal(ctx, 540, 1500, 760, 300); ctx.restore();
  label(ctx, '1954', 540, 280, 170, S0, 0, 'Bebas'); tag(ctx, 'FINALE · BERN', 540, 1430, ss(seg(t, HIT.bern, HIT.bern + .3)), S5, S0, 50); };
// 38.89–41.69: Hungary — the unbeaten team in cherry red
SC.HUNGARY = (ctx, lt, t) => { stadium(ctx, lt, 1000, .6); ctx.save(); kenburns(ctx, lt, 2.8, 1.0, 1.08, 540, 700);
  [[170, .95], [870, .95], [370, 1.15], [690, 1.15], [530, 1.3]].forEach(([x, s], i) => person(ctx, { ...HUN, x, y: feet(s, 860 - (1.3 - s) * 200), s, face: i === 4 ? 'smile' : 'neutral', look: [0, 0], hair: ['#2a1c12', '#4a321e', '#1a120c'][i % 3] })); ctx.restore();
  stamp(ctx, 540, 1450, 'UNBESIEGT', seg(t, HIT.hungary + .5, HIT.hungary + 1), -.1, 120, HREDD); };
// 41.69–45.59: the group stage — 8:3
SC.EIGHT = (ctx, lt, t) => { stadium(ctx, lt, 1300, .5); ctx.save(); kenburns(ctx, lt, 3.9, 1.0, 1.06, 540, 600); scoreboard(ctx, 540, 600, seg(t, HIT.eight, HIT.eight + .3) > 0 ? 3 : '–', seg(t, HIT.eight, HIT.eight + .3) > 0 ? 8 : '–', ss(seg(t, SEC.EIGHT.t0, SEC.EIGHT.t0 + .4)));
  label(ctx, 'VORRUNDE', 540, 340, 56, S0, 0, 'Slab'); ctx.restore(); };
// 45.59–48.11: the final, after 8 minutes: 0:2 — Fritz's head drops
SC.ZERO = (ctx, lt, t) => { stadium(ctx, lt, 1000, .3); ctx.save(); kenburns(ctx, lt, 2.5, 1.0, 1.1, 540, 700);
  scoreboard(ctx, 540, 420, 0, seg(t, HIT.zero, HIT.zero + .2) > 0 ? 2 : 1, 1);
  person(ctx, { ...FRITZ, x: 540, y: feet(1.25, 760), s: 1.25, face: 'sad', look: [0, .8] }); ctx.restore(); tag(ctx, '8. MINUTE', 540, 1440, 1, S5, S0, 50); };
// 48.11–50.62: "Und dann…" silence — then the downpour
SC.DOWNPOUR = (ctx, lt, t) => { stadium(ctx, lt, 980, .2); const k = ss(seg(t, HIT.downpour - .3, HIT.downpour + .6)); ctx.save(); ctx.globalAlpha = .45 * k; ctx.fillStyle = '#4a5258'; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.save(); kenburns(ctx, lt, 2.5, 1.12, 1.0, 540, 600); person(ctx, { ...FRITZ, x: 540, y: feet(1.7, 860), s: 1.7, face: k > .5 ? 'smile' : 'neutral', look: [0, -1], ...P.cheer(k * .8) }); ctx.restore();
  rain(ctx, lt, k * 1.4, 6); puddleSplash(ctx, lt, 1450, k); };
// 50.62–55.40: heavy pitch; Adi Dassler screws longer studs under the boots
SC.STUDS = (ctx, lt, t) => { ctx.fillStyle = '#a89a80'; ctx.fillRect(-80, -80, W + 160, H + 160); ctx.save(); kenburns(ctx, lt, 4.8, 1.0, 1.08, 540, 700);
  if (t < HIT.studs - .3) { shape(ctx, rect(-80, 0, W + 160, H), { fill: MUD, line: 0, seed: 770, grain: .5 }); for (let i = 0; i < 9; i++) shape(ctx, ellipse(120 + i * 110, 700 + (i % 3) * 120, 50, 22, 12), { fill: '#5a4026', line: 2, seed: 771 + i, grain: .4 });
    boot(ctx, 540, 780 + Math.sin(lt * 4) * 20, 1.2, -.08); }
  else { person(ctx, { ...DASSLER, x: 300, y: feet(1.3, 560), s: 1.3, face: 'neutral', look: [1, .5], armF: { a1: .4, a2: .2 + .15 * Math.sin(lt * 8) }, handF: 'grip' });
    ctx.save(); ctx.translate(700, 760); ctx.rotate(Math.PI); boot(ctx, 0, 0, 1.0, 0); ctx.restore(); const k = ss(seg(t, HIT.studs, HIT.studs + 1.2));
    for (let i = 0; i < 4; i++) stud(ctx, 520 + i * 100, 770, lerp(40, 90, i === 2 ? k : 1), (i === 2 ? lt * 3 : 0) * .02); }
  ctx.restore(); tag(ctx, 'Adi Dassler', 540, 1400, ss(seg(t, HIT.studs - .2, HIT.studs + .2)), S5, S0, 50); rain(ctx, lt, .6, 7); };
// 55.40–56.67: equaliser — 2:2
SC.EQUAL = (ctx, lt, t) => { stadium(ctx, lt, 1000, 1); ctx.save(); kenburns(ctx, lt, 1.2, 1.12, 1.0, 540, 600); scoreboard(ctx, 540, 520, 2, 2, 1, seg(t, HIT.equal, HIT.equal + .4)); ctx.restore(); rain(ctx, lt, .8, 8); tag(ctx, '18. MINUTE', 540, 1440, 1, S5, S0, 50); };
// 56.67–60.04: the 84th minute — Helmut Rahn shoots
SC.RAHN = (ctx, lt, t) => { stadium(ctx, lt, 920, 1); ctx.save(); kenburns(ctx, lt, 3.3, 1.0, 1.1, 540, 900); goal(ctx, 540, 1180, 640, 260, seg(t, HIT.shot + .4, HIT.shot + 1.2));
  const k = ss(seg(t, HIT.shot, HIT.shot + .45)); person(ctx, { ...RAHN, x: 300, y: feet(1.25, 740), s: 1.25, face: 'angry', look: [1, -.4], walk: t < HIT.shot ? lt * 1.8 : .25, dir: 1 });
  ball(ctx, lerp(470, 680, k), lerp(1640, 1060, k), lerp(70, 30, k), lt * 9); ctx.restore(); rain(ctx, lt, .9, 9);
  tag(ctx, 'Helmut Rahn', 540, 300, ss(seg(t, SEC.RAHN.t0 + 2.3, SEC.RAHN.t0 + 2.6)), S5, S0, 50); label(ctx, "84'", 880, 440, 120, S0, 0, 'Bebas'); };
// 60.04–62.74: 3:2 — world champions, the cup raised in the rain
SC.WIN = (ctx, lt, t) => { stadium(ctx, lt, 1000, 1.5); ctx.save(); kenburns(ctx, lt, 2.7, 1.0, 1.08, 540, 700);
  if (t < HIT.win) scoreboard(ctx, 540, 600, 3, 2, 1, seg(t, HIT.three, HIT.three + .4));
  else { [[220, TEAMMATE], [860, RAHN]].forEach(([x, o]) => person(ctx, { ...o, x, y: feet(1.2, 790), s: 1.2, face: 'laugh', ...P.cheer(1) }));
    person(ctx, { ...FRITZ, x: 540, y: feet(1.45, 820), s: 1.45, face: 'laugh', ...P.cheer(1) }); trophy(ctx, 540, 560, .7, 1); }
  ctx.restore(); rain(ctx, lt, .8, 10); stamp(ctx, 540, 1450, 'WELTMEISTER', seg(t, HIT.win + .5, HIT.win + 1), -.08, 120, GOLDT); };
// 62.74–66.12: "Fritz-Walter-Wetter" — umbrellas, today
SC.WETTER = (ctx, lt, t) => { sky(ctx, '#7f888c', '#c8ccc6'); ctx.save(); kenburns(ctx, lt, 3.4, 1.0, 1.06, 540, 800);
  for (let i = 0; i < 5; i++) { const x = 120 + i * 210, y = 760 + (i % 2) * 90; shape(ctx, spline([[x - 150, y], [x - 110, y - 90], [x, y - 120], [x + 110, y - 90], [x + 150, y]], true, 6), { fill: [BLK, HRED, '#3a4a5a', GOLDT, BLK][i], line: 5, seed: 780 + i, grain: .25 }); ink(ctx, [[x, y], [x, y + 330]], 6, { seed: 785, taper: false, color: S0 }); }
  ctx.restore(); rain(ctx, lt, 1, 11); tag(ctx, 'FRITZ-WALTER-WETTER', 540, 1420, ss(seg(t, HIT.wetter, HIT.wetter + .4)), S5, S0, 48); };
// 66.12–71.10: the twist — a Hungarian saved him; nine years later he beat Hungary
SC.SAVED = (ctx, lt, t) => { wallbg(ctx); ctx.save(); kenburns(ctx, lt, 5, 1.0, 1.05, 540, 600); const k = ss(seg(t, HIT.final, HIT.final + .6));
  person(ctx, { ...GUARDH, x: 280, y: feet(1.2, 600), s: 1.2, face: 'neutral', look: [1, 0] });
  person(ctx, { ...(k > .5 ? FRITZ : FRITZ_P), x: 800, y: feet(1.2, 600), s: 1.2, face: k > .5 ? 'smile' : 'neutral', look: [-1, 0], ...(k > .5 ? P.cheer(1) : {}) });
  ctx.restore(); label(ctx, '1945', 280, 1380, 90, S0, 0, 'Bebas'); label(ctx, k > .5 ? '1954' : '?', 800, 1380, 90, k > .5 ? HREDD : S0, 0, 'Bebas');
  ink(ctx, [[420, 1380], [660, 1380]], 6, { seed: 790, taper: false, color: S0 }); };
// 71.10–77: signature — Fritz in the rain waves: follow me
SC.SIGN = (ctx, lt, t) => { stadium(ctx, lt, 960, .6); ctx.save(); kenburns(ctx, lt, 5.9, 1.0, 1.08, 540, 700);
  person(ctx, { ...FRITZ, x: 540, y: feet(1.6, 760), s: 1.6, face: 'smile', look: [0, 0], ...P.wave(ss(lt / .6)) }); ball(ctx, 760, 1700, 70, 0); ctx.restore(); rain(ctx, lt, .7, 12);
  tag(ctx, '+ FOLG MIR', 540, 1440, ss(seg(t, SEC.SIGN.t0 + .7, SEC.SIGN.t0 + 1.1)), GOLDT, S0, 56); };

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
const SERIES = 'UNGLAUBLICHE ZUFÄLLE', FOLGE = 'FOLGE 2';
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
