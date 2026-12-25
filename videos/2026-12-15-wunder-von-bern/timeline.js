// Das Wunder von Bern — Fritz Walter (Unglaubliche Zufälle · FOLGE 2) — sections locked to the voice (seconds).
// First 10 s: a visual change every 1–1.5 s (rule of 2026-12-14).
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['BALL', 1.25], ['RAIN', 3.08], ['TROPHY', 4.20], ['NAME', 5.75], ['TEAM', 7.10], ['YEAR', 8.30], ['CAMP', 9.22],
  ['GATE', 11.17], ['TRAIN', 13.21], ['LIST', 16.72], ['GUARD', 18.28], ['SAAR', 22.32], ['STAY', 25.97], ['MALARIA', 27.33],
  ['SUN', 31.99], ['RAINJOY', 33.66], ['BERN', 35.73], ['HUNGARY', 38.89], ['EIGHT', 41.69], ['ZERO', 45.59], ['DOWNPOUR', 48.11],
  ['STUDS', 50.62], ['EQUAL', 55.40], ['RAHN', 56.67], ['WIN', 60.04], ['WETTER', 62.74], ['SAVED', 66.12], ['SIGN', 71.10],
];
export const DUR = 77.0;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  ball: 1.25, rain: 3.08, trophy: 4.2, name: 5.75, team: 7.1, year: 8.3, wire: 9.3, gate: 11.17, train: 13.21, list: 17.2,
  guard: 18.3, saar: 24.6, stay: 26.0, malaria: 28.3, sun: 32.0, rainjoy: 33.7, bern: 37.96, hungary: 39.58, eight: 43.6,
  zero: 46.6, silence: 47.9, downpour: 48.9, mud: 50.7, studs: 52.6, equal: 55.4, shot: 59.2, three: 60.04, win: 60.9,
  wetter: 64.7, saved: 66.12, final: 69.6, sign: 71.1, end: 74.6,
};
