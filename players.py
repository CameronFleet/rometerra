from engine import *
import mido
V='vsco/Woodwinds/'
I={}
def inst(k):
    P=dict(oboe=V+'Oboe/Sus',clar=V+'Clarinet/susLong',bsn=V+'Bassoon/vib',horn='vsco/Brass/F Horn/sus',tbn='vsco/Brass/Tenor Trombone/sus',cello='vsco/Strings/Cello Section/susvib',spic='vsco/Strings/Cello Section/spic',cb='vsco/Strings/Solo Contrabass/SusNV',cbp='vsco/Strings/Solo Contrabass/Pizz',vla='vsco/Strings/Viola Section/susvib',org="vcsl/Aerophones/Edge-blown Aerophones/Renaissance Organ/Full",org8="vcsl/Aerophones/Edge-blown Aerophones/Renaissance Organ/8'",oc='vcsl/Aerophones/Edge-blown Aerophones/Ocarina, Typical/Sustains/SusVib',harp='vcsl/Chordophones/Composite Chordophones/Folk Harp')
    if k not in I: I[k]=Inst(P[k])
    return I[k]
MIDI={}
def log(stem,t,d,m,v): MIDI.setdefault(stem,[]).append((t,d,m,v))
def note(tr,k,t,d,m,v,rng,pan=0,att=.01,rel=.12,start=0.,scoop=0.,vib=0.,swell=0.,stem=None,g=1.):
    """One bowed or blown note. swell: how much it blooms in the middle; scoop: semitones below at the start; vib: cents."""
    z=inst(k).pick(m,v);x,rms=load(z['f']);r=2**((m-z['m'])/12);n=int((d+rel)*SR);T=np.arange(n)/SR
    b=rng.normal(0,.025)+np.cumsum(rng.normal(0,1,n//2048+2)).repeat(2048)[:n]*.006
    b=signal.lfilter([.0015],[1,-.9985],b-b[0])+b[0]
    if scoop: b=b-scoop*np.exp(-T/.045)
    if vib: b=b+vib/100*np.clip((T-.32)/.5,0,1)*np.sin(2*np.pi*(4.7+rng.normal(0,.25))*T+rng.uniform(0,6))
    y=shift(x,r,n,int(start*SR),b);n=len(y);T=T[:n]
    e=fade(n,int(att*SR),int(rel*SR))
    if swell: e*=1-swell+swell*np.sin(np.pi*np.clip(T/d,0,1))**.8
    tr.add(y*e[:,None],t,g*.1/rms*v**1.5,pan)
    if stem: log(stem,t,d,m,v)
_b={}
def breath(tr,t,d,rng,g,pan,lo=900,hi=5200):
    n=int(d*SR);x=signal.sosfilt(signal.butter(2,[lo/(SR/2),hi/(SR/2)],'band',output='sos'),rng.normal(0,1,n))*np.sin(np.pi*np.arange(n)/n)**2*np.linspace(.3,1,n);tr.add(np.repeat(x[:,None],2,1),t,g,pan)
def tibia(tr,S,rng,k='oboe',pan=0,stem='tibia',tongue=(),vib=16,g=1.,contour=None,breathy=True):
    """A reed pipe line. S=[(t,d,m,v)]. Notes that touch are slurred (no new attack); a gap means a breath, a scoop, and a new phrase."""
    dr=Drift(rng,.009,.004);end=-9
    for i,(t,d,m,v) in enumerate(S):
        first=t-end>.12;t2=t+dr();sl=not first and i not in tongue and m!=S[i-1][2]
        if first and breathy: breath(tr,t2-.24,.2,rng,.0035,pan)
        if i+1<len(S) and S[i+1][2]==m and S[i+1][0]-t-d<.05: d-=.05 # a repeated note needs a sliver of silence or the knock blurs
        if d>.5 and rng.random()<.35 and not first: # a finger's worth of ornament
            up=1 if (m+1)%12 in(5,0,10,3) else 2;note(tr,k,t2-.02,.055,m+up,v*.7,rng,pan,.012,.03,.12,g=g);t2+=.045;d-=.045
        note(tr,k,t2,d-(.0 if sl or i+1<len(S) and S[i+1][0]-t-d<.06 else .05),m,v,rng,pan,.03 if sl else .012,.045 if d<1 else .16,.14 if sl else 0,.35 if first else (.12 if not sl else .05),vib if d>.7 else 0,.28 if d>.9 else 0,stem,g)
        end=t+d
def lyre(tr,t,ms,v,rng,pan=0,stem='lyre',tau=1.5,model=.55,spread=.016,down=None,dur=3.2):
    """Plucked gut: a small harp recording, damped sooner than a harp would be, with our own plectrum string on top. Chords are strummed."""
    ms=sorted(ms) if (rng.random()<.7 if down is None else down) else sorted(ms)[::-1];tt=t
    for m in ms:
        w=np.clip(v*(1+rng.normal(0,.07)),.05,1);z=inst('harp').pick(m,w);x,rms=load(z['f']);n=int(dur*SR);y=shift(x,2**((m-z['m']+rng.normal(0,.02))/12),n);n=len(y)
        y=y*(np.exp(-np.arange(n)/SR/tau)*fade(n,8,int(.2*SR)))[:,None];tr.add(y,tt,.1/rms*w**1.4,pan)
        tr.add(gut(m,w,min(dur,2.6),rng,tau*.8),tt,.52*model*w**1.2,pan);log(stem,tt,.4,m,w);tt+=spread*rng.uniform(.6,1.4)
def syrinx(tr,t,d,m,v,rng,pan=0,stem='panpipes',g=1.):
    """Pan pipes: an ocarina's nearly pure tone, plus the breath that misses the pipe."""
    note(tr,'oc',t,d,m,v,rng,pan,.018,.09,.04,.25,0,.15,stem,g);n=int((d+.07)*SR);f=hz(m)
    for q,h,a in((9,1,.05),(5,3.02,.022)):
        x=signal.lfilter(*signal.iirpeak(min(f*h,15000),q,SR),rng.normal(0,1,n));e=np.exp(-np.arange(n)/SR/.05)*1.6+.45;tr.add(np.repeat((x*e*fade(n,int(.006*SR),int(.06*SR)))[:,None],2,1),t-.008,a*v*g*2.2,pan)
_h={}
def hit(tr,path,pats,t,v,rng,pan=0,g=1.,pitch=0.,dur=3.,lpf=None,stem=None,key=36):
    fs=_h.setdefault((path,pats),sorted(sum([glob.glob(glob.escape(S+path)+'/'+p) for p in pats.split('|')],[])));assert fs,(path,pats)
    i=int(np.clip(v*len(fs)+rng.normal(0,.6),0,len(fs)-1));x,rms=load(fs[i]);y=shift(x,2**((pitch+rng.normal(0,.12))/12),int(dur*SR));y=y*fade(len(y),4,int(min(.25,dur*.4)*SR))[:,None]
    if lpf: y=signal.sosfilt(signal.butter(1,lpf/(SR/2),output='sos'),y,axis=0)
    tr.add(y,t,g*.1/np.abs(x).max()*2.4*v**1.6,pan)
    if stem: log(stem,t,.1,key,v)
MEM='vcsl/Membranophones/Struck Membranophones/';IDI='vcsl/Idiophones/Struck Idiophones/'
def kw(x): # K-weighting, near enough, then gated loudness: how loud a stem is while it is actually playing
    y=hp(x,60);y=y+.58*hp(y,1500,1);w=int(.4*SR);n=len(y)//w;p=(y[:n*w]**2).reshape(n,w,2).mean(1).sum(1);p=p[p>p.max()*.01];return -.7+10*np.log10(p.mean())
def bus(x,db): return x*10**((db-kw(x))/20)
def save_midi(f,bpm):
    m=mido.MidiFile(ticks_per_beat=480);prog=dict(lyre=46,kithara=46,tibia=68,tibia2=71,panpipes=75,organ=19,horns=60,bass=32,cello=48,bed=48,ostinato=48)
    for ch,(s,ns) in enumerate(MIDI.items()):
        k=mido.MidiTrack();m.tracks.append(k);k.append(mido.MetaMessage('track_name',name=s));k.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(bpm)));c=9 if s not in prog else [i for i in range(16) if i!=9][ch%15]
        if s in prog:k.append(mido.Message('program_change',channel=c,program=prog[s]))
        ev=[]
        for t,d,p,v in ns:
            t=max(0,t);ev+=[(t,1,p,int(np.clip(v*110,1,127))),(t+d,0,p,0)]
        l=0
        for t,on,p,v in sorted(ev):
            q=int(t*bpm/60*480);k.append(mido.Message('note_on' if on else 'note_off',channel=c,note=int(p),velocity=v,time=max(0,q-l)));l=max(l,q)
    m.save(f);MIDI.clear()
