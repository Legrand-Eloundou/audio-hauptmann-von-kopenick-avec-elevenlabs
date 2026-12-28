"""Original score for "Margarete Steiff" (A minor → C major). Old header:: a cinema upright piano playing to a cue sheet locked to
SILENCE → the wink → Scherzo → Jail → gay finale → Maestoso reprise. The "uniform theme" (rising fourth) returns changed.
The piano does the effects too (door clusters, glissandi, stamp chords). Run with the library's venv:
  LIB=... $LIB/.venv/bin/python music/score.py   → music/score.wav, music/CREDITS_music.txt"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR
S.seed(1904)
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




# KLUGER HANS (playful F major circus-salon piano, hoof-tap notes on the count, suspense in D minor for the test, bright reveal)
TICK = lambda a, b, v=.10, st=.5: [n(a + i * st, 'C6', .04, v, .3) for i in range(int((b - a) / st))]
for i in range(12): n(i * .125, m2n(53 + i * 2), .2, .16 + i * .025, (i % 2 - .5) * .4)
trem(0.0, [['F2', 'C3'], ['F2', 'Db3']], HIT['bang'], 16, .12, .25)
chord(HIT['bang'], ['F1', 'C2', 'F2', 'A2', 'C3', 'F3'], 1.8, .58, 0, 0)
stride(T('SECRET'), T('REHOOK'), 120, ['F2', 'C2'], [['A2', 'C3', 'F3'], ['G2', 'Bb2', 'E3']], .15); n(HIT['geheimnis'], 'C6', .5, .2, .3)
n(HIT['warte'], 'C6', .6, .22, .3); trem(HIT['warte'] + .3, [['F3', 'A3'], ['E3', 'G3']], T('QUESTION') - HIT['warte'] - .3, 10, .1, .1)
stride(T('QUESTION'), T('BERLIN'), 108, ['F2', 'C2'], [['A2', 'C3', 'F3'], ['Bb2', 'D3', 'F3']], .14)
chord(T('BERLIN'), ['F2', 'C3', 'A3'], 2.4, .22, 0, .08)
stride(T('OSTEN'), T('TAP'), 132, ['F2', 'C2', 'Bb1', 'C2'], [['A2', 'C3', 'F3'], ['G2', 'C3', 'E3'], ['Bb2', 'D3', 'F3'], ['G2', 'C3', 'E3']], .16)
melody(T('OSTEN') + .2, 132, [(0, 'C5', .5), (.5, 'F5', .5), (1, 'A5', 1), (2, 'G5', .5), (2.5, 'F5', .5), (3, 'E5', 1), (4, 'F5', 1), (5, 'C5', 1), (6, 'F5', 2)], .2)
for j, h in enumerate(['t1', 't2', 't3', 't4', 't5']): n(HIT[h], ['C5', 'D5', 'E5', 'F5', 'G5'][j], .3, .3, .2)
chord(HIT['richtig'], ['F2', 'C3', 'F3', 'A3', 'C4'], 1.4, .44, 0, .02)
stride(T('SKILLS'), T('EXPERTS'), 140, ['F2', 'C2'], [['A2', 'C3', 'F3'], ['G2', 'C3', 'E3']], .16); n(HIT['rechnet'], 'A5', .3, .2, .2); n(HIT['buchst'], 'C6', .3, .2, -.2); n(HIT['uhr'], 'F6', .3, .2, .2)
chord(T('EXPERTS'), ['D2', 'A2', 'F3'], 3.0, .2, 0, .08); chord(HIT['kein'], ['F2', 'C3', 'A3'], 1.4, .3, 0, .03)
trem(T('PFUNGST'), [['D3', 'F3'], ['C#3', 'E3']], T('TEST') - T('PFUNGST'), 8, .09, .05); TICK(T('TEST'), HIT['falsch'] - .3, .12, .5); chord(HIT['falsch'], ['C#2', 'G2', 'E3', 'Bb3'], 1.4, .4, 0, 0)
chord(T('FACES'), ['D2', 'A2', 'F3', 'C4'], 2.6, .22, 0, .1); gliss(HIT['kopf'] - .5, 'C4', 'C6', .5, .15, .35); chord(HIT['stop'], ['F2', 'C3', 'A3'], 1.2, .3, 0, 0)
chord(T('GENIUS'), ['D2', 'F2', 'A2'], 1.6, .2, 0, .08); chord(HIT['genie'], ['F1', 'C2', 'F2', 'A2', 'C3', 'F3'], 2.4, .4, 0, .04)
stride(T('EFFECT'), DUR - .4, 100, ['F2', 'C2', 'C2'], [['A2', 'C3', 'F3'], ['A2', 'C3', 'F3'], ['G2', 'Bb2', 'E3']], .15)
melody(T('LESSON') + .4, 100, [(0, 'C5', 1), (1, 'F5', 1), (2, 'A5', 2), (4, 'G5', 1), (5, 'E5', 1), (6, 'F5', 3)], .22)
chord(DUR - 1.6, ['F1', 'C2', 'F2', 'A2', 'C3', 'F3'], 1.6, .3, 0, .05)

mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
