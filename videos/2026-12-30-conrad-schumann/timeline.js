// Conrad Schumann, Bernauer Straße 1961 (Unglaubliche Fluchten). r32: light engraving, Wunder-von-Bern opening (no burst). 69.3 s.
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['PHOTO', 1.90], ['FAMOUS', 3.50], ['NAME', 5.10], ['REHOOK', 6.50], ['QUESTION', 7.60], ['BERLIN', 12.10], ['DIVIDE', 16.30], ['WIRE', 18.80], ['STREET', 21.80],
  ['SOLDIER', 25.20], ['WEST', 27.80], ['HESIT', 31.70], ['CLOCK', 37.30], ['RUN', 40.20], ['JUMP', 41.80], ['PHOTOG', 46.30], ['POLICE', 51.40], ['WORLD', 55.10], ['LESSON', 60.60], ['SIGN', 64.40],
];
export const DUR = 69.3;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  impact: 0.0, foto: 2.78, welt: 3.88, conrad: 5.32, warte: 6.64, getraut: 8.52, write: 9.52, datum: 13.18, nacht: 16.62, geteilt: 17.66, draht: 20.50, bernauer: 22.28, grenz: 24.04,
  conrad2: 25.36, alt: 26.62, rufen: 29.14, komm: 30.24, zoegert: 32.14, schaut: 33.32, links: 35.26, rechts: 36.14, datum2: 37.54, uhr: 38.82, rennt: 40.86, springt: 42.14, wirft: 44.08, mp: 44.68,
  foto2: 48.32, leibing: 49.32, klick: 50.66, polizei: 52.28, sicher: 54.44, fotow: 55.62, weltw: 56.72, symbol: 58.76, lesson: 60.78, sprung: 62.28, signoff: 64.56,
};
