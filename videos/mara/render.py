# usage: python3 render.py <video_dir> [still t1 t2 ...]
import sys, os, json, re, difflib, importlib.util, subprocess, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(__file__))
from engine import *

VD = sys.argv[1]
spec = importlib.util.spec_from_file_location('shots', VD + '/shots.py'); SH_ = importlib.util.module_from_spec(spec); spec.loader.exec_module(SH_)
SHOTS = SH_.SHOTS; DUR = SH_.DUR

# ---------------------------------------------------------------- word timing → subtitle chunks
def norm(w): return re.sub(r'[^a-zäöüß0-9]', '', w.lower())
script = re.sub(r'\[[^\]]*\]', ' ', open(VD + '/script_tagged.txt').read())
swords = [w for w in re.findall(r'\S+', script) if norm(w) or w in ('–', '…')]
swords = [w for w in swords if norm(w)]
ww = json.load(open(VD + '/wwords.json'))
A = [norm(w) for w in swords]; B = [norm(x['w']) for x in ww]
T = [None] * len(swords)
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
    if tag == 'equal':
        for k in range(i2 - i1): T[i1 + k] = (ww[j1 + k]['t0'], ww[j1 + k]['t1'])
    elif tag == 'replace' and j2 > j1:
        t0 = ww[j1]['t0']; t1 = ww[j2 - 1]['t1']; n = i2 - i1
        for k in range(n): T[i1 + k] = (t0 + (t1 - t0) * k / n, t0 + (t1 - t0) * (k + 1) / n)
# fill gaps
for i in range(len(T)):
    if T[i] is None:
        prev = next((T[j][1] for j in range(i - 1, -1, -1) if T[j]), 0)
        nxt = next((T[j][0] for j in range(i + 1, len(T)) if T[j]), prev + .3)
        T[i] = (prev, min(nxt, prev + .3))
# chunks: break at punctuation, max 4 words / 24 chars
chunks = []; cur = []
for i, w in enumerate(swords):
    cur.append(i)
    txt = ' '.join(swords[j] for j in cur)
    end = re.search(r'[.!?:,;“]$|…$', w) or len(cur) >= 4 or len(txt) > 22
    if end: chunks.append(cur); cur = []
if cur: chunks.append(cur)
SUBS = []
for k, c in enumerate(chunks):
    t0 = T[c[0]][0] - .05; t1 = T[c[-1]][1] + .35
    if k + 1 < len(chunks): t1 = min(t1 + .4, T[chunks[k + 1][0]][0] - .05)
    txt = ' '.join(swords[j] for j in c).strip()
    for a_, b_ in (('dreiundzwanzigsten', '23.'), ('zweitausendvierzehn', '2014'), ('Etwa hunderttausend', 'Etwa 100.000'), ('neunzehnhundertvierzehn', '1914'), ('vierundzwanzigste', '24.'), ('fünfzig Meter', '50 Meter'), ('achtzehnhundertsiebenundvierzig', '1847'), ('achtzehnhundertzweiundsiebzig', '1872'), ('achtzehnhundertdreiundsiebzig', '1873'), ('neunzehnhundertzwei', '1902'),
                   ('fünfzehnhunderteinundzwanzig', '1521'), ('fünfzehnhundertzweiundzwanzig', '1522'), ('vierten Mai', '4. Mai'), ('Karl dem Fünften', 'Karl V.'), ('dem Fünften', 'V.'), ('achtundzwanzig', '28'), ('zwanzigsten', '20.'), ('achtzehn', '18')):
        txt = txt.replace(a_, b_)
    SUBS.append((t0, max(t1, t0 + .4), txt))
if SUBS and SUBS[0][0] > 0: SUBS[0] = (0.0, SUBS[0][1], SUBS[0][2])   # hook sentence visible from frame 0
json.dump(SUBS, open(VD + '/subs_chunks.json', 'w'), ensure_ascii=False, indent=0)
WORDT = {i: T[i] for i in range(len(swords))}
def word_time(word, nth=0):
    n = 0
    for i, w in enumerate(swords):
        if norm(w) == norm(word):
            if n == nth: return T[i][0]
            n += 1
    raise KeyError(word)
SH_.word_time = word_time

# ---------------------------------------------------------------- overlays
F_SUB = font(F_JOST, 56, 600)
F_HOOK = font(F_JOST, 86, 700)
F_SUPER = font(F_SERIF_I, 76)
F_LABEL = font(F_JOST, 24, 500)
F_TITLE = font(F_BEBAS, 250)
def fitw(im, mw):
    return im if im.width <= mw else im.resize((mw, int(im.height * mw / im.width)), Image.LANCZOS)
F_TSUB = font(F_SERIF_I, 70)
F_TAG = font(FONTS + 'AlfaSlabOne-Regular.ttf', 40)
F_LOGO = font(FONTS + 'AlfaSlabOne-Regular.ttf', 30)
F_LOGO2 = font(F_JOST, 17, 500)
KEY = set(norm(k) for k in getattr(SH_, 'KEYWORDS', []))
_cache = {}
def cached(key, fn):
    if key not in _cache: _cache[key] = fn()
    return _cache[key]

def sub_img(txt):
    words = txt.split(' ')
    parts = [text_img(w, F_SUB, GOLD if norm(w) in KEY else (255, 255, 255)) for w in words]
    space = 16; pad = 30
    tw = sum(p.width - pad * 2 for p in parts) + space * (len(parts) - 1)
    im = Image.new('RGBA', (tw + pad * 2, parts[0].height), (0, 0, 0, 0)); x = 0
    for p in parts: im.alpha_composite(p, (x, 0)); x += p.width - pad * 2 + space
    return im

def hook_img(txt):
    """big centered hook sentence, max 2 lines, keywords gold"""
    words = txt.split(' '); best = None
    for k in range(1, len(words)):
        a, b = ' '.join(words[:k]), ' '.join(words[k:])
        m = max(len(a), len(b))
        if best is None or m < best[0]: best = (m, k)
    lines = [words] if len(txt) <= 20 else [words[:best[1]], words[best[1]:]]
    rows = []
    fsz = 86
    while fsz > 50:
        fh = font(F_JOST, fsz, 700)
        if all(sum(fh.getlength(w) for w in ln) + 24 * (len(ln) - 1) < 960 for ln in lines): break
        fsz -= 4
    for ln in lines:
        parts = [text_img(w, fh, GOLD if norm(w) in KEY else (255, 255, 255)) for w in ln]
        space = 24; pad = 30
        tw = sum(p.width - pad * 2 for p in parts) + space * (len(parts) - 1)
        im = Image.new('RGBA', (tw + pad * 2, parts[0].height), (0, 0, 0, 0)); x = 0
        for p in parts: im.alpha_composite(p, (x, 0)); x += p.width - pad * 2 + space
        rows.append(im)
    W_ = max(r_.width for r_ in rows); lh = rows[0].height - 40
    out = Image.new('RGBA', (W_, lh * len(rows) + 40), (0, 0, 0, 0))
    for i, r_ in enumerate(rows): out.alpha_composite(r_, ((W_ - r_.width) // 2, i * lh))
    if out.width > 1010: out = out.resize((1010, int(out.height * 1010 / out.width)), Image.LANCZOS)
    return out

def tag_img(txt, bg=GOLD, fg=(28, 18, 10)):
    t = text_img(txt, F_TAG, fg, shadow=False)
    im = Image.new('RGBA', (t.width - 20, t.height - 34), (0, 0, 0, 0))
    d = ImageDraw.Draw(im); d.rounded_rectangle([0, 0, im.width - 1, im.height - 1], 14, fill=bg + (245,))
    im.alpha_composite(t, (-10, -17))
    return im

def logo_img():
    a = text_img('ZEITREISE', F_LOGO, GOLD); b = text_img('G E S C H I C H T E', F_LOGO2, (235, 225, 205))
    im = Image.new('RGBA', (max(a.width, b.width), a.height + 4), (0, 0, 0, 0))
    im.alpha_composite(a, ((im.width - a.width) // 2, 0)); im.alpha_composite(b, ((im.width - b.width) // 2, a.height - 52))
    return im

def paste_c(frame, im, cx, cy, alpha=1.0):
    if alpha <= 0: return
    if alpha < 1:
        im = im.copy(); a = im.getchannel('A').point(lambda v: int(v * alpha)); im.putalpha(a)
    frame.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))

# grain + vignette
GR = [Image.fromarray(np.clip(128 + np.random.default_rng(i).normal(0, 16, (H // 2, W // 2)), 0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC) for i in range(6)]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
VIG = np.clip(1 - (((xx / W - .5) * 1.25) ** 2 + ((yy / H - .48) * 1.05) ** 2) * 1.05, .25, 1)[..., None].astype(np.float32)

scene_cache = {}
def scene_of(i):
    if i not in scene_cache:
        scene_cache.clear(); scene_cache[i] = SHOTS[i]['build']()
    return scene_cache[i]

def frame_at(t):
    i = next((k for k, s in enumerate(SHOTS) if s['t0'] <= t < s['t1']), len(SHOTS) - 1)
    s = SHOTS[i]
    u = (t - s['t0']) / max(.01, s['t1'] - s['t0'])
    cam = s.get('cam', (1.0, 1.08, (.5, .5), (.5, .5)))
    img = camera(scene_of(i), ease(u) * .3 + u * .7, *cam)
    a = np.asarray(img).astype(np.float32)
    fx = s.get('fx', '')
    if 'neg' in fx: a = 255 - a * .9
    if 'split' in fx:                                   # chromatic glitch offset
        a[..., 0] = np.roll(a[..., 0], 14, 1); a[..., 2] = np.roll(a[..., 2], -14, 1)
    if 'hot' in fx: a = np.clip(a * 1.35 + 20, 0, 255)
    # flicker + vignette + grain
    a *= 1 + .018 * math.sin(t * 17) + .01 * math.sin(t * 41)
    a *= VIG
    g = (np.asarray(GR[int(t * FPS) % 6]).astype(np.float32) - 128) / 128
    a += g[..., None] * 14
    # cut flash / dips
    for (ft, kind) in getattr(SH_, 'FLASH', []):
        d = t - ft
        if 0 <= d < .12 and kind == 'white': a = a + (255 - a) * (1 - d / .12) * .7
        if -.08 <= d < .1 and kind == 'black': a *= abs(d) / .1
    fr = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA')
    # labels + logo (after 2 s, not on title card)
    if t >= 2.0 and not s.get('title'):
        lab = {'foto': '•  ECHTES FOTO  ·  PUBLIC DOMAIN', 'gem': '•  HISTORISCHES GEMÄLDE  ·  PUBLIC DOMAIN', 'stich': '•  HISTORISCHER STICH  ·  PUBLIC DOMAIN', 'illu': '•  ILLUSTRATIVE REKONSTRUKTION'}.get(s.get('label', 'illu'))
        if lab: paste_c(fr, cached('lab' + lab, lambda: text_img(lab, F_LABEL, (235, 225, 205), spacing=2)), 330, 140, min(1, (t - 2) * 3))
        paste_c(fr, cached('logo', logo_img), 880, 150, min(1, (t - 2) * 3))
    # title card
    if s.get('title'):
        tt, ts = s['title']
        k = ease((t - s['t0']) / .35)
        paste_c(fr, cached('title' + tt, lambda: fitw(text_img(tt, F_TITLE, GOLD, stroke=0), 1000)), W / 2, 820 - 30 * (1 - k), k)
        paste_c(fr, cached('tsub' + ts, lambda: text_img(ts, F_TSUB, (245, 236, 220))), W / 2, 1000, ease((t - s['t0'] - .25) / .35))
    # supers (italic name / date cards)
    for (a0, a1, txt) in getattr(SH_, 'SUPERS', []):
        if a0 <= t < a1:
            al = min(1, (t - a0) / .25, (a1 - t) / .25)
            paste_c(fr, cached('sup' + txt, lambda: text_img(txt, F_SUPER, (246, 238, 222))), W / 2, 420, al)
    # tags
    for (a0, a1, txt, y, col) in getattr(SH_, 'TAGS', []):
        if a0 <= t < a1:
            k = ease((t - a0) / .2)
            paste_c(fr, cached('tag' + txt, lambda: tag_img(txt, col)), W / 2, y + 20 * (1 - k), min(1, (a1 - t) / .2) * k)
    # big hook sentence (whole first sentence from frame 0)
    hk = getattr(SH_, 'HOOK', None)
    if hk and hk[0] <= t < hk[1]:
        paste_c(fr, cached('hook' + hk[2], lambda: hook_img(hk[2])), W / 2, 1130, 1.0)
    # subtitles
    if not s.get('nosub') and not (hk and hk[0] <= t < hk[1]):
        for (a0, a1, txt) in SUBS:
            if a0 <= t < a1:
                paste_c(fr, cached('sub' + txt, lambda: sub_img(txt)), W / 2, 1210, min(1, (t - a0) / .06 + .4))
                break
    return fr.convert('RGB')

if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[2] == 'still':
        os.makedirs(VD + '/stills', exist_ok=True)
        for tt in sys.argv[3:]:
            frame_at(float(tt)).save(f'{VD}/stills/s{float(tt):05.2f}.jpg', quality=88)
        sys.exit()
    # parallel segment render: argv[2] = part index, argv[3] = parts
    part, parts = int(sys.argv[2]), int(sys.argv[3])
    N = int(round(DUR * FPS)); a = N * part // parts; b = N * (part + 1) // parts
    out = f'{VD}/out/seg{part}.mp4'
    p = subprocess.Popen(['/root/ffbin/ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
    for n in range(a, b):
        p.stdin.write(frame_at(n / FPS).tobytes())
        if n % 150 == 0: print(part, n, flush=True)
    p.stdin.close(); p.wait()
