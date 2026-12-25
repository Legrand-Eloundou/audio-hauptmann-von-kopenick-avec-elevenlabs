// Röntgen und die Hand seiner Frau (Unglaubliche Zufälle · FOLGE 3) — sections locked to the voice (seconds).
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['ALIVE', 2.99], ['CITY', 4.92], ['PROF', 7.65], ['TUBE', 10.40], ['WRAP', 13.35], ['DARK', 15.46], ['GLOW', 16.91],
  ['HAND', 21.31], ['NIGHTS', 25.63], ['BERTHA', 28.46], ['PLATE', 30.45], ['IMAGE', 33.57], ['QUESTION', 37.20], ['DEATH', 40.64],
  ['WORLD', 44.41], ['DOCTOR', 46.00], ['RICH', 50.26], ['ALL', 55.23], ['NOBEL', 56.67], ['UNI', 60.46], ['NAME', 62.87], ['LESSON', 65.69], ['SIGN', 70.16],
];
export const DUR = 76.4;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  alive: 2.99, city: 4.92, year: 5.6, prof: 7.65, name: 9.0, tube: 10.4, wrap: 13.35, dark: 15.46, glow: 17.6, dunkel: 19.82, hand: 21.31, bones: 23.33,
  nights: 25.63, bertha: 28.46, plate: 30.45, minutes: 32.26, image: 33.57, ring: 35.71, question: 37.2, write: 39.61, death: 40.64, quote: 42.5,
  world: 44.41, doctor: 46.0, rich: 50.26, patent: 51.9, nopatent: 53.6, all: 55.23, nobel: 56.67, uni: 60.46, name2: 62.87, lesson: 65.69, share: 66.6, signoff: 70.16, end: 73.6,
};
