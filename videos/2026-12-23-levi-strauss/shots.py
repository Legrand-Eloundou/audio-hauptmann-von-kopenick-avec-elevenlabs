# Levi Strauss — Akt 1 (12:00). MARA-style: sepia silhouettes + archive photos, accent = denim blue.
import sys; sys.path.insert(0, '/home/user/videos/mara')
from engine import *
IMG = '/home/user/videos/levi-img/'
DUR = 82.6
KEYWORDS = ['Franken', 'Namen', 'Idee', 'Buttenheim,', 'Jude', 'Amerika.', 'Goldrausch.', 'Levi.', 'Davis.', 'Kupfernieten', 'Patent', 'Geld.', 'Ja', 'Nein!', 'Brief', 'stehlen.', 'groß', 'heute', 'Abend.']

GY = 1900   # ground line in scene coords

def s_jeans_close():
    img = dark_bg(); img = spotlight(img, SW / 2, -100, 1500, 200, 1300, .45)
    s = Sil(); jeans(s, SW / 2, 330, 1900); return s.onto(img)

def s_leaving():
    img = glow_bg(.5, .52, .8, (242, 200, 130), (70, 36, 16))
    s = Sil(); village(s, 1560, seed=5, lit=True, scale=.8)
    hills(s, 1640, 60, seed=1)
    person(s, 700, 2050, 700, 'man', f=1, pose='walk', hat='cap', bag=True, t=.3)
    return s.onto(img)

def s_storm():
    img = glow_bg(.6, .3, .7, (214, 196, 160), (40, 34, 30), (10, 8, 6))
    s = Sil(); ship(s, SW * .5, 1500, 900, tilt=40)
    waves(s, 1560, 70, seed=2)
    return s.onto(img)

def s_levi_photo(): return archive(IMG + 'Levi_Strauss.jpg', 'frame')
def s_davis_photo(): return archive(IMG + 'Jacob_W._Davis.jpg', 'frame')

def s_crowd_jeans():
    img = glow_bg(.5, .45, .85, (238, 214, 168), (60, 40, 22))
    s = Sil()
    import random; rnd = random.Random(3)
    for row, (gy, h) in enumerate(((1700, 520), (1950, 680), (2250, 900))):
        for k in range(6 - row):
            x = rnd.uniform(60, SW - 60)
            person(s, x, gy, h, 'man' if rnd.random() < .6 else 'woman', f=rnd.choice((1, -1)), pose='walk', legs=DENIM, t=rnd.random() * 3)
    return s.onto(img)

def s_title(): return ImageEnhance.Brightness(archive(IMG + 'Levi_Strauss.jpg', 'full')).enhance(.42).filter(ImageFilter.GaussianBlur(1.5))

def s_stool():
    img = dark_bg(); img = spotlight(img, SW / 2, -100, 1950, 160, 900, .55)
    s = Sil(); stool(s, SW / 2, 1950, 360); return s.onto(img)

def s_mystery_tailor():
    img = dark_bg(); img = doorway(img, SW / 2, 700, 560, 1260)
    img = img.filter(ImageFilter.GaussianBlur(3))
    s = Sil(); person(s, SW / 2, 1960, 1080, 'man', f=-1, pose='stand', hat='bowler')
    scissors(s, SW / 2 + 190, 1420, 160)
    return s.onto(img)

def s_buttenheim():
    img = glow_bg(.55, .35, .8, (240, 204, 140), (64, 36, 18))
    s = Sil(); hills(s, 1500, 140, seed=4, step=1.6); village(s, 1820, seed=9, lit=True, scale=1.0)
    s.ink(); s.rect(0, 1820, SW, SH)
    return s.onto(img)

def s_loeb():
    img = glow_bg(.5, .4, .8, (236, 200, 138), (60, 34, 16))
    s = Sil(); village(s, 1700, seed=11, lit=True, scale=.55, church=True); s.rect(0, 1700, SW, SH)
    person(s, SW * .5, 2240, 1250, 'boy', f=1, pose='stand', hat='cap')
    return s.onto(img)

def s_grave():
    img = glow_bg(.5, .4, .75, (196, 182, 160), (40, 34, 28), (8, 6, 5))
    s = Sil(); s.ink(); s.rect(0, 1850, SW, SH)
    # Jewish headstone with small stones on top
    x = SW / 2; s.poly([(x - 260, 1850), (x - 260, 1160), (x - 200, 1080), (x, 1040), (x + 200, 1080), (x + 260, 1160), (x + 260, 1850)])
    for dx in (-90, 0, 80): s.ell(x + dx - 34, 1010, x + dx + 34, 1052)
    s.color((90, 70, 50)); [s.line([(x - 170, y), (x + 170, y)], 10) for y in (1250, 1320, 1390)]
    return s.onto(img)

def s_gate():
    img = glow_bg(.5, .42, .7, (226, 196, 150), (48, 32, 18), (8, 6, 4))
    s = Sil(); s.ink(); s.rect(0, 1900, SW, SH)
    s.rect(120, 380, SW - 120, 470); s.rect(120, 1820, SW - 120, 1900)          # gate frame
    for i in range(11): s.rect(150 + i * 100, 470, 182 + i * 100, 1820)          # iron bars, light between
    for i in range(11): s.poly([(150 + i * 100, 470), (166 + i * 100, 400), (182 + i * 100, 470)])
    s.circ(SW / 2, 1100, 46)
    person(s, SW / 2 - 40, 2150, 760, 'boy', f=1, pose='stand', hat='cap', bag=True)
    return s.onto(img)

def s_ship_family():
    img = glow_bg(.62, .32, .8, (246, 196, 120), (78, 40, 18))
    s = Sil(); waves(s, 1950, 26, seed=6)
    s.ink(); s.poly([(-40, 1720), (SW + 40, 1700), (SW + 40, 1980), (-40, 1990)])         # deck
    s.line([(-40, 1560), (SW + 40, 1545)], 14)                                               # railing
    for i in range(12): s.line([(i * 120, 1560 - i * 1.2), (i * 120, 1720)], 8)
    s.line([(980, 1720), (1010, 160)], 22)
    s.poly([(1010, 260), (1010, 1000), (620, 960), (700, 300)])
    person(s, 380, 1730, 760, 'woman', f=1, hat='bonnet')
    person(s, 560, 1730, 640, 'girl', f=1)
    person(s, 700, 1730, 720, 'girl', f=1)
    person(s, 860, 1730, 820, 'boy', f=1, hat='cap', pose='point')
    return s.onto(img)

def s_sf_harbour():
    img = glow_bg(.5, .3, .8, (242, 206, 150), (70, 42, 22))
    s = Sil(); hills(s, 1350, 260, seed=7, step=1.3)
    import random; rnd = random.Random(8)
    for i in range(26):
        x = rnd.uniform(0, SW); y = rnd.uniform(1300, 1560)
        s.rect(x, y - 70, x + 90, y); s.poly([(x - 8, y - 70), (x + 45, y - 110), (x + 98, y - 70)])
    s.rect(0, 1560, SW, SH)
    mast_forest(s, 1900, 16, seed=3)
    return s.onto(img)

def s_miners_photo(): return archive(IMG + 'California_gold_miners_with_long_tom.jpg', 'full')
def s_store():
    img = glow_bg(.5, .5, .85, (236, 206, 150), (58, 36, 18))
    s = Sil(); s.ink()
    s.rect(120, 640, 1176, 1950)                                       # storefront
    s.color(PAPER); s.rect(190, 720, 1106, 930)                        # sign
    s.color((255, 206, 120)); s.rect(260, 1100, 600, 1700); s.rect(700, 1100, 1040, 1700)   # lit windows
    s.ink(); [s.line([(430, 1100), (430, 1700)], 10), s.line([(870, 1100), (870, 1700)], 10), s.line([(260, 1400), (600, 1400)], 10), s.line([(700, 1400), (1040, 1400)], 10)]
    s.rect(0, 1950, SW, SH)
    person(s, 980, 2250, 860, 'man', f=-1, hat='top')
    img = s.onto(img)
    d = ImageDraw.Draw(img); f = font(F_SERIF_B, 92)
    tw = d.textlength('LEVI STRAUSS', font=f); d.text((SW / 2 - tw / 2, 770), 'LEVI STRAUSS', font=f, fill=INK)
    f2 = font(F_SERIF_I, 52); tw = d.textlength('Dry Goods · San Francisco', font=f2); d.text((SW / 2 - tw / 2, 870), 'Dry Goods · San Francisco', font=f2, fill=(70, 50, 30))
    return img

def s_fabric():
    img = glow_bg(.5, .42, .8, (234, 204, 150), (58, 36, 18))
    s = Sil(); s.ink()
    for row in range(4):
        fabric_bolts(s, 90, 520 + row * 260, 6, 190, accent=None)
        s.rect(60, 520 + row * 260 + 175, SW - 60, 520 + row * 260 + 195)
    table(s, SW / 2, 1660, 1100)
    person(s, 380, 2250, 900, 'man', f=1, pose='hold', hat='top')
    person(s, 930, 2250, 880, 'man', f=-1, pose='stand', hat='bowler')
    return s.onto(img)

def s_second_man():
    img = dark_bg(); img = spotlight(img, SW / 2, -100, 1950, 160, 900, .55)
    s = Sil(); stool(s, SW / 2 - 260, 1950, 300)
    person(s, SW / 2 + 160, 1960, 1050, 'man', f=-1, pose='stand', hat='bowler')
    return s.onto(img)

def s_tailor_shop():
    img = glow_bg(.35, .4, .8, (236, 206, 150), (58, 36, 18))
    s = Sil(); s.ink()
    s.rect(80, 300, 520, 1200, fill=0)
    for i in range(4):                                              # coats on rail
        x = 640 + i * 150; s.line([(x, 520), (x, 560)], 6); s.poly([(x - 60, 560), (x + 60, 560), (x + 70, 980), (x - 70, 980)])
    s.line([(560, 520), (1240, 520)], 12)
    table(s, SW / 2, 1560, 1150)
    s.color(DENIM); s.rect(300, 1500, 820, 1556)                    # cloth on table
    s.ink(); scissors(s, 900, 1490, 120)
    person(s, 560, 2250, 1000, 'man', f=1, pose='write', hat='bowler')
    return s.onto(img)

def s_crate():
    img = glow_bg(.5, .45, .8, (232, 200, 146), (58, 36, 18))
    s = Sil(); s.ink(); s.rect(0, 1900, SW, SH)
    s.rect(220, 1150, 1080, 1900)                                   # crate
    s.color((70, 48, 28)); [s.line([(220, y), (1080, y)], 12) for y in (1300, 1500, 1700)]
    s.color(DENIM); fabric_bolts(s, 260, 920, 4, 220, accent=DENIM)
    img = s.onto(img)
    d = ImageDraw.Draw(img); f = font(F_SERIF_B, 70)
    for i, line in enumerate(('LEVI STRAUSS & CO.', 'SAN FRANCISCO')):
        tw = d.textlength(line, font=f); d.text((SW / 2 - tw / 2, 1600 + i * 110), line, font=f, fill=(226, 206, 170))
    return img

def s_woman_door():
    img = dark_bg(); img = doorway(img, SW / 2, 620, 600, 1320, (255, 230, 176)).filter(ImageFilter.GaussianBlur(2))
    s = Sil(); person(s, SW / 2, 1960, 1120, 'woman', f=-1, hat='bonnet'); return s.onto(img)

def s_woman_davis():
    img = glow_bg(.5, .4, .8, (238, 208, 156), (58, 36, 18))
    s = Sil(); s.ink(); s.rect(0, 2000, SW, SH)
    person(s, 330, 2000, 1040, 'woman', f=1, pose='hold', hat='bonnet')
    person(s, 980, 2000, 1060, 'man', f=-1, pose='stand', hat='bowler')
    jeans(s, 560, 1180, 520, rivets=False, tear=True)
    return s.onto(img)

def s_rivets():
    img = dark_bg(); img = spotlight(img, SW / 2, -100, 1500, 220, 1200, .5)
    s = Sil(); jeans(s, SW / 2 - 120, 150, 3400)
    s.ink(); s.poly([(1080, 980), (1200, 860), (1240, 900), (1120, 1020)]); s.rect(1150, 860, 1260, 960)   # hammer head
    s.line([(1180, 900), (1290, 1240)], 30)
    return s.onto(img)

def s_pull():
    img = glow_bg(.5, .42, .8, (236, 204, 150), (58, 36, 18))
    s = Sil(); s.ink(); s.rect(0, 2000, SW, SH)
    person(s, SW / 2, 2000, 1250, 'man', f=1, pose='pull', hat='wide', legs=DENIM)
    return s.onto(img)

def s_queue():
    img = glow_bg(.72, .4, .8, (240, 208, 150), (62, 38, 18))
    s = Sil(); s.ink(); s.rect(0, 1900, SW, SH)
    s.rect(900, 700, 1300, 1900); s.color((255, 214, 130)); s.rect(960, 1000, 1180, 1900); s.ink()
    for i, h in enumerate((820, 780, 860, 800, 840, 760)):
        person(s, 820 - i * 150, 1900 + i * 30, h + i * 40, 'man', f=1, pose='stand', hat=('wide', 'cap', 'bowler')[i % 3], legs=DENIM if i == 0 else None)
    return s.onto(img)

def s_copycats():
    img = dark_bg(); d = ImageDraw.Draw(img)
    d.rectangle([250, 600, 1046, 1500], fill=(232, 200, 140))
    img = img.filter(ImageFilter.GaussianBlur(2))
    s = Sil(); s.ink(); [s.line([(250 + i * 265, 600), (250 + i * 265, 1500)], 16) for i in range(4)]; s.line([(250, 1050), (1046, 1050)], 16)
    for x, h, ff, hat in ((420, 1500, 1, 'bowler'), (700, 1650, -1, 'wide'), (950, 1450, -1, 'cap')):
        person(s, x, 1500 + h * .5, h, 'man', f=ff, hat=hat)
    s.ink(); s.rect(0, 1500, SW, SH)
    return s.onto(img)

def s_patent(): return archive(IMG + 'Copy_of_Figure_from_Patent.jpg', 'frame')

def s_davis_doubt():
    img = dark_bg(); img = spotlight(img, SW / 2, -100, 1950, 160, 900, .6)
    s = Sil(); stool(s, SW / 2, 1950, 330)
    person(s, SW / 2, 1950, 1220, 'man', f=1, pose='despair', hat='bowler')
    return s.onto(img)

def s_writing():
    img = dark_bg()
    img = spotlight(img, 860, 1150, 1700, 60, 900, .55, (255, 200, 120))
    s = Sil(); table(s, SW / 2 + 80, 1600, 1100, 400)
    s.color(PAPER); s.poly([(560, 1600), (860, 1600), (900, 1560), (620, 1560)])
    candle(s, 1050, 1590)
    s.ink(); s.rect(180, 1500, 230, 2200); s.rect(180, 1860, 470, 1900); s.rect(430, 1880, 470, 2200)   # chair
    person(s, 330, 2200, 1150, 'man', f=1, pose='write', hat=None)
    s.ink(); s.line([(700, 1580), (780, 1420)], 7)   # quill
    return s.onto(img)

def s_levi_reads():
    img = glow_bg(.75, .35, .6, (238, 214, 172), (40, 26, 14), (8, 5, 3))
    s = Sil(); s.ink(); s.rect(0, 1950, SW, SH)
    s.rect(820, 400, 1250, 1300, fill=0)                         # window (cut out = light)
    person(s, 620, 1950, 1200, 'man', f=1, pose='hold', hat=None)
    letter(s, 850, 1160, 200, text_lines=5)
    return s.onto(img)

def s_lesson():
    img = dark_bg(); img = spotlight(img, SW / 2, -100, 1900, 160, 1000, .6)
    s = Sil(); s.ink(); s.rect(SW / 2 - 20, 1300, SW / 2 + 20, 1900); s.ell(SW / 2 - 200, 1870, SW / 2 + 200, 1930)
    jeans(s, SW / 2, 560, 900)
    return s.onto(img)

def s_end():
    img = glow_bg(.5, .3, .7, (214, 190, 150), (36, 24, 14), (6, 4, 3))
    s = Sil(); s.ink(); s.poly([(0, 1900), (SW, 1900), (SW, SH), (0, SH)])
    s.poly([(SW / 2 - 40, 1900), (SW / 2 + 40, 1900), (SW / 2 + 600, SH), (SW / 2 - 600, SH)], fill=0)
    s.color((90, 70, 48)); s.poly([(SW / 2 - 40, 1900), (SW / 2 + 40, 1900), (SW / 2 + 600, SH), (SW / 2 - 600, SH)])
    person(s, SW / 2, 2150, 950, 'man', f=1, pose='hold', hat='top', legs=DENIM)
    letter(s, SW / 2 + 150, 1500, 150, text_lines=4)
    return s.onto(img)

C = (.5, .5)
SHOTS = [
    dict(t0=0.00, t1=0.55, build=s_jeans_close, cam=(1.0, 1.12, (.5, .45), (.5, .42))),
    dict(t0=0.55, t1=1.10, build=s_leaving, cam=(1.1, 1.25, (.5, .62), (.55, .62))),
    dict(t0=1.10, t1=1.75, build=s_storm, cam=(1.15, 1.3, (.48, .58), (.52, .6))),
    dict(t0=1.75, t1=2.90, build=s_levi_photo, label='foto', cam=(1.0, 1.12, C, (.5, .46))),
    dict(t0=2.90, t1=4.10, build=s_crowd_jeans, cam=(1.0, 1.15, (.5, .6), (.5, .62))),
    dict(t0=4.10, t1=5.25, build=s_title, title=('LEVI STRAUSS', 'Die Idee'), nosub=True, cam=(1.05, 1.12, (.5, .42), (.5, .42))),
    dict(t0=5.25, t1=6.40, build=s_stool, cam=(1.0, 1.08, (.5, .6), (.5, .62))),
    dict(t0=6.40, t1=8.60, build=s_mystery_tailor, cam=(1.0, 1.15, (.5, .55), (.5, .52))),
    dict(t0=8.60, t1=11.50, build=s_buttenheim, cam=(1.0, 1.12, (.42, .55), (.58, .55))),
    dict(t0=11.50, t1=13.40, build=s_loeb, cam=(1.0, 1.15, (.5, .55), (.5, .5))),
    dict(t0=13.40, t1=14.90, build=s_grave, cam=(1.05, 1.15, (.5, .55), (.5, .55))),
    dict(t0=14.90, t1=17.95, build=s_gate, cam=(1.0, 1.15, (.5, .55), (.5, .62))),
    dict(t0=17.95, t1=21.45, build=s_ship_family, cam=(1.12, 1.0, (.42, .58), (.5, .55))),
    dict(t0=21.45, t1=23.95, build=s_sf_harbour, cam=(1.0, 1.12, (.4, .55), (.6, .55))),
    dict(t0=23.95, t1=25.45, build=s_miners_photo, label='foto', cam=(1.0, 1.1, (.45, .5), (.55, .5))),
    dict(t0=25.45, t1=27.20, build=s_store, cam=(1.0, 1.12, (.5, .45), (.5, .42))),
    dict(t0=27.20, t1=29.75, build=s_fabric, cam=(1.0, 1.1, (.5, .55), (.5, .58))),
    dict(t0=29.75, t1=31.80, build=s_second_man, cam=(1.0, 1.1, (.5, .6), (.52, .58))),
    dict(t0=31.80, t1=34.50, build=s_davis_photo, label='foto', cam=(1.0, 1.14, C, (.5, .46))),
    dict(t0=34.50, t1=36.00, build=s_tailor_shop, cam=(1.0, 1.1, (.45, .55), (.5, .55))),
    dict(t0=36.00, t1=38.15, build=s_crate, cam=(1.0, 1.12, (.5, .5), (.5, .52))),
    dict(t0=38.15, t1=40.25, build=s_woman_door, cam=(1.0, 1.12, (.5, .55), (.5, .52))),
    dict(t0=40.25, t1=44.60, build=s_woman_davis, cam=(1.0, 1.12, (.5, .55), (.48, .52))),
    dict(t0=44.60, t1=46.15, build=s_rivets, cam=(1.0, 1.2, (.5, .42), (.55, .4))),
    dict(t0=46.15, t1=47.35, build=s_pull, cam=(1.1, 1.2, (.5, .55), (.5, .55))),
    dict(t0=47.35, t1=50.85, build=s_queue, cam=(1.0, 1.12, (.4, .58), (.5, .58))),
    dict(t0=50.85, t1=52.85, build=s_copycats, cam=(1.0, 1.12, (.5, .5), (.5, .48))),
    dict(t0=52.85, t1=55.83, build=s_patent, label='foto', cam=(1.0, 1.1, C, (.5, .46))),
    dict(t0=55.83, t1=64.97, build=s_davis_doubt, cam=(1.0, 1.3, (.5, .62), (.52, .56))),
    dict(t0=64.97, t1=69.11, build=s_writing, cam=(1.0, 1.15, (.5, .62), (.56, .62))),
    dict(t0=69.11, t1=72.66, build=s_levi_reads, cam=(1.0, 1.15, (.55, .5), (.6, .48))),
    dict(t0=72.66, t1=76.70, build=s_lesson, cam=(1.0, 1.12, (.5, .45), (.5, .42))),
    dict(t0=76.70, t1=DUR, build=s_end, cam=(1.0, 1.12, (.5, .62), (.5, .6))),
]
SUPERS = [(8.75, 11.4, 'Buttenheim, 1847'), (11.6, 13.4, 'Löb Strauß, 18'), (21.5, 23.9, 'San Francisco, 1853'), (31.85, 34.4, 'Jacob Davis'), (34.6, 36.0, 'Reno, Nevada')]
TAGS = [(5.3, 7.9, 'ABER WARTE …', 1490, GOLD), (61.0, 64.9, 'SCHREIB: JA ODER NEIN', 1490, GOLD), (72.8, 76.6, 'MERK DIR', 330, GOLD), (78.4, DUR, '+ FOLG MIR', 1490, GOLD)]
FLASH = [(4.10, 'white'), (5.25, 'black'), (29.75, 'black'), (44.71, 'white'), (55.83, 'black'), (72.66, 'black')]

def _motif(t, notes, step=.55): return [(t + i * step, n) for i, n in enumerate(notes)]
MUSIC = dict(
    pads=[(0, 5.4, ['D2', 'A2', 'D3', 'F3'], .10), (5.2, 30.0, ['D2', 'A2', 'F3', 'A3'], .08), (29.6, 55.9, ['Bb1', 'F2', 'D3', 'F3'], .08),
          (55.6, 65.2, ['G1', 'D2', 'Bb2', 'C4'], .07), (64.8, 72.9, ['D2', 'A2', 'D3', 'F3'], .09), (72.6, DUR, ['Bb1', 'F2', 'D3', 'F3', 'A3'], .09)],
    booms=[4.10, 29.75, 44.71, 72.84],
    whoosh=[0.55, 1.10, 1.75, 2.90, 5.25, 21.45, 55.83, 64.97],
    pulse=[(5.4, 29.4, .8), (31.8, 55.6, .7)],
    notes=_motif(8.7, ['D4', 'F4', 'A4', 'G4']) + _motif(18.0, ['A3', 'D4', 'E4', 'F4']) + _motif(25.5, ['F4', 'A4', 'C5']) + _motif(38.2, ['D4', 'C4', 'A3']) +
          _motif(46.2, ['D4', 'F4', 'A4', 'D5'], .4) + _motif(65.2, ['A3', 'D4', 'F4', 'E4', 'D4'], .7) + _motif(73.6, ['F4', 'A4', 'C5', 'D5'], .8),
    stings=[(80.9, ['D4', 'A4', 'D5', 'F#5'])],
)
