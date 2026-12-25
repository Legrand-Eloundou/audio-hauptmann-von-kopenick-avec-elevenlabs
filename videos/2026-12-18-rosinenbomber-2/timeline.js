// Der Rosinenbomber (Verrückte Ideen · FOLGE 3) — sections locked to the voice (seconds).
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['NOPERM', 2.98], ['YEAR', 4.50], ['BLOCK', 6.50], ['PEOPLE', 9.29], ['LIFT', 11.51], ['GOODS', 14.18], ['FENCE', 16.15], ['GUM', 20.77], ['SHARE', 22.54],
  ['SMELL', 24.89], ['PROMISE', 27.14], ['WINGS', 30.51], ['QUESTION', 33.09], ['CHUTES', 36.58], ['RAIN', 39.66], ['UNCLE', 42.45], ['PAPER', 45.02], ['FIRED', 47.31],
  ['GO', 49.35], ['OTHERS', 52.20], ['TONS', 53.80], ['GIRL', 57.18], ['HOUSE', 59.62], ['NEVER', 62.91], ['POST', 64.09], ['MEET', 66.71], ['FRIENDS', 68.61], ['LESSON', 70.66], ['SIGN', 75.07],
];
export const DUR = 81.0;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  noperm: 2.98, year: 4.5, block: 6.5, berlin: 8.0, people: 9.29, lift: 11.51, goods: 14.18, fence: 16.15, name: 18.6, gum: 20.77, share: 22.54, smell: 24.89, promise: 27.14,
  sweets: 28.61, wings: 30.51, wiggle: 31.36, question: 33.09, write: 35.62, chutes: 36.58, rain: 39.66, choc: 41.3, uncle: 42.45, paper: 45.02, fired: 47.98, go: 51.08,
  others: 52.2, tons: 53.8, girl: 57.18, mercedes: 57.9, house: 59.62, chicken: 61.08, never: 62.91, post: 64.09, meet: 66.71, friends: 68.61, lesson: 70.66, smile: 73.6, signoff: 75.07, end: 78.6,
};
