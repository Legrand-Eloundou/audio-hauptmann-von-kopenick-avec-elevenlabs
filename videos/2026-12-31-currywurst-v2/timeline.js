// Herta Heuwer & die Currywurst (Verrückte Ideen). r32: light engraving, Wunder-von-Bern opening (no burst). 73.4 s.
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['PLATE', 1.60], ['CAR', 3.30], ['MORE', 4.90], ['NAME', 7.10], ['CW', 8.30], ['REHOOK', 9.50], ['QUESTION', 10.60], ['BERLIN', 14.80], ['IMBISS', 18.40],
  ['RUINS', 23.90], ['SOLDIERS', 25.85], ['MIX', 29.45], ['POUR', 34.60], ['WORKERS', 37.20], ['MARK', 42.60], ['SECRET', 46.80], ['PLAQUE', 48.80], ['VW', 52.70], ['PART', 55.00],
  ['COUNT', 58.95], ['LESSON', 65.80], ['SIGN', 70.50],
];
export const DUR = 72.5;
export const MAP = [[0.0, 0.0, 9.45], [9.7, 14.95, 50.8], [60.75, 10.7, 4.050000000000001], [65.05, 65.95, 7.450000000000003]];   // new->old time segments (reopen test)
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  impact: 0.0, gericht: 1.94, vw: 3.98, autos: 6.08, herta: 7.28, curry: 8.56, warte: 9.62, isst: 11.42, write: 12.64, datum: 15.66, imbiss: 19.62, kant: 21.42, los: 23.06,
  truemmer: 25.08, soldaten: 26.62, pulver: 27.66, ketchup: 28.64, mischt: 30.00, probiert: 30.80, wieder: 31.76, perfekt: 33.28, giesst: 34.96, wurst: 36.40, bau: 37.52, lieben: 39.68,
  mehr: 41.20, jahr: 43.00, marke: 44.80, chillup: 46.10, nie: 48.20, tafel: 50.74, vwq: 53.04, wolfsburg: 54.28, teil: 56.22, nummer: 58.10, zahl: 61.12, autos2: 63.86, lesson: 66.00, groesste: 67.06, signoff: 70.72,
};
