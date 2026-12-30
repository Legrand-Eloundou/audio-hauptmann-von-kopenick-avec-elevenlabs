// Der Kölner Dom (Verrückte Ideen). r32: light engraving, Wunder-von-Bern opening (no burst). 70.2 s.
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['YEARS', 1.50], ['CRANE', 3.20], ['TOWN', 5.20], ['NAME', 7.60], ['REHOOK', 9.10], ['QUESTION', 10.30], ['KOELN', 15.00], ['KONRAD', 18.90], ['PLAN', 22.40],
  ['MONEY', 26.00], ['STOP', 27.50], ['CRANE2', 32.30], ['CENT', 35.10], ['KING', 40.60], ['DONATE', 46.10], ['FINISH', 48.30], ['TALL', 52.50], ['WAR', 57.80], ['STAND', 61.00], ['LESSON', 62.80], ['SIGN', 67.30],
];
export const DUR = 70.2;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  impact: 0.0, jahre: 0.88, kran: 4.64, turm: 6.74, dom: 7.94, warte: 9.32, domq: 11.44, write: 12.60, datum: 15.94, konrad: 19.80, grund: 21.54, plan: 22.74, kathedrale: 25.06,
  geld: 26.68, knapp: 27.10, stoppt: 29.02, unv: 31.14, sued: 32.78, kranh: 34.38, stehen: 36.00, jh: 36.88, wahr: 38.84, dann: 40.84, koenig: 43.94, grund2: 45.14, buerger: 46.82, spenden: 47.16,
  datum2: 48.58, fertig: 51.72, meter: 52.90, hoechste: 56.12, krieg: 58.58, bomben: 59.62, doch: 61.18, lesson: 62.96, fertig2: 66.24, signoff: 67.52,
};
