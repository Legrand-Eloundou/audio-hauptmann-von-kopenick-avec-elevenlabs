# Weihnachtsfrieden 1914 — Akt 2 (18:00). Same opening as Akt 1, then Christmas morning in no man's land.
import sys, os, importlib.util; sys.path.insert(0, '/home/user/videos/mara')
from engine import *
_sp = importlib.util.spec_from_file_location('a1', '/home/user/videos/2026-12-25-weihnachtsfrieden/shots.py'); A1 = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(A1)
IMG = A1.IMG; col = A1.col; sep = A1.sep; has = A1.has; night = A1.night
Q19, Q20, Q21, VIL = A1.Q19, A1.Q20, A1.Q21, A1.VIL
RIR = 'Royal_Irish_Rifles_ration_party_Somme_July_1916.jpg'; CHE = 'Cheshire_Regiment_trench_Somme_1916.jpg'
MEET = 'German_and_British_troops_during_the_Christmas_Truce_of_1914_(27518523839).jpg'
DUR = 77.8
KEYWORDS = ['Weihnachtslied', 'Weltkrieg', 'angehalten.', 'Niemandsland?', 'Waffe.', 'Merry', 'Christmas!', 'Hände.', 'Zigaretten,', 'Schokolade', 'Ja', 'Nein!', 'Toten.', 'Psalm,', 'Fußball', '100.000', 'wütend.', 'verboten.', 'bleibt.', '2014,', 'Freunde.', 'Menschen,', 'Schritt', 'nächste.']
HOOK = (0.0, 3.55, A1.HOOK[2])

def alt(name, fr, fb, fbfr): return sep(name, fr) if has(name) else sep(fb, fbfr)
def warm(name, fr, w=.22): return col(name, fr, warmth=w)
SH = [
    (6.26, 7.54, A1.s_warte, 'gem', (1.1, 1.22, (.5, .5), (.5, .46))),
    (7.54, 10.97, lambda: sep(Q20, (.0, .42, .6, 1)), 'foto', (1.0, 1.12, (.4, .5), (.6, .5))),
    (10.97, 13.68, lambda: sep(Q19, (.0, .22, .2, .92)), 'foto', (1.0, 1.12, (.5, .45), (.5, .4))),
    (13.68, 14.97, A1.s_waffe, 'foto', (1.1, 1.2, (.5, .5), (.5, .45))),
    (14.97, 17.68, lambda: sep(VIL, (.3, .1, .78, .8)), 'stich', (1.0, 1.15, (.5, .42), (.5, .36))),
    (17.68, 19.74, lambda: sep(CHE, (.2, 0, .8, 1)), 'foto', (1.0, 1.12, (.5, .5), (.5, .44))),
    (19.74, 20.92, lambda: alt(Q21, (.0, .2, .5, 1), Q19, (.28, .2, .5, .9)), 'foto', (1.05, 1.15, (.5, .45), (.5, .42))),
    (20.92, 22.40, lambda: sep(Q19, (.62, .2, 1.0, .9)), 'foto', (1.05, 1.15, (.5, .45), (.5, .42))),
    (22.40, 24.69, lambda: alt(MEET, (.15, .05, .85, 1), Q19, (.2, .15, .8, .95)), 'foto', (1.0, 1.12, (.5, .5), (.5, .45))),
    (24.69, 26.29, lambda: sep(Q19, (.36, .2, .74, .92)), 'foto', (1.08, 1.18, (.5, .42), (.5, .4))),
    (26.29, 28.6, lambda: sep(Q19, (.17, .2, .42, .9)), 'foto', (1.0, 1.12, (.5, .45), (.5, .42))),
    (28.6, 30.98, lambda: sep(Q19, (.45, .2, .75, .9)), 'foto', (1.05, 1.15, (.5, .45), (.5, .42))),
    (30.98, 33.5, lambda: alt(Q21, (.4, .2, .9, 1), Q19, (.55, .22, .82, .8)), 'foto', (1.0, 1.12, (.5, .42), (.5, .4))),
    (33.5, 36.23, lambda: sep(VIL, (.0, .3, .55, 1)), 'stich', (1.05, 1.15, (.5, .45), (.5, .42))),
    (36.23, 38.85, lambda: sep(Q20, (.3, .45, .62, 1)), 'foto', (1.0, 1.15, (.5, .55), (.5, .5))),
    (38.85, 43.70, lambda: sep(Q20, (.12, .5, .5, 1)), 'foto', (1.0, 1.15, (.5, .5), (.5, .45))),
    (43.70, 46.25, lambda: sep(Q20, (.55, .5, .95, 1)), 'foto', (1.05, 1.18, (.5, .5), (.5, .45))),
    (46.25, 49.62, lambda: sep(RIR, (.0, 0, .55, 1)), 'foto', (1.0, 1.12, (.5, .5), (.5, .45))),
    (49.62, 51.43, lambda: sep(Q19, (.42, .25, .62, .88)), 'foto', (1.1, 1.2, (.5, .4), (.5, .36))),
    (51.43, 54.45, lambda: ImageEnhance.Brightness(sep(CHE, (.3, 0, .9, 1))).enhance(.7), 'foto', (1.0, 1.12, (.5, .5), (.5, .5))),
    (54.45, 56.39, lambda: warm(Q20, (.35, .5, .6, .95)), 'foto', (1.05, 1.15, (.5, .55), (.5, .5))),
    (56.39, 59.6, lambda: warm(Q19, (.0, .2, .45, .95)), 'foto', (1.0, 1.12, (.5, .45), (.5, .42))),
    (59.6, 63.66, lambda: warm(Q19, (.55, .2, 1.0, .95)), 'foto', (1.0, 1.12, (.5, .45), (.5, .42))),
    (63.66, 65.83, lambda: warm(Q19, (.36, .2, .74, .92)), 'foto', (1.05, 1.15, (.5, .42), (.5, .38))),
    (65.83, 72.77, lambda: warm(VIL, (.1, .05, .9, .95), .18), 'stich', (1.0, 1.15, (.5, .42), (.5, .36))),
    (72.77, DUR, lambda: warm(Q19, (.36, .2, .74, .92), .25), 'foto', (1.0, 1.1, (.5, .42), (.5, .4))),
]
SHOTS = [dict(A1.SHOTS[0], t1=3.55),
         dict(t0=3.55, t1=6.26, build=lambda: ImageEnhance.Brightness(sep(VIL, (.25, .05, .8, .85))).enhance(.5).filter(ImageFilter.GaussianBlur(2)), title=('WEIHNACHTSFRIEDEN', 'Das Wunder im Niemandsland'), nosub=True, cam=(1.05, 1.12, (.5, .45), (.5, .45)))]
SHOTS += [dict(t0=a, t1=b, build=f, label=l, cam=c) for a, b, f, l, c in SH]
SUPERS = [(7.6, 10.9, '25. Dezember 1914'), (38.9, 43.6, 'Psalm 23'), (46.3, 49.5, 'ca. 100.000 Soldaten'), (56.45, 59.5, 'Dezember 2014')]
TAGS = [(6.3, 8.9, 'ABER WARTE …', 1490, GOLD), (31.0, 36.1, 'SCHREIB: JA ODER NEIN', 1490, GOLD), (65.9, 72.6, 'MERK DIR', 330, GOLD), (72.8, DUR, '+ FOLG MIR', 1490, GOLD)]
FLASH = [(3.55, 'white'), (6.26, 'black'), (14.97, 'white'), (36.23, 'black'), (43.70, 'white'), (54.45, 'black'), (65.83, 'white')]

def _motif(t, notes, step=.55): return [(t + i * step, n) for i, n in enumerate(notes)]
_SN = [(0, 'A4'), (.75, 'B4'), (1.0, 'A4'), (1.5, 'F#4'), (3.0, 'A4'), (3.75, 'B4'), (4.0, 'A4'), (4.5, 'F#4')]
MUSIC = dict(
    pads=[(0, 6.5, ['D2', 'A2', 'D3', 'F#3'], .10), (6.3, 22.5, ['B1', 'F#2', 'D3', 'F#3'], .08), (22.3, 36.3, ['D2', 'A2', 'F#3', 'A3'], .08),
          (36.1, 54.5, ['G1', 'D2', 'B2', 'D3'], .07), (54.3, 65.9, ['D2', 'A2', 'F#3', 'A3'], .09), (65.7, DUR, ['G1', 'D2', 'B2', 'D3', 'F#3'], .09)],
    booms=[0.0, 3.55, 14.97, 43.70, 65.83],
    whoosh=[6.26, 10.97, 22.40, 36.23, 46.25, 54.45],
    pulse=[(46.2, 54.4, .7)],
    notes=_motif(22.5, ['D4', 'F#4', 'A4', 'B4', 'A4']) + [(56.5 + t, n) for t, n in _SN] + _motif(66.0, ['D4', 'F#4', 'A4', 'D5'], .8),
    stings=[(75.4, ['D4', 'A4', 'D5', 'F#5'])],
)
