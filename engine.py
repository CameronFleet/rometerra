"""Rometerra's little orchestra: a sampler (CC0 recordings), a plucked-gut-string model, humanising, rooms, circular loops.
Everything is rendered into a ring: whatever rings past the end of the loop is folded back onto its start, so there is no seam."""
import os,re,glob,pickle,subprocess,json
import numpy as np, soundfile as sf
from scipy import signal
from scipy.ndimage import map_coordinates
SR=44100;H=os.path.dirname(os.path.abspath(__file__));S=H+'/samples/'
PC={n:i for i,n in enumerate(['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'])}
NAMES='C C# D Eb E F F# G Ab A Bb B'.split()
def hz(m): return 440*2**((m-69)/12)
def nn(s):
    m=re.match(r'([A-G])([b#]?)(-?\d)',s);return {'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}[m[1]]+{'':0,'b':-1,'#':1}[m[2]]+12*(int(m[3])+1)
def tune(x,no):
    """Both libraries call middle C "C3". Trust the name for the octave, measure only how sharp or flat the player was (strongest of partials 1-5)."""
    a=int(.15*SR) if len(x)>SR else 0;y=x[a:a+2*SR];y=y*np.hanning(len(y));N=1<<19;P=np.abs(np.fft.rfft(y,N));fr=SR/N;c=[]
    for h in range(1,6):
        g=hz(no)*h;lo,hi=int(g*2**(-.6/12)/fr),int(g*2**(.6/12)/fr);j=lo+np.argmax(P[lo:hi]);c.append((P[j],12*np.log2(j*fr/g)))
    return no+max(c)[1]
def octave_ok(x,no):
    """Second opinion: autocorrelation peak near the expected period, against half and double."""
    y=x[int(.15*SR):][:SR];N=1<<18;F=np.abs(np.fft.rfft(y*np.hanning(len(y)),N))**2;r=np.fft.irfft(F);r/=r[0];p=SR/hz(no);q=lambda t:r[int(t*.95):int(t*1.05)+2].max();return q(p),q(p/2)
CACHE=H+'/out/pitch.json';os.makedirs(H+'/out',exist_ok=True)
_pc=json.load(open(CACHE)) if os.path.exists(CACHE) else {}
class Inst:
    def __init__(s,path,pat='*.wav',note=r'_([A-G]#?)(-?\d)',layer=r'_v(\d)',skip=None,oct=1):
        s.z=[];d=S+path
        for f in sorted(glob.glob(glob.escape(d)+'/'+pat)):
            b=os.path.basename(f)
            if skip and re.search(skip,b): continue
            m=re.search(note,b);l=re.search(layer,b)
            s.z.append(dict(f=f,pc=PC[m[1]],no=PC[m[1]]+12*(int(m[2])+1),v=int(l[1]) if l else 1))
        assert s.z,path
        # the octave offset between file names and real pitch is one number per instrument: take the median over its files
        for z in s.z:
            z['no']+=12*oct
            if z['f'] not in _pc: _pc[z['f']]=tune(load(z['f'])[0].mean(1),z['no'])
            z['m']=_pc[z['f']]
        s.vs=sorted({z['v'] for z in s.z});s.rr=0
    def pick(s,m,v):
        want=s.vs[min(len(s.vs)-1,int(v*len(s.vs)))]
        d=min(abs(z['m']-m)+1.5*abs(z['v']-want) for z in s.z)
        c=[z for z in s.z if abs(z['m']-m)+1.5*abs(z['v']-want)<d+.01];s.rr+=1
        return c[s.rr%len(c)]
_l={}
def load(f):
    if f not in _l:
        x,r=sf.read(f,always_2d=True)
        if x.shape[1]==1:x=np.repeat(x,2,1)
        if r!=SR:x=signal.resample_poly(x,SR,r,axis=0)
        x=x-x.mean(0);e=np.abs(x).max(1);k=np.argmax(e>e.max()*.02);k=max(0,k-int(.004*SR));x=x[k:]
        w=int(.05*SR);p=x[:SR*3];rms=np.sqrt(np.convolve((p**2).mean(1),np.ones(w)/w,'valid').max());_l[f]=(x,rms)
    return _l[f]
def shift(x,ratio,n,start=0,bend=None):
    """Read x at another speed (cubic), optionally with a pitch bend in semitones per output sample."""
    if bend is None: p=start+np.arange(n)*ratio
    else: p=start+np.cumsum(ratio*2**(bend[:n]/12))-ratio
    p=p[p<len(x)-2]
    return np.stack([map_coordinates(x[:,c],[p],order=3,mode='nearest') for c in(0,1)],1)
def fade(n,a,r):
    e=np.ones(n);a=min(a,n//2);r=min(r,n)
    if a>1:e[:a]=.5-.5*np.cos(np.pi*np.arange(a)/a)
    if r>1:e[-r:]*=.5+.5*np.cos(np.pi*np.arange(r)/r)
    return e
def gut(m,v,dur,rng,tau=1.1,pos=.17):
    """A gut string struck with a plectrum: partials with their own decays, a plucking-point comb, a click. Ours, no sample."""
    f=hz(m)*2**(rng.normal(0,.02)/12);n=int(min(dur,4.5)*SR);t=np.arange(n)/SR;y=np.zeros(n)
    for k in range(1,int(min(26,9000/f))+1):
        a=abs(np.sin(np.pi*k*(pos+rng.normal(0,.008))))/k**(1.25-.45*v);d=tau*(220/f)**.35/(1+.16*k**1.25)
        y+=a*np.exp(-t/d)*np.sin(2*np.pi*f*k*np.sqrt(1+4e-5*k*k)*t+rng.uniform(0,.4))
    y*=fade(n,int(.0015*SR),int(.05*SR))
    c=rng.normal(0,1,int(.012*SR))*np.exp(-np.arange(int(.012*SR))/(.0025*SR));c=signal.lfilter(*signal.butter(2,[900/(SR/2),5200/(SR/2)],'band'),c);y[:len(c)]+=c*.5*v
    # the soundbox: two broad wooden resonances
    for fc,q,g in((265,2.2,.5),(620,2.5,.35)): y=y+g*signal.lfilter(*signal.iirpeak(fc,q,SR),y)
    return np.repeat(y[:,None],2,1)*.33
class Track:
    def __init__(s,n): s.b=np.zeros((n,2));s.n=n
    def add(s,x,t,g=1,pan=0):
        if not len(x):return
        a=(pan+1)*np.pi/4;x=x*g*np.array([np.cos(a),np.sin(a)])*1.414
        i=int(round(t*SR))%s.n;p=0
        while p<len(x):
            k=min(s.n-i,len(x)-p);s.b[i:i+k]+=x[p:p+k];p+=k;i=(i+k)%s.n
class Drift:
    """A player's time is not random, it wanders: slow leaning (AR(1)) plus a small slip on each note."""
    def __init__(s,rng,lean=.007,slip=.005,rho=.85): s.r=rng;s.l=lean;s.s=slip;s.p=rho;s.x=0
    def __call__(s): s.x=s.p*s.x+np.sqrt(1-s.p**2)*s.r.normal(0,s.l);return s.x+s.r.normal(0,s.s)
def ring_filter(x,sos):
    """Filter a loop as a loop: run it twice and keep the second time round."""
    return signal.sosfilt(sos,np.concatenate([x,x]),axis=0)[len(x):]
def hp(x,f,o=2): return ring_filter(x,signal.butter(o,f/(SR/2),'high',output='sos'))
def lp(x,f,o=2): return ring_filter(x,signal.butter(o,f/(SR/2),output='sos'))
def eq(x,f,db,q=1.):
    A=10**(db/40);w=2*np.pi*f/SR;al=np.sin(w)/(2*q);b=[1+al*A,-2*np.cos(w),1-al*A];a=[1+al/A,-2*np.cos(w),1-al/A]
    return ring_filter(x,signal.tf2sos(np.array(b)/a[0],np.array(a)/a[0]))
def shelf(x,f,db):
    """Treble shelf"""
    return x+(10**(db/20)-1)*hp(x,f,1)
def buzz(x,amt=.3,drive=5):
    """A cane reed beating against itself: gentle odd and even overtones above the note, one line at a time."""
    p=np.sqrt(np.mean(x**2)*2)*4+1e-9;y=np.tanh(drive*x/p+.35)-np.tanh(.35);y=hp(y,1600,1);return x+amt*y*p/drive*1.6
def room(rng,rt,pre,early,bright=5000,low=1.,n=None):
    """An impulse response: a few wall reflections, then a tail that loses its top first. early=[(ms,gain,pan)]"""
    n=int((rt*1.25+pre)*SR);t=np.arange(n)/SR;ir=np.zeros((n,2));p=int(pre*SR)
    for fc,(a,b),r,g in((250,(20,350),rt*low,.8),(1000,(350,1800),rt,1),(4000,(1800,bright),rt*.62,.75)):
        z=signal.sosfilt(signal.butter(2,[a/(SR/2),b/(SR/2)],'band',output='sos'),rng.normal(0,1,(n,2)),axis=0)
        ir+=g*z*np.exp(-6.9*t/r)[:,None]
    ir[:p]=0;k=int(.03*SR);ir[p:p+k]*=np.linspace(0,1,k)[:,None];ir/=np.sqrt((ir**2).sum(0)).mean()
    for ms,g,pan in early:
        i=int(ms*SR/1000);a=(pan+1)*np.pi/4;ir[i]+=g*np.array([np.cos(a),np.sin(a)])
    return ir
def reverb(x,ir):
    n=len(x);h=np.zeros((n,2))
    for i in range(0,len(ir),n):
        c=ir[i:i+n];h[:len(c)]+=c
    return np.fft.irfft(np.fft.rfft(x,axis=0)*np.fft.rfft(h,axis=0),n,axis=0)
def lufs(x):
    sf.write(H+f'/out/_m{os.getpid()}.wav',np.concatenate([x,x]),SR,'FLOAT')
    o=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',H+f'/out/_m{os.getpid()}.wav','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    o=o[o.rindex('Summary'):];return float(re.search(r'I:\s+(-?[\d.]+)',o)[1]),float(re.search(r'Peak:\s+(-?[\d.]+)',o)[1]),float(re.search(r'LRA:\s+(-?[\d.]+)',o)[1])
def limit(x,ceil_db=-2.6):
    """A slow, gentle peak limiter that knows the loop is a ring."""
    c=10**(ceil_db/20);pk=np.abs(x).max(1);need=np.minimum(1,c/np.maximum(pk,1e-9));k=int(.006*SR)
    from scipy.ndimage import minimum_filter1d,uniform_filter1d
    g=minimum_filter1d(need,2*k+1,mode='wrap');g=uniform_filter1d(g,2*k+1,mode='wrap');return x*g[:,None],20*np.log10(g.min())
def master(x,target=-18.):
    x=hp(x,32)
    for _ in range(3):
        i,p,l=lufs(x);x=x*10**((target-i)/20);x,gr=limit(x)
    return x,gr
