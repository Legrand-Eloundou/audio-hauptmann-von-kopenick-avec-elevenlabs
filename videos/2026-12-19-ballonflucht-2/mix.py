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
def bed(t0, t1, lo, hi, g, fade=.4):   # a continuous noise bed (rain, crowd) between t0 and t1
    d = t1 - t0; x = bp(rng.standard_normal(len(t_(d))), lo, hi); x = x / np.abs(x).max() * np.minimum(1, t_(d) / fade) * np.minimum(1, (d - t_(d)) / fade); add(fx, x, t0, g, 0)
R = lambda k: SEC[k]['t0']
for k in ('kids', 'ddr', 'fathers', 'eight', 'plan', 'cellar', 'secret', 'shops', 'july', 'stasi', 'again', 'new', 'sept', 'meadow', 'police', 'made'): add(fx, whoosh(.35, 1), HIT[k] - .2, .08, 0)
for i in range(14): add(fx, noiseburst(.04, 2000, 7000, .015), HIT['sew'] + i * .14, .05, .2)
for i in range(12): add(fx, noiseburst(.04, 2000, 7000, .015), 0.1 + i * .1, .04, .2)   # sewing machine under the hook
bed(HIT['hook2'], R('KIDS'), 200, 1500, .05); bed(HIT['lift'] - .3, R('FOREST'), 200, 1500, .06); bed(HIT['burner'], R('COLD') + .5, 200, 1500, .09); bed(R('PLATFORM'), R('BURNER'), 200, 1500, .04)   # burner roar
bed(R('SEPT'), R('GAS'), 400, 3000, .02); bed(R('COLD'), R('GAS'), 800, 5000, .03)   # night wind
add(fx, thump(1, 50), HIT['year'], .35, 0); add(fx, thump(1, 45), HIT['short'], .45, 0); add(fx, thump(1, 50), HIT['stasi'], .4, 0); add(fx, thump(1, 50), HIT['sept'], .35, 0); add(fx, thump(1, 45), HIT['meadow'] + .1, .45, 0)
for i in range(6): add(fx, clang(900 + 300 * (i % 2), .3), HIT['police'] + .2 + i * .35, .03, .2)   # police lights
add(fx, thump(1, 50), HIT['min'], .3, 0)
add(fx, whoosh(.6, 1), HIT['signoff'] - .3, .12, 0)
# ---- master ----
mix = score + fx + np.stack([v, v], 1) * 1.0
for c in (0, 1): mix[:, c] = limit(mix[:, c], .95)
sf.write(os.path.join(D, 'out/mix.wav'), mix.astype(np.float32), SR, subtype='PCM_24')
print('mix.wav', round(len(mix) / SR, 2), 's peak', round(float(np.abs(mix).max()), 3), 'music gain', round(mus_gain, 2))
