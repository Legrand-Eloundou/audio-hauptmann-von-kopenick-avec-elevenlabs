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



# Tuffi (D major circus march → panic → warm D major): a jaunty circus oom-pah, chromatic panic, a held breath, a big hopeful finale.
TUNE = [(0, 'A4', .5), (.5, 'D5', .5), (1, 'F#5', .5), (1.5, 'A5', .5), (2, 'G5', .5), (2.5, 'E5', .5), (3, 'C#5', .5), (3.5, 'D5', 1.5)]
# HOOK: alarm — chromatic tremolo and a falling gliss at the jump
trem(0.0, [['D3', 'G#3'], ['C#3', 'G3']], HIT['c3'], 14, .2, .15); chord(HIT['c1'], ['D2', 'G#2', 'D3'], .8, .4, 0, .02)
gliss(HIT['c3'] - .2, 'A5', 'A3', 1.0, .3, .2); chord(HIT['c4'], ['D1', 'D2', 'A2'], 1.2, .5, 0, .02)
# WUPPERTAL…BAHN: circus march
stride(SEC['WUPPERTAL']['t0'] + .2, T('YOUNG'), 120, ['D2', 'A1'], [['F#3', 'A3', 'D4'], ['E3', 'A3', 'C#4']], .2); melody(HIT['zirkus'], 120, TUNE, .28); melody(HIT['tuffi'] - .2, 120, TUNE, .26)
n(HIT['idee'], 'A5', .4, .3, .3); n(HIT['idee'] + .12, 'D6', .6, .28, .3)
# YOUNG…DEPART: lighter, flashes
stride(T('YOUNG'), T('INSIDE'), 120, ['D2', 'A1', 'G1', 'A1'], [['F#3', 'A3', 'D4'], ['E3', 'A3', 'C#4'], ['D3', 'G3', 'B3'], ['E3', 'A3', 'C#4']], .18)
for k in ('foto', 'reporter', 'gaeste'): n(HIT[k], 'E6', .2, .2, .4)
# INSIDE…BREAK: tension rising, panic
trem(T('INSIDE'), [['D3', 'F3'], ['C#3', 'E3']], T('PANIC') - T('INSIDE'), 10, .16, .1); trem(T('PANIC'), [['D3', 'G#3'], ['Eb3', 'A3']], T('QUESTION') - T('PANIC'), 16, .2, .3)
gliss(HIT['panik'] - .1, 'D4', 'D5', .4, .3, .35); chord(HIT['durch'], ['D1', 'D2', 'G#2', 'D3'], 1.4, .5, 0, .02)
# QUESTION: suspended
chord(HIT['question'], ['G2', 'D3', 'A3', 'E4'], 3.6, .24, 0, .06); n(HIT['write'], 'B5', .3, .22, .3)
# FALL/WATER: long falling gliss, then the hit
gliss(T('FALL'), 'D6', 'D3', HIT['wupper2'] - T('FALL'), .32, .2); chord(HIT['wupper2'], ['D1', 'A1', 'D2'], 1.6, .5, 0, .02)
# BREATH: held silence, one high note
n(HIT['atem'], 'A5', 1.2, .14, .2)
# UP…MUD: she stands! warm major rising
chord(HIT['steht'], ['D2', 'A2', 'F#3', 'D4'], 1.4, .44, 0, .04); melody(HIT['auf'] + .1, 120, TUNE, .3)
stride(HIT['auf'] + .4, T('NOFOTO'), 120, ['D2', 'A1'], [['F#3', 'A3', 'D4'], ['E3', 'A3', 'C#4']], .2)
# NOFOTO…MONTAGE: curious pizzicato
for i in range(int((T('LIFE') - T('NOFOTO')) / .3)): n(T('NOFOTO') + i * .3, ['D4', 'F4', 'A4', 'C5', 'B4', 'G4'][i % 6], .12, .14, .25)
chord(HIT['kein'], ['D2', 'F2', 'C3'], .8, .34, 0, .02); chord(HIT['montage'], ['D2', 'A2', 'F3'], .8, .34, 0, .02)
# LIFE…BRONZE: big warm finale
stride(T('LIFE'), T('LESSON'), 120, ['D2', 'A1', 'G1', 'A1'], [['F#3', 'A3', 'D4'], ['E3', 'A3', 'C#4'], ['D3', 'G3', 'B3'], ['E3', 'A3', 'C#4']], .24); melody(HIT['vierzig'], 120, TUNE, .3); melody(HIT['bronze'] - .3, 120, TUNE, .32)
# LESSON: tender
stride(T('LESSON'), T('SIGN'), 84, ['D2', 'A2', 'A2'], [['F#3', 'A3', 'D4'], ['F#3', 'A3', 'D4'], ['E3', 'G3', 'C#4']], .14); melody(HIT['courage'] - .2, 84, [(0, 'F#5', .5), (.5, 'A5', .5), (1, 'D6', 2)], .24)
# SIGN: brand signature at the END
chord(HIT['signoff'], ['D3', 'A3', 'F#4'], 2.0, .38, 0, .05); melody(HIT['signoff'] + .05, 150, [(0, 'A3', .5), (.5, 'D4', .5), (1, 'F#4', .5), (1.5, 'A4', 3)], .32, .2)
mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
