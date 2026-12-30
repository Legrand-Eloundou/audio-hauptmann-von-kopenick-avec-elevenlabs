"""phrases.json → word-timed karaoke cards (words.js) + subtitles_de.srt. Display text uses digits; timing uses spoken length."""
import json, re, subprocess
P = json.load(open('phrases.json'))
SUB = {'vierter': ['4.'], 'neunzehnhundertneunundvierzig.': ['1949.'], 'Neunzehnhunderteinundfünfzig': ['1951'], 'Zweitausendvierundzwanzig:': ['2024:'], 'achteinhalb': ['8,5']}
SPOKEN = {'4.': 'vierter', '1949.': 'neunzehnhundertneunundvierzig', '1951': 'neunzehnhunderteinundfünfzig', '2024:': 'zweitausendvierundzwanzig', '8,5': 'achteinhalb'}
GOLD = {'frau', 'langeweile', 'nationalgericht', 'erfunden.', 'vw', 'autos.', 'herta', 'heuwer', 'currywurst.', 'currywurst?', 'ja', 'nein!', 'berlin,', '4.', 'september', '1949.', 'imbiss', 'charlottenburg,', 'kantstraße.', 'trümmern.', 'britischen', 'soldaten', 'currypulver', 'ketchup.', 'mischt.', 'probiert.', 'perfekt', 'wurst.', 'bauarbeiter,', 'mehr.', '1951', 'marke', 'chillup.', 'rezept', 'nie.', 'gedenktafel', 'heuwer.', 'vw?', 'wolfsburg', 'originalteil,', 'teilenummer.', '2024:', '8,5', 'millionen', 'vw.', 'merk', 'dir:', 'größte', 'folg', 'mir.'}
src = open('timeline.js').read(); T0 = [float(x) for x in re.findall(r"\['\w+',\s*([\d.]+)\]", src)]
words = []
for pi, p in enumerate(P):
    txt = p['text']
    for k, v in SUB.items(): txt = re.sub(r'(?<![\wäöüßÄÖÜ])' + k + r'(?![\wäöüßÄÖÜ])', ' '.join(v), txt)
    toks = txt.split(); wt = [len(SPOKEN.get(w, w)) + 1.5 for w in toks]; d = p['t1'] - p['t0']; t = p['t0']
    for i, w in enumerate(toks):
        words.append({'p': pi, 'w': w, 't': round(t, 3), 'gold': w.lower().strip('„“') in GOLD, 'end': w[-1] in '.,:?!…'}); t += d * wt[i] / sum(wt)
    words[-1]['pend'] = round(p['t1'], 3)
cards, cur = [], []
def flush():
    if cur: cards.append(list(cur)); cur.clear()
for i, w in enumerate(words):
    # 2026-12-20: the hook phrase is split like the others (≤ 4 words, 2 lines max); a short headline tag carries the full shock line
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
