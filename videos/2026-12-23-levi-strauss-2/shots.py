# Levi Strauss — Akt 2 (18:00). Same opening as Akt 1, then the story continues.
import sys, importlib.util, random; sys.path.insert(0, '/home/user/videos/mara')
from engine import *
_sp = importlib.util.spec_from_file_location('a1', '/home/user/videos/2026-12-23-levi-strauss/shots.py'); A1 = importlib.util.module_from_spec(_sp); _sp.loader.exec_module(A1)
IMG = A1.IMG
DUR = 82.8
KEYWORDS = ['Franken', 'Namen', 'stehlen', 'Brief.', 'Idee.', 'Kupfernieten,', 'Angebot:', 'Patent', 'Ja', 'Nein!', 'amtlich:', 'Waisenkinder', 'Stipendien', 'heute.', 'brennt.', 'zerstört.', 'wieder', 'Jeans.', 'teilt,', 'doppelt.', 'nächste.']

def s_shadow_levi():
    img = glow_bg(.3, .4, .7, (226, 196, 146), (40, 26, 14), (8, 5, 3))
    sh = Sil(); sh.color((70, 48, 30)); person(sh, 900, 2300, 2000, 'man', f=1, pose='hold'); sh.layers[0] = (sh.layers[0][0], (70, 48, 30))
    for k, (m, c) in enumerate(sh.layers): sh.layers[k] = (m.filter(ImageFilter.GaussianBlur(10)), (78, 54, 34))
    img = sh.onto(img)
    s = Sil(); s.ink(); s.rect(0, 2050, SW, SH)
    person(s, 420, 2050, 1150, 'man', f=1, pose='hold', hat=None)
    letter(s, 650, 1270, 190, text_lines=5)
    return s.onto(img)

def s_letter_close():
    img = dark_bg(); img = spotlight(img, SW / 2, -100, 1700, 200, 1300, .55, (255, 214, 150))
    s = Sil(); letter(s, SW / 2, 1150, 860, text_lines=0)
    s.color((70, 52, 36))
    rnd = random.Random(5)
    for i in range(9):
        y = 680 + i * 62; x0 = 300; x1 = 1000 - (i % 3) * 90
        pts = [(x, y + math.sin(x / 13 + i) * 6) for x in range(x0, x1, 9)]
        s.line(pts, 3.2, fill=255, round_=False)
    s.line([(700, 1560), (1000, 1600)], 3, fill=255); s.line([(330, 1650), (800, 1640)], 3, fill=255)
    jeans(s, SW / 2, 1300, 330)
    return s.onto(img)

def s_temptation():
    img = dark_bg(); img = spotlight(img, SW / 2, -100, 1900, 200, 1100, .55)
    s = Sil(); table(s, SW / 2, 1600, 1000, 400)
    jeans(s, SW / 2 - 60, 1080, 560, tear=False)
    s.ink(); taper(s, [(SW + 60, 500), (1000, 760), (860, 1000)], 120, 80); s.ell(800, 960, 900, 1060)    # reaching hand
    for k in range(4): taper(s, [(830 + k * 16, 1010), (800 + k * 14, 1080 + k * 6)], 22, 14)
    return s.onto(img)

def s_stool_letter():
    img = dark_bg(); img = spotlight(img, SW / 2, -100, 1950, 160, 900, .6)
    s = Sil(); stool(s, SW / 2, 1950, 360)
    s.color(PAPER); s.poly([(SW / 2 - 110, 1560), (SW / 2 + 90, 1550), (SW / 2 + 110, 1590), (SW / 2 - 90, 1600)])
    return s.onto(img)

def s_handshake(spot=False):
    img = dark_bg() if spot else glow_bg(.5, .42, .75, (240, 210, 156), (58, 36, 18))
    if spot: img = spotlight(img, SW / 2, -100, 1980, 180, 1100, .6)
    s = Sil(); s.ink(); s.rect(0, 1980, SW, SH)
    person(s, 380, 1980, 1150, 'man', f=1, pose='hold', hat='top')
    person(s, 920, 1980, 1100, 'man', f=-1, pose='hold', hat='bowler')
    s.ink()
    taper(s, [(470, 1080), (560, 1260), (650, 1240)], 66, 46); taper(s, [(830, 1090), (740, 1270), (655, 1245)], 64, 46)
    s.ell(610, 1205, 700, 1285)
    return s.onto(img)

def s_davis_arrives():
    img = glow_bg(.5, .35, .8, (246, 204, 140), (72, 40, 18))
    s = Sil(); hills(s, 1300, 240, seed=7, step=1.3)
    rnd = random.Random(8)
    for i in range(22):
        x = rnd.uniform(0, SW); y = rnd.uniform(1280, 1520); s.rect(x, y - 70, x + 90, y); s.poly([(x - 8, y - 70), (x + 45, y - 110), (x + 98, y - 70)])
    s.rect(0, 1520, SW, SH)
    s.color((92, 64, 40)); s.poly([(SW / 2 - 30, 1520), (SW / 2 + 30, 1520), (SW / 2 + 500, SH), (SW / 2 - 500, SH)])
    s.new(INK); person(s, SW / 2 + 60, 2280, 1150, 'man', f=-1, pose='walk', hat='bowler', bag=True, t=.4)
    return s.onto(img)

def s_worker(kind):
    img = glow_bg(.5, .42, .8, (242, 206, 150), (62, 38, 18))
    s = Sil()
    if kind == 'miner':
        hills(s, 1500, 220, seed=2); s.color((110, 84, 56)); s.poly([(0, 1900), (SW, 1840), (SW, 2000), (0, 2060)]); s.ink(); s.rect(0, 2000, SW, SH)
        person(s, 640, 2000, 1150, 'man', f=1, pose='hold', hat='wide', legs=DENIM)
        s.ink(); s.ell(760, 1340, 1000, 1400)                    # gold pan
    elif kind == 'cowboy':
        s.ink(); s.rect(0, 2000, SW, SH)
        for x in (150, 1100): s.rect(x, 900, x + 26, 2000)
        s.line([(150, 1150), (1126, 1150)], 16); s.line([(150, 1400), (1126, 1400)], 16)
        person(s, SW / 2, 2050, 1250, 'man', f=-1, pose='stand', hat='wide', legs=DENIM)
    else:
        s.ink(); s.rect(0, 2000, SW, SH)
        s.color((90, 66, 44)); [s.rect(80 + i * 160, 2010, 190 + i * 160, 2050) for i in range(8)]
        s.ink(); s.line([(0, 1990), (SW, 1990)], 16)
        person(s, SW / 2, 1990, 1200, 'man', f=1, pose='raise', hat='cap', legs=DENIM)
        s.ink(); taper(s, [(SW / 2 + 190, 650), (SW / 2 + 260, 1080)], 22, 22); s.rect(SW / 2 + 120, 600, SW / 2 + 290, 680)   # sledgehammer
    return s.onto(img)

def s_children():
    img = glow_bg(.5, .4, .8, (240, 210, 160), (62, 40, 20))
    s = Sil(); s.ink(); s.rect(0, 1950, SW, SH)
    s.color((52, 36, 22)); s.rect(200, 500, 1100, 1950); s.poly([(160, 520), (SW / 2, 260), (1140, 520)])
    s.color((255, 208, 120)); [s.rect(300 + (i % 4) * 200, 700 + (i // 4) * 330, 400 + (i % 4) * 200, 860 + (i // 4) * 330) for i in range(8)]
    s.new(INK)
    for i, (x, h, k) in enumerate(((330, 620, 'girl'), (520, 560, 'boy'), (720, 640, 'girl'), (920, 580, 'boy'))):
        person(s, x, 2060, h, k, f=1 if i % 2 else -1)
    s.line([(330, 1810), (520, 1800), (720, 1810), (920, 1800)], 14)
    return s.onto(img)

def s_university():
    img = glow_bg(.5, .35, .8, (242, 214, 166), (64, 42, 22))
    s = Sil(); s.ink(); s.rect(0, 1900, SW, SH)
    s.poly([(120, 700), (SW / 2, 420), (SW - 120, 700)]); s.rect(120, 700, SW - 120, 780)
    for i in range(6): s.rect(170 + i * 185, 780, 230 + i * 185, 1780)
    s.rect(100, 1780, SW - 100, 1900)
    for i, x in enumerate((300, 560, 820, 1050)):
        person(s, x, 2250, 820 + (i % 2) * 60, 'man' if i % 2 else 'woman', f=1 if i < 2 else -1, coat=False)
        s.ink(); r = (820 + (i % 2) * 60) * .072; hy = 2250 - (820 + (i % 2) * 60) + r
        s.poly([(x - r * 1.6, hy - r * .9), (x, hy - r * 1.4), (x + r * 1.6, hy - r * .9), (x, hy - r * .5)])   # mortarboard
    return s.onto(img)

def s_candle_out():
    img = dark_bg(); img = spotlight(img, SW / 2, 900, 1900, 50, 700, .4, (255, 200, 130))
    s = Sil(); candle(s, SW / 2, 1700, flame=False)
    s.color((120, 110, 100)); [s.circ(SW / 2 + math.sin(k * .7) * 30 * k / 6, 1560 - k * 70, 12 + k * 3) for k in range(10)]   # smoke
    return s.onto(img)

def _skyline(s, gy, seed=12, tilt=0.0):
    rnd = random.Random(seed); x = -30
    while x < SW + 30:
        w = rnd.uniform(110, 220); h = rnd.uniform(260, 700)
        dx = tilt * (h / 700) * 60
        s.poly([(x, gy), (x + w, gy), (x + w + dx, gy - h), (x + dx, gy - h)])
        x += w + rnd.uniform(0, 20)

def s_quake():
    img = glow_bg(.5, .35, .75, (214, 190, 150), (46, 32, 20), (8, 6, 4))
    s = Sil(); _skyline(s, 1700, tilt=1.0); s.rect(0, 1700, SW, SH)
    s.color((200, 170, 130)); s.line([(200, 1720), (380, 1820), (330, 1950), (520, 2080), (480, 2250)], 14, round_=False)
    s.line([(900, 1710), (820, 1860), (950, 1990), (880, 2200)], 10, round_=False)
    return s.onto(img)

def s_fire():
    img = glow_bg(.5, .55, .8, (255, 168, 70), (110, 38, 12), (20, 6, 2))
    s = Sil(); s.color((70, 40, 26)); [s.circ(200 + k * 140 + math.sin(k) * 60, 700 - (k % 3) * 120, 260) for k in range(8)]   # smoke
    s.ink(); _skyline(s, 1800, seed=13); s.rect(0, 1800, SW, SH)
    return s.onto(img)

def s_ruins():
    img = glow_bg(.5, .4, .75, (206, 180, 140), (44, 30, 18), (8, 6, 4))
    s = Sil(); s.ink(); s.rect(0, 1900, SW, SH)
    s.poly([(120, 1900), (120, 700), (300, 860), (420, 760), (520, 980), (700, 820), (820, 1060), (980, 900), (1160, 1100), (1160, 1900)])
    s.color((206, 180, 140)); [s.rect(220 + (i % 4) * 230, 1180 + (i // 4) * 300, 330 + (i % 4) * 230, 1360 + (i // 4) * 300) for i in range(8)]
    img = s.onto(img)
    d = ImageDraw.Draw(img); f = font(F_SERIF_B, 64); txt = 'LEVI STRAUSS & CO.'
    lay = Image.new('RGBA', (900, 120), (0, 0, 0, 0)); ImageDraw.Draw(lay).text((10, 10), txt, font=f, fill=(150, 126, 96, 255))
    img.paste(lay.rotate(-9, expand=True, resample=Image.BICUBIC), (250, 1700), lay.rotate(-9, expand=True, resample=Image.BICUBIC))
    return img

def s_rebuild():
    img = glow_bg(.5, .32, .8, (250, 214, 150), (80, 46, 20))
    s = Sil(); s.color((52, 36, 22)); s.rect(0, 1950, SW, SH)
    s.rect(150, 900, 1150, 1950); s.poly([(120, 920), (SW / 2, 640), (1180, 920)])
    s.color((255, 214, 130)); [s.rect(240 + (i % 4) * 230, 1080 + (i // 4) * 300, 340 + (i % 4) * 230, 1240 + (i // 4) * 300) for i in range(8)]
    s.color((52, 36, 22)); s.line([(1150, 1000), (1270, 600)], 14); s.line([(1270, 600), (1270, 1950)], 14)   # crane
    s.new(INK); person(s, 380, 2250, 760, 'man', f=1, pose='hold', hat='cap', legs=DENIM)
    person(s, 900, 2250, 760, 'man', f=-1, pose='hold', hat='cap', legs=DENIM)
    s.ink(); s.rect(440, 1700, 860, 1740)                     # beam carried together
    img = s.onto(img)
    d = ImageDraw.Draw(img); f = font(F_SERIF_B, 70); txt = 'LEVI STRAUSS & CO.'; tw = d.textlength(txt, font=f)
    d.text((SW / 2 - tw / 2, 960), txt, font=f, fill=(226, 196, 140))
    return img

def s_duo_end():
    img = glow_bg(.5, .3, .7, (232, 196, 140), (52, 30, 14), (8, 5, 3))
    s = Sil(); s.ink(); s.rect(0, 1900, SW, SH)
    s.color((90, 66, 44)); s.poly([(SW / 2 - 40, 1900), (SW / 2 + 40, 1900), (SW / 2 + 600, SH), (SW / 2 - 600, SH)])
    person(s, SW / 2 - 150, 2200, 900, 'man', f=1, pose='walk', hat='top', legs=DENIM, t=.2)
    person(s, SW / 2 + 150, 2200, 880, 'man', f=1, pose='walk', hat='bowler', legs=DENIM, t=1.0)
    return s.onto(img)


# --- MARA opening: rapid-fire montage 0–1.5 s (3 frames per image), rising "suck" + glitch ticks, BANG at 1.5 on Levi's face
def _full(n): return lambda: archive(IMG + n, 'full')
_M = [(_full('Levi_Strauss_1.jpg'), 'split'), (A1.s_rivets, ''), (_full('California_gold_miners_with_long_tom.jpg'), 'neg'),
      (_full('Jacob_W._Davis.jpg'), ''), (A1.s_storm, 'split'), (_full('Copy_of_Figure_from_Patent.jpg'), 'neg'), (s_fire, 'hot'),
      (_full('Henry_Sandham_-_The_Cradle.jpg'), ''), (A1.s_crowd_jeans, 'split'), (_full("Johnson's_Daguerreian_Rooms,_San_Francisco.jpg"), 'neg'),
      (s_quake, ''), (_full('Mining_on_the_American_River_near_Sacramento,_circa_1852.jpg'), 'split'), (s_letter_close, ''),
      (A1.s_jeans_close, 'neg'), (_full('Levi_Strauss.jpg'), 'split')]
_rnd = random.Random(21)
MONTAGE = [dict(t0=round(i * .1, 2), t1=round((i + 1) * .1, 2), build=b, fx=fx, label='illu',
                cam=(z := _rnd.uniform(1.15, 1.6), z * 1.06, (c := (_rnd.uniform(.35, .65), _rnd.uniform(.35, .6))), c)) for i, (b, fx) in enumerate(_M)]

C = (.5, .5)
T1 = 2.84
SHOTS = [
    *MONTAGE,
    dict(t0=1.50, t1=2.84, build=lambda: archive(IMG + 'Levi_Strauss.jpg', 'full'), label='foto', cam=(1.32, 1.22, (.5, .40), (.5, .42))),
    dict(t0=2.84, t1=4.10, build=A1.s_crowd_jeans, cam=(1.0, 1.15, (.5, .6), (.5, .62))),
    dict(t0=4.10, t1=5.28, build=A1.s_title, title=('LEVI STRAUSS', 'Der Brief'), nosub=True, cam=(1.05, 1.12, (.5, .42), (.5, .42))),
    dict(t0=5.28, t1=6.42, build=A1.s_stool, cam=(1.0, 1.08, (.5, .6), (.5, .62))),
    dict(t0=6.42, t1=8.48, build=s_shadow_levi, cam=(1.0, 1.15, (.45, .55), (.5, .5))),
    dict(t0=8.48, t1=11.30, build=A1.s_sf_harbour, cam=(1.0, 1.12, (.4, .55), (.6, .55))),
    dict(t0=11.30, t1=13.75, build=A1.s_levi_reads, cam=(1.0, 1.15, (.55, .5), (.6, .48))),
    dict(t0=13.75, t1=17.38, build=A1.s_davis_photo, label='foto', cam=(1.0, 1.14, C, (.5, .46))),
    dict(t0=17.38, t1=19.25, build=s_letter_close, cam=(1.0, 1.15, (.5, .5), (.5, .55))),
    dict(t0=19.25, t1=21.85, build=A1.s_rivets, cam=(1.0, 1.2, (.5, .42), (.55, .4))),
    dict(t0=21.85, t1=23.26, build=s_letter_close, cam=(1.15, 1.25, (.5, .45), (.5, .45))),
    dict(t0=23.26, t1=26.19, build=A1.s_patent, label='foto', cam=(1.0, 1.12, C, (.5, .46))),
    dict(t0=26.19, t1=28.02, build=A1.s_fabric, cam=(1.0, 1.1, (.5, .55), (.5, .58))),
    dict(t0=28.02, t1=30.60, build=s_temptation, cam=(1.0, 1.15, (.5, .5), (.5, .48))),
    dict(t0=30.60, t1=34.50, build=s_stool_letter, cam=(1.0, 1.2, (.5, .62), (.5, .64))),
    dict(t0=34.50, t1=36.94, build=s_handshake, cam=(1.0, 1.12, (.5, .55), (.5, .52))),
    dict(t0=36.94, t1=40.44, build=s_davis_arrives, cam=(1.0, 1.12, (.5, .6), (.5, .62))),
    dict(t0=40.44, t1=44.02, build=A1.s_patent, label='foto', cam=(1.12, 1.25, (.5, .45), (.5, .48))),
    dict(t0=44.02, t1=46.10, build=A1.s_lesson, cam=(1.0, 1.12, (.5, .45), (.5, .42))),
    dict(t0=46.10, t1=46.94, build=lambda: s_worker('miner'), cam=(1.05, 1.15, (.5, .55), (.5, .55))),
    dict(t0=46.94, t1=47.62, build=lambda: s_worker('cowboy'), cam=(1.05, 1.15, (.5, .55), (.5, .55))),
    dict(t0=47.62, t1=48.65, build=lambda: s_worker('rail'), cam=(1.05, 1.15, (.5, .55), (.5, .55))),
    dict(t0=48.65, t1=49.94, build=A1.s_crowd_jeans, cam=(1.1, 1.2, (.5, .6), (.5, .62))),
    dict(t0=49.94, t1=51.62, build=A1.s_levi_photo, label='foto', cam=(1.1, 1.2, (.5, .45), (.5, .44))),
    dict(t0=51.62, t1=53.90, build=s_children, cam=(1.0, 1.1, (.5, .55), (.5, .58))),
    dict(t0=53.90, t1=58.22, build=s_university, cam=(1.0, 1.15, (.5, .5), (.5, .55))),
    dict(t0=58.22, t1=60.28, build=s_candle_out, cam=(1.0, 1.12, (.5, .6), (.5, .62))),
    dict(t0=60.28, t1=62.45, build=s_quake, cam=(1.08, 1.0, (.5, .6), (.52, .62))),
    dict(t0=62.45, t1=64.10, build=s_fire, cam=(1.0, 1.12, (.5, .55), (.5, .55))),
    dict(t0=64.10, t1=67.04, build=s_ruins, cam=(1.0, 1.12, (.5, .6), (.5, .62))),
    dict(t0=67.04, t1=69.36, build=s_rebuild, cam=(1.0, 1.1, (.5, .55), (.5, .55))),
    dict(t0=69.36, t1=72.22, build=A1.s_crowd_jeans, cam=(1.0, 1.15, (.5, .6), (.5, .62))),
    dict(t0=72.22, t1=74.30, build=s_letter_close, cam=(1.0, 1.15, (.5, .5), (.5, .52))),
    dict(t0=74.30, t1=78.28, build=lambda: s_handshake(True), cam=(1.0, 1.12, (.5, .55), (.5, .52))),
    dict(t0=78.28, t1=DUR, build=s_duo_end, cam=(1.0, 1.12, (.5, .62), (.5, .6))),
]
SUPERS = [(8.5, 11.2, 'San Francisco, 1872'), (13.8, 17.3, 'Jacob Davis'), (40.5, 43.9, '20. Mai 1873'), (58.3, 60.2, '1902'), (60.35, 62.4, 'San Francisco, 1906')]
TAGS = [(5.3, 7.7, 'ABER WARTE …', 1490, GOLD), (30.6, 34.4, 'SCHREIB: JA ODER NEIN', 1490, GOLD), (74.3, 78.2, 'MERK DIR', 330, GOLD), (78.3, DUR, '+ FOLG MIR', 1490, GOLD)]
FLASH = [(1.50, 'white'), (4.10, 'white'), (5.28, 'black'), (19.25, 'white'), (30.60, 'black'), (34.50, 'white'), (60.28, 'white'), (74.30, 'black')]

def _motif(t, notes, step=.55): return [(t + i * step, n) for i, n in enumerate(notes)]
MUSIC = dict(
    pads=[(1.45, 5.4, ['D2', 'A2', 'D3', 'F3'], .10), (5.2, 30.8, ['D2', 'A2', 'F3', 'A3'], .08), (30.5, 34.7, ['G1', 'D2', 'Bb2', 'C4'], .07),
          (34.4, 58.4, ['F2', 'C3', 'F3', 'A3'], .08), (58.2, 67.2, ['D2', 'A2', 'D3', 'F3'], .09), (67.0, 74.5, ['Bb1', 'F2', 'D3', 'F3'], .09), (74.2, DUR, ['G2', 'D3', 'G3', 'B3'], .09)],
    booms=[1.50, 4.10, 34.50, 60.28, 74.30],
    whoosh=[2.84, 5.28, 19.25, 30.60, 46.10, 46.94, 47.62, 62.45],
    pulse=[(5.4, 30.4, .8), (60.3, 66.9, .55)],
    notes=_motif(8.5, ['D4', 'F4', 'A4', 'G4']) + _motif(17.4, ['A3', 'D4', 'E4', 'F4']) + _motif(36.9, ['F4', 'A4', 'C5', 'F5'], .5) + _motif(44.0, ['C5', 'A4', 'F4'], .5) +
          _motif(51.6, ['F4', 'G4', 'A4', 'C5', 'A4'], .7) + _motif(67.1, ['D4', 'F4', 'A4', 'Bb4'], .6) + _motif(75.0, ['G4', 'B4', 'D5', 'G5'], .8),
    glitch=[round(i * .1, 2) for i in range(15)],
    suck=[(0.0, 1.5)],
    stings=[(81.0, ['D4', 'A4', 'D5', 'F#5'])],
)
