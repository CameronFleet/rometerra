"""The Street. 104 beats a minute, a walk with somewhere to be. Four passes of exactly the same length that can follow each other in any order, and an ending.
1 lyre asks, pan pipes answer, the double pipe takes the view (the sample). 2 the pan pipes have the tune and the lyre heckles. 3 hardly anybody about: a new, off-beat tune. 4 everybody."""
from kit import *
spb0=60/104;BARS=24;N=nround(BARS*4*spb0);spb=N/SR/96
def T(b): # swung eighths (57:43) and a phrase that breathes: a hair late towards the end of every fourth bar
    i=np.floor(b);f=b-i;f=f*1.14 if f<=.5 else .57+(f-.5)*.86;ph=(b/16)%1;return (i+f)*spb+.022*np.sin(np.pi*ph)**2*np.sign(ph-.35)*(ph>.35)
# pass 3's own tune: it starts off the beat, like somebody who has just remembered something
C=[[(.5,None),(.5,'B4'),(.5,'C5'),(.5,'A4'),(1,'G4'),(1,'D4')],[(.5,None),(.5,'E4'),(.5,'G4'),(.5,'F4'),(1,'C4'),(1,'E4')],[(.5,None),(.5,'E4'),(.5,'F4'),(.5,'G4'),(1,'A4'),(.5,'C5'),(.5,'A4')],[(2,'G4'),(2,None)],
   [(.5,None),(.5,'G4'),(.5,'A4'),(.5,'G4'),(1,'D5'),(1,'B4')],[(.5,'C5'),(.5,'B4'),(.5,'A4'),(.5,'G4'),(1,'A4'),(1,'F4')],[(.5,'G4'),(.5,'F4'),(.5,'E4'),(.5,'D4'),(1,'C4'),(1,'E4')],[(3,'D4'),(1,None)]]
CHA=['D','C','D','F C','D','Am','G','F C','F Am','D'];CHB=['F','C F','C','Am','F','G Dm','F G','Am'];CHR=['D','F C','F Am','D']
P={1:dict(A='lyre',B='tibia',R='both',ch=CHA+CHB+CHR+['D','F G'],stop=(9,21),seed=49),
   2:dict(A='pan',B='lyre',R='pan+tibia',ch=CHA+CHB+CHR+['D','F G'],stop=(9,21),seed=51),
   3:dict(A=None,B='C',R='low',ch=['D','C','D','D','G','F C','Am','D','D','Am','G','C','F','C','G','F','C','D','D','F C','F Am','D','D','F G'],stop=(21,),seed=53),
   4:dict(A='tibia',B='tutti',R='tutti',ch=CHA+CHB+CHR+['D','F G'],stop=(21,),seed=58)}
STEMS=('lyre','kithara','tibia','tibia2','panpipes','bass','drum','scabellum','cymbal','bed')
F=MEM+'Frame Drum';acc={0:1.,1:.8,2:.92,3:.78}
def section(no):
    p_=P[no];rng=np.random.default_rng(p_['seed']);s=Sect(N);tr=s.tracks(*STEMS);d1,d2,d3=Drift(rng,.008,.006),Drift(rng,.008,.006),Drift(rng,.006,.005)
    vel=lambda p,b:b*(acc.get(p,.72))*(1+rng.normal(0,.06));ly=dict(model=.8,tau=1.3)
    arch=[.72,.62,.78,.62,.86,.66,.62,.78];ar=[.66,.62,.6,.55,.74,.7,.78,.62]
    def pp(b,ms,v):
        for o,d,m in ms: syrinx(tr['panpipes'],T(b+o)+rng.normal(0,.008),d*spb*.8,m,np.clip(v*(1+rng.normal(0,.08)),0,1),rng,.45)
    def lyretune(bars,start,ar,octs=(),drop=0,pan=-.18,soft=1.):
        for b,d,m,i,p in seq(bars,start,4):
            v=np.clip(vel(p,ar[i])*(1.12 if d>=1.5 else 1)*soft,0,1);t=T(b)+d1()
            if i==1 and p==0 and bars is A: lyre(tr['lyre'],t-.05,[m-1 if m%12==5 else m-2],.3,rng,pan,tau=.3,dur=.4)
            lyre(tr['lyre'],t,[m+drop,m+drop-12] if (i,p) in octs else [m+drop],v,rng,pan,**ly)
    def pipetune(bars,start,ar,skip=()):
        q=[(T(b)+.006,T(b+d)-T(b),m,np.clip(ar[i]*(1.06 if d>=1 else .94)*(1+rng.normal(0,.04)),0,1)) for b,d,m,i,p in seq(bars,start,4) if (i,p) not in skip]
        q=[(t,(q[j+1][0]-t if j+1<len(q) and d<q[j+1][0]-t<.75 else d),m,v) for j,(t,d,m,v) in enumerate(q)]
        tg={i for i in range(len(q)) if rng.random()<.3}
        tibia(tr['tibia'],q,rng,'oboe',.12,'tibia',tongue=tg,vib=11);tibia(tr['tibia'],[(t+.006,d,m,v*.85) for t,d,m,v in q],rng,'clar',.02,None,tongue=tg,vib=5,g=.42,breathy=False) # his left-hand pipe, in unison: hollower, less oboe
    # --- bars 3-10
    if p_['A']=='lyre': lyretune(A,8,arch,{(3,1),(7,1)})
    if p_['A']=='pan':
        for b,d,m,i,p in seq(A,8,4): syrinx(tr['panpipes'],T(b)+d1(),min(d*.72,.95)*spb,m+12,np.clip(vel(p,arch[i])*.92,0,1),rng,.3)
        for b,ms in((15,((0,50),(.25,50),(.5,57))),(23,((0,52),(.5,45))),(31,((0,48),(.5,55)))): # the lyre heckles, low down
            for o,m in ms: lyre(tr['lyre'],T(b+o)+d1(),[m],.6,rng,-.18,**ly)
    if p_['A']=='tibia':
        pipetune(A,8,[.68,.6,.72,.6,.8,.64,.62,.74]);
        for b,d,m,i,p in seq(A,8,4):
            if p in(0,.5,1) and i in(0,2,4,7): lyre(tr['lyre'],T(b)+d1(),[m,m-12],vel(p,.62),rng,-.18,**ly)
        pp(15,[(0,.3,74),(.5,.3,81)],.5);pp(23,[(0,.22,76),(.25,.22,76),(.5,.5,83)],.55)
    if p_['A'] is None: # empty street: one far pipe, two bars of it, and a pan pipe that thinks better of it
        pp(11,[(0,.3,74),(.5,.3,74)],.42);pipetune([A[4],A[5]],16,[.5,.46]);pp(27,[(0,.25,76),(.5,.35,72)],.4)
        for b,m,v in((32,50,.6),(32.5,50,.56),(33,57,.7),(36,55,.52),(36.5,52,.48),(37,57,.58)): lyre(tr['lyre'],T(b)+d1(),[m],v,rng,-.18,**ly)
    # --- bars 11-18
    H=[(40,4,53),(44,2,52),(46,2,57),(48,4,55),(52,3,57),(56,4,53),(60,2,55),(62,2,53),(64,2,57),(66,2,55),(68,3,52)]
    low=lambda v:tibia(tr['tibia2'],[(T(b),T(b+d)-T(b),m,v) for b,d,m in H],rng,'clar',.02,'tibia2',vib=8,breathy=False)
    if p_['B']=='tibia': pipetune(B,40,ar);low(.45);pp(55,[(0,.25,76),(.25,.25,76),(.5,.45,81)],.55);pp(71,[(0,.4,81),(.5,.4,79)],.5)
    if p_['B']=='lyre':
        lyretune(B,40,ar);low(.5)
        for b,m in((41,60),(43,65),(45,64),(47,60),(49,64),(51,67),(53,69),(54,64),(57,60),(59,65),(61,62),(63,65),(65,60),(67,62),(69,64),(70,60)): lyre(tr['lyre'],T(b)+d1()+.01,[m-(12 if m>66 else 0)],.36,rng,-.18,**ly) # inner voice between the long notes
        pp(55,[(0,.45,76),(.5,.45,72)],.45)
    if p_['B']=='C':
        lyretune(C,40,[.62,.56,.66,.6,.7,.66,.6,.64],{(3,0),(7,0)});pp(54,[(0,.25,79),(.5,.25,76),(1,.6,79)],.45);pp(71,[(0,.25,74),(.5,.45,74)],.42)
        tibia(tr['tibia2'],[(T(b),T(b+d)-T(b),m,.42) for b,d,m in((56,4,55),(60,2,57),(62,2,53),(64,4,55),(68,3,50))],rng,'clar',.02,'tibia2',vib=8,breathy=False)
    if p_['B']=='tutti':
        pipetune(B,40,[min(1,a+.08) for a in ar]);low(.52);lyretune(B,40,ar,{(1,2),(5,2),(7,0)},soft=.85);pp(55,[(0,.25,76),(.25,.25,76),(.5,.45,81)],.6)
        for b in(56,58,59,60,62,63,64,65): syrinx(tr['panpipes'],T(b+.5),.2,{56:77,58:76,59:74,60:79,62:77,63:74,64:77,65:77}[b],.42,rng,.45)
    # --- the tune comes home, nobody quite agreeing (bars 19-22), and a tag over the shoulder
    R=[A[0],[(.5,'F4'),(.5,'A4'),(.5,'G4'),(.5,'E4'),(1,'C4'),(1,None)],A[6],A[7]];sk=((0,.5),(2,.5),(2,1.5),(3,0),(3,.5),(3,1));o={(i,p) for i in(0,1,2) for p in(0,1,2,3)}
    if p_['R'] in('both','tutti'):
        for b,d,m,i,p in seq(R,72,4): lyre(tr['lyre'],T(b)+d1(),[m,m+12] if d>=1 and i<3 else [m],np.clip(vel(p,.68),0,1),rng,-.18,**ly)
        pipetune(R,72,[.52]*4 if p_['R']=='both' else [.68]*4,sk)
    if p_['R']=='pan+tibia':
        pipetune(R,72,[.6]*4,sk)
        for b,d,m,i,p in seq(R,72,4): syrinx(tr['panpipes'],T(b)+d1(),min(d*.7,.9)*spb,m+12,vel(p,.6),rng,.45)
        lyretune([[(4,None)]]*3+[A[7]],72,[0,0,0,.7])
    if p_['R']=='low': lyretune(R,72,[.6,.55,.55,.6],drop=-12)
    if no==3: pp(88,[(0,.22,81),(.5,.22,81),(1,.7,74)],.45)
    else: pp(86,[(0,.22,74),(.5,.22,74),(1,.7,81)],.56)
    if no==2:
        for o,m in((93,64),(93.5,60),(94,62)): lyre(tr['lyre'],T(o)+d1(),[m],.42,rng,-.18,**ly)
    elif no==4: pp(93,[(0,.35,72),(.5,.35,76),(1,.6,74)],.42)
    else: pp(93,[(0,.35,76),(.5,.35,72),(1,.6,74)],.42)
    for q,m,v in((90,57,.42),(90.5,60,.38),(91,64,.5),(92,67,.36),(92.5,65,.34)): lyre(tr['lyre'],T(q)+d1(),[m],v,rng,-.18,**ly)
    # --- kithara, bass
    N3={'D':(50,57,62),'Dm':(50,57,62),'C':(48,55,60),'F':(53,60,65),'G':(55,62,67),'Am':(52,57,64)}
    pats=[[(0,0),(1,2),(1.5,1),(2.5,2),(3,1)],[(0,0),(.5,1),(1.5,2),(2,1),(3,2),(3.5,1)],[(0,0),(1.5,1),(2,2),(3,1)],[(0,0),(1,1),(1.5,2),(2.5,1),(3.5,2)]];last=-1;R0={'D':38,'Dm':38,'C':36,'F':41,'G':43,'Am':45}
    for i,c in enumerate(p_['ch']):
        k=rng.choice([j for j in range(4) if j!=last]);last=k;c=c.split();stop=i in p_['stop']
        if stop: lyre(tr['kithara'],T(i*4)+d2(),[50,57],.5,rng,.3,'kithara',tau=.8)
        else:
            for p,q in pats[k]:
                if rng.random()<(.1 if no!=3 else .22) and p: continue
                a=N3[c[-1] if p>=2 else c[0]];lyre(tr['kithara'],T(i*4+p)+d2(),[a[q]] if p else [a[0],a[1]],vel(p,.5*(.8 if 2<=i<10 else 1)),rng,.3,'kithara',tau=.7,model=.6)
        L=[(0,R0[c[0]],.6)]
        if len(c)>1:L.append((2,R0[c[1]],.52))
        elif i%2: L.append((2.5,R0[c[0]]+7 if R0[c[0]]<43 else R0[c[0]]-5,.42))
        if stop: L=L[:1]
        if i==0: L=[]
        for p,m,v in L: note(tr['bass'],'cbp',T(i*4+p)+d3(),.75*spb*2,m,v,rng,0,.004,.2,stem='bass')
    # --- hand drum, foot-clapper, finger cymbals
    for i in range(24):
        stop=i in p_['stop'];thin=no==3 and i<8
        for p,kind,v in((0,'d',.62),(1.5,'k',.36),(2,'d',.44),(3,'k',.42),(3.5,'k',.25)):
            if stop and p>1 or i==0 and p<2 or thin and kind=='k' and p!=3: continue
            if kind=='k' and rng.random()<.15: continue
            hit(tr['drum'],F,'HDrumL_Hit_*' if kind=='d' else 'HDrumS_HitMuted*',T(i*4+p)+d3(),v*(1+rng.normal(0,.1)),rng,-.05 if kind=='d' else .1,1 if kind=='d' else .8,0,1.2,stem='drum',key=36 if kind=='d' else 38)
        for p in(.5,1,2.5):
            if rng.random()<(.3 if no!=4 else .5) and not stop and not thin: hit(tr['drum'],F,'HDrumS_HitMuted_v2*',T(i*4+p)+d3(),.15,rng,.1,.8,1,.5,stem='drum',key=38)
        for p in(1,3):
            if not(stop and p==3): hit(tr['scabellum'],IDI+'Woodblock','wood_click_pp*|wood_click_mp*',T(i*4+p)+d3(),.4+.1*(p==1)+rng.normal(0,.04),rng,-.25,1,-6,.4,6000,'scabellum',76)
    for q in(31.5,87,87.5): hit(tr['scabellum'],IDI+'Woodblock','wood_click_mp*',T(q)+d3(),.5,rng,-.25,1,-4,.4,6500,'scabellum',76)
    for b,v in((8,.4),(40,.5),(64,.35),(72,.45))+(((56,.4),(80,.4)) if no==4 else ()): hit(tr['cymbal'],IDI+'Finger Cymbals','*',T(b)+.004,v,rng,.35,1,0,2.5,stem='cymbal',key=81)
    if p_['B']!='C':
        for b,l,ms in((40,4,(53,60)),(44,2,(48,55)),(46,2,(53,57)),(48,4,(48,55)),(52,4,(52,57)),(56,4,(53,60)),(60,2,(55,62)),(62,2,(57,62)),(64,2,(53,60)),(66,2,(55,59)),(68,4,(52,57))):
            for m in ms: note(tr['bed'],'cello',T(b)-.15,l*spb+.1,m,.3,rng,.1*(m%5-2),.5,.7,.1,stem='bed')
    return finish(s)
def finish(s):
    M=dict(lyre=-20,kithara=-28.5,tibia=-21.5,tibia2=-27,panpipes=-25,bass=-28,drum=-29,scabellum=-34.5,cymbal=-36.5,bed=-36);W=dict(lyre=.2,kithara=.22,tibia=.27,tibia2=.3,panpipes=.42,bass=.06,drum=.15,scabellum=.3,cymbal=.35,bed=.4)
    if hasattr(s,'panlead'): M['panpipes']=s.panlead
    E=dict(lyre=lambda x:shelf(eq(hp(x,110),380,-2,.8),1800,7),kithara=lambda x:shelf(eq(hp(x,90),300,-3,.8),1500,8),tibia=lambda x:buzz(eq(hp(x,200),1400,-6,.8)),tibia2=lambda x:hp(x,120),panpipes=lambda x:shelf(hp(x,350),2500,4),drum=lambda x:shelf(x,1200,7),scabellum=lambda x:shelf(x,1500,5),bass=lambda x:eq(x,700,3,.7),bed=lambda x:hp(x,140))
    return s.mix(M,W,E)
def ending():
    """Knock, knock... nothing. The foot tries. The pan pipe tries. Then everybody opens the door at once."""
    rng=np.random.default_rng(3);n=int(16*spb*SR);s=Sect(n);tr=s.tracks(*STEMS);ly=dict(model=.8,tau=1.6)
    for b,ms,v in((0,[50,62],.75),(.5,[50,62],.7),(1,[57,69],.85)): lyre(tr['lyre'],b*spb*1.03,ms,v,rng,-.18,**ly)
    for b in(3,3.5): hit(tr['scabellum'],IDI+'Woodblock','wood_click_mp*',b*spb*1.05,.55,rng,-.25,1,-4,.4,6500,'scabellum',76)
    for b,m,d in((5,74,.2),(5.5,74,.2),(6.05,81,.5)): syrinx(tr['panpipes'],b*spb*1.05,d,m,.5,rng,.45)
    t=9.1*spb
    lyre(tr['lyre'],t,[38,50,57,62],.9,rng,-.18,tau=2.4,model=.8,spread=.03,down=True,dur=5);lyre(tr['kithara'],t+.02,[50,57,62,69],.7,rng,.3,'kithara',tau=1.8,model=.6,spread=.02,dur=4)
    note(tr['bass'],'cbp',t,2,38,.8,rng,0,.004,.4,stem='bass');hit(tr['drum'],F,'HDrumL_Hit_*',t,.85,rng,0,1,0,2,stem='drum');hit(tr['cymbal'],IDI+'Finger Cymbals','*',t+.01,.5,rng,.35,1,0,4,stem='cymbal',key=81)
    lyre(tr['lyre'],t+3.1*spb,[50],.42,rng,-.18,tau=1,model=.8);lyre(tr['lyre'],t+3.6*spb,[50],.36,rng,-.18,tau=1,model=.8);lyre(tr['lyre'],t+4.2*spb,[38],.5,rng,-.18,tau=2.5,model=.8,dur=5)
    return finish(s)
def IR(): return room(np.random.default_rng(1),.75,.012,[(17,.35,-.7),(26,.28,.8),(41,.22,-.3),(63,.14,.5)],7500,.8)
