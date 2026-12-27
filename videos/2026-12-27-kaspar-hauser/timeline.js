// Kaspar Hauser (Rätsel & Geheimnisse). r31 light engraving + MARA burst 0–1.5 s. 82.6 s.
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['NAME', 4.85], ['REHOOK', 6.45], ['QUESTION', 7.65], ['NBG', 12.70], ['BOY', 18.30], ['RIDER', 23.40], ['NAME2', 28.90], ['CELL', 32.40], ['BREAD', 37.10], ['HORSES', 38.95],
  ['DAUMER', 41.30], ['LEARN', 44.70], ['RUMOR', 48.00], ['BABY', 52.10], ['GARDEN', 54.00], ['WOUND', 58.95], ['DEATH', 60.50], ['DNA', 62.95], ['RESULT', 66.85], ['MYSTERY', 69.90],
  ['LESSON', 72.55], ['SIGN', 77.90],
];
export const DUR = 82.6;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  bang: 1.50, niemand: 3.20, kaspar: 5.08, warte: 6.56, prinz: 8.84, write: 9.86, nbg: 12.90, datum: 14.86, junge: 18.64, brief: 22.16, satz: 24.68, reiter: 26.06, vater: 27.72,
  namen: 30.20, spaeter: 32.64, dunkel: 36.08, brot: 37.58, holz: 39.54, lehrer: 41.66, daumer: 43.06, lesen: 45.46, zeichnen: 47.12, geruecht: 48.90, erbprinz: 50.96, baby: 52.70,
  dezember: 54.48, hofgarten: 57.08, stich: 59.48, stirbt: 61.58, dna: 65.94, ergebnis: 67.04, kein: 68.32, raetsel: 71.46, lesson: 72.74, guete: 76.20, signoff: 78.10, morgen: 80.20,
};
