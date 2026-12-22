import sys,math,json
sys.path.insert(0,__file__.rsplit('/',1)[0]);import los
S=[v['id'] for v in json.load(open(__file__.rsplit('/',1)[0]+'/outline.json'))['villas']]
pts=[(x,z) for x in range(-4,46,4) for z in range(-46,22,4) if not any(abs((x-o[1])*math.cos(o[5])-(z-o[2])*math.sin(o[5]))<o[3]/2+1 and abs((x-o[1])*math.sin(o[5])+(z-o[2])*math.cos(o[5]))<o[4]/2+1 for o in los.OB)]
def share(p,y,skip=()): ok=[q for q in pts if los.line(p,y,q,.8,S+list(skip))[0]>0];return len(ok),ok
print(len(pts),'points of paving')
A=(111.9,133.96)
for up in(0,2.6,4.5):
    n,ok=share(A,24.2+up+1.6);print('terrace west end +',up,n,ok[:40])
i=next(k for k,o in enumerate(los.OB) if o[0]=='regia');o=los.OB[i]
for h in(7,6):
    los.OB[i]=o[:7]+(h,);n,ok=share(A,24.2+2.6+1.6);print('regia',h,n,{k:'%.1f %s'%los.line(A,28.4,t,.8,S)[:2] for k,t in los.T.items()})
los.OB[i]=o
for p in((92,146),(76,120),(56,122)): print(p,share(p,los.Y(*p)+1.6)[0])
