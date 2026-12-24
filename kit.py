"""Shared by every piece: sections that ring over into the next one, seamless loops, songs, files for the game."""
from players import *;from theme import *
LEAD=int(.3*SR)
def nround(sec): return int(round(sec*SR/147))*147   # whole samples at 44.1 kHz AND at 48 kHz (an iPhone's usual rate)
class Sect:
    """One stretch of music: dry sound and what it sends to the room, on a ring longer than the music so nothing is cut."""
    def __init__(s,n,tail=5.): s.n=n;s.m=n+int(tail*SR);s.dry=np.zeros((s.m,2));s.send=np.zeros((s.m,2));s.st={}
    def tracks(s,*k): s.tr={q:Track(s.m) for q in k};return s.tr
    def mix(s,M,W,E={}):
        for k,t in s.tr.items():
            if np.abs(t.b).max()<1e-6: continue
            y=t.b
            if k in E:y=E[k](y)
            y=bus(y,M[k]);s.dry+=y;s.send+=y*W[k];s.st[k]=y
        s.tr=None;return s
def song(parts,ir,total):
    """parts=[(Sect, start sample)]. The room is added once over the whole song."""
    n=total+LEAD+len(ir);d=np.zeros((n,2));w=np.zeros((n,2))
    for s,a in parts:
        for o,b in((d,s.dry),(w,s.send)):
            b=np.roll(b,LEAD,0);k=min(len(b),n-a);o[a:a+k]+=b[:k]
    y=d+signal.fftconvolve(w,ir,axes=0)[:n];return y           # music starts at LEAD
def loop(s,ir):
    """Fold a section onto its own beginning."""
    def f(b):
        b=np.roll(b,LEAD,0);o=np.zeros((s.n,2));np.add.at(o,(np.arange(len(b))-LEAD)%s.n,b);return o
    return f(s.dry)+reverb(f(s.send),ir)
def gain_for(x,t=-18.): return 10**((t-lufs1(x)[0])/20)
def lufs1(x):
    f=H+f'/out/_s{os.getpid()}.wav';sf.write(f,x,SR,'FLOAT');o=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;os.remove(f)
    o=o[o.rindex('Summary'):];return tuple(float(re.search(p,o)[1]) for p in(r'I:\s+(-?[\d.]+)',r'Peak:\s+(-?[\d.]+)',r'LRA:\s+(-?[\d.]+)'))
PAD=.5
def padded(x): k=int(PAD*SR);return np.concatenate([x[-k:],x,x[:k]])  # a loop with half a second of itself on either side
def trimtail(x,db=-62,fadeout=.4):
    e=np.abs(x).max(1);k=np.nonzero(e>10**(db/20))[0][-1]+1;x=x[:k].copy();f=min(k,int(fadeout*SR));x[-f:]*=np.linspace(1,0,f)[:,None]**2;return x
def write(x,path,title,kbps=112,g=1.):
    x,gr=limit(hp(x*g,30,1),-2.6);os.makedirs(os.path.dirname(path),exist_ok=True);w=path+'.tmp.wav';sf.write(w,x,SR,'PCM_24')
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-map_metadata','-1','-codec:a','libmp3lame','-b:a',f'{kbps}k','-ar','44100','-ac','2','-id3v2_version','3','-metadata','title='+title,'-metadata','artist=Tiro','-metadata','album=Rometerra',path],check=True);os.remove(w)
    i,p,l=lufs1(x);return dict(file=os.path.basename(path),seconds=round(len(x)/SR,3),lufs=round(i,1),peak=round(p,1),kB=round(os.path.getsize(path)/1000)),gr
