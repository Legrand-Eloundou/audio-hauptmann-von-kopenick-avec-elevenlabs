// Tuffi (Unglaubliche Zufälle · FOLGE 4) — sections locked to the voice (seconds).
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['WUPPERTAL', 5.40], ['CIRCUS', 8.50], ['DIRECTOR', 10.70], ['TUFFI', 13.70], ['BAHN', 15.60], ['YOUNG', 20.00], ['PRESS', 22.10], ['DEPART', 26.60], ['INSIDE', 28.30],
  ['PANIC', 30.30], ['STOMP', 31.90], ['BREAK', 34.30], ['QUESTION', 36.90], ['FALL', 40.60], ['WATER', 42.40], ['BREATH', 43.90], ['UP', 45.60], ['MUD', 47.55], ['NOFOTO', 51.30],
  ['INBAHN', 55.55], ['MONTAGE', 57.95], ['LIFE', 60.27], ['BRONZE', 63.55], ['LESSON', 68.00], ['SIGN', 72.15],
];
export const DUR = 77.7;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  c1: 1.22, c2: 2.2, c3: 3.47, c4: 4.53, wupp: 5.67, juli: 6.87, zirkus: 8.82, althoff: 9.13, direktor: 11.23, idee: 12.45, werbung: 12.93, tuffi: 14.77, schwebe: 15.73,
  fluss: 18.72, wupper: 18.97, vier: 20.84, foto: 22.15, reporter: 23.05, gaeste: 23.75, draengen: 24.63, faehrt: 26.9, ruckelt: 28.51, eng: 29.65, panik: 31.27,
  trampelt: 32.17, stoesst: 32.93, wand: 33.64, durch: 34.82, seite: 35.78, question: 36.94, write: 39.69, stuerzt: 40.96, tiefe: 41.71, wupper2: 43.13, atem: 44.7,
  aber: 45.65, steht: 46.34, auf: 46.91, wasser: 48.43, schlamm: 49.39, kratzer: 50.68, verrueckt: 51.74, kein: 53.17, foto2: 54.31, bahn2: 57.28, montage: 59.47,
  lebt: 60.65, vierzig: 61.86, heute: 63.8, bronze: 66.08, lesson: 68.07, fall: 70.08, courage: 70.81, signoff: 72.19, end: 75.6,
};
