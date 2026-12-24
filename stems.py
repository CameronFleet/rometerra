"""How loud and how bright each part really is while it plays: catches a stem that is missing, buried or muffled."""
import sys,importlib
from players import *
for n in sys.argv[1:]:
    x,_,_,st=importlib.import_module(n).make();MIDI.clear();print('##',n)
    for k,v in st.items():
        f=np.fft.rfftfreq(len(v),1/SR);P=(np.abs(np.fft.rfft(v,axis=0))**2).sum(1);c=np.cumsum(P)/P.sum();pk=np.abs(v).max()
        print('  %-12s loud %.1f crest-peak %.1f | half the energy below %5.0f Hz, 95%% below %5.0f Hz, >2k %.1f%%'%(k,kw(v),20*np.log10(pk),f[np.searchsorted(c,.5)],f[np.searchsorted(c,.95)],100*P[f>2000].sum()/P.sum()))
