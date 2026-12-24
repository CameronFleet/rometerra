"""2. The Bout. Five beats to the bar, short-short-LONG. Two layers of exactly the same length: `base` (the sand) and `full` (the crowd is with you).
The sample plays base alone once, then base and full together, then falls back into its own beginning."""
from kit import *
BPM=212;spb=60/BPM;L=20 # eighths a minute; bars in the loop
CH=['D','D','D','D','D','Gm','Eb','D','Eb','Eb','Cm','D','Gm','Gm','Eb','D','Bb','Gm','Cm','D']
R={'D':38,'Gm':43,'Cm':36,'Eb':39,'Bb':34};FI={'D':(50,57,62),'Gm':(50,55,62),'Cm':(48,55,63),'Eb':(51,58,63),'Bb':(50,58,65)}
N=nround(L*5*spb);spb=N/SR/(L*5)
def T(b):
    p=b%5;return (b+{0:0,1:.02,2:-.015,3:.01,4:.03}.get(p,0))*spb
F=MEM+'Frame Drum';BD=MEM+'Bass Drum 1';TM=MEM+'Tom 1/Mallet'
IR=lambda:room(np.random.default_rng(7),1.7,.03,[(38,.3,-.8),(57,.26,.8),(96,.2,-.4),(141,.2,.6),(188,.13,-.7)],7000,.6)
def base(seed=80):
    rng=np.random.default_rng(seed);s=Sect(N);tr=s.tracks('ostinato','bass','organ','horns','tibia','drum','low');d1,d2=Drift(rng,.006,.004),Drift(rng,.005,.004)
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
    return s.mix(B,BW,EQ)
def full(seed=81,high=False):
    rng=np.random.default_rng(seed);s=Sect(N);tr=s.tracks('horns','tibia','organ','bass','drum','low','claps','cymbal','sistrum');d1,d2,d3=Drift(rng,.006,.004),Drift(rng,.006,.004),Drift(rng,.005,.004)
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
    if high: # second time round the organ takes the top of the tune as well
        for b,d,m,i,p in th:
            if i>=8: note(tr['organ'],'org',T(b)+d1()*.5,(T(b+d)-T(b))*.94,m+12,.7,rng,-.1,.012,.08,.03,stem='organ',g=.4)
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
    return s.mix(U,UW,EQ)
B=dict(ostinato=-26,bass=-29,organ=-28,horns=-28,tibia=-27,drum=-25,low=-32);BW=dict(ostinato=.18,bass=.05,organ=.35,horns=.8,tibia=.5,drum=.22,low=.2)
U=dict(horns=-19.5,tibia=-21,organ=-22.5,bass=-28.5,drum=-24.5,low=-25,claps=-27,cymbal=-29,sistrum=-32);UW=dict(horns=.35,tibia=.3,organ=.25,bass=.08,drum=.18,low=.12,claps=.45,cymbal=.25,sistrum=.25)
EQ=dict(ostinato=lambda y:shelf(eq(hp(y,75),280,-3,.8),1500,5),bass=lambda y:eq(eq(hp(y,45),220,-2,.8),800,3,.7),organ=lambda y:shelf(eq(hp(y,130),350,-2,.8),1500,3),horns=lambda y:shelf(hp(y,100),1200,5),tibia=lambda y:buzz(eq(hp(y,220),1400,-5,.8)),low=lambda y:eq(hp(y,42),240,-3,.8),drum=lambda y:shelf(hp(y,60),1200,7),claps=lambda y:hp(y,350),cymbal=lambda y:hp(y,300))

def roll(bars=1):
    rng=np.random.default_rng(5);n=int(bars*5*spb*SR);s=Sect(n,3);tr=s.tracks('drum')
    for p in np.concatenate([np.arange(0,3,.5),np.arange(3,5,.25)]): hit(tr['drum'],TM,'*HitM*',p*spb,.18+.55*(p/5)**1.5,rng,.2,1,-2,1)
    return s.mix(dict(drum=-24),dict(drum=.25),dict(drum=lambda x:hp(x,70)))
def stands(bars=8):
    """The song's breather: only the crowd, the drum and one horn. They clap his knock; he answers on the pipe."""
    rng=np.random.default_rng(91);n=int(bars*5*spb*SR);s=Sect(n);tr=s.tracks('claps','low','drum','horns','tibia')
    for i in range(bars):
        for p in(0,1,2):
            if i in(3,6) and p<2: continue
            for _ in range(12): hit(tr['claps'],IDI+'Claps','Clap_rr*',T(i*5+p)+abs(rng.normal(.012,.022)),rng.uniform(.4,.9)*(1 if p==2 else .75),rng,rng.uniform(-.9,.9),1,rng.normal(-1.5,1.2),.5,9000)
            if p==2: hit(tr['low'],BD,'*',T(i*5+p),.85,rng,0,1,2,1.6,stem='low',key=35)
        for p in((3,3.5,4,4.5) if i in(2,7) else (3,4,4.5)): hit(tr['drum'],F,'HDrumS_Hit*',T(i*5+p),.3+.06*(p-3)*2 if i in(2,7) else .3 if p!=4.5 else .18,rng,-.3,.6,1,.8,stem='drum',key=38)
        log('claps',T(i*5+2),.1,39,.7)
    for i,ns in((1,((0,50,1),(1,50,1),(2,57,3))),(5,((0,57,1),(1,57,1),(2,62,3)))):
        for p,m,d in ns: note(tr['horns'],'horn',T(i*5+p),d*spb*.93,m,.7,rng,-.4,.015,.2,.02,.25,0,.12 if d>2 else 0,'horns')
    q=[(T(15+p),d*spb,m,v) for p,d,m,v in((0,1,62,.6),(1,1,62,.6),(2,2.6,69,.72),(5,1,65,.62),(6,1,67,.62),(7,1,63,.62),(8,1.6,62,.6))]+[(T(33),2*spb,69,.6),(T(35),spb,70,.7),(T(36),spb,69,.7),(T(37),spb,67,.7),(T(38),1.7*spb,69,.8)]
    tibia(tr['tibia'],q,rng,'oboe',.2,'tibia',vib=12)
    return s.mix(dict(U,claps=-24,low=-26,drum=-29,horns=-22,tibia=-22),UW,EQ)
def ending():
    """Three knocks, a held breath, and the whole amphitheatre on one D."""
    rng=np.random.default_rng(93);n=int(15*spb*SR);s=Sect(n);tr=s.tracks('claps','low','drum','horns','tibia','organ','bass','cymbal')
    for t,d,big in((0,.8,0),(1,.8,0),(2,2.2,0),(7,6.5,1)):
        for k,ms,pn in(('horn',(50,57) if not big else (50,57,62),-.4),('tbn',(38,50),-.1)):
            for m in ms: note(tr['horns'],k,t*spb+rng.normal(.004,.005),d*spb,m,.95,rng,pn,.012,.3,.02,.2,0,0,'horns')
        for m in(50,57,62,69,74): note(tr['organ'],'org',t*spb,d*spb,m,.8,rng,-.2,.012,.15,.03,stem='organ')
        note(tr['tibia'],'oboe',t*spb,d*spb,74 if big else 69 if t==2 else 62,.85,rng,.2,.012,.2,0,.3,12,0,'tibia')
        for k,m in(('cb',38),('cello',50)): note(tr['bass'],k,t*spb,d*spb,m,.8,rng,0,.02,.25,.05,stem='bass')
        for v in(1,.9): hit(tr['low'],BD,'*',t*spb,v,rng,0,1,2 if v==1 else 0,2.5,stem='low',key=35)
        hit(tr['drum'],TM,'*HitM*',t*spb,.95,rng,.25,1,-2,1.6,stem='drum',key=41)
        for _ in range(12): hit(tr['claps'],IDI+'Claps','Clap_rr*',t*spb+abs(rng.normal(.012,.022)),rng.uniform(.5,.9),rng,rng.uniform(-.9,.9),1,rng.normal(-1.5,1.2),.5,9000)
    hit(tr['cymbal'],IDI+'Clash Cymbals 2','*_f1*|*_fff*',7*spb,.8,rng,-.3,1,0,6,9000,'cymbal',49)
    return s.mix(dict(U,cymbal=-26),UW,EQ)
