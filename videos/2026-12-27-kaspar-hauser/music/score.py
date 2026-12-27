"""Original score for "Margarete Steiff" (A minor → C major). Old header:: a cinema upright piano playing to a cue sheet locked to
SILENCE → the wink → Scherzo → Jail → gay finale → Maestoso reprise. The "uniform theme" (rising fourth) returns changed.
The piano does the effects too (door clusters, glissandi, stamp chords). Run with the library's venv:
  LIB=... $LIB/.venv/bin/python music/score.py   → music/score.wav, music/CREDITS_music.txt"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR
S.seed(1828)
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




# KASPAR HAUSER (E minor music-box mystery → tender Daumer theme in G → winter Ansbach → hushed grave → warm G major ending)
TICK = lambda a, b, v=.10, st=.5: [n(a + i * st, 'B5', .04, v, .3) for i in range(int((b - a) / st))]
BOX = [(0, 'E5', .5), (.5, 'G5', .5), (1, 'B5', .5), (1.5, 'A5', .5), (2, 'G5', .5), (2.5, 'F#5', .5), (3, 'E5', 1)]
def box(t0, t1, bpm, v=.2):
    b = 60 / bpm; t = t0
    while t < t1 - 4 * b * .5: melody(t, bpm, BOX, v, .2); t += 4 * b
for i in range(12): n(i * .125, m2n(52 + i * 2), .2, .16 + i * .025, (i % 2 - .5) * .4)
trem(0.0, [['E2', 'B2'], ['E2', 'C3']], HIT['bang'], 16, .12, .25)
chord(HIT['bang'], ['E1', 'B1', 'E2', 'G2', 'B2', 'E3'], 2.4, .6, 0, 0)
box(T('NAME'), T('NBG'), 84, .18); chord(T('NAME'), ['E2', 'B2', 'G3'], 1.6, .2, 0, .06); n(HIT['warte'], 'B5', .6, .22, .3); chord(HIT['prinz'], ['G2', 'D3', 'B3'], 1.4, .22, 0, .04)
chord(T('NBG'), ['E2', 'B2', 'E3', 'G3'], 3.0, .22, 0, .1); for_ = [n(HIT['nbg'] + i * .6, 'E4', .5, .16, -.2) for i in range(3)]
stride(T('BOY'), T('CELL'), 76, ['E2', 'B1'], [['G2', 'B2', 'E3'], ['F#2', 'A2', 'D#3']], .14); chord(HIT['reiter'], ['C3', 'E3', 'G3', 'C4'], 1.6, .24, 0, .05)
chord(T('CELL'), ['E1', 'B1', 'G2'], 4.6, .2, 0, .1); TICK(T('CELL'), T('DAUMER'), .08, 1.0); box(T('HORSES'), T('DAUMER'), 70, .14)
stride(T('DAUMER'), T('RUMOR'), 88, ['G1', 'D2'], [['G2', 'B2', 'D3'], ['A2', 'C3', 'E3'], ['B2', 'D3', 'G3'], ['A2', 'D3', 'F#3']], .16)
melody(T('DAUMER') + .4, 88, [(0, 'D5', 1), (1, 'G5', 1), (2, 'B5', 2), (4, 'A5', 1), (5, 'G5', 1), (6, 'F#5', 1), (7, 'G5', 2)], .22)
trem(T('RUMOR'), [['E3', 'G3'], ['D#3', 'F#3']], T('GARDEN') - T('RUMOR'), 10, .1, .1); chord(HIT['erbprinz'], ['C2', 'G2', 'E3'], 1.4, .26, 0, .03)
chord(T('GARDEN'), ['E2', 'B2', 'G3'], 2.5, .2, 0, .1); chord(T('GARDEN') + 2.5, ['C2', 'G2', 'E3'], 2.4, .2, 0, .1); chord(HIT['stich'], ['A#1', 'E2', 'G2', 'C#3'], 1.6, .4, 0, 0)
chord(T('DEATH'), ['E2', 'B2', 'E3'], 2.4, .18, 0, .1)
TICK(T('DNA'), HIT['kein'] - .2, .12, .25); chord(HIT['kein'], ['E1', 'E2', 'B2', 'G3'], 1.4, .42, 0, 0)
box(T('MYSTERY'), T('LESSON'), 72, .16)
stride(T('LESSON'), DUR - .4, 80, ['G1', 'D2', 'D2'], [['B2', 'D3', 'G3'], ['B2', 'D3', 'G3'], ['C3', 'E3', 'G3']], .14)
melody(T('LESSON') + .5, 80, [(0, 'D5', 1), (1, 'G5', 1), (2, 'B5', 2), (4, 'A5', 1), (5, 'G5', 1), (6, 'E5', 1), (7, 'D5', 1), (8, 'G5', 3)], .22)
chord(DUR - 1.6, ['G1', 'D2', 'G2', 'B2', 'D3', 'G3'], 1.6, .3, 0, .05)

mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
