import sys,hashlib,urllib.request,urllib.parse,os,time
UA='ClaudeCodeResearchClient/1.0 (https://claude.ai; educational video research) python-urllib/3.13'
out=sys.argv[1]
for n in sys.argv[2:]:
    n=n.replace(' ','_'); h=hashlib.md5(n.encode()).hexdigest(); q=urllib.parse.quote(n)
    dst=os.path.join(out,n if not n.lower().endswith(('.tif','.png','.jpeg')) else n)
    if os.path.exists(dst): print('have',n); continue
    ok=False
    for W in (1280,960,500):
        if W: u=f'https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{W}px-{q}'+('.jpg' if n.lower().endswith('.tif') else '')
        else: u=f'https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{q}'
        try:
            d=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=40).read()
            open(dst,'wb').write(d); print('OK',W,n,len(d)); ok=True; break
        except Exception as e:
            print('  err',W,str(e)[:40],flush=True)
            if '429' in str(e): time.sleep(15)
    if not ok: print('FAIL',n)
    time.sleep(6)
