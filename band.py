"""A smaller language for the many pieces: one Band per section, times in beats, note names, a mix table. Every piece then only says what is its own."""
from kit import *
F=MEM+'Frame Drum';BD=MEM+'Bass Drum 1';TM=MEM+'Tom 1/Mallet'
KIND=dict(lyre='l',lyre2='l',kithara='l',voice='v',voice2='o',pan='p',horns='h',organ='g',bass='b',bed='s',strings='s',drum='d',low='w',wood='x',claps='c',cymbal='y',sistrum='y')
EQ=dict(l=lambda x:shelf(eq(hp(x,95),360,-2.5,.8),1700,7),v=lambda x:shelf(eq(hp(x,100),320,-3,.8),1500,4),o=lambda x:buzz(eq(hp(x,200),1400,-6,.8),.25),p=lambda x:shelf(hp(x,350),2500,3),h=lambda x:shelf(hp(x,60),1200,5),g=lambda x:shelf(eq(hp(x,120),350,-2,.8),1500,2),b=lambda x:eq(hp(x,42),700,4,.7),s=lambda x:eq(hp(x,70),260,-2.5,.8),d=lambda x:shelf(hp(x,55),1200,6),w=lambda x:eq(hp(x,40),240,-2,.8),x=lambda x:shelf(x,1500,4),c=lambda x:hp(x,350),y=lambda x:hp(x,250))
if os.environ.get('DRY'): # write the notes only, make no sound: costs nothing, gives a MIDI file to read
    def note(tr,k,t,d,m,v,rng,*a,stem=None,**k2):
        st=k2.get('stem',stem) or (a[7] if len(a)>7 else None)
        if st: log(st,t,d,m,v)
    def lyre(tr,t,ms,v,rng,pan=0,stem='lyre',**k): [log(stem,t,.4,m,v) for m in ms]
    def syrinx(tr,t,d,m,v,rng,*a,**k): log('pan',t,d,m,v)
    def hit(tr,path,pats,t,v,rng,*a,**k): log(a[5] if len(a)>5 and a[5] else k.get('stem') or 'drum',t,.1,a[6] if len(a)>6 else k.get('key',36),v)
    def tibia(tr,S,rng,k='oboe',pan=0,stem='tibia',**kw): [log(stem,t,d,m,v) for t,d,m,v in S if stem]
    def breath(*a,**k): pass
def N_(m): return nn(m) if isinstance(m,str) else m
def V(s): return [N_(x) for x in s.split()] if isinstance(s,str) else [N_(x) for x in s]
class Band:
    def __init__(s,bars,beats,bpm,seed,wet=1.,swing=0.,tail=5,warp=None):
        s.bar=beats;s.bars=bars;n=nround(bars*beats*60/bpm);s.n=n;s.u=n/SR/(bars*beats);s.rng=np.random.default_rng(seed);s.S=Sect(n,tail);s.tr=s.S.tracks(*KIND);s.w=wet;s.sw=swing;s.df={k:Drift(s.rng,.007,.005) for k in KIND};s.warp=warp
    def t(s,b,k=None):
        i=np.floor(b);f=b-i
        if s.sw: f=f*(1+s.sw) if f<=.5 else (1+s.sw)/2+(f-.5)*(1-s.sw)
        x=(i+f)*s.u
        if s.warp:x+=s.warp(b)
        return x+(s.df[k]() if k else 0)
    def pl(s,b,ms,v=.6,k='lyre',pan=-.2,tau=1.2,sp=.016,dur=3.,down=None,model=.8):
        lyre(s.tr[k],s.t(b,k),V(ms),float(np.clip(v*(1+s.rng.normal(0,.05)),.05,1)),s.rng,pan,k,tau=tau,model=model,spread=sp,dur=dur,down=down)
    def pipe(s,ev,inst_='oboe',k='voice2',pan=.1,vib=12,g=1.,double=None,tongue=None,mul=1.,breathy=True):
        """ev=[(beat,dur,note,vel)]"""
        q=[(s.t(b,None)+s.rng.normal(0,.007),(s.t(b+d)-s.t(b))*mul,N_(m),float(np.clip(v*(1+s.rng.normal(0,.04)),.05,1))) for b,d,m,v in ev]
        tg=set(range(len(q))) if tongue=='all' else {i for i in range(len(q)) if s.rng.random()<.3} if tongue is None else tongue
        tibia(s.tr[k],q,s.rng,inst_,pan,k,tongue=tg,vib=vib,g=g,breathy=breathy)
        if double: tibia(s.tr[k],[(t+.006,d,m,v*.85) for t,d,m,v in q],s.rng,double,pan-.1,None,tongue=tg,vib=vib/2,g=g*.45,breathy=False)
    def pan(s,b,m,d=.3,v=.55,pan=.4): syrinx(s.tr['pan'],s.t(b,'pan'),d*s.u,N_(m),float(np.clip(v*(1+s.rng.normal(0,.07)),.05,1)),s.rng,pan)
    def blow(s,b,d,m,v=.7,ks=('horn','tbn'),k='horns',pan=-.4,att=.012,scoop=.25,rel=.2,swell=0.,vib=0):
        for j,q in enumerate(ks): note(s.tr[k],q,s.t(b,k)+j*.006,d*s.u*.95,N_(m),v,s.rng,pan+.25*j,att,rel,.02,scoop,vib,swell,k if j==0 else None,1 if j==0 else .55)
    def org(s,b,d,ms,v=.6,reg='org',pan=-.2,att=.02,rel=.1):
        for m in V(ms): note(s.tr['organ'],reg,s.t(b)+s.rng.normal(0,.005),d*s.u*.96,m,v,s.rng,pan,att,rel,.02,stem='organ')
    def bow(s,b,d,ms,v=.4,ks=('cello',),k='bed',att=.4,rel=.7,early=.12,pan=0.,swell=.1):
        for j,m in enumerate(V(ms)): note(s.tr[k],ks[j%len(ks)],s.t(b)-early,d*s.u+early,m,v,s.rng,pan+.3*(j-.5*(len(V(ms))-1)),att,rel,.12,swell=swell,stem=k)
    def spic(s,b,m,v=.6,pan=.25,k='strings'): note(s.tr[k],'spic',s.t(b,k),.18,N_(m),float(np.clip(v,.05,1)),s.rng,pan,.004,.12,stem=k)
    def bs(s,b,m,v=.6,d=1.): note(s.tr['bass'],'cbp',s.t(b,'bass'),d*s.u*1.5,N_(m),float(np.clip(v*(1+s.rng.normal(0,.05)),.05,1)),s.rng,0,.004,.2,stem='bass')
    def dr(s,b,kind='d',v=.6,p=0.,pan=None,g=1.):
        P={'d':(F,'HDrumL_Hit_*',0),'m':(F,'HDrumL_HitMuted*',-.05),'k':(F,'HDrumS_HitMuted*',.2),'o':(F,'HDrumS_Hit_*',-.25),'t':(TM,'*HitM*',.25)}[kind]
        hit(s.tr['drum'],P[0],P[1],s.t(b,'drum'),float(np.clip(v*(1+s.rng.normal(0,.09)),.05,1)),s.rng,P[2] if pan is None else pan,g,p,1.5,stem='drum',key=36 if kind in'dm' else 38 if kind in'ko' else 41)
    def boom(s,b,v=.7,p=0.): hit(s.tr['low'],BD,'*',s.t(b,'low'),v,s.rng,0,1,p,2.5,stem='low',key=35)
    def wd(s,b,v=.5,p=-8.,pan=-.3,pat='wood_click_mp*|wood_click_f_*',lp=6500): hit(s.tr['wood'],IDI+'Woodblock',pat,s.t(b,'wood'),v,s.rng,pan,1.2,p,.5,lp,'wood',76)
    def clv(s,b,v=.5,p=-3.,pan=.3): hit(s.tr['wood'],IDI+'Claves','Claves*',s.t(b,'wood'),v,s.rng,pan,1,p,.5,8000,'wood',75)
    def whack(s,b,v=.7,p=-3.,pan=.4): hit(s.tr['wood'],IDI+'Slapstick','slapstick*',s.t(b,'wood'),v,s.rng,pan,1.2,p,.8,6000,'wood',77)
    def cl(s,b,v=.6,n=1,p=-1.,pan=None):
        for _ in range(n): hit(s.tr['claps'],IDI+'Claps','Clap_rr*' if n>1 else 'SoloClap*',s.t(b)+(abs(s.rng.normal(.012,.02)) if n>1 else s.rng.normal(0,.006)),v*(s.rng.uniform(.6,1.1) if n>1 else 1),s.rng,s.rng.uniform(-.9,.9) if pan is None else pan,1,p+(s.rng.normal(0,1) if n>1 else 0),.5,8000)
        log('claps',s.t(b),.1,39,v)
    def ting(s,b,v=.45,p=0.,dur=4,pan=.35): hit(s.tr['cymbal'],IDI+'Finger Cymbals','*',s.t(b)+.003,v,s.rng,pan,1,p,dur,stem='cymbal',key=81)
    def crash(s,b,v=.7,pat='*_mp*|*_f1*'): hit(s.tr['cymbal'],IDI+'Clash Cymbals 2',pat,s.t(b)+.002,v,s.rng,-.3,1,0,5,9000,'cymbal',49)
    def bell(s,b,v=.4): hit(s.tr['sistrum'],IDI+'Sleigh Bells','Sleighbells_Hit*',s.t(b,'sistrum'),v,s.rng,.55,1,0,.5,None,'sistrum',70)
    def tune(s,bars,start=0,tr=0):
        """-> (beat,dur,midi,bar,pos)"""
        return seq(bars,start*s.bar,s.bar,tr)
    def out(s,M,W=None,**kw):
        if os.environ.get('DRY'): s.S.bar=s.u*s.bar;return s.S
        W=W or {};d=dict(lyre=.25,lyre2=.25,kithara=.22,voice=.3,voice2=.3,pan=.4,horns=.35,organ=.3,bass=.06,bed=.45,strings=.2,drum=.17,low=.1,wood=.3,claps=.35,cymbal=.35,sistrum=.3);d.update(W)
        e=s.S.mix({k:M.get(k,-26) for k in KIND},{k:v*s.w for k,v in d.items()},{k:EQ[q] for k,q in KIND.items()});e.bar=s.u*s.bar;return e
def parse(txt):
    """'D4:1 E4:.5 r:2 | ...' -> bars"""
    return [[(float(x.split(':')[1]),None if x[0]=='r' else x.split(':')[0]) for x in bar.split()] for bar in txt.split('|')]
