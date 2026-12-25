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



# Eiserner Gustav (G major, trotting 2/4): a hoof-beat ostinato, a hopeful travelling tune that grows into a Parisian waltz-cheer.
TUNE = [(0, 'D5', .5), (.5, 'G5', .5), (1, 'B5', 1), (2, 'A5', .5), (2.5, 'G5', .5), (3, 'E5', 1), (4, 'D5', 2)]
SADT = [(0, 'D5', 1), (1, 'Bb4', 1), (2, 'A4', 1), (3, 'G4', 2)]
# HOOK: hoof beats + bright open fifths
for i in range(20): n(0.05 + i * .25, ['G3', 'D3'][i % 2], .1, .18, -.2)
chord(0.0, ['G2', 'D3', 'B3'], 5.0, .24, 0, .05); melody(.4, 120, TUNE, .24)
# BERLIN…EMPTY: city, then melancholy (G minor)
chord(HIT['berlin'], ['G2', 'D3', 'G3', 'B3'], 1.0, .34, 0, .03); chord(HIT['year'], ['G1', 'G2', 'D3'], 1.2, .38, 0, .02)
trem(T('CARS'), [['G3', 'C#4'], ['A3', 'D4']], T('FADE') - T('CARS'), 10, .14, .1)
stride(T('FADE'), T('IDEA'), 72, ['G1', 'D2', 'Eb2', 'D2'], [['Bb3', 'D4', 'G4'], ['A3', 'D4', 'F#4'], ['G3', 'Bb3', 'Eb4'], ['A3', 'D4', 'F#4']], .14)
melody(HIT['drivers'], 72, SADT, .22); melody(HIT['empty'], 72, SADT, .22)
# IDEA…PARIS: the spark — major, trotting
gliss(HIT['idea'] + .6, 'G4', 'G6', .4, .2, .3); chord(HIT['idea'] + 1.0, ['G1', 'G2', 'D3', 'B3', 'G4'], 1.2, .4, 0, .03)
stride(HIT['show'], T('LAUGH'), 132, ['G2', 'D2', 'C2', 'D2'], [['B3', 'D4', 'G4'], ['A3', 'D4', 'F#4'], ['C4', 'E4', 'G4'], ['A3', 'D4', 'F#4']], .2)
melody(HIT['show'] + .2, 132, TUNE, .3); melody(HIT['paris'], 132, TUNE, .28)
# LAUGH…ENEMY: doubt
chord(HIT['laugh'], ['E2', 'B2', 'G3'], 1.0, .3, 0, .03); chord(HIT['km'], ['C2', 'G2', 'Eb3', 'G3'], 2.0, .3, 0, .04); chord(HIT['enemy'], ['Ab1', 'Eb2', 'C3'], 2.2, .3, 0, .04)
# QUESTION: suspended
chord(HIT['question'], ['C2', 'G2', 'D3', 'A3'], 3.2, .24, 0, .06); n(HIT['write'], 'A5', .3, .22, .3)
# START…CROWD: the journey — trotting tune growing
stride(T('START'), T('ARRIVE'), 132, ['G2', 'D2', 'C2', 'D2'], [['B3', 'D4', 'G4'], ['A3', 'D4', 'F#4'], ['C4', 'E4', 'G4'], ['A3', 'D4', 'F#4']], .2)
for k in ('start', 'weather', 'crowd'): melody(HIT[k] + .1, 132, TUNE, .28)
for i in range(32): n(HIT['start'] + i * .25, ['G3', 'D3'][i % 2], .1, .12, -.2)
# ARRIVE…FAMOUS: Paris — triumphant waltz
gliss(HIT['juni'] - .5, 'D4', 'D6', .5, .2, .36); chord(HIT['juni'], ['G1', 'G2', 'D3', 'B3', 'G4'], 1.4, .46, 0, .03)
stride(HIT['juni'] + .5, T('HOME'), 150, ['G2', 'D2', 'D2'], [['B3', 'D4', 'G4'], ['B3', 'D4', 'G4'], ['A3', 'C4', 'F#4']], .22)
melody(HIT['jubel'], 150, TUNE + [(b + 6, p, l) for b, p, l in TUNE], .32)
# HOME…WORLD: big warm finale
chord(HIT['home'], ['G1', 'G2', 'D3', 'B3'], 1.4, .44, 0, .03); stride(HIT['home'] + .5, T('LESSON'), 132, ['G2', 'D2', 'C2', 'D2'], [['B3', 'D4', 'G4'], ['A3', 'D4', 'F#4'], ['C4', 'E4', 'G4'], ['A3', 'D4', 'F#4']], .22)
melody(HIT['tausende'], 132, TUNE, .3); melody(HIT['world'], 132, TUNE, .3)
# LESSON: tender
stride(T('LESSON'), T('SIGN'), 72, ['G2', 'D2'], [['B3', 'D4', 'G4'], ['A3', 'C4', 'F#4']], .14); melody(HIT['courage'] - .4, 72, [(0, 'B5', .5), (.5, 'D6', .5), (1, 'G6', 2)], .24)
# SIGN: brand signature at the END
chord(HIT['signoff'], ['G2', 'D3', 'B3'], 2.0, .38, 0, .05); melody(HIT['signoff'] + .05, 150, [(0, 'D4', .5), (.5, 'G4', .5), (1, 'B4', .5), (1.5, 'D5', 3)], .32, .2)
mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
