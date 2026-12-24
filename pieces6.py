"""Batch 6: the city in flight, the legions, the training yard, the Feud, the Capitol, across the river."""
from band import *
CH={'Dm':(38,'D3 A3 D4'),'Bb':(34,'Bb2 F3 D4'),'Gm':(43,'G3 Bb3 D4'),'Cm':(36,'C3 G3 Eb4'),'Fm':(41,'F3 C3 F4'),'G':(43,'G3 B3 D4'),'C':(36,'G3 C4 E4'),'F':(41,'A3 C4 F4'),'D':(38,'D3 A3 D4 F#4'),'A':(45,'A3 C#4 E4'),'E':(40,'E3 B3 E4'),'Bm':(47,'B3 D4 F#4'),'Em':(40,'E3 B3 E4 G4'),'A5':(45,'A2 E3 A3')}
def R(seed,rt,pre,e,br,low): return lambda:room(np.random.default_rng(seed),rt,pre,e,br,low)
# ---- SHUTTERS: he knocks twice and stops, because who would open? One loose board has the street to itself
SH=parse('D3:1 D3:1 r:3|G3:2 F3:1 D3:2|r:5|D3:1 D3:1 r:1 G3:2|Ab3:3 G3:2|F3:1 G3:1 Eb3:3|r:5|C3:2 Eb3:1 G3:2|F3:3 D3:2|D3:1 D3:1 r:3|Eb3:2 C3:3|D3:2 r:3')
SC='Dm Bb Dm Gm Fm Cm Dm Cm Dm Dm Cm Dm'.split()
def shutters(part):
    s=Band(12 if part<3 else 4,5,68,900+part,1.1,tail=8,warp=lambda b:.09*np.sin(b*np.pi/10));r=s.rng
    def board(b,n=3,v=.5):
        t=b
        for k in range(n): s.wd(t,v*(1-.22*k),-11-k,.55);t+=.42+.2*r.random()
    def run(b,l=True): # someone crosses the street fast, and is gone
        for k in range(11): s.dr(b+k*.21,'k',.16+.2*np.sin(np.pi*k/10),-2,(-.9+.18*k)*(1 if l else -1))
    if part==3:
        s.bow(0,1,'D3',.6,k='strings',att=.05,rel=.3);s.bow(1,1,'D3',.55,k='strings',att=.05,rel=.3);board(3,2);board(8,1,.7);s.bow(10,7,'D2 A2',.4,('cb','cello'),att=1.2,rel=2);s.pl(13,'A4',.3,tau=2.5);s.wd(17,.3,-9,-.4)      # a bolt, drawn. Somebody did open
        return s.out(SHM,SHW)
    for i,c in enumerate(SC):
        lo,v4=CH[c];b=i*5;s.bow(b,5,[lo if lo>36 else lo+12],.34,('cb',),att=1.,rel=1.2);s.bow(b,5,V(v4)[1:],.26,('vla',),att=1.4,rel=1.4)
    for b,d,m,i,p in s.tune(SH):
        if part==1: s.bow(b,d,[m],.68 if d>=2 else .56,('cello',),'strings',.09,.3,.03,swell=.25)
        elif i not in(4,5): s.pipe([(b,d*.94,m,.6)],'bsn' if i>=7 else 'clar','voice',-.15,8,tongue='all')
    for b in((3,12,33,48,57.5) if part==1 else (8,20,36,55)): board(b,int(r.integers(2,5)))
    for b in((31,) if part==1 else (12.5,41)): run(b,b<20 or b>40)
    if part==1:
        for b,m in((13.5,74),(14.2,74),(48.5,74),(49.2,74)): s.pl(b,[m],.26,tau=1.6)           # the same knock, three streets away
    else: s.bow(20,5,'G3',.5,('cello',),'strings',.3,.5);s.bow(25,3,'F3',.45,('cello',),'strings',.2,.4);s.bow(28,2,'Eb3',.45,('cello',),'strings',.2,.6)
    return s.out(SHM,SHW)
SHM=dict(strings=-20.5,voice=-21,bed=-28,wood=-27.5,drum=-33,lyre=-31);SHW=dict(wood=.6,strings=.45,lyre=1.,drum=.5)
# ---- THIRTEEN MILES OF DUST: a column comes, passes, is gone. It takes the length of the piece
LG=parse('A2:2 C3:1 D3:1|E3:3 D3:1|C3:2 D3:1 Bb2:1|A2:4|A2:2 C3:1 D3:1|F3:3 E3:1|D3:1 C3:1 Bb2:1 G2:1|A2:4')
LG2=LG[:4]+parse('E3:2 F3:1 G3:1|A3:3 G3:1|F3:1 E3:1 D3:1 Bb2:1|A2:4')
def legions(part):
    nb=24 if part<3 else 5;s=Band(nb,4,116,910+part,1.);r=s.rng
    if part==3:
        for b in range(8):
            for _ in range(4): s.dr(b+r.normal(0,.02),'m',.6,-5,r.uniform(-.6,.6))
        s.boom(8,1.,-3);s.blow(8,1.4,45,.8);s.blow(8,1.4,52,.8)               # halt
        s.dr(11,'m',.45,-4,.5);s.dr(11.6,'m',.3,-4,.5)                            # not you, apparently
        s.blow(14,2.6,57,.42,pan=.4);return s.out(LM)
    def near(b): return np.sin(np.pi*np.clip((b+6)/108,0,1))**1.3
    for b in range(96):
        n=near(b);x=-.85+1.7*b/96
        for _ in range(3+int(4*n)): s.dr(b+r.normal(0,.018+.01*(1-n)),'m',(.24+.5*n)*(1. if b%2==0 else .8),-5,np.clip(x+r.uniform(-.45,.45)*n,-1,1))
        if n>.35:
            for _ in range(2): s.bell(b+.5+r.normal(0,.03),.16+.3*n)
        if n>.6 and b%4==0: s.boom(b,.4+.45*n,-2)
        if part==2 and 30<b<70 and b%2==1: s.dr(b+.27,'k',.4,-3,x+.2)            # there is always one
    for k0,T in(((4,LG),(12,LG2)) if part==1 else ((12,LG2),)):
        for b,d,m,i,p in s.tune(T,k0): 
            v=.42+.4*near(b);s.blow(b,d,m,v,('tbn',),pan=-.5+b/96,att=.03,scoop=.4)
            s.pipe([(b+.02,d*.95,m if m>42 else m+12,v)],'bsn','voice',-.4+b/96,4,breathy=False);
            if near(b)>.85: s.blow(b,d,m+12,v*.9,('horn',),pan=-.3+b/96,att=.02)
    for b,q in((8,.5),(44,.85),(84,.45)) if part==1 else ((20,.6),(28,.7),(84,.4)):
        for o,m,d in((0,64,.9),(1,57,2.8)): s.blow(b+o,d,m,q,('horn','tbn'),pan=-.7+1.4*b/96)
    if part==2: s.pipe([(b,d*.93,m,.5) for b,d,m,i,p in s.tune(LG[:4],4)],'bsn','voice',-.7,6)         # one of them hums it first
    return s.out(LM)
LM=dict(horns=-21,voice=-25,drum=-22,low=-26,sistrum=-31)
# ---- HOLD IT UP PROPERLY: the master shows it once. They all do something else
DRL=[(0,1,2,2.5,3),(0,.5,1,2,3),(0,1.5,2,3,3.5),(0,.5,1,1.5,2,2.5,3)]
def training(part):
    nb=16 if part<3 else 4;s=Band(nb,4,104,920+part,.8,.08);r=s.rng
    def master(b,P,v=.7):
        for p in P: s.clv(b+p,v+.08*(p==0),-4,-.35)
    def boys(b,P,mess):
        for p in P:
            for _ in range(6): s.wd(b+p+abs(r.normal(.02,.03+.05*mess)),.4+.2*r.random(),-6+r.normal(0,2),r.uniform(-.1,.9))
    def says(b,ns,v=.7,k='bsn'):
        for d,m in ns: 
            if m: s.pipe([(b,d*.85,m,v)],k,'voice',-.35,0,tongue='all',breathy=False)
            b+=d
    if part==3:
        master(0,(0,1,2));boys(4,(0,1,2),0);s.boom(6,.7);s.dr(7.4,'k',.5,-6,.7);s.dr(7.7,'k',.3,-6,.7)                    # perfect. Then one falls over
        says(9,((.5,55),(.5,55),(1.4,50)),.6);s.bs(12,43,.8,2);s.blow(12,1.6,55,.6);s.blow(12,1.6,62,.6)
        return s.out(TRM)
    for i in range(nb):
        b=i*4;P=DRL[(i//2+part-1)%4]
        if i%2==0: master(b,P)
        else: boys(b,P,{1:.8,3:.5,5:1.,7:.3,9:.7,11:.4,13:1.,15:.1}[i]*(1 if part==1 else .8));
        lo=43 if i%8<4 or i==15 else 36 if i%8<6 else 38
        for p,m,v in((0,lo,.7),(1.5,lo,.5),(2,lo+7 if lo<43 else lo-5,.6),(3.5,lo+2,.45)): s.bs(b+p,m,v,.6)
        s.dr(b,'d',.6,-1);s.dr(b+2,'d',.45,-1);s.dr(b+1,'k',.4);s.dr(b+3,'k',.45)
        if i%2 and i%4==1: s.whack(b+3.75,.4,-5,.5)
    if part==1:
        says(12+.0,((.5,55),(.5,53),(1,50)));says(28,((.5,60),(.5,59),(.5,57),(.5,55),(1,50),(.8,43)));says(44,((1,62),(.5,59),(.5,55),(1.4,53)))
        for k0 in(56,60):
            for o,m,d in((0,62,.45),(.5,62,.45),(1,59,.45),(1.5,62,.45),(2,55,1.8)): s.blow(k0+o,d,m,.75)
        for b,m,d in((16,62,1),(17,65,.5),(17.5,64,.5),(18,62,1.6),(24,60,1),(25,64,.5),(25.5,62,.5),(26,59,1.6),(32,67,1.5),(33.5,65,.5),(34,62,1.6),(40,64,.5),(40.5,62,.5),(41,60,.5),(41.5,59,.5),(42,57,1.6)): s.pipe([(b,d*.95,m,.62)],'clar','voice2',.2,8,breathy=False)
    else:
        for k0 in(0,32,60):
            for o,m,d in((0,62,.45),(.5,62,.45),(1,59,.45),(1.5,62,.45),(2,55,1.8)): s.blow(k0+o,d,m,.75)
        for k0 in(8,40):
            for o,d,m in((0,.5,67),(.5,.5,65),(1,1,62),(2,.5,64),(2.5,.5,65),(3,1,67),(8,.5,65),(8.5,.5,64),(9,1,60),(10,.5,62),(10.5,.5,59),(11,1,55)): s.pl(k0+o,[m-12,m],.62,tau=.6)
        says(20,((.5,50),(.5,50),(1,55)));says(52,((.5,60),(.5,59),(.5,57),(.5,55),(1,50),(.8,43)))
    return s.out(TRM)
TRM=dict(horns=-22,voice=-22,voice2=-23.5,lyre=-23,bass=-25.5,drum=-27.5,wood=-22.5,low=-27)
# ---- ONE STREET, TWO GANGS: Clodius's tune, high and sneering; Milo's is the same tune upside down, and neither will ever be told
KL=parse('E4:2 F4:1 E4:2 D4:2|B3:3 D4:2 E4:2|G4:2 F4:1 E4:2 F4:2|E4:5 r:2|A4:2 G4:1 F4:2 E4:2|D4:3 F4:2 A4:2|G4:1 F4:1 E4:1 D4:2 C4:2|E4:5 r:2')
MI=parse('E3:2 D3:1 E3:2 F3:2|A3:3 F3:2 E3:2|C3:2 D3:1 E3:2 D3:2|E3:5 r:2|B2:2 C3:1 D3:2 E3:2|F3:3 D3:2 B2:2|C3:1 D3:1 E3:1 F3:2 G3:2|E3:5 r:2')
def feud(part):
    nb=16 if part<3 else 4;s=Band(nb,7,232,930+part,.8);r=s.rng
    def clod(k,bars=KL,at=0,v=.74): s.pipe([(b+at,d*.93,m,v if p==0 or d>2 else v-.12) for b,d,m,i,p in s.tune(bars,k)],'oboe','voice2',-.45,14,double='clar')
    def milo(k,bars=MI,at=0,v=.8):
        for b,d,m,i,p in s.tune(bars,k):
            s.pipe([(b+at,d*.92,m,v if p==0 or d>2 else v-.12)],'bsn','voice',.45,0,breathy=False)
            if m in(52,47): s.blow(b+at,d,m,v,('tbn','horn'),pan=.45,att=.015,scoop=.35)
    def ground(i,side,full=False):
        b=i*7;x,y={4:(45,40),5:(38,45),2:(40,38),6:(43,36),8:(40,38),9:(45,40),13:(38,43),14:(36,43)}.get(i,(40,47)) if part==1 else (40,47)
        for p,m,v in((0,x,.8),(3,x,.55),(5,y,.6)): s.bs(b+p,m,v,.7);s.spic(b+p,m+12,v*.8,-.2*side)
        for p,k,v in((0,'d',.75),(2,'k',.35),(3,'d',.5),(5,'k',.55),(6,'k',.35)): s.dr(b+p,k,v,-1)
        if side<=0 or full: s.cl(b+3,.55,2,0,-.5);s.cl(b+5,.6,2,0,-.5)          # Clodius's side snap their fingers
        if side>=0 or full: s.boom(b,.7);s.dr(b+3,'t',.55,-5,.5);s.dr(b+5,'t',.6,-5,.5)     # Milo's side stamp
    if part==3:
        clod(0,KL[6:8]);milo(0,MI[6:8]);ground(0,0,True)
        for q in range(12): s.dr(14+q*.5,'t',.3+.05*q,-3,r.uniform(-.8,.8))
        for k,m in(('bsn',40),('clar',52)): s.pipe([(21,1.2,m+0 if k=='clar' else m+12,.8)],k,'voice',0,0)
        s.whack(21,.9,-6,0);s.boom(21,.9);s.wd(24.4,.45,-6,-.7);s.wd(25,.4,-9,.7)                       # "the watch!"
        return s.out(FMx)
    for i in range(nb):
        if part==1: ground(i,-1 if i<8 else 1)
        elif i!=8 and i!=9: ground(i,0,True)
    if part==1: clod(0);milo(8)
    else:
        clod(0,KL[:4]);milo(4,MI[:4])
        for q in range(14): s.dr(56+q,'t' if q%3 else 'd',.4+.03*q,-3,r.uniform(-.9,.9));(s.whack(56+q,.5,-4+r.normal(0,2),r.uniform(-.7,.7)) if q in(3,6,10,13) else None)
        clod(10,KL[4:]);milo(10,MI[4:],.0,.72)                                                     # both at once. They are, it turns out, in harmony, mostly
        clod(14,KL[2:4]);milo(14,MI[2:4])
    return s.out(FMx)
FMx=dict(voice2=-21.5,horns=-24,voice=-20.5,bass=-25,strings=-28,drum=-25.5,low=-27,claps=-28,wood=-27)
# ---- GEESE ON DUTY: a view, a wind, a horn on its dignity. And Juno's geese, who have heard something
GS=parse('D4:2 A3:1|D4:1 E4:1 F#4:1|A4:3|r:3|F#4:2 E4:1|D4:1 A3:1 E4:1|D4:3|r:3')
def capitol(part):
    s=Band(24 if part<3 else 6,3,88,940+part,1.,tail=6);r=s.rng
    def honk(b,n,v=.62,pan=.5):
        t=b
        for k in range(n): note(s.tr['voice2'],'oboe',s.t(t),.11,75+r.integers(-1,3)+(0 if k%2 else -4),v*r.uniform(.8,1.1),r,pan+r.uniform(-.35,.35),.006,.05,.02,1.2,0,0,'voice2');t+=[.33,.5,.25,.42][int(r.integers(0,4))]
    if part==3:
        for b,d,m,i,p in s.tune(GS[4:7]): s.blow(b,d,m,.66)
        honk(8,2);honk(10.5,1);s.pan(11.8,'D5',.2,.35);honk(12.6,13,.8);s.dr(13,'k',.4);s.pl(17,'D3 A3 D4 F#4',.4,tau=2)                                 # it was him all along
        return s.out(CPM,CPW)
    H='D D A D D A D A'.split()
    for i in range(24):
        b=i*3;c=H[i%8];lo,v4=CH[c]
        if i%2==0: s.bow(b,6,'E5 B5' if part==1 and 8<=i<16 else 'A4 E5' if (i//2)%2==0 else 'A4 F#5',.24,('vla',),att=1.6,rel=1.8,pan=.1)
        if 8<=i<16 or part==2: 
            for p,m in zip((0,1,2),V(v4)[-3:] if c=='D' else V(v4)): s.pl(b+p,[m],.44 if p==0 else .32,tau=1.6)
        s.bs(b,lo,.5,2)
        if i%4==0: s.dr(b,'d',.42,-4)
    for k0 in((0,16) if part==1 else (8,)):
        for b,d,m,i,p in s.tune(GS,k0): s.blow(b,d,m,.7 if d>1 else .6,('horn',),swell=.1)
    mid=parse('G#4:1 A4:1 B4:1|C#5:2 A4:1|F#4:1 G#4:1 A4:1|E4:3|B4:1 C#5:1 D5:1|C#5:1 A4:2|F#4:1 E4:1 G#4:1|A4:3')
    if part==1: s.pipe([(b,d*.97,m,.6) for b,d,m,i,p in s.tune(mid,8)],'clar','voice',-.2,10)
    else:
        for b,d,m,i,p in s.tune(mid,16): s.pl(b,[m-12,m],.55,tau=1.2)
        for b,d,m,i,p in s.tune(GS[:4],0): s.pl(b,[m,m+12],.5,tau=1.4)
    for b,n in(((9.3,3),(10.9,1),(21.2,5),(47.5,2),(57.2,4),(69.3,7)) if part==1 else ((10,2),(33.3,4),(46,3),(65.4,2),(69.5,5))): honk(b,n)
    return s.out(CPM,CPW)
CPM=dict(horns=-20.5,voice=-22.5,voice2=-26.5,bed=-31,lyre=-26,bass=-29,drum=-32,pan=-30);CPW=dict(horns=.55,voice2=.4)
# ---- LEFT BANK: ten to the bar, a moored boat: three, two, three, two
LB=parse('B3:3 D4:2 F#4:3 E4:2|D4:3 A3:2 B3:5|D4:3 F#4:2 A4:3 E4:2|F#4:7 r:3|G4:3 F#4:2 E4:3 D4:2|E4:3 G4:2 B4:3 A4:2|D4:1 E4:1 D4:1 C#4:2 B3:3 A3:2|B3:7 r:3|F#4:3 A4:2 D5:5|C#5:3 A4:2 E4:5|G4:3 B4:2 A4:3 G4:2|F#4:3 E4:2 D4:5|E4:3 C#4:2 B3:3 A3:2|B3:7 r:3')
LC='Bm Bm D D Em Em A Bm D A Em Bm A Bm'.split()
def leftbank(part):
    s=Band(14 if part<3 else 4,10,212,950+part,.9)
    if part==3:
        for b,d,m,i,p in s.tune(LB[12:14]): s.pl(b,[m],.62,tau=1.3);s.pipe([(b+.05,d*.9,m,.5)],'clar','voice',.25,8)
        for b,v in((20,.5),(23,.42),(26,.36),(28,.3)): s.dr(b,'m',v,-6);s.wd(b+.4,v*.6,-14,.5)
        s.pl(30,'B2 F#3 B3 C#4 F#4',.55,tau=2.4,sp=.05,down=True,dur=5);s.pan(35,'F#5',.6,.35)
        return s.out(LBM)
    for i,c in enumerate(LC):
        lo,v4=CH[c];b=i*10;v4=V({'Em':'E3 B3 E4','D':'D3 F#3 A3'}.get(c,v4));lo=lo if lo<46 else lo-12
        for p,ms,v in((0,[lo+12],.6),(2,[57] if i==6 else v4[1:2],.32),(3,v4[1:],.5),(5,v4[1:],.46),(7,v4[1:2],.28),(8,v4[2:]+v4[1:2],.42)): s.pl(b+p,ms,v*(.85 if part==1 else 1),'kithara',.35,tau=.7,sp=.012,dur=1.5)
        s.bs(b,lo,.62);s.bs(b+5,lo+7 if lo<41 else lo-5 if lo-5>33 else lo,.45)
        for p,k,v in((0,'d',.6),(3,'k',.42),(5,'d',.4),(8,'k',.45),(9,'k',.25)): s.dr(b+p,k,v,-1)
        if i%2: s.wd(b+9.2,.32,-14,.6)                                          # hull against the quay
    for b,d,m,i,p in s.tune(LB):
        up=i in(8,9,10,11)
        if part==1:
            if up: s.pipe([(b,d*.96,m,.62)],'clar','voice',.15,9,breathy=p==0)
            s.pl(b,[m] if not up else [m-12],.66 if d>2 else .55,tau=1.1)
        else:
            if up: s.pl(b,[m,m-12],.64,tau=1.2)
            else: s.pipe([(b,d*.96,m,.62)],'oboe' if m>58 else 'clar','voice',.1,10,double='clar',breathy=p==0)
            if i in(0,2,4): s.pan(b+.0,m+12 if m+12<84 else m,.8*min(d,2),.34,.6)
    return s.out(LBM)
LBM=dict(lyre=-20.5,voice=-22,kithara=-25.5,bass=-26.5,drum=-28,wood=-34,pan=-29)
PIECES=dict(shutters=(shutters,R(61,1.6,.03,[(41,.24,-.8),(67,.2,.8),(109,.14,.1)],5000,.6),'Shutters',dict(lufs=-19)),
 legions=(legions,R(62,1.2,.025,[(38,.2,-.7),(70,.16,.7)],5500,.6),'Thirteen Miles of Dust',dict(lufs=-19.5)),
 training=(training,R(63,.8,.014,[(18,.35,-.5),(33,.28,.7),(56,.2,-.2)],6500,.7),'Hold It Up Properly'),
 feud=(feud,R(64,.55,.009,[(12,.38,-.7),(19,.32,.8),(31,.22,.1)],6500,.8),'One Street, Two Gangs'),
 capitol=(capitol,R(65,1.8,.04,[(63,.14,-.7),(104,.1,.7)],6000,.5),'Geese on Duty'),
 leftbank=(leftbank,R(66,.9,.018,[(27,.25,-.7),(45,.2,.7)],6000,.7),'Left Bank'))
