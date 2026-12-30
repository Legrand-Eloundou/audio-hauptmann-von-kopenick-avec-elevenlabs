"""Original score for "Margarete Steiff" (A minor → C major). Old header:: a cinema upright piano playing to a cue sheet locked to
SILENCE → the wink → Scherzo → Jail → gay finale → Maestoso reprise. The "uniform theme" (rising fourth) returns changed.
The piano does the effects too (door clusters, glissandi, stamp chords). Run with the library's venv:
  LIB=... $LIB/.venv/bin/python music/score.py   → music/score.wav, music/CREDITS_music.txt"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR
S.seed(1810)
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




# OKTOBERFEST (festive Bavarian waltz-ländler in F, oom-pah bass, galop at the race, big brass chords at Theresienwiese and the record)
TICK = lambda a, b, v=.10, st=.5: [n(a + i * st, 'C6', .04, v, .3) for i in range(int((b - a) / st))]
WZ = [['F2', 'A2', 'C3'], ['C2', 'E2', 'Bb2'], ['F2', 'A2', 'C3'], ['Bb1', 'D2', 'F2']]
chord(0.0, ['F1', 'C2', 'F2', 'A2', 'C3'], 1.4, .5, 0, 0)   # impact at frame 0 (no burst)
stride(0.05, T('REHOOK'), 150, ['F1', 'C2', 'F1', 'C2'], WZ, .17)
melody(0.3, 150, [(0, 'C5', .5), (.5, 'F5', .5), (1, 'A5', 1), (2, 'C6', 1), (3, 'A5', .5), (3.5, 'F5', .5), (4, 'G5', 1), (5, 'E5', 1), (6, 'F5', 2), (8, 'A5', 1), (9, 'C6', 2)], .2)
chord(HIT['okt'], ['F2', 'C3', 'A3'], 1.0, .3, 0, .03)
n(HIT['warte'], 'C6', .6, .22, .3); trem(HIT['warte'] + .3, [['F3', 'A3'], ['E3', 'G3']], T('QUESTION') - HIT['warte'] - .3, 10, .1, .1)
stride(T('QUESTION'), T('MUNICH'), 126, ['F1', 'C2'], WZ, .15)
chord(T('MUNICH'), ['D2', 'A2', 'F3'], 3.4, .2, 0, .1); chord(HIT['datum'], ['F2', 'C3'], 1.0, .2, 0, 0)
stride(T('WEDDING'), T('HOW'), 96, ['F1', 'C2', 'C2'], WZ, .14); melody(T('WEDDING') + .2, 96, [(0, 'A4', 1), (1, 'C5', 1), (2, 'F5', 2), (4, 'E5', 1), (5, 'G5', 1), (6, 'F5', 2)], .18)
chord(HIT['wie'], ['D2', 'F2', 'A2'], 1.0, .2, 0, .05); stride(T('DALL'), T('IDEA'), 112, ['F1', 'C2'], WZ, .15)
gliss(HIT['idee'] - .6, 'F4', 'F5', .6, .16, .3); chord(HIT['rennen'], ['F1', 'F2', 'C3', 'F3', 'A3'], 1.2, .4, 0, .02)
stride(T('RACE'), T('NAMEW'), 176, ['F1', 'C2', 'F1', 'C2'], WZ, .19); melody(T('RACE'), 176, [(i * .5, ['C5', 'F5', 'A5', 'C6', 'A5', 'F5', 'G5', 'E5'][i % 8], .5) for i in range(24)], .18)
chord(HIT['jubelt'], ['F2', 'C3', 'F3', 'A3'], 1.0, .32, 0, .02)
chord(T('NAMEW'), ['Bb1', 'F2', 'D3'], 2.0, .22, 0, .08); TICK(T('NAMEW') + 1.6, HIT['tw'] - .2, .1, .4); chord(HIT['tw'], ['F1', 'C2', 'F2', 'A2', 'C3', 'F3'], 1.6, .46, 0, .02)
stride(T('WIESN'), T('RECORD'), 140, ['F1', 'C2', 'F1', 'C2'], WZ, .17); melody(T('REPEAT'), 140, [(0, 'F5', 1), (1, 'A5', 1), (2, 'C6', 2), (4, 'Bb5', 1), (5, 'G5', 1), (6, 'F5', 2), (8, 'A5', 1), (9, 'C6', 1), (10, 'F6', 2)], .2)
stride(T('RECORD'), T('LESSON'), 150, ['F1', 'C2'], WZ, .18); chord(HIT['zahl'], ['F1', 'C2', 'F2', 'A2', 'C3', 'F3'], 1.4, .44, 0, .02); chord(HIT['rekord'], ['Bb1', 'F2', 'Bb2', 'D3', 'F3'], 1.2, .4, 0, .02)
stride(T('LESSON'), DUR - .4, 96, ['F1', 'C2', 'C2'], [['A2', 'C3', 'F3'], ['A2', 'C3', 'F3'], ['Bb2', 'D3', 'G3']], .14)
melody(T('LESSON') + .4, 96, [(0, 'C5', 1), (1, 'F5', 1), (2, 'A5', 2), (4, 'G5', 1), (5, 'E5', 1), (6, 'F5', 3), (10, 'C6', 2)], .22)
chord(DUR - 1.6, ['F1', 'C2', 'F2', 'A2', 'C3', 'F3'], 1.6, .3, 0, .05)

mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
