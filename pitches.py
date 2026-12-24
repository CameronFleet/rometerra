import engine as E
from engine import *
O='vsco/Woodwinds/Oboe/'
T=dict(oboe=(O+'Vib',),oboeN=(O+'Sus',),oboeS=(O+'Stacc',),clar=('vsco/Woodwinds/Clarinet/susLong',),bsn=('vsco/Woodwinds/Bassoon/vib',),horn=('vsco/Brass/F Horn/sus',),hornS=('vsco/Brass/F Horn/stac',),tbn=('vsco/Brass/Tenor Trombone/sus',),cello=('vsco/Strings/Cello Section/susvib',),spic=('vsco/Strings/Cello Section/spic',),cb=('vsco/Strings/Solo Contrabass/SusNV',),cbp=('vsco/Strings/Solo Contrabass/Pizz',),vla=('vsco/Strings/Viola Section/susvib',),org=("vcsl/Aerophones/Edge-blown Aerophones/Renaissance Organ/Full",),org8=("vcsl/Aerophones/Edge-blown Aerophones/Renaissance Organ/8'",),oc=('vcsl/Aerophones/Edge-blown Aerophones/Ocarina, Typical/Sustains/SusVib',),rec=('vcsl/Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib',),harp=('vcsl/Chordophones/Composite Chordophones/Folk Harp',))
if __name__=='__main__':
  for k,a in T.items():
    a=(a[0],'*.wav',r'_([A-G]#?)(-?\d)')
    try:
      i=Inst(*a);ok=[E.octave_ok(load(z['f'])[0].mean(1),z['no']) for z in i.z]
      print(k,'%.1f-%.1f'%(min(z['m'] for z in i.z),max(z['m'] for z in i.z)),'cents',' '.join('%d'%round(100*(z['m']-z['no'])) for z in i.z),'| periodic at the named octave: %.2f, at half: %.2f'%tuple(np.median(ok,0)))
    except AssertionError as e: print('MISSING',k)
  json.dump(E._pc,open(CACHE,'w'))
