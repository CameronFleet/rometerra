"""3. The Harbour, dusk. The street tune, note for note, on one low reed at half speed, over a floor that isn't his: the strings sit on Bb while he stays on G."""
from players import *;from theme import *
def make():
    rng=np.random.default_rng(12);spb=60/57;bars=14;N=int(round(bars*4*spb*SR));tr={k:Track(N) for k in('tibia','tibia2','lyre','bed','bass','cymbal')}
    def T(b): # rubato: each two-bar breath leans in and then waits
        ph=(b/8)%1;return b*spb+.16*np.sin(2*np.pi*ph)*(-.7)+.05*np.sin(4*np.pi*ph)
    # his own version of the tune: same notes, longer at the ends, two notes left out because he hasn't the heart
    M=[(0,.9,'G3',.5),(1,.8,'G3',.46),(2,2.5,'D4',.68),(4.5,.5,'Bb3',.52),(5,.5,'C4',.5),(5.5,.5,'A3',.46),(6,1,'Bb3',.52),(7,.5,'G3',.5),(7.5,.5,'A3',.44),(8,2.6,'F3',.42),
       (12,.8,'G3',.5),(12.9,.8,'G3',.48),(13.8,2.1,'D4',.7),(15.9,.6,'F4',.74),(16.5,.7,'E4',.68),(17.2,.6,'D4',.58),(17.8,.6,'C4',.54),(18.4,.6,'D4',.52),(19,3,'A3',.44)]
    M+=[(23.6,.7,'G3',.5),(24.4,.7,'G3',.52),(25.2,2.3,'E4',.78),(27.5,.6,'D4',.64),(28.1,.5,'C4',.58),(28.6,.6,'Bb3',.54),(29.2,1.5,'D4',.58),(30.7,.6,'Bb3',.5),(31.3,.6,'C4',.48),(31.9,2.4,'A3',.44),
        (35.6,.7,'Bb3',.48),(36.3,.6,'A3',.44),(36.9,.6,'G3',.42),(37.5,.7,'F3',.4),(38.2,1.,'A3',.42),(39.2,.4,'F3',.36),(39.6,2.2,'D3',.4)]
    M+=[(43,.8,'G3',.42),(43.9,.9,'G3',.38),(44.9,3.6,'G3',.42)]
    o=4;S=[(T(b+o),T(b+o+d)-T(b+o),nn(n),v*(1+rng.normal(0,.03))) for b,d,n,v in M]
    tibia(tr['tibia'],S,rng,'clar',-.05,'tibia',tongue={1,11,20,37,38},vib=13)
    S2=[(t+rng.normal(.012,.008),d,m,v*.8) for t,d,m,v in S if d>.8];tibia(tr['tibia2'],S2,rng,'bsn',.05,None,vib=0,breathy=False)
    # the lyre only marks where the water is
    for b,ms,v in((0.,(46,53),.42),(1.5,(65,),.3),(3,(62,),.24),(14.6,(48,55,64),.34),(22,(57,),.26),(26.5,(50,57),.3),(34.8,(65,),.28),(42.2,(50,62),.3)): lyre(tr['lyre'],T(b)+rng.normal(0,.02),list(ms),v,rng,.35,tau=2.6,model=.35,spread=.05,down=True,dur=5)
    for b,m,v in((52.6,55,.34),(53.5,55,.3),(54.5,62,.36)): lyre(tr['lyre'],T(b)+rng.normal(0,.02),[m],v,rng,.35,tau=2.8,model=.35,dur=5) # the knock, once, to nobody
    bed=[(0,8,(53,62)),(8,4,(53,60)),(12,4,(53,62)),(16,4,(55,64)),(20,4,(57,65)),(24,4,(53,62)),(28,4,(55,64)),(32,4,(53,62)),(36,4,(53,60)),(40,4,(55,62)),(44,4,(57,65)),(48,8,(53,62))]
    for i,(b,l,ms) in enumerate(bed):
        for j,m in enumerate(ms): note(tr['bed'],'cello' if j==0 else 'vla',T(b)-.5,l*spb+1.,m,.32+.06*np.sin(i),rng,-.35 if j==0 else .4,1.3,1.6,.15,swell=.15,stem='bed')
    for b,l,m in((0,8,46),(8,4,43),(12,4,46),(16,4,48),(20,4,45),(24,4,43),(28,4,48),(32,4,46),(36,4,41),(40,4,43),(44,4,38),(48,8,46)): note(tr['bass'],'cb',T(b)-.35,l*spb+.8,m,.35,rng,0,1.1,1.0,.15,stem='bass')
    for b,v in((22.8,.2),(50.6,.25)): hit(tr['cymbal'],IDI+'Finger Cymbals','*',T(b),v,rng,.6,1,-5,4,4500,'cymbal',81)
    Mx=dict(tibia=-20,tibia2=-31,lyre=-29,bed=-31,bass=-33,cymbal=-44);W=dict(tibia=.5,tibia2=.5,lyre=.65,bed=.5,bass=.15,cymbal=1.);x={k:bus(v.b,Mx[k]) for k,v in tr.items()}
    x['tibia']=shelf(eq(hp(x['tibia'],110),320,-2.5,.8),1500,4);x['tibia2']=hp(x['tibia2'],150);x['bed']=eq(hp(x['bed'],110),260,-2.5,.8);x['bass']=eq(hp(x['bass'],45),500,3,.7);x['lyre']=shelf(hp(x['lyre'],90),1500,6)
    ir=room(np.random.default_rng(3),3.,.05,[(74,.12,-.8),(133,.1,.8)],3800,.6);return sum(x.values())+reverb(sum(x[k]*W[k] for k in x),ir),{},57,x
