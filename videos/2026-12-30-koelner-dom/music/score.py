"""Original score for "Margarete Steiff" (A minor → C major). Old header:: a cinema upright piano playing to a cue sheet locked to
SILENCE → the wink → Scherzo → Jail → gay finale → Maestoso reprise. The "uniform theme" (rising fourth) returns changed.
The piano does the effects too (door clusters, glissandi, stamp chords). Run with the library's venv:
  LIB=... $LIB/.venv/bin/python music/score.py   → music/score.wav, music/CREDITS_music.txt"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR
S.seed(1248)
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




# KÖLNER DOM (solemn organ-like chorale in D, slow build; bells; triumph at 1880; dark low at the war, light at "er bleibt stehen")
TICK = lambda a, b, v=.10, st=.5: [n(a + i * st, 'A5', .04, v, .3) for i in range(int((b - a) / st))]
CH = [['D3', 'F#3', 'A3'], ['B2', 'D3', 'F#3'], ['G2', 'B2', 'D3'], ['A2', 'C#3', 'E3']]
chord(0.0, ['D1', 'A1', 'D2', 'F#2', 'A2'], 1.6, .5, 0, 0)   # impact at frame 0 (no burst)
for i in range(6): chord(.1 + i * 1.5, CH[i % 4], 1.5, .2, 0, .1)
melody(0.2, 80, [(0, 'A4', 1), (1, 'D5', 1), (2, 'F#5', 2), (4, 'E5', 1), (5, 'D5', 1), (6, 'A5', 2), (8, 'G5', 1), (9, 'F#5', 1), (10, 'E5', 2)], .18)
for k in ('dom', 'datum', 'grund', 'datum2'): n(HIT[k], 'D6', 1.6, .2, .3); n(HIT[k] + .05, 'A5', 1.6, .14, .3)   # bells
n(HIT['warte'], 'A5', .6, .2, .3); trem(HIT['warte'] + .3, [['D3', 'F3'], ['C#3', 'E3']], T('QUESTION') - HIT['warte'] - .3, 10, .1, .1)
for i in range(3): chord(T('QUESTION') + i * 1.55, CH[i], 1.55, .17, 0, .1)
chord(T('KOELN'), ['D2', 'A2', 'F#3'], 3.8, .2, 0, .1); chord(T('KONRAD'), ['G2', 'D3', 'B3'], 3.5, .2, 0, .1); chord(T('PLAN'), ['D2', 'A2', 'F#3', 'A3'], 3.5, .22, 0, .1)
chord(T('MONEY'), ['B1', 'F#2', 'D3'], 1.5, .2, 0, .05); chord(T('STOP'), ['B1', 'D2', 'F2'], 4.8, .2, 0, .1); n(HIT['stoppt'], 'D2', 1.2, .3, .2)
for i in range(3): chord(T('CRANE2') + i * .95, [['D3', 'A3'], ['C3', 'G3'], ['B2', 'F#3']][i], .95, .15, 0, .1)
TICK(T('CENT'), T('KING'), .08, .55); chord(T('CENT'), ['G1', 'D2', 'B2'], 5.5, .16, 0, .2)
gliss(HIT['dann'] - .5, 'D4', 'D5', .5, .14, .3)
for i in range(4): chord(T('KING') + i * 1.38, CH[i], 1.38, .2, 0, .08)
melody(T('KING') + .3, 88, [(0, 'D5', 1), (1, 'F#5', 1), (2, 'A5', 2), (4, 'B5', 1), (5, 'A5', 1), (6, 'F#5', 2)], .18)
chord(T('DONATE'), ['G2', 'D3', 'B3'], 2.2, .22, 0, .05)
TICK(T('FINISH'), HIT['fertig'] - .2, .1, .4); chord(HIT['fertig'], ['D1', 'A1', 'D2', 'F#2', 'A2', 'D3', 'F#3'], 2.2, .48, 0, .02)
melody(HIT['fertig'] + .2, 100, [(0, 'D5', 1), (1, 'F#5', 1), (2, 'A5', 1), (3, 'D6', 3), (6, 'C#6', 1), (7, 'A5', 1), (8, 'B5', 2), (10, 'A5', 2)], .22)
chord(HIT['hoechste'], ['G1', 'D2', 'G2', 'B2', 'D3'], 1.4, .4, 0, .02)
chord(T('WAR'), ['D1', 'A1', 'F2'], 3.2, .3, 0, .1); n(HIT['bomben'], 'D1', 1.2, .4, .2)
chord(HIT['doch'], ['D2', 'A2', 'D3', 'F#3', 'A3'], 1.8, .4, 0, .02)
for i in range(4): chord(T('LESSON') + i * 1.12, [['B2', 'D3', 'G3'], ['A2', 'D3', 'F#3'], ['G2', 'B2', 'E3'], ['A2', 'C#3', 'E3']][i], 1.12, .2, 0, .08)
melody(T('LESSON') + .4, 84, [(0, 'A4', 1), (1, 'D5', 1), (2, 'F#5', 2), (4, 'E5', 1), (5, 'G5', 1), (6, 'F#5', 3)], .22)
chord(DUR - 2.9, ['D1', 'A1', 'D2', 'F#2', 'A2', 'D3'], 2.9, .3, 0, .05); n(DUR - 2.9, 'D6', 2.4, .18, .3)

mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
