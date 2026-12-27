// Mauerfall — Schabowski & Harald Jäger (Unglaubliche Zufälle). r31 = Wunder-von-Bern recipe (light engraving) + MARA burst 0–1.5 s, 80 s.
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['MAN', 3.05], ['NAMES', 5.35], ['REHOOK', 7.75], ['QUESTION', 9.00], ['BERLIN', 15.15], ['WALL', 19.15], ['PRESS', 22.45], ['NOTE', 25.40], ['RULES', 28.05],
  ['JOURNALIST', 31.70], ['SOFORT', 34.55], ['PLAN', 39.05], ['TV', 43.95], ['CROWD', 45.85], ['JAEGER', 49.55], ['ORDER', 52.85], ['GROW', 56.60], ['DECIDE', 59.35],
  ['GATE', 62.90], ['JOY', 64.65], ['FALL', 67.60], ['HERO', 70.05], ['LESSON', 73.05], ['SIGN', 77.45],
];
export const DUR = 80.2;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  bang: 1.50, mann: 3.70, schabowski: 5.46, jaeger: 6.64, warte: 7.84, tor: 9.64, ganz: 11.30, write: 12.76, datum: 16.26, jahre: 19.40, presse: 24.02, uhr: 25.62, zettel: 27.14,
  regeln: 28.98, journalist: 32.00, abwann: 33.26, blaettert: 35.04, sofort: 36.96, unverzueglich: 37.80, geplant: 40.04, morgen: 42.30, fernsehen: 44.94, tausende: 45.94, bornholmer: 48.14,
  dienst: 50.78, offizier: 51.88, befehl: 53.22, zurueck: 56.06, groesser: 58.38, elf: 59.66, auf: 61.82, schlagbaum: 63.14, weinen: 65.06, umarmen: 66.56, faellt: 68.62, held: 71.64,
  lesson: 73.14, satz: 75.64, signoff: 77.52,
};
