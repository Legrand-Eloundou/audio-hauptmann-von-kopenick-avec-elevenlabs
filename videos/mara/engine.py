# MARA-style engine: sepia silhouettes + archive photos + one accent colour (denim blue).
# Renders 1080x1920 frames with PIL/numpy and pipes them to ffmpeg.
import math, random, json, os, sys, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps, ImageEnhance, ImageChops

W, H = 1080, 1920
SW, SH = 1296, 2304            # scene canvas (camera moves inside it)
SS = 2                         # supersampling for silhouettes
FPS = 30
INK = (20, 13, 8)
DENIM = (52, 86, 150)
DENIM_HI = (78, 116, 186)
COPPER = (214, 140, 52)
GOLD = (232, 176, 74)
PAPER = (236, 222, 190)
FONTS = '/home/user/videos/2026-12-22-bertha-benz/fonts/'
F_SERIF_I = '/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf'
F_SERIF_B = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
F_JOST = FONTS + 'Jost.ttf'
F_BEBAS = FONTS + 'BebasNeue-Regular.ttf'
_rng = np.random.default_rng(7)

def font(path, size, wght=None):
    f = ImageFont.truetype(path, size)
    if wght:
        try: f.set_variation_by_axes([wght])
        except Exception: pass
    return f

# ------------------------------------------------------------------ backgrounds
_tex = None
def texture():
    global _tex
    if _tex is None:
        n = _rng.random((SH // 8, SW // 8)).astype(np.float32)
        im = Image.fromarray((n * 255).astype(np.uint8)).resize((SW, SH), Image.BICUBIC).filter(ImageFilter.GaussianBlur(18))
        a = np.asarray(im).astype(np.float32) / 255
        fine = _rng.random((SH, SW)).astype(np.float32)
        fine = np.asarray(Image.fromarray((fine * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))).astype(np.float32) / 255
        _tex = (a - .5) * .5 + (fine - .5) * .12
    return _tex

def glow_bg(cx=.5, cy=.42, r=.75, c_in=(236, 206, 150), c_out=(46, 28, 14), c_edge=(10, 6, 4), tex=1.0):
    y, x = np.mgrid[0:SH, 0:SW].astype(np.float32)
    d = np.sqrt(((x / SW - cx) * 1.0) ** 2 + ((y / SH - cy) * SW / SH * 1.0) ** 2 * 3.2) / r
    d = np.clip(d, 0, 1.6)
    k = np.clip(d, 0, 1) ** 1.4
    ci, co, ce = (np.array(c, np.float32) for c in (c_in, c_out, c_edge))
    img = ci * (1 - k[..., None]) + co * k[..., None]
    k2 = np.clip(d - 1, 0, .6)[..., None] / .6
    img = img * (1 - k2) + ce * k2
    t = texture()[..., None]
    img = img * (1 + t * .55 * tex)
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))

def dark_bg():
    return glow_bg(.5, .45, .9, (58, 40, 24), (16, 10, 6), (5, 3, 2), .6)

def spotlight(img, x, y0, y1, w0, w1, strength=.55, col=(255, 228, 170)):
    """cone of light from (x,y0) widening to w1 at y1"""
    m = Image.new('L', (SW, SH), 0)
    d = ImageDraw.Draw(m)
    d.polygon([(x - w0 / 2, y0), (x + w0 / 2, y0), (x + w1 / 2, y1), (x - w1 / 2, y1)], fill=int(255 * strength))
    d.ellipse([x - w1 / 2, y1 - w1 * .12, x + w1 / 2, y1 + w1 * .12], fill=int(255 * strength))
    m = m.filter(ImageFilter.GaussianBlur(40))
    light = Image.new('RGB', (SW, SH), col)
    return Image.composite(ImageChops.screen(img, light), img, m)

# ------------------------------------------------------------------ silhouette canvas
class Sil:
    """draw silhouettes at 2x into a mask + colour layers, then composite onto a scene"""
    def __init__(self):
        self.layers = []    # (mask L 2x, colour)
        self.new(INK)
    def new(self, col):
        m = Image.new('L', (SW * SS, SH * SS), 0)
        self.layers.append((m, col)); self.d = ImageDraw.Draw(m); self.col = col
        return self
    def color(self, col):
        for m, c in reversed(self.layers):
            if c == col: self.d = ImageDraw.Draw(m); self.col = col; return self
        return self.new(col)
    def ink(self): return self.color(INK)
    # primitives in scene coords
    def poly(self, pts, fill=255): self.d.polygon([(x * SS, y * SS) for x, y in pts], fill=fill)
    def ell(self, x0, y0, x1, y1, fill=255): self.d.ellipse([x0 * SS, y0 * SS, x1 * SS, y1 * SS], fill=fill)
    def circ(self, x, y, r, fill=255): self.ell(x - r, y - r, x + r, y + r, fill)
    def rect(self, x0, y0, x1, y1, fill=255): self.d.rectangle([x0 * SS, y0 * SS, x1 * SS, y1 * SS], fill=fill)
    def line(self, pts, w, fill=255, round_=True):
        P = [(x * SS, y * SS) for x, y in pts]
        self.d.line(P, fill=fill, width=int(w * SS), joint='curve')
        if round_:
            for x, y in (P[0], P[-1]): self.d.ellipse([x - w * SS / 2, y - w * SS / 2, x + w * SS / 2, y + w * SS / 2], fill=fill)
    def onto(self, img, alpha=1.0):
        img = img.copy()
        for m, c in self.layers:
            ms = m.resize((SW, SH), Image.LANCZOS)
            if alpha < 1: ms = ms.point(lambda v: int(v * alpha))
            img.paste(Image.new('RGB', (SW, SH), c), (0, 0), ms)
        return img

# ------------------------------------------------------------------ figures
def limb(s, a, b, w): s.line([a, b], w)
def person(s, x, gy, h, kind='man', f=1, pose='stand', hat=None, legs=None, bag=False, t=0):
    """silhouette person, feet on ground gy, height h, facing f (1 right, -1 left).
    legs: colour for trousers (accent), kind: man/woman/boy/girl"""
    r = h * .068
    hy = gy - h + r                       # head centre
    sh = gy - h * .80; hip = gy - h * .47
    sw = h * .125 if kind != 'woman' else h * .105
    s.ink()
    # head + neck
    s.circ(x, hy, r)
    s.poly([(x - r * .45, hy + r * .6), (x + r * .45, hy + r * .6), (x + r * .5, sh + 4), (x - r * .5, sh + 4)])
    # nose hint
    s.poly([(x + f * r * .95, hy - r * .1), (x + f * r * 1.22, hy + r * .28), (x + f * r * .9, hy + r * .38)])
    if kind in ('woman', 'girl'):
        # bun + long dress
        s.circ(x - f * r * .85, hy - r * .1, r * .55)
        s.poly([(x - sw * .85, sh), (x + sw * .85, sh), (x + sw * .7, hip - h * .05), (x + h * .2, gy - 2), (x - h * .2, gy - 2), (x - sw * .7, hip - h * .05)])
        s.circ(x, sh + 6, sw * .85)
    else:
        # torso (coat)
        coat = gy - h * .36 if kind == 'man' else hip
        s.poly([(x - sw, sh + 4), (x + sw, sh + 4), (x + sw * .82, coat), (x - sw * .82, coat)])
        s.ell(x - sw, sh - 6, x + sw, sh + h * .07)
        # legs
        lw = h * .07
        if legs: s.color(legs)
        if pose == 'walk':
            ph = math.sin(t * 6) * .5 + .5
            a1 = (x - lw * .5, hip); a2 = (x + lw * .5, hip)
            s.line([a1, (x - h * .05 - h * .09 * ph, gy - h * .24), (x - h * .14 * ph, gy - lw * .4)], lw)
            s.line([a2, (x + h * .06 + h * .06 * (1 - ph), gy - h * .24), (x + h * .16 * (1 - ph), gy - lw * .4)], lw)
        elif pose in ('sit', 'write'):
            s.line([(x - lw * .5, hip), (x + f * h * .22, hip + 4), (x + f * h * .22, gy - lw * .4)], lw)
            s.line([(x + lw * .5, hip), (x + f * h * .26, hip + 8), (x + f * h * .26, gy - lw * .4)], lw)
        elif pose == 'kneel':
            s.line([(x, hip), (x + f * h * .2, hip + h * .02), (x + f * h * .2, gy - lw * .4)], lw)
            s.line([(x, hip), (x - f * h * .05, gy - lw * .5), (x - f * h * .28, gy - lw * .4)], lw)
        else:
            s.line([(x - lw * .55, hip), (x - lw * .7, gy - lw * .4)], lw)
            s.line([(x + lw * .55, hip), (x + lw * .7, gy - lw * .4)], lw)
        s.ink()
        # shoes
        for sx in ((-lw * .7, 1), (lw * .7, 1)) if pose == 'stand' else ():
            s.ell(x + sx[0] - lw * .6 + f * lw * .3, gy - lw * .55, x + sx[0] + lw * .6 + f * lw * .55, gy + 1)
    # arms
    aw = h * .05
    L = (x - f * sw * .85, sh + 10); R = (x + f * sw * .85, sh + 10)
    if pose == 'point':
        s.line([R, (x + f * h * .3, sh - h * .02), (x + f * h * .46, sh - h * .05)], aw)
        s.line([L, (x - f * sw * 1.05, hip - h * .05), (x - f * sw * .9, hip + h * .05)], aw)
    elif pose == 'write':
        s.line([R, (x + f * h * .2, hip - h * .06), (x + f * h * .36, hip - h * .1)], aw)
        s.line([L, (x + f * h * .08, hip - h * .02), (x + f * h * .24, hip - h * .06)], aw)
    elif pose == 'despair':
        s.line([R, (x + f * h * .05, sh - h * .1), (x + f * r * .6, hy)], aw)
        s.line([L, (x - f * h * .1, sh - h * .08), (x - f * r * .6, hy)], aw)
    elif pose == 'hold':      # both arms forward holding something at chest
        s.line([R, (x + f * h * .12, hip - h * .1), (x + f * h * .26, sh + h * .08)], aw)
        s.line([L, (x + f * h * .02, hip - h * .06), (x + f * h * .22, sh + h * .12)], aw)
    elif pose == 'pull':
        s.line([R, (x + f * h * .16, hip - h * .02)], aw)
        s.line([L, (x - f * h * .02, hip + h * .02)], aw)
    elif pose == 'raise':
        s.line([R, (x + f * h * .12, sh - h * .16), (x + f * h * .14, sh - h * .32)], aw)
        s.line([L, (x - f * sw * 1.05, hip - h * .05), (x - f * sw * .9, hip + h * .05)], aw)
    else:
        s.line([R, (x + f * sw * 1.05, hip - h * .04), (x + f * sw * .95, hip + h * .06)], aw)
        s.line([L, (x - f * sw * 1.05, hip - h * .04), (x - f * sw * .95, hip + h * .06)], aw)
    if bag:
        bx = x + f * sw * 1.1
        s.rect(bx - h * .06, hip - h * .02, bx + h * .06, hip + h * .1)
    # hats
    if hat == 'top':
        s.rect(x - r * .8, hy - r * 2.3, x + r * .8, hy - r * .6); s.rect(x - r * 1.35, hy - r * .78, x + r * 1.35, hy - r * .5)
    elif hat == 'bowler':
        s.ell(x - r * .9, hy - r * 1.75, x + r * .9, hy - r * .2); s.rect(x - r * 1.3, hy - r * .7, x + r * 1.3, hy - r * .48)
    elif hat == 'wide':
        s.ell(x - r * .8, hy - r * 1.6, x + r * .8, hy - r * .3); s.ell(x - r * 1.9, hy - r * .8, x + r * 1.9, hy - r * .35)
    elif hat == 'cap':
        s.ell(x - r * .95, hy - r * 1.35, x + r * .95, hy - r * .2); s.poly([(x, hy - r * .6), (x + f * r * 1.7, hy - r * .55), (x + f * r * 1.6, hy - r * .35), (x, hy - r * .3)])
    elif hat == 'bonnet':
        s.ell(x - r * 1.2, hy - r * 1.3, x + r * 1.0, hy + r * .5)

def jeans(s, x, y, h, rivets=True, accent=DENIM, tear=False):
    """front view of trousers (accent), with copper rivets"""
    w = h * .5
    s.color(accent)
    s.poly([(x - w / 2, y), (x + w / 2, y), (x + w / 2 + h * .03, y + h), (x + h * .03, y + h), (x, y + h * .32), (x - h * .03, y + h), (x - w / 2 - h * .03, y + h)])
    s.ink()
    s.rect(x - w / 2, y, x + w / 2, y + h * .045, fill=110)               # waistband shade
    for dx in (-1, 1):
        s.line([(x + dx * w * .42, y + h * .05), (x + dx * w * .2, y + h * .17)], h * .008, fill=150)   # pocket edge
    if tear:
        s.poly([(x - w * .38, y + h * .07), (x - w * .3, y + h * .13), (x - w * .36, y + h * .19), (x - w * .27, y + h * .24), (x - w * .33, y + h * .28)], fill=255)
    if rivets:
        s.color(COPPER)
        for dx in (-1, 1):
            for px, py in ((w * .42, h * .055), (w * .2, h * .17)):
                s.circ(x + dx * px, y + py, h * .011)

def ship(s, x, y, w, sails=True, tilt=0):
    s.ink()
    hull = [(x - w * .5, y), (x + w * .55, y - w * .02), (x + w * .42, y + w * .12), (x - w * .4, y + w * .12)]
    s.poly(hull)
    for i, mx in enumerate((-.28, 0, .26)):
        X = x + w * mx + tilt; top = y - w * (.62 if i == 1 else .52)
        s.line([(x + w * mx, y), (X, top)], w * .012)
        if sails:
            for k in range(3):
                yy = top + (y - top) * (.12 + k * .27); ww = w * (.11 + k * .025)
                s.poly([(X - ww, yy), (X + ww, yy), (X + ww * 1.08, yy + (y - top) * .22), (X - ww * .92, yy + (y - top) * .22)])
    s.line([(x + w * .55, y - w * .02), (x + w * .8, y - w * .2)], w * .01)

def waves(s, y, amp, n=7, seed=1):
    rnd = random.Random(seed)
    pts = [(0, SH)]
    for i in range(0, SW + 40, 20):
        pts.append((i, y + math.sin(i / 70 + seed) * amp + math.sin(i / 23) * amp * .3))
    pts.append((SW, SH))
    s.ink(); s.poly(pts)

def village(s, gy, seed=2, lit=True, scale=1.0, church=True):
    rnd = random.Random(seed)
    x = -40
    wins = []
    while x < SW + 40:
        w = rnd.uniform(150, 230) * scale; h = rnd.uniform(160, 260) * scale
        s.ink(); s.rect(x, gy - h, x + w, gy)
        s.poly([(x - 12, gy - h), (x + w / 2, gy - h - w * .75), (x + w + 12, gy - h)])
        for k in range(2):
            wx = x + w * (.22 + k * .38); wy = gy - h * .55
            wins.append((wx, wy, w * .16, h * .18))
        x += w + rnd.uniform(10, 40) * scale
    if church:
        cx = SW * .62
        s.rect(cx - 55 * scale, gy - 720 * scale, cx + 55 * scale, gy)
        s.poly([(cx - 70 * scale, gy - 720 * scale), (cx, gy - 1000 * scale), (cx + 70 * scale, gy - 720 * scale)])
        s.line([(cx, gy - 1000 * scale), (cx, gy - 1060 * scale)], 6)
    if lit:
        s.color((255, 196, 100))
        for wx, wy, ww, wh in wins:
            if rnd.random() < .55: s.rect(wx, wy, wx + ww, wy + wh)
    s.ink()

def hills(s, y, amp, seed=3, step=1.0):
    pts = [(0, SH)] + [(i, y - abs(math.sin(i / (260 * step) + seed)) * amp - math.sin(i / 90 + seed) * amp * .12) for i in range(0, SW + 20, 16)] + [(SW, SH)]
    s.ink(); s.poly(pts)

def mast_forest(s, gy, n=14, seed=4):
    rnd = random.Random(seed)
    for i in range(n):
        x = rnd.uniform(0, SW); h = rnd.uniform(300, 620)
        s.line([(x, gy), (x, gy - h)], 7)
        for k in range(3): s.line([(x - 40 + k * 4, gy - h * (.3 + k * .22)), (x + 40 - k * 4, gy - h * (.3 + k * .22))], 4)
        s.poly([(x - 140, gy), (x + 150, gy), (x + 120, gy + 40), (x - 120, gy + 40)])

def table(s, x, y, w, h=None):
    h = h or w * .45
    s.ink(); s.rect(x - w / 2, y, x + w / 2, y + 20)
    s.rect(x - w / 2 + 20, y, x - w / 2 + 40, y + h); s.rect(x + w / 2 - 40, y, x + w / 2 - 20, y + h)

def stool(s, x, gy, h=260):
    s.ink(); s.ell(x - 110, gy - h - 22, x + 110, gy - h + 18)
    for dx in (-85, -30, 30, 85):
        s.line([(x + dx * .7, gy - h), (x + dx, gy)], 16)
    s.line([(x - 80, gy - h * .45), (x + 80, gy - h * .45)], 10)

def candle(s, x, y, flame=True):
    s.ink(); s.rect(x - 14, y - 110, x + 14, y); s.rect(x - 40, y - 6, x + 40, y + 6)
    if flame:
        s.color((255, 214, 120)); s.ell(x - 10, y - 160, x + 10, y - 112)

def letter(s, x, y, w, ang=0, text_lines=7, col=PAPER):
    s.color(col)
    h = w * 1.3
    s.poly([(x - w / 2, y - h / 2), (x + w / 2, y - h / 2), (x + w / 2, y + h / 2), (x - w / 2, y + h / 2)])
    s.color((70, 52, 36))
    for i in range(text_lines):
        yy = y - h / 2 + h * (.15 + i * .1)
        s.line([(x - w * .38, yy), (x + w * (.38 - (i % 3) * .08), yy)], max(2, w * .012), fill=255)
    s.ink()

def scissors(s, x, y, sz):
    s.ink(); s.circ(x - sz * .3, y + sz * .5, sz * .16); s.circ(x + sz * .3, y + sz * .5, sz * .16)
    s.circ(x - sz * .3, y + sz * .5, sz * .09, fill=0); s.circ(x + sz * .3, y + sz * .5, sz * .09, fill=0)
    s.poly([(x - sz * .22, y + sz * .38), (x + sz * .05, y - sz * .7), (x + sz * .1, y - sz * .68), (x - sz * .1, y + sz * .4)])
    s.poly([(x + sz * .22, y + sz * .38), (x - sz * .05, y - sz * .7), (x - sz * .1, y - sz * .68), (x + sz * .1, y + sz * .4)])

def doorway(img, x, y0, w, h, col=(255, 226, 168)):
    d = ImageDraw.Draw(img); d.rectangle([x - w / 2, y0, x + w / 2, y0 + h], fill=col)
    return img

def fabric_bolts(s, x, y, n=5, w=160, accent=None):
    for i in range(n):
        s.color(accent if (accent and i % 2 == 0) else INK)
        s.ell(x + i * w * .92, y, x + i * w * .92 + w, y + w * .9)
    s.ink()

# ------------------------------------------------------------------ archive photos
def archive_color(path, crop=None, warmth=.12, contrast=1.12):
    """full-bleed COLOUR image (old paintings): cover-crop + warm cinematic grade"""
    p = Image.open(path).convert('RGB')
    if crop: p = p.crop(crop)
    sc = max(SW / p.width, SH / p.height)
    q = p.resize((int(p.width * sc) + 1, int(p.height * sc) + 1), Image.LANCZOS)
    q = q.crop(((q.width - SW) // 2, (q.height - SH) // 2, (q.width - SW) // 2 + SW, (q.height - SH) // 2 + SH))
    q = ImageEnhance.Contrast(q).enhance(contrast)
    a = np.asarray(q).astype(np.float32)
    a = a * np.array([1 + warmth, 1 + warmth * .3, 1 - warmth * .6])
    lum = a.mean(2, keepdims=True); a = lum + (a - lum) * .85          # slight desaturation
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def archive(path, mode='full', tone=(1.0, .86, .66), border=True, crop=None, blur_bg=True):
    """returns scene-size image showing the photo; 'full' covers, 'frame' = print on dark bg"""
    p = Image.open(path).convert('L')
    if crop: p = p.crop(crop)
    p = ImageOps.autocontrast(p, cutoff=1)
    p = ImageEnhance.Contrast(p).enhance(1.15)
    def tint(g):
        a = np.asarray(g).astype(np.float32)[..., None] / 255
        lo = np.array([18, 12, 8], np.float32); hi = np.array([250, 232, 200], np.float32)
        return Image.fromarray(np.clip(lo + (hi - lo) * a ** 1.05, 0, 255).astype(np.uint8))
    if mode == 'full':
        sc = max(SW / p.width, SH / p.height)
        q = p.resize((int(p.width * sc) + 1, int(p.height * sc) + 1), Image.LANCZOS)
        q = q.crop(((q.width - SW) // 2, (q.height - SH) // 2, (q.width - SW) // 2 + SW, (q.height - SH) // 2 + SH))
        return tint(q)
    # framed print
    bg = dark_bg()
    if blur_bg:
        sc = max(SW / p.width, SH / p.height)
        q = p.resize((int(p.width * sc) + 1, int(p.height * sc) + 1), Image.BICUBIC)
        q = q.crop(((q.width - SW) // 2, (q.height - SH) // 2, (q.width - SW) // 2 + SW, (q.height - SH) // 2 + SH)).filter(ImageFilter.GaussianBlur(30))
        bg = Image.blend(bg, ImageEnhance.Brightness(tint(q)).enhance(.35), .6)
    tw = int(SW * .74); th = int(p.height * tw / p.width)
    if th > SH * .5: th = int(SH * .5); tw = int(p.width * th / p.height)
    q = p.resize((tw, th), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2))
    q = tint(q)
    x0 = (SW - tw) // 2; y0 = int(SH * .44 - th / 2)
    if border:
        sh_ = Image.new('L', (SW, SH), 0); ImageDraw.Draw(sh_).rectangle([x0 - 10, y0 + 6, x0 + tw + 24, y0 + th + 30], fill=200)
        bg.paste((0, 0, 0), (0, 0), sh_.filter(ImageFilter.GaussianBlur(22)))
        ImageDraw.Draw(bg).rectangle([x0 - 14, y0 - 14, x0 + tw + 14, y0 + th + 14], fill=(226, 212, 182))
    bg.paste(q, (x0, y0))
    return bg

# ------------------------------------------------------------------ text helpers (output res)
def text_img(txt, fnt, fill=(255, 255, 255), stroke=0, stroke_fill=(0, 0, 0), shadow=True, spacing=0):
    d = ImageDraw.Draw(Image.new('L', (1, 1)))
    if spacing:
        widths = [d.textlength(c, font=fnt) + spacing for c in txt]; tw = int(sum(widths))
    else:
        tw = int(d.textlength(txt, font=fnt))
    asc, desc = fnt.getmetrics(); th = asc + desc
    pad = 30
    im = Image.new('RGBA', (tw + pad * 2, th + pad * 2), (0, 0, 0, 0))
    dd = ImageDraw.Draw(im)
    def put(dx, dy, col, sw=0):
        if spacing:
            xx = pad + dx
            for c, w_ in zip(txt, widths): dd.text((xx, pad + dy), c, font=fnt, fill=col, stroke_width=sw, stroke_fill=col); xx += w_
        else: dd.text((pad + dx, pad + dy), txt, font=fnt, fill=col, stroke_width=sw, stroke_fill=col)
    if shadow:
        sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); im2 = im; dd = ImageDraw.Draw(sh)
        put(0, 3, (0, 0, 0, 220), max(stroke, 2)); sh = sh.filter(ImageFilter.GaussianBlur(6)); dd = ImageDraw.Draw(im); im.alpha_composite(sh)
    if stroke: put(0, 0, stroke_fill + (255,), stroke)
    put(0, 0, fill + (255,) if len(fill) == 3 else fill)
    return im

# ------------------------------------------------------------------ camera
def ease(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)
def camera(scene, u, z0, z1, c0, c1):
    """scene SWxSH -> WxH view. z = zoom (1 = full scene width shows 1.2x of output), c = centre (fractions)"""
    z = z0 + (z1 - z0) * u
    cx = (c0[0] + (c1[0] - c0[0]) * u) * SW; cy = (c0[1] + (c1[1] - c0[1]) * u) * SH
    vw = SW / (1.2 * z) * 1.0
    vh = vw * H / W
    x0 = min(max(cx - vw / 2, 0), SW - vw); y0 = min(max(cy - vh / 2, 0), SH - vh)
    return scene.transform((W, H), Image.EXTENT, (x0, y0, x0 + vw, y0 + vh), Image.BICUBIC)

# ================================================================== v2 figures (smoother, anatomical silhouettes)
def taper(s, pts, w0, w1):
    """tapered limb through pts, width w0 -> w1, round joints"""
    n = len(pts) - 1
    for i in range(n):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        a = w0 + (w1 - w0) * i / n; b = w0 + (w1 - w0) * (i + 1) / n
        dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy) or 1; nx, ny = -dy / L, dx / L
        s.poly([(x0 + nx * a / 2, y0 + ny * a / 2), (x1 + nx * b / 2, y1 + ny * b / 2), (x1 - nx * b / 2, y1 - ny * b / 2), (x0 - nx * a / 2, y0 - ny * a / 2)])
        s.circ(x0, y0, a / 2); s.circ(x1, y1, b / 2)

def bez(p0, p1, p2, n=10):
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in [i / n for i in range(n + 1)]]

def head(s, x, y, r, f, kind='man'):
    s.ell(x - r * .92, y - r, x + r * .92, y + r * 1.05)
    # profile: nose + chin + lips
    s.poly([(x + f * r * .7, y - r * .25), (x + f * r * 1.12, y + r * .22), (x + f * r * .86, y + r * .36), (x + f * r * .9, y + r * .55), (x + f * r * .8, y + r * .62), (x + f * r * .86, y + r * .8), (x + f * r * .55, y + r * 1.02), (x, y + r * .9)])
    if kind in ('woman', 'girl'):
        s.circ(x - f * r * .95, y - r * .05, r * .5)                                  # bun
        s.poly(bez((x - f * r * .9, y - r * .6), (x + f * r * .3, y - r * 1.35), (x + f * r * .85, y - r * .45)) + [(x, y)])

def person(s, x, gy, h, kind='man', f=1, pose='stand', hat=None, legs=None, bag=False, t=0, coat=True):
    kid = kind in ('boy', 'girl')
    r = h * (.072 if not kid else .085)
    hy = gy - h + r
    nk = hy + r * 1.0
    sh = nk + h * .045                                     # shoulder line
    sw = h * (.118 if kind in ('man', 'boy') else .1)
    wa = gy - h * .45                                       # waist/hip
    s.ink()
    seated = pose in ('sit', 'write', 'despair')
    if seated:   # hips at seat height: figure is drawn with gy = floor, seat = gy - h*.27
        seat = gy - h * .27; drop = (wa - seat)
        hy -= drop * 0; wa = seat
    # neck
    s.poly([(x - r * .38, hy + r * .5), (x + r * .42, hy + r * .5), (x + r * .55, sh + 6), (x - r * .55, sh + 6)])
    head(s, x, hy, r, f, kind)
    # legs
    lw0, lw1 = h * .085, h * .05
    if kind in ('woman', 'girl'):
        # 1850s dress: fitted bodice, wide bell skirt
        s.poly(bez((x - sw * .95, sh + r * .3), (x - sw * .55, sh + h * .12), (x - sw * .55, wa - h * .06)) +
               bez((x - sw * .55, wa - h * .06), (x - h * .2, wa + h * .1), (x - h * .24, gy)) +
               [(x + h * .24, gy)] + bez((x + h * .24, gy), (x + h * .2, wa + h * .1), (x + sw * .55, wa - h * .06)) +
               bez((x + sw * .55, wa - h * .06), (x + sw * .55, sh + h * .12), (x + sw * .95, sh + r * .3)))
        s.circ(x - sw * .7, sh + r * .5, sw * .42); s.circ(x + sw * .7, sh + r * .5, sw * .42)   # puffed shoulders
        s.poly([(x - sw * .9, sh + r * .2), (x + sw * .9, sh + r * .2), (x + sw * .5, sh + h * .14), (x - sw * .5, sh + h * .14)])  # shawl
    else:
        if legs: s.color(legs)
        if seated:
            k1 = (x + f * h * .23, wa + h * .01); 
            taper(s, [(x - f * h * .02, wa), k1, (x + f * h * .23, gy - h * .03)], lw0, lw1)
            taper(s, [(x + f * h * .02, wa + h * .01), (x + f * h * .27, wa + h * .02), (x + f * h * .29, gy - h * .03)], lw0, lw1)
            s.ink(); s.ell(x + f * h * .2 - h * .03, gy - h * .045, x + f * h * .32 + h * .03, gy)
            s.ell(x + f * h * .24 - h * .03, gy - h * .045, x + f * h * .36 + h * .03, gy)
        elif pose == 'walk':
            ph = math.sin(t * 6)
            for sgn in (1, -1):
                a = ph * sgn
                knee = (x + f * h * .07 * a, wa + h * .22)
                foot = (x + f * h * .16 * a, gy - h * .03)
                if legs: s.color(legs)
                taper(s, [(x + sgn * lw0 * .25, wa), knee, foot], lw0, lw1)
                s.ink(); s.ell(foot[0] - h * .04 + f * h * .02, gy - h * .045, foot[0] + h * .05 + f * h * .03, gy)
        else:
            for sgn in (-1, 1):
                if legs: s.color(legs)
                taper(s, [(x + sgn * lw0 * .55, wa), (x + sgn * lw0 * .6, wa + h * .22), (x + sgn * lw0 * .65, gy - h * .03)], lw0, lw1)
                s.ink(); s.ell(x + sgn * lw0 * .65 - h * .035 + f * h * .01, gy - h * .045, x + sgn * lw0 * .65 + h * .045 + f * h * .025, gy)
        s.ink()
        # torso + coat
        hem = (wa + h * .13) if (coat and kind == 'man') else wa + h * .02
        if seated: hem = wa + h * .02
        s.poly([(x - r * .5, sh - r * .25)] + bez((x - r * .55, sh - r * .1), (x - sw * .95, sh - r * .05), (x - sw, sh + r * .9)) +
               bez((x - sw, sh + r * .9), (x - sw * 1.0, sh + h * .14), (x - sw * .8, wa - h * .04)) + [(x - sw * .88, hem), (x + sw * .88, hem)] +
               bez((x + sw * .8, wa - h * .04), (x + sw * 1.0, sh + h * .14), (x + sw, sh + r * .9)) + bez((x + sw, sh + r * .9), (x + sw * .95, sh - r * .05), (x + r * .55, sh - r * .1)) + [(x + r * .5, sh - r * .25)])
        if coat and kind == 'man' and not seated:   # coat split + lapel hint
            s.poly([(x - h * .006, wa + h * .02), (x + h * .006, wa + h * .02), (x + h * .012, hem + 2), (x - h * .012, hem + 2)], fill=0)
    # arms
    aw0, aw1 = h * .058, h * .04
    hs = h * .03
    SL = (x - f * sw * .86, sh + r * .75); SR = (x + f * sw * .86, sh + r * .75)
    def arm(p, e, hnd):
        taper(s, [p, e, hnd], aw0, aw1); s.ell(hnd[0] - hs, hnd[1] - hs * 1.1, hnd[0] + hs, hnd[1] + hs * 1.3)
    if pose == 'point':
        arm(SR, (x + f * h * .2, sh + h * .02), (x + f * h * .42, sh - h * .03))
        arm(SL, (x - f * sw * 1.05, wa - h * .14), (x - f * sw * .95, wa + h * .04))
    elif pose == 'write':
        arm(SR, (x + f * h * .08, wa - h * .08), (x + f * h * .3, wa - h * .1))
        arm(SL, (x + f * h * .0, wa - h * .04), (x + f * h * .24, wa - h * .06))
    elif pose == 'despair':
        arm(SR, (x + f * h * .2, wa - h * .02), (x + f * r * .9, hy + r * .5))
        arm(SL, (x + f * h * .14, wa + h * .0), (x + f * r * .5, hy + r * .7))
    elif pose == 'hold':
        arm(SR, (x + f * h * .1, wa - h * .1), (x + f * h * .24, sh + h * .13))
        arm(SL, (x + f * h * .02, wa - h * .06), (x + f * h * .2, sh + h * .16))
    elif pose == 'pull':
        arm(SR, (x + f * sw * 1.2, wa - h * .12), (x + f * sw * .6, wa + h * .02))
        arm(SL, (x - f * sw * 1.2, wa - h * .12), (x - f * sw * .6, wa + h * .02))
    elif pose == 'raise':
        arm(SR, (x + f * h * .14, sh - h * .1), (x + f * h * .16, sh - h * .26))
        arm(SL, (x - f * sw * 1.1, wa - h * .14), (x - f * sw * 1.0, wa + h * .04))
    elif pose == 'walk':
        ph = math.sin(t * 6)
        arm(SR, (x + f * sw * .9 - f * h * .05 * ph, wa - h * .12), (x + f * sw * .8 - f * h * .1 * ph, wa + h * .03))
        arm(SL, (x - f * sw * .9 + f * h * .05 * ph, wa - h * .12), (x - f * sw * .8 + f * h * .1 * ph, wa + h * .03))
    else:
        arm(SR, (x + f * sw * 1.12, wa - h * .14), (x + f * sw * 1.02, wa + h * .04))
        arm(SL, (x - f * sw * 1.12, wa - h * .14), (x - f * sw * 1.02, wa + h * .04))
    if bag:
        bx = x + f * sw * 1.05; by = wa + h * .05
        s.poly([(bx - h * .07, by), (bx + h * .07, by), (bx + h * .08, by + h * .12), (bx - h * .08, by + h * .12)]); taper(s, [(bx - h * .03, by), (bx, by - h * .04), (bx + h * .03, by)], h * .012, h * .012)
    # hats
    if hat == 'top':
        s.poly([(x - r * .78, hy - r * .55), (x - r * .72, hy - r * 2.3), (x + r * .72, hy - r * 2.3), (x + r * .78, hy - r * .55)])
        s.poly(bez((x - r * 1.4, hy - r * .55), (x, hy - r * .9), (x + r * 1.4, hy - r * .55)) + [(x + r * 1.3, hy - r * .4), (x - r * 1.3, hy - r * .4)])
    elif hat == 'bowler':
        s.ell(x - r * .92, hy - r * 1.75, x + r * .92, hy - r * .1)
        s.poly(bez((x - r * 1.35, hy - r * .45), (x, hy - r * .75), (x + r * 1.35, hy - r * .45)) + [(x + r * 1.2, hy - r * .3), (x - r * 1.2, hy - r * .3)])
    elif hat == 'wide':
        s.ell(x - r * .8, hy - r * 1.7, x + r * .8, hy - r * .2)
        s.poly(bez((x - r * 2.1, hy - r * .35), (x, hy - r * .9), (x + r * 2.1, hy - r * .35)) + [(x + r * 1.9, hy - r * .22), (x - r * 1.9, hy - r * .22)])
    elif hat == 'cap':
        s.ell(x - r * .98, hy - r * 1.4, x + r * .98, hy - r * .15)
        s.poly([(x, hy - r * .6), (x + f * r * 1.75, hy - r * .5), (x + f * r * 1.65, hy - r * .3), (x, hy - r * .3)])
    elif hat == 'bonnet':
        s.poly(bez((x - f * r * 1.2, hy + r * .4), (x - f * r * 1.4, hy - r * 1.6), (x + f * r * 1.15, hy - r * .9)) + [(x + f * r * .7, hy - r * .1), (x - f * r * .4, hy + r * .2)])

def jeans(s, x, y, h, rivets=True, accent=DENIM, tear=False, detail=True):
    """front view of 1870s waist overalls with copper rivets and orange double stitching"""
    w = h * .52
    dark = tuple(int(c * .72) for c in accent)
    s.color(accent)
    s.poly([(x - w / 2, y), (x + w / 2, y), (x + w / 2 + h * .025, y + h), (x + h * .035, y + h), (x, y + h * .33), (x - h * .035, y + h), (x - w / 2 - h * .025, y + h)])
    s.color(dark)
    s.rect(x - w / 2, y, x + w / 2, y + h * .05)                                         # waistband
    for dx in (-1, 1):
        s.poly([(x + dx * w * .48, y + h * .05), (x + dx * w * .15, y + h * .05), (x + dx * w * .26, y + h * .17), (x + dx * w * .49, y + h * .12)])   # pocket opening shade
        s.poly([(x + dx * w * .1, y + h * .33), (x + dx * w * .16, y + h * .36), (x + dx * w * .18, y + h), (x + dx * w * .12, y + h)])    # crease
    s.poly([(x - h * .006, y + h * .05), (x + h * .03, y + h * .05), (x + h * .03, y + h * .28), (x - h * .006, y + h * .3)])        # fly
    for bx in (-.36, -.1, .14, .38):
        s.rect(x + w * bx - h * .008, y - h * .006, x + w * bx + h * .008, y + h * .06)   # belt loops
    if detail:
        s.color((222, 150, 60))
        sw = max(1.5, h * .0035)
        for dx in (-1, 1):
            s.line([(x + dx * w * .47, y + h * .125), (x + dx * w * .27, y + h * .175), (x + dx * w * .15, y + h * .055)], sw, round_=False)
            s.line([(x + dx * w * .45, y + h * .135), (x + dx * w * .26, y + h * .19)], sw, round_=False)
        s.line([(x + h * .03, y + h * .06), (x + h * .03, y + h * .27), (x, y + h * .3)], sw, round_=False)
        s.line([(x - w / 2, y + h * .052), (x + w / 2, y + h * .052)], sw, round_=False)
        # watch pocket
        s.line([(x + w * .27, y + h * .07), (x + w * .28, y + h * .13), (x + w * .4, y + h * .125), (x + w * .4, y + h * .065)], sw, round_=False)
    if tear:
        s.ink(); s.poly([(x - w * .36, y + h * .07), (x - w * .3, y + h * .12), (x - w * .37, y + h * .17), (x - w * .28, y + h * .22), (x - w * .34, y + h * .26), (x - w * .22, y + h * .2)])
    if rivets:
        for dx in (-1, 1):
            for px, py in ((w * .47, h * .123), (w * .15, h * .056)):
                s.color(COPPER); s.circ(x + dx * px, y + py, h * .012)
                s.color((255, 214, 150)); s.circ(x + dx * px - h * .004, y + py - h * .004, h * .004)
    s.ink()

def ship(s, x, y, w, sails=True, tilt=0):
    s.ink()
    s.poly(bez((x - w * .52, y - w * .03), (x - w * .45, y + w * .14), (x - w * .1, y + w * .13)) + [(x + w * .35, y + w * .12)] + bez((x + w * .35, y + w * .12), (x + w * .55, y + w * .05), (x + w * .62, y - w * .05)) + [(x - w * .52, y - w * .05)])
    s.rect(x - w * .5, y - w * .09, x - w * .3, y - w * .03)
    s.line([(x + w * .6, y - w * .05), (x + w * .9, y - w * .2)], w * .012)
    for i, mx in enumerate((-.28, 0, .26)):
        X = x + w * mx + tilt; top = y - w * (.68 if i == 1 else .58)
        s.line([(x + w * mx, y), (X, top)], w * .014)
        s.line([(X, top), (x + w * .9, y - w * .2)], 2) if i == 2 else None
        s.line([(X, top), (x - w * .5, y - w * .06)], 2) if i == 0 else None
        if sails:
            for k in range(3):
                yy = top + (y - top) * (.1 + k * .28); ww = w * (.1 + k * .028); hh = (y - top) * .23
                s.line([(X - ww * 1.05, yy), (X + ww * 1.05, yy)], w * .006)
                s.poly(bez((X - ww, yy), (X - ww * .7 + tilt * .3, yy + hh * .5), (X - ww * .95, yy + hh)) + bez((X + ww * .95, yy + hh), (X + ww * 1.2 + tilt * .4, yy + hh * .5), (X + ww, yy)))
    s.poly([(x + w * .55, y - w * .06), (x + w * .88, y - w * .19), (x + w * .5, y - w * .25)])
