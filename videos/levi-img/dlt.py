import sys,hashlib,urllib.request,urllib.parse,time,os
UA={'User-Agent':'ClaudeCodeResearchClient/1.0 (https://claude.ai; educational video research) python-urllib/3.13'}
for name in sys.argv[1:]:
    n=name.replace(' ','_'); h=hashlib.md5(n.encode()).hexdigest(); q=urllib.parse.quote(n)
    if os.path.exists(n): print('have',n); continue
    urls=[f'https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{w}px-{q}'+('.jpg' if n.lower().endswith(('.tif','.tiff')) else '') for w in (1280,960,500)]+[f'https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{q}']
    for u in urls:
        try:
            d=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read(); open(n,'wb').write(d); print('OK',len(d)//1024,'KB',u[-70:],flush=True); break
        except Exception as e:
            print('ERR',str(e)[:30],u[-50:],flush=True); time.sleep(6)
    time.sleep(5)
