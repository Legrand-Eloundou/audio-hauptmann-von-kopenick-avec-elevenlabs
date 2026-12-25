// Das Ampelmännchen — sections locked to the voice (seconds).
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['UNSCREW', 5.39], ['CARD1', 8.43], ['PEGLAU', 12.23], ['TRAFFIC', 14.64], ['IDEA', 17.06],
  ['ROT', 22.24], ['GRUEN', 25.43], ['HAT', 28.00], ['FIRST', 30.97], ['DDRMAP', 35.14], ['KIDS', 37.13],
  ['WALL', 38.68], ['SWAP', 40.68], ['THIN', 44.19], ['SCRAP', 47.42], ['HECK', 50.64], ['LAMPS', 55.38],
  ['PROTEST', 58.91], ['TEAM', 63.11], ['SOUVENIR', 65.59], ['NIGHT', 69.12], ['CROSS', 71.0], ['ASK', 74.86],
];
export const DUR = 79.0;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  curtain: 0.0, unscrew: 6.9, card1: 8.43, crash: 15.4, bulb: 17.1, sketch: 19.5, rot: 22.24, stopp: 24.49,
  gruen: 25.43, los: 27.26, hat: 28.3, ddr: 29.4, lightOn: 31.3, linden: 34.03, kids: 37.13,
  silence: 38.68, wallFall: 39.64, swap: 42.2, ohneHut: 46.5, scrap: 48.6, heck: 52.0, lamps: 55.38, hearts: 56.81,
  protest: 58.91, win: 62.17, shake: 64.0, kult: 66.8, whisper: 69.12, red: 74.86, green: 76.05, end: 77.2,
};
