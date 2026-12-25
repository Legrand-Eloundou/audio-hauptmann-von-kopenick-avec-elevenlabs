"""TikTok cover (choose it as the cover when posting): a frame of the film + series band + FOLGE plate + huge gold title.
usage: python3 poster.py frame.jpg poster.jpg   (env: SERIES, FOLGE, TITLE = 2 lines separated by '|')"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)); F = lambda n, s: ImageFont.truetype(os.path.join(D, 'fonts', n), s)
SERIES = os.environ.get('SERIES', 'VERRÜCKTE ERFINDUNGEN & BEFEHLE'); FOLGE = os.environ.get('FOLGE', 'FOLGE 1'); TITLE = os.environ.get('TITLE', 'DER MANN|MIT HUT').split('|')
GOLD, GOLDL, BORD, BORDD = (232, 176, 74), (246, 216, 142), (122, 30, 44), (78, 15, 26)
im = Image.open(sys.argv[1]).convert('RGB'); W, H = im.size; d = ImageDraw.Draw(im, 'RGBA')
f = F('Jost.ttf', 26); f.set_variation_by_axes([600]) if hasattr(f, 'set_variation_by_axes') else None
s = ' '.join(SERIES); w = d.textlength(s, font=f); d.rectangle([W / 2 - w / 2 - 24, 272, W / 2 + w / 2 + 24, 328], fill=(0, 0, 0, 140)); d.text((W / 2, 300), s, font=f, fill=GOLDL, anchor='mm')
fb = F('BebasNeue-Regular.ttf', 72); d.rounded_rectangle([W / 2 - 130, 346, W / 2 + 130, 428], 14, fill=BORD, outline=GOLD, width=5); d.text((W / 2, 389), FOLGE, font=fb, fill=GOLD, anchor='mm')
ft = F('BebasNeue-Regular.ttf', 230)
fs = 230
while fs > 90 and max(d.textlength(l, font=F('BebasNeue-Regular.ttf', fs)) for l in TITLE) > W - 110: fs -= 6
ft = F('BebasNeue-Regular.ttf', fs)
for i, line in enumerate(TITLE): d.text((W / 2, 1400 + i * fs * .9), line, font=ft, fill=GOLD, anchor='mm', stroke_width=14, stroke_fill=BORDD)
im.save(sys.argv[2], quality=92); print(sys.argv[2])
