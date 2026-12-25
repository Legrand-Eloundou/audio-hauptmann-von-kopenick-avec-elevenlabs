import os,sys,json,subprocess,numpy as np
os.environ['HF_HUB_DISABLE_XET']='1'
from faster_whisper import WhisperModel
raw=subprocess.run(['/root/ffbin/ffmpeg','-i',sys.argv[1],'-f','s16le','-ac','1','-ar','16000','-'],capture_output=True).stdout
a=np.frombuffer(raw,np.int16).astype(np.float32)/32768
m=WhisperModel('small',compute_type='int8')
segs,_=m.transcribe(a,language='de',word_timestamps=True)
W=[]
for s in segs:
    for w in s.words: W.append([round(w.start,2),round(w.end,2),w.word.strip()])
json.dump(W,open(sys.argv[2],'w'),ensure_ascii=False)
for w in W: print(w[0],w[1],w[2])
