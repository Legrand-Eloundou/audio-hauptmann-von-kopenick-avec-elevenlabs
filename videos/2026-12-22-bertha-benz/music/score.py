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



# Bertha Benz (F major adventurous 6/8-ish gallop → warm finale): a plucky road tune that keeps coming back, small comic stings for each fix.
ROAD = [(0, 'C5', .5), (.5, 'F5', .5), (1, 'A5', .5), (1.5, 'G5', .5), (2, 'F5', .5), (2.5, 'D5', .5), (3, 'C5', 1)]
# HOOK/REHOOK: daring
chord(0.0, ['F2', 'C3', 'A3'], .8, .4, 0, .02); stride(.2, SEC['REHOOK']['t0'], 132, ['F2', 'C2'], [['A3', 'C4', 'F4'], ['G3', 'C4', 'E4']], .2); melody(HIT['c2'], 132, ROAD, .28)
n(HIT['warte'], 'C6', .5, .26, .3); trem(HIT['warte'] + .3, [['F3', 'Ab3'], ['E3', 'G3']], T('MANNHEIM') - HIT['warte'] - .3, 10, .14, .2)
# MANNHEIM…IDEA: period waltz, a little sad on "niemand"
stride(T('MANNHEIM'), T('IDEA'), 100, ['F2', 'C3', 'C3'], [['A3', 'C4', 'F4'], ['A3', 'C4', 'F4'], ['G3', 'Bb3', 'E4']], .16)
chord(HIT['niemand'], ['D2', 'A2', 'F3'], 1.4, .3, 0, .04); n(HIT['idee'], 'C6', .4, .3, .3); n(HIT['idee'] + .12, 'F6', .6, .28, .3)
# DAWN: tiptoe pizzicato
for i in range(int((T('GOAL') - T('DAWN')) / .3)): n(T('DAWN') + i * .3, ['F4', 'A4', 'C5', 'A4'][i % 4], .1, .14, .25)
# GOAL: the road tune
stride(T('GOAL'), T('FUEL'), 132, ['F2', 'C2', 'Bb1', 'C2'], [['A3', 'C4', 'F4'], ['G3', 'C4', 'E4'], ['F3', 'Bb3', 'D4'], ['G3', 'C4', 'E4']], .2); melody(HIT['pforzheim'], 132, ROAD, .3)
# FUEL: the engine dies — descending
gliss(HIT['sprit'] - .2, 'F4', 'F3', .8, .3, .15); chord(HIT['tank'], ['Db2', 'Ab2', 'F3'], 1.4, .3, 0, .03)
# PHARMACY: curious, then the triumphant "first petrol station"
for i in range(int((HIT['erste'] - T('PHARMACY')) / .3)): n(T('PHARMACY') + i * .3, ['C5', 'E5', 'G5', 'Bb4'][i % 4], .1, .13, .25)
chord(HIT['erste'], ['F2', 'C3', 'A3', 'F4'], 1.4, .44, 0, .03); melody(HIT['erste'] + .2, 132, ROAD, .28)
# QUESTION: suspended
chord(HIT['question'], ['Bb2', 'F3', 'C4', 'G4'], 4.0, .24, 0, .06); n(HIT['write'], 'G5', .3, .22, .3)
# HATPIN…HILL: busy fixing — light comic march with a sting per fix
stride(T('HATPIN'), T('ARRIVE'), 120, ['F2', 'C2'], [['A3', 'C4', 'F4'], ['G3', 'C4', 'E4']], .16)
for k in ('hutnadel', 'strumpf', 'leder'): n(HIT[k], 'F6', .2, .24, .3); n(HIT[k] + .12, 'C6', .3, .2, .3)
# ARRIVE…FAMOUS: triumph
chord(HIT['ankunft'], ['F1', 'F2', 'C3', 'A3', 'F4'], 1.6, .46, 0, .03); stride(HIT['ankunft'] + .4, T('LESSON'), 132, ['F2', 'C2', 'Bb1', 'C2'], [['A3', 'C4', 'F4'], ['G3', 'C4', 'E4'], ['F3', 'Bb3', 'D4'], ['G3', 'C4', 'E4']], .24)
melody(HIT['da'], 132, ROAD, .32); melody(HIT['besser'] - .3, 132, ROAD, .3)
# LESSON: tender
stride(T('LESSON'), T('SIGN'), 84, ['F2', 'C3', 'C3'], [['A3', 'C4', 'F4'], ['A3', 'C4', 'F4'], ['G3', 'Bb3', 'E4']], .14); melody(HIT['courage'] - .2, 84, [(0, 'A5', .5), (.5, 'C6', .5), (1, 'F6', 2)], .24)
# SIGN: brand signature at the END
chord(HIT['signoff'], ['F3', 'C4', 'A4'], 2.0, .38, 0, .05); melody(HIT['signoff'] + .05, 150, [(0, 'C4', .5), (.5, 'F4', .5), (1, 'A4', .5), (1.5, 'C5', 3)], .32, .2)
mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
