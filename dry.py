"""DRY=1 python dry.py <batch>: write the MIDI of every piece in a batch without making a sound; list held semitones between parts."""
import os,sys,importlib
os.environ['DRY']='1'
from band import *
P=importlib.import_module(f'pieces{sys.argv[1]}')
for k,v in P.PIECES.items():
    if sys.argv[2:] and k not in sys.argv[2:]: continue
    for i in(1,2,3):
        MIDI.clear();s=v[0](i);ev=[(t,d,m,st) for st,l in MIDI.items() if st not in('drum','low','wood','claps','cymbal','sistrum') for t,d,m,_ in l];bad=[]
        for a in range(len(ev)):
            for b in range(a+1,len(ev)):
                x,y=ev[a],ev[b];o=min(x[0]+x[1],y[0]+y[1])-max(x[0],y[0])
                if o>.45 and abs(x[2]-y[2])%12 in(1,11) and x[3]!=y[3]: bad.append((round(max(x[0],y[0])/s.bar+1,2),x[3],NAMES[int(x[2])%12]+str(int(x[2])//12-1),y[3],NAMES[int(y[2])%12]+str(int(y[2])//12-1)))
        if v: print(k,i,'%.1f s'%(s.n/SR),'semitones:',sorted(set(bad))[:9])
        save_midi(H+f'/out/{k}-{i}.mid',100)
