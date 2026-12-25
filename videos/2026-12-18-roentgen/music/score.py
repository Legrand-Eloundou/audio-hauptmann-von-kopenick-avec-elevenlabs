"""Original score for "Röntgen und die Hand seiner Frau" (D minor → D major). Old header:: a cinema upright piano playing to a cue sheet locked to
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



# Röntgen (D minor mystery → D major wonder): a glassy "ray" motif (rising arpeggio) that returns warm at the end.
RAY = [(0, 'D5', .5), (.5, 'F5', .5), (1, 'A5', .5), (1.5, 'D6', 1.5)]
RAYM = [(0, 'D5', .5), (.5, 'F#5', .5), (1, 'A5', .5), (1.5, 'D6', 1.5)]
# HOOK/ALIVE: eerie tremolo + stab on each cut
trem(0.0, [['D3', 'A3'], ['D3', 'Bb3']], T('CITY'), 10, .16); melody(0.05, 90, RAY, .26); chord(HIT['alive'], ['D1', 'D2', 'A2', 'F3'], 1.2, .4, 0, .02)
for k in ('city', 'year', 'prof', 'name'): chord(HIT[k], ['D2', 'A2', 'F3', 'A3'], .7, .28, 0, .02)
stride(T('PROF'), T('DARK'), 84, ['D2', 'A1'], [['F3', 'A3', 'D4'], ['E3', 'A3', 'C#4']], .16)
chord(HIT['wrap'], ['D2', 'F2', 'A2'], .6, .26); chord(HIT['dark'], ['D1', 'A1', 'D2'], 1.4, .36, 0, .03)
# GLOW/HAND: the discovery — gliss, shimmering ray motif, big chord on the bones
trem(T('GLOW'), [['A4', 'D5'], ['A4', 'E5']], T('HAND') - T('GLOW'), 14, .1, .08); gliss(HIT['glow'] - .5, 'D4', 'D6', .5, .2, .36)
melody(HIT['dunkel'], 90, RAY, .26); chord(HIT['hand'], ['D2', 'A2', 'F3', 'A3'], 1.6, .3, 0, .04)
chord(HIT['bones'], ['D1', 'D2', 'A2', 'F3', 'D4', 'A4'], 2.0, .46, 0, .03)
stride(T('NIGHTS'), T('IMAGE'), 112, ['D2', 'A1', 'Bb1', 'A1'], [['F3', 'A3', 'D4'], ['E3', 'A3', 'C#4'], ['F3', 'Bb3', 'D4'], ['E3', 'A3', 'C#4']], .18)
chord(HIT['bertha'], ['F2', 'C3', 'A3', 'F4'], .9, .3, 0, .03)
for i in range(6): n(HIT['minutes'] + i * .22, 'A5' if i % 2 else 'E5', .12, .14, .3)
chord(HIT['image'], ['D1', 'D2', 'A2', 'F3', 'A3'], 1.8, .4, 0, .03); n(HIT['ring'], 'D6', 1.2, .3, .3); n(HIT['ring'] + .02, 'A6', 1.0, .2, .3)
# QUESTION: suspended, open — invites an answer
chord(HIT['question'], ['G2', 'D3', 'A3', 'E4'], 2.6, .26, 0, .06); n(HIT['write'], 'E6', .3, .22, .3)
# DEATH: quiet minor lament
stride(T('DEATH'), T('WORLD'), 60, ['D2', 'Bb1'], [['F3', 'A3', 'D4'], ['F3', 'Bb3', 'D4']], .14); melody(HIT['quote'], 60, [(0, 'A4', 1), (1, 'F4', 1), (2, 'D4', 1.5)], .2)
# WORLD → DOCTOR → RICH: D major, bright and quick
gliss(HIT['world'] - .4, 'D4', 'D5', .4, .2, .3); chord(HIT['world'], ['D2', 'A2', 'F#3', 'D4', 'F#4'], 1.0, .42, 0, .03)
stride(HIT['world'] + .5, T('NOBEL'), 120, ['D2', 'A1', 'G1', 'A1'], [['F#3', 'A3', 'D4'], ['E3', 'A3', 'C#4'], ['G3', 'B3', 'D4'], ['E3', 'A3', 'C#4']], .22)
melody(T('DOCTOR') + .2, 120, RAYM, .28); melody(HIT['rich'], 120, RAYM, .26)
chord(HIT['nopatent'], ['D2', 'A2', 'D3', 'F#3', 'A3'], 1.0, .42, 0, .02); melody(HIT['all'], 120, RAYM + [(b + 4, p, l) for b, p, l in RAYM], .3)
# NOBEL/UNI/NAME: maestoso
chord(HIT['nobel'], ['D1', 'D2', 'A2', 'F#3', 'D4', 'A4'], 2.4, .48, 0, .03)
stride(HIT['nobel'] + 1.2, T('LESSON'), 96, ['D2', 'A1', 'B1', 'A1'], [['F#3', 'A3', 'D4'], ['E3', 'A3', 'C#4'], ['F#3', 'B3', 'D4'], ['E3', 'A3', 'C#4']], .2)
melody(HIT['uni'], 96, RAYM, .26); melody(HIT['name2'], 96, RAYM, .3, .2)
# LESSON: tender
stride(T('LESSON'), T('SIGN'), 72, ['D2', 'A1'], [['F#3', 'A3', 'D4'], ['E3', 'G3', 'C#4']], .14); melody(HIT['share'], 72, [(0, 'A4', .5), (.5, 'D5', .5), (1, 'F#5', 2)], .22)
# SIGN: brand signature at the END
chord(HIT['signoff'], ['D2', 'A2', 'F#3'], 2.0, .38, 0, .05); melody(HIT['signoff'] + .05, 150, [(0, 'D4', .5), (.5, 'F#4', .5), (1, 'A4', .5), (1.5, 'D5', 3)], .32, .2)
mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
