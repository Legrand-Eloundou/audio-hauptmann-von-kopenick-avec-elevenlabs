// Single source of truth: sections locked to the voice-over (seconds), shared by picture, score, mix and subtitles.
export const FPS = 24;
// [name, t0, mood, fps (motion sampling), look]
const S = [
  ['HOOK',    0.00, 'Misterioso'],
  ['RIFLE',   7.18, 'Misterioso'],
  ['CARD1',  10.79, 'rolled chord'],
  ['TOWN',   15.88, 'curious, clock spins'],
  ['COBBLER',19.56, 'Lament (stride, minor)'],
  ['PRISON', 27.02, 'Lament, colder'],
  ['DOORS',  30.25, 'doors slam'],
  ['IDEA',   33.22, 'Idea (grace notes)'],
  ['STALL',  34.90, 'piece by piece (plinks)'],
  ['STREET', 39.75, 'Maestoso march'],
  ['OBEY',   45.71, 'march, salute chord'],
  ['TRAIN',  53.85, 'Hurry (galop)'],
  ['RATHAUS',56.42, 'Hurry'],
  ['CASH',   60.60, 'Hurry, coins'],
  ['CALM',   63.34, 'SILENCE, then the wink'],
  ['CARD2',  68.01, 'Scherzo'],
  ['PASS',   69.45, 'Scherzo, glissando down'],
  ['JAIL',   74.02, 'minor second, stamp'],
  ['LAUGH',  78.09, 'gay finale'],
  ['KAISER', 80.33, 'gay finale, pardon stamp'],
  ['STAR',   83.46, 'gay finale, flashes'],
  ['CARD3',  87.25, 'Maestoso reprise'],
  ['END',    89.98, 'the uniform theme, broad'],
];
export const DUR = 100.6;
export const SEC = {};
S.forEach(([name, t0, mood], i) => { const t1 = i + 1 < S.length ? S[i + 1][1] : DUR; SEC[name] = { name, t0, t1, dur: t1 - t0, mood }; });
export const secAt = t => { let r = SEC.HOOK; for (const k in SEC) if (t >= SEC[k].t0) r = SEC[k]; return r; };
// hit points (voice-locked): picture, score and effects land on these
export const HIT = {
  irisOpen: .15, card1: 10.79, clockSpin: 17.2, bars: 24.62, idea: 33.6,
  helmet: 36.0, coat: 37.3, sabre: 38.5,
  march: 41.61, halt: 44.3, salute: 49.3, turn: 50.4,
  train: 53.85, whistle: 54.2, surround: 56.6, mayor: 58.6, coins: 62.3,
  silence: 63.34, glance: 66.55, card2: 68.01, sign: 71.3, stamp4: 76.6,
  pardon: 82.4, flash1: 83.7, flash2: 84.9, flash3: 86.2, card3: 87.25,
  irisClose: 95.9, lastWord: 97.35, burn: 98.45, curtainOut: 99.1,
};
