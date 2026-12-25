// Adidas gegen Puma — die Dassler-Brüder (Skandale · FOLGE 1) — sections locked to the voice (seconds).
// First 10 s: a visual change every 1–1.5 s (rule of 2026-12-14).
export const FPS = 24;
const S = [
  ['HOOK', 0.00], ['CRACK', 1.45], ['BRANDS', 3.39], ['WORLD', 4.45], ['TOWN', 5.77], ['YEAR', 7.60], ['FOUND', 9.45], ['SHOP', 11.05],
  ['BERN', 13.01], ['TINKER', 16.71], ['SALES', 18.68], ['TEAM', 20.47], ['OWENS', 21.54], ['WAR', 24.91], ['SHELTER', 26.97],
  ['LEGEND', 31.27], ['SCHWEINE', 33.66], ['MICH', 36.76], ['BREAK', 38.83], ['RIVER', 41.39], ['ADIDAS', 44.04], ['CITY', 46.37],
  ['PUBS', 48.64], ['NECKS', 51.26], ['NEVER', 53.95], ['GRAVE', 55.92], ['MATCH', 60.18], ['LESSON', 65.21], ['SIGN', 70.20],
];
export const DUR = 76.4;
export const SEC = {};
S.forEach(([name, t0], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0 }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
export const HIT = {
  crack: 1.45, brands: 3.39, world: 4.45, town: 5.77, year: 7.75, found: 9.45, shop: 11.05, bern: 13.2, stud: 14.5, tinker: 16.71,
  sales: 18.68, team: 20.47, owens: 21.6, medal: 23.6, war: 24.91, alarm: 26.97, adi: 27.68, rudi: 29.72, legend: 31.27, murmur: 32.35,
  schweine: 33.66, bomber: 35.55, mich: 37.8, break: 38.83, rip: 39.6, river: 41.39, puma: 42.7, adidas: 44.9, city: 46.37, split: 47.47,
  pubs: 48.64, clubs: 49.54, necks: 51.26, look: 52.16, never: 53.95, grave: 55.92, far: 57.81, match: 60.18, sixty: 63.62,
  lesson: 65.21, pride: 65.98, brother: 68.04, sign: 70.2, end: 73.6,
};
