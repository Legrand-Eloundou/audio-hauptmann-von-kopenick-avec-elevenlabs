"""Original score for "Margarete Steiff" (A minor → C major). Old header:: a cinema upright piano playing to a cue sheet locked to
SILENCE → the wink → Scherzo → Jail → gay finale → Maestoso reprise. The "uniform theme" (rising fourth) returns changed.
The piano does the effects too (door clusters, glissandi, stamp chords). Run with the library's venv:
  LIB=... $LIB/.venv/bin/python music/score.py   → music/score.wav, music/CREDITS_music.txt"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR
S.seed(1989)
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




# MAUERFALL (A minor tension, ticking clock, crowd swell → BANG of freedom → warm C/A major anthem)
TICK = lambda a, b, v=.10, st=.5: [n(a + i * st, 'A5', .04, v, .3) for i in range(int((b - a) / st))]
# 0–1.5 burst: rising piano run + cluster crescendo, BANG at 1.5
for i in range(12): n(i * .125, m2n(45 + i * 2), .2, .18 + i * .025, (i % 2 - .5) * .4)
trem(0.0, [['A2', 'E3'], ['A2', 'F3']], HIT['bang'], 16, .12, .25)
chord(HIT['bang'], ['A1', 'E2', 'A2', 'C3', 'E3', 'A3'], 2.2, .62, 0, 0)
stride(T('MAN'), T('REHOOK'), 96, ['A1', 'E2'], [['A2', 'C3', 'E3'], ['G2', 'B2', 'E3']], .16)
n(HIT['warte'], 'E5', .6, .24, .3); trem(HIT['warte'] + .3, [['A2', 'C3'], ['G#2', 'B2']], T('QUESTION') - HIT['warte'] - .3, 10, .12, .1)
chord(T('QUESTION'), ['A1', 'E2', 'C3'], 2.0, .22, 0, .05); chord(HIT['ganz'], ['F1', 'C2', 'A2'], 1.4, .24, 0, .05); n(HIT['write'], 'A5', .5, .2, .3); n(HIT['write'] + .3, 'E5', .5, .18, -.3)
chord(T('BERLIN'), ['A1', 'E2', 'A2', 'C3'], 3.6, .22, 0, .1); chord(HIT['datum'], ['A2', 'E3'], 1.2, .2, 0, 0)
chord(T('WALL'), ['D2', 'A2', 'F3'], 3.0, .22, 0, .1); n(HIT['jahre'], 'D4', 1.0, .2, -.2)
stride(T('PRESS'), T('JOURNALIST'), 112, ['A1', 'E2'], [['A2', 'C3', 'E3'], ['B2', 'D3', 'F3']], .16); TICK(T('NOTE'), T('RULES'), .12)
chord(HIT['zettel'], ['E2', 'B2', 'G#3'], 1.0, .26, 0, .02)
chord(T('JOURNALIST'), ['F2', 'C3', 'A3'], 1.4, .2, 0, .05); n(HIT['abwann'] + .4, 'B4', .6, .2, .2)
TICK(T('SOFORT'), HIT['sofort'] - .2, .13, .25); chord(HIT['sofort'], ['A1', 'A2', 'E3', 'A3'], 1.2, .44, 0, 0); chord(HIT['unverzueglich'], ['F1', 'F2', 'C3', 'A3'], 1.4, .44, 0, 0)
chord(T('PLAN'), ['D2', 'F2', 'A2', 'C3'], 2.2, .22, 0, .08); TICK(41.0, T('TV'), .1)
stride(T('TV'), T('JAEGER'), 120, ['A1', 'E2'], [['A2', 'C3', 'E3'], ['G2', 'C3', 'E3']], .18)
chord(T('JAEGER'), ['E2', 'B2', 'E3', 'G3'], 3.0, .2, 0, .08); chord(T('ORDER'), ['F2', 'C3', 'Ab3'], 3.6, .2, 0, .08)
trem(T('GROW'), [['A2', 'E3'], ['A2', 'F3']], T('DECIDE') - T('GROW'), 12, .1, .2); TICK(T('DECIDE'), HIT['auf'] - .3, .14, .25)
gliss(HIT['schlagbaum'] - .6, 'C4', 'C6', .6, .2, .4); chord(HIT['schlagbaum'] + .3, ['C2', 'G2', 'C3', 'E3', 'G3', 'C4'], 2.4, .5, 0, .03)
stride(T('JOY'), T('HERO'), 132, ['C2', 'G1', 'F2', 'G2'], [['C3', 'E3', 'G3'], ['B2', 'D3', 'G3'], ['A2', 'C3', 'F3'], ['B2', 'D3', 'G3']], .2)
melody(T('JOY'), 132, [(0, 'G5', 1), (1, 'E5', .5), (1.5, 'G5', .5), (2, 'C6', 2), (4, 'B5', 1), (5, 'A5', 1), (6, 'G5', 2)], .26)
chord(HIT['faellt'], ['C2', 'G2', 'C3', 'E3', 'G3', 'C4'], 1.6, .44, 0, .02)
chord(T('HERO'), ['F2', 'C3', 'A3'], 1.5, .2, 0, .08); chord(T('HERO') + 1.5, ['G2', 'D3', 'B3'], 1.5, .2, 0, .08)
stride(T('LESSON'), DUR - .4, 84, ['C2', 'G2', 'G2'], [['E3', 'G3', 'C4'], ['E3', 'G3', 'C4'], ['D3', 'F3', 'B3']], .14)
melody(T('LESSON') + .5, 84, [(0, 'E5', 1), (1, 'G5', 1), (2, 'C6', 2), (4, 'B5', 1), (5, 'G5', 1), (6, 'A5', 2), (8, 'G5', 3)], .22)
chord(DUR - 1.6, ['C2', 'G2', 'C3', 'E3', 'G3', 'C4'], 1.6, .3, 0, .05)

mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
