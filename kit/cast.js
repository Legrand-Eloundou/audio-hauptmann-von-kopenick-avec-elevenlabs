// Cast of "Der Hauptmann von Köpenick" (all original drawings). Values are print densities (0 = black, 1 = white).
import { form, stroke, catmull, grey, pathOf } from './engine/ink.js';
import { torsoPoint } from './engine/figure.js';
import { PROFILE_ADULT } from './engine/heads.js';
import { headShape, COP } from './chars.js';

const loop = (pts, n = 5) => catmull(pts, true, n);
const lerp = (a, b, t) => a + (b - a) * t;

// ---- head pieces (head units: 1 = head height, y up is negative) ----
const capF = [[-.42, -.22], [-.44, -.36], [-.3, -.5], [0, -.54], [.32, -.5], [.5, -.4], [.56, -.3], [.4, -.24], [0, -.26]];
const capP = [[-.46, -.14], [-.48, -.3], [-.34, -.48], [0, -.54], [.3, -.48], [.56, -.34], [.66, -.24], [.42, -.2], [0, -.22]];
// Pickelhaube: leather dome + front visor + spike on a cross base
const helmF = [[-.42, -.2], [-.44, -.42], [-.32, -.64], [-.12, -.74], [0, -.76], [.12, -.74], [.32, -.64], [.44, -.42], [.42, -.2], [0, -.24]];
const helmP = [[-.48, -.1], [-.46, -.36], [-.36, -.6], [-.14, -.74], [0, -.76], [.16, -.72], [.36, -.58], [.46, -.34], [.62, -.18], [.4, -.2], [0, -.2]];
const hatF = [[-.5, -.26], [-.33, -.3], [-.3, -.98], [.3, -.98], [.33, -.3], [.5, -.26], [.5, -.2], [-.5, -.2]];
const hatP = [[-.56, -.2], [-.36, -.26], [-.3, -.96], [.32, -.96], [.36, -.26], [.58, -.2], [.58, -.14], [-.56, -.14]];

function pickel(g, H, v = .12, seed = 900) {
  const pts = loop(headShape(H, helmF, helmP), 5);
  form(g, pts, { v, line: H.lw, grad: .3, hatch: .3, seed, shade: { off: H.sc * .06, a: .2, hatch: .2, seed: seed + 1 } });
  // brass front plate (eagle) as a pale shield
  if (H.front > -.3) {
    const c = headShape(H, [[0, -.46]], [[.3, -.44]])[0], r = H.sc * .12, k = H.p > .8 ? .55 : 1;
    const sh = [[c[0], c[1] - r], [c[0] + r * .8 * k, c[1] - r * .5], [c[0] + r * .6 * k, c[1] + r * .6], [c[0], c[1] + r], [c[0] - r * .6 * k, c[1] + r * .6], [c[0] - r * .8 * k, c[1] - r * .5]];
    form(g, loop(sh, 3), { v: .82, line: H.lw * .7, grad: .2, seed: seed + 2 });
  }
  // the spike
  const b = headShape(H, [[0, -.74]], [[0, -.74]])[0], s = H.sc;
  form(g, [[b[0] - s * .09, b[1] + s * .02], [b[0] + s * .09, b[1] + s * .02], [b[0] + s * .05, b[1] - s * .08], [b[0] + s * .015, b[1] - s * .34], [b[0] - s * .015, b[1] - s * .34], [b[0] - s * .05, b[1] - s * .08]], { v: .78, line: H.lw * .8, grad: .3, seed: seed + 3 });
  // chin strap
  const a1 = headShape(H, [[-.4, -.22]], [[-.1, -.12]])[0], a2 = headShape(H, [[-.34, .3]], [[.1, .34]])[0];
  stroke(g, [a1, a2], H.lw * .8, { seed: seed + 4, alpha: .7 });
}
function walrus(g, H, v = .4, curl = 0) {
  const pts = headShape(H, [[-.24 - curl * .08, .2 - curl * .1], [-.08, .19], [0, .2], [.08, .19], [.24 + curl * .08, .2 - curl * .1], [.22, .27], [.1, .26], [0, .25], [-.1, .26], [-.22, .27]],
    [[.12, .22], [.3, .18], [.4, .19], [.46, .2], [.5 + curl * .05, .14 - curl * .08], [.46, .28], [.38, .28], [.33, .27], [.22, .29], [.1, .28]]);
  form(g, loop(pts, 4), { v, line: H.lw * .8, hatch: .2, seed: 911 });
}

const base = (o) => ({ body: 'adult', line: .03, skin: { v: .76 }, handW: .34, neckW: .38, shoe: { v: .1 }, torsoW: 1.0, torsoD: 1.1, ...o });
function buttons(J, pr, g, s, n = 6, v = .86) {
  const c = J.spine[0].c, up = J.up;
  for (let i = 0; i < n; i++) {
    const h = .5 + i * .3, p3 = [c[0] + up[0] * h + .5, c[1] + up[1] * h, 0];
    if (pr.D(p3) < -.15) continue;
    const q = pr.P(p3); g.fillStyle = grey(v); g.beginPath(); g.arc(q[0], q[1], s * .03, 0, 7); g.fill();
  }
}
function belt(J, pr, g, s, v = .1) {
  const c = J.spine[0].c, up = J.up;
  const a = pr.P([c[0] + up[0] * .4 + .46, c[1] + up[1] * .4, .72]), b = pr.P([c[0] + up[0] * .4 + .46, c[1] + up[1] * .4, -.72]);
  stroke(g, [a, b], s * .1, { color: grey(v), seed: 931 });
}

// WILHELM VOIGT, civilian: thin, worn dark coat, flat cap, grey moustache
export const VOIGT = base({
  name: 'Voigt', torsoW: .92, torsoD: 1.0,
  leg: { v: .32, w: [.5, .4, .34], folds: true },
  arm: { v: .3, w: [.42, .36, .3], sleeve: 1 },
  torso: { v: .3, grad: .2 },
  skirt: { front: false, v: .3, top: 1.25, len: 2.7, wz: .72, fx: -.2, hemW: 1.15 },
  torsoDetail(g, J, pr, s) { if (s > 16 && pr.cy > -.3) buttons(J, pr, g, s, 3, .55); },
  head: { skin: .76, jaw: 1.05, chinW: .44, brow: 2.0, lip: .36, profile: PROFILE_ADULT, nose: 1.15,
    beard(g, H) { walrus(g, H, .62, 0); },
    hat(g, H) { form(g, loop(headShape(H, capF, capP), 5), { v: .26, line: H.lw, grad: .2, hatch: .35, seed: 941 }); } },
});
// the same man as CAPTAIN: dark tunic, buttons, belt, Pickelhaube, moustache turned up a little
export const CAPTAIN = base({
  name: 'Captain', torsoW: .96, torsoD: 1.05,
  leg: { v: .14, w: [.54, .44, .38], folds: true },
  arm: { v: .16, w: [.44, .38, .32], sleeve: 1 },
  torso: { v: .16, grad: .2 },
  skirt: { front: false, v: .15, top: 1.25, len: 2.9, wz: .76, fx: -.25, hemW: 1.2 },
  torsoDetail(g, J, pr, s) { if (s > 14 && pr.cy > -.3) { buttons(J, pr, g, s, 6, .88); belt(J, pr, g, s, .06); } },
  head: { skin: .76, jaw: 1.05, chinW: .44, brow: 2.0, lip: .36, profile: PROFILE_ADULT, nose: 1.15,
    beard(g, H) { walrus(g, H, .62, .6); },
    hat(g, H) { pickel(g, H, .1, 951); } },
});
// a SOLDIER (grenadier): lighter tunic, Pickelhaube, no moustache variance
export const SOLDIER = base({
  name: 'Soldier', torsoW: 1.02, torsoD: 1.15,
  leg: { v: .2, w: [.58, .46, .4], folds: false },
  arm: { v: .44, w: [.46, .4, .34], sleeve: 1 },
  torso: { v: .44, grad: .2 },
  torsoDetail(g, J, pr, s) { if (s > 14 && pr.cy > -.3) { buttons(J, pr, g, s, 5, .9); belt(J, pr, g, s, .12); } },
  head: { skin: .74, jaw: 1.1, chinW: .5, brow: 2.0, lip: .4, profile: PROFILE_ADULT, nose: 1.0,
    hat(g, H) { pickel(g, H, .14, 961); } },
});
// the MAYOR: frock coat, top hat, white beard
export const MAYOR = base({
  name: 'Mayor', torsoW: 1.18, torsoD: 1.45,
  leg: { v: .5, w: [.56, .46, .4], folds: true },
  arm: { v: .12, w: [.5, .44, .36], sleeve: 1 },
  torso: { v: .12, grad: .2 },
  skirt: { front: false, v: .12, top: 1.3, len: 3.0, wz: .9, fx: -.3, hemW: 1.25 },
  collar(g, J, pr, s, lw) { const T = (xf, y, xs) => torsoPoint(J, pr, xf, y, xs); if (pr.cy > -.3) form(g, loop([T(-.22, 2.1, .2), T(0, 1.55, .44), T(.22, 2.1, .3), T(0, 2.4, .24)], 3), { v: .93, line: lw * .8, seed: 971 }); },
  head: { skin: .78, jaw: 1.1, chinW: .5, brow: 1.8, lip: .4, profile: PROFILE_ADULT, nose: 1.0,
    beard(g, H) { const pts = headShape(H, [[-.3, .08], [-.2, .3], [0, .48], [.2, .3], [.3, .08], [.15, .2], [0, .24], [-.15, .2]], [[.05, .1], [.1, .32], [.32, .46], [.44, .3], [.44, .16], [.34, .22], [.24, .22], [.12, .14]]); form(g, loop(pts, 4), { v: .9, line: H.lw * .8, seed: 972 }); },
    hat(g, H) { form(g, loop(headShape(H, hatF, hatP), 3), { v: .08, line: H.lw, grad: .3, hatch: .3, seed: 973 }); } },
});
// the KAISER (a generic emperor figure: white tunic, eagle helmet, upturned moustache)
export const KAISER = base({
  name: 'Kaiser', torsoW: 1.06, torsoD: 1.2,
  leg: { v: .14, w: [.56, .46, .4], folds: true },
  arm: { v: .86, w: [.46, .4, .34], sleeve: 1 },
  torso: { v: .86, grad: .2 },
  torsoDetail(g, J, pr, s) { if (s > 14 && pr.cy > -.3) { buttons(J, pr, g, s, 6, .5); belt(J, pr, g, s, .5); } },
  head: { skin: .78, jaw: 1.08, chinW: .48, brow: 2.0, lip: .38, profile: PROFILE_ADULT,
    beard(g, H) { walrus(g, H, .2, 1.2); },
    hat(g, H) { pickel(g, H, .85, 981); } },
});
export const CLERK = base({
  name: 'Clerk', torsoW: 1.0, torsoD: 1.1,
  leg: { v: .4, w: [.52, .42, .36] }, arm: { v: .55, w: [.44, .38, .32], sleeve: .5, foreW: [.3, .24] },
  torso: { v: .55, grad: .2 },
  head: { skin: .8, jaw: 1, chinW: .46, brow: 1.8, lip: .38, profile: PROFILE_ADULT,
    hairMass: { v: .2, top: -.2, nape: .2, temple: .2 } },
});
export { COP };

// ---- the uniform alone (on a hanger / dummy), in the one colour ----
// draws into g; if `col` is given it is drawn as flat colour (for the colour mask)
export function uniformAlone(g, x, y, s, o = {}) {
  const c = o.col, F = (pts, st) => c ? (pathOf(g, pts), g.fillStyle = st.col || c, g.fill()) : form(g, pts, st);
  // hook + hanger
  if (!c) {
    stroke(g, [[x, y - s * .55], [x, y - s * .4]], s * .02, { seed: 1001 });
    stroke(g, catmull([[x + s * .06, y - s * .62], [x, y - s * .66], [x - s * .05, y - s * .6], [x, y - s * .52]], false, 4), s * .018, { seed: 1002 });
  }
  // tunic body: shoulders, chest, skirt flaring to the hem
  const body = loop([[x - s * .34, y - s * .36], [x - s * .12, y - s * .42], [x, y - s * .4], [x + s * .12, y - s * .42], [x + s * .34, y - s * .36],
    [x + s * .32, y + s * .1], [x + s * .3, y + s * .3], [x + s * .38, y + s * .62], [x, y + s * .66], [x - s * .38, y + s * .62], [x - s * .3, y + s * .3], [x - s * .32, y + s * .1]], 4);
  F(body, { v: .22, line: s * .012, grad: .3, seed: 1003, shade: s * .04 });
  // sleeves hanging
  for (const k of [-1, 1]) {
    const sl = loop([[x + k * s * .3, y - s * .37], [x + k * s * .42, y - s * .3], [x + k * s * .46, y + s * .2], [x + k * s * .44, y + s * .4], [x + k * s * .34, y + s * .4], [x + k * s * .33, y + s * .1]], 4);
    F(sl, { v: .18, line: s * .012, grad: .3, seed: 1004 + k });
    // red cuff
    const cf = loop([[x + k * s * .34, y + s * .32], [x + k * s * .45, y + s * .32], [x + k * s * .44, y + s * .4], [x + k * s * .34, y + s * .4]], 2);
    F(cf, { v: .5, line: s * .008, seed: 1006 + k, col: c ? '#a3262a' : null });
  }
  // red stand collar
  const col = loop([[x - s * .13, y - s * .44], [x + s * .13, y - s * .44], [x + s * .12, y - s * .36], [x - s * .12, y - s * .36]], 2);
  F(col, { v: .5, line: s * .01, seed: 1008, col: c ? '#a3262a' : null });
  if (!c) {
    // buttons, belt, skirt split
    for (let i = 0; i < 7; i++) { g.fillStyle = grey(.9); g.beginPath(); g.arc(x, y - s * .32 + i * s * .085, s * .014, 0, 7); g.fill(); }
    form(g, [[x - s * .33, y + s * .2], [x + s * .33, y + s * .2], [x + s * .32, y + s * .26], [x - s * .32, y + s * .26]], { v: .08, line: s * .006, seed: 1009 });
    form(g, [[x - s * .05, y + s * .19], [x + s * .05, y + s * .19], [x + s * .05, y + s * .27], [x - s * .05, y + s * .27]], { v: .8, line: s * .006, seed: 1010 });
    stroke(g, [[x, y + s * .3], [x, y + s * .64]], s * .008, { seed: 1011, alpha: .7 });
  }
  if (o.helmet !== false) helmetAlone(g, x, y - s * .62 - (o.helmetLift || 0), s * .32, o);
}
export function helmetAlone(g, x, y, s, o = {}) {
  const c = o.col;
  const dome = loop([[x - s * .5, y], [x - s * .48, y - s * .3], [x - s * .3, y - s * .52], [x, y - s * .6], [x + s * .3, y - s * .52], [x + s * .48, y - s * .3], [x + s * .5, y], [x + s * .72, y + s * .1], [x, y + s * .06], [x - s * .62, y + s * .1]], 5);
  if (c) { pathOf(g, dome); g.fillStyle = '#1c2340'; g.fill(); return; }
  form(g, dome, { v: .12, line: s * .03, grad: .34, seed: 1021, shade: s * .08 });
  form(g, [[x - s * .08, y - s * .58], [x + s * .08, y - s * .58], [x + s * .03, y - s * .7], [x + s * .015, y - s * 1.05], [x - s * .015, y - s * 1.05], [x - s * .03, y - s * .7]], { v: .8, line: s * .02, grad: .3, seed: 1022 });
  form(g, loop([[x, y - s * .42], [x + s * .16, y - s * .32], [x + s * .12, y - s * .12], [x, y - s * .04], [x - s * .12, y - s * .12], [x - s * .16, y - s * .32]], 3), { v: .84, line: s * .02, seed: 1023 });
}
