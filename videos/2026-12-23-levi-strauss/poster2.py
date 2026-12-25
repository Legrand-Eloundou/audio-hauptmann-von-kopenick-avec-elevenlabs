"""Cover template v2 (2026-12-19, same layout for EVERY video): dark frame + red spotlight, red 'WAHRE GESCHICHTE' stamp,
NAME in two colours (white line + red line), gold sub-line (place or question), small series · FOLGE band.
usage: python3 poster2.py frame.jpg poster.jpg  (env: NAME='LINE1|LINE2', SUB, SERIES, FOLGE)"""
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); F = lambda n, s: ImageFont.truetype(os.path.join(D, 'fonts', n), s)
NAME = os.environ.get('NAME', 'NAME|NAME').split('|'); SUB = os.environ.get('SUB', ''); SERIES = os.environ.get('SERIES', ''); FOLGE = os.environ.get('FOLGE', '')
GOLD, WHITE, RED, DARK = (232, 176, 74), (246, 240, 228), (200, 40, 36), (24, 8, 6)
im = Image.open(sys.argv[1]).convert('RGB'); W, H = im.size
Z = float(os.environ.get('ZOOM', '1')); CY = float(os.environ.get('CY', '800'))
if Z > 1: cw, ch = W / Z, H / Z; x0 = W / 2 - cw / 2; y0 = max(0, min(H - ch, CY - ch * .42)); im = im.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, H), Image.LANCZOS)
# darken edges + red spotlight from the top
mask = Image.new('L', (W, H), 0); md = ImageDraw.Draw(mask); md.ellipse([W * .5 - 520, 380, W * .5 + 520, 1300], fill=255); mask = mask.filter(ImageFilter.GaussianBlur(160))
dark = Image.blend(im, Image.new('RGB', (W, H), DARK), .72); im = Image.composite(im, dark, mask)
ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(ov); od.polygon([(W / 2 - 60, 0), (W / 2 + 60, 0), (W / 2 + 470, 1350), (W / 2 - 470, 1350)], fill=(200, 30, 30, 60)); ov = ov.filter(ImageFilter.GaussianBlur(40)); im.paste(ov, (0, 0), ov)
g = Image.new('RGBA', (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
for y in range(1050, H): gd.line([(0, y), (W, y)], fill=(10, 3, 2, int(235 * min(1, (y - 1050) / 380))))
im.paste(g, (0, 0), g); d = ImageDraw.Draw(im, 'RGBA')
# series band (small)
f = F('Jost.ttf', 28); s = ' '.join((SERIES + ' · ' + FOLGE).upper()); w = d.textlength(s, font=f); d.rectangle([W / 2 - w / 2 - 22, 240, W / 2 + w / 2 + 22, 292], fill=(0, 0, 0, 170)); d.text((W / 2, 266), s, font=f, fill=GOLD, anchor='mm')
# red stamp
st = Image.new('RGBA', (620, 130), (0, 0, 0, 0)); sd = ImageDraw.Draw(st); fs = F('BebasNeue-Regular.ttf', 84); sd.rectangle([6, 6, 614, 124], outline=RED + (255,), width=9); sd.text((310, 68), 'WAHRE GESCHICHTE', font=fs, fill=RED + (255,), anchor='mm')
st = st.rotate(4, expand=True, resample=Image.BICUBIC); im.paste(st, (int(W / 2 - st.width / 2), 320), st); d = ImageDraw.Draw(im, 'RGBA')
# name: line 1 white, line 2 red, both huge
size = 240
while size > 100 and max(d.textlength(l, font=F('BebasNeue-Regular.ttf', size)) for l in NAME) > W - 90: size -= 6
fn = F('BebasNeue-Regular.ttf', size); y0 = 1330
for i, line in enumerate(NAME): d.text((W / 2, y0 + i * size * .86), line, font=fn, fill=WHITE if i == 0 else RED, anchor='mm', stroke_width=10, stroke_fill=DARK)
if SUB:
    fsub = F('BebasNeue-Regular.ttf', 74)
    while d.textlength(SUB, font=fsub) > W - 100: fsub = F('BebasNeue-Regular.ttf', fsub.size - 4)
    d.text((W / 2, y0 + len(NAME) * size * .86 - 10), SUB, font=fsub, fill=GOLD, anchor='mm', stroke_width=6, stroke_fill=DARK)
im.save(sys.argv[2], quality=92); print(sys.argv[2])
