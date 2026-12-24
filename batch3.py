import sys
import places as m
from kit import *
O=H+'/out/batch-3/';which=sys.argv[1];R={};TI=dict(baths='The Man Who Sings in the Bath',forum='With the Greatest Respect',palatine='Wipe Your Feet',temple='Drop Nothing')
def rep(k,w): R[k]=w[0];print(k,w[0],'limiter %.1f'%w[1],flush=True)
ir=getattr(m,'IR_'+which)();s={}
for i in(1,2,3): s[i]=getattr(m,which)(i);(save_midi(H+f'/out/{which}-{i}.mid',{'baths':90,'forum':88,'palatine':80,'temple':54}[which]))
n=s[1].n;x=song([(s[1],0)],ir,n);g=gain_for(x[:LEAD+n],-19 if which=='temple' else -18)
for i in(1,2): rep(f'pass{i}',write(trimtail(song([(s[i],0)],ir,n)[:LEAD+n+int(4*SR)]*g),O+f'{which}-{i}.mp3',f'Rometerra: {TI[which]}, pass {i}'))
rep('song',write(trimtail(song([(s[1],0),(s[2],n),(s[3],2*n)],ir,2*n+s[3].n)[LEAD-int(.05*SR):]*g,fadeout=1),O+f'{which}-song.mp3',TI[which],96 if n/SR>50 else 112))
R['_']=dict(every=n/SR,lead=LEAD/SR,bar=n/SR/{'baths':24,'forum':24,'palatine':16,'temple':14}[which]);json.dump(R,open(O+f'_{which}.json','w'));print(R['_'])
