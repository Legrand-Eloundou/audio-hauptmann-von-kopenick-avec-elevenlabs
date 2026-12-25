# cinematic bed for MARA-style videos.  usage: python3 music.py <video_dir>
import sys, os, importlib.util, subprocess, json, math
import numpy as np
VD = sys.argv[1]
spec = importlib.util.spec_from_file_location('shots', VD + '/shots.py'); S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
SR = 44100; DUR = S.DUR; N = int(DUR * SR) + SR
M = S.MUSIC   # dict of cue times
rng = np.random.default_rng(3)
L = np.zeros(N); R = np.zeros(N)
def hz(n):
    names = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}
    k = names[n[:-1]]; o = int(n[-1]); return 440 * 2 ** ((k - 9) / 12 + (o - 4))
def lp(x, a):   # one pole lowpass, a in (0,1)
    y = np.empty_like(x); acc = 0.0
    # vectorised via cumulative approach is complex; use chunked loop with numpy filter emulation
    from itertools import accumulate
    b = 1 - a
    out = np.fromiter(accumulate(x, lambda p, v: p * a + v * b), float, len(x))
    return out
def add(buf_l, buf_r, t, sig, pan=0.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if i >= N or j <= 0: return
    buf_l[i:j] += sig[:j - i] * (1 - pan) * .7071 * 1.4 / 1.4
    buf_r[i:j] += sig[:j - i] * (1 + pan) * .7071 * 1.4 / 1.4
def env(n, a, r, sus=1.0):
    e = np.ones(n) * sus; ai = int(a * SR); ri = int(r * SR)
    if ai: e[:ai] = np.linspace(0, sus, ai)
    if ri: e[-ri:] *= np.linspace(1, 0, ri)
    return e
def pad(t0, t1, notes, vol=.08, bright=.9):
    n = int((t1 - t0) * SR); tt = np.arange(n) / SR; sig = np.zeros(n)
    for k, nm in enumerate(notes):
        f = hz(nm)
        for det in (-.004, .0, .005):
            ph = 2 * np.pi * f * (1 + det) * tt + rng.random() * 6
            sig += (2 * ((ph / (2 * np.pi)) % 1) - 1) * .3      # saw
    sig = lp(sig, bright) * env(n, min(2.5, (t1 - t0) / 3), min(2.0, (t1 - t0) / 3)) * vol / len(notes)
    sig *= 1 + .15 * np.sin(2 * np.pi * .13 * tt)
    add(L, R, t0, sig, -.2); add(L, R, t0 + .011, sig * .9, .25)
def pluck(t, nm, vol=.18, dec=2.2, pan=0):
    f = hz(nm); n = int(dec * SR * 1.5); tt = np.arange(n) / SR
    s = (np.sin(2 * np.pi * f * tt) + .35 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 3) + .12 * np.sin(6 * np.pi * f * tt) * np.exp(-tt * 6)) * np.exp(-tt / dec * 2.2)
    s[:80] *= np.linspace(0, 1, 80)
    add(L, R, t, s * vol, pan)
def boom(t, vol=.6, f0=60):
    n = int(2.2 * SR); tt = np.arange(n) / SR
    s = np.sin(2 * np.pi * (f0 * tt + 40 * (1 - np.exp(-tt * 8)) / 8 * -1)) * np.exp(-tt * 2.2)
    nz = rng.normal(0, 1, n) * np.exp(-tt * 18) * .5
    add(L, R, t, (s + lp(nz, .6)) * vol)
def thump(t, vol=.35):
    n = int(.5 * SR); tt = np.arange(n) / SR
    add(L, R, t, np.sin(2 * np.pi * (48 * tt + 30 * tt * np.exp(-tt * 20))) * np.exp(-tt * 9) * vol)
def riser(t_end, dur=1.6, vol=.18):
    n = int(dur * SR); tt = np.arange(n) / SR
    nz = rng.normal(0, 1, n); s = nz - lp(nz, .97)
    s *= (tt / dur) ** 2.2 * vol
    add(L, R, t_end - dur, s, -.3); add(L, R, t_end - dur, s[::-1][::-1] * .8, .3)
def whoosh(t, vol=.12):
    n = int(.6 * SR); tt = np.arange(n) / SR
    nz = rng.normal(0, 1, n); s = (nz - lp(nz, .9)) * np.sin(np.pi * tt / .6) ** 2 * vol
    add(L, R, t - .3, s)
def sting(t, notes, vol=.22):
    for k, nm in enumerate(notes): pluck(t + k * .09, nm, vol, 3.2, (k - 1) * .3)

# ---------------- arrangement from cues
for a, b, chord, vol in M['pads']: pad(a, b, chord, vol)
for t in M.get('booms', []): boom(t); riser(t, 1.4)
for t in M.get('whoosh', []): whoosh(t)
def glitch(t, vol=.10):
    n = int(.07 * SR); tt = np.arange(n) / SR
    nz = rng.normal(0, 1, n); s = (nz - lp(nz, .5)) * np.exp(-tt * 40)
    f = rng.uniform(900, 2600); s += np.sign(np.sin(2 * np.pi * f * tt)) * .35 * np.exp(-tt * 50)
    add(L, R, t, s * vol, rng.uniform(-.6, .6))
def suck(t0, t1, vol=.16):                              # rising pitched swell (reverse-tape feel)
    n = int((t1 - t0) * SR); tt = np.arange(n) / SR; u = tt / (t1 - t0)
    f = 80 * (1 + 10 * u ** 2.5); ph = 2 * np.pi * np.cumsum(f) / SR
    s = (np.sin(ph) + .4 * np.sin(2.01 * ph) + .25 * (2 * ((ph / 6.283) % 1) - 1)) * u ** 1.8
    add(L, R, t0, s * vol, -.2); add(L, R, t0 + .007, s * vol * .9, .2)
for t in M.get('glitch', []): glitch(t)
for a, b in M.get('suck', []): suck(a, b)
for a, b, step in M.get('pulse', []):
    t = a
    while t < b: thump(t); t += step
for t, nm in M.get('notes', []): pluck(t, nm)
for t, notes in M.get('stings', []): sting(t, notes)
mix = np.stack([L, R], 1)[:int(DUR * SR)]
mix /= max(1e-6, np.abs(mix).max()); mix *= .9
os.makedirs(VD + '/out', exist_ok=True)
import wave
with wave.open(VD + '/out/music.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
# voice + music with ducking → master audio (-14 LUFS)
fc = ('[1:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.34[m];'
      '[0:a]aformat=sample_rates=44100:channel_layouts=stereo,adelay=0|0,apad[v];'
      '[v]asplit[v1][v2];[m][v2]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md];'
      '[v1][md]amix=inputs=2:duration=longest:normalize=0,atrim=0:%.2f,loudnorm=I=-14:TP=-1.5:LRA=11[o]' % DUR)
subprocess.run(['/root/ffbin/ffmpeg', '-loglevel', 'error', '-y', '-i', VD + '/voice.mp3', '-i', VD + '/out/music.wav', '-filter_complex', fc, '-map', '[o]', '-ar', '44100', VD + '/out/mix.wav'], check=True)
print('mix ok')
