// Dinner for One (Unglaubliche Zufälle), 31/12 18h. r34: base script (hook, promise, loop ending), light engraving, an animation every ~1.5 s. 75.1 s.
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['TV', 1.10], ['BUTLER', 2.55], ['SKETCH', 4.95], ['BW', 7.80], ['PROMISE', 10.45], ['BLACKPOOL', 14.65], ['FRANK', 16.40], ['STAGE', 19.45], ['NAMES', 22.10],
  ['BEGEIST', 24.45], ['Y1963', 25.55], ['HAMBURG', 27.70], ['CAMERA', 29.85], ['STORY', 33.05], ['SOPHIE', 34.25], ['TABLE', 37.15], ['PLAYS', 39.45], ['DRINKS', 42.15], ['DRUNK', 43.95],
  ['TIGER', 46.15], ['Y1972', 49.50], ['ONCE', 50.85], ['SILV', 54.35], ['RECORD', 57.10], ['ENGLAND', 60.75], ['Y2018', 61.75], ['WITZ', 66.60], ['TONIGHT', 70.00], ['END', 71.95],
];
export const DUR = 75.13;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  impact: 0.0, schauen: 1.22, millionen: 1.62, butler: 2.94, betrinken: 3.64, sketch: 5.54, dinner: 6.42, sw: 8.0, min18: 8.98, england: 11.28, ende: 13.78, blackpool: 14.78, england2: 15.70,
  showmaster: 17.22, peter: 18.26, buehne: 21.48, freddie: 22.22, may: 23.28, begeistert: 24.86, y1963: 25.66, ndr: 27.92, hamburg: 29.08, aufgez: 30.72, englisch: 32.22, geschichte: 33.28,
  sophie: 34.34, neunzig: 35.50, vier: 37.42, tot: 38.86, james: 40.56, alle: 40.98, trinkt: 42.44, gang: 44.50, betrunkener: 45.18, stolpert: 46.92, tigerfell: 48.08, y1972: 49.64, einmal: 53.12,
  silvester: 54.58, kult: 56.16, wiederholt: 59.84, englaender: 61.02, y2018: 62.02, komplett: 65.84, deutschland: 68.58, heute: 70.24, wieder: 71.38, motto: 72.62, procedure: 73.68,
};
