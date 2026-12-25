"""Mix: the ElevenLabs voice-over (the narrator) + the photoplay piano + the projector in the booth + a few period effects
→ out/mix.wav. The piano ducks under the voice (voice ≈ 10 dB above the music by RMS)."""
import sys, os, json, subprocess
import numpy as np, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio.sfx import SR, bp, lp, hp, add, limit, compress, t_, thump, whoosh, step, ding
rng = np.random.default_rng(1961)
TL = json.load(open(os.path.join(D, 'timeline.json'))); SEC, HIT, DUR = TL['SEC'], TL['HIT'], TL['DUR']
N = int(round(DUR * SR)); tt = np.arange(N) / SR
os.makedirs(os.path.join(D, 'out'), exist_ok=True)
# ---- voice: decode the MP3, light compression ----
vw = os.path.join(D, 'out/voice.wav')
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', os.path.join(D, 'voice.mp3'), '-ar', str(SR), '-ac', '1', vw], check=True)
v, sr = sf.read(vw); assert sr == SR
v = np.pad(v, (0, max(0, N - len(v))))[:N]
v = v / (np.abs(v).max() + 1e-9) * .9
v = compress(v, thr=.3, ratio=3, att=.003, rel=.1); v = v / (np.abs(v).max() + 1e-9) * .85
# voice activity envelope (for ducking)
fr = int(.05 * SR); rms = np.sqrt(np.convolve(v ** 2, np.ones(fr) / fr, 'same'))
act = (rms > .02).astype(float); k = int(.25 * SR); act = np.convolve(act, np.ones(k) / k, 'same').clip(0, 1)
# ---- score ----
score, sr = sf.read(os.path.join(D, 'music/score.wav')); assert sr == SR
score = np.pad(score, ((0, max(0, N - len(score))), (0, 0)))[:N]
lk = np.abs(score).max(1); score = score * (compress(lk, thr=.18, ratio=3, att=.002, rel=.12) / np.maximum(lk, 1e-9))[:, None]
v_rms = np.sqrt(np.mean(v[act > .5] ** 2)); s_rms = np.sqrt(np.mean(score ** 2)) + 1e-9
mus_gain = v_rms / s_rms * 10 ** (-10 / 20) * 1.15
duck = 1 - .45 * act                                    # dip under the words, come up in the gaps
score = score * (mus_gain * duck)[:, None]
# ---- effects ----
fx = np.zeros((N, 2))
def noiseburst(d, lo, hi, tau): return bp(rng.standard_normal(len(t_(d))), lo, hi) * np.exp(-t_(d) / tau)
def clang(f, d=.6):
    x = sum(np.sin(2 * np.pi * f * r * t_(d)) * np.exp(-t_(d) / (.25 / r)) for r in (1, 2.76, 5.4)); return x / np.abs(x).max()
add(fx, noiseburst(.03, 900, 6000, .004) * 2, .02, .2)                                   # the light clicks on
for i in range(5): add(fx, noiseburst(.12, 1500, 5000, .05), SEC['UNSCREW']['t0'] + .2 + i * .3, .06, .2)   # screw squeaks
add(fx, thump(1, 70), HIT['unscrew'] + .3, .45, 0); add(fx, clang(420), HIT['unscrew'] + .3, .12, .1)
add(fx, whoosh(.5, 1), HIT['card1'] - .25, .12, 0)
for dt in (0, .9, 1.7): add(fx, whoosh(.4, 1), SEC['TRAFFIC']['t0'] + dt, .14, (-1) ** int(dt * 2) * .5)       # cars pass
hn = np.sign(np.sin(2 * np.pi * 415 * t_(.35))) * .5 + np.sign(np.sin(2 * np.pi * 523 * t_(.35))) * .5
add(fx, lp(hn, 2500) * np.minimum(1, t_(.35) / .02), HIT['crash'] - .35, .07, .3)                   # horn
add(fx, thump(1, 60), HIT['crash'], .5, 0); add(fx, noiseburst(.6, 300, 5000, .15), HIT['crash'], .25, 0); add(fx, clang(300), HIT['crash'] + .02, .12, -.2)
add(fx, ding(1), HIT['bulb'], .18, .3)
for i in range(12): add(fx, noiseburst(.05, 2500, 7000, .02), HIT['sketch'] + i * .15, .035, .2)      # pencil
add(fx, thump(1, 55), HIT['stopp'], .45, 0); add(fx, whoosh(.4, 1), HIT['los'] - .3, .16, 0); add(fx, thump(.6, 120), HIT['los'], .3, 0)
add(fx, whoosh(.35, 1), HIT['hat'] - .3, .14, 0); add(fx, noiseburst(.04, 600, 3000, .01) * 2, HIT['hat'], .25, 0)   # hat lands
add(fx, noiseburst(.03, 900, 6000, .004) * 2, HIT['lightOn'], .25, 0)
d = 1.6; hum = (np.sin(2 * np.pi * 100 * t_(d)) * .5 + np.sin(2 * np.pi * 200 * t_(d)) * .2) * np.minimum(1, t_(d) / .1) * np.exp(-t_(d) / .9); add(fx, hum, HIT['lightOn'], .1, 0)
for i in range(8): add(fx, ding(1)[:int(.3 * SR)] * np.exp(-t_(.3) / .06), SEC['DDRMAP']['t0'] + .2 + i * .2, .035, (i % 3 - 1) * .4)
# the wall falls: rumble + debris
d = 2.0; rum = lp(rng.standard_normal(len(t_(d))), 180) * np.minimum(1, t_(d) / .15) * np.exp(-t_(d) / .7); add(fx, rum / np.abs(rum).max(), HIT['wallFall'], .55, 0)
add(fx, thump(1, 45), HIT['wallFall'] + .35, .6, 0)
for i in range(10): add(fx, noiseburst(.08, 800, 4000, .03), HIT['wallFall'] + .4 + rng.random() * 1.0, .08, rng.random() - .5)
add(fx, whoosh(.5, 1), HIT['swap'] - .4, .16, .3); add(fx, clang(520), HIT['swap'] + .1, .1, .3)
add(fx, thump(1, 70), HIT['ohneHut'], .3, 0)
for i in range(4): add(fx, clang(260 + 40 * i), HIT['scrap'] + i * .25 + .4, .11, (i - 1.5) * .3)     # lenses crash on the heap
for i in range(5): add(fx, ding(1)[:int(.3 * SR)] * np.exp(-t_(.3) / .06), SEC['LAMPS']['t0'] + i * .2, .05, (i % 3 - 1) * .4)
# the crowd: murmur + chant rhythm, cheer at the win
d = SEC['TEAM']['t0'] - SEC['PROTEST']['t0']; cr = bp(rng.standard_normal(len(t_(d))), 300, 2500); env = np.minimum(1, t_(d) / .4) * (1 - .4 * np.cos(2 * np.pi * 2.1 * t_(d)) ** 8)
add(fx, cr * env / np.abs(cr).max(), SEC['PROTEST']['t0'], .05, 0)
d = 1.8; ch = bp(rng.standard_normal(len(t_(d))), 500, 4000) * np.minimum(1, t_(d) / .1) * np.exp(-t_(d) / .8); add(fx, ch / np.abs(ch).max(), HIT['win'], .14, 0)
add(fx, thump(1, 55), HIT['win'], .4, 0); add(fx, thump(1, 55), HIT['kult'], .35, 0)
for h in (0, .4, .8, 1.2): add(fx, whoosh(.3, 1), SEC['SOUVENIR']['t0'] + h - .15, .1, (h - .6))
d = SEC['CROSS']['t0'] - SEC['NIGHT']['t0'] + .5; rain = hp(rng.standard_normal(len(t_(d))), 2500) * np.minimum(1, t_(d) / .3) * np.minimum(1, (d - t_(d)) / .4); add(fx, rain / np.abs(rain).max(), SEC['NIGHT']['t0'], .03, 0)
add(fx, noiseburst(.03, 900, 6000, .004) * 2, HIT['red'], .2, 0); add(fx, noiseburst(.03, 900, 6000, .004) * 2, HIT['green'], .2, 0)
# ---- master ----
mix = score + fx + np.stack([v, v], 1) * 1.0
for c in (0, 1): mix[:, c] = limit(mix[:, c], .95)
sf.write(os.path.join(D, 'out/mix.wav'), mix.astype(np.float32), SR, subtype='PCM_24')
print('mix.wav', round(len(mix) / SR, 2), 's peak', round(float(np.abs(mix).max()), 3), 'music gain', round(mus_gain, 2))
