"""Original score for "Fröbel und der verbotene Kindergarten" (G major → G minor → G major). Old header:: a cinema upright piano playing to a cue sheet locked to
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



# Fröbel (G major, warm music-box + upright): the children's song theme; minor for the ban, major again at the reopening.
SONG = [(0, 'D5', .5), (.5, 'B4', .5), (1, 'G4', 1), (2, 'A4', .5), (2.5, 'B4', .5), (3, 'D5', 1)]
low = lambda M: [(b, p.replace('5', '4') if '5' in p else p.replace('4', '3'), l) for b, p, l in M]
# HOOK…LONELY: playful pulse from frame 0; chord on every cut; minor stab on "verboten"
stride(0.0, T('BAN'), 120, ['G2', 'D2'], [['B3', 'D4', 'G4'], ['A3', 'D4', 'F#4']], .24); melody(0.05, 120, SONG, .3)
chord(HIT['ban'], ['G1', 'G2', 'D3', 'Bb3', 'D4'], 1.2, .44, 0, .02)
for k in ('thur', 'year', 'baby'): chord(HIT[k], ['G2', 'D3', 'B3', 'D4'], .7, .3, 0, .02)
stride(T('BABY'), T('MOTHER'), 96, ['G2', 'D2'], [['B3', 'D4', 'G4'], ['A3', 'C4', 'F#4']], .16)
for i in range(6): n(T('BABY') + .2 + i * .3, ['G5', 'B5', 'D6', 'B5', 'G5', 'D5'][i], .2, .14, .3)
chord(HIT['mother'], ['E2', 'B2', 'G3', 'B3'], 2.2, .3, 0, .05); melody(HIT['mother'] + .4, 60, [(0, 'B4', 1), (1, 'A4', 1), (2, 'G4', 2)], .2)
chord(HIT['lonely'], ['C2', 'G2', 'E3'], 1.4, .24, 0, .05)
# IDEA…NAME: the idea blooms — gliss, then the song theme over a waltzy stride
gliss(HIT['idea'] + .4, 'G4', 'G6', .5, .2, .38)
stride(T('PLANT'), T('SPREAD'), 108, ['G2', 'D2', 'C2', 'D2'], [['B3', 'D4', 'G4'], ['A3', 'D4', 'F#4'], ['G3', 'C4', 'E4'], ['A3', 'D4', 'F#4']], .2)
melody(T('PLANT') + .1, 108, SONG, .28); chord(HIT['drill'], ['G1', 'D2', 'Bb2', 'D3'], .6, .3); chord(HIT['care'], ['G2', 'D3', 'B3', 'G4'], .8, .3, 0, .03)
melody(HIT['year2'], 108, SONG, .28); melody(HIT['open'], 108, low(SONG), .22, -.2)
for i in range(4): n(HIT['song'] + i * .25, ['G5', 'A5', 'B5', 'D6'][i], .2, .2, .3)
chord(HIT['sign'], ['G2', 'D3', 'G3', 'B3', 'D4', 'G4'], 1.6, .42, 0, .04)
stride(T('SPREAD'), T('BAN51'), 120, ['G2', 'D2'], [['B3', 'D4', 'G4'], ['A3', 'D4', 'F#4']], .2); melody(T('SPREAD') + .2, 120, SONG + [(b + 4, p, l) for b, p, l in SONG], .26)
# BAN51…NEPHEW: G minor, march of the officials, then a comic "pot" clang
chord(HIT['ban51'], ['G1', 'D2', 'G2', 'Bb3', 'D4'], 1.4, .46, 0, .02); chord(HIT['verbot'], ['G1', 'Db2', 'G2', 'Bb2'], 1.4, .44, 0, .01)
stride(T('GOTTLOS'), T('WHY'), 100, ['G1', 'D2'], [['Bb2', 'D3', 'G3'], ['A2', 'C3', 'F#3']], .24)
trem(T('WHY'), [['D3', 'G3'], ['D3', 'A3']], T('NEPHEW') - T('WHY'), 10, .12)
stride(T('NEPHEW'), HIT['pot'], 112, ['G2', 'D2'], [['Bb3', 'D4', 'G4'], ['A3', 'C4', 'F#4']], .18)
gliss(HIT['pot'] - .5, 'G5', 'G3', .5, .3, .2); chord(HIT['pot'], ['G1', 'G2', 'Bb2', 'D3'], .8, .44)
# QUESTION: suspended, open — invites an answer
chord(HIT['question'], ['C3', 'G3', 'D4', 'A4'], 2.6, .26, 0, .06); n(HIT['write'], 'D6', .3, .22, .3)
# DEATH: quiet lament, the theme slow in minor
stride(T('DEATH'), T('REOPEN'), 60, ['E2', 'B1', 'C2', 'D2'], [['G3', 'B3', 'E4'], ['F#3', 'B3', 'D4'], ['G3', 'C4', 'E4'], ['F#3', 'A3', 'D4']], .16)
melody(T('DEATH') + .3, 60, [(0, 'B4', 1), (1, 'G4', 1), (2, 'E4', 2)], .22)
# REOPEN/TODAY: G major returns, full and bright
gliss(HIT['reopen'] - .4, 'G4', 'G5', .4, .2, .3); chord(HIT['reopen'], ['G1', 'G2', 'D3', 'B3', 'D4', 'G4'], 1.2, .44, 0, .03)
stride(HIT['reopen'] + .6, T('LESSON'), 120, ['G2', 'D2', 'C2', 'D2'], [['B3', 'D4', 'G4'], ['A3', 'D4', 'F#4'], ['G3', 'C4', 'E4'], ['A3', 'D4', 'F#4']], .24)
melody(HIT['reopen'] + .6, 120, SONG, .3, .2); melody(HIT['english'], 120, SONG, .32, .2); melody(HIT['english'], 120, low(SONG), .22, -.2)
# LESSON: tender, the theme once more on a music box
stride(T('LESSON'), T('SIGN'), 72, ['G2', 'D2'], [['B3', 'D4', 'G4'], ['A3', 'C4', 'F#4']], .15); melody(HIT['idea2'], 72, [(0, 'D5', .5), (.5, 'B4', .5), (1, 'G4', 1)], .22); melody(HIT['stop'], 72, [(0, 'A4', .5), (.5, 'B4', .5), (1, 'D5', 2)], .24)
# SIGN: brand signature at the END
chord(HIT['signoff'], ['G2', 'D3', 'B3'], 2.0, .38, 0, .05); melody(HIT['signoff'] + .05, 150, [(0, 'G4', .5), (.5, 'B4', .5), (1, 'D5', .5), (1.5, 'G5', 3)], .32, .2)
mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
