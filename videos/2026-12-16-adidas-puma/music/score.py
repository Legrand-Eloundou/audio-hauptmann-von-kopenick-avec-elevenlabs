"""Original score for "Adidas gegen Puma" (C minor → C major). Old header:: a cinema upright piano playing to a cue sheet locked to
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



# Adidas vs Puma (C minor → C major at the 2009 match). BROTHERS theme: two voices a third apart that drift apart.
BRO = [(0, 'G4', .5), (.5, 'C5', .5), (1, 'Eb5', 1), (2, 'D5', .5), (2.5, 'C5', .5), (3, 'G4', 1)]
# HOOK…YEAR: driving pulse from frame 0, a chord on every cut (cuts every 1–1.5 s)
stride(0.0, T('FOUND'), 116, ['C2', 'G1'], [['Eb3', 'G3', 'C4'], ['D3', 'G3', 'B3']], .24)
for k in ('crack', 'brands', 'world', 'town'): chord(HIT[k], ['C2', 'G2', 'C3', 'Eb4', 'G4'], .7, .32, 0, .02)
chord(HIT['year'], ['C1', 'C2', 'G2', 'Eb3'], 1.4, .44, 0, .02)
# FOUND…TEAM: the brothers' theme, warm (Ab major-ish), a Franconian waltz feel
stride(T('FOUND'), T('WAR'), 104, ['Ab1', 'Eb2', 'F1', 'G1'], [['C3', 'Eb3', 'Ab3'], ['Bb2', 'Eb3', 'G3'], ['Ab2', 'C3', 'F3'], ['B2', 'D3', 'G3']], .2)
melody(HIT['found'] + .2, 104, BRO, .28); melody(HIT['found'] + .2, 104, [(b, p.replace('5', '4') if '5' in p else p, l) for b, p, l in BRO], .18, -.15)
for i in range(4): n(HIT['stud'] - .5 + i * .15, 'E6', .08, .18, .3)
melody(HIT['team'], 104, [(0, 'C5', .5), (.5, 'Eb5', .5), (1, 'G5', 1.5)], .3)
gliss(HIT['owens'], 'C4', 'C6', .5, .25, .4); melody(HIT['owens'] + .6, 132, BRO, .26)
chord(HIT['medal'], ['Ab2', 'Eb3', 'C4', 'Eb4', 'Ab4'], 1.2, .34, 0, .03)
# WAR/SHELTER: low drone, air-raid tremolo, heartbeat
chord(HIT['war'], ['C1', 'C2', 'G2', 'Db3'], 2.0, .44, 0, .02)
trem(T('SHELTER'), [['C2', 'G2'], ['C2', 'Ab2']], T('LEGEND') - T('SHELTER'), 8, .12, .06)
melody(T('LEGEND'), 60, [(0, 'G4', 1), (1, 'Ab4', 1), (2, 'G4', 1)], .2)
chord(HIT['schweine'], ['C2', 'F#2', 'C3', 'Eb3'], 1.4, .38, 0, .02)
chord(HIT['mich'], ['C1', 'C2', 'F#2', 'C3', 'Eb3', 'F#3'], 1.4, .5, 0, .01)
# BREAK/RIVER/ADIDAS: the theme split — each voice alone, in different places
chord(HIT['break'], ['C1', 'G1', 'C2', 'Eb3'], 1.4, .48, 0, .02); chord(HIT['rip'], ['F#2', 'C3', 'Eb3'], .8, .3)
stride(T('RIVER'), T('CITY'), 92, ['C2', 'G1'], [['Eb3', 'G3', 'C4'], ['D3', 'F3', 'B3']], .18)
melody(T('RIVER') + .3, 92, BRO, .24, .4); melody(T('ADIDAS') + .1, 92, [(b, p.replace('5', '4') if '5' in p else p, l) for b, p, l in BRO], .24, -.4)
# CITY/PUBS/NECKS: a sly, divided march
chord(HIT['split'], ['C2', 'G2', 'C3', 'Eb4'], 1.0, .4, 0, .02)
stride(T('PUBS'), T('NEVER'), 112, ['C2', 'G1'], [['Eb3', 'G3', 'C4'], ['D3', 'G3', 'B3']], .2)
for i in range(6): n(T('PUBS') + .3 + i * .54, ['G5', 'Eb5', 'C5', 'D5', 'B4', 'G4'][i], .12, .16, .3)
# NEVER/GRAVE: slow lament
stride(T('NEVER'), T('MATCH'), 60, ['Ab1', 'Eb2', 'F1', 'G1'], [['C3', 'Eb3', 'Ab3'], ['Bb2', 'Eb3', 'G3'], ['Ab2', 'C3', 'F3'], ['B2', 'D3', 'G3']], .18)
melody(T('NEVER') + .3, 60, [(0, 'Eb5', 1), (1, 'D5', 1), (2, 'C5', 2), (4, 'G4', 1), (5, 'Ab4', 1), (6, 'G4', 2)], .22)
# MATCH 2009: the theme finally in C MAJOR, both voices together
gliss(HIT['match'] - .4, 'C4', 'C5', .4, .2, .3)
stride(T('MATCH'), T('LESSON'), 116, ['C2', 'G1', 'F1', 'G1'], [['E3', 'G3', 'C4'], ['D3', 'G3', 'B3'], ['F3', 'A3', 'C4'], ['D3', 'G3', 'B3']], .22)
MAJ = [(0, 'G4', .5), (.5, 'C5', .5), (1, 'E5', 1), (2, 'D5', .5), (2.5, 'C5', .5), (3, 'G5', 1)]
melody(HIT['match'] + .3, 116, MAJ, .3, .2); melody(HIT['match'] + .3, 116, [(b, p.replace('5', '4') if '5' in p else p, l) for b, p, l in MAJ], .2, -.2)
chord(HIT['sixty'], ['C2', 'G2', 'E3', 'G3', 'C4'], 1.4, .36, 0, .04)
# LESSON: quiet, two voices a third apart, the lower one lingering — a question
stride(T('LESSON'), T('SIGN'), 72, ['Ab1', 'G1'], [['C3', 'Eb3', 'Ab3'], ['B2', 'D3', 'G3']], .16)
melody(HIT['pride'], 72, [(0, 'C5', 1), (1, 'Eb5', 1)], .22); melody(HIT['brother'], 72, [(0, 'D5', 1), (1, 'B4', 2)], .22)
# SIGN: brand signature at the END
chord(HIT['sign'], ['C2', 'G2', 'E3'], 2.0, .38, 0, .05); melody(HIT['sign'] + .05, 150, [(0, 'C4', .5), (.5, 'E4', .5), (1, 'G4', .5), (1.5, 'C5', 3)], .32, .2)
mix = S.render(EV, dur=DUR + 1.5)
mix = S.room(mix, size=.34, mix=.18)[:int(round(DUR * SR))]
tt = np.arange(len(mix)) / SR
pts = [(0, 0), (DUR - 1.2, 0), (DUR, -12), (DUR + 1, -12)]
mix = (mix * (10 ** (np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]) / 20))[:, None]).astype(np.float32)
sf.write(os.path.join(HERE, 'score.wav'), mix, SR)
open(os.path.join(HERE, 'CREDITS_music.txt'), 'w').write('\n'.join(S.credits([P])) + '\n')
print('score.wav', round(len(mix) / SR, 2), 's, events', len(EV), 'peak', round(float(np.abs(mix).max()), 3))
