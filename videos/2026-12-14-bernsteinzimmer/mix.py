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
def rumble(d, tau=.7):
    r = lp(rng.standard_normal(len(t_(d))), 180) * np.minimum(1, t_(d) / .1) * np.exp(-t_(d) / tau); return r / np.abs(r).max()
d = DUR; wind = bp(rng.standard_normal(N), 200, 900); wind = wind / np.abs(wind).max() * (.6 + .4 * np.sin(2 * np.pi * .13 * tt)); add(fx, wind, 0, .02, 0)   # cellar air
for i in range(6): add(fx, step(1), .3 + i * .55, .12, -.2)            # footsteps in the cellar
add(fx, thump(1, 50), HIT['grave'], .45, 0); add(fx, whoosh(.5, 1), HIT['card1'] - .25, .12, 0)
add(fx, noiseburst(.4, 200, 1200, .15), HIT['cellar'], .2, -.2)                                            # cellar door
for i in range(10): add(fx, ding(1)[:int(.3 * SR)] * np.exp(-t_(.3) / .06), HIT['room'] + .2 + i * .15, .03, (i % 3 - 1) * .4)   # amber glitter
add(fx, thump(1, 45), HIT['tons'], .3, 0)
add(fx, whoosh(.5, 1), HIT['gift'] - .3, .12, .2)
for i in range(8): add(fx, thump(.25, 110), HIT['soldiers'] + i * .5, .14, (-1) ** i * .2)                # boots
t = HIT['clock']
while t < HIT['crates']: add(fx, noiseburst(.02, 2000, 6000, .004) * 2, t, .1, .3); t += .5            # clock tick
for i in range(4): add(fx, thump(.5, 85), HIT['crates'] + i * .35, .3, (i - 1.5) * .3)                     # crates
add(fx, rumble(1.5), HIT['crates'] + 1.5, .25, 0)                                                           # truck engine
add(fx, whoosh(1.0, 1), HIT['bomb1'] - 1.0, .2, -.3); add(fx, rumble(2.0), HIT['bomb1'], .55, 0); add(fx, thump(1, 40), HIT['bomb1'], .6, 0)
add(fx, whoosh(.8, 1), HIT['bomb2'] - .7, .2, .3); add(fx, rumble(2.2), HIT['bomb2'], .6, 0); add(fx, thump(1, 38), HIT['bomb2'], .6, 0)
d = SEC['STAY']['t0'] - HIT['fire'] + 1.0; fi = bp(rng.standard_normal(len(t_(d))), 400, 3000) * np.minimum(1, t_(d) / .3) * np.minimum(1, (d - t_(d)) / .5)
add(fx, fi / np.abs(fi).max(), HIT['fire'], .1, 0)                                                         # fire crackle
for i in range(12): add(fx, noiseburst(.03, 1500, 6000, .006) * 2, HIT['fire'] + rng.random() * (d - .3), .1, rng.random() - .5)
add(fx, thump(1, 60), HIT['soviet'], .35, 0)
add(fx, thump(1, 42), HIT['dead'], .5, 0)
add(fx, noiseburst(1.2, 300, 1500, .4), HIT['diver'], .12, -.2)                                            # bubbles/water
for i in range(6): add(fx, noiseburst(.05, 800, 3000, .02), HIT['diver'] + .2 + i * .18, .06, .3)
for i in range(4): add(fx, clang(240 + 30 * i), HIT['mine'] + i * .4, .06, (i - 1.5) * .3)                # pickaxe
add(fx, thump(1, 55), HIT['none'], .4, 0)
add(fx, whoosh(.6, 1), HIT['sign'] - .3, .12, 0)
# ---- master ----
mix = score + fx + np.stack([v, v], 1) * 1.0
for c in (0, 1): mix[:, c] = limit(mix[:, c], .95)
sf.write(os.path.join(D, 'out/mix.wav'), mix.astype(np.float32), SR, subtype='PCM_24')
print('mix.wav', round(len(mix) / SR, 2), 's peak', round(float(np.abs(mix).max()), 3), 'music gain', round(mus_gain, 2))
