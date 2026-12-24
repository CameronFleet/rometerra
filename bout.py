"""2. The Bout. Five beats to the bar, short-short-LONG. Two layers of exactly the same length: `base` (the sand) and `full` (the crowd is with you).
The sample plays base alone once, then base and full together, then falls back into its own beginning."""
from players import *;from theme import *
BPM=212;spb=60/BPM;L=20 # eighths a minute; bars in the loop
CH=['D','D','D','D','D','Gm','Eb','D','Eb','Eb','Cm','D','Gm','Gm','Eb','D','Bb','Gm','Cm','D']
R={'D':38,'Gm':43,'Cm':36,'Eb':39,'Bb':34};FI={'D':(50,57,62),'Gm':(50,55,62),'Cm':(48,55,63),'Eb':(51,58,63),'Bb':(50,58,65)}
N=int(round(L*5*spb*SR))
def T(b):
    p=b%5;return (b+{0:0,1:.02,2:-.015,3:.01,4:.03}.get(p,0))*spb
F=MEM+'Frame Drum';BD=MEM+'Bass Drum 1';TM=MEM+'Tom 1/Mallet'
IR=lambda:room(np.random.default_rng(7),1.7,.03,[(38,.3,-.8),(57,.26,.8),(96,.2,-.4),(141,.2,.6),(188,.13,-.7)],7000,.6)
def base():
    rng=np.random.default_rng(80);tr={k:Track(N) for k in('ostinato','bass','organ','horns','tibia','drum','low')};d1,d2=Drift(rng,.006,.004),Drift(rng,.005,.004)
    # cellos on the string, very quiet: root root FIFTH, with a different last word every bar
    for i,c in enumerate(CH):
        r=R[c]+12 if R[c]<38 else R[c];f=r+7;up=r+{'D':8,'Gm':10,'Cm':10,'Eb':9,'Bb':9}[c]
        w=[[r,r,f,None,up],[r,None,f,r,f],[r,r,f,r,None],[r,None,f,up,f]][[0,2,1,3,0,1,2,3,1,0,2,3,0,1,3,2,0,3,1,2][i]]
        if i==4: w=[r,r,r,None,up] # the tune leans on Bb here
        for p,m in enumerate(w):
            if m: note(tr['ostinato'],'spic',T(i*5+p)+d1(),.16,m,np.clip([.62,.42,.66,.36,.4][p]*(1+.18*np.sin(i/20*2*np.pi*2-1.5))*(1+rng.normal(0,.07)),0,1),rng,.3,.004,.12,stem='ostinato')
        note(tr['bass'],'cbp',T(i*5)+d2(),.7,R[c] if R[c]>34 else 46,.55,rng,0,.004,.25,stem='bass')
        if i%2==0 or i>15: note(tr['bass'],'cbp',T(i*5+2)+d2(),.7,R[c] if R[c]>34 else 46,.45,rng,0,.004,.25,stem='bass')
    # the water organ holds its breath: an open fifth and one voice creeping by semitones
    line=[(0,4,57),(4,1,58),(5,2,55),(7,1,57),(8,2,58),(10,1,60),(11,1,57),(12,2,58),(14,1,55),(15,1,57),(16,1,58),(17,1,58),(18,1,60),(19,1,57)]
    for i,l,m in line: note(tr['organ'],'org8',T(i*5)-.02,l*5*spb+.02,m,.5,rng,-.25,.09,.14,stem='organ')
    for i,l,m in ((0,5,50),(5,1,55),(6,1,51),(7,1,50),(8,2,51),(10,1,48),(11,1,50),(12,2,55),(14,1,51),(15,1,50),(16,1,46),(17,1,55),(18,1,48),(19,1,50)): note(tr['organ'],'org8',T(i*5)-.02,l*5*spb+.02,m,.4,rng,-.25,.09,.14,stem='organ')
    # a cornu somewhere behind the gate: the knock
    for i,ms,v in((0,(50,50,57),.42),(12,(43,43,50),.36)):
        for p,m,d in zip((0,1,2),ms,(.8,.8,3.2)): note(tr['horns'],'horn',T(i*5+p)+d1()+.01,d*spb,m,v*(1.1 if p==2 else .9),rng,-.55,.02,.25,0,.3,0,.2 if p==2 else 0,'horns')
    # one reed, nerves
    for i,ms in((3,((2,1,69,),(3,1,67),(4,1,65))),(7,((1,1,69),(2,.5,70),(2.5,.5,69),(3,2,67))),(11,((2,1,70),(3,1.7,69))),(19,((3,1,67),(4,1,69)))):
        tibia(tr['tibia'],[(T(i*5+p),d*spb,m,.5) for p,d,m in ms],rng,'oboe',.5,'tibia',vib=10,breathy=False)
    for i in range(L):
        for p,k,v in((0,'d',.6),(1,'d' if i%4!=3 else 'k',.4),(2,'d',.78),(3.5,'k',.25),(4,'k',.42)):
            if k=='k' and rng.random()<.2: continue
            hit(tr['drum'],F,'HDrumL_Hit_*' if k=='d' else 'HDrumS_HitMuted*',T(i*5+p)+d2(),np.clip(v*(1+rng.normal(0,.1)),.08,1),rng,.05 if k=='d' else -.2,1 if k=='d' else .8,-1,1.4,stem='drum',key=36 if k=='d' else 38)
        if i%4==0: hit(tr['low'],BD,'*_v2*|*_v3*',T(i*5+2)+d2(),.4,rng,0,1,0,2,stem='low',key=35)
        if i%8==7:
            for p,v in((3,.2),(3.5,.26),(4,.32),(4.5,.4)): hit(tr['low'],TM,'*HitM*',T(i*5+p)+d2(),v,rng,.15,.8,-3,1.2,stem='low',key=41)
    return tr
def full():
    rng=np.random.default_rng(81);tr={k:Track(2*N) for k in('horns','tibia','organ','bass','drum','low','claps','cymbal','sistrum')};d1,d2,d3=Drift(rng,.006,.004),Drift(rng,.006,.004),Drift(rng,.005,.004)
    th=seq(FIVE,0,5);arch=[.78,.66,.8,.74,.84,.7,.64,.6,.8,.68,.72,.66,.84,.76,.92,.84,.9,.76,.74,.82]
    # the tune: reeds high, organ under them. Tongued where it knocks, slurred where it falls
    S=[(T(b),T(b+d)-T(b),m+0,np.clip(arch[i]*(1.05 if p==0 or d>=3 else .92)*(1+rng.normal(0,.04)),0,1)) for b,d,m,i,p in th];tg={j for j,(b,d,m,i,p) in enumerate(th) if p==0 or p==2 and d>=2}
    tibia(tr['tibia'],S,rng,'oboe',.2,'tibia',tongue=tg,vib=14)
    for b,d,m,i,p in th:
        if i in(4,5,6,7): continue # the organ drops out and lets the pipes run
        note(tr['organ'],'org',T(b)+d1()*.5,(T(b+d)-T(b))*.94,m,.8,rng,-.2,.012,.08,.03,stem='organ')
        if p==2 and d>=2 or i==15 and p==3:
            for q in FI[CH[i]]:
                if q!=m: note(tr['organ'],'org',T(b)+.006,(T(b+d)-T(b))*.9,q,.6,rng,-.3,.02,.1,.03,stem='organ',g=.42)
    # bronze: only notes a tube without valves can blow. A pair in D, and a pair in G that takes over in bars 13-14
    def brass(i,ns,v,k='horn',pan=-.4):
        for p,m,d in ns:
            for j,(kk,pn) in enumerate(((k,pan),('tbn',pan+.25))): note(tr['horns'],kk,T(i*5+p)+d2()+j*.008,d*spb*.93,m,np.clip(v*(1.08 if d>=2 else .94)*(1+rng.normal(0,.04)),0,1),rng,pn,.012,.16,.02,.25,0,.12 if d>=3 else 0,'horns',1 if j==0 else .6)
    for i,ns,v in((0,((0,50,1),(1,50,1),(2,57,3)),.82),(2,((0,50,1),(1,50,1),(2,57,3)),.84),(3,((2,57,3),),.7),(4,((0,50,1),(1,50,1),(2,62,3)),.88),(7,((0,57,1),(1,57,1),(2,62,1),(3,57,2)),.8),(11,((2,57,3),),.7),(12,((0,55,1),(1,55,1),(2,62,3)),.86),(13,((0,55,1),(1,55,1),(2,50,3)),.74),(14,((0,55,1),(1,55,1),(2,55,3)),.9),(15,((0,57,1),(1,57,1),(2,62,3)),.95),(19,((0,50,1),(1,50,1),(2,50,3)),.9)): brass(i,ns,v)
    for i,c in enumerate(CH):
        r=R[c];note(tr['bass'],'cb',T(i*5)+d3(),5*spb*.9,r if r>34 else 34,.7,rng,0,.02,.2,.05,stem='bass')
        note(tr['bass'],'cello',T(i*5)+d3(),5*spb*.92,r+12,.7,rng,.2,.03,.2,.05,stem='bass')
    knock={0,2,4,8,10,12,14,18,19}
    for i in range(L):
        k=i in knock
        for p,v in ((0,.74),(1,.62 if k else .3),(2,.95 if k else .8),(4,.4)):
            if p==1 and not k and rng.random()<.5: continue
            hit(tr['low'],BD,'*',T(i*5+p)+d3(),np.clip(v*(1+rng.normal(0,.05)),0,1),rng,0,1,2,1.6,stem='low',key=35);hit(tr['drum'],TM,'*HitM*',T(i*5+p)+d3(),np.clip(v*(1+rng.normal(0,.07)),0,1),rng,.25,.9,-2,1.4,stem='drum',key=41)
        for p in np.arange(0,5,.5):
            v={0:.5,2:.55}.get(p,.3 if p%1==0 else .2)*(1+rng.normal(0,.12))
            if rng.random()<.82: hit(tr['drum'],F,'HDrumS_Hit*',T(i*5+p)+d3(),v,rng,-.3,.5,1,.8,stem='drum',key=38)
        # the stands have learned his knock and clap it: forty pairs of hands, none of them together
        for p in((0,1,2) if k else (2,)):
            for _ in range(9 if k else 5):
                hit(tr['claps'],IDI+'Claps','Clap_rr*',T(i*5+p)+abs(rng.normal(.012,.02)),rng.uniform(.4,.9)*(1 if p==2 else .75),rng,rng.uniform(-.9,.9),1,rng.normal(-1.5,1.2),.5,9000)
        log('claps',T(i*5+2),.1,39,.7)
        for p in(1,3,4):
            if rng.random()<.75: hit(tr['sistrum'],IDI+'Sleigh Bells','Sleighbells_Hit*',T(i*5+p)+d3(),.35+.15*(p==4),rng,.55,1,1,.5,None,'sistrum',70)
    for i,v in((0,.8),(8,.6),(16,.8)): hit(tr['cymbal'],IDI+'Clash Cymbals 2','*_mp*|*_f1*',T(i*5+2)+.003,v,rng,-.3,1,0,3.2,7500,'cymbal',49)
    return tr
B=dict(ostinato=-26,bass=-29,organ=-28,horns=-28,tibia=-27,drum=-25,low=-32);BW=dict(ostinato=.18,bass=.05,organ=.35,horns=.8,tibia=.5,drum=.22,low=.2)
U=dict(horns=-19.5,tibia=-21,organ=-22.5,bass=-28.5,drum=-24.5,low=-25,claps=-27,cymbal=-29,sistrum=-32);UW=dict(horns=.35,tibia=.3,organ=.25,bass=.08,drum=.18,low=.12,claps=.45,cymbal=.25,sistrum=.25)
def eqs(x):
    f=dict(ostinato=lambda y:shelf(eq(hp(y,75),280,-3,.8),1500,5),bass=lambda y:eq(eq(hp(y,45),220,-2,.8),800,3,.7),organ=lambda y:shelf(eq(hp(y,130),350,-2,.8),1500,3),horns=lambda y:shelf(hp(y,100),1200,5),tibia=lambda y:buzz(eq(hp(y,220),1400,-5,.8)),low=lambda y:eq(hp(y,42),240,-3,.8),drum=lambda y:shelf(hp(y,60),1200,7),claps=lambda y:hp(y,350),cymbal=lambda y:hp(y,300))
    return {k:f[k](v) if k in f else v for k,v in x.items()}
def layer(tr,M):
    return eqs({k:bus(v.b,M[k]) for k,v in tr.items()})
def make():
    a=layer(base(),B);bm={k:list(v) for k,v in MIDI.items()};MIDI.clear()
    b=layer(full(),U);fm={k:list(v) for k,v in MIDI.items()};MIDI.clear();n=N/SR
    for k,v in bm.items(): MIDI[k+' (base)' if k in fm else k]=v+[(t+n,d,m,w) for t,d,m,w in v]
    for k,v in fm.items(): MIDI[k+' (full)' if k in bm else k]=[(t+n,d,m,w) for t,d,m,w in v]
    # full was rendered at the start of a ring two loops long; move it one loop later so its last notes ring over into the calm start
    ir=IR();A=sum(a.values())+reverb(sum(a[k]*BW[k] for k in a),ir);dry=np.roll(sum(b.values()),N,0);send=np.roll(sum(b[k]*UW[k] for k in b),N,0)
    fold=lambda z:z[:N]+z[N:]
    # the step itself: a drum roll in the last calm bar, and the full layer landing on the one
    rng=np.random.default_rng(5);r=Track(2*N)
    for j,p in enumerate(np.concatenate([np.arange(0,3,.5),np.arange(3,5,.25)])): hit(r,TM,'*HitM*',N/SR-5*spb+p*spb,.18+.55*(p/5)**1.5,rng,.2,1,-2,1)
    roll=r.b*10**(-6/20)*.5
    np.save(H+'/out/bout_roll.npy',roll[N-int(5*spb*SR):][:int(4*SR)].astype('f4'))
    y=np.concatenate([A,A])+dry+reverb(send+roll*.25,ir)+roll
    Bm=fold(dry)+reverb(fold(send),ir);np.save(H+'/out/bout_layers.npy',np.stack([A,Bm]).astype('f4'))
    return y,{},BPM,{**{'b_'+k:v for k,v in a.items()},**{'f_'+k:v for k,v in b.items()}}
