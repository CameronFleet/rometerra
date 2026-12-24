"""Not the Face. A scrap behind the fruit stall. Seven to the bar, two-two-THREE: the knock with a limp. Plucked low strings, a low reed up to no good, wood and hands. Nothing heroic."""
from kit import *
BARS=16;N=nround(BARS*7*60/268);e8=N/SR/112
def T(b): return (b+{1:.06,3:.05,6:.04}.get(round(b%7,2),0))*e8
RIFF=[[(2,'D3'),(2,'D3'),(1,'F3'),(1,'G3'),(1,'E3')],[(2,'D3'),(2,'D3'),(3,'A3')],[(2,'C4'),(2,'A3'),(1,'G3'),(1,'F3'),(1,'E3')],[(2,'F3'),(2,'D3'),(3,None)],
 [(2,'D3'),(2,'D3'),(1,'F3'),(1,'G3'),(1,'E3')],[(2,'D3'),(2,'D3'),(3,'B3')],[(1,'A3'),(1,'B3'),(1,'C4'),(1,'A3'),(1,'G3'),(1,'E3'),(1,'F3')],[(2,'D3'),(5,None)],
 [(2,'G3'),(2,'G3'),(1,'B3'),(1,'C4'),(1,'A3')],[(2,'G3'),(2,'G3'),(3,'D4')],[(2,'F4'),(2,'D4'),(1,'C4'),(1,'B3'),(1,'A3')],[(2,'B3'),(2,'G3'),(3,None)],
 [(2,'C4'),(2,'A3'),(3,'F3')],[(2,'D4'),(2,'B3'),(3,'G3')],[(1,'E4'),(1,'D4'),(1,'C4'),(1,'B3'),(1,'A3'),(1,'G3'),(1,'F3')],[(2,'E3'),(2,'A3'),(3,None)]]
CH='D D Am D D G Am D G G Dm G F G Am Am'.split();R0={'D':38,'Dm':38,'Am':45,'G':43,'F':41}
STEMS=('tibia','tibia2','lyre','pizz','bass','drum','wood','claps','panpipes');F=MEM+'Frame Drum'
def section(kind='loop'):
    v2=kind=='more';rng=np.random.default_rng({'loop':410,'more':411,'intro':412,'end':413}[kind]);nb={'loop':16,'more':16,'intro':4,'end':4}[kind];s=Sect(N if nb==16 else int(nb*7*e8*SR));tr=s.tracks(*STEMS);d1,d2,d3=Drift(rng,.006,.005),Drift(rng,.005,.004),Drift(rng,.004,.004)
    ch=CH if nb==16 else ['D']*4
    for i in range(nb):
        c=ch[i];hush=nb==16 and i==7 or kind=='end' and i>=1
        for p,m,v in((0,0,.74),(2,0,.56),(4,7,.66)):
            if hush and p: continue
            note(tr['bass'],'cbp',T(i*7+p)+d2(),.4,R0[c]+(m if R0[c]<43 else m-12 if m else 0),v,rng,0,.004,.15,stem='bass')
            if kind!='intro' or i>1: lyre(tr['pizz'],T(i*7+p+(1 if p!=4 else 1.5))+d2(),[R0[c]+12,R0[c]+19],v*.6,rng,.35,'pizz',tau=.16,model=.8,spread=.006,dur=.5)
        if hush: continue
        for p,kd,v in((0,'d',.7),(2,'d',.5),(3,'k',.25),(4,'d',.72),(5.5,'k',.3),(6,'k',.45)):
            if kind=='intro' and i==0 and kd=='k': continue
            if v<.35 and rng.random()<.3: continue
            hit(tr['drum'],F,'HDrumL_HitMuted*' if kd=='d' else 'HDrumS_HitMuted*',T(i*7+p)+d3(),np.clip(v*(1+rng.normal(0,.1)),0,1),rng,-.05 if kd=='d' else .25,1,-1 if kd=='d' else 1,.7,stem='drum',key=36 if kd=='d' else 38)
        for p in(0,2,4) if i%4 in(1,3) else (4,): hit(tr['wood'],IDI+'Woodblock','wood_click_mp*|wood_click_f_*',T(i*7+p)+d3(),.6,rng,-.4,1,-8,.3,7000,'wood',76)
        if i%4==3 and nb==16: # in his gaps somebody lands one, then another
            for p in(5,6): hit(tr['claps'],IDI+'Claps','SoloClap*',T(i*7+p)+d3(),.75,rng,.4 if p==5 else -.4,1,-2,.4,9000,'claps',39)
    if nb==16:
        q=[(T(b)+d1()*.5,(T(b+d)-T(b))*(.62 if d==2 else .95),m,np.clip((.8 if p in(0,4) else .66)*(1+rng.normal(0,.06)),0,1)) for b,d,m,i,p in seq(RIFF,0,7)]
        tibia(tr['tibia'],q,rng,'clar',-.1,'tibia',tongue=set(range(len(q))),vib=0);tibia(tr['tibia'],[(t+.005,d,m,v*.8) for t,d,m,v in q],rng,'bsn',.05,None,tongue=set(range(len(q))),vib=0,g=.5,breathy=False)
        for b,d,m,i,p in seq(RIFF,0,7):
            if v2 and (i<8 and d<3 or i>=8): lyre(tr['lyre'],T(b)+d1(),[m+12],.62 if d>1 else .52,rng,.2,tau=.4,model=.85,dur=.8)
        if v2: tibia(tr['tibia2'],[(T(b)+.008,(T(b+d)-T(b))*(.6 if d==2 else .95),m+12,.6) for b,d,m,i,p in seq(RIFF,0,7) if i>=8],rng,'oboe',.3,'tibia2',tongue={0,1,5,6},vib=8,breathy=False)
        for b,ms in((7*7+3,((0,81),(.7,79),(1.4,76))),(3*7+4,((0,74),(.5,74),(1,81)))) if v2 else ((7*7+3,((0,76),(.7,74),(1.4,72))),): # an onlooker with an opinion
            for o,m in ms: syrinx(tr['panpipes'],T(b)+o*e8*1.3,.1,m,.5,rng,.6)
    if kind=='end': # a pause, a last wild swing, and it was the shutter
        tibia(tr['tibia'],[(T(0),1.2*e8,50,.8),(T(2),1.2*e8,50,.8),(T(4),2*e8,57,.85)],rng,'clar',-.1,'tibia',tongue={1,2},vib=0)
        for p in(10,11): hit(tr['wood'],IDI+'Woodblock','wood_click_mp*',T(p),.6,rng,-.4,1,-8,.3,7000,'wood',76)
        hit(tr['claps'],IDI+'Slapstick','slapstick_r*',T(14),.9,rng,0,1.3,-3,1,None,'claps',39);note(tr['bass'],'cbp',T(14)+.01,1.5,38,.9,rng,0,.004,.4,stem='bass');lyre(tr['lyre'],T(14)+.01,[50,57],.8,rng,.1,tau=.5,model=.85,dur=1.2)
        syrinx(tr['panpipes'],T(17.5),.13,74,.5,rng,.6);syrinx(tr['panpipes'],T(18.5),.13,74,.45,rng,.6);note(tr['panpipes'],'oc',T(19.5),.8,69,.4,rng,.6,.02,.2,0,-1.5,20,0,'panpipes')
    M=dict(tibia=-20.5,tibia2=-26,lyre=-27,pizz=-28,bass=-24.5,drum=-24,wood=-31,claps=-31 if kind!='end' else -24,panpipes=-28);W=dict(tibia=.12,tibia2=.2,lyre=.12,pizz=.1,bass=.04,drum=.1,wood=.2,claps=.25,panpipes=.3)
    return s.mix(M,W,dict(tibia=lambda x:buzz(shelf(eq(hp(x,100),300,-3,.8),1500,5),.35),tibia2=lambda x:buzz(eq(hp(x,220),1400,-6,.8)),lyre=lambda x:shelf(hp(x,120),1800,6),pizz=lambda x:shelf(hp(x,120),1500,8),bass=lambda x:eq(eq(hp(x,45),200,-2,.8),800,5,.7),drum=lambda x:shelf(hp(x,60),1200,7),wood=lambda x:shelf(x,1500,5),claps=lambda x:hp(x,350)))
def IR(): return room(np.random.default_rng(11),.38,.006,[(9,.4,-.7),(14,.35,.8),(23,.22,-.2)],7500,.7)
