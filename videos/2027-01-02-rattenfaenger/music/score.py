"""Original score for "Margarete Steiff" (A minor → C major). Old header:: a cinema upright piano playing to a cue sheet locked to
SILENCE → the wink → Scherzo → Jail → gay finale → Maestoso reprise. The "uniform theme" (rising fourth) returns changed.
The piano does the effects too (door clusters, glissandi, stamp chords). Run with the library's venv:
  LIB=... $LIB/.venv/bin/python music/score.py   → music/score.wav, music/CREDITS_music.txt"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR
S.seed(1284)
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




# RATTENFÄNGER (a haunting modal pipe tune in A dorian/minor over a drone; a jaunty dance when rats and children follow; dark pedal at the mountain; a twist sting on "Verrückteste"; no fade so the loop is seamless)
def drone(a, b, p='A1', v=.14):
    t = a
    while t < b - .1:
        n(t, p, 2.2, v, -.2); n(t, 'E2', 2.2, v * .8, .2)
        t += 2.0
PIPE = [(0, 'A5', 1), (1, 'C6', 1), (2, 'D6', 1), (3, 'E6', 2), (5, 'D6', 1), (6, 'C6', 1), (7, 'B5', 1), (8, 'A5', 3), (12, 'E5', 1), (13, 'G5', 1), (14, 'A5', 2), (16, 'B5', 1), (17, 'C6', 1), (18, 'B5', 1), (19, 'G5', 1), (20, 'A5', 4)]
BASS = ['A1', 'E2', 'D2', 'E2']; CH = [['C3', 'E3', 'A3'], ['B2', 'E3', 'G#3'], ['A2', 'D3', 'F3'], ['B2', 'E3', 'G#3']]
TICK = lambda a, b, v=.10, st=.5: [n(a + i * st, 'E6', .04, v, .3) for i in range(int((b - a) / st))]
chord(0.0, ['A1', 'E2', 'A2', 'C3', 'E3'], 1.4, .5, 0, 0)   # impact at frame 0
drone(0.2, T('PROMISE'), 'A1', .13); melody(0.3, 120, PIPE[:8], .2); chord(HIT['weg'], ['D2', 'A2', 'F3'], 1.0, .24, 0, .04)
chord(HIT['datum'], ['A2', 'E3', 'C4'], 1.0, .28, 0, .02); n(HIT['y1284'], 'E6', .5, .2, .3)
TICK(T('PROMISE'), T('LEGEND'), .1, .4); chord(T('PROMISE'), ['F2', 'C3', 'A3'], 2.4, .18, 0, .1); n(HIT['ende'], 'A5', .6, .22, .3)
drone(T('LEGEND'), T('RATS'), 'A1', .12); melody(T('PIPER'), 132, PIPE, .2)
chord(HIT['ratten'], ['Bb1', 'F2', 'Db3'], 1.2, .26, 0, .04)
melody(T('PLAY'), 150, PIPE, .24); stride(T('FOLLOW'), T('WESER') + 2.4, 160, BASS, CH, .15)
chord(HIT['ertrinken'], ['D2', 'A2', 'F3'], 1.4, .24, 0, .06)
chord(HIT['bezahlen'], ['C#2', 'G2', 'Bb2', 'E3'], 1.4, .26, 0, .05); n(HIT['geht'], 'E5', .8, .18, .3); chord(HIT['zurueck'], ['A1', 'E2', 'C3', 'Eb3'], 1.6, .3, 0, .06)
drone(T('CHURCH'), T('MOUNTAIN'), 'A1', .12); n(HIT['kirche'], 'A4', 1.2, .16, -.3); n(HIT['kirche'], 'E5', 1.2, .12, .3)
melody(T('AGAIN'), 150, PIPE, .24); stride(T('KIDS'), T('MOUNTAIN'), 160, BASS, CH, .15)
chord(T('MOUNTAIN'), ['A1', 'E2', 'A2', 'C3'], 2.0, .3, 0, .1); chord(HIT['berg'], ['F1', 'C2', 'Ab2'], 1.6, .3, 0, .06); chord(HIT['immer'], ['D1', 'A1', 'F2'], 1.6, .26, 0, .08)
chord(HIT['echt'], ['A2', 'E3', 'A3', 'C#4'], 1.2, .3, 0, .02)
drone(T('STREET'), T('CRAZY'), 'A1', .12); melody(T('STREET') + .5, 90, PIPE[:8], .16)
TICK(T('WHAT'), T('EAST'), .1, .35); chord(HIT['osten'], ['C2', 'G2', 'E3'], 1.2, .26, 0, .04); chord(HIT['doerfer'], ['F2', 'C3', 'A3'], 1.2, .26, 0, .04)
TICK(T('CRAZY'), HIT['keine'], .12, .3); chord(HIT['verr'], ['C#2', 'G2', 'Bb2', 'E3'], 1.2, .24, 0, .05)
chord(HIT['ratten2'], ['A1', 'A2', 'E3', 'C4'], 1.4, .38, 0, .02); gliss(HIT['n300'], 'A4', 'A5', 1.0, .12, .2); chord(HIT['spaeter'], ['E2', 'B2', 'G#3'], 1.2, .3, 0, .03)
drone(T('PLAGUE'), DUR + .2, 'A1', .12); chord(HIT['nie'], ['F2', 'C3', 'A3'], 1.4, .26, 0, .05); melody(T('END'), 120, PIPE[:3], .18)


mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - .1, 0), (DUR, -6), (DUR + 1, -6)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
