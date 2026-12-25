import sys,hashlib,urllib.request,urllib.parse,time,os
UA={'User-Agent':'ClaudeCodeResearchClient/1.0 (https://claude.ai; educational video research) python-urllib/3.13'}
for name in sys.argv[1:]:
    n=name.replace(' ','_'); h=hashlib.md5(n.encode()).hexdigest()
    u=f'https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{urllib.parse.quote(n)}'
    out=n.replace('/','_')
    if os.path.exists(out): print('have',out); continue
    try:
        d=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read(); open(out,'wb').write(d); print('OK',len(d)//1024,'KB',out)
    except Exception as e: print('ERR',e,n)
    time.sleep(2)
