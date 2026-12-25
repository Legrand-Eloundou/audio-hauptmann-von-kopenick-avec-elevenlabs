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



# Kaffeeriecher (D minor → D major): a sly baroque minuet (harpsichord-like plucks) for Prussia, tension for the sniffers, a warm major ending.
MIN = [(0, 'D5', 1), (1, 'F5', .5), (1.5, 'E5', .5), (2, 'D5', 1), (3, 'A4', 1), (4, 'Bb4', 1), (5, 'A4', 1)]
MAJ = [(0, 'D5', 1), (1, 'F#5', .5), (1.5, 'E5', .5), (2, 'D5', 1), (3, 'A5', 1), (4, 'D6', 2)]
# HOOK: sneaking pizzicato + low drone; a sting on "schnüffeln"
for i in range(16): n(0.05 + i * .26, ['D4', 'A3', 'F4', 'A3'][i % 4], .14, .16, .25)
chord(0.0, ['D2', 'A2', 'F3'], 4.2, .24, 0, .05); chord(3.2, ['C#2', 'G2', 'E3', 'Bb3'], 1.0, .3, 0, .03)
# PRUSSIA…KITCHEN: courtly minuet in D minor
chord(HIT['prussia'], ['D2', 'A2', 'D3', 'F3'], 1.0, .34, 0, .03); chord(HIT['year'], ['D1', 'D2', 'A2'], 1.2, .38, 0, .02)
stride(HIT['year'] + .6, T('SMELL'), 120, ['D2', 'A1', 'Bb1', 'A1'], [['F3', 'A3', 'D4'], ['E3', 'A3', 'C#4'], ['F3', 'Bb3', 'D4'], ['E3', 'A3', 'C#4']], .16)
melody(HIT['kitchen'], 120, MIN, .26)
for i in range(8): n(HIT['beans'] + i * .25, 'A5' if i % 2 else 'D6', .1, .1, .3)
# SMELL…MANY: suspense — tremolo and the minuet theme low
trem(T('SMELL'), [['D3', 'F3'], ['C#3', 'E3']], T('NOSE') - T('SMELL'), 8, .12, .1); chord(HIT['nose'], ['D2', 'Ab2', 'D3', 'F3'], 1.2, .34, 0, .02)
chord(HIT['who'], ['Bb1', 'F2', 'D3'], 1.4, .36, 0, .03); stride(T('VET'), T('KING'), 96, ['D2', 'A1'], [['F3', 'A3', 'D4'], ['E3', 'G3', 'C#4']], .14)
melody(HIT['many'], 132, [(b, p.replace('5', '4'), l) for b, p, l in MIN], .24)
# KING…BEER: royal fanfare then pompous minuet
chord(HIT['fried'], ['D1', 'D2', 'A2', 'F3', 'D4'], 1.4, .46, 0, .03); n(HIT['fried'], 'A4', .5, .3, .2); n(HIT['fried'] + .25, 'D5', .9, .3, .2)
stride(HIT['why'], T('QUESTION'), 112, ['D2', 'A1', 'G1', 'A1'], [['F3', 'A3', 'D4'], ['E3', 'A3', 'C#4'], ['G3', 'Bb3', 'D4'], ['E3', 'A3', 'C#4']], .18)
melody(HIT['decree'], 112, MIN, .28); chord(HIT['beer'], ['D1', 'D2', 'A2', 'D3'], 1.0, .45, 0, .02)
# QUESTION: candle-lit, suspended
chord(HIT['question'], ['G2', 'D3', 'A3', 'E4'], 3.0, .24, 0, .06); n(HIT['write'], 'E6', .3, .22, .3)
# STATE…CUP: tension, then cheeky resistance
stride(T('STATE'), T('CLEVER'), 104, ['D2', 'C#2', 'C2', 'B1'], [['F3', 'A3', 'D4'], ['E3', 'A3', 'C#4'], ['Eb3', 'G3', 'C4'], ['D3', 'G3', 'B3']], .16)
chord(HIT['fine'], ['C#2', 'G2', 'Bb2', 'E3'], 1.2, .38, 0, .02)
stride(T('CLEVER'), T('DEATH'), 132, ['D2', 'A1', 'Bb1', 'A1'], [['F3', 'A3', 'D4'], ['E3', 'A3', 'C#4'], ['F3', 'Bb3', 'D4'], ['E3', 'A3', 'C#4']], .2)
melody(HIT['clever'], 132, MIN, .28); melody(HIT['chicory'], 132, MIN, .26)
# DEATH: a hush; FREE: the theme turns major
chord(HIT['death'], ['D1', 'A1', 'F2', 'D3'], 2.0, .32, 0, .05)
gliss(HIT['free'] - .5, 'D4', 'D6', .5, .2, .36); chord(HIT['free'], ['D1', 'D2', 'A2', 'F#3', 'D4'], 1.4, .46, 0, .03)
stride(HIT['free'] + .4, T('LESSON'), 132, ['D2', 'A1', 'G1', 'A1'], [['F#3', 'A3', 'D4'], ['E3', 'A3', 'C#4'], ['G3', 'B3', 'D4'], ['E3', 'A3', 'C#4']], .24)
melody(HIT['free'] + .2, 132, MAJ, .32); melody(HIT['more'] - .4, 132, MAJ, .3)
# LESSON: tender
stride(T('LESSON'), T('SIGN'), 72, ['D2', 'A1'], [['F#3', 'A3', 'D4'], ['E3', 'G3', 'C#4']], .14); melody(HIT['courage'] - .4, 72, [(0, 'F#5', .5), (.5, 'A5', .5), (1, 'D6', 2)], .24)
# SIGN: brand signature at the END
chord(HIT['signoff'], ['D2', 'A2', 'F#3'], 2.0, .38, 0, .05); melody(HIT['signoff'] + .05, 150, [(0, 'A3', .5), (.5, 'D4', .5), (1, 'F#4', .5), (1.5, 'A4', 3)], .32, .2)
mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
