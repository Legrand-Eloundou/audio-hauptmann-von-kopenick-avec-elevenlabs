// Karl Drais, Laufmaschine 1817 (Verrückte Ideen), 2/1/2027 12h. r34: base script (hook, promise, loop ending), light engraving, an animation every ~1.5 s. 85.7 s.
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['WOOD', 2.00], ['MANNHEIM', 4.25], ['NAME', 7.60], ['PROMISE', 9.95], ['WHEELS', 13.55], ['SEAT', 15.20], ['NOPED', 17.45], ['PUSH', 18.80], ['ROLL', 21.20],
  ['ROUTE', 22.80], ['KM', 25.90], ['WHY', 29.65], ['SUMMER', 32.20], ['VOLCANO', 36.30], ['ASH', 41.10], ['HARVEST', 43.10], ['OATS', 45.75], ['HORSES', 47.45], ['NOHORSE', 48.90],
  ['SENSATION', 51.70], ['MOCK', 54.30], ['BAN', 56.70], ['Y1849', 61.95], ['REVOL', 63.60], ['TITLE', 65.45], ['BUERGER', 68.70], ['CRAZY', 71.55], ['FAIL', 73.45], ['PENSION', 75.10],
  ['POOR', 77.00], ['Y1851', 79.90], ['WORLD', 81.50], ['END', 83.90],
];
export const DUR = 85.71;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  impact: 0, laufen: 1.24, maschine: 2.52, holz: 3.20, mannheim: 4.34, datum: 5.14, y1817: 5.94, drais: 8.76, ende: 12.40, raeder: 13.96, sitz: 15.64, lenk: 16.52, pedale: 17.88,
  fuessen: 20.08, rollt: 21.86, relais: 23.74, zurueck: 25.18, n15: 26.24, stunde: 28.60, warum: 29.76, sommer: 35.32, y1815: 36.42, vulkan: 38.78, tambora: 40.08, asche: 41.42,
  himmel: 42.52, friert: 43.56, ernte: 44.56, hafer: 45.84, teuer: 46.48, pferde: 47.56, fahrzeug: 49.76, pferd: 50.74, sensation: 53.22, spotten: 55.12, baron: 56.48,
  verbietet: 58.38, gehweg: 60.22, y1849: 62.10, revolution: 63.76, baden: 64.66, adel: 67.40, buerger: 69.42, verr: 72.38, scheitert: 74.06, pension: 76.04, erfinder: 77.26,
  verarmt: 78.72, y1851: 80.16, welt: 82.88, idee: 83.66, vom: 84.64,
};
