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



# TANZWUT (D dorian obsessive medieval round, accelerating → stops dead at the shrine → hushed mystery → warm D major ending)
TICK = lambda a, b, v=.10: [n(a + i * .25, 'A5', .04, v, .3) for i in range(int((b - a) / .25))]
ROUND = [(0, 'D5', .5), (.5, 'E5', .5), (1, 'F5', .5), (1.5, 'E5', .5), (2, 'D5', .5), (2.5, 'C5', .5), (3, 'D5', 1)]
def rnd(t0, t1, bpm, v=.24):
    b = 60 / bpm; t = t0
    while t < t1 - 4 * b * .5: melody(t, bpm, ROUND, v, .15); t += 4 * b
chord(0.0, ['D2', 'A2', 'D3', 'F3'], 1.0, .42, 0, .02); stride(0.2, T('REHOOK'), 150, ['D2', 'A1'], [['D3', 'F3', 'A3'], ['C3', 'E3', 'G3']], .2); rnd(0.2, T('REHOOK'), 150, .22)
chord(HIT['c2'], ['D1', 'D2', 'A2', 'D3'], 1.4, .46, 0, .03)
n(HIT['warte'], 'A5', .5, .24, .3); trem(HIT['warte'] + .3, [['D3', 'F3'], ['C#3', 'E3']], T('QUESTION') - HIT['warte'] - .3, 10, .13, .15)
chord(HIT['write'], ['G2', 'D3', 'A3', 'E4'], 2.4, .22, 0, .05); n(HIT['write'] + .2, 'E6', .3, .2, .3)
chord(T('STADT'), ['D2', 'A2', 'F3'], 2.5, .26, 0, .06); for_ = [n(HIT['jahr'] + i * .5, 'D4', .4, .16, -.2) for i in range(3)]   # bell
# TROFFEA…HUNDREDS: the round starts slow and accelerates
rnd(T('TROFFEA'), T('SILENT'), 120, .2)
chord(HIT['musik'], ['D2', 'G#2', 'D3'], 1.0, .3, 0, .02)   # silence chord: no music
TICK(HIT['tagelang'], T('SPREAD'))
stride(T('SPREAD'), T('DOCTORS'), 160, ['D2', 'A1'], [['D3', 'F3', 'A3'], ['C3', 'E3', 'G3']], .2); rnd(T('SPREAD'), T('DOCTORS'), 160, .24)
chord(HIT['vierhundert'], ['D1', 'A1', 'D2', 'F2'], 1.0, .44, 0, .02)
# DOCTORS/SOLUTION: pompous
chord(T('DOCTORS'), ['F2', 'C3', 'A3'], 1.5, .24, 0, .05); chord(HIT['heiss'], ['Bb1', 'F2', 'D3'], 1.0, .34, 0, .03); gliss(HIT['weiter'] - .4, 'D4', 'D5', .4, .2, .3)
# STAGE…WORSE: frantic, fastest
stride(T('STAGE'), T('DEATH'), 184, ['D2', 'A1'], [['D3', 'F3', 'A3'], ['C3', 'E3', 'G3']], .22); rnd(T('STAGE'), T('DEATH'), 184, .26)
for i in range(8): n(HIT['musiker'] + i * .163, 'D3', .1, .2, -.3)   # drum-ish
chord(HIT['schlimmer'], ['D1', 'G#1', 'D2'], 1.2, .44, 0, .02)
# DEATH: hush
chord(T('DEATH'), ['D2', 'A2', 'F3', 'C4'], 2.6, .2, 0, .1)
# SHRINE: chorale, everything stops at "Spuk"
chord(T('SHRINE'), ['D3', 'F3', 'A3'], 1.4, .2, 0, .05); chord(T('SHRINE') + 1.4, ['C3', 'E3', 'G3'], 1.2, .2, 0, .05); chord(HIT['spuk'], ['D2', 'A2', 'D3', 'F#3', 'A3'], 2.0, .3, 0, .06)
# MYSTERY
chord(T('MYSTERY'), ['E2', 'B2', 'G3', 'C4'], 3.0, .22, 0, .08)
# LESSON: the round, slow and tender in D major
stride(T('LESSON'), T('SIGN'), 84, ['D2', 'A2', 'A2'], [['F#3', 'A3', 'D4'], ['F#3', 'A3', 'D4'], ['E3', 'G3', 'C#4']], .14)
melody(HIT['lesson'], 84, [(0, 'D5', .5), (.5, 'E5', .5), (1, 'F#5', .5), (1.5, 'E5', .5), (2, 'D5', 1), (3, 'A5', 2)], .24)
chord(HIT['signoff'], ['D3', 'A3', 'F#4'], 2.0, .38, 0, .05); melody(HIT['signoff'] + .05, 150, [(0, 'A3', .5), (.5, 'D4', .5), (1, 'F#4', .5), (1.5, 'A4', 3)], .32, .2)
# v2 extra sections
chord(T('HUNGER'), ['D2', 'A2', 'F3'], 2.0, .22, 0, .08); chord(HIT['ernte'], ['Bb1', 'F2', 'D3'], 1.2, .24, 0, .05); chord(HIT['seuchen'], ['G1', 'D2', 'Bb2'], 1.0, .24, 0, .05); chord(HIT['angst0'], ['C#2', 'G2', 'E3'], 1.1, .3, 0, .02)
stride(T('MORE'), T('DEATH'), 196, ['D2', 'A1'], [['D3', 'F3', 'A3'], ['C3', 'E3', 'G3']], .22); rnd(T('MORE'), T('DEATH'), 196, .26)
chord(T('PLAN'), ['F2', 'C3', 'A3'], 2.2, .26, 0, .04)
stride(T('WAGON'), T('SHOES'), 100, ['D2', 'A1'], [['F3', 'A3', 'D4'], ['E3', 'G3', 'C4']], .16); n(HIT['zabern'], 'D5', .6, .22, .2)
for i in range(6): n(T('SHOES') + .2 + i * .25, ['D5', 'F5', 'A5', 'D6', 'A5', 'F5'][i], .3, .16, (i % 2 - .5) * .5)
chord(HIT['kreuz'], ['D2', 'A2', 'F#3', 'D4'], 1.4, .3, 0, .04)
chord(T('HISTORIAN'), ['A1', 'E2', 'C3', 'G3'], 1.6, .2, 0, .08); chord(HIT['hunger2'], ['D2', 'A2', 'F3', 'C4'], 2.6, .24, 0, .06)
mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
