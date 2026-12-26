// Der Kartoffelbefehl (Verrückte Ideen · FOLGE 9) — sections locked to the voice (seconds). r29 « MARA en dessins ».
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['REHOOK', 4.20], ['QUESTION', 8.40], ['PREUSSEN', 10.94], ['BEFEHL', 13.70], ['KBEFEHL', 18.48], ['DOUBT', 20.22], ['DOG', 23.96],
  ['LEGEND', 25.80], ['GUARDS', 27.58], ['NIGHT', 32.04], ['STEAL', 33.90], ['WERT', 36.08], ['MAYBE', 38.82], ['HUNGER', 41.22], ['LESSON', 44.78], ['SIGN', 49.02],
];
export const DUR = 51.6;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  hookEnd: 3.6, c1: 1.62, c2: 2.6, warte: 4.22, knolle: 6.14, write: 8.40, jahr: 11.42, friedrich: 13.72, bauern: 16.16, befehl: 18.64, riechen: 22.0, hunde: 24.42,
  legende: 26.08, soldaten: 28.32, nacht: 30.52, weg: 33.38, stehlen: 35.10, wertvoll: 37.56, niemand: 40.24, hunger: 43.96, lesson: 44.80, alle: 47.60, signoff: 49.04,
};
