// Die Kaffeeriecher (Verrückte Ideen · FOLGE 5) — sections locked to the voice (seconds).
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['PRUSSIA', 4.30], ['KITCHEN', 7.70], ['BEANS', 9.34], ['SMELL', 11.99], ['SNIFF', 14.42], ['NOSE', 16.69], ['WHO', 17.86], ['VET', 19.47], ['MANY', 22.10],
  ['KING', 24.87], ['WHY', 27.54], ['COINS', 29.50], ['DECREE', 32.04], ['SOUP', 33.24], ['BEER', 36.90], ['QUESTION', 38.17], ['STATE', 42.12], ['FINE', 46.36], ['CLEVER', 49.16],
  ['NIGHT', 51.09], ['SMUGGLE', 52.28], ['ROOTS', 53.52], ['CHICORY', 55.69], ['CUP', 56.70], ['DEATH', 59.39], ['FREE', 61.52], ['GONE', 64.06], ['TODAY', 65.92], ['LESSON', 69.18], ['SIGN', 73.05],
];
export const DUR = 78.6;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  c1: 1.2, c2: 2.4, c3: 3.4, prussia: 5.06, year: 6.0, c4: 6.9, kitchen: 7.7, beans: 9.34, smell: 11.99, man: 14.42, nose: 16.69, who: 17.86, vet: 19.47, wound: 20.67, many: 22.1,
  king: 24.87, fried: 26.1, why: 27.54, coins: 29.5, decree: 32.04, soup: 33.24, healthy: 35.64, beer: 37.02, question: 38.17, write: 41.09, state: 42.12, teuer: 44.6, fine: 47.2,
  clever: 49.16, night: 51.09, smuggle: 52.28, roots: 53.52, chicory: 55.69, cup: 56.7, death: 59.39, free: 62.6, gone: 64.06, today: 65.92, more: 67.6, lesson: 69.18, courage: 70.03,
  signoff: 73.05, end: 76.45,
};
