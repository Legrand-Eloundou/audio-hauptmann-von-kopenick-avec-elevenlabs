"""Cut the original-time film to the kept intervals (keep.json): audio with 30 ms crossfades, video by frame select,
subtitles remapped. Zero ElevenLabs credits."""
import json, subprocess, numpy as np, soundfile as sf
iv = json.load(open('keep.json'))
a, sr = sf.read('out/mix.wav'); X = int(.015 * sr); parts = []
for s, e in iv:
    seg = a[int(round(s * sr)):int(round(e * sr))].copy(); r = np.linspace(0, 1, X)[:, None]
    seg[:X] *= r; seg[-X:] *= r[::-1]; parts.append(seg)
out = np.concatenate(parts)   # no overlap: audio stays frame-locked to the video
sf.write('out/mix_cut.wav', out.astype(np.float32), sr, subtype='PCM_24')
sel = '+'.join(f'between(t,{s:.4f},{e - 1/48:.4f})' for s, e in iv)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', 'out/video2.mp4', '-vf', f"select='{sel}',setpts=N/24/TB", '-an', '-c:v', 'libx264', '-crf', '14', '-preset', 'fast', 'out/video_cut.mp4'], check=True)
def m(t):
    acc = 0
    for s, e in iv:
        if s <= t < e: return acc + t - s
        acc += e - s
    return None
cues = [dict(c, t0=round(m(c['t0']), 3), t1=round(m(c['t0']) + c['t1'] - c['t0'], 3)) for c in json.load(open('cues2.json')) if m(c['t0']) is not None]
json.dump(cues, open('cues_cut.json', 'w'), ensure_ascii=False, indent=0)
print('audio', round(len(out) / sr, 2), 's; cues', len(cues), '; total', round(sum(e - s for s, e in iv), 2))
