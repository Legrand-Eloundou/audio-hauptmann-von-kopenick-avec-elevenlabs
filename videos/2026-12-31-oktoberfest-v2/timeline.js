// Oktoberfest 1810 (Unglaubliche Zufälle). r32: light engraving, Wunder-von-Bern opening (no burst). 71.9 s.
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['PARTY', 1.50], ['MUGS', 3.10], ['CROWD', 4.50], ['NAME', 6.70], ['REHOOK', 8.30], ['QUESTION', 9.50], ['MUNICH', 14.10], ['WEDDING', 17.60],
  ['HOW', 22.70], ['DALL', 25.60], ['IDEA', 30.50], ['RACE', 32.90], ['CHEER', 37.20], ['NAMEW', 40.70], ['WIESN', 45.60], ['REPEAT', 48.60], ['RECORD', 55.60], ['LESSON', 61.20], ['SIGN', 67.00],
];
export const DUR = 70.94;
export const MAP = [[0.0, 0.0, 8.32], [8.57, 14.2, 47.05], [55.87, 9.58, 4.220000000000001], [60.339999999999996, 61.3, 10.600000000000009]];   // new->old time segments (reopen test)
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  impact: 0.0, jahre: 1.96, gaeste: 5.76, okt: 6.96, warte: 8.46, wiesnq: 10.68, write: 11.56, datum: 14.98, ludwig: 18.34, therese: 20.44, ganz: 22.90, wie: 25.02,
  dall: 26.78, major: 27.80, idee: 29.74, rennen: 31.42, galopp: 34.24, volk: 37.54, jubelt: 38.06, paar: 39.20, ehren: 42.82, tw: 44.48, wiesn: 47.94, fest: 49.00, wieder: 52.10, immer: 53.62,
  jahr: 55.84, zahl: 57.22, rekord: 60.22, lesson: 61.44, tradition: 64.56, signoff: 67.18,
};
