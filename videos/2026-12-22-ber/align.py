"""Align the script's phrases to the voice-over WITHOUT any paid transcription: detect pauses with ffmpeg,
then fit consecutive phrases to the speech chunks (dynamic programming on speaking rate).
usage: python3 align.py voice.mp3 script_tagged.txt
writes phrases.json (per phrase t0/t1), cues.json + subs.js (subtitle cards), prints a table to REVIEW BY EYE
(fix obvious slips by hand in cues.json, then re-run with --cues-only to rewrite subs.js)."""
import re, json, subprocess, sys
mp3, src = sys.argv[1], sys.argv[2]
if '--cues-only' in sys.argv:
    cues = json.load(open('cues.json')); open('subs.js', 'w').write('export const CUES = ' + json.dumps(cues, ensure_ascii=False) + ';\n'); sys.exit()
FF = 'ffmpeg'
err = subprocess.run([FF, '-hide_banner', '-i', mp3, '-af', 'silencedetect=noise=-38dB:d=0.18', '-f', 'null', '-'], capture_output=True, text=True).stderr
dur = float(re.search(r'Duration: (\d+):(\d+):([\d.]+)', err).groups()[2]) + 60 * int(re.search(r'Duration: (\d+):(\d+)', err).group(2))
s = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', err)]; e = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', err)]
chunks, cur = [], 0.0
for a, b in zip(s, e):
    if a > cur + .05: chunks.append((cur, a))
    cur = b
if cur < dur - .1: chunks.append((cur, dur))
txt = re.sub(r'\[[^\]]*\]', '', open(src, encoding='utf-8').read()); txt = re.sub(r'\s+', ' ', txt).strip()
ph = [p.strip() for p in re.split(r'(?<=[.,:?!…;])\s+', txt) if p.strip()]
L = [len(re.sub(r'[^\wäöüßÄÖÜ]', '', p)) + (8 if re.search(r'\d', p) else 0) for p in ph]
n, m = len(ph), len(chunks)
if m > n: chunks = sorted(chunks, key=lambda c: c[1] - c[0], reverse=True)[:n]; chunks.sort(); m = n
rate = sum(L) / sum(b - a for a, b in chunks); INF = 1e18
dp = [[INF] * (m + 1) for _ in range(n + 1)]; bk = [[0] * (m + 1) for _ in range(n + 1)]; dp[0][0] = 0
for j in range(1, m + 1):
    d = chunks[j - 1][1] - chunks[j - 1][0]
    for i in range(1, n + 1):
        acc = 0
        for k in range(i, 0, -1):
            acc += L[k - 1]; c = dp[k - 1][j - 1] + ((acc / rate - d) ** 2) / max(d, .5)
            if c < dp[i][j]: dp[i][j] = c; bk[i][j] = k - 1
res, i = [], n
for j in range(m, 0, -1): k = bk[i][j]; res.append((chunks[j - 1], ph[k:i])); i = k
res.reverse(); P = []
for (a, b), ps in res:
    ln = [len(p) for p in ps]; t = a
    for p, l in zip(ps, ln): d = (b - a) * l / sum(ln); P.append({"t0": round(t, 2), "t1": round(t + d, 2), "text": p}); t += d
    print(f"{a:6.2f}-{b:6.2f} | " + " / ".join(ps))
json.dump(P, open('phrases.json', 'w'), ensure_ascii=False, indent=1)
cues, cur = [], None                       # subtitle cards: merge very short phrases, ≤ 64 chars
for p in P:
    if cur and cur['t1'] - cur['t0'] < 1.2 and len(cur['text']) + len(p['text']) <= 64 and p['t0'] - cur['t1'] < .6: cur['text'] += ' ' + p['text']; cur['t1'] = p['t1']
    else:
        if cur: cues.append(cur)
        cur = dict(p)
cues.append(cur)
for i, c in enumerate(cues):
    nxt = cues[i + 1]['t0'] if i + 1 < len(cues) else dur + 1
    c['t1'] = round(min(max(c['t1'] + .25, c['t0'] + 1.0), nxt - .02), 2)
json.dump(cues, open('cues.json', 'w'), ensure_ascii=False, indent=0)
open('subs.js', 'w').write('export const CUES = ' + json.dumps(cues, ensure_ascii=False) + ';\n')
print('voice', round(dur, 2), 's ·', len(P), 'phrases ·', len(cues), 'subtitle cards → cues.json, subs.js')
