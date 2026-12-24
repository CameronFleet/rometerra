"""Shave the Post. Two gallops to the bar (6/8), the knock flung out at full stretch. Three laps, each a whole tone higher and fuller; every few bars
the two-step turns into three (hemiola): that is the wheel coming off the ground at the turning post."""
from kit import *
BARS=32;N=nround(BARS*.75);bar=N/SR/BARS;e8=bar/6
def Tn(b): return (b+{2:.05,5:.05}.get(round(b%6,2),0))*e8
TUNE=[[(1,'D4'),(1,'D4'),(3,'A4'),(1,'G4')],[(1,'F4'),(1,'G4'),(1,'A4'),(3,'C5')],[(1,'D4'),(1,'D4'),(3,'B4'),(1,'A4')],[(1,'G4'),(1,'A4'),(1,'B4'),(3,'D5')],
 [(2,'A4'),(2,'C5'),(2,'F4')],[(2,'G4'),(2,'C4'),(2,'E4')],[(1,'D4'),(1,'E4'),(1,'F4'),(1,'G4'),(1,'A4'),(1,'B4')],[(1,'C5'),(1,'B4'),(1,'G4'),(3,'A4')]]
REF=[[(1,'D5'),(1,'D5'),(3,'A4'),(1,'C5')],[(1,'B4'),(1,'A4'),(1,'G4'),(3,'D4')],[(1,'D5'),(1,'D5'),(3,'G4'),(1,'A4')],[(1,'B4'),(1,'C5'),(1,'D5'),(3,'E5')],
 [(2,'E5'),(2,'C5'),(2,'A4')],[(2,'D5'),(2,'B4'),(2,'G4')],[(1,'A4'),(1,'B4'),(1,'C5'),(1,'B4'),(1,'A4'),(1,'G4')],[(1,'A4'),(1,'A4'),(4,'D5')]]
REF2=REF[:6]+[[(1,'A4'),(1,'C5'),(1,'B4'),(1,'D5'),(1,'C5'),(1,'E5')],[(1,'D5'),(1,'D5'),(4,'A5')]] # the last time it does not close: it throws the knock over the line into the next lap
CALL=[[(6,None)],[(1,'C5'),(1,'B4'),(1,'A4'),(3,'D5')],[(6,None)],[(1,'D5'),(1,'C5'),(1,'B4'),(3,'E5')],[(6,None)],[(6,None)],TUNE[6],TUNE[7]]
HORN={16:((0,57,1),(1,57,1),(2,62,4)),18:((0,57,1),(1,57,1),(2,64,4)),20:((0,62,2),(2,57,2),(4,62,2)),21:((0,64,2),(2,62,2),(4,57,2)),0:((0,50,1),(1,50,1),(2,57,3)),3:((3,50,1),(4,50,1),(5,57,1)),8:((0,62,1),(1,62,1),(2,57,3)),15:((0,57,1),(1,57,1),(2,62,4)),24:((0,62,1),(1,62,1),(2,57,3)),31:((0,57,1),(1,57,1),(2,62,4))}
CH='D F G G F C D Am D G G Am Am G F D D D Am Am D Am D Am D G G Am Am G F D'.split();HEM={4,5,12,13,20,21,28,29}
R0={'D':38,'F':41,'G':43,'C':36,'Am':45};N3={'D':(50,57,62,69),'F':(53,60,65,69),'G':(55,59,62,67),'C':(48,55,60,64),'Am':(52,57,60,64)}
STEMS=('kithara','lyre','tibia','panpipes','horns','organ','bass','drum','low','claps','cymbal','sistrum');F=MEM+'Frame Drum';BD=MEM+'Bass Drum 1';TM=MEM+'Tom 1/Mallet'
def lap(no,bars=range(32),tr=None,stumble=False):
    k=(no-1)*2;rng=np.random.default_rng(300+no);s=Sect(N if len(bars)==32 else int(len(bars)*bar*SR));tr=s.tracks(*STEMS);d1,d2,d3=Drift(rng,.004,.003),Drift(rng,.004,.003),Drift(rng,.003,.003);b0=bars[0]*6;T=lambda b:Tn(b-b0)
    full=TUNE+REF+CALL+REF2;th=[x for x in seq(full,0,6) if x[3] in bars]
    for i in bars:
        c=CH[i];h=i in HEM;v3=[m+k for m in N3[c]]
        # the gallop: down-up on the kithara, dum-da dum-da
        for p,v in(((0,.8),(1,.3),(2,.62),(3,.42),(4,.62)) if h else ((0,.8),(1,.34),(2,.5),(3,.7),(4,.36),(5,.52)) if no==3 else ((0,.78),(2,.44),(3,.66),(5,.46))):
            lyre(tr['kithara'],T(i*6+p)+d2(),v3[:3] if v>.6 else v3[1:3],v*(1+rng.normal(0,.06)),rng,.35,'kithara',tau=.32,model=.7,spread=.007,down=p in(0,3),dur=.9)
        for p,v in((0,.72),(3,.5)) if not h else ((0,.72),(2,.6),(4,.6)): note(tr['bass'],'cbp',T(i*6+p)+d3(),.3,R0[c]+k-(12 if R0[c]+k>46 else 0),v,rng,0,.004,.15,stem='bass')
        for p,kd,v in(((0,'d',.8),(1,'k',.3),(2,'d',.62),(3,'k',.3),(4,'d',.68),(5,'k',.4)) if h else ((0,'d',.8),(1,'k',.18),(2,'k',.5),(3,'d',.6),(4,'k',.2),(5,'k',.52))):
            if v<.35 and rng.random()<.25: continue
            hit(tr['drum'],F,'HDrumL_Hit_*' if kd=='d' else 'HDrumS_Hit*',T(i*6+p)+d3(),np.clip(v*(1+rng.normal(0,.08)),0,1),rng,-.05 if kd=='d' else -.3,1 if kd=='d' else .8,1,.9,stem='drum',key=36 if kd=='d' else 38)
        if i%8==7: # a fill that trips into the next phrase
            for p in np.arange(2,6,.5): hit(tr['drum'],TM,'*HitM*',T(i*6)+p*e8+d3(),.3+.09*(p-2)*1.4,rng,.3,.8,2,.8,stem='drum',key=41)
        if no>=2:
            for p in((0,2,4) if h else (0,3)): hit(tr['low'],BD,'*',T(i*6+p)+d3(),(.72 if p==0 else .5)+.08*(no==3),rng,0,1,3,1,stem='low',key=35)
            for p in((2,4) if h else (2,5) if no==3 else (5,)): hit(tr['sistrum'],IDI+'Sleigh Bells','Sleighbells_Hit*',T(i*6+p)+d3(),.45,rng,.55,1,2,.4,None,'sistrum',70)
        if no==3 and i%8 in(0,2,7):
            for p in(0,1,2):
                for _ in range(8): hit(tr['claps'],IDI+'Claps','Clap_rr*',T(i*6+p)+abs(rng.normal(.01,.016)),rng.uniform(.4,.9)*(1 if p==2 else .7),rng,rng.uniform(-.9,.9),1,rng.normal(-1,1.2),.4,9000)
            log('claps',T(i*6+2),.1,39,.7)
        if i in(0,16) or no==3 and i in(8,24): hit(tr['cymbal'],IDI+'Clash Cymbals 2','*_mp*|*_f1*',T(i*6)+.002,.55+.1*no,rng,-.3,1,1,2.5,9000,'cymbal',49)
        if (no>=2 or i in(15,16,18,20,21,31)) and i in HORN:
            for p,m,d in HORN[i]:
                for kk,pn,g in(('horn',-.45,1),('tbn',-.2,.55)): note(tr['horns'],kk,T(i*6+p)+d2(),d*e8*.9,m+k,.86 if d>1 else .78,rng,pn,.008,.1,.03,.2,0,0,'horns',g)
    # the tune: lyre in front on lap one, the pipe grabs it at the refrain; from lap two they race each other
    q=[]
    for b,d,m,i,p in th:
        ref=8<=i<16 or i>=24;v=np.clip((.8 if p in(0,2) or d>1 else .66)*(1.05 if ref else 1)*(1+rng.normal(0,.05)),0,1)
        lyre(tr['lyre'],T(b)+d1(),[m+k,m+k+12] if (no==3 and d>1 and m<80) else [m+k],v,rng,-.2,tau=.7,model=.85,spread=.008,dur=1.4)
        if no>=2 or i>=8: q.append((T(b)+.004,T(b+d)-T(b),m+k,v))
        if no==3 and ref: note(tr['organ'],'org',T(b)+d2()*.5,d*e8*.92,m+k,.8,rng,-.15,.008,.06,.03,stem='organ')
        if no>=2 and not ref and i>=16 and d>=3: # pan pipes, screaming from the cheap seats
            for j in range(5): syrinx(tr['panpipes'],T(b)+j*e8*.5,.055,min(84,m+k+((1 if m%12==4 else 2) if j%2 else 0)+(12 if m+k<71 else 0)),.6,rng,.6)
    tg={j for j in range(len(q)) if j and (q[j][1]>1.5*e8 or rng.random()<.35)};tibia(tr['tibia'],q,rng,'oboe',.15,'tibia',tongue=tg,vib=10);tibia(tr['tibia'],q,rng,'clar',.05,None,tongue=tg,vib=5,g=.4,breathy=False)
    if no==3: # held chords under the last lap
        for i in bars:
            for m in N3[CH[i]][1:3]: note(tr['organ'],'org8',T(i*6),bar*.96,m+k,.5,rng,-.3,.02,.08,stem='organ',g=.6)
            note(tr['bass'],'cello',T(i*6),bar*.95,R0[CH[i]]+k+(12 if R0[CH[i]]<43 else 0),.6,rng,.2,.02,.12,.05,stem='bass')
    s=finish(s)
    if no==3: s.dry=shelf(s.dry,3000,-3.2);s.send=shelf(s.send,3000,-3.2) # the last lap goes high: take the edge off a phone speaker
    return s
M=dict(kithara=-24,lyre=-21.5,tibia=-20.5,panpipes=-27,horns=-21,organ=-25,bass=-27,drum=-23.5,low=-27,claps=-27,cymbal=-28,sistrum=-33);W=dict(kithara=.15,lyre=.15,tibia=.25,panpipes=.4,horns=.35,organ=.25,bass=.05,drum=.14,low=.1,claps=.4,cymbal=.2,sistrum=.2)
def finish(s,**kw):
    E=dict(kithara=lambda x:shelf(eq(hp(x,110),350,-3,.8),1500,8),lyre=lambda x:shelf(eq(hp(x,130),380,-2,.8),1800,8),tibia=lambda x:buzz(eq(hp(x,220),1400,-6,.8)),panpipes=lambda x:hp(x,500),horns=lambda x:shelf(hp(x,100),1200,5),organ=lambda x:shelf(eq(hp(x,140),350,-2,.8),1500,3),bass=lambda x:eq(eq(hp(x,50),220,-2,.8),800,4,.7),drum=lambda x:shelf(hp(x,65),1200,7),low=lambda x:eq(hp(x,45),240,-3,.8),claps=lambda x:hp(x,350),cymbal=lambda x:hp(x,300))
    return s.mix(dict(M,**kw),W,E)
def ready():
    """Four bars exactly: a call on the bronze, a held breath, and the drum winding up. Its end is the opening of the gates."""
    rng=np.random.default_rng(320);s=Sect(int(4*bar*SR));tr=s.tracks(*STEMS)
    for t,m,d in((0,57,1),(1,57,1),(2,62,7),(12,57,1),(13,57,1),(14,69,8)):
        for kk,pn in(('horn',-.4),('tbn',-.1)): note(tr['horns'],kk,t*e8,d*e8*.92,m if kk=='horn' else m-12,.9,rng,pn,.01,.12,.02,.25,0,.1 if d>2 else 0,'horns')
    for j in range(36): p=j*24/36;hit(tr['drum'],TM,'*HitM*',p*e8,.12+.75*(p/24)**1.8,rng,.2,1,-1,1,stem='drum',key=41)
    for p in(18,20,22,23): hit(tr['drum'],F,'HDrumL_Hit_*',p*e8,.5+.02*p,rng,0,1,0,1,stem='drum')
    return finish(s,drum=-22)
def gear():
    """One bar of drums alone: goes in the bar before a new lap's music."""
    rng=np.random.default_rng(321);s=Sect(int(bar*SR));tr=s.tracks(*STEMS)
    for j,p in enumerate((0,1,2,2.5,3,3.5,4,4.5,5,5.5)): hit(tr['drum'],TM,'*HitM*',p*e8,.45+.05*j,rng,.25,1,j*.35-1,.9,stem='drum',key=41)
    for p in(0,2,4): hit(tr['low'],BD,'*',p*e8,.7,rng,0,1,3,1,stem='low',key=35)
    return finish(s,drum=-19)
def stumble():
    """The song's joke: he is off, and towed on his stomach. The horses trot on, delighted. Something of his keeps hitting the ground."""
    rng=np.random.default_rng(322);s=Sect(int(12*bar*SR));tr=s.tracks(*STEMS);k=2;c='D D Am D G D Am D D F G Am'.split()
    for _ in range(3): hit(tr['low'],BD,'*',_*e8*1.4,.9-.15*_,rng,0,1,-1+_*2,1.5,stem='low')
    for i in range(1,12):
        v3=[m+k for m in N3[c[i]]]
        for p,v in((0,.6),(2,.4),(3,.5),(5,.4)): lyre(tr['kithara'],Tn(i*6+p),v3[1:3] if p else v3[:2],v,rng,.35,'kithara',tau=.25,model=.7,spread=.007,dur=.7)
        note(tr['bass'],'cbp',Tn(i*6),.3,R0[c[i]]+k-(12 if R0[c[i]]+k>46 else 0),.55,rng,0,.004,.15,stem='bass')
        if i in(2,4,5,7,8): 
            for p in((1,1.6) if i%2 else (4,)): hit(tr['drum'],IDI+'Woodblock','wood_click_mp*',Tn(i*6)+p*e8,.8,rng,rng.uniform(-.4,.4),1.6,-7+rng.normal(0,2),.4,7000,stem='drum',key=76)
        if i>=8:
            for p in(0,3) if i<10 else (0,1,2,3,4,5): hit(tr['drum'],TM,'*HitM*',Tn(i*6+p),.3+.12*(i-8)+.02*p,rng,.2,.9,0,.8,stem='drum',key=41)
    for b,d,m,i,p in seq([[(1,'D4'),(1,'D4'),(3,'A4'),(1,'G4')],TUNE[7],TUNE[2],[(1,'G4'),(1,'A4'),(1,'B4'),(3,'D4')],[(2,'A4'),(2,'C5'),(2,'F4')],[(6,None)]],12,6): syrinx(tr['panpipes'],Tn(b),min(d*.6,1.6)*e8,m+12+k-(12 if m+12+k>84 else 0),.62,rng,.4)
    q=[(Tn(48),e8,62+k,.6),(Tn(49),e8,62+k,.6),(Tn(50),3.5*e8,69+k,.7),(Tn(54),e8,62+k,.7),(Tn(55),e8,62+k,.7),(Tn(56),3.5*e8,72+k,.8)]+[(Tn(60+j*1),e8,62+k+x,.7+.02*j) for j,x in enumerate((0,2,3,5,7,9,10,9,10,12,14,15))]
    tibia(tr['tibia'],q,rng,'oboe',.15,'tibia',vib=10);return finish(s,panpipes=-21,kithara=-25,drum=-26,tibia=-22)
def line():
    """The finish: lands on the line whoever won. Open fifths only, so winning or losing can follow it. Key of the last lap."""
    rng=np.random.default_rng(323);s=Sect(int(4*bar*SR));tr=s.tracks(*STEMS);k=4
    for t,d,big in((0,1,0),(1,1,0),(2,3.4,0),(6,1,0),(7,1,0),(8,13,1)):
        for m in((50,57,62) if big else (57,) if t in(6,7) else (62,)):
            for kk,pn in(('horn',-.4),('tbn',-.15)): note(tr['horns'],kk,t*e8,d*e8*.92,m+k-(12 if kk=='tbn' and big else 0),.95,rng,pn,.008,.25,.02,.2,0,0,'horns')
        for m in(62,69,74) if big else (62,): note(tr['organ'],'org',t*e8,d*e8*.92,m+k,.8,rng,-.2,.01,.15,.03,stem='organ')
        note(tr['tibia'],'oboe',t*e8,d*e8*.92,(74 if big or t in(0,1) else 69)+k,.85,rng,.15,.01,.2,.02,.2,10 if big else 0,0,'tibia')
        lyre(tr['lyre'],t*e8,[62+k] if not big else [50+k,57+k,62+k,69+k,74+k],.85,rng,-.2,tau=1.5,model=.85,spread=.01,down=True,dur=3)
        note(tr['bass'],'cbp',t*e8,1,38+k,.85,rng,0,.004,.3,stem='bass');hit(tr['low'],BD,'*',t*e8,.95 if big else .75,rng,0,1,2,2,stem='low',key=35);hit(tr['drum'],TM,'*HitM*',t*e8,.9,rng,.25,1,0,1.2,stem='drum',key=41)
    hit(tr['cymbal'],IDI+'Clash Cymbals 2','*_f1*|*_fff*',8*e8,.8,rng,-.3,1,0,5,9000,'cymbal',49)
    for _ in range(60): hit(tr['claps'],IDI+'Claps','Clap_rr*',(8+rng.uniform(0,14)**1)*e8,rng.uniform(.3,.8),rng,rng.uniform(-.9,.9),1,rng.normal(-1,1.2),.4,9000)
    return finish(s)
def IR(): return room(np.random.default_rng(9),1.2,.025,[(44,.25,-.8),(71,.2,.8),(118,.16,-.4)],7500,.6)
