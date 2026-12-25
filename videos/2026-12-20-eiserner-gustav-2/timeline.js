// Der Eiserne Gustav (Verrückte Ideen · FOLGE 6) — sections locked to the voice (seconds).
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['BERLIN', 5.20], ['CARS', 8.50], ['FADE', 10.62], ['DRIVERS', 12.69], ['GUSTAV', 14.95], ['YEARS', 17.35], ['EMPTY', 19.45], ['IDEA', 22.21], ['SHOW', 24.63],
  ['HORSE', 27.34], ['PARIS', 28.99], ['LAUGH', 30.37], ['OLDMAN', 31.56], ['KM', 33.48], ['ENEMY', 35.89], ['QUESTION', 38.26], ['START', 41.76], ['WEATHER', 43.56], ['NEWS', 46.06],
  ['CROWD', 47.57], ['ARRIVE', 50.13], ['CHEER', 52.61], ['FAMOUS', 55.17], ['HOME', 58.32], ['BOOK', 62.09], ['CINEMA', 64.80], ['WORLD', 67.05], ['LESSON', 71.35], ['SIGN', 74.86],
];
export const DUR = 80.4;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  c1: 1.2, c2: 2.4, c3: 3.5, berlin: 5.87, year: 6.51, c4: 7.3, cars: 8.5, fade: 10.62, drivers: 12.69, gustav: 14.95, years: 17.35, empty: 19.45, idea: 22.21, show: 24.63,
  horse: 27.34, paris: 28.99, laugh: 30.37, oldman: 31.56, km: 33.48, enemy: 35.89, question: 38.26, write: 40.76, start: 41.76, weather: 43.56, news: 46.06, crowd: 47.57,
  arrive: 50.13, juni: 50.6, cheer: 52.61, jubel: 53.74, famous: 55.17, eisern: 56.61, home: 58.32, tausende: 60.46, book: 62.09, cinema: 64.8, world: 67.05, lesson: 71.35, courage: 72.19,
  signoff: 74.86, end: 78.21,
};
