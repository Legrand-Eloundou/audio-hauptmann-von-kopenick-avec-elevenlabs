"""Original score for "Margarete Steiff" (A minor → C major). Old header:: a cinema upright piano playing to a cue sheet locked to
SILENCE → the wink → Scherzo → Jail → gay finale → Maestoso reprise. The "uniform theme" (rising fourth) returns changed.
The piano does the effects too (door clusters, glissandi, stamp chords). Run with the library's venv:
  LIB=... $LIB/.venv/bin/python music/score.py   → music/score.wav, music/CREDITS_music.txt"""
import sys, os, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR
S.seed(1964)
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




# TUNNEL 57 (tense, quiet, D minor: low pulse + heartbeat while digging/crawling; a bright major lift at "57 Menschen"; grave chords for Egon Schultz; a twist sting on "Verrückteste"; no fade so the loop is seamless)
def pulse(a, b, p='D2', v=.16, st=.5):
    t = a
    while t < b - .05:
        n(t, p, st * .7, v, -.2)
        t += st
def heart(a, b, v=.2):
    t = a
    while t < b - .1:
        n(t, 'D1', .2, v, 0); n(t + .22, 'D1', .18, v * .7, 0)
        t += .9
TICK = lambda a, b, v=.10, st=.5: [n(a + i * st, 'A5', .04, v, .3) for i in range(int((b - a) / st))]
chord(0.0, ['D1', 'A1', 'D2', 'F2', 'A2'], 1.4, .5, 0, 0)   # impact at frame 0
n(HIT['klo'], 'A5', .4, .18, .3); n(HIT['freiheit'], 'D6', .6, .22, .3); chord(HIT['witz'], ['Bb1', 'F2', 'D3'], 1.0, .26, 0, .03)
pulse(T('BERLIN'), T('PROMISE'), 'D2', .15, .5); chord(HIT['y1964'], ['D2', 'A2', 'F3'], 1.2, .3, 0, .02); n(HIT['n57'], 'A5', .5, .22, .3)
TICK(T('PROMISE'), T('WEST'), .1, .4); chord(HIT['luege'], ['C#2', 'G2', 'Bb2', 'E3'], 1.6, .24, 0, .05); n(HIT['ende'], 'D6', .6, .22, .3)
pulse(T('WEST'), T('HIGH'), 'D2', .14, .5); melody(T('WEST'), 120, [(0, 'D5', 2), (2, 'F5', 2), (4, 'E5', 2), (6, 'A4', 2), (8, 'D5', 2), (10, 'C5', 2), (12, 'Bb4', 4)], .16)
for k in ('keller', 'fuchs', 'plan', 'n30', 'n10', 'osten'): n(HIT[k], 'A5', .4, .2, .3)
melody(T('MONTHS'), 120, [(0, 'F5', 2), (2, 'G5', 2), (4, 'A5', 2), (6, 'D5', 2)], .16)
heart(T('HIGH'), T('WHERE'), .2); chord(HIT['n145'], ['D2', 'A2', 'F3', 'A3'], 1.2, .3, 0, .02); chord(HIT['mauer2'], ['Bb1', 'F2', 'D3'], 1.4, .24, 0, .05)
TICK(T('WHERE'), T('KLO'), .12, .3); chord(HIT['klo2'], ['D2', 'A2', 'F3', 'D4'], 1.2, .36, 0, .02); gliss(HIT['klo2'] + .1, 'D5', 'D6', .4, .14, .22)
heart(T('NIGHTS'), T('N57'), .18); pulse(T('NIGHTS'), T('N57'), 'A1', .12, .45)
for k in ('maenner', 'frauen', 'kinder'): n(HIT[k], 'F5', .4, .2, .3)
chord(HIT['n57b'], ['D1', 'D2', 'A2', 'D3', 'F#3'], 1.6, .42, 0, .02); gliss(HIT['n57b'] + .2, 'D5', 'D6', .6, .14, .24)
stride(T('RECORD'), T('SOLDIERS'), 110, ['D2', 'A1', 'G1', 'A1'], [['F#3', 'A3', 'D4'], ['E3', 'A3', 'C#4'], ['D3', 'G3', 'B3'], ['E3', 'A3', 'C#4']], .15); chord(HIT['groesste'], ['D2', 'A2', 'F#3', 'A3'], 1.2, .34, 0, .02)
heart(T('SOLDIERS'), T('SHOTS'), .24); chord(HIT['grenz'], ['C#2', 'G2', 'Bb2'], 1.4, .26, 0, .05)
chord(T('SCHULTZ'), ['D1', 'A1', 'F2', 'D3'], 4.2, .22, 0, .12); melody(T('SCHULTZ') + .6, 80, [(0, 'A4', 2), (2, 'F4', 1), (3, 'E4', 1), (4, 'D4', 3)], .16)
chord(HIT['ddr'], ['G1', 'D2', 'Bb2'], 2.0, .22, 0, .06); chord(HIT['ermordet'], ['C#2', 'G2', 'Bb2', 'E3'], 1.6, .26, 0, .05)
TICK(T('CRAZY'), HIT['akten'], .12, .3); chord(HIT['verr'], ['C#2', 'G2', 'Bb2', 'E3'], 1.2, .24, 0, .05)
chord(HIT['akten'], ['D2', 'A2', 'F3'], 1.4, .3, 0, .03); chord(HIT['kamerad'], ['Bb1', 'F2', 'D3', 'F3'], 1.8, .34, 0, .04)
chord(T('HELPER'), ['G1', 'D2', 'Bb2', 'D3'], 3.0, .2, 0, .1); n(HIT['schuld'], 'D5', .8, .18, .3)
pulse(T('END'), DUR + .2, 'D2', .12, .5); chord(T('END'), ['D1', 'A1', 'F2', 'A2'], 2.0, .18, 0, .1); n(HIT['n57c'], 'A5', .5, .2, .3)


mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - .1, 0), (DUR, -6), (DUR + 1, -6)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
