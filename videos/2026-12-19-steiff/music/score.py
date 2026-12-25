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



# Steiff (A minor → C major, music box + upright): a little lullaby theme that grows from a lonely music box into a waltz.
LUL = [(0, 'E5', 1), (1, 'C5', .5), (1.5, 'D5', .5), (2, 'E5', 1), (3, 'A4', 1)]
LULM = [(0, 'E5', 1), (1, 'C5', .5), (1.5, 'D5', .5), (2, 'E5', 1), (3, 'G5', 1), (4, 'C6', 2)]
low = lambda M: [(b, p.replace('5', '4') if '5' in p else p.replace('4', '3'), l) for b, p, l in M]
# HOOK/WORLD: lonely music box, then a lift on "eroberten die Welt"
for i in range(10): n(0.05 + i * .25, ['A5', 'C6', 'E6', 'C6', 'A5', 'E5', 'A5', 'C6', 'E6', 'A6'][i], .3, .16, .3)
chord(0.0, ['A2', 'E3', 'C4'], 2.4, .26, 0, .05); gliss(HIT['world'] - .3, 'C4', 'C6', .4, .2, .34); chord(HIT['world'], ['C2', 'G2', 'E3', 'C4', 'E4'], 2.4, .4, 0, .03)
# TOWN…GOSSIP: A minor, sorrow
for k in ('town', 'child'): chord(HIT[k], ['A2', 'E3', 'A3', 'C4'], .9, .28, 0, .03)
stride(T('CHILD'), T('SEW'), 60, ['A1', 'E2', 'F1', 'E2'], [['A3', 'C4', 'E4'], ['G#3', 'B3', 'E4'], ['A3', 'C4', 'F4'], ['G#3', 'B3', 'E4']], .15)
melody(HIT['polio'], 60, low(LUL), .22); chord(HIT['legs'], ['A1', 'E2', 'C3'], 1.4, .32, 0, .04); chord(HIT['never'], ['D2', 'F2', 'Ab2', 'B2'], 1.4, .34, 0, .02)
# SEW…PLAY: hope rises — the sewing machine rhythm (quick 16ths), the theme in C major on the elephant
stride(T('SEW'), T('QUESTION'), 112, ['C2', 'G1', 'A1', 'G1'], [['E3', 'G3', 'C4'], ['D3', 'G3', 'B3'], ['E3', 'A3', 'C4'], ['D3', 'G3', 'B3']], .18)
for i in range(16): n(HIT['machine'] + i * .14, 'G5' if i % 2 else 'C6', .08, .1, .3)
melody(HIT['elephant'], 112, LULM, .3)
for i in range(6): n(HIT['play'] + i * .2, ['C6', 'E6', 'G6', 'E6', 'C6', 'G5'][i], .15, .16, .3)
# QUESTION: suspended
chord(HIT['question'], ['F2', 'C3', 'G3', 'D4'], 2.6, .26, 0, .06); n(HIT['write'], 'D6', .3, .22, .3)
# FIRM…JOINTS: waltz of success
chord(HIT['firm'], ['C1', 'C2', 'G2', 'E3', 'C4'], 1.2, .44, 0, .03)
stride(HIT['firm'] + .5, T('FAIR'), 132, ['C2', 'G1', 'F1', 'G1'], [['E3', 'G3', 'C4'], ['D3', 'G3', 'B3'], ['F3', 'A3', 'C4'], ['D3', 'G3', 'B3']], .24)
melody(HIT['chair'], 132, LULM, .32); melody(HIT['animals'], 132, LULM, .3); melody(HIT['joints'], 132, LULM, .3, .2)
# FAIR/NOBODY: deflation
chord(HIT['fair'], ['A1', 'A2', 'E3', 'C4'], 1.2, .4, 0, .03); stride(HIT['fair'] + .6, T('NOBODY'), 100, ['A1', 'E2'], [['A3', 'C4', 'E4'], ['G#3', 'B3', 'E4']], .18)
chord(HIT['nobody'], ['F1', 'C2', 'Ab2', 'C3'], 1.4, .36, 0, .02); trem(T('AMERICAN'), [['E3', 'G#3'], ['E3', 'A3']], T('ORDER') - T('AMERICAN'), 10, .12, .1)
# ORDER…BUTTON: triumph
gliss(HIT['three'] - .5, 'C4', 'C6', .5, .2, .38); chord(HIT['three'], ['C1', 'C2', 'G2', 'E3', 'C4', 'G4'], 1.4, .5, 0, .03)
stride(HIT['hit'], T('LESSON'), 132, ['C2', 'G1', 'F1', 'G1'], [['E3', 'G3', 'C4'], ['D3', 'G3', 'B3'], ['F3', 'A3', 'C4'], ['D3', 'G3', 'B3']], .26)
melody(HIT['hit'] + .1, 132, LULM + [(b + 6, p, l) for b, p, l in LULM], .34); n(65.0, 'C7', .8, .2, .3)
# LESSON: tender music box over soft chords
stride(T('LESSON'), T('SIGN'), 72, ['C2', 'G1'], [['E3', 'G3', 'C4'], ['D3', 'F3', 'B3']], .14); melody(HIT['courage'] - .4, 72, [(0, 'E5', .5), (.5, 'G5', .5), (1, 'C6', 2)], .24)
# SIGN: brand signature at the END
chord(HIT['signoff'], ['C2', 'G2', 'E3'], 2.0, .38, 0, .05); melody(HIT['signoff'] + .05, 150, [(0, 'G3', .5), (.5, 'C4', .5), (1, 'E4', .5), (1.5, 'G4', 3)], .32, .2)
mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
