import sys,importlib,time
from players import *
def go(name):
    t=time.time();m=importlib.import_module(name);x,_,bpm,st=m.make();save_midi(H+f'/out/{name}.mid',bpm)
    y,gr=master(x);i,p,l=lufs(y);sf.write(H+f'/out/{name}.wav',y,SR,'PCM_24');print(name,'%.2fs'%(len(y)/SR),'LUFS %.1f peak %.1f LRA %.1f limiter %.1f dB'%(i,p,l,gr),'took %.0fs'%(time.time()-t));json.dump(_pcs(),open(CACHE,'w'))
    return y,st
def _pcs():
    import engine;return engine._pc
if __name__=='__main__':
    for n in sys.argv[1:]: go(n)
