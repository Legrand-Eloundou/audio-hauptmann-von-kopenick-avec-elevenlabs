// Fröbel und der verbotene Kindergarten (Verrückte Erfindungen & Befehle · FOLGE 2) — sections locked to the voice (seconds).
// First 10 s: a visual change every 1–1.5 s (rule of 2026-12-14).
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['BAN', 2.76], ['THUR', 4.96], ['YEAR', 5.77], ['BABY', 7.71], ['MOTHER', 9.65], ['LONELY', 12.26],
  ['IDEA', 13.76], ['PLANT', 16.20], ['DRILL', 18.22], ['GARDENER', 20.84], ['YEAR2', 21.96], ['OPEN', 24.51], ['TOYS', 26.52],
  ['NAME', 28.79], ['SPREAD', 31.60], ['BAN51', 35.47], ['GOTTLOS', 39.88], ['WHY', 42.01], ['NEPHEW', 44.37], ['QUESTION', 50.91],
  ['DEATH', 53.56], ['REOPEN', 57.78], ['TODAY', 60.77], ['LESSON', 65.19], ['SIGN', 69.99],
];
export const DUR = 76.2;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  ban: 3.4, thur: 4.96, year: 5.9, baby: 7.71, mother: 9.65, lonely: 12.26, idea: 13.76, plant: 16.2, drill: 18.22, care: 19.5,
  gardener: 20.84, year2: 22.0, blank: 23.1, open: 24.51, toys: 26.52, blocks: 27.4, song: 28.0, name: 28.79, sign: 30.57,
  spread: 31.6, cities: 33.0, ban51: 35.9, verbot: 37.8, gottlos: 39.88, why: 42.01, mixup: 42.97, nephew: 44.37, book: 45.8,
  pot: 48.17, question: 50.91, write: 52.7, death: 53.56, never: 55.55, reopen: 57.78, today: 60.77, english: 62.6, world: 64.0,
  lesson: 65.19, idea2: 65.98, stop: 68.0, signoff: 69.99, end: 73.4,
};
