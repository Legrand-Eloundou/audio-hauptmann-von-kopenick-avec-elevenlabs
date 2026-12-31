"""Original score for "Margarete Steiff" (A minor → C major). Old header:: a cinema upright piano playing to a cue sheet locked to
SILENCE → the wink → Scherzo → Jail → gay finale → Maestoso reprise. The "uniform theme" (rising fourth) returns changed.
The piano does the effects too (door clusters, glissandi, stamp chords). Run with the library's venv:
  LIB=... $LIB/.venv/bin/python music/score.py   → music/score.wav, music/CREDITS_music.txt"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR
S.seed(1963)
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




# DINNER FOR ONE (genteel English parlour waltz in G, a tipsy wobble that grows with every course, a fanfare at KULT, sparkling fireworks; no fade so the loop is seamless)
FW = [['G2', 'B2', 'D3'], ['D2', 'F#2', 'A2'], ['E2', 'G2', 'B2'], ['C2', 'E2', 'G2']]
def waltz(t0, t1, bpm, v=.15, wob=0.):
    b = 60 / bpm; i = 0; t = t0
    while t < t1 - b * .4:
        c = FW[(i // 3) % 4]; tt = t + (wob * .06 * ((i % 2) * 2 - 1))
        n(tt, c[0], b * .9, v, -.25) if i % 3 == 0 else chord(tt, c[1:], b * .5, v * .7, -.1); t += b; i += 1
TICK = lambda a, b, v=.10, st=.5: [n(a + i * st, 'D6', .04, v, .3) for i in range(int((b - a) / st))]
chord(0.0, ['G1', 'D2', 'G2', 'B2', 'D3'], 1.4, .5, 0, 0)   # impact at frame 0
waltz(0.05, T('PROMISE'), 160, .15); melody(0.3, 160, [(0, 'D5', 1), (1, 'G5', 1), (2, 'B5', 1), (3, 'A5', 2), (5, 'G5', 1), (6, 'F#5', 1), (7, 'E5', 1), (8, 'D5', 2), (11, 'G5', 1), (12, 'B5', 1), (13, 'D6', 2)], .2)
chord(HIT['dinner'], ['G2', 'D3', 'G3', 'B3'], 1.2, .4, 0, .02)
TICK(T('PROMISE'), T('BLACKPOOL'), .1, .38); chord(T('PROMISE'), ['E2', 'B2', 'G3'], 2.0, .18, 0, .1); chord(T('PROMISE') + 2.0, ['C2', 'G2', 'E3'], 2.2, .18, 0, .1); n(HIT['ende'], 'D6', .6, .22, .3)
waltz(T('BLACKPOOL'), T('Y1963'), 176, .16); melody(T('BLACKPOOL') + .2, 176, [(0, 'B4', 1), (1, 'D5', 1), (2, 'G5', 2), (4, 'F#5', 1), (5, 'E5', 1), (6, 'D5', 2), (9, 'E5', 1), (10, 'F#5', 1), (11, 'G5', 2), (14, 'B5', 1), (15, 'A5', 1), (16, 'G5', 2)], .19)
chord(HIT['begeistert'], ['G2', 'D3', 'B3'], 1.0, .32, 0, .02); chord(HIT['y1963'], ['G1', 'D2', 'G2', 'B2', 'D3'], 1.4, .38, 0, .02)
gliss(HIT['ndr'], 'D4', 'D6', .9, .14, .26); waltz(T('CAMERA'), T('STORY'), 160, .14); n(HIT['englisch'], 'G6', .5, .2, .3)
chord(T('STORY'), ['E2', 'B2', 'G3'], 1.2, .2, 0, .1); waltz(T('SOPHIE'), T('TABLE'), 150, .15); melody(T('SOPHIE') + .2, 150, [(0, 'G5', 1), (1, 'G5', .5), (1.5, 'A5', .5), (2, 'G5', 1), (3, 'C6', 1), (4, 'B5', 2)], .2)
chord(T('TABLE'), ['E2', 'B2', 'G3'], 2.3, .18, 0, .2); n(HIT['tot'], 'E2', 1.2, .26, .2)
waltz(T('PLAYS'), T('Y1972'), 168, .16, 0)
for i in range(4): n(T('PLAYS') + i * .65, ['D5', 'E5', 'F#5', 'G5'][i], .3, .2, .2)
for i in range(4): n(T('DRINKS') + i * .35, 'B6', .2, .16, .3)
waltz(T('DRUNK'), T('Y1972'), 150, .16, 1.0)
for i in range(6): n(T('DRUNK') + .2 + i * .7, ['D5', 'C#5', 'D5', 'Bb4', 'D5', 'A4'][i], .5, .18, .2)
for k in range(3): chord(HIT['stolpert'] + k * 1.1, ['C2', 'F#2', 'C3'], .4, .26, 0, 0)
chord(HIT['y1972'], ['G1', 'D2', 'G2', 'B2', 'D3'], 1.4, .38, 0, .02); TICK(T('ONCE'), T('SILV'), .1, .4); chord(HIT['einmal'], ['D2', 'A2', 'F#3'], 1.0, .3, 0, .02)
waltz(T('SILV'), T('ENGLAND'), 184, .18)
for i in range(8): n(T('SILV') + .3 + i * .35, ['G6', 'B6', 'D7', 'A6', 'C7', 'E7', 'G6', 'D7'][i], .2, .12, (i % 2 - .5) * .6)
chord(HIT['kult'], ['G1', 'G2', 'D3', 'G3', 'B3', 'D4'], 1.6, .46, 0, .02); melody(T('RECORD'), 184, [(0, 'D6', 1), (1, 'B5', 1), (2, 'G5', 1), (3, 'A5', 1), (4, 'B5', 1), (5, 'C6', 1), (6, 'D6', 2), (9, 'E6', 1), (10, 'D6', 1), (11, 'B5', 2)], .2)
chord(T('ENGLAND'), ['E2', 'B2', 'G3'], 1.0, .2, 0, .1); chord(HIT['y2018'], ['C2', 'G2', 'E3'], 1.4, .3, 0, .02); waltz(HIT['y2018'] + 1.2, T('TONIGHT'), 160, .14)
chord(HIT['komplett'], ['G2', 'D3', 'B3'], 1.0, .3, 0, .02); chord(HIT['deutschland'], ['G1', 'D2', 'G2', 'B2', 'D3'], 1.2, .34, 0, .02)
waltz(T('TONIGHT'), DUR + .2, 160, .15); melody(T('TONIGHT') + .2, 160, [(0, 'D5', 1), (1, 'G5', 1), (2, 'B5', 1), (3, 'A5', 2), (5, 'G5', 1), (6, 'F#5', 1), (7, 'E5', 1), (8, 'D5', 2)], .2)

mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - .1, 0), (DUR, -6), (DUR + 1, -6)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
