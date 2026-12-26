"""Original score for "Margarete Steiff" (A minor → C major). Old header:: a cinema upright piano playing to a cue sheet locked to
SILENCE → the wink → Scherzo → Jail → gay finale → Maestoso reprise. The "uniform theme" (rising fourth) returns changed.
The piano does the effects too (door clusters, glissandi, stamp chords). Run with the library's venv:
  LIB=... $LIB/.venv/bin/python music/score.py   → music/score.wav, music/CREDITS_music.txt"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR
S.seed(1961)
TL = json.load(open(os.path.join(HERE, '../timeline.json'))); SEC, HIT, DUR = TL['SEC'], TL['HIT'], TL['DUR']
T = lambda k: SEC[k]['t0']
EV = []; P = 'upright'
def n(t, p, d, v=.5, pan=0.): EV.append((t, P, p, d, v, pan))
def chord(t, ps, d, v=.5, pan=0., roll=0.):
    for i, p in enumerate(ps): n(t + i * roll, p, d, v * (1 - .04 * i), pan)
NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
m2n = lambda m: NAMES[m % 12] + str(m // 12 - 1)
mid = lambda p: int(round(S.midi(p)))
def gliss(t, p0, p1, d, v0=.4, v1=.6):
    a, b = mid(p0), mid(p1); st = 1 if b > a else -1
    ns = [m for m in range(a, b + st, st) if m % 12 in (0, 2, 4, 5, 7, 9, 11)]
    for i, m in enumerate(ns): u = i / max(1, len(ns) - 1); n(t + u * d, m2n(m), .22, v0 + (v1 - v0) * u, (u - .5) * .4)
def trem(t, ps, d, rate=12, v=.32, cres=0.):
    k = 0; tt = t
    while tt < t + d - 1e-6:
        for p in ps[k % 2]: n(tt, p, 1 / rate * 1.2, v + cres * (tt - t) / d, -.1)
        tt += 1 / rate; k += 1
def stride(t0, t1, bpm, bass, chords, v=.36):
    b = 60 / bpm; i = 0; t = t0
    while t < t1 - b * .4:
        n(t, bass[i % len(bass)], b * .45, v, -.25); chord(t + b / 2, chords[i % len(chords)], b * .35, v * .7, -.1)
        t += b; i += 1
def melody(t0, bpm, notes, v=.42, pan=.15):
    b = 60 / bpm
    for beat, p, l, *vv in notes: n(t0 + beat * b, p, l * b * .95, vv[0] if vv else v, pan)



# KARTOFFELBEFEHL (G major baroque minuet → G minor sneaky night → warm G major): harpsichord-ish upright, pizzicato steps at night.
TICK = lambda a, b, v=.10: [n(a + i * .5, 'D6' if i % 2 else 'A5', .05, v, .3) for i in range(int((b - a) / .5))]
# HOOK: royal fanfare stabs, then the title
chord(0.0, ['G2', 'D3', 'G3', 'B3'], 1.0, .42, 0, .02); chord(HIT['c1'], ['D2', 'A2', 'F#3'], .6, .36, 0, .02); chord(HIT['c2'], ['G1', 'G2', 'D3', 'G3'], 1.4, .44, 0, .03)
n(HIT['warte'], 'D6', .5, .24, .3); trem(HIT['warte'] + .3, [['G3', 'Bb3'], ['F#3', 'A3']], T('QUESTION') - HIT['warte'] - .3, 10, .13, .15)
chord(HIT['write'], ['C3', 'G3', 'D4'], 2.4, .22, 0, .05); n(HIT['write'] + .2, 'A5', .3, .2, .3)
# PREUSSEN…KBEFEHL: stately minuet in 3
stride(T('PREUSSEN'), T('DOUBT'), 132, ['G2', 'D3', 'D3', 'C3', 'G2', 'G2'], [['B3', 'D4', 'G4'], ['B3', 'D4', 'G4'], ['A3', 'D4', 'F#4'], ['G3', 'C4', 'E4'], ['B3', 'D4', 'G4'], ['A3', 'D4', 'F#4']], .18)
melody(HIT['friedrich'], 132, [(0, 'D5', 1), (1, 'G5', .5), (1.5, 'A5', .5), (2, 'B5', 1), (3, 'A5', 1), (4, 'G5', 2)], .26)
chord(HIT['befehl'], ['G1', 'D2', 'G2', 'B2', 'D3'], 1.5, .48, 0, .02)
# DOUBT/DOG: grumpy bassoon-ish waltz
stride(T('DOUBT'), T('LEGEND'), 120, ['G2', 'D3', 'D3'], [['Bb3', 'D4'], ['Bb3', 'D4'], ['A3', 'C4']], .15); gliss(HIT['hunde'], 'G4', 'C4', .5, .24, .16)
# LEGEND: mysterious
chord(T('LEGEND'), ['Eb2', 'Bb2', 'G3', 'D4'], 1.8, .26, 0, .08)
# GUARDS…STEAL: sneaky night pizzicato in G minor + clock tick
stride(T('GUARDS'), T('WERT'), 104, ['G2', 'D2', 'Eb2', 'D2'], [['G3', 'Bb3'], ['F#3', 'A3'], ['G3', 'C4'], ['F#3', 'A3']], .16); TICK(HIT['nacht'], T('WERT'))
for i in range(6): n(T('STEAL') + i * .3, ['G4', 'A4', 'Bb4', 'C5', 'D5', 'G5'][i], .15, .2, .2)
chord(HIT['stehlen'], ['G1', 'D2', 'Bb2'], .8, .4, 0, .02)
# WERT: treasure shimmer
for i in range(8): n(HIT['wertvoll'] - .6 + i * .12, ['G5', 'B5', 'D6', 'G6'][i % 4], .3, .16, (i % 2 - .5) * .6)
chord(HIT['wertvoll'], ['G2', 'D3', 'B3', 'G4'], 1.6, .34, 0, .04)
# MAYBE: question
chord(T('MAYBE'), ['C3', 'Eb3', 'A3', 'D4'], 2.2, .24, 0, .06)
# HUNGER…LESSON: warm minuet reprise
stride(T('HUNGER'), T('SIGN'), 112, ['G2', 'D3', 'D3', 'C3', 'G2', 'G2'], [['B3', 'D4', 'G4'], ['B3', 'D4', 'G4'], ['A3', 'D4', 'F#4'], ['G3', 'C4', 'E4'], ['B3', 'D4', 'G4'], ['A3', 'D4', 'F#4']], .17)
melody(HIT['lesson'], 112, [(0, 'B4', 1), (1, 'D5', .5), (1.5, 'G5', .5), (2, 'F#5', 1), (3, 'E5', 1), (4, 'D5', 2), (6, 'G5', 3)], .26)
# SIGN: brand signature at the END
chord(HIT['signoff'], ['G2', 'D3', 'B3'], 2.0, .38, 0, .05); melody(HIT['signoff'] + .05, 150, [(0, 'D3', .5), (.5, 'G3', .5), (1, 'B3', .5), (1.5, 'D4', 3)], .32, .2)
mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
