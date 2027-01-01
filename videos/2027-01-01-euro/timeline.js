// Euro-Bargeld 1.1.2002 (Unglaubliche Zufälle / Verrückte Ideen), 1/1/2027 12h. r34: base script (hook, promise, loop ending), light engraving, an animation every ~1.5 s. 76.7 s.
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['POOF', 1.90], ['DATE', 3.20], ['Y25', 5.50], ['PROMISE', 8.30], ['MIDNIGHT', 12.70], ['NOTES', 15.60], ['STARS', 17.65], ['KIT', 19.90], ['PAY', 24.05],
  ['RATE', 28.05], ['DIGITS', 31.15], ['HEAD', 35.30], ['PRICES', 39.85], ['BOTH', 42.40], ['GONE', 45.15], ['FEEL', 47.05], ['TEURO', 50.90], ['WORD', 53.60], ['CRAZY', 56.50],
  ['BANK', 58.65], ['BILLIONS', 64.05], ['HIDE', 67.95], ['YOU', 71.45], ['END', 73.40],
];
export const DUR = 76.67;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  impact: 0, nacht: .2, war: .48, dmark: .88, einfach: 2.02, datum: 3.32, y2002: 4.02, heute: 5.62, n25: 6.48, dmark2: 9.2, wert: 10.46, ende: 11.88, mitternacht: 12.96, euro: 14.04,
  scheine: 15.96, muenzen: 16.90, zwoelf: 17.88, gleich: 18.58, vorher: 20.70, vorg: 21.72, kit: 22.94, zwanzig: 24.66, zehn: 26.06, muenzen2: 27.78, kurs: 28.72, zunge: 30.02,
  eins: 31.28, rate: 32.5, mark: 34.5, kopf: 37.02, mal2: 37.84, broetchen: 40.08, bier: 40.98, miete: 41.72, februar: 42.86, beiden: 44.10, geschichte: 46.16, gefuehl: 48.18,
  teurer: 49.68, wort: 52.0, teuro: 52.86, wdj: 54.46, y2002b: 55.24, verr: 57.48, bundesbank: 58.78, um: 61.56, frist: 62.18, kostenlos: 63.12, zwoelfmrd: 65.26, nie: 66.6,
  schub: 68.68, spar: 69.5, jacken: 70.46, dir: 72.38, nacht2: 75.26, denn: 76.04,
};
