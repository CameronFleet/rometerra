"""1. The Street. 104 beats a minute, a walk with somewhere to be. Lyre asks, pan pipes answer back, the double pipe takes the view."""
from players import *;from theme import *
def make():
    rng=np.random.default_rng(49);spb=60/104;BAR=4;bars=24;N=int(round(bars*BAR*spb*SR))
    def T(b): # swung eighths (57:43) and a phrase that breathes: a hair late towards the end of every fourth bar
        i=np.floor(b);f=b-i;f=f*1.14 if f<=.5 else .57+(f-.5)*.86;ph=(b/16)%1;return (i+f)*spb+.022*np.sin(np.pi*ph)**2*np.sign(ph-.35)*(ph>.35)
    tr={k:Track(N) for k in('lyre','kithara','tibia','tibia2','panpipes','bass','drum','scabellum','cymbal','bed')};d1,d2,d3=Drift(rng,.008,.006),Drift(rng,.008,.006),Drift(rng,.006,.005)
    acc={0:1.,1:.8,2:.92,3:.78}
    def vel(p,base): return base*(acc.get(p,.72))*(1+rng.normal(0,.06))
    # --- the theme on the lyre, bars 3-10 (index 2-9)
    arch=[.72,.62,.78,.62,.86,.66,.62,.78]
    for b,d,m,i,p in seq(A,8,4):
        t=T(b)+d1();v=np.clip(vel(p,arch[i])*(1.12 if d>=1.5 else 1),0,1)
        if i==1 and p==0: lyre(tr['lyre'],t-.05,[m-1 if m%12==5 else m-2],.3,rng,-.18,tau=.3,dur=.4) # a crushed grace note
        chord=[m]
        if i in(3,7) and p==(1 if i==3 else 1): chord=[m,m-12]
        lyre(tr['lyre'],t,chord,v,rng,-.18)
    # --- kithara: the walking accompaniment. Four patterns, never the same one twice running
    ch=['D','C', 'D','F C','D','Am','G','F C','F Am','D', 'F','C F','C','Am','F','G Dm','F G','Am', 'D','F C','F Am','D','D','F G']
    N3={'D':(50,57,62),'Dm':(50,57,62),'C':(48,55,60),'F':(53,60,65),'G':(55,62,67),'Am':(52,57,64)}
    pats=[[(0,0),(1,2),(1.5,1),(2.5,2),(3,1)],[(0,0),(.5,1),(1.5,2),(2,1),(3,2),(3.5,1)],[(0,0),(1.5,1),(2,2),(3,1)],[(0,0),(1,1),(1.5,2),(2.5,1),(3.5,2)]];last=-1
    for i,c in enumerate(ch):
        k=rng.choice([j for j in range(4) if j!=last]);last=k;c=c.split()
        if i in(9,21): # everybody stops: the knock stands alone
            lyre(tr['kithara'],T(i*4)+d2(),[50,57],.5,rng,.3,'kithara',tau=.8);continue
        for p,s in pats[k]:
            if rng.random()<.1 and p: continue
            a=N3[c[-1] if p>=2 else c[0]];light=.8 if 2<=i<10 else 1
            lyre(tr['kithara'],T(i*4+p)+d2(),[a[s]] if p else [a[0],a[1]],vel(p,.5*light),rng,.3,'kithara',tau=.7,model=.35)
    # --- double pipe: the B tune with the second pipe holding or shadowing it, bars 11-18
    S=[];ar=[.66,.62,.6,.55,.74,.7,.78,.62]
    for b,d,m,i,p in seq(B,40,4): S.append((T(b),T(b+d)-T(b),m+12*0,np.clip(ar[i]*(1.06 if d>=1 else .94)*(1+rng.normal(0,.04)),0,1)))
    tibia(tr['tibia'],S,rng,'oboe',.12,'tibia',tongue={i for i in range(len(S)) if rng.random()<.3})
    H=[(40,4,53),(44,2,52),(46,2,57),(48,4,55),(52,3,57),(56,4,53),(60,2,55),(62,2,53),(64,2,57),(66,2,55),(68,3,52)]
    tibia(tr['tibia2'],[(T(b),T(b+d)-T(b),m,.45) for b,d,m in H],rng,'clar',.02,'tibia2',vib=8,breathy=False)
    # --- pan pipes: the cheek. They only speak in his rests
    def pp(b,ms,v):
        for j,(o,d,m) in enumerate(ms): syrinx(tr['panpipes'],T(b+o)+rng.normal(0,.008),d*spb*.8,m,v*(1+rng.normal(0,.08)),rng,.45)
    pp(15,[(0,.3,74),(.5,.3,81)],.6);pp(23,[(0,.22,76),(.25,.22,76),(.5,.5,83)],.68);pp(31,[(0,.3,79),(.5,.3,76)],.55)
    pp(55,[(0,.25,76),(.25,.25,76),(.5,.45,81)],.55);pp(71,[(0,.4,81),(.5,.4,79)],.5)
    # --- the tune comes home on lyre and pipe together, neither quite agreeing with the other (heterophony), bars 19-22, and a tag over the shoulder
    R=[A[0],[(.5,'F4'),(.5,'A4'),(.5,'G4'),(.5,'E4'),(1,'C4'),(1,None)],A[6],A[7]];Q=[]
    for b,d,m,i,p in seq(R,72,4):
        lyre(tr['lyre'],T(b)+d1(),[m,m+12] if d>=1 and i<3 else [m],np.clip(vel(p,.68),0,1),rng,-.18)
        if i<3 and not(i==0 and p==.5) and not(i==2 and p in(.5,1.5)): Q.append((T(b)+.012,T(b+d)-T(b),m,.52))
    Q=[(t,(Q[j+1][0]-t if j+1<len(Q) and Q[j+1][0]-t<.75 else d),m,v) for j,(t,d,m,v) in enumerate(Q)];tibia(tr['tibia'],Q,rng,'oboe',.12)
    pp(86,[(0,.22,74),(.5,.22,74),(1,.7,81)],.56);pp(93,[(0,.35,76),(.5,.35,72),(1,.6,74)],.42)
    for o,m,v in((90,57,.42),(90.5,60,.38),(91,64,.5),(92,67,.36),(92.5,65,.34)): lyre(tr['lyre'],T(o)+d1(),[m],v,rng,-.18)
    # --- a soft bass, one or two notes a bar
    R0={'D':38,'Dm':38,'C':36,'F':41,'G':43,'Am':45}
    for i,c in enumerate(ch):
        c=c.split();L=[(0,R0[c[0]],.6)]
        if len(c)>1:L.append((2,R0[c[1]],.52))
        elif i%2: L.append((2.5,R0[c[0]]+7 if R0[c[0]]<43 else R0[c[0]]-5,.42))
        if i in(9,21): L=L[:1]
        if i==0: L=[]
        for p,m,v in L: note(tr['bass'],'cbp',T(i*4+p)+d3(),.75*spb*2,m,v,rng,0,.004,.2,stem='bass')
    # --- the beat: a hand drum, and the piper's wooden foot-clapper. Ghost notes come and go
    F=MEM+'Frame Drum'
    for i in range(24):
        stop=i in(9,21)
        for p,kind,v in((0,'d',.62),(1.5,'k',.36),(2,'d',.44),(3,'k',.42),(3.5,'k',.25)):
            if stop and p>1: continue
            if i==0 and p<2: continue
            if kind=='k' and rng.random()<.15: continue
            hit(tr['drum'],F,'HDrumL_Hit_*' if kind=='d' else 'HDrumS_HitMuted*',T(i*4+p)+d3(),v*(1+rng.normal(0,.1)),rng,-.05 if kind=='d' else .1,1 if kind=='d' else .8,0,1.2,stem='drum',key=36 if kind=='d' else 38)
        for p in(.5,1,2.5):
            if rng.random()<.3 and not stop: hit(tr['drum'],F,'HDrumS_HitMuted_v2*',T(i*4+p)+d3(),.15,rng,.1,.8,1,.5,stem='drum',key=38)
        for p in(1,3):
            if stop and p==3: continue
            hit(tr['scabellum'],IDI+'Woodblock','wood_click_pp*|wood_click_mp*',T(i*4+p)+d3(),.4+.1*(p==1)+rng.normal(0,.04),rng,-.25,1,-6,.4,6000,'scabellum',76)
        if i==5: # the foot answers his second knock when the pipes are busy
            pass
    for o in(31.5,87,87.5): hit(tr['scabellum'],IDI+'Woodblock','wood_click_mp*',T(o)+d3(),.5,rng,-.25,1,-4,.4,6500,'scabellum',76)
    for b,v in((8,.4),(40,.5),(64,.35),(72,.45)): hit(tr['cymbal'],IDI+'Finger Cymbals','*',T(b)+.004,v,rng,.35,1,0,2.5,stem='cymbal',key=81)
    # --- the bed: only under the pipe
    for i,(b,l,ms) in enumerate([(40,4,(53,60)),(44,2,(48,55)),(46,2,(53,57)),(48,4,(48,55)),(52,4,(52,57)),(56,4,(53,60)),(60,2,(55,62)),(62,2,(57,62)),(64,2,(53,60)),(66,2,(55,59)),(68,4,(52,57))]):
        for m in ms: note(tr['bed'],'cello',T(b)-.15,l*spb+.1,m,.3,rng,.1*(m%5-2),.5,.7,.1,stem='bed')
    # --- mix: an alley. Close walls, short tail
    M=dict(lyre=-20,kithara=-28.5,tibia=-21.5,tibia2=-27,panpipes=-25,bass=-28,drum=-29,scabellum=-34.5,cymbal=-36.5,bed=-36);W=dict(lyre=.2,kithara=.22,tibia=.27,tibia2=.3,panpipes=.42,bass=.06,drum=.15,scabellum=.3,cymbal=.35,bed=.4)
    x={k:bus(v.b,M[k]) for k,v in tr.items()}
    x['lyre']=shelf(eq(hp(x['lyre'],110),380,-2,.8),1800,7);x['kithara']=shelf(eq(hp(x['kithara'],90),300,-3,.8),1500,8);x['tibia']=buzz(eq(hp(x['tibia'],200),1400,-5,.8));x['tibia2']=hp(x['tibia2'],120);x['panpipes']=shelf(hp(x['panpipes'],350),2500,4);x['drum']=shelf(x['drum'],1200,7);x['scabellum']=shelf(x['scabellum'],1500,5);x['bass']=eq(x['bass'],700,3,.7);x['bed']=hp(x['bed'],140)
    ir=room(np.random.default_rng(1),.75,.012,[(17,.35,-.7),(26,.28,.8),(41,.22,-.3),(63,.14,.5)],7500,.8)
    dry=sum(x.values());wet=reverb(sum(x[k]*W[k] for k in x),ir);return dry+wet,{'dry':dry},104,x
