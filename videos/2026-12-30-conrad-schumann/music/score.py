"""Original score for "Margarete Steiff" (A minor → C major). Old header:: a cinema upright piano playing to a cue sheet locked to
SILENCE → the wink → Scherzo → Jail → gay finale → Maestoso reprise. The "uniform theme" (rising fourth) returns changed.
The piano does the effects too (door clusters, glissandi, stamp chords). Run with the library's venv:
  LIB=... $LIB/.venv/bin/python music/score.py   → music/score.wav, music/CREDITS_music.txt"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR
S.seed(1961)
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




# CONRAD SCHUMANN (tense pulse in E minor, ticking during the hesitation, held breath, release into a bright major hymn after the leap)
TICK = lambda a, b, v=.10, st=.5: [n(a + i * st, 'E6', .04, v, .3) for i in range(int((b - a) / st))]
EM = [['E2', 'G2', 'B2'], ['C2', 'E2', 'G2'], ['A1', 'C2', 'E2'], ['B1', 'D#2', 'F#2']]
chord(0.0, ['E1', 'B1', 'E2', 'G2', 'B2'], 1.4, .5, 0, 0)   # impact at frame 0 (no burst)
for i in range(4): chord(.1 + i * 1.6, EM[i], 1.6, .2, 0, .1)
TICK(0.1, T('REHOOK'), .08, .4); melody(0.3, 100, [(0, 'B4', 1), (1, 'E5', 1), (2, 'G5', 2), (4, 'F#5', 1), (5, 'E5', 1), (6, 'B5', 2)], .18)
n(HIT['warte'], 'E6', .6, .22, .3); trem(HIT['warte'] + .3, [['E3', 'G3'], ['D#3', 'F#3']], T('QUESTION') - HIT['warte'] - .3, 10, .1, .1)
for i in range(3): chord(T('QUESTION') + i * 1.5, EM[i], 1.5, .16, 0, .1)
chord(T('BERLIN'), ['E1', 'B1', 'G2'], 4.2, .22, 0, .2); n(HIT['datum'], 'E2', 1.4, .3, .2)
chord(T('DIVIDE'), ['C2', 'G2', 'Eb3'], 2.5, .22, 0, .1); n(HIT['geteilt'], 'C2', 1.2, .32, .2)
trem(T('WIRE'), [['E3', 'F3'], ['E3', 'F3']], 3.0, 14, .1, .1); chord(T('STREET'), ['A1', 'E2', 'C3'], 3.4, .2, 0, .1)
chord(T('SOLDIER'), ['E2', 'B2', 'G3'], 2.6, .2, 0, .1); chord(T('WEST'), ['G2', 'D3', 'B3'], 3.9, .2, 0, .1); n(HIT['komm'], 'G5', .8, .2, .3)
TICK(T('HESIT'), T('RUN'), .12, .5); chord(T('HESIT'), ['E1', 'B1', 'E2'], 5.6, .18, 0, .3); chord(T('CLOCK'), ['B1', 'F#2', 'D#3'], 2.9, .22, 0, .2)
gliss(T('RUN'), 'E3', 'E5', 1.6, .2, .3); chord(HIT['springt'], ['E1', 'E2', 'B2', 'E3', 'G#3', 'B3'], 1.8, .48, 0, .02)
stride(HIT['springt'] + 1.2, T('PHOTOG'), 132, ['E1', 'B1'], [['E3', 'G#3', 'B3'], ['A2', 'C#3', 'E3'], ['B2', 'D#3', 'F#3'], ['E3', 'G#3', 'B3']], .16)
chord(T('PHOTOG'), ['A1', 'E2', 'C#3'], 2.5, .2, 0, .1); n(HIT['klick'], 'E6', .3, .26, .2); chord(HIT['klick'] + .1, ['E2', 'B2', 'G#3', 'B3'], 1.0, .3, 0, .02)
for i in range(4): chord(T('POLICE') + i * .92, [['E3', 'G#3', 'B3'], ['C#3', 'E3', 'A3'], ['A2', 'C#3', 'E3'], ['B2', 'D#3', 'F#3']][i], .92, .2, 0, .08)
melody(T('WORLD'), 96, [(0, 'B4', 1), (1, 'E5', 1), (2, 'G#5', 2), (4, 'F#5', 1), (5, 'E5', 1), (6, 'B5', 3)], .22); chord(HIT['symbol'], ['E1', 'B1', 'E2', 'G#2', 'B2', 'E3'], 1.6, .42, 0, .02)
for i in range(4): chord(T('LESSON') + i * .95, [['C#3', 'E3', 'A3'], ['B2', 'E3', 'G#3'], ['A2', 'C#3', 'F#3'], ['B2', 'D#3', 'F#3']][i], .95, .2, 0, .08)
melody(T('LESSON') + .3, 92, [(0, 'G#4', 1), (1, 'B4', 1), (2, 'E5', 2), (4, 'D#5', 1), (5, 'F#5', 1), (6, 'E5', 3)], .22)
chord(DUR - 3.4, ['E1', 'B1', 'E2', 'G#2', 'B2', 'E3'], 3.4, .3, 0, .05)

mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
