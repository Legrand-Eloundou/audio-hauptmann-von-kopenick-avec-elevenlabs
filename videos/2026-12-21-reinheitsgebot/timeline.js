// Das Reinheitsgebot (Verrückte Ideen · FOLGE 7) — sections locked to the voice (seconds).
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['HALLU', 3.71], ['BAVARIA', 5.10], ['TAVERN', 8.03], ['WHAT', 9.74], ['BREWER', 11.79], ['POISON', 14.64], ['PROBLEM', 17.94], ['GRAIN', 19.89], ['BAKER', 22.10],
  ['DUKE', 25.35], ['LAW', 29.04], ['QUESTION', 34.52], ['THREE', 39.28], ['NOTHING', 43.81], ['PRICE', 44.97], ['YEAST', 48.31], ['MICRO', 53.01], ['LEGEND', 56.86], ['TODAY', 61.0], ['LESSON', 64.7], ['SIGN', 69.25],
];
export const DUR = 74.6;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  c1: 1.2, c2: 2.4, hallu: 3.71, bayern: 5.45, c4: 6.9, tavern: 8.03, what: 9.74, brewer: 11.79, poison: 14.64, problem: 17.94, grain: 19.89, brot: 23.6, duke: 25.35, wilhelm: 27.02,
  law: 29.04, year: 29.6, bruder: 32.25, gesetz: 33.56, question: 34.52, write: 38.28, three: 39.28, gerste: 41.76, hopfen: 42.4, wasser: 43.0, nothing: 43.81, preis: 44.97,
  halt: 48.31, hefe: 50.41, micro: 53.01, pilze: 54.6, legend: 56.86, legende: 59.41, today: 61.0, lesson: 64.7, courage: 65.46, signoff: 69.25, end: 72.54,
};
