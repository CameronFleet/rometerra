"""Batch 3: four places where the same knock behaves differently.
baths: the man who sings (Seneca, Letters 56: the one who likes his voice in the bath, and the slap of the masseur's hand, flat or cupped: that slap is the beat).
forum: two speakers who agree to differ. palatine: a strict canon, the servant repeats everything one bar behind.
temple: the piper plays through the rite so that no ill-omened noise is heard (Pliny, Natural History 28.11). Somebody drops something."""
from kit import *
ST=('lyre','kithara','voice','voice2','panpipes','horns','organ','bass','bed','drum','slap','wood','cymbal','sistrum')
F=MEM+'Frame Drum';BD=MEM+'Bass Drum 1'
def grid(bars,beats,bpm): n=nround(bars*beats*60/bpm);return n,n/SR/(bars*beats)
def wood(tr,t,v,rng,p=-9,pan=-.2): hit(tr['wood'],IDI+'Woodblock','wood_click_mp*|wood_click_f_*',t,v,rng,pan,1.2,p,.5,6000,'wood',76)
def ting(tr,t,v,rng,p=0,dur=5): hit(tr['cymbal'],IDI+'Finger Cymbals','*',t,v,rng,.35,1,p,dur,stem='cymbal',key=81)
def pluck(tr,t,ms,v,rng,k='lyre',pan=-.18,tau=1.3,spread=.016,dur=3.,down=None): lyre(tr[k],t,ms,float(np.clip(v,.05,1)),rng,pan,k,tau=tau,model=.8,spread=spread,dur=dur,down=down)
EQ=dict(lyre=lambda x:shelf(eq(hp(x,100),380,-2,.8),1800,7),kithara=lambda x:shelf(eq(hp(x,85),300,-3,.8),1500,7),voice=lambda x:shelf(eq(hp(x,130),320,-3,.8),1500,4),voice2=lambda x:buzz(eq(hp(x,200),1400,-6,.8),.2),horns=lambda x:shelf(hp(x,90),1200,4),organ=lambda x:hp(x,120),panpipes=lambda x:shelf(hp(x,350),2500,3),bass=lambda x:eq(hp(x,45),700,3,.7),bed=lambda x:eq(hp(x,110),260,-2.5,.8),drum=lambda x:shelf(hp(x,55),1200,6),wood=lambda x:shelf(x,1500,4),slap=lambda x:shelf(hp(x,120),1500,4))
def fin(s,M,W): return s.mix(M,W,EQ)
# ------------------------------------------------------------------ BATHS, three to a bar, F with the raised fourth: steam
BN,BS=grid(24,3,90)
SING=[[(.5,'F3'),(.5,'F3'),(2,'C4')],[(.5,'B3'),(.5,'C4'),(1,'A3'),(1,None)],[(1,'C4'),(.5,'B3'),(.5,'A3'),(1,'E3')],[(3,None)],
 [(.5,'F3'),(.5,'F3'),(1,'C4'),(1,'E4')],[(1.5,'D4'),(.5,'C4'),(1,'B3')],[(3,'C4')],[(3,None)],
 [(.5,'F3'),(.5,'F3'),(2,'D4')],[(.5,'C4'),(.5,'B3'),(1,'A3'),(1,'G3')],[(1,'A3'),(.5,'B3'),(.5,'C4'),(1,'D4')],[(2,'G3'),(1,None)],
 [(.5,'F3'),(.5,'A3'),(2,'C4')],[(1,'E4'),(.5,'D4'),(.5,'B3'),(1,'C4')],[(1,'A3'),(1,'G3'),(1,'E3')],[(2,'F3'),(1,None)]]
BCH='F F Am Am F G C C Dm Am Dm G F C Am F F G F G F F C C'.split();BR={'F':41,'Am':45,'G':43,'C':36,'Dm':38};BV={'F':(57,60,64),'Am':(57,60,64),'G':(55,59,62),'C':(55,60,64),'Dm':(57,62,65)}
def bt(b): i=np.floor(b);f=b-i;return (i+(f*1.2 if f<=.5 else .6+(f-.5)*.8)+.03*(i%3==1))*BS
def sing(tr,S,rng,g=1.,pan=0.):
    """He slides up into every phrase, holds the good notes too long, and wobbles on them."""
    end=-9
    for t,d,m,v in S:
        first=t-end>.15;w=d*.97
        if first: breath(tr['voice'],t-.32,.27,rng,.004,pan)
        for k,q in(('bsn',1.),('clar',.4)): note(tr['voice'],k,t+rng.normal(0,.008),w,m,v,rng,pan,.03 if not first else .02,.12 if d<1 else .25,.12 if not first else 0,.9 if first else .25,38 if d>1.1 else 12,.3 if d>1 else 0,'voice' if k=='bsn' else None,g*q)
        end=t+d
def baths(part):
    rng=np.random.default_rng(600+part);s=Sect(BN if part<3 else int(12*BS*SR),6);tr=s.tracks(*ST);d1=Drift(rng,.012,.008)
    if part==3: # one last note, much too long; the masseur has the last word
        for i,c in enumerate(('F','C','F','F')):
            if i<2 or i==3: note(tr['bass'],'cbp',bt(i*3),1.6,BR[c],.6,rng,0,.004,.4,stem='bass')
            if i<2: pluck(tr,bt(i*3+1),BV[c],.42,rng,'kithara',.3,tau=.9)
        sing(tr,[(bt(0),.5*BS,53,.6),(bt(.5),.5*BS,53,.6),(bt(1),4.6*BS,60,.8)],rng);sing(tr,[(bt(6.6),.5*BS,57,.5),(bt(7.2),2.2*BS,53,.5)],rng)
        for b,v in((8.6,.5),(9,.55),(9.6,.8)): hit(tr['slap'],IDI+'Claps','SoloClap*',bt(b),v,rng,.35,1,-5,.4,6000,'slap',39)
        pluck(tr,bt(9.7),[41,53,60,64,71],.6,rng,tau=2.4,spread=.05,dur=5,down=True);syrinx(tr['panpipes'],bt(10.8),.12,84,.4,rng,.5)
        return fin(s,dict(BM,slap=-27),BW)
    for i,c in enumerate(BCH):
        n=note(tr['bass'],'cbp',bt(i*3)+d1(),1.5,BR[c],.6 if i%2==0 else .5,rng,0,.004,.4,stem='bass')
        v3=BV[c] if i!=15 else (57,60,65);hush=i in(7,)
        if not hush:
            for b,ms,v in(((1,v3[:2],.42),(2,v3[1:],.36)) if i%4!=3 else ((1,v3[:2],.4),(1.5,v3[2:],.32),(2,v3[1:2],.34))):
                if rng.random()<.9: pluck(tr,bt(i*3+b)+d1(),list(ms),v,rng,'kithara',.3,tau=.8,spread=.03)
        # the masseur: cupped hand, flat hand. He works while the other one sings
        for b,v,p in((1,.42,-7),(2,.5,-4)) if i%4!=1 else ((1,.42,-7),(1.5,.36,-7),(2,.52,-3)):
            if i>=2 and not hush and rng.random()<.85: hit(tr['slap'],IDI+'Claps','SoloClap*',bt(i*3+b)+d1(),v,rng,.35,1,p,.35,5000,'slap',39)
        if i%8==0: hit(tr['drum'],F,'HDrumL_Hit_*',bt(i*3),.4,rng,0,1,-3,2,stem='drum')
    for i in(20,21): # and gets a solo: short short LONG, of course
        for b,v,p in((0,.5,-5),(.5,.55,-4),(1,.8,-7),(2,.5,-4),(2.5,.45,-5)): hit(tr['slap'],IDI+'Claps','SoloClap*',bt(i*3+b),v,rng,.35,1,p,.35,5500,'slap',39)
    S=[(bt(b)+d1(),bt(b+d)-bt(b),m,np.clip((.74 if d>1 else .6)*(1+rng.normal(0,.05)),0,1),i,p) for b,d,m,i,p in seq(SING,0,3)]
    drip=lambda b,ms,v=.45:[syrinx(tr['panpipes'],bt(b+o),.09,m,v*rng.uniform(.8,1.1),rng,rng.uniform(.2,.7)) for o,m in ms]
    if part==1:
        sing(tr,[x[:4] for x in S],rng)
        drip(9.3,((0,84),(.6,83),(1.5,79)));drip(22,((0,79),(.9,84)));drip(35,((0,83),(.35,83)));drip(47,((0,81),(.4,84)))
        for b,ms,v in((48,(65,),.4),(48.5,(65,),.36),(49,(72,),.55),(51,(71,),.42),(52,(67,),.4),(54,(69,),.46),(55,(65,),.4),(55.5,(67,),.36),(56,(72,),.5),(57,(74,),.5),(58.5,(71,),.4),(59,(67,),.38)): pluck(tr,bt(b)+d1(),list(ms),v,rng,tau=2.2,dur=4)
        sing(tr,[(bt(66),1.2*BS,55,.34),(bt(67.6),1.*BS,57,.36),(bt(69.2),1.8*BS,55,.4)],rng)      # clearing his throat for the next verse
    else: # somebody on the other bench knows it too, a third up, and finishes his lines for him
        for t,d,m,v,i,p in S: pluck(tr,t,[m+12] if d<1.5 else [m,m+12],v*.8,rng,tau=1.9,dur=4)
        sing(tr,[x[:4] for x in S if 4<=x[4]<8 or x[4]>=12],rng)
        TH={53:57,60:64,64:67,62:65,59:62,57:60,55:59,52:55}
        tibia(tr['voice2'],[(t+.03,d,TH[m]+12*0,v*.8) for t,d,m,v,i,p in S if 12<=i<16],rng,'clar',.45,'voice2',vib=22)
        for q in([(9,.5,72),(9.5,.5,71),(10,.5,69),(10.5,1.4,64)],[(21.6,.4,67),(22,.4,67),(22.4,1.5,72)],[(35,.4,71),(35.4,.6,67)]): tibia(tr['voice2'],[(bt(b),d*BS,m,.55) for b,d,m in q],rng,'clar',.45,'voice2',vib=18)
        drip(48,((0,77),(1,81),(2,84),(3.5,83),(5,79),(6,81),(7.4,77),(9,79),(10,83)),.5)
        for b,m in((48,53),(49.5,60),(51,55),(52.5,62),(54,53),(55.5,60),(57,55),(58.5,59)): pluck(tr,bt(b),[m],.38,rng,tau=2.2,dur=4)
        sing(tr,[(bt(67),.4*BS,60,.4),(bt(67.5),.4*BS,60,.4),(bt(68),2.2*BS,64,.5)],rng)
    return fin(s,BM,BW)
BM=dict(lyre=-24.5,kithara=-29,voice=-21,voice2=-25,panpipes=-28,bass=-28,drum=-33,slap=-31,cymbal=-38);BW=dict(lyre=.5,kithara=.4,voice=.55,voice2=.65,panpipes=1.,bass=.1,drum=.3,slap=.7,cymbal=.6)
def IR_baths(): return room(np.random.default_rng(31),2.3,.018,[(15,.45,-.7),(23,.4,.8),(34,.32,-.3),(47,.26,.5),(66,.2,-.6)],7000,.55)
# ------------------------------------------------------------------ FORUM, broad four, G with a flat seventh
FN,FS=grid(24,4,88)
FT=[[(.75,'G4'),(.25,'G4'),(2,'D5'),(1,'F5')],[(1,'E5'),(1,'C5'),(1.5,'D5'),(.5,'B4')],[(1,'A4'),(1,'F4'),(2,'G4')],[(3,'A4'),(1,None)],
 [(.75,'G4'),(.25,'G4'),(2,'E5'),(1,'D5')],[(1,'C5'),(.5,'B4'),(.5,'A4'),(1,'B4'),(1,'G4')],[(1,'A4'),(1,'C5'),(1,'F4'),(1,'A4')],[(.75,'G4'),(.25,'G4'),(2,'G4'),(1,None)]]
ONE={40:[(.5,74),(.5,74),(1.5,79),(.5,77),(.9,74)],48:[(.5,76),(.5,76),(1,79),(.5,77),(.5,76),(.9,74)],56:[(.5,74),(.5,76),(.9,77)],60:[(.5,79),(.4,74)],62:[(.5,79),(.4,74)],64:[(.5,79),(.5,77),(.5,79),(.5,77),(.5,76),(.5,77),(.5,79),(.4,81)]}
TWO={44.5:[(.5,62),(.5,62),(1,65),(.5,64),(.9,60)],52.5:[(.5,60),(.5,62),(.5,64),(.5,65),(.5,64),(.9,62)],58:[(.5,60),(.5,59),(.9,57)],61:[(.5,64),(.4,60)],63:[(.5,65),(.4,60)],64.5:[(.5,60),(.5,62),(.5,64),(.5,62),(.5,60),(.5,62),(.4,64)]}
FCH='G G G|C,G|F,G|Dm|C|Am,G|F|G|G|C|C|F|Dm|C|C|x|G|C,G|F|C,G|G|G,F'.replace('G G G','G|G|G').split('|');FR={'G':43,'C':36,'F':41,'Dm':38,'Am':45};FV={'G':(55,59,62,67),'C':(55,60,64,67),'F':(53,57,60,65),'Dm':(53,57,62,65),'Am':(57,60,64,69)}
def ft(b): i=np.floor(b);return (b+.02*np.sin(b*np.pi/8)**2)*FS
def forum(part):
    rng=np.random.default_rng(620+part);s=Sect(FN if part<3 else int(16*FS*SR));tr=s.tracks(*ST);d1,d2=Drift(rng,.01,.007),Drift(rng,.008,.006)
    def horn(b,ms,v,g=1.):
        for o,d,m in ms:
            for k,pn in(('horn',-.5),('tbn',-.25)): note(tr['horns'],k,ft(b+o)+rng.normal(0,.006),d*FS*.95,m,v,rng,pn,.02,.3,.02,.25,0,.15 if d>1 else 0,'horns',g if k=='horn' else .5*g)
    def big(b,c,v,k='kithara',pan=.3): pluck(tr,ft(b)+d2(),[FR[c]]+list(FV[c]),v,rng,k,pan,tau=1.8,spread=.028,dur=4,down=True)
    def talk(P,kind):
        for b,ns in P.items():
            t=b;q=[]
            for d,m in ns: q.append((t,d,m));t+=d
            if kind=='oboe': tibia(tr['voice2'],[(ft(x)+rng.normal(0,.006),d*FS,m,.66+.12*(d>=1)+.004*(b-40)) for x,d,m in q],rng,'oboe',.45,'voice2',tongue=set(range(9)),vib=14)
            if kind=='bsn': tibia(tr['voice'],[(ft(x)+rng.normal(0,.006),d*FS,m,.68+.12*(d>=1)+.004*(b-40)) for x,d,m in q],rng,'bsn',-.45,'voice',tongue=set(range(9)),vib=14)
            if kind=='lyre': [pluck(tr,ft(x)+d1(),[m] if d<1 else [m,m+12],.72,rng,'lyre',-.4,tau=.7) for x,d,m in q]
            if kind=='pan': [syrinx(tr['panpipes'],ft(x)+d1(),min(d*.6,.5)*FS,m,.62,rng,.5) for x,d,m in q]
    if part==3: # they draw breath to go on; the drum says no
        horn(0,((0,.75,55),(.75,.25,55),(1,2,62)),.7);pluck(tr,ft(0),[55,67],.6,rng);pluck(tr,ft(.75),[55,67],.55,rng);pluck(tr,ft(1),[43,55,62,67,71],.75,rng,spread=.03,down=True)
        tibia(tr['voice2'],[(ft(4),.4*FS,74,.6),(ft(4.5),.4*FS,74,.62)],rng,'oboe',.45,'voice2');tibia(tr['voice'],[(ft(5.2),.35*FS,62,.6)],rng,'bsn',-.45,'voice')
        t=ft(6.2);hit(tr['drum'],F,'HDrumL_Hit_*',t,.9,rng,0,1,-2,2,stem='drum');hit(tr['drum'],BD,'*',t,.6,rng,0,1,0,2,stem='drum')
        t=ft(9);big(9,'G',.8);pluck(tr,t+.01,[55,59,62,67,74],.7,rng,spread=.03,down=True,dur=5);horn(9,((0,4,55),(0,4,62)),.6,.7);note(tr['bass'],'cbp',t,2,43,.7,rng,0,.004,.4,stem='bass');syrinx(tr['panpipes'],ft(14),.12,74,.4,rng,.5);syrinx(tr['panpipes'],ft(14.5),.12,74,.36,rng,.5)
        return fin(s,dict(FM,horns=-25),FW)
    for i,c in enumerate(FCH):
        if c=='x': continue
        c=c.split(',')
        for j,x in enumerate(c):
            p=2*j;deb=10<=i<18
            if not deb or p==0 and i<14: big(i*4+p,x,(.55 if p==0 else .44)*(1 if not deb else .7))
            note(tr['bass'],'cbp',ft(i*4+p)+d2(),1.6,FR[x],.62,rng,0,.004,.4,stem='bass')
            if not deb:
                for m in FV[x][:2]: note(tr['bed'],'cello',ft(i*4+p)-.12,(4/len(c))*FS+.1,m,.34,rng,.1*(m%5-2),.3,.5,.1,stem='bed')
        # a slow procession: low drum on one, a hand on three-and-four
        for p,k,v in((0,'d',.6),(2.5,'k',.3),(3,'d',.42),(3.75,'k',.26)):
            if deb and i>=13 and k=='d': v+=.05*(i-13)
            hit(tr['drum'],F,'HDrumL_Hit_*' if k=='d' else 'HDrumS_HitMuted*',ft(i*4+p)+d2(),v,rng,0 if k=='d' else .2,1,-3 if k=='d' else -1,1.5,stem='drum',key=36 if k=='d' else 38)
    hit(tr['drum'],F,'HDrumL_Hit_*',ft(68),.95,rng,0,1.1,-2,2,stem='drum');hit(tr['drum'],BD,'*',ft(68),.7,rng,0,1,0,2,stem='drum')      # enough
    wood(tr,ft(70.5),.4,rng);wood(tr,ft(71),.44,rng)
    horn(0,((0,.75,55),(.75,.25,55),(1,2.6,62)),.5);horn(4,((0,.75,55),(.75,.25,55),(1,2.4,50)),.42)
    ar=[.74,.66,.62,.6,.8,.7,.64,.7]
    for b,d,m,i,p in seq(FT,8,4):
        v=np.clip(ar[i]*(1.06 if p in(0,1) else .9)*(1+rng.normal(0,.05)),0,1)
        if part==1: pluck(tr,ft(b)+d1(),[m-12,m],v,rng,tau=1.7,spread=.02)
        elif d>=1: pluck(tr,ft(b)+d1(),[m-12],v*.6,rng,tau=1.5)
    if part==2:
        q=[(ft(b),ft(b+d)-ft(b),m,ar[i]) for b,d,m,i,p in seq(FT,8,4)];tibia(tr['voice2'],q,rng,'oboe',.1,'voice2',vib=12);tibia(tr['voice'],[(t+.01,d,m-12,v*.8) for t,d,m,v in q],rng,'clar',-.05,'voice',vib=8,breathy=False)
    if part==1: talk(ONE,'oboe');talk(TWO,'bsn')
    else: talk({k:[(d,m-12) for d,m in v] for k,v in ONE.items()},'lyre');talk({k+.0:[(d,m+12) for d,m in v] for k,v in TWO.items()},'pan')  # two boys on the steps, doing the voices
    L=[FT[0],[(1,'E5'),(1,'C5'),(2,'D5')],[(1,'A4'),(1,'C5'),(1,'F4'),(1,'A4')],[(1,'C5'),(1,'E5'),(1,'D5'),(1,'B4')],FT[7],[(4,None)]]
    for b,d,m,i,p in seq(L,72,4):
        pluck(tr,ft(b)+d1(),[m-12,m],.74,rng,tau=1.7,spread=.02);tibia(tr['voice2'],[(ft(b)+.01,d*FS*.97,m,.6)],rng,'oboe',.2,'voice2',breathy=p==0)
        if part==2: note(tr['voice'],'bsn',ft(b)+.01,d*FS*.97,m-12,.6,rng,-.2,.02,.15,.02,.1,12,0,'voice')
    horn(72,((0,.75,55),(.75,.25,55),(1,2.6,62)),.7);horn(88,((0,.75,55),(.75,.25,55),(1,2.4,55)),.66)
    return fin(s,FM,FW)
FM=dict(lyre=-22,kithara=-26,voice=-22.5,voice2=-23,panpipes=-24,horns=-28,bass=-28,bed=-33,drum=-26,wood=-33);FW=dict(lyre=.3,kithara=.3,voice=.35,voice2=.35,panpipes=.4,horns=1.,bass=.08,bed=.5,drum=.35,wood=.45)
def IR_forum(): return room(np.random.default_rng(32),1.5,.03,[(38,.3,-.8),(61,.26,.8),(97,.2,-.4),(150,.14,.6)],6000,.6)
# ------------------------------------------------------------------ PALATINE, a canon at the octave, one bar apart, dry
PN,PS=grid(16,4,80)
CAN=[[(.5,'D5'),(.5,'D5'),(2,'A5'),(1,None)],[(1,'F5'),(1,'E5'),(1,'C6'),(1,'A5')],[(1,'A5'),(.5,'B5'),(.5,'C6'),(1,'A5'),(1,'F5')],[(1,'C6'),(.5,'G5'),(.5,'A5'),(1,'F5'),(1,'D5')],
 [(1,'E5'),(1,'D5'),(.5,'D5'),(.5,'D5'),(1,'A5')],[(1,'G5'),(1,'F5'),(.5,'F5'),(.5,'E5'),(1,'C6')],[(1,'B5'),(1,'A5'),(.5,'A5'),(.5,'G5'),(1,'E5')],[(1,'D6'),(1,'C6'),(.5,'C6'),(.5,'B5'),(1,'G5')],
 [(2,None),(1,'E5'),(1,'D5')],[(.5,'D5'),(.5,'D5'),(1,'B5'),(1,'G5'),(1,'F5')],[(1,'A5'),(1,'G5'),(1,'E5'),(1,'D5')],[(1,'C6'),(1,'B5'),(1,'G5'),(1,'A5')],
 [(1,'E5'),(1,'D5'),(1,'B4'),(1,'C5')],[(1,'G5'),(1,'F5'),(1,'D5'),(1,'A5')],[(1,'B5'),(1,'A5'),(.5,'F5'),(.5,'E5'),(1,'A5')],[(1,'G5'),(1,'F5'),(2,'D5')]]
def pt(b): return (b+.045*np.sin(np.pi*((b/16)%1))**2)*PS
def palatine(part):
    rng=np.random.default_rng(640+part);s=Sect(PN if part<3 else int(12*PS*SR));tr=s.tracks(*ST);d1,d2=Drift(rng,.007,.005),Drift(rng,.009,.006)
    if part==3:
        for t0,o,k,pn,v in((0,0,'lyre',-.4,.7),(4,-12,'kithara',.4,.5)):
            for b,m,x in((0,74,1),(.5,74,.95),(1,81,1.1)): pluck(tr,pt(t0+b),[m+o],v*x,rng,k,pn,tau=1.2)
        pluck(tr,pt(8),[62,69,74],.62,rng,'lyre',-.4,tau=2,spread=.04,down=True,dur=5);pluck(tr,pt(9.5),[50],.45,rng,'kithara',.4,tau=2,dur=5)      # still one step behind
        wood(tr,pt(10.6),.34,rng);return fin(s,PM,PW)
    Lq=seq(CAN,0,4)
    for b,d,m,i,p in Lq:
        v=(.7 if p==0 else .58)*(1+.12*np.sin(np.pi*i/8)**2)*(1+rng.normal(0,.04));t=pt(b)+d1()
        if m in(77,83) and d>=1 and rng.random()<.5: pluck(tr,t-.07,[m+(2 if m==77 else 1)],v*.5,rng,'lyre',-.4,tau=.3,dur=.5)
        pluck(tr,t,[m],v,rng,'lyre',-.4,tau=1.1 if d>=1 else .6)
        b2=(b+4)%64;t2=pt(b2)+d2()+.012
        if part==1 and i==15: continue # he has nothing to repeat yet
        if part==1: pluck(tr,t2,[m-12],v*.74,rng,'kithara',.4,tau=1.)
        elif not(i==8): note(tr['voice'],'clar',t2,(d*PS)*.8,m-12,.55*(1.1 if p==0 else 1),rng,.4,.02,.09,.04,.1,8 if d>=1 else 0,.1 if d>1 else 0,'voice')
        if part==2 and p==0 and i%2==0: pluck(tr,t2,[m-24],v*.5,rng,'kithara',.3,tau=.9)
    if part==2: # the servant, when nobody is looking
        for b,m,d in((34,72,.2),(34.25,74,.2),(34.5,72,.2),(34.75,71,.2),(35,69,.7)): note(tr['voice'],'clar',pt(b),d*PS,m-12,.5,rng,.4,.012,.06,.04,0,0,0,'voice')
        tibia(tr['voice2'],[(pt(b),d*PS,m,.4) for b,d,m in((56,2,71),(58,1,69),(59,1,72),(60,1.6,71),(61.6,.4,69),(62,1.8,69))],rng,'oboe',.1,'voice2',vib=8)
    for b,m,v in((0,38,.5),(8,41,.4),(16,36,.42),(24,43,.44),(32,43,.4),(36,43,.4),(40,38,.4),(48,45,.42),(56,43,.42),(60,43,.4),(62,38,.44)): note(tr['bass'],'cbp',pt(b),1.5,m,v,rng,0,.005,.4,stem='bass')
    for b in(3,35): ting(tr,pt(b),.32,rng,0)
    return fin(s,PM,PW)
PM=dict(lyre=-20.5,kithara=-23.5,voice=-25,voice2=-31,bass=-31,wood=-34,cymbal=-41);PW=dict(lyre=.2,kithara=.2,voice=.25,voice2=.35,bass=.06,wood=.3,cymbal=.4)
def IR_palatine(): return room(np.random.default_rng(33),.85,.014,[(18,.32,-.6),(29,.26,.7),(44,.18,-.2)],6500,.7)
# ------------------------------------------------------------------ TEMPLE, no beat to speak of, E with the low second
TN_,TS=grid(14,4,54)
RITE=[(4,.8,64,.5),(4.9,.8,64,.5),(5.8,3.4,71,.66),(9.4,.8,67,.5),(10.2,.6,69,.5),(10.8,2.6,65,.52),
 (15,.8,67,.5),(15.8,.8,64,.46),(16.6,.6,65,.46),(17.2,2.2,62,.46),
 (22.4,.8,64,.54),(23.3,.8,64,.52),(24.2,2.6,72,.72),(26.8,.6,71,.6),(27.4,.8,69,.56),
 (29.35,.2,71,.72),(29.55,.2,72,.74),(29.75,.2,74,.78),(29.95,.2,72,.74),(30.15,.2,71,.74),(30.35,.2,69,.72),(30.55,.2,71,.72),(30.75,.2,72,.74),(30.95,.2,74,.78),(31.15,.2,76,.8),(31.35,.2,74,.76),(31.55,.2,72,.72),(31.75,.3,71,.7),(32.05,2.4,71,.6),
 (36.6,.8,67,.5),(37.4,.8,69,.5),(38.2,.7,65,.48),(38.9,2.8,64,.5),
 (44,.7,62,.42),(44.7,.7,64,.42),(45.4,.9,67,.46),(46.3,.8,65,.44),(47.1,3.6,64,.46)]
def temple(part):
    rng=np.random.default_rng(660+part);s=Sect(TN_ if part<3 else int(16*TS*SR),10);tr=s.tracks(*ST);T=lambda b:b*TS+.06*np.sin(b*np.pi/14)
    def bowl(b,v,p=-17): ting(tr,T(b),v,rng,p,9);ting(tr,T(b)+.004,v*.6,rng,p+7.02,7)
    def drop(b,k=0): # a dish, a lid, and the lid going round and round
        t=T(b)
        for x,v in((0,.7),(.13,.5),(.24,.4),(.33,.34),(.40,.28),(.46,.24),(.51,.2),(.55,.17)): ting(tr,t+x*(1+.35*k),v,rng,-5+rng.normal(0,.6),.5)
        wood(tr,t+.01,.55,rng,-6,.35)
    def shiver(b,d,v):
        for x in np.arange(0,d,.13): hit(tr['sistrum'],IDI+'Sleigh Bells','Sleighbells_Hit*',T(b)+x+rng.normal(0,.012),v*np.sin(np.pi*(x+.1)/(d+.2)),rng,-.45,1,-2,.5,None,'sistrum',70)
    if part==3: # the big one. Silence. Then, very quietly, the god decides not to mind
        tibia(tr['voice2'],[(T(0),.8*TS,64,.5),(T(.9),.8*TS,64,.5),(T(1.8),1.1*TS,71,.6)],rng,'oboe',0,'voice2',vib=10)
        drop(3,1);drop(3.5,2);hit(tr['drum'],BD,'*_v2*',T(3.45),.5,rng,0,1,0,2,stem='drum')
        bowl(9,.6,-12);shiver(10.5,.8,.35);tibia(tr['voice2'],[(T(12),.25*TS,64,.3),(T(12.4),.25*TS,64,.28)],rng,'oboe',0,'voice2',vib=0)
        return fin(s,TM_,TW)
    for b,l,ms in((0,14,(52,59)),(14,8,(50,57)),(22,12,(52,59)),(34,4.5,(53,60)),(38.5,9,(52,59)),(47.5,8.5,(52,59))):
        for j,m in enumerate(ms): note(tr['bed'],'cello',T(b)-.6,l*TS+1.,m,.34,rng,-.3+.6*j,1.8,2.,.1,stem='bed') if l*TS<11 else [note(tr['bed'],k,T(b+h)-.6,l*TS/2+1.6,m,.34,rng,-.3+.6*j,1.6,1.9,.1,stem='bed') for h,k in((0,'cello'),(l/2,'cello'))]
    for b,v in((0,.55),(14,.42),(22,.5),(34,.45),(44,.42)): bowl(b,v)
    for b,d,v in((2,1.4,.4),(13.2,.9,.32),(20.4,1.2,.38),(35,1.,.32),(42.6,1.,.34),(52.6,1.3,.36)): shiver(b,d,v)
    for b in(0,7,14,22,28,34,44,50): hit(tr['drum'],F,'HDrumL_Hit_*',T(b+.5),.36,rng,0,1,-5,3,900,stem='drum')
    q=[(T(b),T(b+d)-T(b),m,v) for b,d,m,v in RITE]
    if part==1:
        tibia(tr['voice2'],q,rng,'oboe',0,'voice2',vib=12);tibia(tr['voice'],[(t+.01,d,m-12,v*.8) for t,d,m,v in q if d>1],rng,'clar',-.1,'voice',vib=5,breathy=False);drop(29)
        wood(tr,T(41.4),.3,rng,-6,.35)                                                                    # a sandal. He lets that one go
    else: # second time: low pipe, a lyre in the dark, and it happens again, twice
        tibia(tr['voice'],[(t,d,m-12,v) for t,d,m,v in q],rng,'clar',0,'voice',vib=8);drop(29);drop(41.2)
        tibia(tr['voice2'],[(T(41.5+.17*j),.17*TS,m,.7) for j,m in enumerate((71,72,74,72,71,69,71,69,67,65,64))],rng,'oboe',.1,'voice2',vib=0)
        for b,ms in((4,(52,)),(6,(59,)),(11,(57,)),(17,(50,57)),(24.2,(57,64)),(32,(59,)),(39,(52,59)),(47,(52,64))): pluck(tr,T(b),list(ms),.4,rng,'lyre',.35,tau=2.6,dur=5)
    return fin(s,TM_ if part==1 else dict(TM_,voice=-20.5,voice2=-24),TW)
TM_=dict(lyre=-28,voice=-27,voice2=-21,bed=-29.5,drum=-33,wood=-32,cymbal=-30,sistrum=-35);TW=dict(lyre=.6,voice=.6,voice2=.55,bed=.5,drum=.5,wood=.6,cymbal=.7,sistrum=.6)
def IR_temple(): return room(np.random.default_rng(34),3.1,.035,[(41,.25,-.7),(66,.22,.7),(103,.16,-.2)],5000,.55)
