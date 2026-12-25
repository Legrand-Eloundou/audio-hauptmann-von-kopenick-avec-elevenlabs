# Martin Luther — Akt 2 (18:00). Same opening as Akt 1, then Wartburg + Bible translation.
import sys, os, importlib.util; sys.path.insert(0, '/home/user/videos/mara')
from engine import *
_sp = importlib.util.spec_from_file_location('a1', '/home/user/videos/2026-12-24-luther/shots.py'); A1 = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(A1)
IMG = A1.IMG; col = A1.col; sep = A1.sep; has = A1.has; COBURG = A1.COBURG
DUR = 80.6
KEYWORDS = ['Beschützer', 'entführt.', 'Martin', 'Luther.', 'Reiter', 'Wartburg.', 'Eisenach:', 'Junker', 'Jörg.', 'einsam,', 'Ja', 'Nein!', 'kühne', 'Latein,', 'Deutsche.', 'elf', 'Wochen.', 'jeder', 'Auflage.', 'Sprache,', 'Versteck', 'Welt', 'nächste.']
HOOK = A1.HOOK

WB = ('Barend_Cornelis_Koekkoek_Die_Wartburg_bei_Eisenach.jpg', 'Carl_Hummel_Wartburg_1858.jpg', 'Herbstmorgen_an_der_wartburg-Friedrich_Preller_d.J.jpg', "'Wartburg'_by_Friedrich_Preller_the_Elder,_1836,_Pushkin_Museum.JPG", 'Ernst_Koerner_Wartburg_1922.jpg', 'Wartburg_1757.jpg')
WB_OK = [n for n in WB if has(n)]
def drawn_castle(dark=False):
    img = glow_bg(.5, .32, .8, (236, 200, 140) if not dark else (120, 110, 130), (60, 36, 18) if not dark else (20, 18, 28))
    s = Sil(); hills(s, 1500, 220, seed=3, step=1.2)
    s.ink(); x = SW / 2
    s.poly([(x - 520, 1560), (x - 300, 1150), (x + 330, 1120), (x + 560, 1560)])          # hill top
    s.rect(x - 330, 820, x + 300, 1180); s.rect(x - 110, 560, x + 30, 900)                # palas + keep
    s.poly([(x - 130, 560), (x - 40, 430), (x + 50, 560)])
    for k in range(7): s.rect(x - 330 + k * 92, 780, x - 290 + k * 92, 830)
    s.rect(0, 1560, SW, SH)
    im = s.onto(img)
    if dark:
        d = ImageDraw.Draw(im); [d.rectangle([x - 260 + k * 120, 950, x - 225 + k * 120, 1010], fill=(255, 200, 110)) for k in range(4)]
    return im
def s_wb1(): return col("'Wartburg'_by_Friedrich_Preller_the_Elder,_1836,_Pushkin_Museum.JPG", (0, 0, 1, 1))
def s_wb2(): return col('Herbstmorgen_an_der_wartburg-Friedrich_Preller_d.J.jpg', (.18, 0, .62, .7))
def s_wb_dark(): return col("'Wartburg'_by_Friedrich_Preller_the_Elder,_1836,_Pushkin_Museum.JPG", (.15, 0, .85, .6), dark=.55, warmth=.02)
LBL_WB = 'gem'

JJ = ('Löwenstern_Luther_Wartburg.JPG', 'Pantheon_der_Deutschen_Luthers_Entführung.jpg', 'Eisenach_-_75Pf._ND_Junker_Jörg.jpg')
STUBE = ('Room_Martin_Luther_Watburg_castle.jpg', 'SCHMIDT(c1817)_Die_Lutherstube.jpg', 'Luther_stube_Wartburg_-_DPLA_-_233a9f0419754902a428a6d68914847b_(page_1).jpg')
TRANS = ('Eugene_Siberdt_-_Martin_Luther_Translating_the_Bible,_Wartburg_Castle,_1521.jpg', 'Hugo_Vogel_Luther_Wartburg.jpg', 'The_Story_of_Mankind_-_Luther_Translates_the_Bible.png')

def s_title(): return col('cr_24.jpg', (0, 0, 1, 1), dark=.45, blur=2)
def s_night(): return col("'Wartburg'_by_Friedrich_Preller_the_Elder,_1836,_Pushkin_Museum.JPG", (0, .55, .75, 1), dark=.8)
def s_beard(): return col('cr_24.jpg', (.05, .05, .95, .8))
def s_junker(): return col('cr_65.jpg', (.1, .05, .9, .8), dark=.9)
def s_stube(): return sep('Löwenstern_Luther_Wartburg.JPG', (.2, .1, .85, .75))
def s_lonely(): return col('cr_170.jpg', (0, 0, 1, .8), dark=.6, warmth=.02)
def s_q1(): return col(COBURG, (0, 0, 1, 1))
def s_q2(): return col('cr_32.jpg', (.05, .05, .95, .8))
def s_idea(): return col('cr_24.jpg', (.1, .1, .9, .75))
def s_latin(): return sep('du_627.jpg', mode='frame')
def s_translate(): return sep('Löwenstern_Luther_Wartburg.JPG', (.2, .32, .58, .72))
def s_elf(): return col('du_538.jpg', (.1, 0, .9, 1))
def s_jeder(): return col('Hugo_Vogel_Luther_Wartburg.jpg', (0, 0, .7, 1))
def s_mutter(): return col('du_147.jpg', (0, 0, 1, 1))
def s_kinder(): return col('cr_26.jpg', (.12, .4, .82, .98))
def s_markt(): return col('du_166.jpg', (.25, 0, .75, 1))
def s_buch(): return col('du_538.jpg', (0, .3, .6, 1), dark=.9)
def s_auflage(): return col('cr_32.jpg', (0, 0, 1, 1))
def s_lands(): return col('du_19.jpg', (.15, 0, .55, 1))
def s_lands2(): return col('du_237.jpg', (.3, 0, .7, 1))
def s_lesson(): return col(COBURG, (.1, .05, .9, .95), warmth=.18)
def s_end(): return col('cr_24.jpg', (0, 0, 1, 1), dark=.9)

C = (.5, .5)
SHOTS = [
    dict(A1.SHOTS[0]), dict(A1.SHOTS[1]),
    dict(t0=4.75, t1=5.88, build=s_title, title=('MARTIN LUTHER', 'Das Versteck'), nosub=True, cam=(1.05, 1.12, (.5, .42), (.5, .42))),
    dict(t0=5.88, t1=7.05, build=A1.s_riders, label='gem', cam=(1.1, 1.25, (.5, .5), (.5, .48))),
    dict(t0=7.05, t1=10.04, build=s_night, label='gem', cam=(1.0, 1.12, (.45, .5), (.55, .5))),
    dict(t0=10.04, t1=12.64, build=s_wb1, label=LBL_WB, cam=(1.12, 1.12, (.5, .62), (.5, .38))),
    dict(t0=12.64, t1=14.0, build=s_wb2, label=LBL_WB, cam=(1.05, 1.15, (.5, .35), (.5, .3))),
    dict(t0=14.0, t1=15.98, build=s_wb_dark, label=LBL_WB, cam=(1.0, 1.1, (.5, .5), (.5, .5))),
    dict(t0=15.98, t1=21.19, build=s_beard, label='gem', cam=(1.0, 1.18, (.5, .45), (.5, .38))),
    dict(t0=21.19, t1=22.75, build=s_junker, label='gem', cam=(1.08, 1.2, (.5, .42), (.5, .4))),
    dict(t0=22.75, t1=26.06, build=s_stube, label='stich', cam=(1.0, 1.14, (.5, .5), (.5, .45))),
    dict(t0=26.06, t1=29.86, build=s_lonely, label='gem', cam=(1.0, 1.15, (.5, .4), (.5, .36))),
    dict(t0=29.86, t1=32.52, build=s_q1, label='gem', cam=(1.0, 1.1, (.5, .42), (.5, .4))),
    dict(t0=32.52, t1=34.9, build=s_q2, label='gem', cam=(1.05, 1.15, (.5, .42), (.5, .4))),
    dict(t0=34.9, t1=37.28, build=s_idea, label='gem', cam=(1.0, 1.12, (.5, .42), (.5, .4))),
    dict(t0=37.28, t1=41.8, build=s_latin, label='stich', cam=(1.0, 1.12, C, (.5, .46))),
    dict(t0=41.8, t1=45.0, build=s_translate, label='stich', cam=(1.0, 1.14, (.5, .5), (.5, .45))),
    dict(t0=45.0, t1=46.75, build=s_elf, label='gem', cam=(1.1, 1.25, (.5, .45), (.5, .42))),
    dict(t0=46.75, t1=50.72, build=s_jeder, label='gem', cam=(1.0, 1.12, (.5, .42), (.5, .4))),
    dict(t0=50.72, t1=51.78, build=s_mutter, label='gem', cam=(1.05, 1.15, (.5, .4), (.5, .38))),
    dict(t0=51.78, t1=53.1, build=s_kinder, label='gem', cam=(1.05, 1.15, (.5, .45), (.5, .42))),
    dict(t0=53.1, t1=54.86, build=s_markt, label='gem', cam=(1.0, 1.12, (.5, .5), (.5, .48))),
    dict(t0=54.86, t1=58.56, build=s_buch, label='gem', cam=(1.0, 1.15, (.5, .5), (.5, .45))),
    dict(t0=58.56, t1=62.62, build=s_auflage, label='gem', cam=(1.0, 1.12, (.5, .42), (.5, .38))),
    dict(t0=62.62, t1=67.35, build=s_lands, label='gem', cam=(1.0, 1.15, (.4, .5), (.6, .5))),
    dict(t0=67.35, t1=70.05, build=s_lands2, label='gem', cam=(1.0, 1.12, (.5, .5), (.5, .5))),
    dict(t0=70.05, t1=75.95, build=s_lesson, label='gem', cam=(1.0, 1.15, (.5, .42), (.5, .36))),
    dict(t0=75.95, t1=DUR, build=s_end, label='gem', cam=(1.0, 1.1, (.5, .42), (.5, .4))),
]
SUPERS = [(10.1, 12.6, 'Eisenach, Mai 1521'), (21.25, 22.7, '„Junker Jörg"'), (45.05, 46.7, '11 Wochen'), (54.9, 58.5, 'September 1522')]
TAGS = [(5.9, 8.6, 'ABER WARTE …', 1490, GOLD), (29.9, 35.0, 'SCHREIB: JA ODER NEIN', 1490, GOLD), (70.1, 75.8, 'MERK DIR', 330, GOLD), (76.0, DUR, '+ FOLG MIR', 1490, GOLD)]
FLASH = [(4.75, 'white'), (5.88, 'black'), (10.04, 'black'), (21.19, 'white'), (45.0, 'white'), (54.86, 'white'), (70.05, 'black')]

def _motif(t, notes, step=.55): return [(t + i * step, n) for i, n in enumerate(notes)]
MUSIC = dict(
    pads=[(0, 6.2, ['D2', 'A2', 'D3', 'F3'], .10), (6.0, 22.9, ['Bb1', 'F2', 'D3', 'F3'], .08), (22.7, 35.0, ['G1', 'D2', 'Bb2', 'C4'], .07),
          (34.8, 54.9, ['D2', 'A2', 'F3', 'A3'], .08), (54.7, 70.2, ['F2', 'C3', 'F3', 'A3'], .09), (70.0, DUR, ['Bb1', 'F2', 'D3', 'F3', 'A3'], .09)],
    booms=[0.0, 4.75, 21.19, 45.0, 70.1],
    whoosh=[3.02, 5.88, 10.04, 15.98, 37.28, 54.86, 62.62],
    pulse=[(35.0, 54.6, .8)],
    notes=_motif(10.1, ['D4', 'F4', 'A4', 'G4']) + _motif(22.8, ['A3', 'D4', 'E4', 'F4']) + _motif(35.0, ['D4', 'F4', 'A4', 'D5'], .4) +
          _motif(55.0, ['F4', 'A4', 'C5']) + _motif(62.8, ['A3', 'D4', 'F4', 'E4', 'D4'], .7) + _motif(70.4, ['F4', 'A4', 'C5', 'D5'], .8),
    stings=[(79.7, ['D4', 'A4', 'D5', 'F#5'])],
)
