"""Mix: the ElevenLabs voice-over (the narrator) + the photoplay piano + the projector in the booth + a few period effects
→ out/mix.wav. The piano ducks under the voice (voice ≈ 10 dB above the music by RMS)."""
import sys, os, json, subprocess
import numpy as np, soundfile as sf
D = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio.sfx import SR, bp, lp, hp, add, limit, compress, t_, thump, whoosh, step, ding
rng = np.random.default_rng(1906)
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
# ---- projector in the booth: claw ticks + motor hum; the bed, and the only sound in the SILENCE ----
def claw(a=1.):
    d = .05; x = bp(rng.standard_normal(len(t_(d))), 1200, 5200) * np.exp(-t_(d) / .004) * .9 + np.sin(2 * np.pi * 190 * t_(d)) * np.exp(-t_(d) / .012) * .5
    return x * a
proj = np.zeros(N); t = .05
end0 = HIT['curtainOut'] + .4
while t < DUR - .05:
    f = 18 if t < end0 else max(0, 18 * (1 - (t - end0) / 1.2))
    if f < 1: break
    c = claw(.8 + .2 * rng.random()); s = int(t * SR); e = min(N, s + len(c)); proj[s:e] += c[:e - s]; t += 1 / f
hum = (np.sin(2 * np.pi * 60 * tt) * .5 + np.sin(2 * np.pi * 120 * tt) * .3) * .04 + bp(rng.standard_normal(N), 300, 1800) * .08
proj = proj * .5 + hum
t = end0                                                # the tail of the film flapping on the reel
while t < DUR - .1:
    x = bp(rng.standard_normal(int(.03 * SR)), 600, 4000) * np.exp(-t_(.03) / .006) * 1.2; s = int(t * SR); e = min(N, s + len(x)); proj[s:e] += x[:e - s]; t += 1 / max(4, 14 - (t - end0) * 5)
lev = np.interp(tt, [0, .4, .8, HIT['silence'] - .2, HIT['silence'] + .2, HIT['glance'], HIT['glance'] + .5, HIT['burn'], HIT['burn'] + .5, DUR],
                [1, 1, .4, .4, 1.1, 1.1, .4, .4, 1.0, 1.0])
proj = proj * lev * .1
# ---- effects ----
fx = np.zeros((N, 2))
def noiseburst(d, lo, hi, tau): return bp(rng.standard_normal(int(d * SR)), lo, hi) * np.exp(-t_(d) / tau)
add(fx, noiseburst(.03, 900, 6000, .004) * 2, .03, .25)                          # lamp click at the start
for dt in (.5, 1.3, 2.1): add(fx, thump(1, 85), SEC['DOORS']['t0'] + dt + .17, .45, (dt - 1.3) * .5)   # doors slam
for h in ('helmet', 'coat', 'sabre'): add(fx, whoosh(.3, 1), HIT[h] - .3, .12, 0); add(fx, thump(.6, 140), HIT[h], .18, 0)
# boots: the troop marching (STREET, then OBEY after the turn), heel click at the halt and the salute
def boots(t0, t1, rate):
    t = t0; i = 0
    while t < t1: add(fx, thump(1, 110) * .6 + np.pad(step(1), (0, len(thump(1)) - len(step(1)))) * .3, t, .1, -.3 + .15 * (i % 4)); t += 1 / rate; i += 1
boots(HIT['march'], HIT['halt'] + .2, 3.8); boots(HIT['turn'] + .7, SEC['TRAIN']['t0'], 3.8)
for h in ('halt', 'salute'): add(fx, step(1), HIT[h] + .02, .3, 0); add(fx, step(1), HIT[h] + .035, .25, .1)
# train: whistle (two detuned pipes + breath) and rail clack
d = 1.1; w = (np.sin(2 * np.pi * 740 * t_(d)) + .7 * np.sin(2 * np.pi * 932 * t_(d)) + .3 * bp(rng.standard_normal(len(t_(d))), 600, 3000)) * np.minimum(1, t_(d) / .08) * np.exp(-t_(d) / .5)
add(fx, w / np.abs(w).max(), HIT['whistle'], .14, .3)
t = SEC['TRAIN']['t0']
while t < SEC['RATHAUS']['t0']: add(fx, thump(1, 160) * .5, t, .1, .2); add(fx, thump(1, 160) * .5, t + .11, .08, .2); t += .42
add(fx, thump(1, 60), SEC['CASH']['t0'] + .5, .35, 0)                             # the iron cash box
for i in range(8): add(fx, ding(1)[:int(.4 * SR)] * np.exp(-t_(.4) / .08), HIT['coins'] - .3 + i * .09, .05, (i % 3 - 1) * .3)
add(fx, thump(1, 55), HIT['stamp4'], .5, 0); add(fx, thump(1, 70), HIT['pardon'], .4, 0)   # stamps
for i in range(10): add(fx, noiseburst(.05, 2500, 7000, .02), HIT['pardon'] - 1.6 + i * .11, .04, .1)    # pen scratch
for h in ('flash1', 'flash2', 'flash3'): add(fx, noiseburst(.5, 200, 3000, .12) + np.pad(noiseburst(.02, 2000, 8000, .003) * 2, (0, int(.5 * SR) - int(.02 * SR))), HIT[h], .22, .2)   # magnesium "poof"
# ---- master ----
mix = score + fx + np.stack([proj * .9, proj], 1) + np.stack([v, v], 1) * 1.0
for c in (0, 1): mix[:, c] = limit(mix[:, c], .95)
sf.write(os.path.join(D, 'out/mix.wav'), mix.astype(np.float32), SR, subtype='PCM_24')
print('mix.wav', round(len(mix) / SR, 2), 's peak', round(float(np.abs(mix).max()), 3), 'music gain', round(mus_gain, 2))
