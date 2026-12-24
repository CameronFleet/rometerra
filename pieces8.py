"""Batch 8: a second tune for the taverns, and the small shops."""
from band import *
CH={'D':(38,'A3 D4 F#4'),'C':(36,'G3 C4 E4'),'Em':(40,'G3 B3 E4'),'G':(43,'G3 B3 D4'),'Am':(45,'A3 C4 E4'),'A5':(45,'A2 E3 A3'),'Bb':(34,'Bb3 D4 F4'),'F':(41,'A3 C4 F4'),'Gm':(43,'G3 Bb3 D4')}
def R(seed,rt,pre,e,br,low): return lambda:room(np.random.default_rng(seed),rt,pre,e,br,low)
# ---- WHOSE ROUND IS IT: each man starts to answer, none finishes. The dice fill the silence
WR=parse('F#4:1 A4:.5 B4:.5 A4:1 r:1|C5:1.5 B4:.5 G4:1 r:1|A4:.5 C5:.5 A4:.5 F#4:.5 D4:1 E4:1|G4:1 F#4:1 E4:1 r:1|B4:1 G4:.5 B4:.5 D5:1 r:1|A4:.5 G4:.5 E4:1 A4:1 r:1|E4:1 G4:.5 E4:.5 C4:1 D4:1|E4:2 r:2')
WC='D C D Em G Am C A5'.split()
def tavern2(part):
    nb=16 if part<3 else 4;s=Band(nb,4,120,1100+part,.7,.2);r=s.rng
    def dice(b,v=.5): # rattled in a cup, thrown: two knocks on the table, never together
        for q in range(7): s.clv(b+q*.11,v*(.35+.07*q),-7+r.normal(0,1.5),.5)
        s.wd(b+.92,v,-6,.4);s.wd(b+1.0+.14*r.random(),v*.8,-3,.6)
    def man(k,b,d,m,v=.68,up=12):
        if k==0: s.pl(b,[m,m-12] if d>=1 else [m],v,tau=.8)
        if k==1: s.pipe([(b,d*.9,m-12,v)],'bsn','voice',-.4,4,breathy=False)
        if k==2: s.pan(b,m+up,min(d,1.5)*.85,.45,.6)
        if k==3: s.pipe([(b,d*.9,m,v-.06)],'clar','voice',.25,8)
    if part==3:
        for k,(b,m) in enumerate(((0,69),(1,67),(2,69),(3,67))): man(k,b,.8,m,.6)
        dice(4,.6);s.bs(8,38,.8,2);[man(k,8,1.5,m) for k,m in((0,66),(1,62),(3,69))]
        for q in range(5): s.ting(11+q*.28,.4-.05*q,-3+q%2,.4,.3)                              # small change, counted out, reluctantly
        return s.out(TVM)
    for i in range(nb):
        b=i*4;c=WC[i%8];lo,v4=CH[c];hush=i%8==7
        for p,m,v in((0,lo,.75),(1,lo+7 if lo<41 else lo-5,.5),(2,lo+12 if lo<38 else lo,.6),(3,lo+7 if lo<41 else lo-5,.5)): 
            if not(hush and p>=2): s.bs(b+p,m,v,.7)
        if not hush:
            for p in(1.5,3.5): s.pl(b+p,V(v4),.4,'kithara',.35,tau=.3,sp=.008,dur=.6)
            s.dr(b,'d',.55,-1);s.dr(b+2,'d',.42,-1);s.cl(b+1,.36,2,-3,-.2);s.cl(b+3,.4,2,-3,.2)
        if i%2==1: dice(b+(2 if hush else 2.95),.6 if hush else .42)
    for n in(0,8):
        for b,d,m,i,p in s.tune(WR,n): k=((0,1,3,2,1,0,3,2) if part==1 else (1,3,0,2,3,1,2,0))[i%8];man(k if n==0 else 3-k,b,d,m,up=0 if i%8==4 else 12)
    return s.out(TVM)
TVM=dict(lyre=-22,voice=-22,pan=-24,bass=-24.5,kithara=-27,drum=-28,claps=-31,wood=-27,cymbal=-31)
# ---- THREE FOR TWO: he counts in threes, she counts in twos. Two prices creep towards each other, then a coin
TT=parse('F5:2 D5:2 E5:2|C5:3 r:3|Bb3:2 D4:2 C4:2|A3:3 r:3|E5:2 C5:2 G4:2|A4:3 r:3|C4:2 E4:2 D4:2|C4:3 r:3|D5:2 Bb4:2 F4:2|D4:2 G4:1 r:3|Bb4:1 F4:1 r:4|C4:1 F4:1 r:4|Bb4:1 C5:1 D5:1 F5:3|E5:2 C5:1 A4:3|G4:2 A4:2 C5:2|Bb4:6')
TC='Bb F Bb F C F C F Bb Gm Bb F Bb Am C Bb'.split()
def shop(part):
    nb=24 if part<3 else 4;s=Band(nb,6,216,1110+part,.8);r=s.rng
    def scales(b,n=5): # the pans of a balance, settling
        t=b
        for q in range(n): s.ting(t,.42*(.75**q),5 if q%2 else 2,.5,-.5 if q%2 else .5);t+=.8*(.86**q)
    if part==3:
        for b,m,k in((0,74,0),(2,70,0),(4,72,0),(6,72,1),(8,74,1),(10,72,1)): s.pl(b,[m],.6,tau=.9) if k==0 else s.pipe([(b,1.6,m-12,.62)],'bsn','voice',.3,4,breathy=False)
        for m,k in((70,0),(58,1)): s.pl(13,[m,m-12,m-5],.68,tau=1.8) if k==0 else s.pipe([(13,3,m,.62)],'bsn','voice',.3,4,breathy=False)
        s.bs(13,34,.75,3);s.ting(18,.55,7,.9,.2);s.ting(18.5,.3,7,.5,.25)                       # the coin
        return s.out(SPM)
    for i in range(nb):
        b=i*6;c=TC[i] if i<16 else 'Bb Bb F F Gm Gm C C'.split()[i-16];lo,v4=CH[c]
        s.bs(b,lo,.66,1.);s.bs(b+3,lo+7 if lo<41 else lo-5,.5,1.)
        for p in(1,2,4,5): s.pl(b+p,V(v4)[1:] if p in(2,5) else V(v4)[:1],.34 if p in(2,5) else .27,'kithara',.35,tau=.4,sp=.006,dur=.8)
        s.dr(b,'d',.45,1);s.dr(b+3,'k',.36)
        if i<16 and i%4 in(1,3): s.clv(b+3.,.34,3,.1);s.clv(b+4,.28,3,.1);s.clv(b+5,.28,3,.1)
        if i>=16 and i%2==0: scales(b+(0 if part==1 else 1),6)
    for b,d,m,i,p in s.tune(TT):
        he=i in(2,3,6,7,9,11);both=i>=12
        if both or not he:
            if part==1: s.pl(b,[m,m-12] if d>2 else [m],.66,tau=1.)
            else: s.pan(b,m,min(d,3)*.85,.5,-.3)
        if both or he: s.pipe([(b,d*.9,m-12 if both else m,.64)],'bsn' if part==1 else 'clar' if not both and m>54 else 'bsn','voice',.3,4,breathy=False)
    if part==2: s.pipe([(b,2.4,m,.5) for b,m in((108,62),(114,65),(120,60),(126,57))],'clar','voice',.3,8)             # he walks away, slowly, so as to be called back
    else:
        for b,m in((97,70),(99,74),(101,77),(109,69),(111,72),(113,77)): s.pl(b,[m],.4,tau=.9)
    return s.out(SPM)
SPM=dict(lyre=-21.5,voice=-22,pan=-22.5,bass=-25.5,kithara=-28,drum=-29,wood=-31,cymbal=-29)
PIECES=dict(tavern2=(tavern2,R(81,.6,.011,[(14,.38,-.6),(23,.32,.7),(37,.2,.1)],5500,.8),'Whose Round Is It'),
 shop=(shop,R(82,.4,.007,[(9,.4,-.6),(15,.34,.7),(24,.2,0)],7000,.7),'Three for Two'))
