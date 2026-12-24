"""python batch.py <batch> <piece>: two passes and a song (or what the piece needs) into out/batch-N/."""
import sys,importlib
from kit import *
no,which=int(sys.argv[1]),sys.argv[2];O=H+f'/out/batch-{no}/';os.makedirs(O,exist_ok=True);P=importlib.import_module(f'pieces{no}');fn,irf,title=P.PIECES[which][:3];opt=(P.PIECES[which]+({},))[3];R={}
suf=opt.get('v','') # a new name when a published file changes
def rep(k,w): R[k]=w[0];print(which,k,w[0]['file'],w[0]['seconds'],'s',w[0]['lufs'],'LUFS',w[0]['peak'],'dB',w[0]['kB'],'kB limiter %.1f'%w[1],flush=True)
def mid(k): save_midi(H+f'/out/{which}-{k}.mid',100)
ir=irf();tg=opt.get('lufs',-18)
def kb(n): s=n/SR;return 128 if s<92 else 112 if s<106 else 96
if which=='cacus':
    s={}
    for i in(1,2,3,5): s[i]=fn(i);mid(i)
    L={i:loop(s[i],ir) for i in(1,2,3)};n=s[1].n;g=gain_for(L[1]+L[2]+L[3],-16.5);pk=np.abs((L[1]+L[2]+L[3])*g).max();g*=min(1,10**(-1.5/20)/pk)
    for i in L: rep(f'phase{i}',write(padded(L[i])*g,O+f'cacus-{i}{suf}.mp3',f'Rometerra: {title}, phase {i}'))
    parts=[(s[1],0),(s[1],n),(s[2],n),(s[1],2*n),(s[2],2*n),(s[3],2*n),(s[5],3*n)];x=song(parts,ir,3*n+s[5].n);rep('song',write(trimtail(x[LEAD-int(.05*SR):]*g,fadeout=1.5),O+f'cacus-song{suf}.mp3',title,kb(len(x))))
    ns=dict(loopStart=PAD,loopEnd=PAD+n/SR,bar=s[1].bar)
elif which=='title':
    a=fn(1);mid(1);e=fn(3);mid(3);n=a.n;L=loop(a,ir);g=gain_for(L,-17);rep('loop',write(padded(L)*g,O+f'title-loop{suf}.mp3','Rometerra: '+title));x=song([(a,0),(e,n)],ir,n+e.n);rep('song',write(trimtail(x[LEAD-int(.05*SR):]*g,fadeout=1.5),O+f'title-song{suf}.mp3',title,112))
    ns=dict(loopStart=PAD,loopEnd=PAD+n/SR,bar=a.bar,cues=[round(PAD+k*4*a.bar,4) for k in range(6)])
else:
    s={}
    for i in(1,2,3): s[i]=fn(i);mid(i)
    n=s[1].n;assert s[2].n==n;g=gain_for(song([(s[1],0)],ir,n)[:LEAD+n],tg)
    for i in(1,2): rep(f'pass{i}',write(trimtail(song([(s[i],0)],ir,n)[:LEAD+n+int(4*SR)]*g),O+f'{which}-{i}{suf}.mp3',f'Rometerra: {title}, pass {i}'))
    form=opt.get('form',(1,2));x=song([(s[k],j*n) for j,k in enumerate(form)]+[(s[3],len(form)*n)],ir,len(form)*n+s[3].n);rep('song',write(trimtail(x[LEAD-int(.05*SR):]*g,fadeout=1),O+f'{which}-song{suf}.mp3',title,kb(len(x))))
    ns=dict(every=n/SR,lead=LEAD/SR,bar=s[1].bar)
R['_']=ns;json.dump(R,open(O+f'_{which}.json','w'))
