"""Original score for "Margarete Steiff" (A minor → C major). Old header:: a cinema upright piano playing to a cue sheet locked to
SILENCE → the wink → Scherzo → Jail → gay finale → Maestoso reprise. The "uniform theme" (rising fourth) returns changed.
The piano does the effects too (door clusters, glissandi, stamp chords). Run with the library's venv:
  LIB=... $LIB/.venv/bin/python music/score.py   → music/score.wav, music/CREDITS_music.txt"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR
S.seed(1920)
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




# HARIBO (cheerful music-box / fairground waltz in F major; a ding at every new item; a dance at the Tanzbär; a fanfare at GOLDBÄREN; no fade at the end so the loop is seamless)
TICK = lambda a, b, v=.10, st=.5: [n(a + i * st, 'C6', .04, v, .3) for i in range(int((b - a) / st))]
FW = [['F2', 'A2', 'C3'], ['C2', 'E2', 'G2'], ['D2', 'F2', 'A2'], ['Bb1', 'D2', 'F2']]
def waltz(t0, t1, bpm, v=.15):
    b = 60 / bpm; i = 0; t = t0
    while t < t1 - b * .4:
        c = FW[(i // 3) % 4]; n(t, c[0], b * .9, v, -.25) if i % 3 == 0 else chord(t, c[1:], b * .5, v * .7, -.1); t += b; i += 1
chord(0.0, ['F1', 'C2', 'F2', 'A2', 'C3'], 1.4, .5, 0, 0)   # impact at frame 0
n(HIT['zucker'], 'C6', .4, .2, .3); n(HIT['kessel'], 'F6', .4, .2, .3); gliss(HIT['daraus'], 'C4', 'C6', .9, .15, .3); chord(HIT['haribo'], ['F2', 'C3', 'F3', 'A3', 'C4'], 1.2, .42, 0, .02)
waltz(T('BONN'), T('PROMISE'), 168, .15); melody(T('BONN') + .2, 168, [(0, 'C5', 1), (1, 'F5', 1), (2, 'A5', 1), (3, 'C6', 2), (5, 'A5', 1), (6, 'G5', 1), (7, 'F5', 1), (8, 'E5', 2)], .2)
chord(HIT['alles'], ['F2', 'C3', 'A3'], 1.0, .3, 0, .03)
TICK(T('PROMISE'), T('DATE'), .1, .38); chord(T('PROMISE'), ['D2', 'A2', 'F3'], 2.2, .18, 0, .1); chord(T('TILES'), ['Bb1', 'F2', 'D3'], 2.0, .18, 0, .1); n(HIT['ende'], 'C6', .6, .22, .3)
chord(HIT['datum'], ['F2', 'C3', 'A3'], 1.2, .3, 0, .02); chord(HIT['firma'], ['C2', 'G2', 'E3'], 1.0, .3, 0, .02)
waltz(T('KITCHEN'), T('GEAR'), 150, .14)
for k, p in (('marmor', 'C6'), ('hocker', 'D6'), ('herd', 'E6'), ('walze', 'F6')): n(HIT[k], p, .5, .24, .3); chord(HIT[k], FW[['marmor', 'hocker', 'herd', 'walze'].index(k)], .9, .16, 0, .02)
chord(HIT['nicht'] - .3, ['C2', 'G2', 'Bb2', 'E3'], 1.2, .2, 0, .05)
waltz(T('GERTRUD'), T('Y1922'), 168, .15); melody(T('GERTRUD') + .3, 168, [(0, 'A4', 1), (1, 'C5', 1), (2, 'F5', 2), (4, 'E5', 1), (5, 'D5', 1), (6, 'C5', 2), (9, 'A5', 1), (10, 'G5', 1), (11, 'F5', 2)], .19)
for i in range(3): n(T('PACK') + .4 * i + .4, ['C5', 'E5', 'G5'][i], .3, .2, .2)
chord(HIT['y1922'], ['F1', 'C2', 'F2', 'A2', 'C3'], 1.4, .38, 0, .02)
waltz(T('FAIR'), T('IDEA'), 180, .17); melody(T('FAIR') + .1, 180, [(0, 'F5', 1), (1, 'A5', 1), (2, 'C6', 1), (3, 'A5', 1), (4, 'F5', 1), (5, 'C5', 1), (6, 'D5', 1), (7, 'F5', 2)], .2)
n(HIT['idee'], 'A6', .8, .24, .3); gliss(HIT['idee'] + .1, 'C5', 'C6', .5, .12, .2); chord(HIT['fruchtgummi'], ['F2', 'C3', 'F3', 'A3'], 1.0, .36, 0, .02)
waltz(T('TANZ'), T('KIDS'), 190, .18); melody(T('TANZ'), 190, [(0, 'C6', 1), (1, 'A5', 1), (2, 'F5', 1), (3, 'G5', 1), (4, 'A5', 1), (5, 'Bb5', 1), (6, 'C6', 2), (9, 'D6', 1), (10, 'C6', 1), (11, 'A5', 2)], .2)
n(HIT['pfennig'], 'C6', .6, .26, .3); n(HIT['pfennig'] + .1, 'F6', .6, .2, .3)
waltz(T('KIDS'), T('Y1960'), 176, .16); melody(T('FACTORY'), 176, [(0, 'F5', 2), (2, 'A5', 1), (3, 'C6', 2), (5, 'A5', 1), (6, 'Bb5', 2), (8, 'G5', 1), (9, 'F5', 3)], .2); chord(HIT['fabrik'], ['F2', 'C3', 'A3'], .9, .3, 0, .02); chord(HIT['welt'], ['Bb1', 'F2', 'D3', 'F3'], 1.0, .3, 0, .02)
chord(HIT['y1960'], ['F1', 'C2', 'F2', 'A2', 'C3'], 1.4, .38, 0, .02); TICK(HIT['y1960'] + 1.2, HIT['gold'] - .2, .1, .3)
chord(HIT['gold'], ['F1', 'F2', 'C3', 'F3', 'A3', 'C4'], 1.4, .46, 0, .02); gliss(HIT['gold'] + .2, 'F4', 'F6', .7, .14, .26)
waltz(T('MILLI'), T('NAME'), 190, .17); melody(T('MILLI'), 190, [(0, 'C6', 1), (1, 'A5', 1), (2, 'F5', 1), (3, 'G5', 1), (4, 'A5', 1), (5, 'Bb5', 1), (6, 'C6', 2)], .2)
chord(T('NAME'), ['D2', 'A2', 'F3'], 1.5, .2, 0, .1); n(HIT['silben'], 'C6', .4, .22, .3)
n(HIT['ha'], 'F5', .5, .28, .2); n(HIT['ri'], 'A5', .5, .28, .2); n(HIT['bo'], 'C6', .6, .3, .2); chord(HIT['bo'], ['F2', 'C3', 'A3'], 1.0, .3, 0, .02)
waltz(T('END'), DUR + .2, 150, .14); chord(T('END'), ['Bb1', 'F2', 'D3'], 1.6, .16, 0, .08); n(HIT['war'], 'E6', .6, .18, .3)

mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - .1, 0), (DUR, -6), (DUR + 1, -6)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
