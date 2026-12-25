# Martin Luther — Akt 1 (12:00). Realistic: old colour paintings + engravings (public domain). Accent = gold.
import sys, os; sys.path.insert(0, '/home/user/videos/mara')
from engine import *
IMG = '/home/user/videos/luther-img/'
DUR = 82.1
KEYWORDS = ['Beschützer', 'entführt.', 'Martin', 'Luther.', 'Worms.', 'Karl', 'Widerruf.', 'Nein.', 'töten,', 'Ja', 'Nein!', 'Reiter', 'verschwunden.', 'tot.', 'tot?', 'Dürer', 'Friedrich', 'Weise,', 'falscher', 'Überfall,', 'Rettung', 'Sprache', 'heute', 'Abend.']
HOOK = (0.0, 3.02, 'Dieser Mann wurde von seinem eigenen Beschützer entführt.')

COBURG = 'Lucas_Cranach_d.Ä._-_Martin_Luther,_1528_(Veste_Coburg).jpg'
def has(*n): return any(os.path.exists(IMG + x) for x in n)
def P(*names):
    for n in names:
        if os.path.exists(IMG + n): return IMG + n
    return IMG + COBURG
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

ENTF = ('Pantheon_der_Deutschen_Luthers_Entführung.jpg', 'Die_Gartenlaube_(1881)_b_012.jpg')
WORMS = ('Reichstag_zu_Worms_1521.jpg', 'Luther-in-Worms-auf-Rt.jpg')
KARL = ('Martin_Luther_vor_Karl_V_und_Dr._Eck_auf_dem_Reichstag_zu_Worms.jpeg', 'Luther-in-Worms-auf-Rt.jpg')
CRANACH2 = ("Martin_Luther_(1483-1546)_par_Lucas_Cranach_l'Ancien.jpg", COBURG)
FOREST = ('Herbstmorgen_an_der_wartburg-Friedrich_Preller_d.J.jpg', 'Barend_Cornelis_Koekkoek_Die_Wartburg_bei_Eisenach.jpg', 'Carl_Hummel_Wartburg_1858.jpg')
WARTBURG = ('Barend_Cornelis_Koekkoek_Die_Wartburg_bei_Eisenach.jpg', 'Carl_Hummel_Wartburg_1858.jpg', 'Herbstmorgen_an_der_wartburg-Friedrich_Preller_d.J.jpg')

def s_hook(): return col(COBURG, (0, 0, 1, 1))
def s_name(): return col('cr_65.jpg', (0, 0, 1, 1))
def s_title(): return col(COBURG, (.05, 0, .95, .9), dark=.42, blur=2)
def s_entf_tease(): return sep(ENTF, (.15, .1, .85, .9)) if has(*ENTF) else col('cr_45.jpg', (.5, .3, .92, .9))
def s_bull(): return col(('Carl_Schlesinger_-_Martin_Luther_verbrennt_die_päpstliche_Bulle_(1852).jpg',)) if has('Carl_Schlesinger_-_Martin_Luther_verbrennt_die_päpstliche_Bulle_(1852).jpg') else sep('cr_177.jpg', (0, 0, 1, .82))
def s_worms(): return col(WORMS) if has(WORMS[0]) else col(KARL, (0, 0, .6, 1))
def s_monk(): return col('cr_170.jpg', (0, 0, 1, 1))
def s_karl_luther(): return col(KARL, (.3, 0, 1, 1))
def s_titian(): return col('cr_160.jpg', (0, 0, 1, 1))
def s_werner(): return col(('Anton_von_Werner_Luther_vor_dem_Reichstag_zu_Worms_Entwurf_1870.jpg',) + KARL, (.2, 0, .8, 1))
def s_widerruf(): return col(('Luther_(Wislicenus).jpg', 'cr_24.jpg'), (.15, .05, .85, .65))
def s_buecher(): return col('Luther-in-Worms-auf-Rt.jpg', (.15, 0, .85, 1))
def s_nein(): return col(('Schwerdgeburth_Luther_Worms_(1853).jpg', 'cr_32.jpg'), (0, 0, 1, .85))
def s_edikt(): return sep('Wormser_Edikt.jpg', mode='frame') if has('Wormser_Edikt.jpg') else sep('cr_177.jpg', mode='frame')
def s_danger(): return col(KARL, (0, .3, .5, 1), dark=.85)
def s_question(): return col('cr_65.jpg', (.05, .1, .95, .9))
def s_question2(): return col('cr_24.jpg', (.1, .1, .9, .75))
def s_travel(): return col('cr_81.jpg', (0, 0, .4, .75))
def s_forest(): return sep('du_34.jpg', (0, 0, .6, 1))
def s_riders(): return sep(ENTF, (.05, .05, .75, .95)) if has(*ENTF) else col('cr_45.jpg', (.4, .48, .82, 1))
def s_drag(): return sep(ENTF, (.3, .15, .8, .8)) if has(*ENTF) else col('cr_45.jpg', (.6, .55, 1, 1))
def s_gone(): return ImageEnhance.Brightness(sep('du_34.jpg', (.4, 0, 1, 1))).enhance(.55)
def s_dead(): return col('cr_21.jpg', (0, 0, 1, .8), dark=.55, warmth=.05)
DUERER = 'Albrecht_Dürer_-_1500_self-portrait_(High_resolution_and_detail).jpg'
def s_durer(): return col(DUERER, (.05, .02, .95, .85)) if has(DUERER) else col('du_362.jpg', (.15, 0, .75, 1))
def s_durer2(): return col(DUERER, (.22, .12, .78, .5), dark=.8) if has(DUERER) else col('du_362.jpg', (.4, 0, .95, 1), dark=.55, blur=2)
def s_no_robbers(): return sep(ENTF, (.4, .05, 1, 1)) if has(*ENTF) else col('cr_81.jpg', (.36, .28, .6, .7))
def s_friedrich(): return col('cr_159.jpg', (0, 0, 1, 1))
def s_fake(): return sep('du_477.jpg', (0, 0, 1, .75))
def s_lesson(): return col(COBURG, (.1, .05, .9, .95), warmth=.18)
def s_where(): return col(WARTBURG, dark=.38, blur=3) if has(*WARTBURG) else col('cr_86.jpg', (.35, 0, .65, .5), dark=.4, blur=3)
def s_translate(): return col(('Eugene_Siberdt_-_Martin_Luther_Translating_the_Bible,_Wartburg_Castle,_1521.jpg', 'Hugo_Vogel_Luther_Wartburg.jpg', 'cr_24.jpg'))
def s_tonight(): return col(('Hugo_Vogel_Luther_Wartburg.jpg', 'cr_170.jpg'), dark=.85)
def s_end(): return col('cr_32.jpg', (0, 0, 1, 1), dark=.9)

C = (.5, .5)
LBL_ENTF = 'stich' if has(*ENTF) else 'gem'
LBL_DU = 'gem' if has(DUERER) else 'gem'
SHOTS = [
    dict(t0=0.00, t1=3.02, build=s_hook, label='gem', cam=(1.0, 1.08, (.5, .40), (.5, .38))),
    dict(t0=3.02, t1=4.75, build=s_name, label='gem', cam=(1.0, 1.1, (.5, .45), (.5, .42))),
    dict(t0=4.75, t1=6.00, build=s_title, title=('MARTIN LUTHER', 'Der falsche Überfall'), nosub=True, cam=(1.05, 1.12, (.5, .42), (.5, .42))),
    dict(t0=6.00, t1=7.10, build=s_entf_tease, label=LBL_ENTF, cam=(1.2, 1.35, (.5, .5), (.5, .48))),
    dict(t0=7.10, t1=10.10, build=s_bull, label=('gem' if has('Carl_Schlesinger_-_Martin_Luther_verbrennt_die_päpstliche_Bulle_(1852).jpg') else 'stich'), cam=(1.0, 1.12, (.45, .5), (.55, .5))),
    dict(t0=10.10, t1=13.70, build=s_worms, label='gem', cam=(1.0, 1.15, (.4, .5), (.6, .5))),
    dict(t0=13.70, t1=15.20, build=s_monk, label='gem', cam=(1.0, 1.1, (.5, .4), (.5, .38))),
    dict(t0=15.20, t1=16.75, build=s_karl_luther, label='gem', cam=(1.0, 1.12, (.5, .5), (.5, .45))),
    dict(t0=16.75, t1=18.90, build=s_titian, label='gem', cam=(1.05, 1.18, (.5, .4), (.5, .36))),
    dict(t0=18.90, t1=21.60, build=s_werner, label='gem', cam=(1.0, 1.12, (.5, .5), (.5, .46))),
    dict(t0=21.60, t1=22.80, build=s_widerruf, label='gem', cam=(1.15, 1.3, (.5, .4), (.5, .38))),
    dict(t0=22.80, t1=25.30, build=s_buecher, label='gem', cam=(1.0, 1.12, (.5, .5), (.5, .45))),
    dict(t0=25.30, t1=26.75, build=s_nein, label='gem', cam=(1.0, 1.1, (.5, .42), (.5, .4))),
    dict(t0=26.75, t1=29.00, build=s_edikt, label='stich', cam=(1.0, 1.12, C, (.5, .46))),
    dict(t0=29.00, t1=31.90, build=s_danger, label='gem', cam=(1.0, 1.14, (.5, .5), (.5, .45))),
    dict(t0=31.90, t1=35.40, build=s_question, label='gem', cam=(1.0, 1.12, (.5, .45), (.5, .4))),
    dict(t0=35.40, t1=38.05, build=s_question2, label='gem', cam=(1.05, 1.15, (.5, .45), (.5, .42))),
    dict(t0=38.05, t1=39.70, build=s_travel, label=LBL_ENTF, cam=(1.0, 1.1, (.4, .5), (.55, .5))),
    dict(t0=39.70, t1=42.40, build=s_forest, label='stich', cam=(1.0, 1.15, (.45, .5), (.55, .5))),
    dict(t0=42.40, t1=45.10, build=s_riders, label=LBL_ENTF, cam=(1.0, 1.2, (.5, .5), (.5, .45))),
    dict(t0=45.10, t1=47.00, build=s_drag, label=LBL_ENTF, cam=(1.15, 1.3, (.5, .5), (.52, .48))),
    dict(t0=47.00, t1=49.60, build=s_gone, label='stich', cam=(1.0, 1.12, (.5, .5), (.5, .5))),
    dict(t0=49.60, t1=52.00, build=s_dead, label='gem', cam=(1.0, 1.12, (.5, .5), (.5, .45))),
    dict(t0=52.00, t1=55.35, build=s_durer, label='gem', cam=(1.0, 1.12, (.5, .42), (.5, .38))),
    dict(t0=55.35, t1=57.55, build=s_durer2, label='gem', cam=(1.08, 1.2, (.5, .45), (.5, .45))),
    dict(t0=57.55, t1=60.45, build=s_no_robbers, label=LBL_ENTF, cam=(1.0, 1.14, (.5, .5), (.45, .48))),
    dict(t0=60.45, t1=64.05, build=s_friedrich, label='gem', cam=(1.0, 1.12, (.5, .42), (.5, .38))),
    dict(t0=64.05, t1=66.62, build=s_fake, label='stich', cam=(1.0, 1.14, (.5, .45), (.5, .42))),
    dict(t0=66.62, t1=71.62, build=s_lesson, label='gem', cam=(1.0, 1.15, (.5, .42), (.5, .36))),
    dict(t0=71.62, t1=73.40, build=s_where, label='gem', cam=(1.0, 1.1, C, C)),
    dict(t0=73.40, t1=77.45, build=s_translate, label='gem', cam=(1.0, 1.14, (.5, .5), (.5, .45))),
    dict(t0=77.45, t1=79.50, build=s_tonight, label='gem', cam=(1.0, 1.1, (.5, .5), (.5, .48))),
    dict(t0=79.50, t1=DUR, build=s_end, label='gem', cam=(1.0, 1.1, (.5, .42), (.5, .4))),
]
SUPERS = [(10.2, 13.6, 'Worms, April 1521'), (16.85, 18.9, 'Kaiser Karl V.'), (39.8, 42.3, '4. Mai 1521'), (52.1, 55.2, 'Albrecht Dürer'), (55.4, 57.5, '„O Gott, ist Luther tot?“'), (60.5, 64.0, 'Friedrich der Weise')]
TAGS = [(6.0, 8.6, 'ABER WARTE …', 1490, GOLD), (32.0, 37.9, 'SCHREIB: JA ODER NEIN', 1490, GOLD), (66.7, 71.5, 'MERK DIR', 330, GOLD), (79.55, DUR, '+ FOLG MIR', 1490, GOLD)]
FLASH = [(4.75, 'white'), (6.00, 'black'), (21.60, 'white'), (25.30, 'white'), (45.10, 'white'), (47.00, 'black'), (57.55, 'black'), (71.62, 'black')]

def _motif(t, notes, step=.55): return [(t + i * step, n) for i, n in enumerate(notes)]
MUSIC = dict(
    pads=[(0, 6.2, ['D2', 'A2', 'D3', 'F3'], .10), (6.0, 26.9, ['D2', 'A2', 'F3', 'A3'], .08), (26.7, 47.2, ['Bb1', 'F2', 'D3', 'F3'], .08),
          (47.0, 57.7, ['G1', 'D2', 'Bb2', 'C4'], .07), (57.5, 66.8, ['D2', 'A2', 'D3', 'F3'], .09), (66.6, DUR, ['Bb1', 'F2', 'D3', 'F3', 'A3'], .09)],
    booms=[0.0, 4.75, 25.30, 45.10, 66.70],
    whoosh=[3.02, 6.00, 10.10, 21.60, 42.40, 47.00, 57.55, 71.62],
    pulse=[(6.1, 26.6, .8), (38.1, 46.9, 1.0)],
    notes=_motif(10.2, ['D4', 'F4', 'A4', 'G4']) + _motif(16.9, ['A3', 'D4', 'E4', 'F4']) + _motif(29.1, ['D4', 'C4', 'A3']) + _motif(39.8, ['D4', 'F4', 'A4', 'D5'], .4) +
          _motif(52.1, ['A3', 'D4', 'F4', 'E4', 'D4'], .7) + _motif(60.5, ['F4', 'A4', 'C5']) + _motif(67.0, ['F4', 'A4', 'C5', 'D5'], .8),
    stings=[(81.2, ['D4', 'A4', 'D5', 'F#5'])],
)
