"""Measure what I meant against what came out: loudness, peaks, band balance, seam, step, clashes, spectrogram."""
import sys
from engine import *
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
def seam(x):
    y=np.concatenate([x[-SR*2:],x[:SR*2]]);d=np.abs(np.diff(y,axis=0)).max(1);c=len(y)//2-1
    # the join compared with every other moment: sample jump, and level just before and after
    w=int(.05*SR);r=lambda a:20*np.log10(np.sqrt((a**2).mean())+1e-9)
    mv=[abs(r(x[i:i+w])-r(x[i+w:i+2*w])) for i in range(0,len(x)-2*w,w)]
    return 'jump at join %.5f (typical max %.5f) | level %.1f -> %.1f dB (change %.1f; the piece itself changes up to %.1f)'%(d[c],np.percentile(d,99),r(x[-w:]),r(x[:w]),abs(r(x[-w:])-r(x[:w])),np.percentile(mv,95))
def bands(x):
    f=np.fft.rfftfreq(len(x),1/SR);P=(np.abs(np.fft.rfft(x,axis=0))**2).sum(1);t=P.sum();return ' '.join('%s %.0f%%'%(n,100*P[(f>=a)&(f<b)].sum()/t) for n,a,b in(('<60',0,60),('60-120',60,120),('120-200',120,200),('200-500',200,500),('500-2k',500,2000),('2-6k',2000,6000),('>6k',6000,22050)))
def report(f):
    x,r=sf.read(f,always_2d=True);assert r==SR;i,p,l=lufs(x);print('\n##',f,'%.3fs LUFS %.1f truepeak %.1f LRA %.1f clipped %d'%(len(x)/SR,i,p,l,(np.abs(x)>.999).sum()));print(' bands',bands(x));print(' seam ',seam(x))
    ms=(x[:,0]+x[:,1])/2;sd=(x[:,0]-x[:,1])/2;print(' mono-safe: side/mid %.1f dB; mono sum loses %.1f dB'%(10*np.log10((sd**2).mean()/(ms**2).mean()),i-lufs(np.repeat(ms[:,None],2,1))[0]))
    w=int(2*SR);print(' level by 2 s:',' '.join('%.0f'%(20*np.log10(np.sqrt((x[k:k+w]**2).mean())+1e-9)) for k in range(0,len(x)-w//2,w)));return x
if __name__=='__main__':
    fs=sys.argv[1:];fig,ax=plt.subplots(len(fs),1,figsize=(17,5.2*len(fs)))
    for a,f in zip(np.atleast_1d(ax),fs):
        x=report(f);F,Tt,Z=signal.spectrogram(x.mean(1),SR,nperseg=8192,noverlap=6144);a.pcolormesh(Tt,F,10*np.log10(Z+1e-12),vmin=-100,vmax=-35,cmap='magma',shading='auto');a.set_yscale('log');a.set_ylim(35,16000);a.set_title(os.path.basename(f))
    plt.tight_layout();plt.savefig(H+'/out/spec.png',dpi=60)
