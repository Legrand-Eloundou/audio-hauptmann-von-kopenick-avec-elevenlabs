import sys,urllib.request,urllib.parse,re,time,html
UA='ClaudeCodeResearchClient/1.0 (https://claude.ai; educational video research) python-urllib/3.13'
for q in sys.argv[1:]:
    for att in range(4):
        u='https://commons.wikimedia.org/w/index.php?'+urllib.parse.urlencode({'search':q,'title':'Special:Search','profile':'images','fulltext':1,'ns6':1})
        try:
            t=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=40).read().decode()
            if 'Wikimedia Error' in t[:2000]: raise Exception('err page')
            fs=sorted(set(html.unescape(x) for x in re.findall(r'title="File:([^"]+)"',t) if 'does not exist' not in x))
            print('==',q,len(fs),flush=True); [print('  ',f,flush=True) for f in fs]; break
        except Exception as e:
            print('..',q,str(e)[:40],flush=True); time.sleep(60)
    time.sleep(25)
