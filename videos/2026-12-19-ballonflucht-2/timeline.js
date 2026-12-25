// Die Ballonflucht (Unglaubliche Fluchten · FOLGE 2) — sections locked to the voice (seconds).
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['KIDS', 2.65], ['DDR', 5.31], ['FATHERS', 8.17], ['EIGHT', 11.89], ['PLAN', 14.32], ['CELLAR', 17.10], ['SECRET', 19.14], ['SHOPS', 22.34], ['SEW', 23.76],
  ['JULY', 25.78], ['LIFT', 27.90], ['FOREST', 29.44], ['STASI', 31.98], ['SEARCH', 33.68], ['QUESTION', 35.32], ['AGAIN', 38.22], ['NEW', 40.0], ['SEPT', 43.47], ['PLATFORM', 46.36],
  ['BURNER', 48.81], ['COLD', 50.11], ['GAS', 52.13], ['MEADOW', 54.80], ['WALK', 57.20], ['POLICE', 58.28], ['WEST', 60.99], ['MADE', 62.95], ['MIN', 64.34], ['LESSON', 66.77], ['SIGN', 70.80],
];
export const DUR = 76.6;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  hook2: 1.3, kids: 2.65, border: 3.8, ddr: 5.31, year: 6.26, fathers: 8.17, wetzel: 9.8, eight: 11.89, four: 12.93, plan: 14.32, balloon: 15.79, cellar: 17.1, keller: 18.18, secret: 19.14, buy: 20.38,
  shops: 22.34, sew: 23.76, july: 25.78, first: 26.58, lift: 27.9, forest: 29.44, short: 30.59, stasi: 31.98, search: 33.68, question: 35.32, write: 37.33, again: 38.22, new: 40.0, bigger: 41.96,
  sept: 43.47, night: 45.04, platform: 46.36, burner: 48.81, cold: 50.11, gas: 52.13, sink: 53.62, meadow: 54.8, where: 56.32, walk: 57.2, police: 58.28, audi: 60.09, west: 60.99, made: 62.95,
  min: 64.34, lesson: 66.77, signoff: 70.8, end: 73.9,
};
