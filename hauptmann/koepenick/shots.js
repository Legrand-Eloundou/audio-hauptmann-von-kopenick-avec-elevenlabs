// Shots: each paints a TONAL portrait frame (FW×FH, grey = print density). lt = seconds since the section start.
// The film pipeline (film.js) inks it (Redraw) and prints it (FilmPost). Colour-mask painters return the one colour.
import { sky, house, street, sidewalk, lampPost, crate, contactShadow, window_, rnd } from './sets.js';
import { drawFigure, P0, walkPose, walkBob, mixPose } from './engine/figure.js';
import { form, stroke, grey, rectPts, ellipsePts, mottle, catmull, sparkPts, drawShape, pathOf } from './engine/ink.js';
import { VOIGT, CAPTAIN, SOLDIER, MAYOR, KAISER, CLERK, uniformAlone, helmetAlone } from './cast.js';
import { SEC, HIT } from './timeline.js';

export const FW = 1000, FH = 1240;
const W = FW, H = FH;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const eo = x => 1 - Math.pow(1 - clamp(x), 3);
const seg = (x, a, b) => clamp((x - a) / (b - a));
const clone = p => mixPose(p, p, 0);
const T = (k) => SEC[k].t0;

// ---------- expressions + poses ----------
const DEAD = { open: .78, brow: 0, look: [0, 0] };
const SLY = { open: .5, brow: .3, browA: -.3, smile: .5, look: [-.6, 0] };
const LAUGH = { open: .3, brow: .5, browA: -.6, smile: 1, mouthOpen: .5, mouthW: .9 };
const SAD = { open: .7, brow: .5, browA: .7, smile: -.3, look: [0, .4] };
const STERN = { open: .7, brow: .9, browA: -.6, smile: -.2 };
function stand(e = DEAD) { const p = P0(); p.expr = e; return p; }
function salute(k = 1, e = STERN) { const p = stand(e); p.aR = { fl: lerp(-.02, 1.55, k), abd: lerp(.02, 1.05, k), el: lerp(.2, 2.25, k), wr: .1, hand: 'open' }; return p; }
function order(k = 1) { const p = stand(STERN); p.lean = -.04; p.nod = -.08; p.aR = { fl: lerp(-.02, 1.6, k), abd: lerp(.02, .15, k), el: lerp(.2, .12, k), wr: 0, hand: 'open' }; return p; }
function hammer(ph) { const p = stand(DEAD); p.lean = .32; p.nod = .35; const u = Math.max(0, Math.sin(ph * Math.PI * 2));
  p.aR = { fl: .7 + 1.0 * u, abd: .25, el: 1.3 - .4 * u, wr: 0, hand: 'fist' }; p.aL = { fl: .7, abd: .2, el: 1.4, wr: 0, hand: 'grip' }; return p; }
function finger(k) { const p = stand({ open: 1.1, brow: .9, browA: -.4, smile: .3, look: [0, -.4] }); p.aR = { fl: lerp(-.02, 2.2, k), abd: lerp(.02, .3, k), el: lerp(.2, 1.2, k), wr: 0, hand: 'open' }; p.nod = -.15; return p; }
function laugh(ph) { const p = stand(LAUGH); const b = Math.sin(ph * Math.PI * 2); p.lean = .1 + .12 * b; p.nod = -.2 + .1 * b; p.aL = { fl: .5, abd: .3, el: 1.6, wr: 0, hand: 'relax' }; p.aR = { fl: .5, abd: .3, el: 1.6, wr: 0, hand: 'relax' }; return p; }
const walk = (ph, e = DEAD, k = 1) => { const p = walkPose(ph, k); p.expr = e; return p; };
function march(ph) { const p = walkPose(ph, 1.25); p.expr = STERN; p.lean = 0; p.aL.fl *= .5; p.aR = { fl: .5, abd: .1, el: 1.4, wr: 0, hand: 'grip' }; return p; }

// ---------- set helpers ----------
function wall(g, v = .72, seed = 1) { form(g, rectPts(-20, -20, W + 40, H + 40), { v, line: 0, grad: .1, seed }); mottle(g, 0, 0, W, H, .14, seed); }
function floor(g, y, v = .5) { form(g, rectPts(-20, y, W + 40, H - y + 20), { v, line: 2, grad: .12, seed: 77 });
  g.strokeStyle = grey(v - .15, .5); g.lineWidth = 1.4; for (let x = -40; x < W + 80; x += 90) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x - W / 2) * .6, H); g.stroke(); } }
function sign(g, x, y, w, h, text, size = 40, v = .9, font = 'Playfair Display SC', rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); form(g, rectPts(-w / 2, -h / 2, w, h), { v, line: 2.4, grad: .1, seed: 501 + w });
  g.fillStyle = grey(.08); g.font = `900 ${size}px "${font}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 2); g.restore(); }
function bars(g, x0, x1, y0, y1, n = 6, v = .1) { for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); form(g, rectPts(x - 9, y0, 18, y1 - y0), { v, line: 2, grad: .3, cyl: Math.PI / 2, seed: 600 + i }); }
  form(g, rectPts(x0 - 20, y0, x1 - x0 + 40, 22), { v, line: 2, seed: 620 }); form(g, rectPts(x0 - 20, y1 - 22, x1 - x0 + 40, 22), { v, line: 2, seed: 621 }); }
function rathausFacade(g, cx, base, sc = 1, seed = 40) {
  const w = 620 * sc, h = 420 * sc, x = cx - w / 2;
  form(g, rectPts(x, base - h, w, h), { v: .78, line: 2.6, grad: .12, seed }); mottle(g, x, base - h, w, h, .14, seed);
  // tower with clock
  const tw = 150 * sc; form(g, rectPts(cx - tw / 2, base - h - 330 * sc, tw, 330 * sc), { v: .74, line: 2.6, grad: .14, seed: seed + 1, shade: 6 });
  form(g, [[cx - tw / 2 - 14 * sc, base - h - 330 * sc], [cx + tw / 2 + 14 * sc, base - h - 330 * sc], [cx, base - h - 470 * sc]], { v: .3, line: 2.6, grad: .2, seed: seed + 2, shade: 6 });
  form(g, [[cx - tw / 2 - 30 * sc, base - h], [cx + tw / 2 + 30 * sc, base - h], [cx + tw / 2, base - h - 30 * sc], [cx - tw / 2, base - h - 30 * sc]], { v: .35, line: 2, seed: seed + 3 });
  // roof
  form(g, [[x - 20 * sc, base - h], [x + w + 20 * sc, base - h], [x + w - 40 * sc, base - h - 90 * sc], [x + 40 * sc, base - h - 90 * sc]], { v: .3, line: 2.4, grad: .15, seed: seed + 4, shade: 6 });
  // windows (gothic brick: arched)
  for (let f = 0; f < 2; f++) for (let i = 0; i < 5; i++) { if (f === 1 && i === 2) continue; const wx = x + (i + .5) * w / 5, wy = base - h + 60 * sc + f * 190 * sc; window_(g, wx - 26 * sc, wy, 52 * sc, 100 * sc, seed + f * 10 + i, false); }
  // door with arch + steps
  const dw = 120 * sc, dh = 170 * sc;
  form(g, [...catmull([[cx - dw / 2, base - dh + 40 * sc], [cx, base - dh - 20 * sc], [cx + dw / 2, base - dh + 40 * sc]], false, 6), [cx + dw / 2, base], [cx - dw / 2, base]], { v: .16, line: 2.6, grad: .2, seed: seed + 5 });
  form(g, rectPts(cx - dw * .8, base - 6, dw * 1.6, 16 * sc), { v: .6, line: 2, seed: seed + 6 });
  return { tower: [cx, base - h - 200 * sc], door: [cx, base] };
}
function clockFace(g, cx, cy, r, ang) {
  form(g, ellipsePts(cx, cy, r, r, 0, 40), { v: .93, line: 2.4, grad: .1, seed: 701 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; stroke(g, [[cx + Math.cos(a) * r * .78, cy + Math.sin(a) * r * .78], [cx + Math.cos(a) * r * .9, cy + Math.sin(a) * r * .9]], 2, { seed: 702 + i }); }
  stroke(g, [[cx, cy], [cx + Math.sin(ang / 12) * r * .5, cy - Math.cos(ang / 12) * r * .5]], 4, { seed: 720, taper: .1 });
  stroke(g, [[cx, cy], [cx + Math.sin(ang) * r * .75, cy - Math.cos(ang) * r * .75]], 2.6, { seed: 721, taper: .1 });
}
function rifle(g, x, y, len, rot = 0, v = .3) {
  g.save(); g.translate(x, y); g.rotate(rot);
  form(g, [[-len * .02, 0], [len * .02, 0], [len * .025, -len * .35], [len * .012, -len * .38], [len * .008, -len], [-len * .008, -len], [-len * .012, -len * .38], [-len * .045, -len * .3], [-len * .05, -len * .02]], { v, line: 2, grad: .3, seed: 731 });
  stroke(g, [[0, -len], [0, -len * 1.12]], 2.4, { seed: 732 }); g.restore();
}
function sabre(g, x, y, len, rot = .25) { g.save(); g.translate(x, y); g.rotate(rot); form(g, [[-4, 0], [4, 0], [5, len], [0, len + 12], [-5, len]], { v: .2, line: 2, grad: .3, seed: 741 }); form(g, ellipsePts(0, -6, 12, 9, 0, 16), { v: .75, line: 2, seed: 742 }); g.restore(); }
function puff(g, x, y, r, k, seed = 1) { for (let i = 0; i < 6; i++) { const a = rnd(i, seed) * 6.28, d = r * .5 * k; form(g, ellipsePts(x + Math.cos(a) * d, y + Math.sin(a) * d * .6 - r * k * .6, r * (.5 + rnd(i + 5, seed) * .4) * (.4 + k), r * (.4 + rnd(i + 3, seed) * .3) * (.4 + k), 0, 18), { v: .92 - .1 * k, line: 1.4, grad: .2, seed: seed + i }); } }
function money(g, x, y, s, open = 1, coinsK = 0) {
  form(g, rectPts(x - s * .5, y - s * .3, s, s * .3), { v: .22, line: 2.6, grad: .2, seed: 751, shade: 6 });
  for (let i = 0; i < 3; i++) stroke(g, [[x - s * .5, y - s * .3 + i * s * .1 + s * .05], [x + s * .5, y - s * .3 + i * s * .1 + s * .05]], 2, { seed: 752 + i, alpha: .6 });
  const ly = y - s * .3; const lid = [[x - s * .5, ly], [x + s * .5, ly], [x + s * .5 - s * .08 * open, ly - s * .3 * open - 6], [x - s * .5 + s * .08 * open, ly - s * .3 * open - 6]];
  form(g, lid, { v: .3, line: 2.6, grad: .2, seed: 755 });
  for (let i = 0; i < 9; i++) { const k = clamp(coinsK * 1.6 - i * .08); if (k <= 0) continue; const cx = x + (rnd(i, 3) - .5) * s * .7, cy = ly - 10 - eo(k) * s * (.25 + rnd(i, 9) * .5); form(g, ellipsePts(cx, cy, s * .06, s * .045, 0, 14), { v: .85, line: 1.6, grad: .3, seed: 760 + i }); }
}
function stamp(g, x, y, text, k, rot = -.12, size = 74) {
  if (k <= 0) return; const sc = 1 + 1.4 * (1 - eo(k * 4));
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.globalAlpha = clamp(k * 5);
  g.strokeStyle = grey(.1); g.lineWidth = 8; g.font = `900 ${size}px "Playfair Display SC"`; const tw = g.measureText(text).width;
  g.strokeRect(-tw / 2 - 22, -size * .72, tw + 44, size * 1.4); g.fillStyle = grey(.1); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 4); g.restore();
}
function paper(g, x, y, w, h, lines = 6, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); form(g, rectPts(-w / 2, -h / 2, w, h), { v: .93, line: 2.2, grad: .1, seed: 771 });
  for (let i = 0; i < lines; i++) stroke(g, [[-w * .38, -h * .36 + i * h * .1], [w * (.3 - rnd(i, 4) * .15), -h * .36 + i * h * .1]], 1.6, { seed: 772 + i, alpha: .6 }); g.restore(); }

// ============ 1 · HOOK: the empty uniform in an iris ============
export const hookCam = lt => 1 + .1 * ss(lt / 7.2);
export function hook(g, lt) {
  wall(g, .66, 3);
  g.save(); const z = hookCam(lt); g.translate(W / 2, H * .5); g.scale(z, z); g.translate(-W / 2, -H * .5);
  // wardrobe niche
  form(g, rectPts(150, 140, 700, 1000), { v: .5, line: 2.6, grad: .2, seed: 11, shade: 10 });
  form(g, rectPts(180, 170, 640, 940), { v: .4, line: 2, grad: .25, seed: 12 });
  form(g, rectPts(170, 240, 660, 22), { v: .3, line: 2, cyl: 0, seed: 13 });
  uniformAlone(g, 500, 690, 640);
  g.restore();
}
export function hookMask(m, lt) { m.save(); const z = hookCam(lt); m.translate(W / 2, H * .5); m.scale(z, z); m.translate(-W / 2, -H * .5); uniformAlone(m, 500, 690, 640, { col: '#2a3561' }); m.restore(); }

// ============ 2 · RIFLE: the rack, not a shot fired ============
export function rifleShot(g, lt) {
  wall(g, .74, 5); floor(g, 1000, .46);
  form(g, rectPts(180, 380, 640, 40), { v: .4, line: 2.4, grad: .2, seed: 21, shade: 6 });
  form(g, rectPts(180, 940, 640, 60), { v: .38, line: 2.4, grad: .2, seed: 22, shade: 6 });
  for (let i = 0; i < 5; i++) rifle(g, 250 + i * 125, 980, 640, 0, .26 + (i % 2) * .08);
  // a cobweb across the top of the rack: nobody has touched them
  g.strokeStyle = grey(.95, .6); g.lineWidth = 1.2;
  for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(250, 400); g.quadraticCurveTo(300 + k * 15, 340 + k * 10, 375 + k * 2, 300 + k * 18); g.stroke(); }
  for (let r = 1; r < 5; r++) { g.beginPath(); g.arc(250, 400, r * 30, -1.2, -.1); g.stroke(); }
}

// ============ 4 · TOWN: Köpenick, the town-hall clock spins ============
export function town(g, lt, t) {
  sky(g, W, 820, 4);
  for (const [x, w, h, v, s] of [[-60, 240, 330, .7, 41], [770, 300, 360, .66, 42]]) house(g, { x, w, h, v, floors: 2, base: 900, seed: s, chimney: true });
  const R = rathausFacade(g, 500, 900, .78, 43);
  const spin = t < HIT.clockSpin ? 0 : (t - HIT.clockSpin) * 9;
  clockFace(g, R.tower[0], R.tower[1] - 30, 46, 1.2 + spin);
  street(g, W, 900, H, 0, 44, .58);
  // a few townsfolk, tiny, going about the day
  for (let i = 0; i < 3; i++) { const ph = lt * .9 + i * .33; drawFigure(g, i === 1 ? CLERK : VOIGT, { x: 120 + i * 300 + lt * 20 * (i % 2 ? -1 : 1), ground: 1010 + i * 40, scale: 22, yaw: i % 2 ? -90 : 90, pose: walk(ph), t }); }
}

// ============ 5 · COBBLER: Wilhelm Voigt at his bench ============
export function cobbler(g, lt, t) {
  const z = 1 + .08 * ss(lt / 7.5); g.save(); g.translate(W / 2, 760); g.scale(z, z); g.translate(-W / 2, -760);
  wall(g, .7, 6); floor(g, 980, .44);
  // shelf of boots
  form(g, rectPts(80, 300, 380, 20), { v: .35, line: 2, seed: 51 });
  for (let i = 0; i < 4; i++) form(g, [[100 + i * 90, 300], [150 + i * 90, 300], [158 + i * 90, 240], [130 + i * 90, 236], [128 + i * 90, 190], [100 + i * 90, 190]], { v: .18 + i * .05, line: 2, grad: .3, seed: 52 + i });
  // window
  window_(g, 600, 200, 260, 320, 57, false);
  // bench
  form(g, rectPts(380, 760, 520, 46), { v: .4, line: 2.6, grad: .2, seed: 53, shade: 6 });
  for (const x of [410, 860]) form(g, rectPts(x - 12, 806, 24, 180), { v: .32, line: 2, seed: 54 + x });
  // boot on a last
  form(g, [[640, 760], [700, 760], [706, 700], [690, 640], [670, 600], [640, 600], [646, 700], [600, 712], [600, 760]], { v: .14, line: 2.6, grad: .3, seed: 55, shade: 5 });
  const ph = Math.max(0, lt - .3) * 1.6;
  drawFigure(g, VOIGT, { x: 430, ground: 1060, scale: 80, yaw: 90, pose: hammer(ph), t });
  g.restore();
  // prison bars' shadow slides in on "düstere Vergangenheit"
  const k = ss((t - HIT.bars) / 1.2);
  if (k > 0) { g.save(); g.globalAlpha = .55 * k; g.fillStyle = grey(.05); for (let i = 0; i < 7; i++) { const x = -200 + i * 170 + (1 - k) * 600; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 60, 0); g.lineTo(x + 160, H); g.lineTo(x + 100, H); g.fill(); } g.restore(); }
}

// ============ 6a · PRISON: years behind bars ============
export function prison(g, lt, t) {
  wall(g, .55, 8); floor(g, 1010, .35);
  form(g, rectPts(380, 180, 240, 200), { v: .9, line: 2, grad: .1, seed: 61 }); bars(g, 390, 610, 180, 380, 4, .08);
  form(g, rectPts(120, 830, 360, 70), { v: .3, line: 2.4, grad: .2, seed: 62, shade: 5 });   // cot
  const p = stand(SAD); p.lean = .25; p.nod = .4; p.aL = { fl: .4, abd: .3, el: 1.5, wr: 0, hand: 'relax' }; p.aR = { fl: .4, abd: .3, el: 1.5, wr: 0, hand: 'relax' };
  drawFigure(g, VOIGT, { x: 560, ground: 1100, scale: 82, yaw: 20, pose: p, t });
  bars(g, 40, 960, -20, 1260, 7, .07);
}

// ============ 6b · DOORS: no papers, every door shuts ============
const DOOR_X = [200, 500, 800], DOOR_T = [.5, 1.3, 2.1], DOOR_TXT = ['ARBEIT', 'ZIMMER', 'AMT'];
export function doors(g, lt, t) {
  sky(g, W, 300, 9); form(g, rectPts(-20, 240, W + 40, 760), { v: .72, line: 2.4, grad: .1, seed: 63 }); mottle(g, 0, 240, W, 760, .14, 63);
  sidewalk(g, W, 1000, 60, 0, .66); street(g, W, 1060, H, 0, 64, .55);
  DOOR_X.forEach((x, i) => {
    form(g, rectPts(x - 95, 560, 190, 440), { v: .1, line: 2.6, seed: 65 + i });                 // dark doorway
    const k = ss((lt - DOOR_T[i]) / .18), wd = lerp(30, 180, k);                                 // the door swings shut
    form(g, rectPts(x - 90, 565, wd, 435), { v: .42, line: 2.6, grad: .2, seed: 70 + i, shade: 5 });
    if (k > .9) { for (let j = 0; j < 2; j++) form(g, rectPts(x - 70 + j * 80, 620, 60, 150), { v: .5, line: 1.6, seed: 75 + j }); }
    sign(g, x, 500, 170, 56, DOOR_TXT[i], 34, .9);
  });
  // Voigt walks past, head down; a little start at each slam
  const x = lerp(60, 940, seg(lt, 0, 2.9));
  const p = walk(lt * 1.4, SAD, .9); p.nod = .25;
  drawFigure(g, VOIGT, { x, ground: 1120, scale: 70, yaw: 90, pose: p, t });
}

// ============ 7a · IDEA ============
export function idea(g, lt, t) {
  form(g, rectPts(-20, -20, W + 40, H + 40), { v: .6, line: 0, grad: .2, seed: 81 }); mottle(g, 0, 0, W, H, .14, 81);
  floor(g, 1040, .42);
  const k = ss(lt / .5);
  drawFigure(g, VOIGT, { x: 470, ground: 1180, scale: 95, yaw: 15, pose: finger(k), t });
  if (lt > .45) { const sp = sparkPts(700, 230, 70 + 10 * Math.sin(lt * 20), 0); drawShape(g, sp.star, { v: .95, line: 3 }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; stroke(g, [[700 + Math.cos(a) * 95, 230 + Math.sin(a) * 95], [700 + Math.cos(a) * 125, 230 + Math.sin(a) * 125]], 3, { seed: 82 + i }); } }
}

// ============ 7b · STALL: piece by piece ============
const VOIGT_H = { ...VOIGT, head: { ...VOIGT.head, hat: CAPTAIN.head.hat } };
export function stall(g, lt, t) {
  sky(g, W, 420, 12); house(g, { x: -40, w: 1080, h: 640, v: .7, floors: 1, base: 1000, seed: 91, chimney: false, win: 3 });
  // junk stall: awning, table, piled old things
  form(g, [[60, 470], [940, 470], [980, 560], [20, 560]], { v: .82, line: 2.6, grad: .15, seed: 92, shade: 6 });
  for (let i = 0; i < 9; i++) form(g, [[60 + i * 98, 470], [60 + (i + .5) * 98, 470], [20 + (i + .5) * 107, 560], [20 + i * 107, 560]], { v: .3, line: 1.4, seed: 93 + i });
  form(g, rectPts(90, 840, 300, 40), { v: .38, line: 2.4, seed: 103, shade: 5 }); form(g, rectPts(100, 880, 22, 140), { v: .3, line: 2, seed: 104 }); form(g, rectPts(358, 880, 22, 140), { v: .3, line: 2, seed: 105 });
  for (let i = 0; i < 6; i++) form(g, ellipsePts(130 + i * 45, 820 - (i % 2) * 20, 30, 22, 0, 16), { v: .3 + rnd(i, 7) * .5, line: 2, grad: .2, seed: 106 + i });
  form(g, [[750, 1000], [770, 600], [840, 600], [860, 1000]], { v: .5, line: 2, grad: .2, seed: 112 });   // tailor's dummy
  sidewalk(g, W, 1000, 60, 0, .66); street(g, W, 1060, H, 0, 113, .55);
  // the pieces drop on: helmet, then coat (figure changes), then sabre
  const hk = seg(t, HIT.helmet - .35, HIT.helmet), ck = seg(t, HIT.coat - .3, HIT.coat), sk = seg(t, HIT.sabre - .3, HIT.sabre);
  const ch = t < HIT.helmet ? VOIGT : t < HIT.coat ? VOIGT_H : CAPTAIN;
  const p = stand(t > HIT.sabre + .3 ? { open: .6, brow: .4, browA: -.4, smile: .3, look: [0, -.2] } : DEAD);
  if (t > HIT.sabre + .3) { p.lean = -.06; p.nod = -.12; }        // he straightens up: a captain
  const sq = Math.exp(-Math.max(0, t - HIT.helmet) * 9) * (t > HIT.helmet ? 1 : 0);   // a little knee-bounce at each drop
  const sq2 = Math.exp(-Math.max(0, t - HIT.coat) * 9) * (t > HIT.coat ? 1 : 0);
  p.L.knee += .25 * (sq + sq2); p.R.knee += .25 * (sq + sq2);
  drawFigure(g, ch, { x: 560, ground: 1190, scale: 92, yaw: 10, pose: p, t });
  if (hk > 0 && hk < 1) helmetAlone(g, 560, lerp(-60, 345, ss(hk)), 92);
  if (ck > 0 && ck < 1) uniformAlone(g, 560, lerp(-200, 650, ss(ck)), 520, { helmet: false });
  if (sk > 0) sabre(g, sk < 1 ? 505 : 510, sk < 1 ? lerp(-200, 780, ss(sk)) : 780, 400, .18);
}
export function stallMask(m, lt, t) {
  const ck = seg(t, HIT.coat - .3, HIT.coat), hk = seg(t, HIT.helmet - .35, HIT.helmet);
  if (hk > 0 && hk < 1) helmetAlone(m, 560, lerp(-60, 345, ss(hk)), 92, { col: 1 });
  if (ck > 0 && ck < 1) uniformAlone(m, 560, lerp(-200, 650, ss(ck)), 520, { helmet: false, col: '#2a3561' });
}

// ============ 8 · STREET: the troop, the order ============
function streetSet(g, seed = 120, pan = 0) {
  sky(g, W, 560, seed);
  g.save(); g.translate(-pan, 0);
  for (const [x, w, h, v, s] of [[-80, 300, 420, .74, 1], [230, 260, 470, .68, 2], [500, 300, 400, .76, 3], [810, 280, 450, .7, 4], [1100, 300, 420, .72, 5]]) house(g, { x, w, h, v, floors: 2, base: 900, seed: seed + s, chimney: true });
  lampPost(g, 640, 930, 380, -1, 90);
  g.restore();
  sidewalk(g, W, 900, 50, 0, .68); street(g, W, 950, H, 0, seed + 9, .56);
}
export function streetShot(g, lt, t) {
  const pan = 60 * ss(lt / 6); streetSet(g, 120, pan);
  const stop = HIT.halt + .25, mk = seg(t, HIT.march, stop);
  // four soldiers march in from the left and halt
  for (let i = 0; i < 4; i++) {
    const x = lerp(-520, 90, ss(mk)) + i * 140 - pan * .2;
    const ph = (t - HIT.march) * 1.9;
    const p = t < stop ? march(ph + i * .02) : (() => { const q = stand(STERN); q.aR = { fl: .4, abd: .1, el: 1.4, wr: 0, hand: 'grip' }; return q; })();
    drawFigure(g, SOLDIER, { x, ground: 1100 + (i % 2) * 14, scale: 58, yaw: 90, pose: p, t });
    rifleOnShoulder(g, x, 1100 + (i % 2) * 14, 58, t < stop ? ph : 0);
  }
  // the captain, waiting, then the order
  const ok = ss((t - HIT.halt) / .35);
  drawFigure(g, CAPTAIN, { x: 820 - pan * .2, ground: 1170, scale: 72, yaw: -90, pose: order(ok), t });
}
function rifleOnShoulder(g, x, ground, s, ph) { rifle(g, x + s * .32, ground - s * 5.6 + Math.sin(ph * 6.28) * 3, s * 3.2, -.45, .25); }

// ============ 9 · OBEY: they salute, turn and follow ============
export function obey(g, lt, t) {
  streetSet(g, 130, 60);
  const sk = ss((t - HIT.salute) / .25) * (1 - ss((t - HIT.turn) / .3));
  const tk = ss((t - HIT.turn) / .5);
  const go = Math.max(0, t - HIT.turn - .7);
  for (let i = 0; i < 4; i++) {
    const yaw = lerp(90, 90, tk);
    let x = 90 + i * 140, p;
    if (go > 0) { x += go * 150; p = march(go * 1.9); }
    else { p = salute(sk); }
    drawFigure(g, SOLDIER, { x, ground: 1100 + (i % 2) * 14, scale: 58, yaw: lerp(70, yaw, tk), pose: p, t });
    if (go > 0) rifleOnShoulder(g, x, 1100 + (i % 2) * 14, 58, go * 1.9);
    else rifle(g, x + 40, 1105 + (i % 2) * 14, 58 * 3.4, 0, .25);
  }
  // the captain returns the salute, then leads off to the right
  const cx = 820 + Math.max(0, t - HIT.turn - .2) * 150;
  const cp = t < HIT.turn + .2 ? salute(sk * .9) : march((t - HIT.turn) * 1.9);
  drawFigure(g, CAPTAIN, { x: cx, ground: 1170, scale: 72, yaw: t < HIT.turn ? -90 : 90, pose: cp, t });
}

// ============ 10 · TRAIN: to Köpenick (undercranked) ============
export function train(g, lt, t) {
  sky(g, W, 700, 14);
  for (let i = 0; i < 6; i++) form(g, ellipsePts(rnd(i, 3) * W, 690, 160 + rnd(i, 4) * 80, 60, 0, 20), { v: .6, line: 1.6, grad: .2, seed: 141 + i });
  form(g, rectPts(-20, 690, W + 40, 600), { v: .64, line: 0, grad: .1, seed: 145 }); mottle(g, 0, 690, W, 600, .14, 145);
  form(g, rectPts(-20, 860, W + 40, 18), { v: .25, line: 1.6, seed: 146 }); for (let x = -((lt * 400) % 60); x < W; x += 60) form(g, rectPts(x, 876, 34, 12), { v: .3, line: 1, seed: 147 });
  // the train crosses right → left, the locomotive first
  const x0 = lerp(1100, -900, lt / 2.6);
  for (let c = 0; c < 3; c++) { const cx = x0 + 340 + c * 290; form(g, rectPts(cx, 650, 270, 200), { v: .3, line: 2.6, grad: .2, seed: 150 + c, shade: 6 }); for (let w = 0; w < 3; w++) form(g, rectPts(cx + 20 + w * 85, 680, 60, 60), { v: .85, line: 2, seed: 155 + w }); for (const wx of [40, 230]) form(g, ellipsePts(cx + wx, 858, 26, 26, 0, 16), { v: .12, line: 2, seed: 158 }); }
  form(g, rectPts(x0, 620, 330, 230), { v: .14, line: 2.6, grad: .3, seed: 160, shade: 6 });
  form(g, rectPts(x0 + 30, 520, 50, 110), { v: .12, line: 2.4, grad: .3, seed: 161 });
  form(g, rectPts(x0 + 220, 560, 110, 100), { v: .2, line: 2.4, seed: 162 });
  for (const wx of [70, 170, 270]) { form(g, ellipsePts(x0 + wx, 840, 44, 44, 0, 20), { v: .1, line: 2.4, seed: 163 }); const a = lt * 18; stroke(g, [[x0 + wx, 840], [x0 + wx + Math.cos(a) * 40, 840 + Math.sin(a) * 40]], 3, { seed: 164 }); }
  for (let i = 0; i < 5; i++) { const k = ((lt * 2.2 + i * .2) % 1); puff(g, x0 + 55 + k * 260, 500 - k * 220, 50 + k * 60, k, 170 + i); }
  // telegraph poles whip past in the foreground
  for (let i = 0; i < 3; i++) { const x = ((i * 520 - lt * 1400) % 1560 + 1560) % 1560 - 260; form(g, rectPts(x, -20, 46, H + 40), { v: .1, line: 2.6, grad: .3, seed: 180 + i }); form(g, rectPts(x - 80, 120, 206, 20), { v: .1, line: 2, seed: 183 + i }); }
}

// ============ 11 · RATHAUS: surrounded, the mayor arrested ============
export function rathaus(g, lt, t) {
  sky(g, W, 360, 15);
  const R = rathausFacade(g, 500, 960, 1.02, 190);
  street(g, W, 960, H, 0, 191, .58);
  // soldiers take up post at the doors and corners
  const posts = [[150, 1080], [310, 1020], [690, 1020], [850, 1080]];
  posts.forEach(([x, gy], i) => { const k = ss(seg(t, HIT.surround + i * .25, HIT.surround + i * .25 + .5)); const xx = lerp(i < 2 ? -120 : 1120, x, k); drawFigure(g, SOLDIER, { x: xx, ground: gy, scale: 40, yaw: k < 1 ? (i < 2 ? 90 : -90) : 0, pose: k < 1 ? march(t * 2 + i * .3) : stand(STERN), t }); rifle(g, xx + 28, gy + 4, 40 * 3.4, 0, .25); });
  // the mayor led out between two soldiers
  const mk = seg(t, HIT.mayor, HIT.mayor + 2.0);
  if (t > HIT.mayor - .1) {
    const x = lerp(500, 180, mk), y = lerp(960, 1170, mk), sc = lerp(30, 52, mk);
    const ph = (t - HIT.mayor) * 1.6;
    drawFigure(g, SOLDIER, { x: x - sc * 1.9, ground: y, scale: sc, yaw: -90, pose: march(ph), t });
    drawFigure(g, MAYOR, { x, ground: y + 8, scale: sc, yaw: -90, pose: walk(ph, { open: 1.2, brow: 1.1, browA: .6, mouthOpen: .3 }), t });
    drawFigure(g, SOLDIER, { x: x + sc * 1.9, ground: y, scale: sc, yaw: -90, pose: march(ph + .5), t });
  }
}
// ============ 11b · CASH: 4000 Mark ============
export function cash(g, lt, t) {
  wall(g, .68, 19); floor(g, 1060, .4);
  form(g, rectPts(120, 760, 760, 60), { v: .3, line: 2.6, grad: .2, seed: 195, shade: 6 }); form(g, rectPts(140, 820, 720, 260), { v: .25, line: 2.4, grad: .2, seed: 196 });
  money(g, 400, 760, 300, ss(seg(t, SEC.CASH.t0 + .3, SEC.CASH.t0 + .8)), seg(t, HIT.coins - .6, HIT.coins + .6));
  sign(g, 400, 560, 330, 80, '4000 MARK', 50, .9, 'Playfair Display SC', -.05);
  // the captain's gloved hand takes the box receipt; a clerk stands stiff
  const p = stand(STERN); p.aL = { fl: 1.2, abd: .2, el: .3, wr: 0, hand: 'open' };
  drawFigure(g, CAPTAIN, { x: 780, ground: 1230, scale: 80, yaw: -70, pose: p, t });
}

// ============ 12 · CALM: nobody protests; he strolls off, glances at us ============
export function calm(g, lt, t) {
  sky(g, W, 360, 16); rathausFacade(g, 500, 960, 1.02, 190); street(g, W, 960, H, 0, 191, .58);
  [[150, 1080], [310, 1020], [690, 1020], [850, 1080]].forEach(([x, gy]) => { drawFigure(g, SOLDIER, { x, ground: gy, scale: 40, yaw: 0, pose: stand(STERN), t }); rifle(g, x + 28, gy + 4, 40 * 3.4, 0, .25); });
  const wk = Math.max(0, t - (HIT.silence + 1.6));
  const x = 500 + wk * 95;
  const p = wk > 0 ? walk(wk * 1.1, SLY, .8) : stand(STERN);
  const gl = ss((t - HIT.glance) / .25); p.headTurn = -1.2 * gl; if (gl > 0) p.expr = { open: .45, brow: .4, browA: -.5, smile: .7, look: [-1, 0], wink: gl > .8 ? 1 : 0, winkAmt: 1 };
  drawFigure(g, CAPTAIN, { x, ground: 1200, scale: 78, yaw: 90, pose: p, t });
}
export const calmIrisTarget = t => { const wk = Math.max(0, t - (HIT.silence + 1.6)); return [500 + wk * 95, 1200 - 78 * 7.2]; };

// ============ 13 · PASS: no passports here ============
export function pass(g, lt, t) {
  wall(g, .74, 21); floor(g, 1080, .42);
  form(g, rectPts(420, 300, 460, 420), { v: .12, line: 2.6, seed: 211 });             // the counter window
  form(g, rectPts(400, 700, 500, 60), { v: .4, line: 2.6, grad: .2, seed: 212, shade: 6 });
  form(g, rectPts(410, 760, 480, 330), { v: .34, line: 2.4, grad: .2, seed: 213 });
  // the sign: "PÄSSE" then a card drops over it: "KEINE PÄSSE"
  const dk = ss(seg(t, HIT.sign - .2, HIT.sign + .05));
  sign(g, 650, 250, 300, 80, 'PÄSSE', 52, .9);
  if (dk > 0) sign(g, 650, lerp(80, 250, dk) + Math.sin(dk * 9) * (1 - dk) * 10, 360, 86, 'KEINE PÄSSE', 46, .95, 'Playfair Display SC', .04 * (1 - dk));
  // clerk behind the window shakes his head
  const cp = stand({ open: .6, brow: .4, browA: .3, smile: -.2 }); cp.headTurn = t > HIT.sign ? Math.sin((t - HIT.sign) * 9) * .5 * Math.exp(-(t - HIT.sign) * .9) : 0;
  g.save(); g.beginPath(); g.rect(420, 300, 460, 420); g.clip(); drawFigure(g, CLERK, { x: 650, ground: 1120, scale: 62, yaw: 0, pose: cp, t }); g.restore();
  // the captain at the counter, profile; a double take at the sign
  const p = stand(DEAD); const dt = t - HIT.sign; if (dt > .25) { p.headTurn = dt < .45 ? .5 : .2; p.nod = -.15; p.expr = { open: 1.3, brow: 1.2, browA: .5 }; }
  drawFigure(g, CAPTAIN, { x: 220, ground: 1220, scale: 84, yaw: 90, pose: p, t });
}

// ============ 14 · JAIL: caught, four years ============
export function jail(g, lt, t) {
  wall(g, .5, 22); floor(g, 1010, .32);
  const p = stand(SAD); p.nod = .25;
  drawFigure(g, VOIGT, { x: 500, ground: 1150, scale: 92, yaw: 0, pose: p, t });
  bars(g, 40, 960, -20, 1260, 7, .07);
  const k = seg(t, HIT.stamp4 - .12, HIT.stamp4 + .5);
  if (t > HIT.stamp4 - .12) { paper(g, 500, 980, 560, 300, 5, .03); stamp(g, 500, 990, '4 JAHRE', k, -.1, 82); }
}

// ============ 15a · LAUGH: all Germany laughs ============
export function laughShot(g, lt, t) {
  wall(g, .8, 23);
  const cast = [VOIGT, CLERK, MAYOR, SOLDIER, CLERK, VOIGT, SOLDIER, CLERK];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) {
    const k = r * 4 + i, x = 140 + i * 240 + (r ? 120 : 0), gy = r ? 1300 : 1110, sc = r ? 64 : 48;
    if (r && i === 3) continue;
    drawFigure(g, cast[k], { x, ground: gy - Math.abs(Math.sin(lt * 7 + k)) * 10, scale: sc, yaw: (k % 2 ? -20 : 20), pose: laugh(lt * 3.5 + k * .3), t });
  }
  // a newspaper headline pinned on the wall
  sign(g, 500, 230, 640, 120, 'HAUPTMANN?', 72, .92);
}
// ============ 15b · KAISER: the pardon ============
export function kaiser(g, lt, t) {
  wall(g, .7, 24); floor(g, 1060, .4);
  form(g, rectPts(250, 120, 500, 300), { v: .5, line: 2.4, grad: .2, seed: 241 }); form(g, rectPts(280, 150, 440, 240), { v: .82, line: 2, seed: 242 });   // a portrait frame
  form(g, rectPts(100, 820, 800, 60), { v: .3, line: 2.6, grad: .2, seed: 243, shade: 6 }); form(g, rectPts(120, 880, 760, 240), { v: .24, line: 2.4, seed: 244 });
  const p = stand({ open: .7, brow: .3, browA: -.3, smile: .3 }); const w = Math.sin(lt * 14) * .15 * (t < HIT.pardon ? 1 : 0);
  p.aR = { fl: 1.0, abd: .25, el: 1.1 + w, wr: 0, hand: 'grip' }; p.lean = .15; p.nod = .25;
  drawFigure(g, KAISER, { x: 500, ground: 1060, scale: 84, yaw: 0, pose: p, t });
  paper(g, 500, 800, 380, 90, 3, 0);
  if (t > HIT.pardon - .1) stamp(g, 500, 790, 'BEGNADIGT', seg(t, HIT.pardon - .1, HIT.pardon + .4), -.08, 56);
}

// ============ 16 · STAR: flashes, autographs, a poster ============
export function star(g, lt, t) {
  wall(g, .72, 25); floor(g, 1080, .44);
  g.save(); g.translate(260, 330); g.rotate(-.04); form(g, rectPts(-180, -230, 360, 460), { v: .9, line: 2.4, grad: .1, seed: 251 });
  g.fillStyle = grey(.08); g.textAlign = 'center'; g.font = '900 34px "Playfair Display SC"'; g.fillText('HEUTE ABEND', 0, -170); g.font = '900 58px "Playfair Display SC"'; g.fillText('DER', 0, -90); g.fillText('HAUPTMANN', 0, -30); g.font = '900 38px "Playfair Display SC"'; g.fillText('VON KÖPENICK', 0, 30); g.font = 'italic 400 30px "Old Standard TT"'; g.fillText('persönlich!', 0, 100); g.restore();
  const p = stand({ open: .55, brow: .5, browA: -.5, smile: .8, look: [0, 0] }); p.lean = -.05; p.nod = -.1;
  p.aR = { fl: 1.0, abd: .2, el: 1.0 + Math.sin(lt * 9) * .2, wr: 0, hand: 'grip' };
  drawFigure(g, VOIGT, { x: 640, ground: 1200, scale: 88, yaw: -15, pose: p, t });
  paper(g, 740, 700, 150, 110, 2, .2);
  // admirers' hands reaching in with autograph books
  for (let i = 0; i < 3; i++) { const x = 900 + Math.sin(lt * 3 + i) * 20, y = 900 + i * 90; form(g, rectPts(x - 60, y, 160, 46), { v: .3, line: 2, seed: 255 + i }); form(g, rectPts(x - 110, y - 10, 80, 66), { v: .9, line: 2, seed: 258 + i }); }
}
export const flashAt = t => Math.max(...[HIT.flash1, HIT.flash2, HIT.flash3].map(f => t >= f ? Math.exp(-(t - f) * 8) : 0));

// ============ 17 · END: the uniform again ============
export const endCam = lt => 1.02 + .14 * ss(lt / 8);
export function end(g, lt) {
  wall(g, .62, 3);
  g.save(); const z = endCam(lt); g.translate(W / 2, H * .5); g.scale(z, z); g.translate(-W / 2, -H * .5);
  form(g, rectPts(150, 140, 700, 1000), { v: .5, line: 2.6, grad: .2, seed: 11, shade: 10 });
  form(g, rectPts(180, 170, 640, 940), { v: .4, line: 2, grad: .25, seed: 12 });
  form(g, rectPts(170, 240, 660, 22), { v: .3, line: 2, cyl: 0, seed: 13 });
  uniformAlone(g, 500, 690, 640);
  g.restore();
}
export function endMask(m, lt) { m.save(); const z = endCam(lt); m.translate(W / 2, H * .5); m.scale(z, z); m.translate(-W / 2, -H * .5); uniformAlone(m, 500, 690, 640, { col: '#2a3561' }); m.restore(); }
