# Weihnachtsfrieden 1914 — Akt 1 (12:00). Real IWM photos + public-domain paintings (night). Accent = gold/candle.
import sys, os; sys.path.insert(0, '/home/user/videos/mara')
from engine import *
IMG = '/home/user/videos/truce-img/'
DUR = 83.7
KEYWORDS = ['Weihnachtslied', 'Weltkrieg', 'angehalten.', 'Heiligabend,', 'tot.', 'fünfzig', 'Meter', 'Papst', 'Nein.', 'Lichter', 'Falle?', 'Weihnachtsbäume.', 'Kerzen.', 'Stille', 'Nacht,', 'Walter', 'Kirchhoff,', 'Applaus.', 'Zugabe.', 'Ja', 'Nein!', 'zurück.', 'Schuss', 'Stimme,', 'hassen.', 'Waffe.', 'heute', 'Abend.']
HOOK = (0.0, 3.75, 'Ein Weihnachtslied hat den Ersten Weltkrieg angehalten.')

Q19 = 'Christmas_Truce_1914_IWM_Q_50719.jpg'
Q20 = 'The_Christmas_Truce_on_the_Western_Front,_1914_Q50720.jpg'
Q21 = 'The_Christmas_Truce_on_the_Western_Front,_1914_Q50721.jpg'
XMAS = "German_soldier's_Christmas_LCCN2014698374.jpg"
TRENCH = ('Royal_Irish_Rifles_ration_party_Somme_July_1916.jpg', 'Cheshire_Regiment_trench_Somme_1916.jpg', 'German_trench_Delville_Wood_September_1916.jpg')
VIL = 'Christmas_Truce_by_Frederic_Villiers.jpg'
POPE = ('Benedict_XV.jpg', 'Pope_Benedict_XV.jpg')
def has(*n): return any(os.path.exists(IMG + x) for x in n)
def P(*names):
    for n in names:
        if os.path.exists(IMG + n): return IMG + n
    return IMG + Q19
def fcrop(path, fx0, fy0, fx1, fy1):
    w, h = Image.open(path).size; return (int(fx0 * w), int(fy0 * h), int(fx1 * w), int(fy1 * h))
def col(names, fr=None, dark=1.0, blur=0, warmth=.12):
    p = P(*names) if isinstance(names, (tuple, list)) else P(names)
    im = archive_color(p, crop=fcrop(p, *fr) if fr else None, warmth=warmth)
    if dark != 1.0: im = ImageEnhance.Brightness(im).enhance(dark)
    if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
    return im
def sep(names, fr=None, mode='full'):
    p = P(*names) if isinstance(names, (tuple, list)) else P(names)
    return archive(p, mode, crop=fcrop(p, *fr) if fr and mode == 'full' else None)
def night(name, fr=None, dark=.85):
    im = col(name, fr, dark=dark * 1.35, warmth=.0)
    return ImageEnhance.Color(im).enhance(.8)

# --- shots ---
def s_hook(): return sep(Q19, (.36, .2, .74, .92))
def s_title(): return sep(Q19, (.0, .15, .45, .95))
def s_title_dark(): return ImageEnhance.Brightness(sep(Q19, (.1, .1, .6, .95))).enhance(.45).filter(ImageFilter.GaussianBlur(2))
def s_warte(): return night('ku_133.jpg', (.15, 0, .65, 1))
def s_schlimm(): return col('ve_128.jpg', (0, 0, 1, 1))
def s_krieg(): return col('ve_85.jpg', (.1, 0, .75, 1))
def s_tot(): return col('ve_143.jpg', (.15, 0, .75, 1))
def s_tot2(): return sep(Q20, (.3, .45, .62, 1))
def s_flandern(): return sep(TRENCH) if has(*TRENCH) else sep(Q20, (.0, .5, .45, 1))
def s_kalt(): return col('ve_128.jpg', (.1, .05, .9, .7))
def s_meter(): return sep(Q20, (.55, .55, 1, .95)) if not has(*TRENCH[1:]) else sep(TRENCH[1:])
def s_papst(): return col(POPE) if has(*POPE) else night('ku_59.jpg', (.25, 0, .75, 1), dark=1.25)
def s_nein(): return col('ve_85.jpg', (.45, .1, 1, 1), dark=.8)
def s_date(): return night('ku_124.jpg', (.2, 0, .7, 1))
def s_lights(): return sep(VIL, (.45, .0, 1.0, .5))
def s_falle(): return sep(VIL, (.0, .28, .5, 1.0))
def s_trees(): return sep(VIL, (.3, .1, .78, .8))
def s_sing(): return night('ku_124.jpg', (.0, 0, .45, 1), dark=1.0)
def s_stille(): return night('ku_76.jpg', (.25, 0, .65, 1), dark=1.45)
def s_tenor(): return night('ku_133.jpg', (.25, 0, .7, 1), dark=1.5)
def s_fr(): return night('ku_124.jpg', (.5, 0, .95, 1), dark=1.0)
def s_applaus(): return sep(Q19, (.17, .2, .42, .9))
def s_q1(): return sep(Q19, (.45, .2, .75, .9))
def s_q2(): return sep(Q19, (.62, .2, 1.0, .9))
def s_back(): return sep(VIL, (.1, .0, .9, 1.0))
def s_niemand(): return sep(Q20, (.0, .45, .5, .95))
def s_schuss(): return night('ku_124.jpg', (0, 0, .5, 1), dark=.85)
def s_merk(): return col(Q19, (.36, .2, .74, .92), warmth=.2)
def s_morgen(): return sep(Q19, (.0, .22, .2, .92))
def s_waffe(): return sep(Q20, (.56, .6, .7, .98))
def s_abend(): return sep(Q19, (.2, .2, .55, .92))
def s_end(): return col(Q19, (.48, .2, .8, .92), warmth=.18)

C = (.5, .5)
SHOTS = [
    dict(t0=0.0, t1=3.75, build=s_hook, label='foto', cam=(1.0, 1.1, (.5, .42), (.5, .38))),
    dict(t0=3.75, t1=6.45, build=s_title_dark, title=('WEIHNACHTSFRIEDEN', 'Die stille Nacht von 1914'), nosub=True, cam=(1.05, 1.12, (.5, .45), (.5, .45))),
    dict(t0=6.45, t1=7.75, build=s_warte, label='gem', cam=(1.1, 1.22, C, (.5, .48))),
    dict(t0=7.75, t1=10.85, build=s_schlimm, label='gem', cam=(1.0, 1.15, (.5, .45), (.5, .35))),
    dict(t0=10.85, t1=13.2, build=s_krieg, label='gem', cam=(1.0, 1.12, C, (.5, .46))),
    dict(t0=13.2, t1=15.97, build=s_tot, label='gem', cam=(1.0, 1.15, (.5, .55), (.5, .5))),
    dict(t0=15.97, t1=18.5, build=s_flandern, label='foto', cam=(1.0, 1.12, C, (.5, .46))),
    dict(t0=18.5, t1=21.0, build=s_kalt, label='gem', cam=(1.05, 1.2, (.5, .4), (.5, .36))),
    dict(t0=21.0, t1=24.2, build=s_meter, label='foto', cam=(1.0, 1.15, (.45, .5), (.55, .5))),
    dict(t0=24.2, t1=27.2, build=s_papst, label='foto' if has(*POPE) else 'gem', cam=(1.0, 1.12, (.5, .42), (.5, .38))),
    dict(t0=27.2, t1=29.5, build=s_nein, label='gem', cam=(1.1, 1.2, C, (.5, .48))),
    dict(t0=29.5, t1=32.0, build=s_date, label='gem', cam=(1.0, 1.12, C, (.5, .46))),
    dict(t0=32.0, t1=35.3, build=s_lights, label='stich', cam=(1.0, 1.15, (.5, .4), (.5, .45))),
    dict(t0=35.3, t1=37.35, build=s_falle, label='stich', cam=(1.1, 1.2, C, C)),
    dict(t0=37.35, t1=40.15, build=s_trees, label='stich', cam=(1.0, 1.15, (.5, .45), (.5, .42))),
    dict(t0=40.15, t1=41.83, build=s_sing, label='gem', cam=(1.05, 1.12, C, C)),
    dict(t0=41.83, t1=44.75, build=s_stille, label='gem', cam=(1.0, 1.15, (.5, .35), (.5, .3))),
    dict(t0=44.75, t1=48.95, build=s_tenor, label='gem', cam=(1.0, 1.12, C, (.5, .46))),
    dict(t0=48.95, t1=51.6, build=s_fr, label='gem', cam=(1.0, 1.1, C, C)),
    dict(t0=51.6, t1=54.8, build=s_applaus, label='foto', cam=(1.05, 1.18, (.5, .45), (.5, .4))),
    dict(t0=54.8, t1=57.95, build=s_q1, label='foto', cam=(1.0, 1.12, (.5, .42), (.5, .38))),
    dict(t0=57.95, t1=60.55, build=s_q2, label='foto', cam=(1.05, 1.15, (.5, .42), (.5, .4))),
    dict(t0=60.55, t1=64.13, build=s_back, label='stich', cam=(1.0, 1.15, C, (.5, .45))),
    dict(t0=64.13, t1=66.0, build=s_niemand, label='foto', cam=(1.0, 1.12, (.4, .5), (.6, .5))),
    dict(t0=66.0, t1=67.8, build=s_schuss, label='gem', cam=(1.1, 1.18, C, C)),
    dict(t0=67.8, t1=73.92, build=s_merk, label='foto', cam=(1.0, 1.15, (.5, .42), (.5, .36))),
    dict(t0=73.92, t1=77.37, build=s_morgen, label='foto', cam=(1.0, 1.12, C, (.5, .46))),
    dict(t0=77.37, t1=78.54, build=s_waffe, label='foto', cam=(1.1, 1.2, (.5, .45), (.5, .4))),
    dict(t0=78.54, t1=81.34, build=s_abend, label='foto', cam=(1.0, 1.12, (.5, .42), (.5, .4))),
    dict(t0=81.34, t1=DUR, build=s_end, label='foto', cam=(1.0, 1.1, (.5, .42), (.5, .4))),
]
SUPERS = [(16.0, 18.4, 'Flandern, Dezember 1914'), (24.25, 27.1, 'Papst Benedikt XV.'), (29.55, 31.95, '24. Dezember 1914'), (41.9, 44.7, '„Stille Nacht, heilige Nacht"'), (45.0, 48.9, 'Walter Kirchhoff, Tenor')]
TAGS = [(6.45, 9.2, 'ABER WARTE …', 1490, GOLD), (54.8, 60.5, 'SCHREIB: JA ODER NEIN', 1490, GOLD), (67.8, 73.8, 'MERK DIR', 330, GOLD), (81.4, DUR, '+ FOLG MIR', 1490, GOLD)]
FLASH = [(3.75, 'white'), (6.45, 'black'), (15.97, 'black'), (29.5, 'black'), (37.35, 'white'), (41.83, 'white'), (67.8, 'black')]

def _motif(t, notes, step=.55): return [(t + i * step, n) for i, n in enumerate(notes)]
# "Stille Nacht" (Franz Xaver Gruber, 1818 — public domain), soft music-box line under the singing passage
_SN = [(0, 'A4'), (.75, 'B4'), (1.0, 'A4'), (1.5, 'F#4'), (3.0, 'A4'), (3.75, 'B4'), (4.0, 'A4'), (4.5, 'F#4'), (6.0, 'E5'), (7.0, 'E5'), (7.5, 'C#5'), (9.0, 'D5'), (10.0, 'D5'), (10.5, 'A4')]
MUSIC = dict(
    pads=[(0, 6.6, ['D2', 'A2', 'D3', 'F#3'], .10), (6.4, 29.6, ['B1', 'F#2', 'D3', 'F#3'], .08), (29.4, 40.3, ['G1', 'D2', 'B2', 'D3'], .07),
          (40.1, 54.9, ['D2', 'A2', 'F#3', 'A3'], .07), (54.7, 67.9, ['B1', 'F#2', 'D3', 'A3'], .08), (67.7, DUR, ['G1', 'D2', 'B2', 'D3', 'F#3'], .09)],
    booms=[0.0, 3.75, 15.97, 37.35, 67.8],
    whoosh=[6.45, 13.2, 24.2, 29.5, 54.8, 73.92],
    pulse=[(15.97, 29.4, .7), (73.9, 81.3, .9)],
    notes=[(40.3 + t, n) for t, n in _SN] + _motif(68.0, ['D4', 'F#4', 'A4', 'D5'], .8),
    stings=[(81.4, ['D4', 'A4', 'D5', 'F#5'])],
)
