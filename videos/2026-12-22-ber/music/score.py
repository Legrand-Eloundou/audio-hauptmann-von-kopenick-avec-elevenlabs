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



# BER (C minor bureaucratic tension → C major relief): ticking clock, a stern march for the inspectors, a comic bassoon-ish waltz for the joke, a warm hopeful landing.
TICK = lambda a, b, v=.12: [n(a + i * .5, 'C6' if i % 2 else 'G5', .05, v, .3) for i in range(int((b - a) / .5))]
# HOOK/REHOOK: alarm stabs and a ticking clock
chord(0.0, ['C2', 'Eb2', 'Gb2', 'C3'], 1.2, .44, 0, .02); TICK(0.2, T('BERLIN')); chord(HIT['c1'], ['C2', 'G2', 'C3'], .6, .38, 0, .02); chord(HIT['c3'], ['Ab1', 'Eb2', 'C3'], 1.0, .4, 0, .02)
n(HIT['warte'], 'G5', .5, .26, .3); trem(HIT['warte'] + .3, [['C3', 'Eb3'], ['B2', 'D3']], T('BERLIN') - HIT['warte'] - .3, 10, .14, .2)
# BERLIN…PACKED: bright, expectant
stride(T('BERLIN'), T('INSPECT'), 120, ['C2', 'G1'], [['E3', 'G3', 'C4'], ['D3', 'G3', 'B3']], .18); melody(HIT['ber'], 120, [(0, 'G4', .5), (.5, 'C5', .5), (1, 'E5', .5), (1.5, 'G5', 1.5)], .26)
for k in ('koffer', 'feier', 'tickets'): n(HIT[k], 'E6', .2, .2, .3)
# INSPECT…NOAIR: stern march, then the NEIN hit
stride(T('INSPECT'), T('NEIN'), 96, ['C2', 'G1', 'Ab1', 'G1'], [['C3', 'Eb3', 'G3'], ['B2', 'D3', 'G3'], ['C3', 'Eb3', 'Ab3'], ['B2', 'D3', 'F3']], .18)
trem(HIT['brennt'], [['C3', 'Gb3'], ['B2', 'F3']], T('NEIN') - HIT['brennt'], 14, .16, .3); chord(HIT['nein'], ['C1', 'C2', 'Gb2', 'C3'], 1.6, .52, 0, .02); chord(HIT['kein'], ['F1', 'C2', 'Ab2'], 1.4, .34, 0, .03)
# QUESTION: suspended
chord(HIT['question'], ['F2', 'C3', 'G3', 'D4'], 4.0, .24, 0, .06); n(HIT['write'], 'D6', .3, .22, .3)
# JOKE…LAUGH: comic oom-pah waltz
stride(T('JOKE'), T('WORKERS'), 150, ['C2', 'G2', 'G2'], [['E3', 'G3', 'C4'], ['E3', 'G3', 'C4'], ['D3', 'F3', 'B3']], .16)
for i in range(6): n(HIT['zahl'] + i * .2, ['C5', 'B4', 'Bb4', 'A4', 'Ab4', 'G4'][i], .2, .18, .2)
for k in ('verschoben', 'wieder1', 'wieder2'): chord(HIT[k], ['G1', 'D2', 'F2', 'B2'], .5, .3, 0, .02)
gliss(HIT['lacht'], 'C5', 'G4', .5, .26, .18)
# WORKERS…SAFE: building hope, warm C major
stride(T('WORKERS'), T('LESSON'), 108, ['C2', 'G1', 'A1', 'F1'], [['E3', 'G3', 'C4'], ['D3', 'G3', 'B3'], ['C3', 'E3', 'A3'], ['C3', 'F3', 'A3']], .2)
melody(HIT['landing'] - .2, 108, [(0, 'G4', .5), (.5, 'C5', .5), (1, 'E5', 1), (2, 'D5', .5), (2.5, 'E5', .5), (3, 'G5', 2)], .3); chord(HIT['sicher'], ['C2', 'G2', 'E3', 'C4'], 1.4, .42, 0, .03)
# LESSON: tender
stride(T('LESSON'), T('SIGN'), 84, ['C2', 'G2', 'G2'], [['E3', 'G3', 'C4'], ['E3', 'G3', 'C4'], ['D3', 'F3', 'B3']], .14); melody(HIT['courage'] - .2, 84, [(0, 'E5', .5), (.5, 'G5', .5), (1, 'C6', 2)], .24)
# SIGN: brand signature at the END
chord(HIT['signoff'], ['C3', 'G3', 'E4'], 2.0, .38, 0, .05); melody(HIT['signoff'] + .05, 150, [(0, 'G3', .5), (.5, 'C4', .5), (1, 'E4', .5), (1.5, 'G4', 3)], .32, .2)
mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
