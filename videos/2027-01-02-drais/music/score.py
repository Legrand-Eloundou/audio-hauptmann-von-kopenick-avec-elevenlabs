"""Original score for "Margarete Steiff" (A minor → C major). Old header:: a cinema upright piano playing to a cue sheet locked to
SILENCE → the wink → Scherzo → Jail → gay finale → Maestoso reprise. The "uniform theme" (rising fourth) returns changed.
The piano does the effects too (door clusters, glissandi, stamp chords). Run with the library's venv:
  LIB=... $LIB/.venv/bin/python music/score.py   → music/score.wav, music/CREDITS_music.txt"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR
S.seed(1817)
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




# DRAIS (Biedermeier galop in G major for the ride; dark rumble for Tambora and the cold year; a bright return for the "Sensation"; a minor turn for the revolution and his poverty; no fade so the loop is seamless)
BASS = ['G1', 'D2', 'C2', 'D2']; CH = [['B2', 'D3', 'G3'], ['A2', 'D3', 'F#3'], ['G2', 'C3', 'E3'], ['A2', 'D3', 'F#3']]
gal = lambda a, b, bpm=150, v=.15: stride(a, b, bpm, BASS, CH, v)
BASSm = ['E2', 'B1', 'A1', 'B1']; CHm = [['G2', 'B2', 'E3'], ['F#2', 'B2', 'D#3'], ['E2', 'A2', 'C3'], ['F#2', 'B2', 'D#3']]
TICK = lambda a, b, v=.10, st=.5: [n(a + i * st, 'D6', .04, v, .3) for i in range(int((b - a) / st))]
chord(0.0, ['G1', 'D2', 'G2', 'B2', 'D3'], 1.4, .5, 0, 0)   # impact at frame 0
gal(0.3, T('PROMISE'), 150, .14); melody(0.3, 150, [(0, 'D5', 1), (1, 'G5', 1), (2, 'B5', 1), (3, 'A5', 1), (4, 'G5', 2), (6, 'D5', 2), (8, 'E5', 1), (9, 'G5', 1), (10, 'B5', 2), (12, 'A5', 4)], .18)
chord(HIT['datum'], ['G2', 'D3', 'B3'], 1.0, .28, 0, .02); n(HIT['drais'], 'D6', .6, .24, .3)
TICK(T('PROMISE'), T('WHEELS'), .1, .4); chord(T('PROMISE'), ['E2', 'B2', 'G3'], 2.4, .18, 0, .1); n(HIT['ende'], 'D6', .6, .22, .3)
for k, p in (('raeder', 'G5'), ('sitz', 'B5'), ('lenk', 'D6')): n(HIT[k], p, .4, .22, .3)
chord(HIT['pedale'], ['C#2', 'G2', 'Bb2'], 1.0, .22, 0, .04)
gal(T('PUSH'), T('WHY'), 160, .16); melody(T('PUSH'), 160, [(0, 'G5', 1), (1, 'A5', 1), (2, 'B5', 1), (3, 'D6', 1), (4, 'B5', 2), (6, 'G5', 2), (8, 'A5', 1), (9, 'B5', 1), (10, 'C6', 1), (11, 'A5', 1), (12, 'G5', 4), (16, 'D5', 1), (17, 'G5', 1), (18, 'B5', 2), (20, 'A5', 4)], .19)
gliss(HIT['rollt'], 'G4', 'G6', .5, .14, .24); chord(HIT['n15'], ['G2', 'D3', 'B3'], 1.0, .3, 0, .02)
TICK(T('WHY'), T('SUMMER'), .1, .4); chord(T('SUMMER'), ['E1', 'B1', 'G2'], 4.0, .2, 0, .15)
trem(T('VOLCANO'), [['E1', 'B1'], ['F1', 'C2']], 4.8, 10, .14, .1); chord(HIT['vulkan'], ['E1', 'E2', 'B2', 'G3'], 1.6, .42, 0, .02)
chord(T('ASH'), ['C2', 'G2', 'Eb3'], 2.0, .2, 0, .1); chord(T('HARVEST'), ['A1', 'E2', 'C3'], 2.6, .2, 0, .1); chord(HIT['teuer'], ['B1', 'F2', 'D3'], 1.2, .24, 0, .04); chord(HIT['pferde'], ['E1', 'B1', 'G2'], 1.4, .2, 0, .08)
chord(HIT['pferd'], ['G2', 'D3', 'B3'], 1.0, .3, 0, .02)
gal(T('SENSATION'), T('BAN'), 160, .16); melody(T('SENSATION'), 160, [(0, 'D5', 1), (1, 'G5', 1), (2, 'B5', 1), (3, 'D6', 1), (4, 'B5', 2), (6, 'G5', 2)], .2); chord(HIT['sensation'], ['G1', 'G2', 'D3', 'B3'], 1.2, .4, 0, .02)
chord(T('BAN'), ['C2', 'G2', 'E3'], 2.0, .2, 0, .1); chord(HIT['verbietet'], ['C#2', 'G2', 'Bb2', 'E3'], 1.4, .26, 0, .05)
stride(T('Y1849'), T('CRAZY'), 120, BASSm, CHm, .15); chord(HIT['y1849'], ['E2', 'B2', 'G3'], 1.2, .32, 0, .02); melody(T('REVOL'), 120, [(0, 'E5', 1), (1, 'G5', 1), (2, 'B5', 2), (4, 'A5', 1), (5, 'G5', 1), (6, 'F#5', 2)], .18)
n(HIT['adel'], 'B5', .5, .22, .3); chord(HIT['buerger'], ['G2', 'D3', 'B3'], 1.2, .28, 0, .02)
TICK(T('CRAZY'), HIT['scheitert'], .12, .3); chord(HIT['verr'], ['C#2', 'G2', 'Bb2', 'E3'], 1.2, .24, 0, .05)
chord(HIT['scheitert'], ['E1', 'B1', 'G2', 'E3'], 1.6, .36, 0, .04); chord(HIT['pension'], ['A1', 'E2', 'C3'], 1.4, .26, 0, .05)
chord(T('POOR'), ['E1', 'B1', 'G2', 'B2'], 4.0, .2, 0, .12); melody(T('POOR') + .4, 76, [(0, 'B4', 2), (2, 'G4', 1), (3, 'F#4', 1), (4, 'E4', 3)], .16)
chord(HIT['y1851'], ['E2', 'B2', 'G3'], 1.2, .26, 0, .04)
gal(T('WORLD'), DUR + .2, 150, .14); chord(T('WORLD'), ['G1', 'D2', 'B2', 'G3'], 1.4, .34, 0, .02); n(HIT['welt'], 'D6', .6, .22, .3)


mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - .1, 0), (DUR, -6), (DUR + 1, -6)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
