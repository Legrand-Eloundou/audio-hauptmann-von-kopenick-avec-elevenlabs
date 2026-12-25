"""phrases.json → word-timed karaoke cards (words.js) + subtitles_de.srt. Display text uses digits; timing uses spoken length."""
import json, re, subprocess
P = json.load(open('phrases.json'))
SUB = {'Neunzehnhundertfünfundvierzig': ['1945'], 'acht zu drei': ['8:3'], 'null zu zwei': ['0:2'], 'Drei zu zwei': ['3:2'], 'vierundachtzigsten': ['84.'],
       'Neun Jahre': ['9', 'Jahre'], 'vier Jahren': ['4', 'Jahren'], 'acht Minuten': ['8', 'Minuten']}
SPOKEN = {'1945.': 'neunzehnhundertfünfundvierzig', '8:3': 'acht zu drei', '0:2.': 'null zu zwei', '3:2.': 'drei zu zwei', '84.': 'vierundachtzigsten', '9': 'neun', '4': 'vier', '8': 'acht'}
GOLD = {'fußball', 'leben', 'regen', 'weltmeister.', 'fritz', 'walter,', '1945.', 'rumänien.', 'sowjetunion,', 'liste.', 'ungarischer', 'wachmann.', 'saarland.', 'malaria.', 'hitze',
        'sonne', 'kraftlos.', 'befreit.', 'bern.', 'ungarn.', 'unbesiegt.', '8:3', '0:2.', 'regnen.', 'stollen', 'dassler', 'aus.', '84.', 'rahn.', '3:2.', 'fritz-walter-wetter.', 'ungar', 'gerettet.', 'finale.', 'folg', 'mir.', 'weltmeister'}
src = open('timeline.js').read(); T0 = [float(x) for x in re.findall(r"\['\w+',\s*([\d.]+)\]", src)]
words = []
for pi, p in enumerate(P):
    txt = p['text']
    for k, v in SUB.items(): txt = re.sub(r'(?<![\\wäöüß])' + k + r'(?![\\wäöüß])', ' '.join(v), txt)
    toks = txt.split(); wt = [len(SPOKEN.get(w, w)) + 1.5 for w in toks]; d = p['t1'] - p['t0']; t = p['t0']
    for i, w in enumerate(toks):
        words.append({'p': pi, 'w': w, 't': round(t, 3), 'gold': w.lower().strip('„“') in GOLD, 'end': w[-1] in '.,:?!…'}); t += d * wt[i] / sum(wt)
    words[-1]['pend'] = round(p['t1'], 3)
cards, cur = [], []
def flush():
    if cur: cards.append(list(cur)); cur.clear()
for i, w in enumerate(words):
    if cur and cur[0]['p'] == 0 and w['p'] == 0: cur.append(w); continue
    if cur:
        txt = ' '.join(x['w'] for x in cur + [w]); cross = any(cur[0]['t'] < s <= w['t'] for s in T0)
        prev = cur[-1]['w']; sent = prev[-1] in '.?!…' and not prev[:-1].isdigit(); soft = prev[-1] in ',:' and len(cur) >= 2
        if len(cur) >= 4 or len(txt) > 26 or cross or sent or soft or w['t'] - cur[-1]['t'] > 1.6: flush()
    cur.append(w)
flush()
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', 'voice.mp3'], capture_output=True, text=True).stdout)
out = []
for i, c in enumerate(cards):
    nxt = cards[i + 1][0]['t'] if i + 1 < len(cards) else dur + 1.0
    last = c[-1]; end = last.get('pend', last['t'] + .5)
    t1 = min(max(end + .3, c[0]['t'] + .8), nxt - .02)
    out.append({'t0': 0.0 if i == 0 else round(c[0]['t'] - .05, 3), 't1': round(t1, 3), 'words': [{'w': x['w'], 't': x['t'], 'gold': x['gold']} for x in c]})
open('words.js', 'w').write('export const CARDS = ' + json.dumps(out, ensure_ascii=False) + ';\n')
def ts(x): h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60; return f"{h:02}:{m:02}:{s:06.3f}".replace('.', ',')
open('subtitles_de.srt', 'w').write('\n'.join(f"{i+1}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{' '.join(w['w'] for w in c['words'])}\n" for i, c in enumerate(out)))
for c in out: print(f"{c['t0']:6.2f}-{c['t1']:6.2f}  " + ' '.join(('*' if w['gold'] else '') + w['w'] for w in c['words']))
print(len(out), 'cards')
