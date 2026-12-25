"""Original score for "Das Wunder von Bern" (D minor → D major). Old header:: a cinema upright piano playing to a cue sheet locked to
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



# HOOK/BALL/RAIN/TROPHY: no intro — a driving pulse in D minor from frame 0, a chord on every cut (cuts every 1–1.5 s)
stride(0.0, T('NAME'), 120, ['D2', 'A1'], [['F3', 'A3', 'D4'], ['E3', 'A3', 'C#4']], .24)
for k in ('ball', 'rain', 'trophy'): chord(HIT[k], ['D2', 'A2', 'D3', 'F4', 'A4'], .7, .34, 0, .02)
for i in range(8): n(HIT['trophy'] + .05 + i * .06, ['D6', 'F6', 'A6', 'D7', 'A6', 'F6', 'D6', 'A5'][i], .2, .2, .3)
# NAME/TEAM: the hero theme, proud (D major), briefly
HERO = [(0, 'A4', .5), (.5, 'D5', .5), (1, 'F#5', 1), (2, 'E5', .5), (2.5, 'D5', .5), (3, 'A5', 1.5)]
stride(T('NAME'), T('YEAR'), 112, ['D2', 'A1'], [['F#3', 'A3', 'D4'], ['E3', 'A3', 'C#4']], .22); melody(HIT['name'], 112, HERO, .3)
# YEAR/CAMP/GATE/TRAIN: cut to 1945 — cold, low, slow; train pulse
chord(HIT['year'], ['A0', 'A1', 'E2', 'C3'], 1.6, .44, 0, .02)
trem(T('CAMP'), [['A1', 'E2'], ['A1', 'F2']], T('TRAIN') - T('CAMP'), 8, .14)
melody(T('GATE'), 66, [(0, 'E4', 1), (1, 'C4', 1), (2, 'B3', 2)], .24)
t = T('TRAIN')
while t < T('LIST'): n(t, 'A1', .12, .26, -.2); n(t + .25, 'E2', .1, .18, -.2); t += .5
chord(HIT['train'] + .6, ['D#2', 'A2', 'C3', 'F#3'], 1.2, .34)
# LIST: a single high tick, then the red circle
chord(HIT['list'], ['A1', 'D#2', 'A2'], 1.0, .4)
# GUARD/SAAR: suspense, then the twist — a warm turn to major on "Saarland"
trem(T('GUARD'), [['C3', 'E3'], ['B2', 'E3']], T('SAAR') - T('GUARD'), 10, .14, .1)
chord(HIT['guard'] + .8, ['E2', 'B2', 'G#3', 'E4'], 1.2, .34, 0, .03)
chord(HIT['saar'], ['D2', 'A2', 'F#3', 'A3', 'D4'], 1.6, .42, 0, .03)
chord(HIT['stay'], ['G2', 'D3', 'B3', 'D4'], 1.2, .3, 0, .04)
# MALARIA/SUN: lament (D minor), heavy and slow; heat = a high sustained cluster
stride(T('MALARIA'), T('SUN'), 60, ['D2', 'A1', 'Bb1', 'A1'], [['F3', 'A3', 'D4'], ['E3', 'A3', 'C#4'], ['F3', 'Bb3', 'D4'], ['E3', 'A3', 'C#4']], .2)
melody(HIT['malaria'], 60, [(0, 'A4', 1), (1, 'F4', 1), (2, 'E4', 1), (3, 'D4', 1)], .26)
trem(T('SUN'), [['C#6', 'D6'], ['D6', 'E6']], T('RAINJOY') - T('SUN'), 14, .08)
# RAINJOY: relief — the hero theme, quick, D major
stride(T('RAINJOY'), T('BERN'), 132, ['D2', 'A1'], [['F#3', 'A3', 'D4'], ['E3', 'G3', 'C#4']], .24); melody(HIT['rainjoy'], 132, HERO, .32)
# BERN/HUNGARY/EIGHT: the final — a big stadium march, then Hungary's threat
stride(T('BERN'), T('HUNGARY'), 116, ['D2', 'A1', 'D2', 'A1', 'G1', 'D2', 'A1', 'A1'], [['F#3', 'A3', 'D4']] * 3 + [['E3', 'G3', 'C#4'], ['G3', 'B3', 'D4'], ['F#3', 'A3', 'D4'], ['E3', 'G3', 'C#4'], ['E3', 'G3', 'C#4']], .26)
chord(HIT['bern'], ['D1', 'D2', 'A2', 'F#4', 'A4', 'D5'], 1.4, .44, 0, .02)
stride(T('HUNGARY'), T('ZERO'), 116, ['E1', 'B1'], [['G2', 'B2', 'E3'], ['F#2', 'A#2', 'E3']], .26)
chord(HIT['hungary'] + .5, ['E1', 'E2', 'B2', 'G3'], .8, .46)
chord(HIT['eight'], ['D#1', 'D#2', 'A2', 'C3'], 1.0, .48)
# ZERO: 0:2 — a falling line, then SILENCE before the rain
gliss(HIT['zero'], 'D5', 'D3', .9, .3, .2); chord(HIT['zero'] + .9, ['D1', 'D2', 'F2'], 1.0, .4)
# DOWNPOUR → STUDS → EQUAL: the rain theme rising, pulse quickening
trem(HIT['downpour'], [['D3', 'A3'], ['E3', 'A3']], T('STUDS') - HIT['downpour'], 12, .16, .1)
stride(T('STUDS'), T('RAHN'), 126, ['D2', 'A1', 'G1', 'A1'], [['F#3', 'A3', 'D4'], ['E3', 'A3', 'C#4'], ['G3', 'B3', 'D4'], ['E3', 'A3', 'C#4']], .24)
for i in range(4): n(HIT['studs'] + i * .3, 'E6', .08, .2, .3)
chord(HIT['equal'], ['D2', 'A2', 'D3', 'F#4', 'A4'], .9, .42, 0, .02)
# RAHN: build-up tremolo → the shot → 3:2 → WELTMEISTER (full D major, hero theme in octaves)
trem(T('RAHN'), [['A2', 'E3'], ['A2', 'F#3']], HIT['shot'] - T('RAHN'), 14, .16, .2)
gliss(HIT['shot'], 'D4', 'D6', .45, .3, .5)
chord(HIT['three'], ['D1', 'D2', 'A2', 'F#4', 'A4', 'D5'], 1.4, .5, 0, .02)
stride(HIT['win'], T('WETTER'), 120, ['D2', 'A1', 'G1', 'A1'], [['F#3', 'A3', 'D4'], ['E3', 'A3', 'C#4'], ['G3', 'B3', 'D4'], ['E3', 'A3', 'C#4']], .28)
melody(HIT['win'], 120, [(0, 'A5', .5), (.5, 'D6', .5), (1, 'F#6', 1), (2, 'E6', .5), (2.5, 'D6', .5), (3, 'A6', 1)], .36, .2)
# WETTER: light, a bit ironic — staccato rain drops
stride(T('WETTER'), T('SAVED'), 100, ['D2', 'A1'], [['F#3', 'A3', 'D4'], ['E3', 'G3', 'C#4']], .2)
for i in range(10): n(T('WETTER') + .2 + i * .3, ['A5', 'F#5', 'D6', 'A5', 'E6', 'C#6', 'A5', 'D6', 'F#6', 'A6'][i], .1, .18, .3)
# SAVED: the twist, warm and slow — the hero theme slowly; resolution on "Finale"
stride(T('SAVED'), T('SIGN'), 72, ['G1', 'D2', 'A1', 'D2'], [['B2', 'D3', 'G3'], ['A2', 'D3', 'F#3'], ['A2', 'C#3', 'E3'], ['A2', 'D3', 'F#3']], .2)
melody(T('SAVED') + .3, 72, HERO, .28)
chord(HIT['final'], ['D2', 'A2', 'F#3', 'A3', 'D4'], 1.6, .36, 0, .04)
# SIGN: the brand signature (2 s) at the END
chord(HIT['sign'], ['D2', 'A2', 'F#3'], 2.0, .4, 0, .05); melody(HIT['sign'] + .05, 150, [(0, 'D4', .5), (.5, 'F#4', .5), (1, 'A4', .5), (1.5, 'D5', 3)], .34, .2)
mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (HIT['silence'] - .2, 0), (HIT['silence'] + .1, -40), (HIT['downpour'] - .05, -40), (HIT['downpour'] + .05, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
