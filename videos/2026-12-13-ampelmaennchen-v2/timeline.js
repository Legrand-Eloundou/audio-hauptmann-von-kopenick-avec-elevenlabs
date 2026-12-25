// Das Ampelmännchen — sections locked to the voice (seconds).
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['UNSCREW', 3.04], ['CARD1', 6.08], ['PEGLAU', 9.88], ['TRAFFIC', 12.29], ['IDEA', 14.71],
  ['ROT', 19.89], ['GRUEN', 23.08], ['HAT', 25.65], ['FIRST', 28.62], ['DDRMAP', 32.79], ['KIDS', 34.78],
  ['WALL', 36.33], ['SWAP', 38.33], ['THIN', 41.84], ['SCRAP', 45.07], ['HECK', 48.29], ['LAMPS', 53.03],
  ['PROTEST', 56.56], ['TEAM', 60.76], ['SOUVENIR', 63.24], ['NIGHT', 66.77], ['CROSS', 68.65], ['ASK', 72.51],
];
export const DUR = 76.6;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  curtain: 0, unscrew: 4.55, card1: 6.08, crash: 13.05, bulb: 14.75, sketch: 17.15, rot: 19.89, stopp: 22.14,
  gruen: 23.08, los: 24.91, hat: 25.95, ddr: 27.05, lightOn: 28.95, linden: 31.68, kids: 34.78,
  silence: 36.33, wallFall: 37.29, swap: 39.85, ohneHut: 44.15, scrap: 46.25, heck: 49.65, lamps: 53.03, hearts: 54.46,
  protest: 56.56, win: 59.82, shake: 61.65, kult: 64.45, whisper: 66.77, red: 72.51, green: 73.70, end: 74.85,
};
