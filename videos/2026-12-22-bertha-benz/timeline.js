// Bertha Benz (Verrückte Ideen · FOLGE 8) — sections locked to the voice (seconds).
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['REHOOK', 5.70], ['MANNHEIM', 8.90], ['BERTHA', 12.30], ['CARL', 14.60], ['IDEA', 18.50], ['DAWN', 20.50], ['GOAL', 26.50], ['FUEL', 32.15], ['PHARMACY', 35.90],
  ['QUESTION', 41.85], ['HATPIN', 46.20], ['GARTER', 50.60], ['BRAKES', 54.30], ['HILL', 58.10], ['ARRIVE', 60.10], ['TELEGRAM', 62.25], ['FAMOUS', 64.75], ['LESSON', 69.75], ['SIGN', 74.95],
];
export const DUR = 80.5;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  c1: 1.53, c2: 2.92, c3: 4.08, warte: 5.83, verrueckt: 7.10, jahr: 10.38, alter: 13.39, erfunden: 16.15, niemand: 17.24, idee: 19.8, soehne: 22.69, werkstatt: 24.2, ohne: 25.05,
  pforzheim: 28.25, nie: 30.14, sprit: 33.45, tank: 34.36, wiesloch: 36.26, apotheke: 38.92, erste: 40.13, question: 41.99, write: 44.36, leitung: 47.02, hutnadel: 49.57,
  kabel: 50.97, strumpf: 53.31, bremsen: 54.66, schuster: 56.27, leder: 57.04, berg: 58.6, ankunft: 61.33, telegramm: 63.25, da: 64.39, auto: 66.34, besser: 67.92, lesson: 69.91,
  courage: 71.69, signoff: 75.11, end: 78.4,
};
