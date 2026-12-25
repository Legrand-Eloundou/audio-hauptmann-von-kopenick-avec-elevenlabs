"""Original photoplay score for "Der Hauptmann von Köpenick": a cinema upright piano playing to a cue sheet locked to
the voice-over (timeline.json): Misterioso → Lament → the Idea → piece by piece → Maestoso march → Hurry (galop) →
SILENCE → the wink → Scherzo → Jail → gay finale → Maestoso reprise. The "uniform theme" (rising fourth) returns changed.
The piano does the effects too (door clusters, glissandi, stamp chords). Run with the library's venv:
  LIB=... $LIB/.venv/bin/python music/score.py   → music/score.wav, music/CREDITS_music.txt"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR
S.seed(1906)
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

# ---- HOOK · Misterioso (D minor): low tremolo, the uniform theme in octaves ----
trem(0.0, [['D2', 'A2'], ['F2', 'D3']], 10.6, 10, .2, .08)
UNI = [(0, 'D4', 1.5), (1.5, 'G4', .5), (2, 'A4', 2), (4, 'D5', 3)]
melody(0.15, 72, UNI, .4); melody(0.15, 72, [(b, m2n(mid(p) - 12), l) for b, p, l in UNI], .3, -.1)
melody(5.2, 72, [(0, 'F4', 1), (1, 'E4', 1), (2, 'D4', 1.5), (3.5, 'C#4', 2.5)], .36)
# CARD1: rolled chord, a breath, a second
chord(T('CARD1'), ['D2', 'A2', 'D3', 'F4', 'A4', 'D5'], 2.6, .5, 0, .03)
chord(T('CARD1') + 2.4, ['A1', 'E2', 'C#4', 'E4', 'A4'], 2.4, .42, 0, .03)
# ---- TOWN · curious plinks, the clock spins (chromatic run up) ----
for i, p in enumerate(['A4', 'C5', 'E5', 'A5', 'G5', 'E5']): n(T('TOWN') + .1 + i * .22, p, .2, .34, .3)
for i in range(16): n(HIT['clockSpin'] + i * .07, m2n(60 + i), .1, .3 + i * .01, .2)
chord(HIT['clockSpin'] + 1.2, ['E2', 'G#3', 'D4', 'E4'], 1.2, .4)        # dominant: "crazier than the start"
# ---- COBBLER / PRISON / DOORS · Lament (A minor stride) ----
stride(T('COBBLER'), T('IDEA'), 92, ['A1', 'E2', 'A1', 'E2', 'D2', 'A1', 'E2', 'E1'],
       [['C3', 'E3', 'A3'], ['C3', 'E3', 'A3'], ['C3', 'E3', 'A3'], ['B2', 'E3', 'G#3'], ['D3', 'F3', 'A3'], ['C3', 'E3', 'A3'], ['B2', 'D3', 'G#3'], ['B2', 'D3', 'G#3']], .3)
melody(T('COBBLER') + .2, 92, [(0, 'E4', 1), (1, 'A4', 1), (2, 'C5', 1.5), (3.5, 'B4', .5), (4, 'A4', 2), (6, 'G#4', 2)], .36)
for k in range(5): n(T('COBBLER') + 1.0 + k * .65, 'A3', .1, .28, .3)          # the hammer: dry taps
n(HIT['bars'], 'F5', .6, .4, .2); n(HIT['bars'] + .5, 'E5', 1.2, .36, .2)        # the sigh at "düstere"
melody(T('PRISON'), 92, [(0, 'A4', 1), (1, 'G#4', 1), (2, 'F4', 1), (3, 'E4', 3)], .36)
for dt in (.5, 1.3, 2.1): chord(T('DOORS') + dt + .17, ['A0', 'B0', 'C1', 'D1'], .4, .55, -.3)   # forearm cluster = a door slams
# ---- IDEA · grace note + bright rolled chord ----
n(HIT['idea'] - .07, 'B5', .1, .4, .3); chord(HIT['idea'], ['C3', 'G3', 'E4', 'G4', 'C5', 'E5'], 1.2, .48, .1, .02)
# ---- STALL · playful stride in C, a plink-triad per piece ----
stride(T('STALL'), T('STREET'), 100, ['C2', 'G2', 'C2', 'G2', 'F2', 'C2', 'G1', 'G2'],
       [['E3', 'G3', 'C4'], ['E3', 'G3', 'C4'], ['E3', 'G3', 'C4'], ['D3', 'F3', 'B3'], ['F3', 'A3', 'C4'], ['E3', 'G3', 'C4'], ['D3', 'F3', 'B3'], ['D3', 'G3', 'B3']], .28)
for i, h in enumerate(['helmet', 'coat', 'sabre']):
    t = HIT[h]; gliss(t - .35, 'C6', m2n(72 + i * 4), .3, .3, .4)
    for j, p in enumerate([67 + i * 2, 72 + i * 2, 76 + i * 2]): n(t + j * .08, m2n(p), .3, .42, .3)
# ---- STREET / OBEY · Maestoso march (C major) ----
stride(T('STREET'), HIT['halt'] - .05, 108, ['C2', 'G1', 'C2', 'G1'], [['E3', 'G3', 'C4'], ['E3', 'G3', 'C4'], ['D3', 'G3', 'B3'], ['E3', 'G3', 'C4']], .32)
melody(HIT['march'], 108, [(0, 'G4', .75), (.75, 'G4', .25), (1, 'C5', 1), (2, 'E5', 1), (3, 'D5', .75), (3.75, 'C5', .25), (4, 'B4', 1)], .4)
chord(HIT['halt'], ['C1', 'C2', 'G2', 'E4', 'G4', 'C5', 'E5'], .9, .62, 0)          # HALT! sforzando
trem(HIT['halt'] + .9, [['G2', 'B2'], ['D3', 'F3']], T('OBEY') + 3.4 - HIT['halt'] - .9, 12, .22, .1)   # the wait
chord(HIT['salute'], ['C2', 'G2', 'C3', 'E4', 'G4', 'C5'], 1.0, .55, 0, .015)       # the salute: all at once
stride(HIT['turn'], T('TRAIN'), 112, ['C2', 'G1', 'C2', 'G1'], [['E3', 'G3', 'C4'], ['E3', 'G3', 'C4'], ['D3', 'F3', 'B3'], ['E3', 'G3', 'C4']], .32)
melody(HIT['turn'], 112, [(0, 'D4', 1.5), (1.5, 'G4', .5), (2, 'A4', 1), (3, 'D5', 2), (5, 'C5', .5), (5.5, 'B4', .5), (6, 'C5', 1)], .38)
# ---- TRAIN / RATHAUS / CASH · Hurry (G minor galop) ----
stride(T('TRAIN'), HIT['silence'] - .05, 150, ['G1', 'D2', 'G1', 'D2', 'C2', 'D2'], [['G3', 'Bb3', 'D4'], ['G3', 'Bb3', 'D4'], ['G3', 'Bb3', 'D4'], ['F#3', 'A3', 'D4'], ['G3', 'C4', 'Eb4'], ['F#3', 'A3', 'C4']], .32)
for k in range(5):                                                                  # octave runs up and down
    t0 = T('TRAIN') + .2 + k * 1.9; d = 1
    for i in range(8): m = 67 + [0, 2, 3, 5, 7, 9, 10, 12][i if k % 2 == 0 else 7 - i]; n(t0 + i * d / 8, m2n(m), .12, .36, .25); n(t0 + i * d / 8, m2n(m + 12), .12, .28, .3)
n(HIT['whistle'], 'D6', .6, .4, .3); n(HIT['whistle'], 'F#6', .6, .36, .3)
chord(HIT['surround'], ['G1', 'G2', 'D4', 'G4', 'Bb4'], .6, .5)
chord(HIT['mayor'], ['C#2', 'G2', 'E4', 'G4', 'Bb4'], .8, .5)                        # diminished shock: the mayor
for i in range(10): n(HIT['coins'] + i * .06, m2n(84 + (i * 5) % 12), .1, .3, .35)   # coins
chord(HIT['silence'] - .15, ['G1', 'D2', 'G2', 'Bb3', 'D4', 'G4'], .25, .55)          # the stop chord, then nothing
# ---- CALM · SILENCE (projector only) … then the wink ----
n(HIT['glance'] - .06, 'C7', .12, .3, .3); n(HIT['glance'], 'E7', .5, .36, .3)
# ---- CARD2 / PASS · Scherzo (F major, sly staccato) ----
trem(HIT['card2'], [['C3', 'Gb3'], ['Eb3', 'A3']], 1.35, 14, .26, .1)
stride(T('PASS'), T('JAIL') - .1, 96, ['F2', 'C2'], [['A3', 'C4', 'F4'], ['A3', 'C4', 'F4'], ['Bb3', 'C4', 'E4'], ['A3', 'C4', 'F4']], .26)
melody(T('PASS'), 96, [(0, 'C5', .5), (.5, 'A4', .5), (1, 'F4', .5), (1.5, 'A4', .5), (2, 'C5', 1), (3, 'D5', .5), (3.5, 'C5', .5)], .36)
gliss(HIT['sign'] - .1, 'C6', 'C3', .5, .5, .35); chord(HIT['sign'] + .45, ['C2', 'Gb2', 'C3'], .9, .45, -.2)   # "keine" — the fall
# ---- JAIL · minor second, low; the stamp ----
trem(T('JAIL'), [['E2', 'F2'], ['E2', 'F2']], 2.4, 8, .22, .04)
melody(T('JAIL') + .3, 66, [(0, 'A4', 1), (1, 'G#4', 1), (2, 'F4', 2)], .34)
chord(HIT['stamp4'], ['D1', 'D2', 'F2', 'G#2', 'B2'], .9, .55, -.2)
# ---- LAUGH / KAISER / STAR · gay finale (F major, rag-ish, laughing trills) ----
stride(T('LAUGH'), T('CARD3'), 120, ['F2', 'C2', 'F2', 'C2', 'Bb1', 'F2', 'C2', 'C2'], [['A3', 'C4', 'F4'], ['A3', 'C4', 'F4'], ['A3', 'C4', 'F4'], ['G3', 'Bb3', 'E4'], ['Bb3', 'D4', 'F4'], ['A3', 'C4', 'F4'], ['G3', 'Bb3', 'E4'], ['G3', 'Bb3', 'E4']], .28)
for k in range(4):
    t0 = T('LAUGH') + .3 + k * .5
    for i in range(5): n(t0 + i * .055, 'A5' if i % 2 == 0 else 'C6', .08, .26, .35)
melody(T('KAISER'), 120, [(0, 'F4', 1), (1, 'A4', 1), (2, 'C5', 1), (3, 'F5', 2), (5, 'E5', .5), (5.5, 'D5', .5)], .36)
chord(HIT['pardon'], ['F1', 'F2', 'C3', 'A4', 'C5', 'F5'], 1.1, .5, 0, .02)
for h in ('flash1', 'flash2', 'flash3'): chord(HIT[h], ['F6', 'A6', 'C7'], .3, .32, .35)
# ---- CARD3 / END · Maestoso reprise (D major): the uniform theme, broad ----
chord(T('CARD3'), ['D1', 'D2', 'A2', 'F#4', 'A4', 'D5'], 2.6, .5, 0, .03)
stride(T('END'), 96.9, 72, ['D2', 'A1', 'G1', 'A1'], [['F#3', 'A3', 'D4'], ['E3', 'A3', 'C#4'], ['G3', 'B3', 'D4'], ['E3', 'G3', 'C#4']], .26)
melody(T('END'), 72, [(0, 'D4', 1.5), (1.5, 'G4', .5), (2, 'A4', 2), (4, 'D5', 3), (7, 'C#5', 1), (8, 'B4', 1.5), (9.5, 'A4', 2.5)], .38)
melody(T('END'), 72, [(0, 'D3', 1.5), (1.5, 'G3', .5), (2, 'A3', 2), (4, 'D4', 3)], .26, -.1)
# breath before "eine Uniform" (97.0–97.35), then the final held chord as the iris closes
chord(HIT['lastWord'], ['D1', 'D2', 'A2', 'D3', 'F#4', 'A4', 'D5', 'F#5'], 3.2, .5, 0, .04)

mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.28, mix=.14)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (HIT['silence'] - .1, 0), (HIT['silence'] + .4, -40), (HIT['glance'] - .1, -40), (HIT['glance'] - .08, 0), (DUR + 1, 0)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
