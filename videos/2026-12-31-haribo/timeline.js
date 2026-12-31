// Haribo, Bonn 1920 (Verrückte Ideen). r34: back to the base script (hook, promise, loop ending), light engraving, an animation every ~1.5 s. 78.2 s.
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['KESSEL', 1.50], ['HARIBO', 3.10], ['BONN', 5.50], ['HANS', 8.10], ['ALLES', 10.50], ['PROMISE', 12.20], ['TILES', 14.45], ['DATE', 16.45], ['KITCHEN', 19.70],
  ['GEAR', 22.80], ['NOMORE', 28.40], ['GERTRUD', 29.60], ['PACK', 32.65], ['RIDE', 34.30], ['Y1922', 37.00], ['FAIR', 39.55], ['IDEA', 42.40], ['GUMMY', 44.15], ['TANZ', 46.35],
  ['SOFT', 48.30], ['PFENNIG', 49.45], ['KIDS', 52.40], ['FACTORY', 53.90], ['WORLD', 56.80], ['Y1960', 59.70], ['GOLD', 63.25], ['MILLI', 64.40], ['NAME', 67.25], ['SILBEN', 68.75],
  ['HA', 70.70], ['RI', 72.20], ['BO', 73.70], ['END', 75.05],
];
export const DUR = 78.17;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  impact: 0.0, zucker: 0.54, kessel: 1.58, kessel2: 2.2, daraus: 3.18, haribo: 4.22, bonn: 5.6, y1920: 6.08, hans: 9.74, alles: 10.56, haribo2: 12.92, ende: 15.58, datum: 16.64, firma: 18.84,
  kessenich: 21.74, ausr: 23.12, marmor: 24.38, hocker: 25.70, herd: 26.64, walze: 27.56, nicht: 29.0, gertrud: 30.20, erste: 31.22, fahrrad: 34.40, selbst: 35.58, y1922: 37.22,
  baeren: 41.36, idee: 43.32, fruchtgummi: 45.06, tanzbaer: 46.52, geboren: 47.38, weich: 48.36, suess: 49.16, zwei: 49.92, pfennig: 51.60, kinder: 52.72, fabrik: 55.96, welt: 58.18,
  y1960: 59.76, namen: 62.44, gold: 63.36, milliarden: 65.58, name2: 67.78, silben: 69.84, ha: 70.76, ri: 72.26, bo: 73.74, bonn2: 74.40, anfang: 76.76, war: 77.64,
};
