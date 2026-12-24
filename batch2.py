import sys
from kit import *
O=H+'/out/batch-2/';which=sys.argv[1];R={}
def rep(k,w): R[k]=w[0];print(k,w[0],'limiter %.1f'%w[1],flush=True)
def one(s,ir,g,f,t,db=-55): return write(trimtail(song([(s,0)],ir,s.n)*g,db),O+f,t)
if which=='race':
    import race as m;ir=m.IR();L={}
    for i in(1,2,3): L[i]=m.lap(i);save_midi(H+f'/out/race-{i}.mid',160)
    rd,ge,st,ln=m.ready(),m.gear(),m.stumble(),m.line();save_midi(H+'/out/race-rest.mid',160);n=m.N;b=int(m.bar*SR);r=rd.n
    loops={i:loop(L[i],ir) for i in L};g=gain_for(loops[3],-17)
    for i in L: rep(f'lap{i}',write(padded(loops[i])*g,O+f'race-lap{i}'+('-v2' if i==3 else '')+'.mp3',f'Rometerra: Shave the Post, lap {i}'))
    rep('ready',one(rd,ir,g,'race-ready.mp3','Rometerra: Shave the Post, the gates'));rep('gear',one(ge,ir,g,'race-gear.mp3','Rometerra: Shave the Post, next lap'));rep('finish',one(ln,ir,g,'race-finish.mp3','Rometerra: Shave the Post, the line'))
    a=r;P=[(rd,0),(L[1],a),(ge,a+n-b),(L[2],a+n),(st,a+2*n),(L[3],a+2*n+st.n),(ln,a+3*n+st.n)];x=song(P,ir,a+3*n+st.n+ln.n);rep('song',write(trimtail(x[LEAD-int(.05*SR):]*g),O+'race-song-v2.mp3','Shave the Post',128))
    ns=dict(loopStart=PAD,loopEnd=PAD+n/SR,bar=m.bar)
if which=='alley':
    import alley as m;ir=m.IR();a=m.section('loop');save_midi(H+'/out/alley-loop.mid',134);b=m.section('more');save_midi(H+'/out/alley-more.mid',134);i,e=m.section('intro'),m.section('end');MIDI.clear();L=loop(a,ir);g=gain_for(L)
    rep('loop',write(padded(L)*g,O+'alley-loop.mp3','Rometerra: Not the Face'));x=song([(i,0),(a,i.n),(b,i.n+m.N),(e,i.n+2*m.N)],ir,i.n+2*m.N+e.n);rep('song',write(trimtail(x[LEAD-int(.05*SR):]*g),O+'alley-song.mp3','Not the Face',128))
    ns=dict(loopStart=PAD,loopEnd=PAD+m.N/SR,bar=m.N/SR/16)
if which=='shorts':
    import shorts as m;ir=m.IR();ns={}
    for k,t,l in(('quest','The Knock',-18),('answer','The Door',-18),('letter','Delivered',-19),('win','Right Address',-16.5),('lose','Wrong Door',-20)):
        s=getattr(m,k)();save_midi(H+f'/out/{k}.mid',60);x=song([(s,0)],ir,s.n)[LEAD-int(.02*SR):];rep(k,write(trimtail(x*gain_for(x,l),-55),O+k+('-v2' if k=='win' else '')+'.mp3','Rometerra: '+t))
R['_']=ns;json.dump(R,open(O+f'_{which}.json','w'));print(ns)
