// Film assembly, vertical 1080×1920. Frame pipeline (per frame):
// shot paints a tonal portrait frame (1000×1240) → Redraw (ink, wash, hatch) → iris (in camera) → FilmPost
// (silver print, grain, flicker, weave, scratches, burn; the uniform keeps its colour through the mask) → damage →
// projected in the gate between velvet curtains; the subtitle plate sits on the stage apron below the screen.
import { Redraw } from './engine/redraw.js';
import { FilmPost, damage } from './engine/film.js';
import { intertitle, iris, theatre, decoBorder, CARD_BG, CARD_FG } from './engine/cards.js';
import { setFrame, S as IS } from './engine/ink.js';
import { SEC, DUR as D, HIT, secAt } from './timeline.js';
import { CUES } from './subs.js';
import * as SH from './shots.js';

export const DUR = D;
const W = 1080, H = 1920, FW = SH.FW, FH = SH.FH, GATE = { x: 40, y: 170, w: FW, h: FH };
const mk = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const fc = mk(FW, FH), fg = fc.getContext('2d'), mc = mk(FW, FH), mg = mc.getContext('2d');
let RD = null, FP = null;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };

// print look per section: str = damage, sepia (warmer = tender, colder = trouble), fps = hand-cranked motion sampling
const LOOK = {
  HOOK: { str: .6, sepia: .16, fps: 16 }, RIFLE: { str: .6, sepia: .14, fps: 16 }, CARD1: { str: .5, sepia: .16, fps: 16 },
  TOWN: { str: .6, sepia: .16, fps: 18, crank: 1.2 }, COBBLER: { str: .55, sepia: .2, fps: 16 }, PRISON: { str: .8, sepia: .08, fps: 16 },
  DOORS: { str: .7, sepia: .1, fps: 16 }, IDEA: { str: .5, sepia: .2, fps: 16 }, STALL: { str: .5, sepia: .2, fps: 16 },
  STREET: { str: .55, sepia: .16, fps: 16 }, OBEY: { str: .55, sepia: .16, fps: 16 }, TRAIN: { str: .85, sepia: .1, fps: 18, crank: 1.4 },
  RATHAUS: { str: .75, sepia: .12, fps: 18, crank: 1.3 }, CASH: { str: .7, sepia: .12, fps: 18, crank: 1.3 }, CALM: { str: .45, sepia: .22, fps: 16 },
  CARD2: { str: .55, sepia: .16, fps: 16 }, PASS: { str: .5, sepia: .2, fps: 16 }, JAIL: { str: .85, sepia: .06, fps: 16 },
  LAUGH: { str: .5, sepia: .26, fps: 18, crank: 1.2 }, KAISER: { str: .45, sepia: .28, fps: 16 }, STAR: { str: .45, sepia: .3, fps: 16 },
  CARD3: { str: .45, sepia: .3, fps: 16 }, END: { str: .45, sepia: .32, fps: 16 },
};
const CARDS = {
  CARD1: { level: 1, seed: 3, lines: [{ text: 'Köpenick bei Berlin', italic: true, size: 64 }, { text: '16. Oktober 1906', font: 'Playfair Display SC', weight: 900, size: 84 }] },
  CARD2: { level: 0, seed: 5, shake: .5, lines: [{ text: 'Das', font: 'Playfair Display SC', weight: 900, size: 84 }, { text: 'Verrückteste?', font: 'Playfair Display SC', weight: 900, size: 92 }] },
  CARD3: { level: 2, seed: 7, gap: 1.2, lines: [{ text: 'Der', italic: true, size: 64 }, { text: 'Hauptmann', font: 'Playfair Display SC', weight: 900, size: 116 }, { text: 'von Köpenick', font: 'Playfair Display SC', weight: 700, size: 76 }] },
};
const SHOTS = { HOOK: SH.hook, RIFLE: SH.rifleShot, TOWN: SH.town, COBBLER: SH.cobbler, PRISON: SH.prison, DOORS: SH.doors, IDEA: SH.idea, STALL: SH.stall,
  STREET: SH.streetShot, OBEY: SH.obey, TRAIN: SH.train, RATHAUS: SH.rathaus, CASH: SH.cash, CALM: SH.calm, PASS: SH.pass, JAIL: SH.jail,
  LAUGH: SH.laughShot, KAISER: SH.kaiser, STAR: SH.star, END: SH.end };
const MASKS = { HOOK: SH.hookMask, STALL: SH.stallMask, END: SH.endMask };

function irisAt(t) {
  const full = 1700;
  if (t < 1.6) return { x: 500, y: 640, r: 8 + full * ss((t - HIT.irisOpen) / 1.45) };
  if (t >= SEC.CALM.t0 && t < SEC.CALM.t1) {
    const [x, y] = SH.calmIrisTarget(Math.floor(t * 16) / 16); let r;
    if (t < HIT.glance - .3) return null;
    if (t < HIT.glance + .1) r = full - (full - 280) * ss((t - (HIT.glance - .3)) / .4);
    else if (t < 67.66) r = 280; else r = 280 * (1 - ss((t - 67.66) / .3));
    return { x, y, r: Math.max(.5, r) };
  }
  if (t >= HIT.irisClose) {
    let r; if (t < 97.0) r = full - (full - 420) * ss((t - HIT.irisClose) / 1.1); else if (t < 97.9) r = 420; else r = 420 * (1 - ss((t - 97.9) / .5));
    return { x: 500, y: 640, r: Math.max(.5, r) };
  }
  return null;
}

export function renderFilm(g, t) {
  RD = RD || new Redraw(FW, FH); FP = FP || new FilmPost(FW, FH);
  const sec = secAt(t), look = LOOK[sec.name], frame = Math.floor(t * 24 + 1e-6);
  const ta = Math.floor(t * look.fps + 1e-6) / look.fps, lt = Math.max(0, ta - sec.t0);
  fg.setTransform(1, 0, 0, 1, 0, 0); fg.globalAlpha = 1; fg.globalCompositeOperation = 'source-over'; fg.filter = 'none';
  mg.setTransform(1, 0, 0, 1, 0, 0); mg.clearRect(0, 0, FW, FH);
  let src = fc, exposure = 1, hasMask = false;
  const card = CARDS[sec.name];
  if (card) intertitle(fg, FW, FH, card, t - sec.t0);
  else {
    setFrame(ta, { boil: 1 }); IS.sepLine = .5;
    fg.fillStyle = '#fff'; fg.fillRect(0, 0, FW, FH);
    fg.save(); SHOTS[sec.name](fg, lt, ta); fg.restore();
    src = RD.render(fc, { frame });
    if (MASKS[sec.name]) { mg.globalAlpha = .5; MASKS[sec.name](mg, lt, ta); mg.globalAlpha = 1; hasMask = true; }
  }
  const ir = irisAt(t);
  if (ir) {
    if (src !== fc) { fg.setTransform(1, 0, 0, 1, 0, 0); fg.drawImage(src, 0, 0); src = fc; }
    iris(fg, FW, FH, ir.x, ir.y, ir.r, 4);
    if (hasMask) { mg.save(); mg.globalCompositeOperation = 'destination-in'; mg.beginPath(); mg.arc(ir.x, ir.y, Math.max(.1, ir.r), 0, 7); mg.fill(); mg.restore(); }
  }
  if (t < HIT.irisOpen) exposure = .2;
  if (sec.name === 'STAR') exposure = 1 + 1.6 * SH.flashAt(t);
  const fp = { frame, strength: look.str, sepia: look.sepia, crank: look.crank ?? 1, exposure };
  if (card) fp.halation = 1.4;
  if (t > HIT.burn) { fp.exposure = 1 + 6 * ss((t - HIT.burn) / .5); fp.burn = 1 + 8 * ss((t - HIT.burn) / .4); fp.strength = .9; }
  const dev = FP.render(src, fp, hasMask ? mc : null);
  const spill = Math.max(.3, FP.mean * (t > HIT.burn ? 1.6 : 1));
  stage(g, spill);
  g.save(); g.beginPath(); g.roundRect(GATE.x, GATE.y, GATE.w, GATE.h, 20); g.clip();
  g.drawImage(dev, GATE.x, GATE.y);
  damage(g, GATE.x, GATE.y, FW, FH, frame, look.str);
  if (t > HIT.burn + .45) { g.fillStyle = `rgba(255,250,236,${ss((t - HIT.burn - .45) / .3) * (1 - ss((t - HIT.curtainOut - .4) / .5))})`; g.fillRect(GATE.x, GATE.y, FW, FH); }
  if (t > HIT.curtainOut + .4) { g.fillStyle = `rgba(0,0,0,${ss((t - HIT.curtainOut - .4) / .5)})`; g.fillRect(GATE.x, GATE.y, FW, FH); }
  g.restore();
  const open = 1 - ss((t - HIT.curtainOut) / 1.2);
  if (open < 1) curtainsOver(g, open, Math.max(.5, spill));
  subtitle(g, t);
}

// the picture house around the screen: side drapes, a valance on top, the stage apron and footlights below
function stage(g, spill) {
  theatre(g, W, H, GATE, spill, 1);
  // valance with swags
  const vg = g.createLinearGradient(0, 0, 0, 170); vg.addColorStop(0, '#120706'); vg.addColorStop(1, `rgb(${60 + spill * 60 | 0},${18 + spill * 16 | 0},${16 + spill * 12 | 0})`);
  g.fillStyle = vg; g.fillRect(0, 0, W, 150);
  for (let i = 0; i < 6; i++) { const x0 = i * W / 6, x1 = (i + 1) * W / 6; g.beginPath(); g.moveTo(x0, 120); g.quadraticCurveTo((x0 + x1) / 2, 200, x1, 120); g.lineTo(x1, 0); g.lineTo(x0, 0); g.closePath(); g.fill(); }
  g.strokeStyle = 'rgba(200,160,90,.45)'; g.lineWidth = 3; for (let i = 0; i < 6; i++) { const x0 = i * W / 6, x1 = (i + 1) * W / 6; g.beginPath(); g.moveTo(x0, 120); g.quadraticCurveTo((x0 + x1) / 2, 200, x1, 120); g.stroke(); }
  // apron: dark wood, lit by the screen and footlights
  const y0 = GATE.y + GATE.h + 6;
  const ag = g.createLinearGradient(0, y0, 0, H); ag.addColorStop(0, `rgb(${40 + spill * 40 | 0},${26 + spill * 24 | 0},${18 + spill * 14 | 0})`); ag.addColorStop(.35, '#140c08'); ag.addColorStop(1, '#050303');
  g.fillStyle = ag; g.fillRect(0, y0, W, H - y0);
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (let y = y0 + 40; y < H; y += 46) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  const fl = g.createRadialGradient(W / 2, y0, 10, W / 2, y0, 700); fl.addColorStop(0, `rgba(255,200,130,${.1 + spill * .12})`); fl.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = fl; g.fillRect(0, y0, W, 700);
}
function curtainsOver(g, open, spill) {
  const cover = (1 - open) * (W / 2 + 10); if (cover < 1) return;
  const c = mk(W, H), x = c.getContext('2d');
  theatre(x, W, H, { x: W / 2, y: 0, w: 0, h: H }, spill, 1);
  g.drawImage(c, 0, 0, W / 2, H, cover - W / 2, 0, W / 2, H);
  g.drawImage(c, W / 2, 0, W / 2, H, W - cover, 0, W / 2, H);
}

// subtitles: a small black intertitle plate on the apron (never over the picture)
function wrap(g, text, maxW) { const words = text.split(' '), out = []; let line = ''; for (const w of words) { const tt = line ? line + ' ' + w : w; if (g.measureText(tt).width > maxW && line) { out.push(line); line = w; } else line = tt; } if (line) out.push(line); return out; }
export function cueAt(t) { return CUES.find(c => t >= c.t0 && t < c.t1); }
function subtitle(g, t) {
  const c = cueAt(t); if (!c) return;
  const a = Math.min(ss((t - c.t0) / .08), 1 - ss((t - (c.t1 - .08)) / .08));
  g.save(); g.globalAlpha = a;
  g.font = 'italic 400 48px "Old Standard TT"';
  const lines = wrap(g, c.text, 900), lh = 60, ph = 70 + lines.length * lh, py = GATE.y + GATE.h + 40, px = 40, pw = 1000;
  g.fillStyle = CARD_BG; g.beginPath(); g.roundRect(px, py, pw, ph, 6); g.fill();
  g.strokeStyle = CARD_FG; g.lineWidth = 2; g.strokeRect(px + 12, py + 12, pw - 24, ph - 24); g.lineWidth = 1; g.strokeRect(px + 20, py + 20, pw - 40, ph - 40);
  g.fillStyle = CARD_FG; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((l, i) => g.fillText(l, W / 2, py + 35 + lh / 2 + i * lh));
  g.restore();
}

export function events() {
  const ev = [];
  for (const k in SEC) ev.push({ t: SEC[k].t0, type: 'section', name: k });
  for (const k in HIT) ev.push({ t: HIT[k], type: 'hit', name: k });
  return ev.sort((a, b) => a.t - b.t);
}
