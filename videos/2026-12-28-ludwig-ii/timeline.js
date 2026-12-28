// Ludwig II. — der Märchenkönig (Skandale). r31 light engraving + MARA burst 0–1.5 s. 75.2 s.
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['CASTLE', 2.10], ['NAME', 5.60], ['FAIRY', 7.20], ['REHOOK', 8.55], ['QUESTION', 9.80], ['BAYERN', 14.10], ['KING', 17.00], ['OPERA', 19.90], ['BUILD', 22.70],
  ['MORE', 27.10], ['MONEY', 31.45], ['DEBT', 32.90], ['DECLARE', 38.20], ['DOCTOR', 43.10], ['BERG', 45.75], ['WALK', 49.80], ['DEAD', 53.60], ['MYSTERY', 56.30], ['OPEN', 59.40],
  ['TODAY', 63.20], ['LESSON', 67.30], ['SIGN', 72.35],
];
export const DUR = 75.2;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  bang: 1.50, millionen: 3.64, ludwig: 5.86, maerchen: 7.44, warte: 8.76, verrueckt: 10.66, write: 11.76, jahr: 14.62, koenig: 19.12, opern: 20.54, bau: 22.90, neuschwanstein: 25.94,
  baut: 27.46, linderhof: 28.78, herren: 30.44, geld: 31.82, schulden: 35.22, juni: 38.58, geisteskrank: 41.84, arzt: 43.46, untersucht: 44.70, berg: 47.20, see: 48.72, ufer: 52.30,
  tot: 55.08, niemand: 58.50, wochen: 59.86, oeffnet: 60.88, heute: 63.42, millionen2: 65.34, lesson: 67.50, traum: 68.76, signoff: 72.56,
};
