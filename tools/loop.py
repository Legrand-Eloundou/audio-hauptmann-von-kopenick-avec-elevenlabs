import sys,hashlib,urllib.request,urllib.parse,os,time
UA='ClaudeCodeResearchClient/1.0 (https://claude.ai; educational video research) python-urllib/3.13'
out=sys.argv[1]; names=[l.strip().replace(' ','_') for l in open(sys.argv[2]) if l.strip()]
time.sleep(float(sys.argv[4]) if len(sys.argv)>4 else 0)
t_end=time.time()+float(sys.argv[3])
while time.time()<t_end:
    todo=[n for n in names if not os.path.exists(os.path.join(out,n))]
    if not todo: break
    for n in todo:
        if time.time()>t_end: break
        h=hashlib.md5(n.encode()).hexdigest(); q=urllib.parse.quote(n)
        for W in (1280,960):
            u=f'https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{W}px-{q}'+('.jpg' if n.lower().endswith('.tif') else '')
            try:
                d=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':UA}),timeout=40).read()
                open(os.path.join(out,n),'wb').write(d); print(time.strftime('%H:%M:%S'),'OK',W,n,len(d),flush=True); break
            except Exception as e:
                s=str(e); print(time.strftime('%H:%M:%S'),'err',W,s[:30],n[:40],flush=True)
                if '404' in s: names.remove(n); break
                if '429' in s: time.sleep(45); break
            time.sleep(4)
        time.sleep(8)
print('DONE',flush=True)
