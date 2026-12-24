"""Batch 4: title and loading, Velabrum, Subura, night, tavern, Cacus."""
from band import *
from theme import A,B
CH={'D':(38,'D3 A3 D4 F4'),'Dm':(38,'D3 A3 D4 F4'),'F':(41,'F3 C4 F4 A4'),'C':(36,'G3 C4 E4 G4'),'G':(43,'G3 B3 D4 G4'),'Am':(45,'A3 C4 E4 A4'),'Em':(40,'E3 B3 E4 G4'),'DD':(38,'D3 A3 D4 F#4')}
# ---- ALL ROADS: the theme with its good cloak on. Every fourth bar is a front door: it can begin at any of them.
T_CH='D|D|C,G|Am|D|F,C|D|Am|G|F,C|F,Am|D|F|C,F|C|Am|F|G,D|F,G|Am|D|F,C|G|C,D'.split('|')
def title(part):
    if part==3: # the last door
        s=Band(5,4,72,703,tail=7);
        for b,d,big in((0,.5,0),(.5,.5,0),(1,2.6,0),(4,.5,0),(4.5,.5,0),(5,9,1)):
            for lo in(('D3','A3') if not big else ('D3','A3','D4')): s.blow(b,d,lo,.9,scoop=.2)
            s.org(b,d,'D4 A4 D5' if not big else 'D3 A3 D4 F#4 A4 D5',.7);s.bow(b,d,'D3 A3' if not big else 'D3 A3 D4 F#4',.8,('cello','vla'),early=.05,att=.05)
            s.pl(b,'D3 A3 D4 A4' if not big else 'D2 A2 D3 A3 D4 F#4 A4 D5',.85,dur=5,tau=2.4,sp=.03,down=True);s.bs(b,'D2',.8,2);s.boom(b,.9);s.dr(b,'t',.8)
            s.pipe([(b,d,'D5' if d<1 else 'A4' if not big else 'A5',.75)],double='clar')
        s.crash(5,.85);s.ting(5,.6)
        for i,m in enumerate(('A5','F#5','G5','E5','F#5','D5')): s.pl(8+i*.5,m,.5-.03*i,tau=1.6)
        s.pan(13,'D5',.2,.5);s.pan(13.5,'D5',.2,.46);s.pan(14,'A5',.8,.5)
        return s.out(TM_)
    s=Band(24,4,76,700+part,tail=6);r=s.rng
    for i,c in enumerate(T_CH):
        c=c.split(',');ph=i//4;L=4/len(c)
        for j,x in enumerate(c):
            b=i*4+j*L
            if i==23: b=92+j;L=1+2*j
            lo,v4=CH[x];v4=V(v4);s.bs(b,lo,.7,2);loud=(.62,.5,.6,.62,.8,.86)[ph]
            s.pl(b,[lo+12]+v4,loud*.85,'kithara',.3,tau=1.8,sp=.03,down=True,dur=4)
            if L==4: s.pl(b+2,v4[1:],loud*.6,'kithara',.3,tau=1.4,sp=.022)
            s.bow(b,L,[lo+12 if lo+12<50 else lo]+v4[:2],.4+.3*loud,('cello','cello','vla'))
        # a processional: long steps, not a march
        s.boom(i*4,(.75,.4,.6,.55,.85,.95)[ph]);
        if ph not in(1,): 
            for p,k,v in((0,'d',.6),(1.5,'d',.36),(2,'d',.5),(3,'k',.4),(3.5,'k',.3)): s.dr(i*4+p,k,v*(1 if ph>3 else .8),-1)
        if ph>=4:
            for p in(1,3): s.dr(i*4+p,'t',.5,-2)
            for p in(0,.5,1): s.dr(i*4+p,'o',.45)
        if i%4==3:
            for q in range(6): s.dr(i*4+2.5+q*.25,'t',.25+.08*q*(1 if ph in(0,2,3,4) else .5),-1)
        if i%4==0: s.ting(i*4,.45)
    for b,v in((0,.7),(48,.6),(64,.75),(80,.9)): s.crash(b,v)
    kn=lambda b,a,c,v:[s.blow(b,.5,a,v),s.blow(b+.5,.5,a,v),s.blow(b+1,2.7,c,min(1,v*1.08),swell=.1)]
    kn(0,'D3','A3',.85);kn(8,'A3','D4',.85);kn(80,'D3','A3',.95);s.blow(80,.5,'A3',.8);s.blow(80.5,.5,'A3',.8);s.blow(81,2.7,'D4',.9);kn(64,'A3','A3',.7);s.blow(92,1,'A3',.8);s.blow(93,3,'D4',.95);s.blow(93,3,'D3',.9)
    fall=[(5,'D5'),(5.5,'A4'),(6,'C5'),(6.5,'G4'),(7,'A4'),(7.5,'E4'),(12,'A4'),(12.5,'C5'),(13,'E5'),(13.5,'D5'),(14,'E5'),(14.5,'G5'),(15,'A5')]
    for b,m in fall: s.pl(b,[N_(m)-12,m],.55,tau=1.6)
    E=[A[0],[(.5,'F4'),(.5,'A4'),(.5,'G4'),(.5,'E4'),(2,'C4')],[(.5,'D4'),(.5,'D4'),(1.5,'B4'),(.5,'A4'),(1,'G4')],[(1,'E4'),(3,'D4')]]
    for bars,st,lead in((A[:4],4,1),(A[4:7]+[[(.5,'D4'),(.5,'D4'),(3,'D4')]],8,2),(B[:3]+[[(4,'E4')]],12,3),(B[4:7]+[[(4,'A4')]],16,4),(E,20,5)):
        ev=s.tune(bars,st);up=12 if lead in(4,5) else 0
        for b,d,m,i,p in ev:
            v=.78 if p in(0,1) or d>=1.5 else .64
            if lead in(1,2,5): s.pl(b,[m,m+12],v,tau=1.6)
            if lead>=2: s.bow(b,d,[m],.62+.05*lead,('cello',),'strings',.05,.18,.04) if lead in(2,) else s.bow(b,d,[m,m+12],.68+.05*lead,('cello','vla'),'strings',.06,.2,.04)
            if lead==1: note(s.tr['voice'],'clar',s.t(b),d*s.u*.96,m-12,.6,r,.05,.03,.12,.04,.1,8,.1,'voice')
            if lead in(4,5): s.org(b,d,[m,m+12],.7)
        if lead>=2: s.pipe([(b,d,m,.62+.05*lead) for b,d,m,i,p in ev],double='clar')
        if lead>=4: s.pipe([(b,d,m+12,.6) for b,d,m,i,p in ev if m+12<87],pan=.35,g=.6)
    for b,m in((23,'A5'),(23.5,'D6'),(39,'E5'),(39.5,'A5')): s.pan(b,N_(m) if N_(m)<85 else N_(m)-12,.3,.5)
    return s.out(TM_)
TM_=dict(lyre=-22.5,kithara=-25,voice=-25,voice2=-24,horns=-21.5,organ=-26,bass=-28,bed=-28,strings=-23.5,drum=-25.5,low=-25,cymbal=-29,pan=-28)
# ---- MIND THE CART: six pipers own one note each. 2+2+2+3, a cart with one square wheel
HK=dict(f=71,a=74,b=76,c=79,d=81,e=83);HP=dict(f=-.8,a=-.45,b=-.1,c=.2,d=.55,e=.85)
PT={1:'c.a.c.edc',2:'d.b.d.cba',3:'ca.ac.e.d',4:'b.f.a.c..',5:'e.e.d.cab',6:'c..a..fab',7:'a.f.a.bcd',0:'.........'}
PB={1:'G',2:'Am',3:'C',4:'Em',5:'G',6:'Em',7:'G',0:'G'}
def velabrum(part):
    order={1:[1,1,2,4,3,3,2,4,6,6,0,5,1,1,2,4,3,5,2,7],2:[7,6,7,6,2,4,2,5,1,3,1,3,0,0,5,5,1,1,2,7],3:[1,5,0,0]}[part]
    s=Band(len(order),9,264,710+part,.8);A1='c'
    for i,k in enumerate(order):
        b=i*9;lo=CH[PB[k]][0]
        for p,x in enumerate(PT[k]):
            if x!='.': s.pan(b+p,HK[x],.62 if p<6 else .75,.72 if p in(0,2,4,6) else .55,HP[x])
        if part==3 and i>=2: continue
        if k: 
            for p,m in((0,lo),(4,lo),(6,lo+7 if lo<43 else lo-5)): s.bs(b+p,m,.66 if p!=4 else .5)
            v4=V(CH[PB[k]][1])
            for p in(2,4,7,8) if i%2 else (2,4,7): s.pl(b+p,v4[1:3],.42,'kithara',-.3,tau=.35,sp=.006,dur=.8)
            for p,q,v in((0,'d',.75),(2,'k',.4),(4,'d',.5),(6,'d',.75),(7,'k',.3),(8,'k',.45)): s.dr(b+p,q,v,1)
            if i%2: s.wd(b+6.5,.4,-10,.4)
        elif part!=3: # the jam. Two carts, one lane, everybody has a view
            for j,(p,m,iv) in enumerate(((.5,62,.7),(2,60,.7),(4,65,.8),(5,64,.75),(6,65,.85),(7,62,.8))): s.pipe([(b+p,.8,m-(12 if j%2 else 0),iv)],'bsn' if j%2 else 'clar','voice',-.4 if j%2 else .4,0,tongue='all')
            s.boom(b,.6);s.whack(b+8,.5,-4)
    # the drover: two notes, always the same, always too late
    for i in((3,7,15) if part==1 else (5,11,17) if part==2 else ()): s.pipe([(i*9+6,1,67,.8),(i*9+7,2.4,62,.75)],'bsn','voice',-.45,0,tongue='all')
    if part==3:
        for p,m,x in((20,67,1),(21,62,2.4)): s.pipe([(p,x,m,.8)],'bsn','voice',-.45,0)
        for x in 'cade': pass
        for q,x in enumerate('fabcde'): s.pan(27+q*.35,HK[x],.3,.6,HP[x])
        s.bs(30,43,.8,2);s.dr(30,'d',.85);s.pl(30,'G3 B3 D4 G4 B4 G5',.7,tau=1.6,down=True);s.whack(33,.6)
    return s.out(dict(pan=-20.5,voice=-22.5,bass=-26.5,kithara=-28.5,drum=-26,wood=-32,low=-28,lyre=-24),dict(pan=.25))
# ---- FOURTH FLOOR, NO STAIRS: four floors, four jobs, none of them in the same metre
def subura(part):
    nb={1:20,2:20,3:5}[part];s=Band(nb,4,116,720+part,.7,.1);r=s.rng
    R=[[(0,45),(1,52),(1.5,50),(2.5,48),(3,50),(3.5,43)],[(0,43),(1,43),(1.5,47),(2.5,50),(3.5,43)],[(0,45),(1,52),(1.5,50),(2.5,48),(3,43),(3.5,45)],[(0,50),(1,48),(2,45),(3,40),(3.5,43)]]
    for i in range(nb):
        b=i*4;empty=part==1 and i in(8,9) or part==2 and i in(0,1) or part==3 and i>=2
        if not empty:
            for p,m in R[i%4]:
                s.bs(b+p,m,.78 if p in(0,1) else .62,.6)
                if i%8>=4 or part==2: s.pl(b+p,[m+12],.4,'kithara',-.35,tau=.2,dur=.5)
        if part==3 and i>=2: continue
        for p,k,v in((0,'m',.7),(2.5,'m',.5),(1,'k',.5),(3,'k',.55),(3.75,'k',.3)): s.dr(b+p,k,v,-2)
    L=nb*4 if part<3 else 8
    # second floor: pots on a line, every third half-beat, tuned by accident
    for j,b in enumerate(np.arange(4 if part==1 else 0,L,.75)):
        if (int(b)//16)%2==(0 if part==1 else 1) or part==3: s.clv(b,.5+.2*(j%3==0),[-9,-5,-12,-7][j%4],.55)
    # third floor: beating a rug, every five beats, whatever anyone else is doing
    for b in np.arange(3,L,5): s.whack(b,.62,-5,-.55)
    # a carpenter, politely off the beat
    for b in np.arange(16 if part==1 else 8,L,8):
        for q in(0,.5,1,1.5,2): s.wd(b+q+.25,.4+.05*q,-5,.1)
    # the top window: a name, called down four floors. Somebody below pretends not to hear
    call=lambda b,hi,v=.8:s.pipe([(b,.45,hi,v),(b+.5,1.3,hi-4 if hi==76 else hi-3,v*.9)],'oboe','voice2',.4,8,tongue={1})
    ans=lambda b,v=.6:s.pipe([(b,.4,55,v),(b+.5,.4,52,v),(b+1,.9,57,v)],'bsn','voice',-.4,0,tongue='all')
    for b in((8,40,43,64) if part==1 else (4,24,28,56,59) if part==2 else (8,)): call(b+1,76 if b not in(43,59) else 79)
    for b in((45.5,66.5) if part==1 else (30.5,61.5) if part==2 else ()): ans(b)
    if part!=3: # washing-line tune, thumbed on two strings
        for k0 in((24,56) if part==1 else (40,)):
            for o,m in((0,64),(.5,67),(1,69),(2,67),(2.5,64),(3.5,62),(4,60),(5,62),(5.5,64),(6,57),(8,64),(8.5,67),(9,72),(10,69),(10.5,67),(11.5,69),(12,64),(13,62),(13.5,59),(14,57)): s.pl(k0+o,[m],.62,'lyre',.15,tau=.5,dur=1.2)
    else: call(12,79,.9);ans(14.5,.7);s.whack(17.4,.9,-6);s.bs(17.5,45,.8,2)
    return s.out(dict(bass=-24,kithara=-26,drum=-25.5,wood=-25,voice=-24,voice2=-23.5,lyre=-23.5),dict(bass=.1,wood=.45,voice2=.6))
# ---- THE BAKER IS UP: one lyre, one lit window
NT=parse('r:1 E5:1 C5:1|B4:2 r:1|r:1 D5:1 B4:1|A4:3|r:1 G4:1 C5:1|F5:2 C5:1|D5:2 B4:1|E5:3|r:1 A5:1 G5:1|E5:2 r:1|C5:1 D5:1 E5:1|B4:3|r:1 C5:1 A4:1|G4:2 B4:1|A4:3|r:3')
NC='Am Em G Am C F G Am F Am F Em F G Am Am'.split()
def night(part):
    s=Band(16 if part<3 else 5,3,58,730+part,1.,tail=8,warp=lambda b:.07*np.sin(b*np.pi/6))
    if part==3:
        for b,m,v in((0,45,.5),(0,57,.4),(1,76,.5),(2,72,.42),(3,71,.44),(5,69,.4),(6,53,.4),(7,69,.38),(8,72,.36),(9,45,.45),(9,64,.36),(10.2,81,.3)): s.pl(b,[m],v,tau=2.6,dur=6)
        for b,v in((12,.34),(12.5,.34),(13,.5)): s.dr(b,'m',v,-6)
        return s.out(NM,NW)
    for i,c in enumerate(NC):
        lo,v4=CH[c];v4=V(v4);b=i*3
        s.pl(b,[lo if lo>40 else lo+12],.46,'kithara',.15,tau=2.4,dur=5)
        if i%4!=3: s.pl(b+(1.5 if part==1 else 2),[v4[1]],.28,'kithara',.15,tau=2,dur=4)
    for b,d,m,i,p in s.tune(NT):
        if part==2: # the second time he only remembers half, an octave down, and leaves the rest to the dark
            if i in(2,3,6,9,10,13): continue
            m-=12
        s.pl(b,[m],(.5 if d>1 else .42)+.05*np.sin(i/16*np.pi),tau=2.6,dur=6)
        if d>=3 and part==1: s.pl(b+1.5,[m+12],.2,tau=1.5,dur=4)
    for k in((9,33) if part==1 else (6,18,42)): # the dough: two little ones and a big one
        for o,v in((0,.36),(.5,.38),(1,.55)): s.dr(k+o,'m',v,-6)
    if part==2:
        for b,m in((25,76),(28,72)): s.pan(b,m,1.2,.22,.7)
    return s.out(NM,NW)
NM=dict(lyre=-20.5,kithara=-24.5,drum=-30,pan=-33);NW=dict(lyre=.6,kithara=.5,drum=.6,pan=1.2)
# ---- FISH STEW AGAIN: a song everyone knows until the second verse
DK=parse('E4:2 C4:1 C4:2 D4:1|A3:2 C4:1 A3:3|E4:2 C4:1 C4:2 E4:1|F4:1 E4:1 C4:1 D4:3|G4:3 E4:2 C4:1|F4:2 D4:1 B3:3|C4:1 B3:1 A3:1 G3:2 F3:1|G3:2 B3:1 C4:3')
DV=parse('A3:2 A3:1 C4:2 A3:1|E4:3 r:3|A3:2 A3:1 C4:2 A3:1|r:6|D4:2 D4:1 F4:2 D4:1|G4:6|r:6|G4:1 F4:1 E4:1 D4:3')
DC='C F C G C G F C|Am C Am Am Dm G G G'.split('|')
def tavern(part):
    form={1:[0,1,0,2],2:[1,0,1,0],3:[3]}[part];nb=len(form)*8 if part<3 else 8;s=Band(nb,6,318,740+part,.8,tail=4)
    q=[]
    for k,f in enumerate(form):
        bars=[DK,DV,DK,DK][f];ch=[DC[0],DC[1],DC[0],DC[0]][f].split();o=k*48;loud=k%2==0 or part==2
        for i,c in enumerate(ch):
            b=o+i*6;lo,v4=CH[c];v4=V(v4);stop=f==1 and i in(3,)
            if stop: s.wd(b+3,.3,-12);s.wd(b+3.7,.35,-12);continue          # a cough
            if f==3 and i==7: continue
            s.bs(b,lo,.7);s.bs(b+3,lo+7 if lo<43 else lo-5,.55)
            for p in(2,5): s.pl(b+p,v4[:3],.5,'kithara',.3,tau=.5,sp=.012,dur=1)
            for p,v in((0,.6),(3,.75)): s.dr(b+p,'m',v,-4)                   # fists on the table
            if f in(0,2,3): s.cl(b+3,.6,3 if k else 2);s.wd(b+5,.42,-7,.4)
        for b,d,m,i,p in s.tune(bars,k*8):
            if f==3 and i==7: continue
            wob=s.rng.normal(0,.05);v=.8 if p in(0,3) else .66
            q.append((b+wob,d*.93,m,v,f,i))
    s.pipe([x[:4] for x in q],'bsn','voice',-.25,26,double=None)
    s.pipe([(b+.09,d,m+(0 if (i+f)%5 else 0),v*.85) for b,d,m,v,f,i in q if f in(0,2,3)],'clar','voice',.3,20,g=.7)           # his friend, a moment behind
    s.pipe([(b+.04,d,m+(5 if m%12==7 else 4 if m%12 in(0,5) else 3),v*.75) for b,d,m,v,f,i in q if f==2 or part==2 and f==0],'oboe','voice2',.5,18)     # a third above, uninvited
    if part==1: # the held G: everyone waits for the word. Nobody has it
        for b,m,d in((48+36+1,55,4),(48+36+3,59,3)): s.pipe([(b,d,m,.5)],'clar','voice',.4,15)
    for k,f in enumerate(form):
        if f==1: s.pan(k*48+21,79,.4,.5);s.pan(k*48+22,76,.6,.45)
    if part==3:
        for b,m in((42,55),(44,59)): s.pipe([(b,1.8,m,.7)],'bsn','voice',-.25,20)
        for m,k,pn in((48,'bsn',-.3),(55,'clar',.3),(64,'clar',.1)): s.pipe([(47.4,7,m,.75)],k,'voice',pn,30)
        s.pl(47.5,'C2 G2 C3 E3 G3 C4 E4',.7,tau=2,down=True,dur=4);s.dr(47.5,'d',.8,-3);s.cl(47.6,.6,6)
        s.whack(57,.75,-9,.3);s.dr(57.1,'d',.6,-4)                             # and off the bench
    return s.out(dict(voice=-20,voice2=-26,kithara=-26,bass=-26.5,drum=-25,claps=-29,wood=-32,pan=-29,lyre=-24),dict(voice=.35))
# ---- WHAT THE HILL ATE: Cacus. His own tune, three floors of it, C sharp with the crushed second
CT=parse('C#3:3 D3:1|C#3:2 G#2:2|C#3:3 E3:1|D3:4|F#3:3 E3:1|D3:2 A2:2|C#3:1 D3:1 E3:1 D3:1|C#3:4')
CB=[37,37,37,38,42,38,33,37]
CM=dict(horns=-20.5,bass=-24,low=-22.5,drum=-24,strings=-24,bed=-28,organ=-25,voice2=-25,cymbal=-29,wood=-30,claps=-28,voice=-27)
def cacus(layer):
    s=Band(8,4,66,750+layer,1.2,tail=7);r=s.rng
    if layer in(1,4):
        for b,d,m,i,p in s.tune(CT): s.blow(b,d,m,.82 if d>1 else .7,('tbn','horn'),att=.04,scoop=.6,rel=.5,swell=.2);s.blow(b,d,m-12,.7,('tbn',),att=.05,scoop=.8,rel=.5) if m-12>33 else None
        for i,m in enumerate(CB):
            s.bow(i*4,4,[m],.7,('cb',),'bass',.3,.8);s.bow(i*4,4,[m+7 if i!=3 else m+7],.4,('cello',),'bed',.8,.9)
            s.boom(i*4,.95,-3);s.boom(i*4+.35,.55,-3);s.boom(i*4+2,.6,-3)
            if i%2: s.dr(i*4+3,'d',.45,-7);s.dr(i*4+3.5,'d',.5,-7)
        for b in(6,14,22,30): s.pipe([(b,1.8,{6:44,14:50,22:45,30:49}[b],.4)],'bsn','voice',0,0)    # breathing out
    if layer==2:
        for i,m in enumerate(CB):
            up=m+12 if m<40 else m
            for p,o,v in((0,0,.8),(.5,0,.5),(1,1 if m in(37,42) else 2,.6),(1.5,0,.5),(2,7,.75),(2.5,0,.45),(3,1 if m in(37,42) else 2,.6),(3.5,0,.6)): s.spic(i*4+p,up+o,v,.2);s.spic(i*4+p,up+o+12,v*.8,-.3)
            for p,k,v in((0,'t',.8),(1,'k',.4),(1.5,'t',.45),(2,'t',.6),(3,'k',.4),(3.5,'t',.65),(3.75,'t',.5)): s.dr(i*4+p,k,v,-3)
            if i in(3,7): s.org(i*4,3.6,'D3 A3 D4' if i==3 else 'C#3 G#3 C#4',.7);s.crash(i*4,.6)
    if layer==3:
        for i,m in enumerate(CB):
            for p in np.arange(0,4,.25):
                v=.7 if p%1==0 else .45 if p%.5==0 else .3
                if r.random()<.92: s.dr(i*4+p,'o' if p%1 else 't',v,-1)
            for p in(1,3): s.wd(i*4+p,.75,-14,.3);s.ting(i*4+p,.5,-9,1.2)
            up=m+36 if m+36<77 else m+24
            s.org(i*4,1.6,[up-12,up-5,up],.75);s.org(i*4+2,1.6,[up-12 if i==7 else up-11 if m in(37,42) else up-10,up-5,up],.7)
        for b,d,m,i,p in s.tune(CT):
            if i>=4: s.pipe([(b,d,m+24,.85)],'oboe','voice2',.2,14,double='clar')
        for i in(0,2): # and the pipes scream: a semitone, over and over
            s.pipe([(i*4+j*.25,.25,73+(j%2),.8) for j in range(14)],'oboe','voice2',.3,0,tongue=set())
        s.crash(0,.8);s.crash(16,.8)
    if layer==5: # the song's end: the fire goes out
        s=Band(4,4,60,755,1.2,tail=7)
        for b,m,d in((0,49,1),(1,50,1),(2,49,2),(4,44,3.6),(8,37,6)): s.blow(b,d,m,.7-.05*b/2,('tbn','horn'),att=.05,scoop=.8,rel=.8,swell=.2) if m>33 else None
        s.boom(0,.9,-3);s.boom(4,.7,-3);s.boom(8,.85,-4);s.boom(8.6,.5,-4)
        for b,m in((11,74),(11.5,74),(12,81)): s.pan(b,m,.25 if b<12 else .9,.4)       # who is that? Somebody at the door
        return s.out(CM,dict(low=.3,horns=.6))
    return s.out(CM,dict(low=.3,horns=.6))
R=lambda seed,rt,pre,e,br,low:lambda:room(np.random.default_rng(seed),rt,pre,e,br,low)
PIECES=dict(title=(title,R(41,1.9,.03,[(37,.25,-.8),(59,.22,.8),(93,.15,-.3)],7000,.6),'All Roads'),
 velabrum=(velabrum,R(42,.6,.01,[(13,.35,-.7),(22,.3,.8),(37,.2,.2)],7500,.8),'Mind the Cart'),
 subura=(subura,R(43,.9,.012,[(16,.4,-.6),(27,.36,.7),(45,.3,-.2),(71,.2,.5)],6500,.7),'Fourth Floor, No Stairs',dict(v='-v2')),
 night=(night,R(44,2.2,.04,[(58,.16,-.7),(97,.12,.7)],4500,.6),'The Baker Is Up'),
 tavern=(tavern,R(45,.45,.007,[(10,.4,-.6),(16,.36,.7),(24,.28,-.1)],6000,.8),'Fish Stew Again',dict(v='-v2')),
 cacus=(cacus,R(46,2.8,.03,[(44,.3,-.8),(71,.28,.8),(115,.2,-.2)],5000,.7),'What the Hill Ate'))
