"""Original score for "Der Rosinenbomber" (F major). Old header:: a cinema upright piano playing to a cue sheet locked to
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



# Rosinenbomber (F major, sunny upright + music box): the "wiggle" theme (two quick bounces up, then a glide down) — sky, chocolate, friendship.
WIG = [(0, 'C5', .5), (.5, 'F5', .5), (1, 'C5', .5), (1.5, 'F5', .5), (2, 'A5', 1), (3, 'G5', .5), (3.5, 'F5', 1.5)]
low = lambda M: [(b, p.replace('5', '4') if '5' in p else p.replace('4', '3'), l) for b, p, l in M]
FST = ['F2', 'C2', 'Bb1', 'C2']; FCH = [['A3', 'C4', 'F4'], ['G3', 'C4', 'E4'], ['F3', 'Bb3', 'D4'], ['G3', 'Bb3', 'E4']]
# HOOK: bright from frame 0, chord on each cut
stride(0.0, T('YEAR'), 120, FST, FCH, .24); melody(0.05, 120, WIG, .3)
chord(HIT['noperm'], ['F2', 'C3', 'A3', 'Eb4'], .8, .34, 0, .02)
# YEAR…GOODS: D minor, the blockade
chord(HIT['year'], ['D1', 'D2', 'A2', 'F3'], 1.4, .42, 0, .02); chord(HIT['block'], ['D2', 'F2', 'Ab2', 'D3'], 1.2, .4, 0, .01); chord(HIT['berlin'], ['D1', 'D2', 'Ab2'], 1.0, .4)
trem(T('PEOPLE'), [['D3', 'F3'], ['D3', 'G3']], T('LIFT') - T('PEOPLE'), 10, .14)
stride(T('LIFT'), T('FENCE'), 132, ['D2', 'A1'], [['F3', 'A3', 'D4'], ['E3', 'A3', 'C#4']], .22)
for k in range(3): chord(HIT['goods'] + k * .5, ['A2', 'D3', 'F3'], .3, .3)
# FENCE…WINGS: the kids, warmth returns (F major)
stride(T('FENCE'), T('QUESTION'), 100, FST, FCH, .18); melody(HIT['name'], 100, low(WIG), .24); chord(HIT['gum'], ['F2', 'C3', 'A3', 'F4'], .8, .3, 0, .03)
for i in range(6): n(HIT['share'] + .3 + i * .15, ['F5', 'G5', 'A5', 'C6', 'A5', 'F5'][i], .14, .16, .3)
melody(HIT['sweets'], 100, WIG, .3)
for i in range(4): n(HIT['wiggle'] + i * .25, 'C6' if i % 2 else 'A5', .2, .2, (-1) ** i * .3)
# QUESTION: suspended
chord(HIT['question'], ['Bb2', 'F3', 'C4', 'G4'], 2.6, .26, 0, .06); n(HIT['write'], 'G6', .3, .22, .3)
# CHUTES…UNCLE: music box at night, then full joy
for i in range(10): n(T('CHUTES') + .2 + i * .3, ['F5', 'A5', 'C6', 'A5'][i % 4], .25, .14, .3)
gliss(HIT['rain'] - .5, 'C4', 'C6', .5, .2, .36); stride(HIT['rain'], T('PAPER'), 126, FST, FCH, .26); melody(HIT['rain'] + .1, 126, WIG + [(b + 5, p, l) for b, p, l in WIG], .32)
# PAPER/FIRED: uh-oh
chord(HIT['paper'], ['Db2', 'Ab2', 'F3'], 1.0, .34, 0, .02); trem(T('FIRED'), [['C3', 'Eb3'], ['C3', 'F3']], T('GO') - T('FIRED'), 10, .14); chord(HIT['fired'], ['F1', 'C2', 'Ab2'], 1.0, .34)
# GO…TONS: triumphant
chord(HIT['go'], ['F1', 'F2', 'C3', 'A3', 'C4', 'F4'], 1.2, .46, 0, .03); stride(HIT['go'] + .6, T('GIRL'), 132, FST, FCH, .26); melody(HIT['others'], 132, WIG, .32); melody(HIT['tons'] + .4, 132, WIG + [(b + 5, p, l) for b, p, l in WIG], .32)
# GIRL…FRIENDS: tender waltz-like, music box
stride(T('GIRL'), T('LESSON'), 88, FST, FCH, .16); melody(HIT['mercedes'], 88, low(WIG), .22)
for i in range(5): n(HIT['chicken'] + i * .14, 'C6', .1, .14, .3)
chord(HIT['never'], ['Bb2', 'D3', 'F3', 'Ab3'], 1.0, .26); melody(HIT['post'], 88, WIG, .26); chord(HIT['meet'], ['F2', 'C3', 'A3', 'F4'], 1.4, .34, 0, .04); melody(HIT['friends'], 88, WIG, .3)
# LESSON: tender
stride(T('LESSON'), T('SIGN'), 72, ['F2', 'C2'], [['A3', 'C4', 'F4'], ['G3', 'Bb3', 'E4']], .14); melody(HIT['smile'] - .5, 72, [(0, 'A4', .5), (.5, 'C5', .5), (1, 'F5', 2)], .24)
# SIGN: brand signature at the END
chord(HIT['signoff'], ['F2', 'C3', 'A3'], 2.0, .38, 0, .05); melody(HIT['signoff'] + .05, 150, [(0, 'C4', .5), (.5, 'F4', .5), (1, 'A4', .5), (1.5, 'C5', 3)], .32, .2)
mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
