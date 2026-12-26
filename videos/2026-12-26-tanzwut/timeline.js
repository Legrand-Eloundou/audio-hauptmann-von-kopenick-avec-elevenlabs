// Die Tanzwut von Straßburg (Rätsel & Geheimnisse · FOLGE 2) — sections locked to the voice (seconds). r29 « MARA en dessins ».
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['REHOOK', 3.80], ['QUESTION', 7.20], ['STADT', 9.80], ['TROFFEA', 13.10], ['SILENT', 16.10], ['SPREAD', 18.55], ['HUNDREDS', 21.65],
  ['DOCTORS', 23.60], ['SOLUTION', 27.20], ['STAGE', 29.25], ['WORSE', 32.00], ['DEATH', 34.55], ['SHRINE', 37.25], ['MYSTERY', 40.80], ['LESSON', 43.90], ['SIGN', 48.45],
];
export const DUR = 53.2;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  c1: 1.08, c2: 2.3, warte: 3.90, mit: 6.12, write: 7.34, jahr: 11.26, tanzt: 15.16, musik: 16.46, tagelang: 17.24, dreissig: 20.34, hunderte: 22.72,
  heiss: 26.54, weiter: 28.26, buehne: 30.40, musiker: 31.28, schlimmer: 33.74, erschoepfung: 35.46, veit: 38.56, spuk: 39.98, niemand: 42.84, lesson: 44.04, angst: 44.96, signoff: 48.56,
};
