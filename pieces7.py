"""Batch 7: the Aventine's trades, the Campus Martius, the great baths, bad news, a hall with an echo, the open shore, the auction."""
from band import *
CH={'Gm':(43,'G3 Bb3 D4'),'Bb':(46,'Bb3 D4 F4'),'F':(41,'A3 C4 F4'),'Cm':(36,'G3 C4 Eb4'),'Dm':(38,'A3 D4 F4'),'C':(36,'G3 C4 E4'),'D':(38,'D3 A3 D4 F#4'),'A':(45,'A3 C#4 E4'),'E':(40,'E3 B3 E4 G#4'),'Am':(45,'A3 C4 E4'),'G':(43,'G3 B3 D4')}
def R(seed,rt,pre,e,br,low): return lambda:room(np.random.default_rng(seed),rt,pre,e,br,low)
# ---- TWELVE TRADES AND A HILL: everybody hammers for himself until, for about ten seconds, it is music. Nobody notices
AV=parse('G4:1.5 F4:.5 D4:1 r:1|Bb3:.5 C4:.5 D4:1 F4:2|G4:1.5 A4:.5 Bb4:1 G4:1|F4:1 D4:1 C4:2|Eb4:1.5 D4:.5 C4:1 r:1|D4:.5 F4:.5 C4:1 Bb3:2|A3:1.5 C4:.5 D4:1 F4:1|G4:3 r:1')
AC='Gm Bb Gm F Cm Bb Dm Gm'.split()
def aventine(part):
    nb=20 if part<3 else 5;s=Band(nb,4,116,1000+part,.8,.06);r=s.rng
    smith=lambda b,v=.6:s.ting(b,v,-14,.6,-.5);coop=lambda b,v=.6:s.dr(b,'t',v,2,.5);carp=lambda b,v=.55:s.wd(b,v,-3,.1);full=lambda b,v=.5:s.dr(b,'m',v,-5,-.1);chis=lambda b,v=.4:s.clv(b,v,4,.7)
    J=[(smith,(0,.75,1.5,3)),(coop,(1,1.5,3,3.5)),(carp,(.5,2,2.5,2.75)),(full,(0,1,2,3)),(chis,(.25,1.25,2.25,3.25))]
    if part==3:
        for i in range(2):
            for f,P in J: [f(i*4+p) for p in P]
        smith(8,.8);[f(8+.13*k) for k,(f,_) in enumerate(J)]                        # noon. Tools down
        s.bs(8,43,.7,2);coop(10.6,.3);s.pan(12,79,.3,.5);s.pan(12.5,79,.3,.5);s.pl(15,'G2 D3 G3 Bb3 D4',.5,tau=1.8,down=True)
        return s.out(AM)
    for i in range(nb):
        b=i*4;lock=6<=i<14 if part==1 else i<4 or i>=10
        for j,(f,P) in enumerate(J):
            if part==1 and i<j: continue
            if not lock and i>=6 or part==2 and 4<=i<10: P=[p*(.83+.07*j)+.11*j for p in P if r.random()<.7]     # each in his own time
            elif not lock: P=[p+.09*(j-2) for p in P]
            for p in P: f(b+p,.5 if p else .62)
        if lock:
            c=AC[(i-6)%8 if part==1 else (i if i<4 else i-10)%8];lo,v4=CH[c]
            for p,m,v in((0,lo,.75),(1.5,lo,.5),(2,lo+7 if lo<43 else lo-5,.62),(3.5,lo+2 if c!='Dm' else lo+3,.45)): s.bs(b+p,m,v,.6)
            for p in(1,2.5): s.pl(b+p,V(v4),.42,'kithara',.35,tau=.3,sp=.007,dur=.7)
    if part==1: s.pipe([(b,d*.93,m,.7 if d>=1 else .58) for b,d,m,i,p in s.tune(AV,6)],'clar','voice',-.1,8,double='oboe')
    else:
        for b,d,m,i,p in s.tune(AV,10): s.pl(b,[m,m-12] if d>=1 else [m],.66,tau=.8)
        s.pipe([(b,d*.93,m,.6) for b,d,m,i,p in s.tune(AV[:4],0)],'bsn','voice',.2,10,breathy=False)
        for b,d,m,i,p in s.tune(AV[4:],14): s.pan(b,m+12 if m+12<85 else m,min(d,1)*.8,.42,.6)
    return s.out(AM)
AM=dict(voice=-22,lyre=-22.5,bass=-25,kithara=-28,drum=-25,wood=-26,cymbal=-28,pan=-28)
# ---- LAP OF THE FIELD: open air, one runner. His breath is the drum
CF=parse('C5:3|G4:3|A4:2 Bb4:1|G4:3|E4:2 D4:1|G4:2 C5:1|D5:3|Bb4:3|G4:1 G4:1 C5:1|D5:3|C5:2 A4:1|F4:3|G4:2 A4:1|Bb4:2 G4:1|C5:3|r:3')
CC='C C F C C C Bb Bb Gm Bb F F C Gm C C'.split()
def campus(part):
    nb=32 if part<3 else 8;s=Band(nb,3,152,1010+part,.9,tail=6);r=s.rng
    def step(i,v=1.,slow=0.):
        for p,k,x in((0,'m',.6),(1,'k',.32),(2,'k',.42)): s.dr(i*3+p*(1+slow),k,x*v,-3 if k=='m' else -1)
        if i%2==0: breath(s.tr['pan'],s.t(i*3),.22,r,.03*v,-.1,700,3500)
    if part==3:
        for i in range(4): step(i,1-.18*i)
        s.pipe([(0,1,67,.62),(1,1,67,.62),(2,4,74,.74),(6,2,72,.6),(8,3,67,.55)],'oboe','voice2',.1,12,double='clar');s.bs(12,36,.7,3);s.pl(12,'C3 G3 C4 E4 G4',.6,tau=2.2,sp=.03,down=True)
        for b in(15,17.5,20.5): breath(s.tr['pan'],s.t(b),.5,r,.05,0,500,2600)                                        # hands on knees
        return s.out(CMx)
    for i in range(nb):
        st=part==2 and 18<=i<24                                            # a stitch
        if st: 
            if i%2==0: s.dr(i*3,'m',.4,-4);s.dr(i*3+3.4,'m',.3,-4);breath(s.tr['pan'],s.t(i*3+1),.6,r,.045,0,500,2600)
        else: step(i)
        c=CC[i%16];lo,v4=CH[c]
        if not st: s.bs(i*3,lo if lo<46 else 34,.6,1.6)
        if i>=8 and not st:
            for p,m in zip((0,1,2),V(v4)): s.pl(i*3+p,[m],.42 if p==0 else .32,'kithara',.35,tau=.9)
        if i%4==0: s.bow(i*3,12,[V(v4)[0],V(v4)[1]] if CC[(i+3)%16]==c else [V(v4)[0]],.22,('cello','vla'),att=.8)
    if part==1:
        s.pipe([(b,d*.98,m,.7) for b,d,m,i,p in s.tune(CF,0)],'oboe','voice2',.1,12,double='clar')
        for b,d,m,i,p in s.tune(CF,16): s.pl(b,[m,m-12] if d>1 else [m],.62,tau=1.8)
        for b,m in((69,67),(72,70),(75,65),(84,64),(90,67)): s.pipe([(b,2.8,m,.48)],'clar','voice',-.3,6)
    else:
        for b,d,m,i,p in s.tune(CF,0): s.pl(b,[m,m-12] if d>1 else [m],.62,tau=1.8)
        s.pipe([(b,d*.98,m,.7) for b,d,m,i,p in s.tune(CF[8:],24)],'oboe','voice2',.1,12,double='clar')
        s.blow(48,3,60,.6,('horn',));s.blow(51,3,67,.62,('horn',))
    return s.out(CMx)
CMx=dict(voice2=-20.5,voice=-26,lyre=-22,kithara=-28,bass=-26,bed=-32,drum=-25.5,pan=-33,horns=-27)
# ---- PLENTY OF HOT WATER: acres of marble, an organ in the next room but one, and drips
GO=parse('C5:4|B4:2 D5:2|A4:4|G4:2 B4:2|E5:4|D5:2 B4:2|C5:4|r:4|A4:3 G4:1|C5:2 E5:2|D5:3 B4:1|C5:4')
GB='F|G|F|G|Am|G|F|F|F|C|G|F'.split('|')
def greatbaths(part):
    s=Band(12 if part<3 else 4,4,64,1020+part,1.5,tail=9);r=s.rng
    def drip(b,m,v): s.pl(b,[m],v,'lyre',r.uniform(-.8,.8),tau=.7,dur=2);s.pan(b+.02,m if 69<=m<=84 else 76,.08,v*.6,r.uniform(-.8,.8))
    if part==3:
        s.org(0,8,'F2 F3 C4 A4 C5',.6,'org8',att=.2,rel=.8)
        for b,m in((1,84),(2.5,79),(3.4,81),(5.8,76)): drip(b,m,.42)
        for b in(9,9.5,10): s.cl(b,.5 if b<10 else .7,1,-4,.6)                       # somewhere, a masseur
        drip(12,84,.3);return s.out(GBM,GBW)
    for i,c in enumerate(GB):
        lo,v4=CH[c];b=i*4;hush=i==7;v4=V(v4)
        if not hush: s.org(b,4.1,[lo,lo+12]+v4[:2],.45,'org8',.1,.12,.5)
        s.bow(b,4,[lo],.3,('cb',),att=.8,rel=1.2)
    for b,d,m,i,p in s.tune(GO):
        if part==1: s.org(b,d,[m],.62,'org8',-.25,.06,.25)
        else: s.pipe([(b,d*.98,m,.56)],'clar','voice',.2,8,breathy=p==0)
    P=V('C5 E5 G5 B5 C6 A5 D5')
    for b in np.sort(r.uniform(0,47.5,26 if part==1 else 34)):
        c=GB[int(b//4)];T={'F':'F5 A5 C6 C5','G':'G5 B5 D5 G4','Am':'E5 A5 C5 C6','C':'C5 E5 G5 C6'}[c].split();drip(round(b*4)/4+.02*r.random(),N_(T[int(r.integers(4))]),r.uniform(.24,.46))
    for o,m,d in((29,53,.7),(29.7,53,.7),(30.4,60,1.6)): s.blow(o,d,m,.36,('horn',),pan=.7,att=.08,rel=.6)      # far off, at some other door
    return s.out(GBM if part==1 else GBM|dict(organ=-25,voice=-24.5),GBW)       # in the second pass the organ only holds chords: keep it back
GBM=dict(organ=-21.5,lyre=-25.5,pan=-31,voice=-22,bed=-29,horns=-33,claps=-31);GBW=dict(lyre=.6,organ=.5,voice=.6,pan=.8,horns=2.,claps=1.)
# ---- BAD NEWS: one long thought, held by two low strings
BN=parse('G3:3 A3:1|Bb3:4|A3:2 F3:2|G3:4|r:2 D3:2|Eb3:3 D3:1|Bb2:4|C3:2 D3:1 F3:1|G3:4|r:4')
BL=[(0,8,'G2'),(8,4,'F2'),(12,4,'Eb2'),(17,3,'Bb2'),(20,4,'C2'),(24,4,'G2'),(28,4,'Ab2'),(32,7,'Eb2')]
def badnews(part):
    s=Band(10 if part<3 else 4,4,56,1030+part,1.,tail=9,warp=lambda b:.12*np.sin(b*np.pi/10))
    ks='cello'
    if part==3:
        s.bow(0,3,'G3',.6,k='strings',att=.2,rel=.6);s.bow(3,1,'A3',.5,k='strings',att=.1,rel=.3);s.bow(4,6,'Bb3',.6,k='strings',att=.12,rel=2,swell=.3);s.bow(0,10,'Eb2',.45,('cb',),att=.6,rel=2)
        return s.out(BM_,BW_)
    for b,d,m in(BL if part==2 else BL[3:]): s.bow(b,d,m,.46,('cb','cello'),'bed',.6,1.2,swell=.2)
    for b,d,m,i,p in s.tune(BN):
        if part==1: s.bow(b,d,[m],.66 if d>1 else .52,(ks,),'strings',.12,.45,.06,swell=.3)
        elif i<5: s.pipe([(b,d*.97,m,.5)],'clar','voice',0,6,breathy=p==0)
        else: s.bow(b,d,[m+12],.5,('vla',),'strings',.15,.5,.06,swell=.3)
    if part==2: s.dr(37,'m',.3,-8);s.dr(38.6,'m',.26,-8)
    return s.out(BM_,BW_)
BM_=dict(strings=-20.5,bed=-25.5,voice=-21.5,drum=-34);BW_=dict(strings=.6,bed=.4,voice=.6)
# ---- MIND THE ECHO: a large hall. He tries a phrase, the hall repeats it. He tries a cough. The hall repeats that too
EC=[('A4 C5 E5','Am',(0,.5,1)),('D5 B4 G4','G',(0,.25,1)),('A4 D5 F#5','D',(0,.25,.5)),('G5 C5 E5','C',(0,.67,1)),('B4 D5 G4 A4','G',(0,.25,.75,1.25)),('A4 E5','Am',(0,1)),(None,None,None),('C5 B4 A4','Am',(0,.33,.67))]
def echo(part):
    s=Band(16 if part<3 else 5,4,92,1040+part,1.4,tail=6);r=s.rng
    def say(b,ms,v=.7,k='clar',n=4,on=(0,.5,1)):
        for q in range(n):
            for j,m in enumerate(ms): s.pipe([(b+q*1.75+on[j],(on[j+1]-on[j])*.85 if j<len(ms)-1 else .6,m,v*[1,.55,.33,.2][q])],k,'voice' if q==0 else 'voice2',[-.1,.7,-.7,.4][q],0,g=[1,.7,.5,.35][q],tongue='all',breathy=False)
    def cough(b):
        for q in range(4):
            for j,p in enumerate((-10,-13)): s.wd(b+q*1.75+j*.3,.6*[1,.6,.38,.22][q],p,[-.1,.7,-.7,.4][q])
    if part==3:
        say(0,V('A4 C5 E5'),.7);s.pan(9,'E5',.3,.5,.7);s.pan(9.5,'C5',.3,.5,.7);s.pan(10,'A4',.6,.5,.7)            # that wasn't him
        for q in range(7): s.dr(12+q*.33,'k',.5-.05*q,-2,-.1-.12*q)
        return s.out(EM_,EW_)
    for k,(ms,c,on) in enumerate(EC if part==1 else [EC[j] for j in(3,0,6,2,5,1,4,7)]):
        b=k*8
        if ms is None: cough(b+1);continue
        say(b,V(ms),.72,'clar' if part==1 else 'bsn' if False else 'oboe' if k%3==1 else 'clar',on=on)
        lo,v4=CH[c];s.bow(b,8,[lo if lo<44 else lo-12],.32,('cb',),att=1.,rel=1.5);s.bow(b+3,5,V(v4)[:2],.22,('cello',),att=1.2,rel=1.4)
        if part==2: s.pl(b+4,[V(v4)[0]],.34,tau=2)
    return s.out(EM_,EW_)
EM_=dict(voice=-20.5,voice2=-26,bed=-29,wood=-25,lyre=-27,pan=-26,drum=-28);EW_=dict(voice=.5,voice2=.9,wood=.8)
# ---- BOAT WITHOUT A CAPTAIN: shore, swell, nobody aboard. No drum anywhere
SW=parse('F#4:6|E4:3 D4:3|A4:6|G#4:3 E4:3|B4:4 G#4:2|F#4:6|E4:3 C#4:3|D4:6|A4:6|C#5:3 E5:3|B4:6|A4:3 F#4:3|E4:6|F#4:3 D4:3|C#4:3 E4:3|D4:6')
SWC='D D D E E D A D D A E D A D A D'.split()
def shore(part):
    s=Band(16 if part<3 else 4,6,138,1050+part,1.2,tail=8,warp=lambda b:.16*np.sin(b*np.pi/12));r=s.rng
    def gull(b,pan=.6):
        for q,m in enumerate((83,81,79)[:int(r.integers(1,4))]): note(s.tr['pan'],'oc',s.t(b+q*1.2),.34,m,.34-.05*q,r,pan,.05,.16,.02,-1.4,0,0,'pan')
    if part==3:
        for q,m in enumerate(V('D3 A3 D4 F#4 A4 D5')): s.pl(q,[m],.5-.03*q,tau=2.4)
        s.bow(0,12,'D2 A3',.35,('cb','cello'),att=1,rel=3);gull(8);gull(14,-.6);s.wd(17,.34,-14,.4);s.wd(18.4,.24,-15,.4)          # it bumps the jetty, and is off again
        return s.out(SHm,SHw)
    for i,c in enumerate(SWC):
        lo,v4=CH[c];v4=V(v4);b=i*6;w=[lo if lo>=40 else lo+12]+v4[-3:]+[v4[-1]+12 if v4[-1]+12<80 else v4[-2]+12]
        for q,m in enumerate(w if i%2==0 else w[:4]): s.pl(b+q*(.8+.05*q),[m],.5-.05*q if i%2==0 else .38-.04*q,'kithara',-.3+.15*q,tau=2.2,dur=4)
        s.bow(b,6,[lo],.4,('cb',),att=1.1,rel=1.6,swell=.4)
    for b,d,m,i,p in s.tune(SW):
        if part==1: s.bow(b,d,[m],.5,('vla',) if i>=8 else ('cello',),'strings',.3,.8,.05,swell=.3,pan=.1)
        elif 4<=i<14: s.pipe([(b,d*.96,m,.5)],'clar','voice',.15,9,breathy=p==0)
    for b in((20,58,82) if part==1 else (4,33,88)): gull(b,.7 if b%2 else -.6)
    return s.out(SHm,SHw)
SHm=dict(strings=-22,voice=-21.5,kithara=-22.5,bed=-29,pan=-31,wood=-33,lyre=-23);SHw=dict(strings=.6,kithara=.5,voice=.5,pan=1.)
# ---- GOING, GOING: an auction. He talks on one note; every bid is one step higher; the hammer says short short LONG
def auction(part):
    nb=16 if part<3 else 4;s=Band(nb,4,140,1060+part,.7,.08);r=s.rng
    def talk(b,m,n=6,v=.62):
        for q in range(n): s.pipe([(b+q*.5,.3 if q%3 else .42,m+(2 if q==n-2 else 0),v+(.12 if q%3==0 else 0))],'bsn','voice',-.2,0,tongue='all',breathy=False)
    def bid(b,k,m,v=.72):
        if k=='pan': s.pan(b,m+12,.35,v,.7);s.pan(b+.5,m+12,.7,v,.7)
        if k=='horn': s.blow(b,.45,m-12,v,('horn','tbn'),pan=-.6);s.blow(b+.5,1.2,m-12,v,('horn','tbn'),pan=-.6)
        if k=='clar': s.pipe([(b,.4,m,v-.15),(b+.5,.9,m,v-.12)],'clar','voice2',.4,10,tongue='all')
    def hammer(b,v=.7): s.wd(b,v,-12,.0);s.wd(b+.5,v,-12,.0);s.wd(b+1,v*1.2,-15,.0);s.dr(b+1,'t',.6,-4,0)
    SC=[60,62,64,65,67,69,70,72]
    if part==3:
        talk(0,65,5);bid(3,'clar',72,.6);hammer(5.5,.8);s.bs(6.5,41,.8,2);s.pl(6.5,'F2 C3 F3 A3 C4 F4',.75,tau=1.8,down=True)
        s.pipe([(10,.4,60,.5),(10.5,.4,60,.5),(11,1.2,58,.5)],'clar','voice2',.4,14,tongue='all');return s.out(AUM)                      # and what, exactly, has he bought?
    who=['pan','clar','horn','pan','horn','clar','pan','horn'] if part==1 else ['horn','horn','pan','clar','pan','horn','clar','pan']
    L='F Bb C F C F Bb F'.split() # ground under each bid
    G={60:'C',62:'Bb',64:'C',65:'F',67:'C',69:'F',70:'Bb',72:'F'}
    for k in range(8):
        b=k*8;m=SC[k] if part==1 else SC[7-k];c=G[m];lo,v4=CH[c];lo=lo if lo<46 else 34
        for q in range(4):
            s.bs(b+2*q,lo if q%2==0 else lo+7 if lo<41 else lo-5,.68 if q%2==0 else .5,.6);s.pl(b+2*q+1,V(v4),.4+.02*k,'kithara',.3,tau=.25,sp=.006,dur=.6)
            s.dr(b+2*q,'m',.5,-1);s.dr(b+2*q+1,'k',.42)
        talk(b,{'C':55,'Bb':53,'F':53}[c],6 if k<6 else 5);bid(b+3.5,who[k],m)
        if k not in(3,7): talk(b+5.5,{'C':55,'Bb':53,'F':53}[c],4,.56)
        else: hammer(b+6,.6);                                                       # going... no, another hand
        if k==5: s.whack(b+7.5,.35,-2,-.6)
    return s.out(AUM)
AUM=dict(voice=-21.5,voice2=-22.5,pan=-23,horns=-22.5,bass=-25.5,kithara=-28,drum=-28,wood=-26,lyre=-24)
PIECES=dict(aventine=(aventine,R(71,.7,.014,[(17,.35,-.6),(30,.28,.7),(49,.2,-.1)],6500,.8),'Twelve Trades and a Hill'),
 campus=(campus,R(72,.9,.03,[(61,.12,-.7)],6000,.5),'Lap of the Field'),
 greatbaths=(greatbaths,R(73,4.2,.04,[(47,.3,-.8),(79,.26,.8),(121,.2,-.3),(170,.14,.5)],5000,.6),'Plenty of Hot Water',dict(lufs=-19)),
 badnews=(badnews,R(74,2.2,.03,[(43,.18,-.6),(71,.14,.7)],4500,.7),'Bad News',dict(lufs=-20)),
 echo=(echo,R(75,3.4,.05,[(83,.3,-.8),(141,.24,.8)],5500,.5),'Mind the Echo',dict(lufs=-19)),
 shore=(shore,R(76,1.8,.04,[(71,.1,-.7)],5000,.5),'Boat Without a Captain',dict(lufs=-19)),
 auction=(auction,R(77,.6,.012,[(15,.35,-.5),(27,.28,.7)],7000,.8),'Going, Going'))
