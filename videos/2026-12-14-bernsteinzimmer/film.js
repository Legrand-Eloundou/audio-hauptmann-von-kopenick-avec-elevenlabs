// Das Ampelmännchen — warm cinematic colour, full 9:16 frame (no black band). Karaoke captions centred (y≈1130).
import { PAL, setClock, shape, plane, ink, rays, ellipse, rect, rrect, spline, move, xform, star, sparkle, text, fit, measure,
  paperFinish, kidney, boomerang, clamp, lerp, seg, ss, eo, back, TAU, hash, starPts } from './engine/toon.js';
import { drawHand } from './engine/chars.js';
import { SEC, HIT, DUR as D, secAt } from './timeline.js';
import { CARDS } from './words.js';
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
  });
  else shape(ctx, [[-60, -300], [60, -300], [82, -8], [-82, -8]], { fill: coat, line: 4, seed: 12, grain: .3, shade: [{ pts: [[20, -300], [90, -300], [90, 0], [30, 0]], color: coatD, alpha: .45 }] });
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
  head(ctx, o, skin);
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
    else { shape(ctx, ellipse(ex, ey, 9, 11, 14), { fill: C.white, line: 2.4, seed: 65, grain: 0, off: [0, 0] }); shape(ctx, ellipse(ex + lk[0] * 3, ey + 2, 4.6, 5.5, 10), { fill: C.ink, line: 0, grain: 0, off: [0, 0] }); }
    const by = f === 'sad' ? [[ex - 11 * d, ey - 16], [ex + 11 * d, ey - 24]] : f === 'angry' ? [[ex - 12 * d, ey - 22], [ex + 10 * d, ey - 14]] : f === 'surprised' ? [[ex - 10, ey - 24], [ex + 10, ey - 26]] : [[ex - 11, ey - 18], [ex + 11, ey - 19]];
    ink(ctx, by, 4.4, { seed: 66, taper: false });
  }
  ink(ctx, spline([[3, -486], [-8, -458], [6, -454]], false, 4), 3.6, { seed: 67 });               // nose
  for (const d of [-1, 1]) { ctx.save(); ctx.globalAlpha = .35; ctx.fillStyle = C.coralL; ctx.beginPath(); ctx.ellipse(d * 32, -458, 11, 7, 0, 0, TAU); ctx.fill(); ctx.restore(); }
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

// ================================================================ sepia sets + the amber (the ONE vivid colour)
const S0 = '#160d07', S1 = '#2e1f12', S2 = '#5a3f26', S3 = '#8c6a46', S4 = '#c9ab82', S5 = '#e9dcc0', AMB = '#F2A53A', AMBL = '#FFD27A', AMBD = '#B8641A', SKIN = '#d8b48e';
function glowBurst(ctx, x, y, r, col, a = 1) { ctx.save(); const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }
function sky(ctx, top = S0, bot = S2) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(-60, -60, W + 120, H + 120); }
function wallBg(ctx, col, colD) { ctx.fillStyle = col; ctx.fillRect(-60, -60, W + 120, H + 120); for (let i = 0; i < 9; i++) plane(ctx, rect(-60 + i * 140, -60, 70, H + 120), colD, { alpha: .25, grain: .2 }); }
function stoneWall(ctx, col = S1, colL = S2) { ctx.fillStyle = col; ctx.fillRect(-60, -60, W + 120, H + 120); for (let r = 0; r < 22; r++) for (let c = 0; c < 6; c++) { const x = -60 + c * 220 + (r % 2) * 110, y = -60 + r * 96; plane(ctx, rrect(x + 6, y + 6, 208, 84, 10), colL, { alpha: .35 + hash(r, c) * .25, grain: .35 }); } }
function kenburns(ctx, lt, d, z0 = 1, z1 = 1.07, cx = 540, cy = 800) { const z = lerp(z0, z1, ss(lt / Math.max(d, .1))); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); }
function label(ctx, str, x, y, size = 48, col = C.ink, rot = 0, font = 'Slab', plateCol = null) { text(ctx, str, x, y, { font: `${size}px ${font}`, fill: col, plate: plateCol, align: 'center', base: 'middle', rot }); }
function tag(ctx, str, x, y, k = 1, bg = S5, fg = C.ink, size = 46) { if (k <= 0) return; const p = back(clamp(k)); ctx.save(); ctx.translate(x, y); ctx.scale(p, p); const w = measure(ctx, str, `${size}px Slab`) + 60;
  shape(ctx, rrect(-w / 2, -size * .85, w, size * 1.7, 18), { fill: bg, line: 5, seed: 340, grain: .12 }); label(ctx, str, 0, 4, size, fg, 0, 'Slab', null); ctx.restore(); }
function stamp(ctx, x, y, str, k, rot = -.12, size = 110, col = AMB) { if (k <= 0) return; const sc = 1 + 1.4 * (1 - eo(k * 4)); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = clamp(k * 5);
  const w = measure(ctx, str, `${size}px Bebas`) + 70; ctx.lineWidth = 12; ctx.strokeStyle = col; ctx.strokeRect(-w / 2, -size * .62, w, size * 1.2); text(ctx, str, 0, size * .36, { font: `${size}px Bebas`, fill: col, align: 'center' }); ctx.restore(); }
function flames(ctx, x, base, w, h, t, seed = 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const u = i / 8, fx = x - w / 2 + u * w, fh = h * (.5 + .5 * hash(i, seed)) * (.8 + .2 * Math.sin(t * 9 + i * 1.7)), sw = Math.sin(t * 6 + i) * 20;
  const g = ctx.createLinearGradient(fx, base, fx, base - fh); g.addColorStop(0, 'rgba(255,170,60,.9)'); g.addColorStop(.6, 'rgba(230,90,30,.55)'); g.addColorStop(1, 'rgba(120,30,10,0)'); ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(fx - w / 12, base); ctx.quadraticCurveTo(fx - w / 14 + sw, base - fh * .5, fx + sw * 1.5, base - fh); ctx.quadraticCurveTo(fx + w / 14 + sw, base - fh * .5, fx + w / 12, base); ctx.fill(); } ctx.restore(); }
function embers(ctx, lt, n = 30, seed = 3) { for (let i = 0; i < n; i++) { const x = hash(i, seed) * W + Math.sin(lt * 2 + i) * 30, y = H - ((lt * (120 + hash(i, 9) * 160) + hash(i, 7) * H) % H); ctx.save(); ctx.globalAlpha = .7; ctx.fillStyle = i % 3 ? AMBL : '#ff7a3a'; ctx.beginPath(); ctx.arc(x, y, 3 + hash(i, 5) * 4, 0, TAU); ctx.fill(); ctx.restore(); } }
// one amber panel: gold frame + mosaic of amber pieces, glowing
function amberPanel(ctx, x, y, w, h, glow = 1, seed = 1) {
  if (glow > 0) glowBurst(ctx, x + w / 2, y + h / 2, Math.max(w, h) * .9, 'rgba(242,165,58,.55)', glow);
  shape(ctx, rrect(x - 14, y - 14, w + 28, h + 28, 10), { fill: '#c99a3a', line: 4, seed: 600 + seed, grain: .2 });
  const cols = [AMB, AMBD, AMBL, '#d9822b', '#f0b650', '#a85316']; const n = 5, m = Math.round(n * h / w);
  for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) { const cx = x + (c + .5) * w / n + (hash(r, c, seed) - .5) * 8, cy = y + (r + .5) * h / m + (hash(c, r, seed) - .5) * 8;
    ctx.save(); ctx.fillStyle = cols[Math.floor(hash(r * 7 + c, seed) * cols.length)]; ctx.beginPath(); const k = 5 + Math.floor(hash(r, c) * 3);
    for (let j = 0; j < k; j++) { const a = j / k * TAU + hash(j, r, c), rr = (w / n) * (.5 + .12 * hash(j, c, r)); ctx.lineTo(cx + Math.cos(a) * rr * .62, cy + Math.sin(a) * rr * .62 * (h / m) / (w / n)); } ctx.closePath(); ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.globalAlpha = .25; ctx.fillStyle = '#fff6d0'; ctx.fillRect(x, y, w * .15, h); ctx.restore();
  shape(ctx, ellipse(x + w / 2, y + h / 2, w * .22, h * .16, 30), { fill: '#e8c46a', line: 3, seed: 610 + seed, grain: .1 });
  shape(ctx, ellipse(x + w / 2, y + h / 2, w * .15, h * .1, 30), { fill: S2, line: 0, seed: 611 + seed, grain: .3 });
}
function crate(ctx, x, base, w, h, open = 0, seed = 1) { shape(ctx, rect(x - w / 2, base - h, w, h), { fill: S3, line: 4, seed: 620 + seed, grain: .4 });
  for (let i = 1; i < 4; i++) ink(ctx, [[x - w / 2, base - h * i / 4], [x + w / 2, base - h * i / 4]], 3, { color: S2, seed: 621 + i + seed, taper: false });
  label(ctx, 'KÖNIGSBERG', x, base - h / 2, Math.min(36, w / 7), S1, 0, 'Slab');
  if (open > 0) { glowBurst(ctx, x, base - h, w, 'rgba(255,190,80,.8)', open); ctx.save(); ctx.translate(x - w / 2, base - h); ctx.rotate(-open * .9); shape(ctx, rect(0, -22, w, 22), { fill: S3, line: 4, seed: 625 + seed, grain: .4 }); ctx.restore();
    amberPanel(ctx, x - w * .35, base - h - 40 * open, w * .7, 40 * open + 10, 0, seed); } }
function castle(ctx, base, col = S1, s = 1, cx = 540) { const P = (x, y, w, h) => shape(ctx, rect(cx + x * s, base - (y + h) * s, w * s, h * s), { fill: col, line: 0, seed: 630, grain: .3 });
  P(-480, 0, 960, 300); P(-120, 0, 240, 620); P(-60, 620, 120, 120); P(-400, 300, 100, 160); P(300, 300, 100, 160); shape(ctx, [[cx - 70 * s, base - 740 * s], [cx + 70 * s, base - 740 * s], [cx, base - 880 * s]], { fill: col, line: 0, seed: 631, grain: .3 });
  for (let i = 0; i < 8; i++) P(-470 + i * 125, 300, 50, 40); }
function bomb(ctx, x, y, s) { shape(ctx, ellipse(x, y, 26 * s, 60 * s, 20), { fill: S1, line: 3, seed: 640, grain: .2 }); shape(ctx, [[x - 26 * s, y - 50 * s], [x + 26 * s, y - 50 * s], [x, y - 90 * s]], { fill: S1, line: 3, seed: 641, grain: .2 }); }
function question(ctx, x, y, s, a = 1) { ctx.save(); ctx.globalAlpha = a; label(ctx, '?', x, y, 220 * s, AMB, 0, 'Bebas'); ctx.restore(); }
// cast (sepia costumes; the amber is the only vivid colour)
const ROHDE = { coat: S2, coatD: S1, legs: S0, hair: '#3a2a1c', glasses: true, tie: S4, collar: 'white', skin: SKIN, long: true, hat: 'bowler', capCol: S1 };
const ROHDE_NOHAT = { ...ROHDE, hat: null };
const KING = { coat: '#4a3a5a', coatD: '#2e2438', legs: S0, hair: S5, hat: 'tricorn', sash: AMB, skin: SKIN, long: true };
const TSAR = { coat: '#3a4a3a', coatD: '#24301f', legs: S0, hair: S1, hat: 'crown', beard: 'walrus', beardCol: S1, sash: AMBD, skin: SKIN, long: true };
const SOLDIER = { coat: '#4a4a3a', coatD: '#2e2e24', legs: '#2e2e24', hat: 'helmet', belt: S0, skin: SKIN };
const SOVIET = { coat: '#5a5040', coatD: '#3a3428', legs: S0, hat: 'cap', capCol: '#3a3428', belt: S0, skin: SKIN, long: true };
const VISITORS = [{ coat: S3, legs: S0, hat: 'bowler', capCol: S1, skin: SKIN }, { coat: '#6a4a3a', legs: S1, hair: S5, skin: SKIN, long: true }, { coat: S2, legs: S0, hat: 'cap', capCol: S1, skin: SKIN }];
const lantern = (ctx, [x, y]) => { ink(ctx, [[x, y], [x, y + 40]], 4, { seed: 650, taper: false }); shape(ctx, rrect(x - 26, y + 40, 52, 70, 8), { fill: AMBL, line: 4, seed: 651, grain: .1 }); glowBurst(ctx, x, y + 75, 260, 'rgba(255,200,110,.7)', .9 + .1 * Math.sin(CLOCK * 13)); };

const SC = {};
SC.HOOK = (ctx, lt, t) => { stoneWall(ctx); ctx.save(); kenburns(ctx, lt, 5, 1.0, 1.12, 540, 760);
  [[650, 1560, 0], [930, 1560, 1], [790, 1330, 2]].forEach(([cx, cb, i]) => crate(ctx, cx, cb, 260, 220, i === 1 ? .6 + .1 * Math.sin(t * 3) : 0, i));
  const sh = Math.sin(t * 25) * 4 * (t > 1.2 && t < 1.8 ? 1 : 0);
  person(ctx, { ...ROHDE, x: 330 + lt * 14 + sh, y: 1700, s: 1.55, face: 'surprised', look: [.7, -.2], walk: lt * .8, armF: { a1: .1, a2: -.4 }, handF: 'grip', prop: lantern });
  ctx.restore(); for (let i = 0; i < 18; i++) { const x = hash(i, 4) * W, y = (lt * 200 + hash(i, 6) * H) % H; ctx.save(); ctx.globalAlpha = .5; ctx.fillStyle = S4; ctx.fillRect(x, y, 3, 3); ctx.restore(); }
  if (t > 1.2 && t < 2) glowBurst(ctx, 540, 200, 900, 'rgba(255,140,60,.25)', 1 - seg(t, 1.2, 2)); };
SC.GRAVE = (ctx, lt, t) => { sky(ctx, '#2a1d12', '#6a4a2c'); plane(ctx, rect(-60, 1400, W + 120, 600), S1); ctx.save(); kenburns(ctx, lt, 2.5, 1.04, 1.12, 540, 900);
  const k = back(seg(t, HIT.grave - .2, HIT.grave + .3)); ctx.save(); ctx.translate(540, 960); ctx.scale(1, k);
  shape(ctx, rrect(-200, -560, 400, 560, 120), { fill: S3, line: 6, seed: 660, grain: .45 }); label(ctx, 'A. ROHDE', 0, -380, 64, S1, 0, 'Slab'); label(ctx, '† 1945', 0, -290, 56, S1, 0, 'Slab'); ctx.restore();
  glowBurst(ctx, 540, 1500, 160, 'rgba(255,190,80,.8)', .7 + .3 * Math.sin(t * 4)); shape(ctx, ellipse(540, 1500, 40, 30, 20), { fill: AMB, line: 3, seed: 661, grain: .1 }); ctx.restore(); };
SC.CARD1 = (ctx, lt, t) => { sky(ctx, '#3a1a0c', '#9a5a2a'); ctx.save(); kenburns(ctx, lt, 2.8, 1.0, 1.06, 540, 900); castle(ctx, 1500, S0, .9); flames(ctx, 540, 1500, 1100, 380, t, 2); ctx.restore(); embers(ctx, lt);
  const p = back(seg(t, HIT.card1, HIT.card1 + .4)); ctx.save(); ctx.translate(540, 470); ctx.scale(p, p); text(ctx, 'Königsberg', 0, 0, { font: '130px Oleo', fill: S5, plate: S0, align: 'center', base: 'middle' });
  text(ctx, '1945', 0, 150, { font: '140px Bebas', fill: AMB, align: 'center', base: 'middle' }); ctx.restore(); };
SC.ROHDE = (ctx, lt, t) => { wallBg(ctx, S2, S1); ctx.save(); kenburns(ctx, lt, 3.3, 1.0, 1.08, 540, 700);
  shape(ctx, rrect(620, 230, 340, 440, 16), { fill: '#c99a3a', line: 5, seed: 670, grain: .2 }); shape(ctx, rect(645, 255, 290, 390), { fill: S1, line: 0, seed: 671, grain: .4 }); castle(ctx, 640, S3, .28, 790);
  person(ctx, { ...ROHDE_NOHAT, x: 380, y: 1800, s: 1.75, face: 'neutral', look: [.5, 0], armF: { a1: .9, a2: .2 }, handF: 'grip' }); ctx.restore();
  tag(ctx, 'Alfred Rohde', 540, 1380, seg(t, SEC.ROHDE.t0 + .1, SEC.ROHDE.t0 + .5), AMB, C.ink, 62); tag(ctx, 'Direktor der Kunstsammlungen', 540, 1492, seg(t, SEC.ROHDE.t0 + .5, SEC.ROHDE.t0 + .9), S5, C.ink, 40); };
SC.CELLAR = (ctx, lt, t) => { stoneWall(ctx, S0, S1); ctx.save(); kenburns(ctx, lt, 3.2, 1.0, 1.1, 540, 820); const k = ss(seg(t, HIT.cellar - .3, HIT.cellar + .5));
  crate(ctx, 260, 1500, 300, 260, 0, 1); crate(ctx, 820, 1500, 300, 260, 0, 2); crate(ctx, 540, 1640, 380, 300, k, 3); ctx.restore(); };
SC.ROOM = (ctx, lt, t) => { wallBg(ctx, S1, S0); ctx.save(); kenburns(ctx, lt, 4.8, 1.0, 1.1, 540, 760); const k = seg(t, HIT.room, HIT.room + 1.2);
  for (let i = 0; i < 3; i++) { const kk = clamp(k * 3 - i); if (kk > 0) { ctx.save(); ctx.globalAlpha = kk; amberPanel(ctx, 70 + i * 330, 260, 280, 620, kk, i + 1); ctx.restore(); } }
  for (let i = 0; i < 3; i++) shape(ctx, rect(70 + i * 330, 1300, 280, 300), { fill: S2, line: 4, seed: 680 + i, grain: .4 });
  // chandelier
  ink(ctx, [[540, -60], [540, 120]], 5, { seed: 685, color: '#c99a3a', taper: false }); for (let j = 0; j < 7; j++) { const a = j / 6 * Math.PI; glowBurst(ctx, 540 + Math.cos(a) * 160, 140 + Math.sin(a) * 40, 60, 'rgba(255,210,120,.9)'); }
  ctx.restore(); if (t > HIT.tons) label(ctx, '6 TONNEN BERNSTEIN', 540, 1420, 96, AMB, -.02, 'Bebas', S0); };
SC.WONDER = (ctx, lt, t) => { wallBg(ctx, S0, S1); rays(ctx, 540, 620, 30, 1100, '#5a3a18', { rot: lt * .1, alpha: .8 }); ctx.save(); kenburns(ctx, lt, 2.5, 1.0, 1.08, 540, 620);
  amberPanel(ctx, 290, 260, 500, 700, 1, 7); ctx.restore(); const k = seg(t, HIT.wonder, HIT.wonder + .4); if (k > 0) { ctx.save(); ctx.translate(540, 1420); ctx.scale(back(k), back(k)); label(ctx, 'DAS 8. WELTWUNDER', 0, 0, 104, S5, -.03, 'Bebas', S0); ctx.restore(); }
  for (let i = 0; i < 5; i++) sparkle(ctx, 300 + i * 120, 220 + Math.sin(lt * 3 + i) * 60, 30, { fill: AMBL }); };
SC.GIFT = (ctx, lt, t) => { wallBg(ctx, '#4a3424', '#3a2818'); ctx.save(); kenburns(ctx, lt, 4, 1.0, 1.06, 540, 800); const k = ss(seg(t, SEC.GIFT.t0 + .2, HIT.gift));
  person(ctx, { ...KING, x: 280, y: 1800, s: 1.6, face: 'smile', look: [.8, 0], armF: { a1: lerp(1.4, .3, k), a2: lerp(1.5, -.1, k) }, handF: 'open' });
  person(ctx, { ...TSAR, x: 800, y: 1800, s: 1.7, face: k > .9 ? 'laugh' : 'surprised', look: [-.8, 0] });
  amberPanel(ctx, lerp(340, 470, k), lerp(980, 860, k), 140, 180, .8, 9); ctx.restore();
  label(ctx, '1716', 540, 260, 160, AMB, -.03, 'Bebas'); tag(ctx, 'Preußen → Zar Peter der Große', 540, 1440, seg(t, HIT.gift, HIT.gift + .4), S5, C.ink, 40); };
SC.SOLDIERS = (ctx, lt, t) => { wallBg(ctx, S1, S0); ctx.save(); kenburns(ctx, lt, 3, 1.0, 1.08, 540, 800);
  for (let i = 0; i < 3; i++) { ctx.save(); const tilt = i === 1 ? ss(seg(t, HIT.soldiers + .6, HIT.soldiers + 1.6)) * .3 : 0; ctx.translate(70 + i * 330 + 140, 880); ctx.rotate(tilt); amberPanel(ctx, -140, -620, 280, 620, .5, i + 11); ctx.restore(); }
  for (let i = 0; i < 3; i++) person(ctx, { ...SOLDIER, x: 200 + i * 340, y: 1860, s: 1.45, face: 'angry', look: [0, -.6], armF: { a1: -.9 + .2 * Math.sin(lt * 6 + i), a2: -1.3 }, handF: 'grip', armB: { a1: Math.PI + .9, a2: Math.PI + 1.3 - TAU }, handB: 'grip' }); ctx.restore();
  label(ctx, '1941', 540, 260, 160, S5, -.03, 'Bebas'); };
SC.TRUCK = (ctx, lt, t) => { sky(ctx, '#3a2a1a', '#8a6a46'); plane(ctx, rect(-60, 1350, W + 120, 700), S1); ctx.save(); kenburns(ctx, lt, 5, 1.0, 1.05, 540, 1000);
  const x = lerp(-200, 1300, seg(t, HIT.crates, SEC.TRUCK.t1 + .5)); shape(ctx, rrect(x - 380, 1050, 560, 300, 14), { fill: '#4a4a3a', line: 5, seed: 690, grain: .3 }); shape(ctx, rrect(x + 180, 1130, 200, 220, 20), { fill: '#3a3a2e', line: 5, seed: 691, grain: .3 });
  for (let i = 0; i < 3; i++) crate(ctx, x - 300 + i * 170, 1050, 150, 130, 0, i + 20); for (const d of [-260, 80, 300]) shape(ctx, ellipse(x + d, 1360, 60, 60, 20), { fill: S0, line: 0, grain: 0, off: [0, 0] }); ctx.restore();
  // the 36 hours clock
  const k = seg(t, HIT.clock, HIT.clock + .3); if (k > 0) { ctx.save(); ctx.translate(540, 520); ctx.scale(back(k), back(k)); shape(ctx, ellipse(0, 0, 230, 230, 60), { fill: S5, line: 8, seed: 692, grain: .15 });
    const a = (t - HIT.clock) * 8; ink(ctx, [[0, 0], [Math.cos(a) * 170, Math.sin(a) * 170]], 10, { seed: 693, taper: false }); ink(ctx, [[0, 0], [Math.cos(a / 12) * 110, Math.sin(a / 12) * 110]], 14, { seed: 694, taper: false });
    label(ctx, '36 STUNDEN', 0, 330, 110, AMB, 0, 'Bebas', S0); ctx.restore(); } };
SC.ROHDE2 = (ctx, lt, t) => { wallBg(ctx, S2, S1); ctx.save(); kenburns(ctx, lt, 1.2, 1.05, 1.12, 540, 800); glowBurst(ctx, 600, 700, 500, 'rgba(242,165,58,.5)');
  person(ctx, { ...ROHDE_NOHAT, x: 540, y: 1900, s: 2.1, face: 'smile', look: [0, -.4] }); ctx.restore(); };
SC.SHOW = (ctx, lt, t) => { wallBg(ctx, S1, S0); ctx.save(); kenburns(ctx, lt, 3.8, 1.0, 1.06, 540, 700); for (let i = 0; i < 3; i++) amberPanel(ctx, 70 + i * 330, 240, 280, 600, 1, i + 30);
  for (let i = 0; i < 3; i++) person(ctx, { ...VISITORS[i], x: 560 + i * 200, y: 1880, s: 1.25, face: 'surprised', look: [-.6, -.7] });
  person(ctx, { ...ROHDE_NOHAT, x: 220, y: 1860, s: 1.5, face: 'smile', look: [.6, -.3], ...P.point }); ctx.restore(); };
SC.WAR = (ctx, lt, t) => { sky(ctx, '#1a120a', '#5a2a14'); ctx.save(); kenburns(ctx, lt, 3.8, 1.0, 1.06, 540, 900); castle(ctx, 1500, S0, .9);
  for (const [h, x] of [[HIT.bomb1, 380], [HIT.bomb2, 720]]) { const k = seg(t, h - 1.2, h); if (k < 1) bomb(ctx, x, lerp(-100, 1100, k * k), 1.3); else { const e = seg(t, h, h + .8); glowBurst(ctx, x, 1150, 500 * e + 100, 'rgba(255,150,60,.9)', 1 - e * .5); } }
  ctx.restore(); for (let i = 0; i < 3; i++) { const x = ((lt * 300 + i * 400) % 1400) - 200; shape(ctx, [[x, 300 + i * 80], [x + 160, 290 + i * 80], [x + 180, 300 + i * 80], [x + 20, 312 + i * 80]], { fill: S0, line: 0, seed: 700 + i, grain: .2 }); shape(ctx, [[x + 70, 300 + i * 80], [x + 100, 250 + i * 80], [x + 110, 300 + i * 80]], { fill: S0, line: 0, seed: 703 + i, grain: .2 }); }
  if (t > 43.85) tag(ctx, 'Die Rote Armee', 540, 1440, seg(t, 43.85, 44.2), S5, C.ink, 54); };
SC.FIRE = (ctx, lt, t) => { sky(ctx, '#3a120a', '#c06a2a'); ctx.save(); kenburns(ctx, lt, 1.6, 1.0, 1.1, 540, 900); castle(ctx, 1600, S0, 1.0); flames(ctx, 540, 1600, 1200, 900, t, 5); ctx.restore(); embers(ctx, lt, 50, 8); };
SC.STAY = (ctx, lt, t) => { sky(ctx, '#2a1d12', '#5a3a22'); castle(ctx, 1300, S1, .6); flames(ctx, 540, 1300, 700, 200, t, 9); ctx.save(); kenburns(ctx, lt, 1.7, 1.0, 1.06, 540, 900); for (let i = 0; i < 8; i++) shape(ctx, rect(-60 + i * 150, 1500 - hash(i, 2) * 200, 140, 600), { fill: S0, line: 0, seed: 710 + i, grain: .3 });
  person(ctx, { ...ROHDE, x: 540, y: 1720, s: 1.6, face: 'sad', look: [0, .2] }); ctx.restore(); };
SC.SOVIET = (ctx, lt, t) => { wallBg(ctx, S2, S1); ctx.save(); kenburns(ctx, lt, 2.3, 1.0, 1.08, 540, 800); shape(ctx, rect(100, 1300, 880, 60), { fill: S1, line: 4, seed: 720, grain: .3 });
  person(ctx, { ...SOVIET, x: 300, y: 1680, s: 1.5, face: 'angry', look: [.7, 0], armF: { a1: .1, a2: -.1 }, handF: 'point' }); person(ctx, { ...SOVIET, x: 780, y: 1680, s: 1.45, face: 'angry', look: [-.7, 0] });
  const k = seg(t, HIT.soviet, HIT.soviet + .4); if (k > 0) { ctx.save(); ctx.translate(540, 460); ctx.scale(back(k), back(k)); question(ctx, 0, 0, 1.6); ctx.restore(); amberPanel(ctx, 470, 180, 140, 160, .6 * k, 40); } ctx.restore(); };
SC.DEATH = (ctx, lt, t) => { wallBg(ctx, S1, S0); ctx.save(); kenburns(ctx, lt, 4, 1.0, 1.08, 540, 700);
  shape(ctx, rrect(160, 1560, 760, 70, 20), { fill: S3, line: 5, seed: 730, grain: .3 }); shape(ctx, rrect(160, 1420, 760, 150, 30), { fill: S5, line: 5, seed: 731, grain: .2 }); shape(ctx, ellipse(260, 1420, 90, 50, 20), { fill: S5, line: 4, seed: 732, grain: .1 });
  const a = 1 - seg(t, HIT.dead - .4, HIT.dead + .6); shape(ctx, rect(820, 760, 40, 200), { fill: S5, line: 4, seed: 733, grain: .1 }); if (a > 0) { glowBurst(ctx, 840, 730, 300 * a + 40, 'rgba(255,190,90,.8)', a); shape(ctx, ellipse(840, 735, 14, 26, 12), { fill: AMBL, line: 2, seed: 734, grain: 0, alpha: a }); }
  ctx.restore(); label(ctx, 'Dezember 1945', 540, 300, 96, S5, -.03, 'Slab', S0); };
SC.TYPHUS = (ctx, lt, t) => { wallBg(ctx, S1, S0); ctx.save(); kenburns(ctx, lt, 3.8, 1.0, 1.06, 540, 700); ctx.translate(540, 620); ctx.rotate(-.04); shape(ctx, rect(-330, -420, 660, 840), { fill: S5, line: 5, seed: 740, grain: .2 });
  label(ctx, 'TOTENSCHEIN', 0, -320, 70, S1, 0, 'Slab'); for (let i = 0; i < 6; i++) ink(ctx, [[-260, -200 + i * 60], [260 - hash(i, 3) * 140, -200 + i * 60]], 4, { color: S3, seed: 741 + i, taper: false }); ctx.restore();
  stamp(ctx, 540, 900, 'TYPHUS?', seg(t, HIT.typhus, HIT.typhus + .5), -.12, 150, AMB); };
SC.GONE = (ctx, lt, t) => { wallBg(ctx, S1, S0); ctx.save(); kenburns(ctx, lt, 3.8, 1.0, 1.08, 540, 700); const k = ss(seg(t, HIT.gone - .6, HIT.gone + .3));
  for (let i = 0; i < 3; i++) { ctx.save(); ctx.globalAlpha = 1 - k; amberPanel(ctx, 70 + i * 330, 260, 280, 620, 1 - k, i + 50); ctx.restore(); shape(ctx, rect(70 + i * 330, 260, 280, 620), { fill: null, line: 5, seed: 750 + i, alpha: k, lineColor: S3 }); }
  ctx.restore(); stamp(ctx, 540, 1420, 'VERSCHWUNDEN', seg(t, HIT.gone, HIT.gone + .5), -.08, 130, AMB); };
SC.DIVER = (ctx, lt, t) => { sky(ctx, '#0e1a1c', '#24383a'); for (let i = 0; i < 12; i++) { ctx.save(); ctx.globalAlpha = .15; ctx.fillStyle = S4; ctx.fillRect(100 + i * 80 + Math.sin(lt + i) * 30, 0, 18, H); ctx.restore(); }
  ctx.save(); kenburns(ctx, lt, 1.6, 1.0, 1.08, 540, 900); shape(ctx, [[100, 1700], [900, 1640], [980, 1500], [160, 1560]], { fill: S1, line: 5, seed: 760, grain: .4 });
  const dx = 700 - lt * 60; shape(ctx, ellipse(dx, 700, 150, 60, 30), { fill: S3, line: 5, seed: 761, grain: .3 }); shape(ctx, ellipse(dx - 160, 700, 60, 60, 24), { fill: S3, line: 5, seed: 762, grain: .3 }); shape(ctx, ellipse(dx - 160, 700, 36, 36, 20), { fill: '#9fb8b8', line: 3, seed: 763, grain: .1 });
  glowBurst(ctx, dx - 260, 720, 220, 'rgba(255,210,140,.6)'); for (let i = 0; i < 6; i++) shape(ctx, ellipse(dx - 160 + Math.sin(i) * 10, 620 - ((lt * 200 + i * 60) % 500), 10 + i, 10 + i, 12), { fill: null, line: 3, seed: 764 + i, lineColor: S4 }); ctx.restore();
  tag(ctx, 'Ostsee', 540, 1440, seg(t, HIT.diver, HIT.diver + .3), S5, C.ink, 54); };
SC.MINE = (ctx, lt, t) => { stoneWall(ctx, S0, S1); ctx.save(); kenburns(ctx, lt, 2.5, 1.0, 1.08, 540, 900); for (const x of [150, 930]) shape(ctx, rect(x - 30, 200, 60, 1700), { fill: S2, line: 4, seed: 770, grain: .4 }); shape(ctx, rect(100, 200, 880, 60), { fill: S2, line: 4, seed: 771, grain: .4 });
  const sw = Math.sin(lt * 7) * .5; person(ctx, { ...VISITORS[2], x: 540, y: 1720, s: 1.6, face: 'angry', look: [.3, .5], armF: { a1: -.6 + sw, a2: -1.0 + sw }, handF: 'grip', armB: { a1: Math.PI + .7 - sw, a2: Math.PI + 1.0 - TAU - sw }, handB: 'grip' });
  glowBurst(ctx, 540, 600, 300, 'rgba(255,200,110,.6)'); ctx.restore(); tag(ctx, 'Bergwerke', 540, 1440, seg(t, HIT.mine, HIT.mine + .3), S5, C.ink, 54); };
SC.NONE = (ctx, lt, t) => { wallBg(ctx, S1, S0); ctx.save(); kenburns(ctx, lt, 1.7, 1.0, 1.06, 540, 700); crate(ctx, 540, 1000, 520, 420, 0, 60); ctx.restore(); stamp(ctx, 540, 1430, 'LEER', seg(t, HIT.none, HIT.none + .5), -.1, 170, AMB); };
SC.QUESTION = (ctx, lt, t) => { wallBg(ctx, S0, S1); ctx.save(); kenburns(ctx, lt, 4.2, 1.0, 1.05, 540, 600);
  const K = [HIT.q1, HIT.q2, HIT.q3].map(h => back(seg(t, h, h + .35))); const X = [200, 540, 880];
  if (K[0] > 0) { ctx.save(); ctx.translate(X[0], 560); ctx.scale(K[0], K[0]); flames(ctx, 0, 120, 260, 300, t, 11); label(ctx, 'Feuer', 0, 220, 58, S5, 0, 'Slab'); ctx.restore(); }
  if (K[1] > 0) { ctx.save(); ctx.translate(X[1], 560); ctx.scale(K[1], K[1]); for (let i = 0; i < 3; i++) ink(ctx, [[-120, i * 40], [-60, i * 40 - 20], [0, i * 40], [60, i * 40 - 20], [120, i * 40]], 8, { color: '#8fb0b0', seed: 780 + i, taper: false }); label(ctx, 'Meer', 0, 220, 58, S5, 0, 'Slab'); ctx.restore(); }
  if (K[2] > 0) { ctx.save(); ctx.translate(X[2], 560); ctx.scale(K[2], K[2]); shape(ctx, [[-130, 120], [130, 120], [70, -60], [-70, -60]], { fill: S3, line: 5, seed: 785, grain: .4 }); shape(ctx, rect(-40, 20, 80, 60), { fill: AMB, line: 3, seed: 786, grain: .1 }); label(ctx, 'Erde', 0, 220, 58, S5, 0, 'Slab'); ctx.restore(); }
  ctx.restore(); question(ctx, 540, 1500, 1.3, .8 + .2 * Math.sin(t * 4)); };
SC.SIGN = (ctx, lt, t) => { stoneWall(ctx); ctx.save(); kenburns(ctx, lt, 5, 1.0, 1.08, 540, 760); crate(ctx, 760, 1560, 300, 260, .7 + .1 * Math.sin(t * 3), 70);
  person(ctx, { ...ROHDE, x: 330, y: 1700, s: 1.55, face: 'neutral', look: [.7, -.2], armF: { a1: .1, a2: -.4 }, handF: 'grip', prop: lantern }); ctx.restore();
  const k = seg(t, HIT.end - .3, HIT.end + .3); if (k > 0) { ctx.save(); ctx.globalAlpha = k; tag(ctx, 'Hättest du es gewusst?', 540, 1440, 1, AMB, C.ink, 56); ctx.restore(); } };

// ================================================================ frame
let CLOCK = 0;
export function renderFilm(g, t) {
  CLOCK = t; const tt = Math.floor(t * 12 + 1e-6) / 12; setClock(tt);
  const sec = secAt(t), lt = Math.max(0, t - sec.t0);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = NIGHT; g.fillRect(0, 0, W, H);
  g.save(); SC[sec.name](g, lt, t); g.restore();
  const since = t - sec.t0; if (since < .1 && sec.t0 > 0) { g.save(); g.fillStyle = [S5, AMB, S4][Math.round(sec.t0 * 7) % 3]; g.globalAlpha = .6 * (1 - since / .1); g.fillRect(0, 0, W, H); g.restore(); }
  grade(g, t);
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
const SERIES = 'RÄTSEL & GEHEIMNISSE', FOLGE = 'FOLGE 1';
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
  const a = Math.min(ss((t - c.t0) / .06), 1 - ss((t - (c.t1 - .06)) / .06));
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
