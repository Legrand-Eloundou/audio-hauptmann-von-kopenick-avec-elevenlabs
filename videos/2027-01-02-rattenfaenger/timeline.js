// Der Rattenfänger von Hameln 1284 (Rätsel & Geheimnisse), 2/1/2027 18h. r34: base script (hook, promise, loop ending), light engraving, an animation every ~1.5 s. 79.4 s.
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['GONE', 1.80], ['DAY', 3.00], ['HAMELN', 5.50], ['DATE', 6.40], ['CHRONIK', 9.95], ['PROMISE', 12.90], ['LEGEND', 16.85], ['PIPER', 18.60], ['RATS', 21.60],
  ['PLAY', 24.70], ['FOLLOW', 26.60], ['WESER', 28.43], ['PAY', 32.30], ['LEAVE', 34.60], ['BACK', 36.05], ['CHURCH', 37.85], ['AGAIN', 39.70], ['KIDS', 41.30], ['MOUNTAIN', 43.50],
  ['FOREVER', 45.50], ['REAL', 47.05], ['STREET', 49.45], ['WHAT', 56.20], ['EAST', 58.70], ['CRAZY', 65.55], ['NORATS', 67.35], ['LATER', 70.65], ['PLAGUE', 73.75], ['END', 77.90],
];
export const DUR = 79.41;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  impact: 0, kinder: .62, weg: 1.90, tag: 4.16, hameln: 5.62, datum: 6.50, y1284: 7.74, chronik: 11.46, ende: 15.66, legende: 17.16, mann: 18.90, bunt: 19.34, stadt: 20.80,
  ratten: 23.22, befreien: 23.78, pfeife: 25.54, folgen: 27.80, weser: 29.40, ertrinken: 30.60, bezahlen: 33.60, geht: 35.14, zurueck: 36.86, kirche: 39.14, wieder: 40.42,
  kinder2: 42.56, berg: 44.72, immer: 45.82, echt: 48.56, strasse: 51.16, trauer: 52.38, musik: 53.12, bungelosen: 54.56, passiert: 57.56, osten: 62.82, doerfer: 64.12,
  verr: 66.40, keine: 69.66, ratten2: 69.94, n300: 71.60, spaeter: 72.52, plage: 74.58, nie: 76.38, uebrig: 77.98, nur: 78.68,
};
