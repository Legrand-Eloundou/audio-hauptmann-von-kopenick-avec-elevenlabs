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

# ---- the brand signature (2 s): a rising gold arpeggio ----
chord(0.0, ['C3', 'G3', 'E4'], 1.6, .42, 0, .05); melody(0.05, 150, [(0, 'C5', .5), (.5, 'E5', .5), (1, 'G5', .5), (1.5, 'C6', 2)], .36, .2)
# the theme: a cheeky "Ampelmann" walk motif (C major, staccato)
TH = [(0, 'G4', .5), (.5, 'E4', .5), (1, 'G4', .5), (1.5, 'A4', .5), (2, 'G4', 1), (3, 'C5', 1)]
stride(2.4, T('UNSCREW'), 108, ['C2', 'G1'], [['E3', 'G3', 'C4'], ['D3', 'G3', 'B3']], .26)
melody(2.4, 108, TH, .34)
# UNSCREW: a creaky descending line + low thud as the lens drops
gliss(T('UNSCREW'), 'C6', 'C5', 1.4, .3, .2); chord(HIT['unscrew'], ['C1', 'C2', 'F#2'], .8, .45, -.2)
# CARD1 · Ost-Berlin 1961: broad rolled chord, then a curious waltz-ish pulse
chord(HIT['card1'], ['A1', 'E2', 'A2', 'C4', 'E4', 'A4'], 2.2, .45, 0, .03)
stride(T('PEGLAU'), T('TRAFFIC'), 112, ['A1', 'E2'], [['C3', 'E3', 'A3'], ['B2', 'E3', 'G#3']], .26)
# TRAFFIC: busy galop + crash cluster
stride(T('TRAFFIC'), T('IDEA'), 160, ['D2', 'A1'], [['F3', 'A3', 'D4'], ['E3', 'G3', 'C#4']], .26)
chord(HIT['crash'], ['C#2', 'D2', 'D#2', 'E2', 'F2'], .5, .5, .2)
# IDEA: grace-note sparkle on the bulb, then the theme lightly
for i in range(6): n(HIT['bulb'] + i * .06, ['C6', 'E6', 'G6', 'C7', 'G6', 'E6'][i], .2, .3, .3)
stride(T('IDEA') + .6, T('ROT'), 108, ['C2', 'G1'], [['E3', 'G3', 'C4'], ['F3', 'A3', 'C4']], .22)
melody(HIT['sketch'], 108, TH, .32)
# ROT / GRUEN: a stop chord, then a "walk" in octaves
chord(HIT['rot'], ['C2', 'G2', 'Eb3', 'G4'], .6, .45); chord(HIT['stopp'], ['C1', 'C2', 'C3'], .4, .5)
chord(HIT['gruen'], ['C3', 'E3', 'G3', 'C4'], .5, .4); melody(HIT['gruen'] + .1, 140, [(0, 'C5', .5), (.5, 'D5', .5), (1, 'E5', .5), (1.5, 'G5', 1)], .36)
chord(HIT['los'], ['C2', 'C3', 'E4', 'G4', 'C5'], .6, .45)
# HAT: a wink (trill) + the DDR "ta-da"
for i in range(8): n(T('HAT') + i * .05, 'E6' if i % 2 else 'F6', .07, .22, .35)
chord(HIT['ddr'], ['F2', 'C3', 'A3', 'C4', 'F4'], .8, .4, 0, .03)
# FIRST / DDRMAP / KIDS: warm march, the theme in full
stride(T('FIRST'), T('WALL'), 116, ['F2', 'C2', 'F2', 'C2', 'Bb1', 'F2', 'C2', 'C2'], [['A3', 'C4', 'F4'], ['A3', 'C4', 'F4'], ['A3', 'C4', 'F4'], ['G3', 'Bb3', 'E4'], ['Bb3', 'D4', 'F4'], ['A3', 'C4', 'F4'], ['G3', 'Bb3', 'E4'], ['G3', 'Bb3', 'E4']], .26)
melody(HIT['lightOn'], 116, [(0, 'C5', .5), (.5, 'A4', .5), (1, 'C5', .5), (1.5, 'D5', .5), (2, 'C5', 1), (3, 'F5', 1.5), (5, 'E5', .5), (5.5, 'D5', .5), (6, 'C5', 2)], .34)
# WALL: SILENCE, then the wall falls: low cluster + glissando up
chord(HIT['wallFall'], ['A0', 'A1', 'E2', 'A2'], 1.2, .55, 0, .02); gliss(HIT['wallFall'] + .1, 'C4', 'C6', .7, .25, .4)
# SWAP / THIN / SCRAP: the theme in minor, slow and lonely
stride(T('SWAP'), T('HECK'), 72, ['A1', 'E2', 'D2', 'E2'], [['C3', 'E3', 'A3'], ['B2', 'E3', 'G#3'], ['D3', 'F3', 'A3'], ['B2', 'E3', 'G#3']], .22)
melody(T('THIN'), 72, [(0, 'E4', .5), (.5, 'C4', .5), (1, 'E4', .5), (1.5, 'F4', .5), (2, 'E4', 1), (3, 'A3', 2)], .32)
chord(HIT['ohneHut'], ['A1', 'C3', 'Eb3', 'A3'], .7, .4)
for i in range(4): n(HIT['scrap'] + i * .25, ['G2', 'F2', 'E2', 'D2'][i], .3, .35, -.1)
# HECK / LAMPS: hope — the theme in major again, rising
stride(T('HECK'), T('PROTEST'), 100, ['C2', 'G1', 'A1', 'F1'], [['E3', 'G3', 'C4'], ['D3', 'G3', 'B3'], ['C3', 'E3', 'A3'], ['C3', 'F3', 'A3']], .24)
melody(HIT['heck'], 100, TH, .34)
for i in range(6): n(HIT['lamps'] + i * .2, ['C6', 'E6', 'G6', 'E6', 'G6', 'C7'][i], .3, .24, .3)
# PROTEST: brisk march, a big win chord
stride(T('PROTEST'), T('NIGHT'), 126, ['C2', 'G1', 'C2', 'G1', 'F1', 'C2', 'G1', 'G1'], [['E3', 'G3', 'C4'], ['E3', 'G3', 'C4'], ['E3', 'G3', 'C4'], ['D3', 'F3', 'B3'], ['F3', 'A3', 'C4'], ['E3', 'G3', 'C4'], ['D3', 'F3', 'B3'], ['D3', 'F3', 'B3']], .27)
chord(HIT['win'], ['C1', 'C2', 'G2', 'E4', 'G4', 'C5', 'E5'], 1.4, .5, 0, .02)
melody(T('TEAM'), 126, [(0, 'G4', .5), (.5, 'E4', .5), (1, 'G4', .5), (1.5, 'A4', .5), (2, 'G4', 1), (3, 'C5', 1), (4, 'E5', 1), (5, 'D5', .5), (5.5, 'C5', 2)], .36)
chord(HIT['kult'], ['C2', 'G2', 'C3', 'E5', 'G5', 'C6'], .9, .42, 0, .02)
# NIGHT: hushed, high and soft (the whisper)
trem(T('NIGHT'), [['E4', 'G4'], ['C4', 'E4']], 1.8, 8, .12)
melody(T('NIGHT'), 66, [(0, 'G5', 1), (1, 'E5', 1)], .22)
# CROSS / ASK: a ticking pedestrian-signal pulse, a question chord, then the green resolution = the brand signature
t = T('CROSS')
while t < HIT['green'] - .05: n(t, 'C6', .05, .16, .3); t += .5
chord(HIT['red'], ['D3', 'F3', 'A3', 'C4'], 1.0, .32)
chord(HIT['green'], ['C3', 'G3', 'E4'], 1.4, .4, 0, .05); melody(HIT['green'] + .05, 150, [(0, 'C5', .5), (.5, 'E5', .5), (1, 'G5', .5), (1.5, 'C6', 3)], .36, .2)
mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.28, mix=.14)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (HIT['silence'] - .15, 0), (HIT['silence'] + .15, -40), (HIT['wallFall'] - .03, -40), (HIT['wallFall'] - .01, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
