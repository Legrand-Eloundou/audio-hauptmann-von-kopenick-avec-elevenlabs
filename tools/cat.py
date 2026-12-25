import sys,re,urllib.request,urllib.parse,time
UA='ClaudeCodeResearchClient/1.0 (https://claude.ai; educational video research) python-urllib/3.13'
for c in sys.argv[1:]:
    u='https://commons.wikimedia.org/wiki/Category:'+urllib.parse.quote(c.replace(' ','_'))
    try:
        h=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=30).read().decode()
    except Exception as e: print('ERR',c,e); continue
    print('SUB',sorted(set(urllib.parse.unquote(x) for x in re.findall(r'href="/wiki/Category:([^"#?]+)"',h)))[:90])
    fs=sorted(set(re.findall(r'href="/wiki/File:([^"#?]+)"',h)))
    print('##',c,len(fs))
    for f in fs: print('  ',urllib.parse.unquote(f))
    time.sleep(1)
