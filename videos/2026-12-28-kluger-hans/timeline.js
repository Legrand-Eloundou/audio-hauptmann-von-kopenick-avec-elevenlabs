// Der Kluge Hans (Verrückte Ideen). r31 light engraving + MARA burst 0–1.5 s. 78.6 s.
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['SECRET', 2.20], ['NAME', 5.40], ['REHOOK', 7.00], ['QUESTION', 8.20], ['BERLIN', 13.40], ['OSTEN', 15.90], ['ASK', 20.90], ['TAP', 23.90], ['SKILLS', 30.60],
  ['PRESS', 34.30], ['EXPERTS', 36.60], ['PFUNGST', 41.90], ['TEST', 45.70], ['FACES', 52.10], ['NOD', 54.90], ['GENIUS', 61.40], ['EFFECT', 65.15], ['LESSON', 69.15], ['SIGN', 73.90],
];
export const DUR = 78.6;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  bang: 1.50, forscher: 3.74, geheimnis: 4.34, hans: 5.56, warte: 7.20, rechnen: 9.72, write: 10.90, jahr: 14.34, osten: 16.12, hof: 19.88, frage: 22.40, huf: 24.44,
  t1: 26.06, t2: 26.66, t3: 27.42, t4: 28.24, t5: 28.78, richtig: 29.16, rechnet: 31.06, buchst: 32.04, uhr: 33.36, zeitungen: 34.58, experten: 36.82, kein: 39.90, betrug: 41.10,
  pfungst: 43.68, antwort: 47.24, falsch: 50.08, immer: 51.08, gesichter: 54.02, kopf: 57.70, winzig: 58.00, stop: 59.86, genie: 63.56, effekt: 67.44, lesson: 69.34, hinschaut: 70.72, signoff: 74.12, morgen: 76.00,
};
