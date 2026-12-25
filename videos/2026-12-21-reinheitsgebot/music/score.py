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



# Reinheitsgebot (A minor tavern → A major): an oom-pah drinking song, warped for the poison, courtly for the duke, warm Ländler at the end.
SONG = [(0, 'E5', .5), (.5, 'A5', .5), (1, 'C6', 1), (2, 'B5', .5), (2.5, 'A5', .5), (3, 'E5', 1), (4, 'A5', 2)]
SONGM = [(0, 'E5', .5), (.5, 'A5', .5), (1, 'C#6', 1), (2, 'B5', .5), (2.5, 'A5', .5), (3, 'E5', 1), (4, 'A5', 2)]
# HOOK/HALLU: tavern oom-pah, then it warps
stride(0.0, HIT['c2'], 132, ['A1', 'E2'], [['A3', 'C4', 'E4'], ['G#3', 'B3', 'E4']], .2); melody(.1, 132, SONG, .26)
gliss(HIT['c2'], 'E5', 'Bb4', .8, .2, .3); trem(HIT['c2'] + .2, [['Bb3', 'E4'], ['A3', 'Eb4']], 3.0, 12, .14, .1)
# BAVARIA…WHAT: folk tune
chord(HIT['bayern'], ['A1', 'A2', 'E3', 'C4'], 1.0, .34, 0, .03); stride(HIT['bayern'] + .5, T('BREWER'), 132, ['A1', 'E2', 'D2', 'E2'], [['A3', 'C4', 'E4'], ['G#3', 'B3', 'E4'], ['A3', 'D4', 'F4'], ['G#3', 'B3', 'E4']], .18)
melody(HIT['tavern'], 132, SONG, .28)
# BREWER/POISON: sinister
trem(T('BREWER'), [['A2', 'Eb3'], ['G#2', 'D3']], T('PROBLEM') - T('BREWER'), 8, .14, .1); chord(16.4, ['A1', 'Eb2', 'C3', 'F#3'], 1.4, .36, 0, .02)
# PROBLEM…BAKER: worry
stride(T('PROBLEM'), T('DUKE'), 84, ['D2', 'A1', 'E2', 'A1'], [['F3', 'A3', 'D4'], ['E3', 'A3', 'C4'], ['E3', 'G#3', 'B3'], ['E3', 'A3', 'C4']], .14)
# DUKE/LAW: courtly fanfare
chord(HIT['wilhelm'], ['A1', 'A2', 'E3', 'C#4', 'A4'], 1.4, .44, 0, .03); n(HIT['wilhelm'], 'E5', .4, .3, .2); n(HIT['wilhelm'] + .25, 'A5', .9, .3, .2)
stride(T('LAW'), T('QUESTION'), 100, ['A1', 'E2'], [['A3', 'C#4', 'E4'], ['G#3', 'B3', 'E4']], .16); chord(HIT['year'], ['A1', 'A2', 'E3'], 1.0, .4, 0, .02); chord(HIT['gesetz'], ['D2', 'A2', 'F#3'], 1.0, .36, 0, .02)
# QUESTION: suspended
chord(HIT['question'], ['D2', 'A2', 'E3', 'B3'], 4.0, .24, 0, .06); n(HIT['write'], 'B5', .3, .22, .3)
# THREE…PRICE: bright, three pings
for k, p in (('gerste', 'A5'), ('hopfen', 'C#6'), ('wasser', 'E6')): n(HIT[k], p, .5, .24, .3)
stride(T('THREE'), T('YEAST'), 132, ['A1', 'E2', 'D2', 'E2'], [['A3', 'C#4', 'E4'], ['G#3', 'B3', 'E4'], ['A3', 'D4', 'F#4'], ['G#3', 'B3', 'E4']], .2)
chord(HIT['nothing'], ['A1', 'A2', 'E3'], .8, .4, 0, .02); melody(HIT['preis'], 132, SONGM, .28)
# YEAST/MICRO: curious pizzicato, bubbling
for i in range(12): n(HIT['halt'] + i * .2, ['E4', 'G4', 'B4', 'D5'][i % 4], .1, .14, .25)
chord(HIT['hefe'], ['F2', 'C3', 'G3', 'D4'], 1.6, .3, 0, .04)
for i in range(16): n(HIT['micro'] + i * .22, ['A5', 'C#6', 'E6', 'B5'][i % 4], .08, .1, .3)
# LEGEND…TODAY: big warm major
gliss(HIT['legende'] - .5, 'A4', 'A6', .5, .2, .36); chord(HIT['legende'], ['A1', 'A2', 'E3', 'C#4', 'A4'], 1.4, .46, 0, .03)
stride(HIT['legende'] + .4, T('LESSON'), 132, ['A1', 'E2', 'D2', 'E2'], [['A3', 'C#4', 'E4'], ['G#3', 'B3', 'E4'], ['A3', 'D4', 'F#4'], ['G#3', 'B3', 'E4']], .24); melody(HIT['today'], 132, SONGM, .32)
# LESSON: tender Ländler
stride(T('LESSON'), T('SIGN'), 84, ['A1', 'E2', 'E2'], [['A3', 'C#4', 'E4'], ['A3', 'C#4', 'E4'], ['G#3', 'B3', 'E4']], .14); melody(HIT['courage'] - .2, 84, [(0, 'C#6', .5), (.5, 'E6', .5), (1, 'A6', 2)], .24)
# SIGN: brand signature at the END
chord(HIT['signoff'], ['A2', 'E3', 'C#4'], 2.0, .38, 0, .05); melody(HIT['signoff'] + .05, 150, [(0, 'E4', .5), (.5, 'A4', .5), (1, 'C#5', .5), (1.5, 'E5', 3)], .32, .2)
mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
