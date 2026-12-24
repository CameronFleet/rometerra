"""Batch 5: the streets' second tune, Ostia by day, Pontia at the arena gate, the race stables, the gardens, the tombs on the Appian Way."""
from band import *
CH={'F':(41,'A3 C4 F4'),'Bb':(46,'Bb3 D4 F4'),'C':(36,'G3 C4 E4'),'Em':(40,'E3 B3 E4 G4'),'G':(43,'G3 B3 D4 G4'),'Am':(45,'A3 C4 E4'),'D':(38,'D3 A3 D4 F#4'),'A':(45,'A3 C#4 E4'),'E':(40,'E3 B3 E4 G#4'),'Dj':(38,'D3 A3 D4 F#4'),'Bm':(47,'B3 D4 F#4'),
 'Cm':(36,'C3 G3 C4 Eb4'),'Eb':(39,'Eb3 Bb3 Eb4 G4'),'Ab':(44,'Ab3 C4 Eb4'),'Fm':(41,'F3 C4 F4 Ab4'),'Gm':(43,'G3 Bb3 D4'),'Dm':(38,'D3 A3 D4 F4')}
def R(seed,rt,pre,e,br,low): return lambda:room(np.random.default_rng(seed),rt,pre,e,br,low)
# ---- SECOND ADDRESS ON THE LEFT: he whistles. Nothing else is happening, and that is the point
WT=parse('C5:1 F5:.5 E5:.5 D5:1 C5:1|A4:1.5 G4:.5 C5:2|Bb4:1 D5:.5 C5:.5 Bb4:1 A4:1|C5:3 r:1|F5:1 A5:.5 G5:.5 F5:1 D5:1|E5:1.5 C5:.5 D5:2|Bb4:.5 C5:.5 D5:.5 E5:.5 F5:1 A4:1|C5:1 F5:1 r:2|r:4|A5:.5 A5:.5 r:1 F5:.5 F5:.5 r:1|G5:1.5 E5:.5 C5:2|r:2 D5:.5 E5:.5 F5:.5 G5:.5|A5:2 G5:1 F5:1|D5:1 F5:1 C5:2|Bb4:1 A4:.5 Bb4:.5 C5:1 E5:1|F5:3 r:1')
WC='F F Bb F Bb C Bb F F F C Bb F Bb C F'.split()
def whistle(s,b,d,m,v,pan=.05,slide=.6,vib=22):
    t=s.t(b)+s.rng.normal(0,.012);D=(s.t(b+d)-s.t(b))*.92;note(s.tr['pan'],'oc',t,D,m,v,s.rng,pan,.035,.09,.03,slide,vib if d>=1 else 0,.15,'pan');breath(s.tr['pan'],t,min(D,.4),s.rng,.0022,pan,2500,7000)
def street2(part):
    s=Band(16 if part<3 else 5,4,100,800+part,.8,.24)
    if part==3:
        for b,d,m in((0,1,'C5'),(1,.5,'F5'),(1.5,.5,'E5'),(2,1,'D5')): whistle(s,b,d,N_(m),.6)
        for b in(0,2): s.bs(b,41,.6);
        for b in(1,3,5,7): s.dr(b,'k',.45)
        s.wd(8,.5,-9);s.wd(8.5,.5,-9);s.wd(9,.65,-11)                          # second address on the left
        whistle(s,12,1.6,69,.42,slide=1.5);s.bs(13.5,41,.5,2);s.pl(13.5,'F3 C4 F4 A4',.5,tau=1.8,down=True)
        return s.out(WM)
    for i,c in enumerate(WC):
        b=i*4;lo,v4=CH[c];s.bs(b,lo,.66);
        if i%2: s.bs(b+2.5,lo-5 if lo>40 else lo+7,.46)
        elif i%4==2: s.bs(b+3.5,lo+2 if c!='F' else lo-1,.42,.5)
        for p,v in((1,.5),(3,.56)): s.dr(b+p,'k',v)
        if i%4==3: s.dr(b+3.5,'k',.32)
        s.dr(b,'m',.4,-2)
        if part==2 or i>=8: s.pl(b+1,V(v4)[1:],.36,'kithara',-.35,tau=.35,dur=.7);s.pl(b+3,V(v4)[1:],.38,'kithara',-.35,tau=.35,dur=.7)
    for b,d,m,i,p in s.tune(WT):
        if part==1 or i in(0,1,3,8,9,11,12,13): whistle(s,b,d,m,.66 if d>=1 else .56)
        elif part==2: s.pipe([(b,d*.95,m-12,.6)],'clar','voice',.45,8,breathy=p==0)     # somebody coming the other way has picked it up
    if part==1:
        for o,v in((32,.4),(33,.4),(34,.4),(35,.4)): s.wd(o+.5,.34,-12,.1)
    else: s.pan(30,'C5',.25,.35,.6);s.pan(30.5,'F5',.3,.35,.6)
    return s.out(WM)
WM=dict(pan=-20,voice=-24.5,bass=-25,drum=-28.5,kithara=-30,wood=-33,lyre=-26)
# ---- PULL, YOU DOGS: one man sings, a ship's length of men answers, the rope complains
OC=parse('B3:1 B3:.5 D4:.5 E4:1 r:1|r:4|G4:1 F#4:.5 E4:.5 D4:1 r:1|r:4|E4:.5 E4:.5 G4:1 A4:1 B4:1|r:4|A4:.5 G4:.5 E4:1 D4:1 B3:1|r:4')
OA=parse('r:4|E3:1 D3:1 B2:2|r:4|D3:1 E3:1 G2:2|r:4|A3:1 G3:1 E3:2|r:4|E3:1 D3:1 E3:2')
OH='Em Em G G Em Am Em Em'.split()
def ostia(part):
    nb=16 if part<3 else 5;s=Band(nb,4,76,810+part,1.,tail=5)
    def creak(b,m=40,v=.5): note(s.tr['strings'],'cello',s.t(b),.55*s.u*2,m,v,s.rng,.5,.15,.2,.3,-2.5,0,0,'strings')
    def heave(b,v=1.): s.boom(b,.8*v,-1);s.dr(b,'t',.7*v,-6);creak(b+.15,40,.55*v);s.wd(b+.05,.4,-13,.5)
    def all_(b,d,m,v):
        for k,pn,o in(('bsn',-.5,0),('bsn',.1,-.01),('clar',.5,.02)): s.pipe([(b+o+s.rng.normal(.01,.015),d*.9,m if m>43 or k!='bsn' else m,v)],k,'voice',pn,0,.8,tongue='all',breathy=False) if not(k=='clar' and m<50) else None
        s.blow(b,d,m,v*.85,('tbn',),pan=-.1,att=.03,scoop=.5)
    if part==3:
        s.pipe([(0,.5,64,.7),(.5,.5,64,.7),(1,1,67,.75),(2,1,69,.75),(3,1.5,71,.85)],'clar','voice',.2,10)
        for b,m,d in((5,57,1),(6,55,1),(7,52,3)): all_(b,d,m,.8)
        heave(7,1.);s.boom(11,1,-4);s.wd(11.1,.8,-14);s.bs(11,40,.8,3)          # she is in
        for b,m in((13,76),(13.6,74)): s.pan(b,m,.5,.3,.7)
        s.pipe([(14.5,1.6,52,.4)],'bsn','voice',-.3,0)
        return s.out(OM)
    for i in range(16):
        b=i*4;h=OH[i%8];slip=part==1 and i in(12,13)
        if slip:
            if i==12: s.wd(b,.9,-10,.4);[s.dr(b+.4+.2*k,'k',.6-.06*k,-3+k,.4) for k in range(8)];[creak(b+.2*k,52-3*k,.4) for k in range(4)]     # it slipped
            continue
        lo,v4=CH[h];s.bow(b,4,[lo+12 if lo<40 else lo,lo+7 if lo>=40 else lo+19],.34)
        s.bs(b,lo,.6,2);s.dr(b,'d',.5,-4);s.dr(b+1,'d',.36,-4)
        if i%2: heave(b+2)
        else: s.dr(b+3,'k',.35,-3)
        if part==2 and i>=8: s.pl(b,v4,.5,'kithara',.35,tau=1.2,sp=.03);s.pl(b+2,v4,.42,'kithara',.35,tau=1.2,sp=.03)
    for k in(0,8):
        for b,d,m,i,p in s.tune(OC,k):
            if part==1 and k+i in(12,13): continue
            if part==1 or k==8: s.pipe([(b,d*.97,m,.72 if d>=1 else .62)],'clar','voice2',.2,12,double='oboe' if k else None,breathy=p==0)
            else: s.pl(b,[m,m+12] if d>=1 else [m],.66,tau=1.1)
        for b,d,m,i,p in s.tune(OA,k):
            if part==1 and k+i in(12,13): continue
            all_(b,d,m,.74 if p<2 else .84)
    if part==1: s.pipe([(54,.5,52,.7),(54.6,.4,50,.7),(55.1,.7,47,.8)],'bsn','voice',-.4,0,tongue='all')      # said the bosun
    return s.out(OM)
OM=dict(voice=-22,voice2=-22.5,horns=-26,bass=-27,bed=-30,low=-25,drum=-27,strings=-31,wood=-31,kithara=-27,lyre=-22.5,pan=-32)
# ---- BIGGER LETTERS: Pontia paints the bill. One letter, two letters, three; every line longer than the last, and larger
PN=[('D4',1),('G4',1),('B4',1),('A4',.5),('F4',.5),('C5',1),('D5',1.5),('G5',1.5)]
def pontia(part):
    s=Band(16 if part<3 else 4,4,112,820+part,.7,.12);r=s.rng
    def brush(b,d,up=True):
        breath(s.tr['pan'],s.t(b),d*s.u,r,.05,.3,1500 if up else 900,7000 if up else 4200)
    def line(n,b,lead):
        t=b
        for j,(m,d) in enumerate(PN[:n] if part!=2 else PN[8-n:]):
            m=N_(m);last=j==n-1
            if lead=='horn': s.blow(t,d if not last else max(d,1.5),m-12,.62+.045*n,pan=-.3,scoop=.3)
            else: s.pipe([(t,d if not last else max(d,1.4),m,.6+.04*n)],'oboe','voice2',.15,14,double='clar',breathy=j==0)
            s.pl(t,[m-12,m] if n>3 else [m],.5+.04*n,tau=.9)
            t+=d
        return t
    if part==3:
        e=line(8,0,'horn');s.crash(0,.5);s.boom(0,.8);s.bs(0,43,.8);brush(8.2,1.2);[s.wd(9.6+.45*k,.55,-3-2*k,-.2+.1*k) for k in range(5)];s.bs(12,43,.8,2);s.pl(12,'G2 D3 G3 B3 D4 G4',.75,tau=2,down=True,dur=5);s.blow(12,2.5,55,.7);brush(14.6,.5,False)     # down the ladder; one more dab
        return s.out(PM)
    order=[1,2,3,4,5,6,7,8] if part==1 else [2,4,1,5,3,6,7,8];L='G|G|G|C|F|C|G|G'.split('|');W=dict(G=(43,'G3 B3 D4'),C=(36,'G3 C4 E4'),F=(41,'A3 C4 F4'))
    for k,n in enumerate(order):
        b=k*8;lo,v4=W[L[k]]
        e=line(n,b,'horn' if part==2 and k%2 or n==8 else 'pipe')
        if n==8: line(8,b,'pipe')
        brush(e+.15,.9+.08*n,k%2==0)
        for q in range(2):
            lo,v4=W['G' if q==0 else L[k]];c=b+4*q;s.bs(c,lo,.66);s.bs(c+2,lo+7 if lo<42 else lo-5,.5);s.dr(c+1,'k',.4);s.dr(c+3,'k',.45);s.dr(c,'m',.5)
            for p in(1.5,3): s.pl(c+p,V(v4),.36+.03*k,'kithara',.35,tau=.3,sp=.006,dur=.6)
        if n<6: # up a rung
            for j in range(3): s.wd(b+6+.5*j,.45,-10+1.4*k+j*.8,-.35)
        if k>=6: s.dr(b,'t',.6);s.boom(b,.7)
    return s.out(PM)
PM=dict(voice2=-21.5,horns=-22,lyre=-25,pan=-31,bass=-26,kithara=-28.5,drum=-27.5,wood=-29.5,low=-27,cymbal=-32)
# ---- TONSOR IS THINKING: four horses. Three of them walk
ST_=parse('F#3:1 D3:1.5 E3:.5 G3:1|E3:1 r:3|F#3:1 D3:1.5 A3:.5 C4:1|A3:1 r:3|G3:1 D3:1 E3:.5 G3:.5 B3:1|A3:1.5 F#3:.5 E3:2|r:4|A3:.5 G3:.5 E3:1 D3:2')
def stable(part):
    nb=16 if part<3 else 4;s=Band(nb,4,88,830+part,.8,.1);r=s.rng
    def clop(b,v,p,pan): s.wd(b,v,p,pan,'wood_click_pp*|wood_click_mp*',3500)
    def snort(b): breath(s.tr['pan'],s.t(b),.28,r,.09,.3,300,2600);breath(s.tr['pan'],s.t(b)+.3,.2,r,.06,.3,300,2200)
    def horse(bars,k,v=.76,shift=0):
        for b,d,m,i,p in s.tune(bars,k): s.pipe([(b+.04,d*.94,m+shift,v if d>=1 else v-.1)],'bsn','voice',-.1,10,breathy=False,tongue='all' if p==0 else set())
    if part==3:
        horse([ST_[7]],0);snort(5);
        for b in(8,8.5,9): clop(b,.6,-9,.2)
        s.pipe([(8,.5,50,.7),(8.5,.5,50,.7),(9,2.4,57,.8)],'bsn','voice',-.1,14);s.pl(13,'D2 A2 D3 A3 D4 F#4',.6,tau=2,down=True);snort(14.6)
        return s.out(SM)
    ch='D D D Am G D x D'.split()
    for i in range(16):
        b=i*4;c=ch[i%8];think=c=='x'
        if think: # the other three stand and wait for him
            snort(b+1.2) if i<8 else None;clop(b+3,.4,-9,.5)
            continue
        for h,(pan,p,o) in enumerate(((-.6,-6,0),(-.2,-8,.02),(.25,-7,-.02))):
            for q in(0,1,2,3): clop(b+q+o+.25*(h%2)*(1 if q%2 else .97),.42 if q%2==0 else .34,p,pan)
        for q in(.62,2.7): clop(b+q,.5,-11,.6)                               # and Tonsor
        lo,v4=CH[c];s.bs(b,lo,.55);s.bs(b+2,lo+7 if lo<42 else lo-5,.4)
        if i%8 in(1,3): # they try to hurry him
            for q,m in enumerate(V('D4 E4 F#4 A4 D5 A4') if i%8==1 else V('C4 D4 E4 G4 A4 E4')): s.pl(b+1.5+q*.25,[m],.5,tau=.4,dur=.8)
    horse(ST_,0)
    if part==1: horse(ST_[:4],8,.72);s.pipe([(48+b,d,m,.62) for b,d,m in((0,1,67),(1,1,62),(2,.5,64),(2.5,.5,67),(3,1,71),(4,1.5,69),(5.5,.5,66),(6,2,64))],'clar','voice2',.4,8);horse([ST_[7]],15)
    else:
        for b,d,m,i,p in s.tune(ST_,8): s.pl(b,[m,m+12],.6,tau=1.) if i!=7 else s.pipe([(b,d*.94,m,.76)],'bsn','voice',-.1,10,breathy=False)
    return s.out(SM)
SM=dict(voice=-20.5,voice2=-26,lyre=-25.5,bass=-27,wood=-26,pan=-31)
# ---- SOMEBODY ELSE'S GARDEN: two pan pipes that can't see each other, a low lyre, bees
GT=parse('C#5:3 F#5:1 E5:2|A4:6|r:3 B4:1 C#5:1 D5:1|E5:6|F#5:3 A5:1 D5:2|C#5:4 E5:2|D5:2 C#5:1 B4:3|A4:6|F#5:3 E5:3|D5:3 B4:3|C#5:1 D5:1 E5:1 A5:3|G#5:6|F#5:2 A5:1 E5:3|D5:2 F#5:1 C#5:3|B4:3 E5:3|A4:6')
GC='A|A|E|A|D|A|D|A|D|Bm|A|E|D,A|D,A|E|A'.split('|')
def gardens(part):
    s=Band(16 if part<3 else 4,6,156,840+part,1.,tail=6,warp=lambda b:.06*np.sin(b*np.pi/12));r=s.rng
    def py(b,d,m,v,pan): note(s.tr['pan'],'oc',s.t(b),(s.t(b+d)-s.t(b))*.93,m,v,r,pan,.05,.22,.03,.2,14 if d>=3 else 0,.2 if d>2 else 0,'pan');breath(s.tr['pan'],s.t(b)-.02,.16,r,.005,pan,1500,6500)
    def bees(b,d,m=81):
        for j,mm in enumerate((m,m+7)): note(s.tr['strings'],'vla',s.t(b),d*s.u,mm-0,.25,r,-.6+1.2*j,.9,1.,.2,0,30,.5,'strings')
    if part==3:
        py(0,3,73,.55,-.45);py(3,1,78,.5,-.45);py(4,2,76,.5,-.45);py(8,4,69,.42,.5);s.pl(0,'A2 E3 A3',.5,tau=2.4);s.pl(12,'A2 E3 A3 C#4 E4 B4',.5,tau=2.8,sp=.06,down=True,dur=6)
        s.wd(17,.4,-8,.3);s.wd(17.6,.45,-8,.3);s.dr(19,'k',.4);[s.dr(19.8+.55*k,'k',.4-.05*k,0,.3+.1*k) for k in range(6)]            # the gardener. Run
        return s.out(GM,GW)
    for i,c in enumerate(GC):
        c=c.split(',')
        for j,x in enumerate(c):
            lo,v4=CH[x];v4=V(v4);b=i*6+3*j;arp=[lo if lo>=45 else lo+12,v4[1],v4[2],v4[-1],v4[2],v4[1]] if part==1 else [lo if lo>=45 else lo+12,None,v4[1],None,v4[-1],None]
            for q in range(6//len(c)):
                if arp[q]: s.pl(b+q,[arp[q]],.46 if q==0 else .3,'kithara',.1,tau=1.6,dur=3)
    for b,d,m,i,p in s.tune(GT):
        if part==1: py(b,d,m,.55 if d>=3 else .48,-.45)
        elif i%4<2 or i>=12: py(b+.0,d,m,.5,.5)
        else: s.pipe([(b,d*.95,m-12,.5)],'clar','voice',-.3,10)
    ec=((9,3,69),(21,2,69),(45,2.5,73),(69,2,76),(93,3,73)) if part==1 else ((9,2.5,69),(33,3,73),(57,2,74))
    for b,d,m in ec: py(b,d,m,.34,.6 if part==1 else -.6)
    for b,d in((6,12),(42,10),(66,6)): bees(b,d,76)
    return s.out(GM,GW)
GM=dict(pan=-20.5,kithara=-24.5,voice=-24,strings=-38,wood=-33,drum=-34,lyre=-24);GW=dict(pan=.5,kithara=.4,strings=.6)
# ---- THE LONG WAY TO BOVILLAE: two pipes walking behind somebody, not in a hurry, telling stories about him
RU=parse('G4:2 Ab4:1|G4:3|F4:2 G4:1|Eb4:3|C5:2 Bb4:1|Ab4:2 G4:1|F4:1.5 Eb4:.5 D4:1|C4:3|Bb4:2 C5:1|Bb4:1 G4:2|Ab4:2 Bb4:1|C5:3|D5:2 Eb5:1|C5:2 Ab4:1|G4:2 D4:1|C4:3')
RL=parse('Eb4:2 C4:1|Eb4:3|D4:3|C4:3|Eb4:2 D4:1|C4:3|D4:1.5 C4:.5 Bb3:1|G3:3|G4:3|G4:1 Eb4:2|F4:3|Eb4:3|F4:2 G4:1|Eb4:3|Bb3:3|G3:3')
RC='Cm Cm Bb Cm Ab Fm Bb Cm Eb Eb Fm Ab Bb Ab Gm Cm'.split()
def tombs(part):
    s=Band(16 if part<3 else 6,3,60,850+part,1.,tail=7,warp=lambda b:.08*np.sin(b*np.pi/12))
    if part==3:
        s.pipe([(0,2,67,.6),(2,1,68,.56),(3,3,67,.55)],'oboe','voice2',.25,12);s.pipe([(0,2,63,.55),(2,1,60,.5),(3,3,63,.5)],'clar','voice',-.25,8)
        for b in(0,3,6): s.dr(b,'d',.5,-6)
        s.pipe([(8,.5,72,.4),(8.5,.5,74,.42),(9,1.4,75,.46),(10.4,.6,74,.42),(11,3,72,.44)],'oboe','voice2',.25,12);s.pl(11,'C3 G3 C4 E4',.5,tau=2.6,sp=.06,down=True,dur=6);s.bs(11,36,.55,3)          # somebody remembered a good one
        return s.out(TMx,TWx)
    for i,c in enumerate(RC):
        lo,v4=CH[c];b=i*3;s.bow(b,3,[lo+12 if lo<44 else lo,V(v4)[1]],.36,att=.6);s.dr(b,'d',.55,-6);s.dr(b+2,'d',.3,-6)
        if i%2: s.dr(b+1.5,'m',.28,-5)
        if part==2 or i>=8: s.pl(b,[lo+12 if lo<41 else lo],.42,'kithara',.3,tau=2);s.pl(b+1,V(v4)[1:3],.3,'kithara',.3,tau=1.6);s.pl(b+2,V(v4)[2:],.28,'kithara',.3,tau=1.6)
        if i%8==0: s.ting(b,.35,-12,6)
    U=s.tune(RU);L=s.tune(RL)
    if part==1: s.pipe([(b,d*(.9 if i%2 else 1),m,.66 if d>1 else .56) for b,d,m,i,p in U],'oboe','voice2',.28,13);s.pipe([(b+.03,d*(.9 if i%2 else 1),m,.58) for b,d,m,i,p in L],'clar','voice',-.28,8)
    else:
        for b,d,m,i,p in U:
            if i<8: s.pl(b,[m] if d<2 else [m-12,m],.58,tau=2.2,dur=4)
        s.pipe([(b,d,m-12,.6) for b,d,m,i,p in U if i>=8],'bsn','voice',-.2,14);s.pipe([(b,d,m,.5) for b,d,m,i,p in L if i>=8],'clar','voice2',.3,8)
        s.pipe([(b,d*.95,m,.44) for b,d,m,i,p in L if i<8],'clar','voice2',.3,8)
    return s.out(TMx,TWx)
TMx=dict(voice2=-21,voice=-22.5,lyre=-22,kithara=-28,bed=-30,drum=-29,cymbal=-37,bass=-28);TWx=dict(voice=.45,voice2=.45,lyre=.4,drum=.4)
PIECES=dict(street2=(street2,R(51,.8,.012,[(19,.35,-.7),(31,.28,.8),(52,.2,-.3)],7500,.8),'Second Address on the Left'),
 ostia=(ostia,R(52,1.2,.02,[(33,.25,-.8),(58,.2,.8)],6000,.7),'Pull, You Dogs'),
 pontia=(pontia,R(53,.7,.012,[(15,.4,-.4),(29,.3,.7),(51,.22,-.6)],7500,.8),'Bigger Letters'),
 stable=(stable,R(54,.6,.01,[(12,.35,-.6),(21,.3,.7),(33,.2,0)],6000,.9),'Tonsor Is Thinking'),
 gardens=(gardens,R(55,1.3,.03,[(47,.12,-.7),(83,.1,.7)],5500,.5),"Somebody Else's Garden"),
 tombs=(tombs,R(56,1.5,.035,[(52,.14,-.7),(90,.1,.7)],5000,.6),'The Long Way to Bovillae'))
