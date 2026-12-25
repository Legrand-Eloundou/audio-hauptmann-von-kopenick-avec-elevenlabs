// Margarete Steiff (Verrückte Ideen · FOLGE 4) — sections locked to the voice (seconds).
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['WORLD', 2.58], ['TOWN', 5.40], ['CHILD', 7.08], ['LEGS', 11.45], ['ARM', 13.14], ['GOSSIP', 14.89], ['SEW', 17.90], ['MACHINE', 20.74], ['LEFT', 23.16],
  ['FELT', 25.57], ['CUSHION', 29.65], ['PLAY', 31.15], ['QUESTION', 33.73], ['FIRM', 37.09], ['CHAIR', 40.0], ['SALES', 41.9], ['ANIMALS', 44.17], ['RICHARD', 46.4], ['JOINTS', 48.5],
  ['FAIR', 50.68], ['NOBODY', 53.80], ['AMERICAN', 55.24], ['ORDER', 57.80], ['HIT', 59.81], ['TEDDY', 61.74], ['BUTTON', 62.96], ['LESSON', 66.21], ['SIGN', 70.72],
];
export const DUR = 76.8;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  world: 2.58, town: 5.4, child: 7.08, polio: 9.6, legs: 11.45, arm: 13.14, gossip: 14.89, never: 16.18, sew: 17.9, pain: 19.68, machine: 20.74, left: 23.61, felt: 25.57, elephant: 27.8,
  cushion: 29.65, play: 31.15, question: 33.73, write: 36.15, firm: 37.09, chair: 40.0, sales: 41.9, animals: 44.17, richard: 46.4, joints: 48.5, fair: 50.68, leipzig: 51.84, nobody: 53.8,
  american: 55.24, order: 57.8, three: 58.5, hit: 59.81, teddy: 61.74, button: 62.96, lesson: 66.21, courage: 69.45, signoff: 70.72, end: 74.2,
};
