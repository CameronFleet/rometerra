"""Five short ones that all say the same three notes. quest: a knock and a question. answer: the door opens. letter: the whole tumble in two seconds. win: the horns get their own natural major third, the only one in the score. lose: the pipe tries the knock and sits down."""
from kit import *
S_=('lyre','kithara','panpipes','tibia','horns','organ','bass','drum','low','wood','claps','cymbal')
F=MEM+'Frame Drum';BD=MEM+'Bass Drum 1'
def new(sec,seed): return Sect(int(sec*SR),4),np.random.default_rng(seed)
def fin(s,**kw):
    M=dict(dict(lyre=-20,kithara=-25,panpipes=-24,tibia=-21,horns=-20,organ=-24,bass=-26,drum=-26,low=-26,wood=-27,claps=-26,cymbal=-32),**kw);W=dict(lyre=.22,kithara=.2,panpipes=.4,tibia=.3,horns=.35,organ=.25,bass=.05,drum=.15,low=.1,wood=.3,claps=.4,cymbal=.35)
    return s.mix(M,W,dict(lyre=lambda x:shelf(eq(hp(x,100),380,-2,.8),1800,7),kithara=lambda x:shelf(hp(x,90),1500,7),tibia=lambda x:buzz(eq(hp(x,200),1400,-6,.8)),horns=lambda x:shelf(hp(x,90),1200,5),organ=lambda x:shelf(hp(x,130),1500,3),panpipes=lambda x:hp(x,350),bass=lambda x:eq(x,700,4,.7),claps=lambda x:hp(x,350),wood=lambda x:shelf(x,1500,4)))
ly=dict(model=.8,tau=1.5)
def wood(tr,t,v,rng): hit(tr['wood'],IDI+'Woodblock','wood_click_mp*|wood_click_f_*',t,v,rng,-.2,1.3,-10,.5,6000,'wood',76)
def quest():
    s,rng=new(3,501);tr=s.tracks(*S_)
    for t,v in((0,.6),(.24,.66)): wood(tr,t,v,rng);lyre(tr['lyre'],t+.004,[50,62],v,rng,-.15,tau=.5,model=.8)
    lyre(tr['lyre'],.52,[57,64,69],.78,rng,-.15,spread=.035,down=True,dur=4,**ly)          # not a chord that knows where it is going
    for t,m,d in((1.15,74,.12),(1.37,76,.12),(1.6,81,.55)): syrinx(tr['panpipes'],t,d,m,.55,rng,.4)
    return fin(s)
def answer():
    s,rng=new(3.5,502);tr=s.tracks(*S_)
    for t,v in((0,.62),(.24,.68)): lyre(tr['lyre'],t,[57,69],v,rng,-.15,tau=.5,model=.8)
    lyre(tr['lyre'],.52,[50,57,62,69,74],.82,rng,-.15,spread=.03,down=True,dur=5,model=.8,tau=2.2);note(tr['bass'],'cbp',.52,1.6,38,.75,rng,0,.004,.4,stem='bass')
    tibia(tr['tibia'],[(.54,.2,69,.5),(.74,.2,72,.55),(.94,.2,71,.52),(1.14,.22,67,.5),(1.36,.95,69,.58)],rng,'clar',.2,'tibia',vib=10);hit(tr['cymbal'],IDI+'Finger Cymbals','*',.53,.5,rng,.35,1,0,3.5,stem='cymbal',key=81)
    for t,m in((2.05,74),(2.27,74)): syrinx(tr['panpipes'],t,.1,m,.42,rng,.45)
    return fin(s,tibia=-25)
def letter():
    s,rng=new(2.4,503);tr=s.tracks(*S_);t=0;x=.135
    for d,n in((1,'D4'),(1,'D4'),(2.4,'A4'),(1,'F4'),(1,'G4'),(1,'E4'),(1.3,'C4')): lyre(tr['lyre'],t+rng.normal(0,.004),[nn(n)+12],.66 if d<2 else .78,rng,-.1,tau=.8,model=.85,dur=1.6);t+=d*x
    lyre(tr['lyre'],t+.05,[62,69,74],.7,rng,-.1,spread=.02,down=True,dur=3,**ly);lyre(tr['kithara'],t+.06,[50,57],.6,rng,.25,'kithara',tau=1.2,dur=3);wood(tr,t+.55,.4,rng)
    return fin(s,wood=-33)
def win():
    s,rng=new(6,504);tr=s.tracks(*S_);u=.2
    P=((0,1,(50,62)),(1,1,(50,62)),(2,3.4,(57,69)),(6,1,(57,62)),(7,1,(57,62)),(8,3.4,(62,66)),(12,1,(62,66)),(13,1,(62,66)),(14,1,(57,64)),(15,10,(50,62,66,69)))
    for t,d,ms in P:
        for j,m in enumerate(ms): note(tr['horns'],'horn' if j else 'tbn',t*u+rng.normal(0,.004),d*u*.93,m,.88 if d<9 else .92,rng,-.4+.25*j,.01,.12 if d<9 else .5,.02,.2,0,0,'horns')
        big=d>9
        for m in(50,57,62,66,74) if big else (): note(tr['organ'],'org',t*u,d*u,m,.75,rng,-.2,.015,.3,.03,stem='organ')
        if d>3 or t in(0,1): hit(tr['low'],BD,'*',t*u,.85,rng,0,1,2,2,stem='low',key=35)
        for p in range(int(min(d,8))) if d>1 else (0,): hit(tr['drum'],F,'HDrumS_Hit*' if p else 'HDrumL_Hit*',(t+p)*u,.35 if p else .75,rng,.1,1,0,1,stem='drum')
    lyre(tr['lyre'],15*u,[50,57,62,66,69,74],.8,rng,.1,spread=.025,down=True,dur=5,**ly);hit(tr['cymbal'],IDI+'Clash Cymbals 2','*_mp*',15*u,.8,rng,-.3,1,1,4,9000,'cymbal',49)
    for t in np.concatenate([rng.uniform(15*u,29*u,90)]): hit(tr['claps'],IDI+'Claps','Clap_rr*',t,rng.uniform(.3,.8)*(1-.6*max(0,(t-4.6)/1.4)),rng,rng.uniform(-.9,.9),1,rng.normal(-1,1.2),.4,9000)
    for t,m in((17,74),(18,74),(19,81)): syrinx(tr['panpipes'],t*u,.13 if t<19 else .6,m,.6,rng,.45)
    return fin(s,cymbal=-29)
def lose():
    s,rng=new(5,505);tr=s.tracks(*S_)
    tibia(tr['tibia'],[(0,.24,62,.62),(.3,.26,62,.58)],rng,'oboe',.05,'tibia',tongue={1},vib=0)
    z=inst('oboe').pick(69,.6);x,r=load(z['f']);n=int(1.25*SR);tt=np.arange(n)/SR;y=shift(x,2**((69-z['m'])/12),n,0,-4.2*np.clip((tt-.35)/.9,0,1)**1.6);tr['tibia'].add(y*fade(len(y),500,int(.35*SR))[:,None],.62,.1/r*.5,.05);log('tibia',.62,1.2,69,.6)   # aims for the A and slides off it
    tibia(tr['tibia'],[(2.05,.3,65,.42),(2.4,.3,64,.38),(2.78,1.1,62,.4)],rng,'clar',.05,'tibia',vib=8)
    lyre(tr['lyre'],2.8,[50],.45,rng,-.2,dur=4,**ly);note(tr['bass'],'cbp',2.8,1.4,38,.5,rng,0,.004,.4,stem='bass')
    for t,v,g in((3.75,.5,-1),(3.93,.32,1),(4.05,.2,2)): hit(tr['drum'],F,'HDrumL_Hit_*',t,v,rng,0,1,-3+g,1.2,stem='drum')          # sits down
    return fin(s,lyre=-26)
def IR(): return room(np.random.default_rng(21),.95,.015,[(19,.3,-.7),(31,.25,.8),(52,.18,-.3)],7500,.7)
