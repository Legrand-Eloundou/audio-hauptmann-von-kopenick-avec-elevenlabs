"""Original score for "Die Ballonflucht" (D minor → D major). Old header:: a cinema upright piano playing to a cue sheet locked to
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



# Ballonflucht (D minor night → D major dawn): a rising "lift" motif (up a fifth, up a third) that finally resolves at the landing in the West.
UP = [(0, 'D4', .5), (.5, 'A4', .5), (1, 'C5', .5), (1.5, 'D5', 1.5)]
UPM = [(0, 'D4', .5), (.5, 'A4', .5), (1, 'C#5', .5), (1.5, 'D5', .5), (2, 'F#5', 2)]
# HOOK/KIDS/DDR: tense tremolo, stabs on each cut
trem(0.0, [['D3', 'A3'], ['D3', 'Bb3']], T('FATHERS'), 10, .15); melody(HIT['hook2'], 120, UP, .28)
for k in ('kids', 'border', 'ddr', 'year'): chord(HIT[k], ['D1', 'D2', 'A2', 'F3'], .9, .34, 0, .02)
# FATHERS…SEW: the secret workshop — quiet pulse, machine 16ths
stride(T('FATHERS'), T('JULY'), 96, ['D2', 'A1', 'Bb1', 'A1'], [['F3', 'A3', 'D4'], ['E3', 'A3', 'C#4'], ['F3', 'Bb3', 'D4'], ['E3', 'A3', 'C#4']], .16)
melody(HIT['plan'], 96, UP, .24); chord(HIT['balloon'], ['D2', 'A2', 'F3', 'D4'], 1.0, .3, 0, .04); chord(HIT['secret'], ['D2', 'F2', 'Ab2'], .8, .3)
for i in range(14): n(HIT['sew'] + i * .14, 'A5' if i % 2 else 'D6', .08, .1, .3)
# JULY…SEARCH: first attempt, lift, fall, the Stasi
chord(HIT['july'], ['D1', 'D2', 'A2', 'F3'], 1.2, .4, 0, .03); gliss(HIT['lift'] - .3, 'D4', 'D6', .5, .2, .34); melody(HIT['lift'] + .2, 110, UP, .3)
gliss(HIT['forest'], 'D6', 'D4', .8, .34, .2); chord(HIT['short'], ['D1', 'A1', 'D2', 'F2'], 1.4, .44, 0, .02)
stride(T('STASI'), T('QUESTION'), 120, ['D1', 'A1'], [['D3', 'F3', 'Ab3'], ['D3', 'F3', 'A3']], .24); chord(HIT['stasi'], ['D1', 'D2', 'Ab2', 'D3'], 1.0, .44, 0, .01)
# QUESTION: suspended
chord(HIT['question'], ['Bb1', 'F2', 'C3', 'G3'], 2.6, .28, 0, .06); n(HIT['write'], 'G6', .3, .22, .3)
# AGAIN/NEW: resolve and build
chord(HIT['again'], ['D2', 'A2', 'F3', 'D4'], 1.4, .36, 0, .04); stride(T('NEW'), T('SEPT'), 112, ['D2', 'A1', 'Bb1', 'C2'], [['F3', 'A3', 'D4'], ['E3', 'A3', 'C#4'], ['F3', 'Bb3', 'D4'], ['E3', 'G3', 'C4']], .2); melody(HIT['bigger'], 112, UP, .3)
# SEPT…GAS: the flight — night tremolo, rising motif, then the gas fails
trem(T('SEPT'), [['D3', 'A3'], ['E3', 'A3']], T('GAS') - T('SEPT'), 12, .12, .1); chord(HIT['sept'], ['D1', 'D2', 'A2'], 1.2, .4, 0, .02)
melody(HIT['platform'], 100, UP, .28); gliss(HIT['burner'], 'D4', 'A5', .5, .2, .34); melody(HIT['cold'], 100, [(0, 'A5', 1), (1, 'F5', 1)], .22)
chord(HIT['gas'], ['D1', 'D2', 'F2', 'Ab2'], 1.6, .4, 0, .02); gliss(HIT['sink'], 'A5', 'D4', 1.0, .3, .2)
# MEADOW/POLICE: suspense — where are we?
trem(T('MEADOW'), [['A2', 'D3'], ['A2', 'E3']], T('WEST') - T('MEADOW'), 10, .14, .12); chord(HIT['where'], ['E2', 'Bb2', 'D3', 'G3'], 1.4, .3, 0, .03)
# WEST…MIN: D major breaks through
gliss(HIT['west'] - .4, 'D4', 'D6', .4, .2, .38); chord(HIT['west'] + .1, ['D1', 'D2', 'A2', 'F#3', 'D4', 'A4'], 2.0, .5, 0, .03)
stride(HIT['west'] + 1, T('LESSON'), 120, ['D2', 'A1', 'G1', 'A1'], [['F#3', 'A3', 'D4'], ['E3', 'A3', 'C#4'], ['G3', 'B3', 'D4'], ['E3', 'A3', 'C#4']], .26)
melody(HIT['made'], 120, UPM + [(b + 4, p, l) for b, p, l in UPM], .34)
# LESSON: tender
stride(T('LESSON'), T('SIGN'), 72, ['D2', 'A1'], [['F#3', 'A3', 'D4'], ['E3', 'G3', 'C#4']], .14); melody(HIT['lesson'] + 1.4, 72, [(0, 'A4', .5), (.5, 'D5', .5), (1, 'F#5', 2)], .24)
# SIGN: brand signature at the END
chord(HIT['signoff'], ['D2', 'A2', 'F#3'], 2.0, .38, 0, .05); melody(HIT['signoff'] + .05, 150, [(0, 'D4', .5), (.5, 'F#4', .5), (1, 'A4', .5), (1.5, 'D5', 3)], .32, .2)
mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
