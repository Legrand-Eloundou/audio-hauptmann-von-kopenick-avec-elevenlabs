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
# rain beds: the opening, the stadium, the downpour (louder), the ending; the crowd in Bern
bed(0, R('NAME'), 3000, 9000, .05); bed(R('RAINJOY'), R('BERN'), 3000, 9000, .05); bed(HIT['downpour'] - .1, R('EQUAL') + 1, 2500, 9000, .09)
bed(R('RAHN'), R('SAVED'), 3000, 9000, .05); bed(R('SIGN'), DUR, 3000, 9000, .04)
bed(R('BERN'), R('ZERO'), 300, 2500, .05); bed(R('RAHN'), R('WETTER'), 300, 2500, .06)
for k in ('ball', 'rain', 'trophy', 'name', 'team'): add(fx, whoosh(.35, 1), HIT[k] - .2, .1, 0)
add(fx, thump(1, 50), HIT['year'], .45, 0)
for i in range(6): add(fx, step(1), R('CAMP') + .3 + i * .55, .1, -.2)
d = R('LIST') - R('TRAIN'); t = R('TRAIN')
while t < R('LIST'): add(fx, thump(.25, 90), t, .18, -.2); add(fx, noiseburst(.05, 1500, 5000, .02), t + .25, .05, -.2); t += .5   # train wheels
add(fx, clang(300), HIT['train'] + .6, .08, -.3)
for i in range(4): add(fx, noiseburst(.06, 1800, 6000, .03), HIT['list'] + i * .12, .07, .2)     # pen on paper
add(fx, thump(1, 60), HIT['guard'] + .8, .3, 0); add(fx, thump(1, 55), HIT['saar'], .4, 0)
add(fx, rumble(2.0), HIT['stay'], .3, .4)
d = 3.5; mz = np.sin(2 * np.pi * (620 + 40 * np.sin(2 * np.pi * 3 * t_(d))) * t_(d)) * np.minimum(1, t_(d) / .3) * np.minimum(1, (d - t_(d)) / .3); add(fx, mz, HIT['malaria'] - .6, .025, .3)   # mosquito
add(fx, thump(1, 55), HIT['bern'], .35, 0); d = 1.6; ch = bp(rng.standard_normal(len(t_(d))), 500, 4000) * np.minimum(1, t_(d) / .1) * np.exp(-t_(d) / .7); add(fx, ch / np.abs(ch).max(), HIT['bern'], .1, 0)
add(fx, thump(1, 50), HIT['hungary'] + .5, .4, 0); add(fx, thump(1, 45), HIT['eight'], .5, 0); add(fx, thump(1, 45), HIT['zero'], .45, 0)
add(fx, rumble(2.5, 1.2), HIT['downpour'] - .05, .4, 0)                                                     # thunder roll with the rain
for i in range(5): add(fx, noiseburst(.15, 200, 1200, .06), HIT['mud'] + i * .5, .12, (i % 2 - .5))       # squelch
for i in range(5): add(fx, clang(900 + 60 * i, .25), HIT['studs'] + i * .3, .05, .3)                   # screw thread
d = 1.6; ch = bp(rng.standard_normal(len(t_(d))), 500, 4000) * np.minimum(1, t_(d) / .1) * np.exp(-t_(d) / .7); add(fx, ch / np.abs(ch).max(), HIT['equal'], .16, 0)
add(fx, thump(.6, 120), HIT['shot'], .45, 0); add(fx, whoosh(.5, 1), HIT['shot'] + .02, .18, .3)
d = 3.0; ch = bp(rng.standard_normal(len(t_(d))), 500, 4000) * np.minimum(1, t_(d) / .1) * np.exp(-t_(d) / 1.2); add(fx, ch / np.abs(ch).max(), HIT['three'], .26, 0); add(fx, thump(1, 45), HIT['three'], .5, 0)
add(fx, thump(1, 50), HIT['win'] + .5, .35, 0)
add(fx, whoosh(.6, 1), HIT['sign'] - .3, .12, 0)
# ---- master ----
mix = score + fx + np.stack([v, v], 1) * 1.0
for c in (0, 1): mix[:, c] = limit(mix[:, c], .95)
sf.write(os.path.join(D, 'out/mix.wav'), mix.astype(np.float32), SR, subtype='PCM_24')
print('mix.wav', round(len(mix) / SR, 2), 's peak', round(float(np.abs(mix).max()), 3), 'music gain', round(mus_gain, 2))
