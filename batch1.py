import sys
from kit import *
O=H+'/out/batch-1/';T0=os.path.expanduser('~/tiro/assets/rome-game/music/')
which=sys.argv[1];R={};C=[]
def rep(k,w): R[k]=w[0];print(k,w[0],'limiter %.1f'%w[1],flush=True)
if which=='street':
    import street as m;ir=m.IR();s={i:m.section(i) for i in(1,2,3,4)};save_midi(H+'/out/street-all.mid',104);e=m.ending();MIDI.clear()
    one={i:song([(s[i],0)],ir,m.N) for i in s};g=gain_for(one[1][:LEAD+m.N])
    for i,x in one.items(): x=trimtail(x[:LEAD+m.N+int(2.5*SR)]*g);rep(f'pass{i}',write(x,O+f'street-{i}'+('-v2' if i>2 else '')+'.mp3','Rometerra: The Street, pass %d'%i))
    chain=song([(s[k],j*m.N) for j,k in enumerate((1,2,3,4))]+[(e,4*m.N)],ir,4*m.N+e.n);x=trimtail(chain[LEAD-int(.05*SR):]*g);rep('song',write(x,O+'street-song-v2.mp3','The Street',128))
    ns=dict(every=m.N/SR,lead=LEAD/SR,bar=m.N/SR/24)
if which=='bout':
    import bout as m;ir=m.IR();b1,f1=m.base(),m.full();save_midi(H+'/out/bout-1.mid',212);b2,f2,st,en,ro=m.base(180),m.full(181,True),m.stands(),m.ending(),m.roll();MIDI.clear();B5=int(round(5*m.spb*SR));n=m.N
    parts=[(b1,0),(ro,n-B5),(b1,n),(f1,n),(st,2*n),(ro,2*n+st.n-B5),(b2,2*n+st.n),(f2,2*n+st.n),(en,3*n+st.n)]
    x=song(parts,ir,3*n+st.n+en.n);g=gain_for(x);rep('song',write(trimtail(x[LEAD-int(.05*SR):]*g),O+'bout-song.mp3','The Bout',128))
    A,F=loop(b1,ir),loop(f1,ir);k=min(1,10**(-2.7/20)/np.abs((A+F)*g).max());print('layer headroom %.1f dB'%(20*np.log10(k)));g*=k
    rep('base',write(padded(A)*g,O+'bout-calm.mp3','Rometerra: The Bout, calm layer'));rep('full',write(padded(F)*g,O+'bout-crowd.mp3','Rometerra: The Bout, crowd layer'));print('together',lufs1((A+F)*g))
    rr=song([(ro,0)],ir,ro.n);rep('roll',write(trimtail(rr*g),O+'bout-roll.mp3','Rometerra: The Bout, drum roll'))
    ns=dict(loopStart=PAD,loopEnd=PAD+n/SR,bar=n/SR/20)
if which=='night':
    import night as m;ir=m.IR();a=m.section(1);save_midi(H+'/out/night-1.mid',57);b=m.section(2);save_midi(H+'/out/night-2.mid',57);L=loop(a,ir);g=gain_for(L)
    rep('loop',write(padded(L)*g,O+'harbour-loop.mp3','Rometerra: The Harbour at Dusk'));x=song([(a,0),(b,m.N)],ir,m.N+b.n+int(4*SR));rep('song',write(trimtail(x[LEAD-int(.05*SR):]*g,fadeout=2),O+'harbour-song.mp3','The Harbour at Dusk',128))
    ns=dict(loopStart=PAD,loopEnd=PAD+m.N/SR,bar=m.N/SR/14)
R['_']=ns;json.dump(R,open(O+f'_{which}.json','w'));print(ns)
