"""Original score for "Margarete Steiff" (A minor → C major). Old header:: a cinema upright piano playing to a cue sheet locked to
SILENCE → the wink → Scherzo → Jail → gay finale → Maestoso reprise. The "uniform theme" (rising fourth) returns changed.
The piano does the effects too (door clusters, glissandi, stamp chords). Run with the library's venv:
  LIB=... $LIB/.venv/bin/python music/score.py   → music/score.wav, music/CREDITS_music.txt"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR
S.seed(2002)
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




# EURO (bright, light pop-march in D major, 4/4 stride; a cash-register ding at every number; fireworks chimes at midnight; a tense pause at "Verrückteste"; no fade so the loop is seamless)
TICK = lambda a, b, v=.10, st=.5: [n(a + i * st, 'A5', .04, v, .3) for i in range(int((b - a) / st))]
BASS = ['D2', 'A1', 'G1', 'A1']; CH = [['F#3', 'A3', 'D4'], ['E3', 'A3', 'C#4'], ['D3', 'G3', 'B3'], ['E3', 'A3', 'C#4']]
march = lambda a, b, bpm=132, v=.15: stride(a, b, bpm, BASS, CH, v)
chord(0.0, ['D1', 'A1', 'D2', 'F#2', 'A2'], 1.4, .5, 0, 0)   # impact at frame 0
n(HIT['dmark'], 'F#6', .4, .2, .3); gliss(HIT['einfach'], 'D6', 'D4', .6, .24, .12)
chord(HIT['datum'], ['D2', 'A2', 'F#3'], 1.2, .3, 0, .02); n(HIT['y2002'], 'A5', .5, .22, .3)
march(T('Y25'), T('PROMISE'), 132, .14); n(HIT['n25'], 'D6', .6, .24, .3)
TICK(T('PROMISE'), T('MIDNIGHT'), .1, .4); chord(T('PROMISE'), ['B1', 'F#2', 'D3'], 2.4, .18, 0, .1); n(HIT['ende'], 'D6', .6, .22, .3)
TICK(T('MIDNIGHT'), HIT['mitternacht'], .14, .25); chord(HIT['mitternacht'], ['D1', 'D2', 'A2', 'D3', 'F#3'], 1.6, .44, 0, .02)
for i in range(8):
    n(HIT['mitternacht'] + .15 + i * .22, ['D6', 'F#6', 'A6', 'D7', 'A6', 'F#6', 'E6', 'D6'][i], .3, .16, (i % 3 - 1) * .5)
chord(HIT['euro'], ['D2', 'A2', 'F#3', 'A3'], 1.0, .34, 0, .02)
march(T('NOTES'), T('KIT'), 140, .15); melody(T('NOTES'), 140, [(0, 'D5', 1), (1, 'F#5', 1), (2, 'A5', 2), (4, 'B5', 1), (5, 'A5', 1), (6, 'F#5', 2)], .2)
for k, p in (('scheine', 'A5'), ('muenzen', 'D6'), ('zwoelf', 'F#6')): n(HIT[k], p, .4, .22, .3)
march(T('KIT'), T('RATE'), 132, .14); melody(T('KIT') + .2, 132, [(0, 'A4', 1), (1, 'D5', 1), (2, 'F#5', 1), (3, 'E5', 1), (4, 'D5', 2), (8, 'B4', 1), (9, 'D5', 1), (10, 'G5', 2)], .18)
for k in ('kit', 'zwanzig', 'zehn', 'muenzen2'): n(HIT[k], 'A6', .3, .2, .3); n(HIT[k] + .08, 'D7', .4, .16, .3)
chord(T('RATE'), ['G1', 'D2', 'B2'], 1.5, .2, 0, .1); chord(HIT['zunge'] - .1, ['C#2', 'G2', 'Bb2', 'E3'], 1.2, .22, 0, .05)
for i in range(7):
    n(HIT['rate'] - .15 + i * .28, ['D5', 'E5', 'F#5', 'G5', 'A5', 'B5', 'C#6'][i], .25, .2, .2)
chord(HIT['mark'], ['D2', 'A2', 'F#3', 'D4'], 1.2, .36, 0, .02)
march(T('HEAD'), T('GONE'), 144, .15); melody(T('HEAD') + .3, 144, [(0, 'F#5', 1), (1, 'E5', 1), (2, 'D5', 1), (3, 'E5', 1), (4, 'F#5', 2), (6, 'A5', 2), (8, 'G5', 1), (9, 'F#5', 1), (10, 'E5', 2)], .18)
for k in ('broetchen', 'bier', 'miete', 'februar'): n(HIT[k], 'A6', .3, .2, .3)
chord(HIT['geschichte'], ['B1', 'F#2', 'D3', 'F#3'], 1.6, .3, 0, .06)
chord(T('FEEL'), ['B1', 'F#2', 'D3'], 2.0, .18, 0, .1); chord(HIT['teurer'], ['E2', 'Bb2', 'G3'], 1.2, .26, 0, .04)
chord(HIT['teuro'], ['D2', 'A2', 'F#3', 'A3'], 1.0, .38, 0, .02); gliss(HIT['teuro'] + .1, 'D5', 'D6', .5, .14, .24)
march(T('WORD'), T('CRAZY'), 132, .15); chord(HIT['wdj'], ['G1', 'D2', 'B2', 'G3'], 1.2, .34, 0, .02)
TICK(T('CRAZY'), HIT['bundesbank'], .12, .3); chord(HIT['verr'], ['C#2', 'G2', 'Bb2', 'E3'], 1.2, .24, 0, .05)
chord(HIT['bundesbank'], ['D1', 'D2', 'A2', 'D3', 'F#3'], 1.4, .42, 0, .02); march(HIT['bundesbank'] + .4, T('BILLIONS'), 140, .16)
for k in ('um', 'frist', 'kostenlos'): n(HIT[k], 'A6', .3, .22, .3); n(HIT[k] + .08, 'D7', .4, .18, .3)
chord(HIT['zwoelfmrd'], ['B1', 'F#2', 'D3', 'F#3'], 1.6, .34, 0, .04); chord(HIT['nie'], ['G1', 'D2', 'Bb2'], 1.6, .26, 0, .06)
march(T('HIDE'), T('END'), 132, .14)
for k, p in (('schub', 'D6'), ('spar', 'F#6'), ('jacken', 'A6')): n(HIT[k], p, .4, .22, .3)
n(HIT['dir'], 'B5', .6, .22, .3)
march(T('END'), DUR + .2, 120, .12); chord(T('END'), ['G1', 'D2', 'B2'], 1.6, .16, 0, .08); n(HIT['nacht2'], 'F#6', .6, .18, .3)


mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - .1, 0), (DUR, -6), (DUR + 1, -6)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
