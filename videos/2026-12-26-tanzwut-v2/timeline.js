// Die Tanzwut von Straßburg — v2 LONG (75 s, > 1 min for Creator Rewards). Rätsel & Geheimnisse · FOLGE 2. r30.
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['REHOOK', 3.90], ['QUESTION', 7.50], ['STADT', 9.95], ['HUNGER', 12.95], ['TROFFEA', 18.10], ['SILENT', 21.50], ['SPREAD', 25.50], ['HUNDREDS', 28.15],
  ['DOCTORS', 31.40], ['SOLUTION', 35.20], ['STAGE', 37.50], ['WORSE', 41.50], ['MORE', 43.85], ['DEATH', 45.55], ['PLAN', 48.40], ['WAGON', 50.60], ['SHOES', 54.10],
  ['SHRINE', 56.20], ['MYSTERY', 58.90], ['HISTORIAN', 61.50], ['LESSON', 66.25], ['SIGN', 70.95],
];
export const DUR = 75.8;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  c1: 1.20, c2: 2.38, warte: 4.06, mit: 6.34, write: 7.64, jahr: 11.48, hunger: 14.14, ernte: 15.12, seuchen: 16.26, angst0: 17.06, tanzt: 20.54, musik: 21.90, nacht: 22.74, tagelang: 24.30,
  dreissig: 27.40, vierhundert: 30.28, heiss: 34.56, weiter: 36.26, korn: 38.50, buehne: 39.76, musiker: 40.74, schlimmer: 43.14, mehr: 44.24, erschoepfung: 46.56, plan: 49.88,
  wagen: 51.68, zabern: 53.28, schuhe: 55.00, kreuz: 55.84, spuk: 57.06, niemand: 60.76, historiker: 61.80, hunger2: 63.10, angesteckt: 65.10, lesson: 66.42, angst: 67.36, signoff: 71.10,
};
