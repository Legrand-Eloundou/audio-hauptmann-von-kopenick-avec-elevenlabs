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

// ================================================================ the Ampelmännchen (unit height 100: hat top 0, feet 100)
function manPath(ctx, kind) {
  ctx.beginPath();
  if (kind === 'red') {
    ctx.rect(-13, 0, 26, 13); ctx.rect(-23, 11, 46, 5);                       // hat crown + brim
    ctx.moveTo(10, 25); ctx.arc(0, 25, 10, 0, TAU);                            // head
    ctx.moveTo(-15, 36); ctx.quadraticCurveTo(0, 32, 15, 36); ctx.lineTo(18, 70); ctx.quadraticCurveTo(0, 76, -18, 70); ctx.closePath();   // body
    ctx.rect(-42, 37, 84, 10);                                                 // arms wide
    ctx.rect(-14, 66, 11, 31); ctx.rect(3, 66, 11, 31);                         // legs
    ctx.rect(-17, 94, 14, 6); ctx.rect(3, 94, 14, 6);                           // feet
  } else if (kind === 'green') {
    ctx.rect(-12, 0, 22, 13); ctx.rect(-19, 11, 42, 5);
    ctx.moveTo(10, 26); ctx.arc(0, 26, 10, 0, TAU); ctx.moveTo(14, 27); ctx.arc(10, 27, 4, 0, TAU);   // head + nose
    ctx.ellipse(0, 52, 14, 18, 0, 0, TAU);
  } else if (kind === 'west') {                                               // the thin western figure, no hat
    ctx.moveTo(8, 12); ctx.arc(0, 12, 8, 0, TAU);
    ctx.rect(-6, 24, 12, 40);
  }
}
function manStrokes(ctx, kind, w) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const L = (pts, lw) => { ctx.lineWidth = lw; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };
  if (kind === 'green') { L([[4, 40], [24, 56]], 9); L([[-4, 40], [-23, 58]], 9); L([[4, 66], [14, 82], [24, 96]], 11); L([[-4, 66], [-12, 82], [-24, 96]], 11); L([[24, 96], [32, 96]], 7); L([[-24, 96], [-17, 97]], 7); }
  if (kind === 'west') { L([[-6, 28], [-18, 50]], 6); L([[6, 28], [18, 50]], 6); L([[-3, 62], [-14, 96]], 7); L([[3, 62], [14, 96]], 7); }
}
// draw one figure: x,y = centre of the figure, h = height in px, col = fill
function ampelMan(ctx, kind, x, y, h, col, glow = 1) {
  const s = h / 100; ctx.save(); ctx.translate(x, y - h / 2); ctx.scale(s, s);
  ctx.fillStyle = col; ctx.strokeStyle = col;
  if (glow > 0) { ctx.shadowColor = col; ctx.shadowBlur = 30 * glow / s * 1.4; }
  manPath(ctx, kind); ctx.fill(); manStrokes(ctx, kind);
  ctx.shadowBlur = 0; manPath(ctx, kind); ctx.fill(); manStrokes(ctx, kind);
  ctx.restore();
}
// a lens: dark disc with the figure lit (on 0..1)
function lens(ctx, cx, cy, r, kind, on, o = {}) {
  const col = kind === 'red' ? RED : GREEN, dim = kind === 'red' ? '#3a1210' : '#0f2b1c';
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fillStyle = LENS; ctx.fill(); ctx.lineWidth = r * .07; ctx.strokeStyle = '#3c403b'; ctx.stroke();
  if (on > 0) { const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, kind === 'red' ? 'rgba(255,80,60,.35)' : 'rgba(60,255,150,.3)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = on; ctx.fillStyle = g; ctx.fill(); ctx.globalAlpha = 1; }
  ctx.clip(); const fk = o.kind || kind;
  ampelMan(ctx, fk, cx + (fk === 'green' ? -r * .05 : 0), cy + r * .04, r * 1.45, dim, 0);
  if (on > 0) { ctx.globalAlpha = on; ampelMan(ctx, fk, cx + (fk === 'green' ? -r * .05 : 0), cy + r * .04, r * 1.45, fk === 'west' ? (kind === 'red' ? RED : GREEN) : col, 1); }
  ctx.restore();
  // visor
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r * 1.06, Math.PI * 1.05, Math.PI * 1.95); ctx.lineWidth = r * .16; ctx.strokeStyle = HOUSING; ctx.stroke(); ctx.restore();
}
// a full pedestrian light (two lenses) — state: 'red' | 'green' | 'off'
function ampel(ctx, cx, cy, s, state, o = {}) {
  const r = 120 * s, w = 300 * s, h = 600 * s;
  if (o.pole !== false) shape(ctx, rect(cx - 16 * s, cy + h / 2 - 10, 32 * s, 2000), { fill: '#3d4240', line: 3, seed: 300, grain: .2 });
  shape(ctx, rrect(cx - w / 2, cy - h / 2, w, h, 26 * s), { fill: HOUSING, line: 4, seed: 301, grain: .25, shade: [{ pts: rect(cx + w * .22, cy - h / 2, w * .3, h), color: '#1d1f1c', alpha: .6 }] });
  lens(ctx, cx, cy - h * .24, r, 'red', state === 'red' ? 1 : 0, { kind: o.west ? 'west' : 'red' });
  lens(ctx, cx, cy + h * .24, r, 'green', state === 'green' ? 1 : 0, { kind: o.west ? 'west' : 'green' });
}
function glowBurst(ctx, x, y, r, col, a = 1) { ctx.save(); const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = a; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }
function sky(ctx, top = NIGHT, bot = DUSK) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(-60, -60, W + 120, H + 120); }
function wallBg(ctx, col, colD) { ctx.fillStyle = col; ctx.fillRect(-60, -60, W + 120, H + 120); for (let i = 0; i < 9; i++) plane(ctx, rect(-60 + i * 140, -60, 70, H + 120), colD, { alpha: .25, grain: .2 }); }
function skyline(ctx, base, col = '#0c1426', lit = true, seed = 1) {
  let x = -60; let i = 0; while (x < W + 60) { const w = 110 + hash(i, seed) * 120, h = 260 + hash(i + 3, seed) * 420; shape(ctx, rect(x, base - h, w, h + 400), { fill: col, line: 0, seed: 320 + i, grain: .15 });
    if (lit) for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) if (hash(i * 9 + r, c + seed) > .55 && base - h + 40 + r * 60 < base - 30) { ctx.save(); ctx.fillStyle = hash(r, c, i) > .5 ? GOLDL : '#f3c56a'; ctx.globalAlpha = .75; ctx.fillRect(x + 18 + c * (w - 36) / 3, base - h + 40 + r * 60, (w - 60) / 3 * .6, 28); ctx.restore(); }
    x += w + 8; i++; }
}
function street(ctx, y0, col = '#2a2a33') { plane(ctx, rect(-60, y0, W + 120, H - y0 + 60), col); for (let i = 0; i < 7; i++) { const y = y0 + 60 + i * 80; plane(ctx, rect(80 + i * 40, y, 900 - i * 80, 34), '#e9e3d0', { alpha: .85 }); } }
function kenburns(ctx, lt, d, z0 = 1, z1 = 1.07, cx = 540, cy = 800) { const z = lerp(z0, z1, ss(lt / Math.max(d, .1))); ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); }
function label(ctx, str, x, y, size = 48, col = C.ink, rot = 0, font = 'Slab', plateCol = null) { text(ctx, str, x, y, { font: `${size}px ${font}`, fill: col, plate: plateCol, align: 'center', base: 'middle', rot }); }
function tag(ctx, str, x, y, k = 1, bg = PARCH, fg = C.ink, size = 46) { if (k <= 0) return; const p = back(clamp(k)); ctx.save(); ctx.translate(x, y); ctx.scale(p, p); const w = measure(ctx, str, `${size}px Slab`) + 60;
  shape(ctx, rrect(-w / 2, -size * .85, w, size * 1.7, 18), { fill: bg, line: 5, seed: 340, grain: .12 }); label(ctx, str, 0, 4, size, fg, 0, 'Slab', null); ctx.restore(); }
function stamp(ctx, x, y, str, k, rot = -.12, size = 110, col = RED) { if (k <= 0) return; const sc = 1 + 1.4 * (1 - eo(k * 4)); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = clamp(k * 5);
  const w = measure(ctx, str, `${size}px Bebas`) + 70; ctx.lineWidth = 12; ctx.strokeStyle = col; ctx.strokeRect(-w / 2, -size * .62, w, size * 1.2); text(ctx, str, 0, size * .36, { font: `${size}px Bebas`, fill: col, align: 'center' }); ctx.restore(); }
function heart(ctx, x, y, s, col = RED) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(0, 12); ctx.bezierCurveTo(-30, -8, -14, -34, 0, -16); ctx.bezierCurveTo(14, -34, 30, -8, 0, 12); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
function car(ctx, x, base, s, col, seed) { shape(ctx, rrect(x - 160 * s, base - 110 * s, 320 * s, 80 * s, 20 * s), { fill: col, line: 4, seed, grain: .2 }); shape(ctx, rrect(x - 100 * s, base - 170 * s, 190 * s, 70 * s, 18 * s), { fill: col, line: 4, seed: seed + 1, grain: .2 });
  shape(ctx, rrect(x - 84 * s, base - 160 * s, 74 * s, 52 * s, 8 * s), { fill: '#bcd6e6', line: 3, seed: seed + 2, grain: 0 }); shape(ctx, rrect(x + 2 * s, base - 160 * s, 74 * s, 52 * s, 8 * s), { fill: '#bcd6e6', line: 3, seed: seed + 3, grain: 0 });
  for (const d of [-1, 1]) shape(ctx, ellipse(x + d * 95 * s, base - 30 * s, 34 * s, 34 * s, 18), { fill: C.ink, line: 0, grain: 0, off: [0, 0] }); shape(ctx, ellipse(x + 150 * s, base - 80 * s, 12 * s, 10 * s, 10), { fill: GOLDL, line: 2, seed: seed + 4, grain: 0 }); }
function speed(ctx, x, y, n, col = '#ffffff') { for (let i = 0; i < n; i++) ink(ctx, [[x - 60 - i * 10, y - 40 + i * 30], [x - 220 - i * 30, y - 40 + i * 30]], 6, { color: col, seed: 350 + i, taper: true }); }
function hatShape(ctx, x, y, s, col = C.ink) { shape(ctx, rrect(x - 60 * s, y - 64 * s, 120 * s, 66 * s, 10 * s), { fill: col, line: 4, seed: 360, grain: .2 }); shape(ctx, rrect(x - 104 * s, y - 6 * s, 208 * s, 24 * s, 10 * s), { fill: col, line: 4, seed: 361, grain: .2 }); }
const GDR = [[300, 330], [470, 280], [620, 300], [700, 380], [760, 470], [800, 600], [790, 760], [820, 900], [760, 1000], [620, 1030], [520, 980], [420, 1010], [330, 960], [300, 840], [240, 760], [260, 620], [230, 500], [270, 400]];
// cast
const PEGLAU = { coat: BROWNL, coatD: BROWN, legs: '#2f2a26', hair: '#2c2018', tie: GOLD, collar: 'white', glasses: true };
const PEGLAU_OLD = { ...PEGLAU, hair: '#bfb8ad', coat: '#6b6f78', coatD: '#4c5058' };
const HECK = { coat: '#2F7F86', coatD: '#1f5a60', legs: '#2c3d62', hair: '#9a6b3a' };
const WORKER = { coat: '#E07A2E', coatD: '#b25a1c', legs: '#3a3a44', hat: 'cap', capCol: '#E07A2E' };
const KID1 = { coat: '#D8434A', legs: '#2c3d62', hair: '#5a3a22' }, KID2 = { coat: GOLD, legs: '#7a1e2c', hair: '#c79a52' };
const CROWD = [{ coat: '#7A1E2C', legs: C.ink, hair: '#3a2621' }, { coat: '#2F7F86', legs: '#3a3a44', hat: 'cap', capCol: '#2c2018' }, { coat: GOLD, legs: '#2c3d62', hair: '#c79a52' }, { coat: '#556B9A', legs: C.ink, hair: '#2c2018', glasses: true }, { coat: '#8A5A36', legs: '#3a3a44', hat: 'bowler', capCol: C.ink }];

const SC = {};
SC.HOOK = (ctx, lt, t) => { sky(ctx); skyline(ctx, 1150, '#0b1224', true, 2); street(ctx, 1500, '#1c1d26');
  ctx.save(); kenburns(ctx, lt, 5.4, 1.0, 1.1, 540, 700); glowBurst(ctx, 540, 870, 520, 'rgba(47,255,138,.35)', .8 + .2 * Math.sin(t * 5)); ampel(ctx, 540, 760, 1.15, 'green'); ctx.restore(); };
SC.UNSCREW = (ctx, lt, t) => { sky(ctx, '#101a30', '#2a2f52'); const k = seg(t, HIT.unscrew - .2, HIT.unscrew + .6), sh = t > HIT.unscrew && t < HIT.unscrew + .3 ? Math.sin(t * 90) * 8 : 0;
  ctx.save(); kenburns(ctx, lt, 3, 1.0, 1.08, 540, 640); ctx.translate(sh, k * 140); ctx.translate(540, 640); ctx.rotate(-lt * .5 - k * .4); ctx.translate(-540, -640);
  shape(ctx, ellipse(540, 640, 400, 400, 60), { fill: HOUSING, line: 6, seed: 370, grain: .25 }); lens(ctx, 540, 640, 340, 'green', 1 - k);
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .6; shape(ctx, ellipse(540 + Math.cos(a) * 372, 640 + Math.sin(a) * 372, 18, 18, 14), { fill: C.chrome, line: 3, seed: 371 + i, grain: 0 }); } ctx.restore();
  // a hand with a screwdriver
  const a = -lt * .5; ctx.save(); ctx.translate(540 + Math.cos(a + .6) * 372, 640 + Math.sin(a + .6) * 372 + k * 140);
  shape(ctx, rect(0, -10, 260, 20), { fill: C.chrome, line: 3, seed: 375, grain: 0 }); shape(ctx, rrect(240, -30, 200, 60, 20), { fill: '#C4402E', line: 4, seed: 376, grain: .2 }); drawHand(ctx, 330, 0, 0, 'grip', 1, 2.4, C.skin); ctx.restore(); };
SC.CARD1 = (ctx, lt, t) => { wallBg(ctx, BORD, BORDD); rays(ctx, 540, 720, 30, 1100, '#9a2c3c', { rot: lt * .06, alpha: .6 });
  const p = back(seg(t, HIT.card1, HIT.card1 + .45)); ctx.save(); ctx.translate(540, 640); ctx.scale(p, p); ctx.rotate(-.03);
  shape(ctx, rrect(-420, -330, 840, 660, 30), { fill: PARCH, line: 7, seed: 380, grain: .2 });
  // Brandenburg gate silhouette
  shape(ctx, rect(-260, -250, 520, 40), { fill: BROWN, line: 3, seed: 381, grain: .2 }); for (let i = 0; i < 6; i++) shape(ctx, rect(-250 + i * 94, -210, 30, 170), { fill: BROWN, line: 3, seed: 382 + i, grain: .2 });
  shape(ctx, rect(-280, -40, 560, 24), { fill: BROWN, line: 3, seed: 389, grain: .2 }); shape(ctx, [[-60, -250], [60, -250], [40, -300], [-40, -300]], { fill: BROWN, line: 3, seed: 390, grain: .2 });
  text(ctx, 'Ost-Berlin', 0, 90, { font: '120px Oleo', fill: BORD, align: 'center', base: 'middle' });
  text(ctx, '13. Oktober 1961', 0, 220, { font: '84px Slab', fill: C.ink, plate: GOLD, align: 'center', base: 'middle' }); ctx.restore(); };
SC.PEGLAU = (ctx, lt, t) => { wallBg(ctx, '#6a4a30', '#4e3420'); ctx.save(); kenburns(ctx, lt, 2.5, 1.0, 1.08, 540, 700);
  shape(ctx, rrect(640, 220, 300, 300, 14), { fill: PARCH, line: 5, seed: 391, grain: .15 }); ampelMan(ctx, 'red', 790, 370, 220, '#C4402E', 0);
  person(ctx, { ...PEGLAU, x: 420, y: 1800, s: 1.75, face: 'neutral', look: [.5, 0], armF: { a1: .7, a2: -.6 }, handF: 'point' });
  shape(ctx, rect(-60, 1560, W + 120, 60), { fill: BROWN, line: 5, seed: 392, grain: .3 }); ctx.restore();
  tag(ctx, 'Karl Peglau', 540, 1380, seg(t, SEC.PEGLAU.t0 + .1, SEC.PEGLAU.t0 + .5), GOLD, C.ink, 60); tag(ctx, 'Verkehrspsychologe', 540, 1490, seg(t, SEC.PEGLAU.t0 + .4, SEC.PEGLAU.t0 + .8), PARCH, C.ink, 42); };
SC.TRAFFIC = (ctx, lt, t) => { sky(ctx, '#2a3d66', '#c98a4a'); skyline(ctx, 900, '#1a2440', false, 5); plane(ctx, rect(-60, 880, W + 120, 1100), '#2a2a33');
  for (let i = 0; i < 6; i++) plane(ctx, rect(i * 200 - ((lt * 600) % 200), 1290, 110, 18), '#e9e3d0');
  car(ctx, -300 + ((lt * 720) % 1700), 1180, 1.2, '#4c88b8', 400); car(ctx, 1500 - ((lt * 620 + 500) % 1800), 1620, 1.4, GOLD, 410); car(ctx, 1500 - ((lt * 820) % 1800), 920, .8, '#D8434A', 420);
  speed(ctx, -300 + ((lt * 720) % 1700) - 140, 1120, 3);
  const k = seg(t, HIT.crash, HIT.crash + .3); if (k > 0) { ctx.save(); ctx.globalAlpha = 1 - seg(t, HIT.crash + .9, HIT.crash + 1.3); shape(ctx, starPts(540, 640, 300 * back(k), 12, .55), { fill: GOLD, line: 6, seed: 430, grain: .2 }); label(ctx, 'UNFALL!', 540, 650, 92, BORD, -.08, 'Bebas'); ctx.restore(); } };
SC.IDEA = (ctx, lt, t) => { wallBg(ctx, '#2a3d66', '#1d2c4c'); rays(ctx, 330, 300, 24, 900, '#3a5280', { rot: lt * .05, alpha: .7 });
  // cold plain lamps, crossed out
  const kx = seg(t, 18.1, 18.6), ky = seg(t, HIT.sketch - .4, HIT.sketch);
  ctx.save(); ctx.globalAlpha = 1 - ky; for (let i = 0; i < 2; i++) { shape(ctx, ellipse(760, 380 + i * 230, 95, 95, 40), { fill: i ? '#3fa064' : '#b84236', line: 5, seed: 440 + i, grain: .2 }); }
  if (kx > 0) { ink(ctx, [[640, 240], [640 + 240 * kx, 240 + 460 * kx]], 16, { color: RED, seed: 445, taper: false }); ink(ctx, [[880, 240], [880 - 240 * kx, 240 + 460 * kx]], 16, { color: RED, seed: 446, taper: false }); } ctx.restore();
  // the sketch appears
  if (ky > 0) { ctx.save(); ctx.globalAlpha = ky; ctx.translate(760, 520); ctx.rotate(.04); shape(ctx, rect(-230, -330, 460, 640), { fill: PARCH, line: 5, seed: 447, grain: .15 }); ctx.restore();
    const kr = seg(t, HIT.sketch, HIT.sketch + 1.2); ctx.save(); ctx.beginPath(); ctx.rect(530, 190, 460, 330 * kr * 2); ctx.clip(); ampelMan(ctx, 'red', 760, 360, 230, '#C4402E', 0); ctx.restore();
    const kg = seg(t, HIT.sketch + 1.0, HIT.sketch + 2.2); ctx.save(); ctx.beginPath(); ctx.rect(530, 520, 460, 330 * kg); ctx.clip(); ampelMan(ctx, 'green', 760, 680, 230, '#2f9a5c', 0); ctx.restore(); }
  person(ctx, { ...PEGLAU, x: 300, y: 2000, s: 2.3, face: t > HIT.sketch ? 'smile' : 'surprised', look: [.6, -.4], armF: { a1: -.4, a2: -1.2 }, handF: 'point' });
  const kb = seg(t, HIT.bulb, HIT.bulb + .35); if (kb > 0) { const y = 380 - 30 * Math.sin(lt * 3); glowBurst(ctx, 300, y, 260, 'rgba(246,216,142,.9)', kb); ctx.save(); ctx.translate(300, y); ctx.scale(back(kb), back(kb));
    shape(ctx, ellipse(0, 0, 70, 80, 30), { fill: GOLDL, line: 5, seed: 448, grain: .1 }); shape(ctx, rect(-34, 70, 68, 50), { fill: C.chrome, line: 4, seed: 449, grain: .1 }); ctx.restore(); } };
SC.ROT = (ctx, lt, t) => { wallBg(ctx, '#3a0d12', '#2a080c'); const p = back(seg(t, HIT.rot, HIT.rot + .4)); glowBurst(ctx, 540, 650, 700, 'rgba(255,59,46,.55)', .8 + .2 * Math.sin(t * 6));
  ctx.save(); kenburns(ctx, lt, 3.2, 1.0, 1.06, 540, 650); ctx.translate(540, 650); ctx.scale(p, p); ctx.translate(-540, -650); lens(ctx, 540, 650, 430, 'red', 1); ctx.restore();
  stamp(ctx, 540, 1430, 'STOPP!', seg(t, HIT.stopp, HIT.stopp + .5), -.1, 170, RED); };
SC.GRUEN = (ctx, lt, t) => { wallBg(ctx, '#0b2a1c', '#071c12'); const p = back(seg(t, HIT.gruen, HIT.gruen + .4)); glowBurst(ctx, 540, 650, 700, 'rgba(47,255,138,.45)', .8 + .2 * Math.sin(t * 6));
  ctx.save(); kenburns(ctx, lt, 2.6, 1.0, 1.06, 540, 650); ctx.translate(540 + lt * 20, 650); ctx.scale(p, p); ctx.translate(-540, -650); lens(ctx, 540, 650, 430, 'green', 1); ctx.restore();
  stamp(ctx, 540, 1430, 'LOS!', seg(t, HIT.los, HIT.los + .5), .08, 190, GREEN); };
SC.HAT = (ctx, lt, t) => { wallBg(ctx, '#0b2a1c', '#071c12'); rays(ctx, 540, 560, 28, 1000, '#164a30', { rot: lt * .1, alpha: .8 });
  ctx.save(); kenburns(ctx, lt, 3, 1.0, 1.05, 540, 700); const k = eo(seg(t, SEC.HAT.t0, HIT.hat)); ctx.save(); ctx.beginPath(); ctx.rect(-60, -60, W + 120, H + 120); ctx.clip();
  const FH = 1000, top = 920 - FH / 2, sc = FH / 100;
  ctx.save(); ctx.beginPath(); ctx.rect(-60, top + 16 * sc, W + 120, H); ctx.clip(); ampelMan(ctx, 'green', 540, 920, FH, GREEN, 1); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(-60, -200, W + 120, top + 16 * sc + 200); ctx.clip(); ctx.translate(0, lerp(-top - 18 * sc, 0, k)); ctx.translate(540, top + 8 * sc); ctx.rotate((1 - k) * .4); ctx.translate(-540, -(top + 8 * sc)); ampelMan(ctx, 'green', 540, 920, FH, GREEN, 1); ctx.restore();
  ctx.restore(); ctx.restore();
  if (t > HIT.hat) for (let i = 0; i < 5; i++) sparkle(ctx, 540 + Math.cos(i * 1.3) * 340, 300 + Math.sin(i * 2.1) * 160, 40 * eo(seg(t, HIT.hat, HIT.hat + .3)), { fill: GOLDL });
  tag(ctx, 'DDR', 540, 1440, seg(t, HIT.ddr, HIT.ddr + .35), GOLD, C.ink, 90); };
SC.FIRST = (ctx, lt, t) => { sky(ctx, '#1a2a50', '#e0a060'); skyline(ctx, 1150, '#2a2234', true, 7); street(ctx, 1450, '#2c2a30');
  ctx.save(); kenburns(ctx, lt, 4.2, 1.0, 1.07, 700, 700); const on = t > HIT.lightOn ? 'green' : 'off';
  if (t > HIT.lightOn) glowBurst(ctx, 700, 830, 420 + 200 * (1 - seg(t, HIT.lightOn, HIT.lightOn + .6)), 'rgba(47,255,138,.5)'); ampel(ctx, 700, 700, .95, on);
  // street sign
  const ks = back(seg(t, HIT.linden, HIT.linden + .4)); if (ks > 0) { ctx.save(); ctx.translate(300, 380); ctx.scale(ks, ks); shape(ctx, rect(-10, 0, 20, 600), { fill: '#3d4240', line: 3, seed: 460, grain: .2 });
    shape(ctx, rrect(-250, -60, 500, 120, 12), { fill: '#f5f2e6', line: 6, seed: 461, grain: .1 }); label(ctx, 'Unter den Linden', 0, 4, 54, C.ink, 0, 'Slab'); ctx.restore(); }
  for (let i = 0; i < 3; i++) person(ctx, { ...CROWD[i], x: -100 + ((lt * 160 + i * 380) % 1300), y: 1800, s: .95, walk: lt * 1.2 + i * .3, face: 'smile', look: [1, 0] });
  ctx.restore(); label(ctx, '1969', 540, 380, 170, GOLD, -.04, 'Bebas'); };
SC.DDRMAP = (ctx, lt, t) => { sky(ctx, '#101a30', '#1d2a4c'); ctx.save(); kenburns(ctx, lt, 2, 1.0, 1.06, 540, 650);
  shape(ctx, spline(GDR, true, 6), { fill: '#3a4f7a', line: 6, seed: 470, grain: .25 });
  const n = Math.floor(seg(t, SEC.DDRMAP.t0, SEC.DDRMAP.t1 - .2) * 40); for (let i = 0; i < n; i++) { const x = 300 + hash(i, 1) * 480, y = 340 + hash(i, 2) * 650; const col = i % 2 ? GREEN : RED; glowBurst(ctx, x, y, 40, col === GREEN ? 'rgba(47,255,138,.9)' : 'rgba(255,59,46,.9)'); shape(ctx, ellipse(x, y, 9, 9, 10), { fill: col, line: 0, grain: 0, off: [0, 0] }); }
  ctx.restore(); tag(ctx, 'in der ganzen DDR', 540, 1450, seg(t, SEC.DDRMAP.t0 + .2, SEC.DDRMAP.t0 + .6), GOLD, C.ink, 56); };
SC.KIDS = (ctx, lt, t) => { sky(ctx, '#e7a35a', '#f3d38a'); street(ctx, 1500, '#5a4a40'); ctx.save(); kenburns(ctx, lt, 1.6, 1.0, 1.05, 540, 900); ampel(ctx, 820, 620, .8, 'green');
  const k = ss(seg(t, HIT.kids, HIT.kids + .5)); person(ctx, { ...KID1, x: 300, y: 1760, s: 1.25, face: 'laugh', ...P.cheer(k) }); person(ctx, { ...KID2, x: 560, y: 1780, s: 1.15, face: 'laugh', ...P.cheer(k) });
  for (let i = 0; i < 4; i++) heart(ctx, 200 + i * 140, 560 - ((lt * 120 + i * 60) % 260), 1.8, i % 2 ? RED : GOLD); ctx.restore(); };
SC.WALL = (ctx, lt, t) => { sky(ctx, '#0c1222', '#262c40'); const k = ss(seg(t, HIT.wallFall, HIT.wallFall + .8));
  if (k > 0) { rays(ctx, 540, 700, 30, 1100, '#7a6a40', { rot: lt * .1, alpha: .5 * k }); glowBurst(ctx, 540, 700, 700, 'rgba(232,176,74,.6)', k); }
  for (let i = 0; i < 6; i++) { const x = -40 + i * 200, f = i === 2 || i === 3 ? k : 0; ctx.save(); ctx.translate(x + 95, 1500); ctx.rotate(f * (i === 2 ? -1.2 : 1.2)); ctx.translate(0, f * 260);
    shape(ctx, rect(-95, -700, 190, 700), { fill: '#8f8c86', line: 5, seed: 480 + i, grain: .35, shade: [{ pts: rect(-95, -700, 190, 60), color: '#b8b4ac', alpha: 1 }] }); ctx.restore(); }
  plane(ctx, rect(-60, 1500, W + 120, 500), '#262c40');
  if (k > 0) label(ctx, '9. November 1989', 540, 380, 84, GOLD, -.04, 'Slab', C.ink); };
SC.SWAP = (ctx, lt, t) => { sky(ctx, '#7f8ea8', '#c9c2b0'); street(ctx, 1500, '#4a4a52'); ctx.save(); kenburns(ctx, lt, 3.5, 1.0, 1.05, 540, 800);
  const k = ss(seg(t, HIT.swap - .3, HIT.swap + .5));
  shape(ctx, rrect(390, 300, 300, 600, 26), { fill: HOUSING, line: 4, seed: 490, grain: .25 }); shape(ctx, rect(524, 900, 32, 1200), { fill: '#3d4240', line: 3, seed: 491, grain: .2 });
  lens(ctx, 540, 455, 120, 'red', 0); lens(ctx, 540 + k * 700, 745, 120, 'green', 1); if (k > 0) lens(ctx, 540 - (1 - k) * 700, 745, 120, 'green', 1, { kind: 'west' });
  // ladder + worker
  ink(ctx, [[220, 1800], [330, 700]], 14, { seed: 492, taper: false, color: BROWNL }); ink(ctx, [[340, 1800], [450, 700]], 14, { seed: 493, taper: false, color: BROWNL });
  for (let i = 0; i < 9; i++) ink(ctx, [[230 + i * 12, 1700 - i * 112], [350 + i * 12, 1700 - i * 112]], 10, { seed: 494 + i, taper: false, color: BROWNL });
  person(ctx, { ...WORKER, x: 300, y: 1250, s: 1.1, face: 'neutral', look: [1, -.3], armF: { a1: -.3, a2: -.2 }, handF: 'grip' }); ctx.restore();
  label(ctx, '1994', 780, 1380, 170, GOLD, -.04, 'Bebas'); };
SC.THIN = (ctx, lt, t) => { wallBg(ctx, '#22335A', '#1a284a'); ctx.save(); kenburns(ctx, lt, 3.2, 1.0, 1.05, 540, 700);
  shape(ctx, rrect(60, 360, 440, 600, 30), { fill: HOUSING, line: 5, seed: 500, grain: .2 }); shape(ctx, rrect(580, 360, 440, 600, 30), { fill: HOUSING, line: 5, seed: 501, grain: .2 });
  lens(ctx, 280, 660, 190, 'green', 1); lens(ctx, 800, 660, 190, 'green', 1, { kind: 'west' });
  label(ctx, 'OST', 280, 300, 80, GOLD, 0, 'Bebas'); label(ctx, 'WEST', 800, 300, 80, '#cfd6e6', 0, 'Bebas'); label(ctx, 'vs', 540, 660, 90, GOLD, 0, 'Oleo', C.ink); ctx.restore();
  const k = seg(t, HIT.ohneHut, HIT.ohneHut + .4); if (k > 0) { ctx.save(); ctx.translate(800, 1420); ctx.scale(back(k), back(k)); hatShape(ctx, 0, 0, 1.3, C.ink); ink(ctx, [[-150, -110], [150, 90]], 18, { color: RED, seed: 505, taper: false }); ink(ctx, [[150, -110], [-150, 90]], 18, { color: RED, seed: 506, taper: false }); ctx.restore(); } };
SC.SCRAP = (ctx, lt, t) => { sky(ctx, '#3a3446', '#8a6a52'); plane(ctx, rect(-60, 1400, W + 120, 600), '#4a3a30');
  ctx.save(); kenburns(ctx, lt, 3.2, 1.0, 1.06, 600, 900);
  for (let i = 0; i < 18; i++) { const x = 420 + hash(i, 3) * 620, y = 1500 - hash(i, 4) * 420 + (i > 14 ? -400 * (1 - eo(seg(t, HIT.scrap + (i - 15) * .25, HIT.scrap + (i - 15) * .25 + .5))) : 0);
    ctx.save(); ctx.translate(x, y); ctx.rotate(hash(i, 5) * 2); shape(ctx, rrect(-90, -160, 180, 320, 20), { fill: i % 3 ? HOUSING : '#555a55', line: 4, seed: 510 + i, grain: .3 }); lens(ctx, 0, -70, 60, i % 2 ? 'green' : 'red', 0); ctx.restore(); }
  person(ctx, { ...PEGLAU_OLD, x: 250, y: 2050, s: 1.55, face: 'sad', look: [.7, .6], armF: REST_F }); ctx.restore(); };
SC.HECK = (ctx, lt, t) => { sky(ctx, '#e3a058', '#f6d48e'); plane(ctx, rect(-60, 1400, W + 120, 600), '#6a5040');
  ctx.save(); kenburns(ctx, lt, 4.7, 1.0, 1.07, 540, 900);
  for (let i = 0; i < 12; i++) { ctx.save(); ctx.translate(120 + hash(i, 3) * 380, 1500 - hash(i, 4) * 300); ctx.rotate(hash(i, 5) * 2); shape(ctx, rrect(-90, -160, 180, 320, 20), { fill: HOUSING, line: 4, seed: 530 + i, grain: .3 }); ctx.restore(); }
  const lift = ss(seg(t, SEC.HECK.t0 + .3, HIT.heck));
  person(ctx, { ...HECK, x: 760, y: 1800, s: 1.75, face: t > HIT.heck ? 'smile' : 'neutral', look: [-.4, -.4], armF: { a1: lerp(1.2, -2.0, lift), a2: lerp(1.3, -2.3, lift) }, handF: 'grip' });
  lens(ctx, lerp(360, 600, lift), lerp(1350, 560, lift), 130, 'green', lift > .9 ? .6 + .4 * Math.sin(t * 4) : 0); ctx.restore();
  tag(ctx, 'Markus Heckhausen', 540, 1380, seg(t, HIT.heck - .2, HIT.heck + .2), GOLD, C.ink, 60); tag(ctx, 'Designer aus Tübingen', 540, 1490, seg(t, HIT.heck, HIT.heck + .4), PARCH, C.ink, 42); };
SC.LAMPS = (ctx, lt, t) => { wallBg(ctx, '#3a2418', '#2a180e'); ctx.save(); kenburns(ctx, lt, 3.5, 1.0, 1.06, 540, 700);
  for (let r = 0; r < 2; r++) { shape(ctx, rect(80, 640 + r * 420, 920, 30), { fill: BROWNL, line: 4, seed: 540 + r, grain: .3 });
    for (let c = 0; c < 3; c++) { const x = 230 + c * 310, y = 470 + r * 420, on = t > SEC.LAMPS.t0 + (r * 3 + c) * .2; const kind = (r + c) % 2 ? 'red' : 'green';
      if (on) glowBurst(ctx, x, y, 220, kind === 'red' ? 'rgba(255,59,46,.55)' : 'rgba(47,255,138,.5)'); shape(ctx, rrect(x - 110, y - 160, 220, 320, 24), { fill: HOUSING, line: 4, seed: 545 + c, grain: .2 }); lens(ctx, x, y, 95, kind, on ? 1 : 0); } }
  ctx.restore();
  if (t > HIT.hearts) { const k = t - HIT.hearts; for (let i = 0; i < 7; i++) heart(ctx, 120 + i * 140, 1700 - ((k * 260 + i * 90) % 700), 2.2, i % 2 ? RED : GOLD); }
  person(ctx, { ...CROWD[2], x: 230, y: 2050, s: 1.4, face: 'laugh', look: [.6, -.6] }); person(ctx, { ...CROWD[3], x: 860, y: 2080, s: 1.45, face: 'smile', look: [-.6, -.6] }); };
SC.PROTEST = (ctx, lt, t) => { sky(ctx, '#5a7ab0', '#e2b47a'); skyline(ctx, 1100, '#3a3a52', false, 9); plane(ctx, rect(-60, 1500, W + 120, 500), '#5a5050');
  ctx.save(); kenburns(ctx, lt, 4.2, 1.0, 1.06, 540, 900);
  const wv = Math.sin(lt * 4) * 12; ctx.save(); ctx.translate(540, 560 + wv); ctx.rotate(-.03); shape(ctx, rrect(-470, -120, 940, 240, 16), { fill: PARCH, line: 7, seed: 550, grain: .15 });
  label(ctx, 'RETTET DAS', 0, -50, 90, BORD, 0, 'Bebas'); label(ctx, 'AMPELMÄNNCHEN!', 0, 50, 112, BORD, 0, 'Bebas'); ctx.restore();
  ink(ctx, [[110, 680 + wv], [110, 1500]], 14, { seed: 551, taper: false, color: BROWNL }); ink(ctx, [[970, 680 + wv], [970, 1500]], 14, { seed: 552, taper: false, color: BROWNL });
  for (let i = 0; i < 5; i++) person(ctx, { ...CROWD[i], x: 120 + i * 210, y: 1880 + (i % 2) * 40, s: 1.25, face: t > HIT.win ? 'laugh' : 'angry', look: [0, -.4], ...(t > HIT.win ? P.cheer(ss(seg(t, HIT.win, HIT.win + .4))) : P.fist(lt * 2 + i * .3)) });
  ctx.restore();
  const k = seg(t, HIT.win, HIT.win + .5); if (k > 0) { rays(ctx, 540, 1430, 26, 600, GOLDL, { rot: lt * .2, alpha: .5 * k }); stamp(ctx, 540, 1430, 'GEWONNEN!', k, -.08, 150, GOLD); } };
SC.TEAM = (ctx, lt, t) => { sky(ctx, '#f0b866', '#f6dba0'); rays(ctx, 540, 600, 30, 1100, '#f6d48e', { rot: lt * .08, alpha: .7 }); plane(ctx, rect(-60, 1500, W + 120, 500), '#8a6a52');
  ctx.save(); kenburns(ctx, lt, 2.5, 1.0, 1.06, 540, 900); ampel(ctx, 540, 600, .8, 'green', { pole: false });
  const k = ss(seg(t, SEC.TEAM.t0, HIT.shake));
  person(ctx, { ...PEGLAU_OLD, x: 320, y: 1990, s: 1.45, face: 'smile', look: [.8, 0], armF: { a1: lerp(1.42, .35, k), a2: lerp(1.52, .1, k) }, handF: 'open' });
  person(ctx, { ...HECK, x: 760, y: 1990, s: 1.45, face: 'smile', look: [-.8, 0], armB: { a1: lerp(1.72, Math.PI - .35, k), a2: lerp(1.62, Math.PI - .1, k) }, handB: 'open' });
  if (t > HIT.shake) for (let i = 0; i < 4; i++) sparkle(ctx, 540 + Math.cos(i * 1.7) * 120, 1050 + Math.sin(i * 2.3) * 80, 30 * eo(seg(t, HIT.shake, HIT.shake + .3)), { fill: GOLD }); ctx.restore(); };
SC.SOUVENIR = (ctx, lt, t) => { wallBg(ctx, BORD, BORDD); rays(ctx, 540, 760, 30, 1100, '#9a2c3c', { rot: lt * .08, alpha: .7 });
  const items = [[260, 520, 0], [800, 470, .4], [270, 1430, .8], [810, 1450, 1.2]];
  items.forEach(([x, y, d], i) => { const k = back(seg(t, SEC.SOUVENIR.t0 + d, SEC.SOUVENIR.t0 + d + .4)); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(Math.sin(lt * 2 + i) * .06);
    if (i === 0) { shape(ctx, rrect(-130, -150, 230, 300, 26), { fill: '#f5f2e6', line: 5, seed: 560, grain: .1 }); ctx.lineWidth = 22; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(110, 0, 60, -1.2, 1.2); ctx.stroke(); ampelMan(ctx, 'green', -15, 0, 210, '#2f9a5c', 0); }
    if (i === 1) { shape(ctx, [[-200, -160], [-80, -200], [80, -200], [200, -160], [240, -40], [150, -20], [150, 200], [-150, 200], [-150, -20], [-240, -40]], { fill: RED, line: 5, seed: 561, grain: .2 }); ampelMan(ctx, 'green', 0, 30, 220, '#fbf6ea', 0); }
    if (i === 2) { shape(ctx, [[-130, -170], [130, -170], [150, 170], [-150, 170]], { fill: GOLD, line: 5, seed: 562, grain: .2 }); for (let j = 0; j < 3; j++) ampelMan(ctx, j % 2 ? 'red' : 'green', -80 + j * 80, 40, 120, j % 2 ? RED : '#2f9a5c', 0); }
    if (i === 3) { ink(ctx, [[0, -200], [0, -110]], 8, { seed: 563, taper: false, color: C.chrome }); shape(ctx, ellipse(0, -220, 30, 30, 16), { fill: null, line: 6, seed: 564 }); shape(ctx, ellipse(0, 0, 120, 120, 40), { fill: LENS, line: 6, seed: 565, grain: .1 }); ampelMan(ctx, 'red', 0, 4, 170, RED, .6); }
    ctx.restore(); });
  const k = seg(t, HIT.kult, HIT.kult + .5); if (k > 0) stamp(ctx, 540, 900, 'KULT!', k, -.1, 220, GOLD); };
SC.NIGHT = (ctx, lt, t) => { sky(ctx, '#0a1020', '#1c2440'); skyline(ctx, 1200, '#070b16', true, 11); street(ctx, 1550, '#141620');
  ctx.save(); kenburns(ctx, lt, 1.9, 1.04, 1.14, 540, 760); glowBurst(ctx, 540, 850, 560, 'rgba(47,255,138,.35)'); ampel(ctx, 540, 720, 1.0, 'green'); ctx.restore();
  for (let i = 0; i < 40; i++) { const x = hash(i, 8) * W, y = ((hash(i, 9) * H + lt * 900) % H); ink(ctx, [[x, y], [x - 6, y + 40]], 2.5, { color: '#9fb4d8', seed: 570 + i, taper: true }); } };
SC.CROSS = (ctx, lt, t) => { sky(ctx, '#1a2440', '#3a3a5a'); skyline(ctx, 980, '#0e1424', true, 13);
  plane(ctx, rect(-60, 960, W + 120, 1100), '#2a2a33'); for (let i = 0; i < 7; i++) { const y0 = 1000 + i * i * 22 + i * 30, w = 60 + i * 34; for (let j = -3; j <= 3; j++) plane(ctx, [[540 + j * w * 1.6 - w / 2, y0], [540 + j * w * 1.6 + w / 2, y0], [540 + j * w * 1.7 + w * .55, y0 + 16 + i * 8], [540 + j * w * 1.7 - w * .55, y0 + 16 + i * 8]], '#e9e3d0', { alpha: .9 }); }
  ctx.save(); kenburns(ctx, lt, 3.9, 1.0, 1.1, 540, 600); glowBurst(ctx, 540, 380, 360, 'rgba(255,59,46,.5)'); ampel(ctx, 540, 560, .75, 'red', { pole: true }); ctx.restore();
  // shoes at the kerb (POV)
  for (const d of [-1, 1]) { shape(ctx, ellipse(540 + d * 120, 1830, 90, 50, 24), { fill: C.ink, line: 4, seed: 580 + d, grain: .1 }); shape(ctx, rect(540 + d * 120 - 50, 1830, 100, 200), { fill: '#2c3d62', line: 4, seed: 582 + d, grain: .2 }); } };
SC.ASK = (ctx, lt, t) => { const g = t > HIT.green; wallBg(ctx, g ? '#0b2a1c' : '#3a0d12', g ? '#071c12' : '#2a080c');
  const p = g ? .85 + .15 * back(seg(t, HIT.green, HIT.green + .35)) : 1; glowBurst(ctx, 540, 720, 760, g ? 'rgba(47,255,138,.55)' : 'rgba(255,59,46,.55)', .85 + .15 * Math.sin(t * 6));
  ctx.save(); kenburns(ctx, lt, 4, 1.0, 1.06, 540, 720); ctx.translate(540, 720); ctx.scale(p, p); ctx.translate(-540, -720); ampel(ctx, 540, 720, 1.25, g ? 'green' : 'red'); ctx.restore();
  const k = seg(t, HIT.end, HIT.end + .5); if (k > 0) { ctx.save(); ctx.globalAlpha = k; tag(ctx, 'Hättest du es gewusst?', 540, 1440, 1, GOLD, C.ink, 56); ctx.restore(); } };

// ================================================================ frame
let CLOCK = 0;
export function renderFilm(g, t) {
  CLOCK = t; const tt = Math.floor(t * 12 + 1e-6) / 12; setClock(tt);
  const sec = secAt(t), lt = Math.max(0, t - sec.t0);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = NIGHT; g.fillRect(0, 0, W, H);
  g.save(); SC[sec.name](g, lt, t); g.restore();
  const since = t - sec.t0; if (since < .1 && sec.t0 > 0) { g.save(); g.fillStyle = [GOLD, BORD, PARCH][Math.round(sec.t0 * 7) % 3]; g.globalAlpha = .85 * (1 - since / .1); g.fillRect(0, 0, W, H); g.restore(); }
  grade(g, t);
  chrome(g, t); cover(g, t); karaoke(g, t); curtains(g, t);
  paperFinish(g, W, H, .7);
}
// warm cinematic grade: soft vignette + warm lift
function grade(g, t) {
  g.save(); const v = g.createRadialGradient(W / 2, H * .45, H * .3, W / 2, H * .5, H * .78); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(20,8,0,.55)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(232,176,74,.18)'; g.fillRect(0, 0, W, H); g.restore();
}
// brand: credibility tag (top left) + gold logo (top right), always on
function chrome(g, t) {
  g.save(); g.font = '600 26px Jost'; g.letterSpacing = '5px'; g.fillStyle = 'rgba(0,0,0,.45)'; const w = g.measureText('• ILLUSTRATIVE REKONSTRUKTION').width;
  g.fillRect(48, 168, w + 28, 46); g.fillStyle = PARCH; g.textBaseline = 'middle'; g.fillText('• ILLUSTRATIVE REKONSTRUKTION', 62, 192); g.restore();
  if (t < 5.2) return;
  g.save(); g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = '30px Slab'; g.lineWidth = 6; g.strokeStyle = BORDD; g.strokeText('ZEITREISE', 900, 186); g.fillStyle = GOLD; g.fillText('ZEITREISE', 900, 186);
  g.font = '600 20px Jost'; g.letterSpacing = '6px'; g.fillStyle = PARCH; g.fillText('GESCHICHTE', 900, 216); g.restore();
}
// the cover (frame 0 = thumbnail): series + FOLGE + huge gold title
function cover(g, t) {
  if (t > 5.3) return; const a = 1 - ss((t - 4.9) / .4), pop = back(seg(t, 0, .3)) * .2 + .8;
  g.save(); g.globalAlpha = a;
  g.save(); g.translate(W / 2, 300); g.scale(pop, pop); g.font = '600 30px Jost'; g.letterSpacing = '6px'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const s = 'VERRÜCKTE ERFINDUNGEN & BEFEHLE', w = g.measureText(s).width; g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(-w / 2 - 24, -28, w + 48, 56); g.fillStyle = GOLDL; g.fillText(s, 0, 2);
  g.letterSpacing = '0px'; shape(g, rrect(-130, 46, 260, 82, 14), { fill: BORD, line: 5, seed: 900, grain: .1, lineColor: GOLD }); g.font = '72px Bebas'; g.fillStyle = GOLD; g.fillText('FOLGE 1', 0, 92); g.restore();
  g.save(); g.translate(W / 2, 1500); g.scale(pop, pop); g.rotate(-.03); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '230px Bebas';
  g.lineWidth = 26; g.lineJoin = 'round'; g.strokeStyle = BORDD; g.strokeText('DER MANN', 0, -95); g.strokeText('MIT HUT', 0, 105);
  const gr = g.createLinearGradient(0, -200, 0, 200); gr.addColorStop(0, GOLDL); gr.addColorStop(.5, GOLD); gr.addColorStop(1, '#b8812a'); g.fillStyle = gr; g.fillText('DER MANN', 0, -95); g.fillText('MIT HUT', 0, 105); g.restore();
  g.restore();
}
// karaoke captions: centred, current word white, coming words grey, keywords gold
const SUBY = 1130;
function karaoke(g, t) {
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
