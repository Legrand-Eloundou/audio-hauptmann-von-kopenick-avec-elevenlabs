// Tunnel 57, Berlin 1964 (Unglaubliche Fluchten), 1/1/2027 18h. r34: base script (hook, promise, loop ending), light engraving, an animation every ~1.5 s. 87.6 s.
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['WITZ', 2.15], ['BERLIN', 3.60], ['PEOPLE', 6.85], ['WALL', 8.80], ['PROMISE', 10.45], ['WEST', 14.60], ['CELLAR', 16.55], ['FUCHS', 18.80], ['HELPERS', 22.30],
  ['DEEP', 25.00], ['EAST', 26.75], ['MONTHS', 28.95], ['HIGH', 31.90], ['LONG', 34.50], ['UNDER', 37.15], ['WHERE', 39.65], ['COURT', 41.25], ['KLO', 43.55], ['NIGHTS', 45.50],
  ['FAMILY', 48.05], ['CRAWL', 50.10], ['N57', 53.40], ['RECORD', 55.20], ['SOLDIERS', 58.65], ['SHOTS', 61.50], ['SCHULTZ', 62.65], ['HERO', 67.05], ['LIE', 69.40], ['CRAZY', 72.35],
  ['FILES', 74.25], ['SHOT', 77.55], ['HELPER', 80.85], ['END', 84.10],
];
export const DUR = 87.6;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  impact: 0, klo: .44, freiheit: 1.18, witz: 2.70, berlin: 3.72, y1964: 4.86, n57: 6.98, mauer: 9.30, luege: 10.94, ende: 13.42, west: 15.52, keller: 16.74, baeckerei: 17.66,
  fuchs: 19.98, plan: 21.40, n30: 22.88, graebt: 23.92, n10: 25.66, tief: 26.44, osten: 28.04, monate: 29.08, schaufeln: 30.26, eimern: 30.98, hoch: 33.46, n145: 34.82, lang: 36.40,
  mauer2: 38.42, raus: 40.42, hinterhof: 41.66, ost: 42.48, klo2: 44.42, zwei: 45.76, kriechen: 46.60, maenner: 48.18, frauen: 48.76, kinder: 49.40, vieren: 50.74, dunkel: 52.28,
  n57b: 53.52, groesste: 55.64, mauer3: 57.72, nacht: 59.54, grenz: 60.24, schuesse: 61.64, stirbt: 63.54, egon: 64.52, n21: 65.64, ddr: 67.28, helden: 68.64, ermordet: 69.52,
  fluchthelfer: 70.32, verr: 73.12, ende2: 75.20, akten: 76.46, schuss: 78.28, kamerad: 79.34, helfer: 81.12, tod: 82.84, schuld: 83.86, n57c: 85.14, weg: 86.98,
};
