// Das Bernsteinzimmer — sections locked to the voice (seconds).
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['GRAVE', 5.05], ['CARD1', 7.53], ['ROHDE', 10.35], ['CELLAR', 13.60], ['ROOM', 16.74], ['WONDER', 21.54],
  ['GIFT', 24.02], ['SOLDIERS', 28.26], ['TRUCK', 31.20], ['ROHDE2', 36.14], ['SHOW', 37.28], ['WAR', 41.02], ['FIRE', 44.82],
  ['STAY', 46.36], ['SOVIET', 48.02], ['DEATH', 50.34], ['TYPHUS', 54.43], ['GONE', 58.28], ['DIVER', 62.08], ['MINE', 63.64],
  ['NONE', 66.14], ['QUESTION', 67.84], ['SIGN', 72.05],
];
export const DUR = 77.0;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  grave: 5.6, card1: 7.53, cellar: 14.78, room: 16.74, tons: 18.3, wonder: 21.9, gift: 25.5, soldiers: 28.3, clock: 31.6, crates: 33.5,
  show: 37.6, bomb1: 43.09, bomb2: 43.85, fire: 44.82, soviet: 48.3, dead: 52.6, typhus: 55.28, gone: 59.92, diver: 62.1, mine: 63.7,
  none: 66.6, q1: 67.84, q2: 68.66, q3: 69.65, sign: 72.05, end: 74.6,
};
