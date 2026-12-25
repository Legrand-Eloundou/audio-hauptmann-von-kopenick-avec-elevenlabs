"""Original score for "Das Bernsteinzimmer" (sepia mystery, A minor). Old header:: a cinema upright piano playing to a cue sheet locked to
the voice-over (timeline.json): Misterioso → Lament → the Idea → piece by piece → Maestoso march → Hurry (galop) →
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


# HOOK: low tremolo in A minor from frame 0 (no intro), heartbeat bass
trem(0.0, [['A1', 'E2'], ['A1', 'F2']], T('GRAVE'), 10, .16, .08)
for i in range(6): n(.3 + i * .8, 'A0', .3, .34, 0)
# GRAVE: a toll
chord(HIT['grave'], ['A0', 'A1', 'E2', 'C4'], 2.0, .42, 0, .02)
chord(HIT['card1'], ['D2', 'A2', 'F3', 'A3', 'D4'], 2.0, .36, 0, .04)
# ROHDE / CELLAR / ROOM: mysterious waltz pulse, then the "amber" motif (glittering)
stride(T('ROHDE'), T('ROOM'), 84, ['A1', 'E2'], [['C3', 'E3', 'A3'], ['B2', 'E3', 'G#3']], .2)
chord(HIT['cellar'], ['A1', 'D#2', 'A2'], 1.0, .38)
AM = [(0, 'E5', .5), (.5, 'A5', .5), (1, 'C6', .5), (1.5, 'B5', 1), (2.5, 'G#5', .5), (3, 'A5', 2)]
chord(HIT['room'], ['A2', 'E3', 'C4', 'E4', 'A4'], 2.0, .38, 0, .05); melody(HIT['room'] + .1, 96, AM, .3, .2)
for i in range(8): n(HIT['tons'] + i * .07, ['A5', 'C6', 'E6', 'A6', 'E6', 'C6', 'E6', 'A6'][i], .2, .2, .35)
stride(T('WONDER'), T('SOLDIERS'), 92, ['F1', 'C2', 'D2', 'E2'], [['A2', 'C3', 'F3'], ['G2', 'C3', 'E3'], ['A2', 'D3', 'F3'], ['G#2', 'B2', 'E3']], .22)
chord(HIT['wonder'], ['F2', 'C3', 'A3', 'C4', 'F4'], 1.4, .34, 0, .04)
melody(HIT['gift'], 92, [(0, 'C5', 1), (1, 'B4', .5), (1.5, 'A4', .5), (2, 'E5', 2)], .3)
# SOLDIERS / TRUCK: 1941, march in minor + ticking clock (36 hours)
stride(T('SOLDIERS'), T('SHOW'), 120, ['A1', 'E1', 'A1', 'E1', 'D1', 'A1', 'E1', 'E1'], [['C3', 'E3', 'A3'], ['C3', 'E3', 'A3'], ['B2', 'E3', 'G#3'], ['B2', 'E3', 'G#3'], ['D3', 'F3', 'A3'], ['C3', 'E3', 'A3'], ['B2', 'D3', 'G#3'], ['B2', 'D3', 'G#3']], .26)
chord(HIT['soldiers'], ['A0', 'A1', 'E2', 'A2'], .8, .48)
t = HIT['clock']
while t < HIT['crates']: n(t, 'E6', .05, .15, .3); t += .5
chord(HIT['crates'], ['D1', 'D2', 'G#2'], .7, .42)
# SHOW: hollow, uneasy (amber motif in the dark)
trem(T('SHOW'), [['E3', 'A3'], ['F3', 'A3']], T('WAR') - T('SHOW'), 8, .14)
melody(HIT['show'], 80, AM, .24, .2)
# WAR / FIRE: bombs, low clusters, rising tremolo
trem(T('WAR'), [['A1', 'C2'], ['A#1', 'C#2']], HIT['bomb1'] - T('WAR'), 12, .18, .1)
chord(HIT['bomb1'], ['A0', 'A#0', 'B0', 'C1'], .6, .55); chord(HIT['bomb2'], ['G#0', 'A0', 'A#0', 'B0'], .8, .55)
chord(HIT['fire'], ['D1', 'D2', 'F2', 'G#2'], 1.4, .45, 0, .02); gliss(HIT['fire'] + .2, 'C6', 'C4', 1.0, .3, .2)
# STAY / SOVIET: slow minor theme, lonely
stride(T('STAY'), T('DEATH'), 66, ['A1', 'E2', 'D2', 'E2'], [['C3', 'E3', 'A3'], ['B2', 'E3', 'G#3'], ['D3', 'F3', 'A3'], ['B2', 'E3', 'G#3']], .2)
chord(HIT['soviet'], ['D#2', 'A2', 'C3', 'F#3'], 1.2, .4)
# DEATH: candle, single notes, SILENCE before "tot", then the toll
melody(T('DEATH'), 60, [(0, 'E4', 1), (1, 'C4', 1), (2, 'B3', 1)], .26)
chord(HIT['dead'], ['A0', 'A1', 'E2', 'C3', 'E4'], 2.4, .5, 0, .03)
chord(HIT['typhus'], ['D#2', 'A2', 'C3'], 1.0, .3)
# GONE / DIVER / MINE / NONE: searching motif (rising questions), hollow
trem(T('GONE'), [['A2', 'E3'], ['A2', 'F3']], T('QUESTION') - T('GONE'), 8, .13)
chord(HIT['gone'], ['A1', 'E2', 'A2', 'B3', 'E4'], 1.6, .38, 0, .04)
gliss(HIT['diver'], 'C5', 'C3', .9, .25, .15)
chord(HIT['mine'], ['F1', 'C2', 'G#2'], 1.0, .36)
chord(HIT['none'], ['A0', 'A1'], .8, .44)
# QUESTION: three question chords, unresolved
for k, p in zip(('q1', 'q2', 'q3'), (['F3', 'A3', 'C4', 'E4'], ['D3', 'F3', 'B3', 'E4'], ['E3', 'G#3', 'B3', 'D4', 'F4'])): chord(HIT[k], p, .9, .34, 0, .04)
# SIGN: the brand signature (2 s) — resolution in A major, the amber motif rising
chord(HIT['sign'], ['A2', 'E3', 'C#4'], 2.0, .4, 0, .05); melody(HIT['sign'] + .05, 150, [(0, 'A4', .5), (.5, 'C#5', .5), (1, 'E5', .5), (1.5, 'A5', 3)], .34, .2)
mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.42, mix=.22)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (HIT['dead'] - .9, 0), (HIT['dead'] - .6, -40), (HIT['dead'] - .03, -40), (HIT['dead'] - .01, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
