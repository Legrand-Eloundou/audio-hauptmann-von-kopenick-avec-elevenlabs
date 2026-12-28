"""Original score for "Margarete Steiff" (A minor → C major). Old header:: a cinema upright piano playing to a cue sheet locked to
SILENCE → the wink → Scherzo → Jail → gay finale → Maestoso reprise. The "uniform theme" (rising fourth) returns changed.
The piano does the effects too (door clusters, glissandi, stamp chords). Run with the library's venv:
  LIB=... $LIB/.venv/bin/python music/score.py   → music/score.wav, music/CREDITS_music.txt"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR
S.seed(1886)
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




# LUDWIG II (fairy-tale waltz in D major → Wagnerian swell → debts in minor → hushed lake → radiant castle reprise)
TICK = lambda a, b, v=.10, st=.5: [n(a + i * st, 'A5', .04, v, .3) for i in range(int((b - a) / st))]
def waltz(t0, t1, bpm, chords, v=.16):
    b = 60 / bpm; t = t0; i = 0
    while t < t1 - b * 2:
        c = chords[i % len(chords)]; n(t, c[0], b * .9, v, -.2); chord(t + b, c[1:], b * .5, v * .7, -.05); chord(t + 2 * b, c[1:], b * .5, v * .7, -.05); t += 3 * b; i += 1
SWAN = [(0, 'A4', 1), (1, 'D5', 2), (3, 'F#5', 1.5), (4.5, 'E5', .5), (5, 'D5', 1), (6, 'A5', 3)]
for i in range(12): n(i * .125, m2n(50 + i * 2), .2, .16 + i * .025, (i % 2 - .5) * .4)
trem(0.0, [['D2', 'A2'], ['D2', 'Bb2']], HIT['bang'], 16, .12, .25)
chord(HIT['bang'], ['D1', 'A1', 'D2', 'F2', 'A2', 'D3'], 2.0, .6, 0, 0)
waltz(T('CASTLE'), T('REHOOK'), 150, [['D2', 'F#3', 'A3'], ['A1', 'E3', 'G3'], ['G1', 'G3', 'B3'], ['A1', 'E3', 'C#4']], .16); melody(T('CASTLE') + .3, 150, SWAN, .2)
n(HIT['warte'], 'A5', .6, .22, .3); trem(HIT['warte'] + .3, [['D3', 'F3'], ['C#3', 'E3']], T('BAYERN') - HIT['warte'] - .3, 10, .1, .1); chord(HIT['verrueckt'], ['Bb1', 'F2', 'D3'], 1.2, .24, 0, .03)
chord(T('BAYERN'), ['D2', 'A2', 'D3', 'F#3'], 2.8, .22, 0, .1)
waltz(T('KING'), T('MONEY'), 138, [['D2', 'F#3', 'A3'], ['G1', 'G3', 'B3'], ['A1', 'E3', 'G3'], ['D2', 'F#3', 'A3']], .16); melody(T('OPERA') + .2, 69, SWAN, .22)
chord(HIT['neuschwanstein'], ['D2', 'A2', 'D3', 'F#3', 'A3', 'D4'], 1.8, .36, 0, .03); n(HIT['linderhof'], 'F#5', .5, .2, .2); n(HIT['herren'], 'A5', .5, .2, -.2)
chord(T('MONEY'), ['D2', 'F2', 'A2'], 1.4, .24, 0, .06); TICK(T('DEBT'), T('DECLARE'), .1); chord(HIT['schulden'], ['Bb1', 'F2', 'D3'], 1.6, .32, 0, .02)
stride(T('DECLARE'), T('BERG'), 96, ['D2', 'A1'], [['D3', 'F3', 'A3'], ['C#3', 'E3', 'G3']], .16); chord(HIT['geisteskrank'], ['C#2', 'G2', 'E3', 'Bb3'], 1.4, .42, 0, 0)
chord(T('BERG'), ['D2', 'A2', 'F3'], 4.0, .18, 0, .12); chord(T('WALK'), ['Bb1', 'F2', 'D3'], 3.8, .18, 0, .12)
chord(HIT['tot'], ['D1', 'D2', 'A2', 'F3'], 2.4, .32, 0, 0); trem(T('MYSTERY'), [['D3', 'F3'], ['C#3', 'E3']], T('OPEN') - T('MYSTERY'), 8, .08, .05)
gliss(T('OPEN') - .5, 'D4', 'D6', .5, .2, .4); chord(T('OPEN'), ['D2', 'A2', 'D3', 'F#3', 'A3', 'D4'], 2.0, .42, 0, .03)
waltz(T('OPEN') + .4, DUR - 1.6, 144, [['D2', 'F#3', 'A3'], ['G1', 'G3', 'B3'], ['A1', 'E3', 'C#4'], ['D2', 'F#3', 'A3']], .17); melody(T('TODAY'), 72, SWAN, .22); melody(T('LESSON') + .4, 72, SWAN, .2)
chord(DUR - 1.6, ['D1', 'A1', 'D2', 'F#2', 'A2', 'D3'], 1.6, .3, 0, .05)

mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
