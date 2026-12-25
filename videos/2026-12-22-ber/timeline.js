// Der BER (Skandale · FOLGE 2) — sections locked to the voice (seconds).
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['REHOOK', 5.90], ['BERLIN', 9.40], ['AIRPORT', 11.90], ['PACKED', 15.50], ['INSPECT', 19.90], ['TEST', 22.40], ['FAIL', 26.70], ['NEIN', 28.70], ['NOAIR', 30.45],
  ['QUESTION', 33.10], ['JOKE', 37.40], ['LIST', 39.65], ['GHOST', 43.25], ['DELAY', 49.60], ['LAUGH', 53.35], ['WORKERS', 55.80], ['LANDING', 61.10], ['SAFE', 65.15], ['LESSON', 68.10], ['SIGN', 72.75],
];
export const DUR = 78.2;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  c1: 1.63, c2: 2.83, c3: 4.31, warte: 6.07, verrueckt: 7.41, jahr: 10.49, ber: 13.83, koffer: 15.77, feier: 17.12, tickets: 18.51, pruefer: 21.08, brennt: 24.47, rauch: 25.22,
  funkt: 27.55, nein: 29.82, kein: 30.56, question: 33.25, write: 35.64, witz: 39.1, liste: 39.97, zahl: 41.7, sbahn: 45.41, luft: 47.66, verschoben: 50.61, wieder1: 51.76, wieder2: 52.65,
  lacht: 54.47, bau: 56.32, rep: 58.09, landing: 61.84, flugzeuge: 64.34, sicher: 67.38, lesson: 68.23, courage: 69.29, signoff: 72.87, end: 76.1,
};
