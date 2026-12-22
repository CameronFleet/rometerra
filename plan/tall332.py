# tall332.py <folder, a copy of v3.3.1> <swaps.json>: v3.3.2. Some low houses on the streets become tall ones on the same lots, so that no long row is low only.
import json,math,sys,collections
D=sys.argv[1]+'/';J=lambda n:json.load(open(D+n+'.json'));S=json.load(open(sys.argv[2]))
def save(n,d): open(D+n+'.json','w').write(json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('},{','},\n{'))
PL=J('plots');P={p['id']:p for p in PL};R={r['id']:r for r in J('roads')};BS=J('blind-sides')
B={'Capitoline':(-262,-262,-30,76),'Palatine':(-60,60,262,412),'Quirinal':(-20,-780,420,-236)}
hill=lambda p:next((k for k,b in B.items() if b[0]<p['x']<b[2] and b[1]<p['z']<b[3]),'')
def near(x,z,a,b):
    dx,dz=b[0]-a[0],b[1]-a[1];l=dx*dx+dz*dz or 1;t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/l));return math.hypot(x-a[0]-t*dx,z-a[1]-t*dz),t*math.sqrt(l),(x-a[0])*dz-(z-a[1])*dx
steps=[(a,b) for r in R.values() if r['id'].startswith('steps-aventine') for a,b in zip(r['pts'],r['pts'][1:])]
VIEW=[((-106,3),(10,-5),26),((24,122),(0,-10),26),((-330,640),(-420,600),29),((178,-262),(240,-120),30),((372,-452),(250,-350),21),((362,-30),(180,-60),16),((322,345),(200,330),20)]
why=collections.Counter();out=[]
TALL={'insula/balcony','insula/tower','insula/row'}
def place(p):
    r=R.get(p['street']);best=None;run=0
    for a,b in zip(r['pts'],r['pts'][1:]):
        d,t,k=near(p['x'],p['z'],a,b)
        if best is None or d<best[0]: best=(d,run+t,k>0)
        run+=math.dist(a,b)
    return r['id'],best[2],best[1]
for s in S:
    p=P[s['id']];assert p['model']==s['from'] and not p.get('keep') and (p['w'],p['d'])==(14,12)
    dom=s['from'].startswith('domus');h=hill(p);to=s['to']
    if h=='Palatine' or dom and h: why['kept low: '+h]+=1;continue
    if any(near(p['x'],p['z'],a,b)[0]<32 for a,b in steps): why['kept low: Aventine street of steps']+=1;continue
    if dom and R[p['street']]['cls']=='lane': why['kept low: a domus on a lane']+=1;continue
    top=p['y']+15.4
    v=[1 for a,b,eye in VIEW for d,t,_ in [near(p['x'],p['z'],a,b)] if d<12 and t>2 and top>eye-0.15*t]
    if v: why['kept low: in a view']+=1;continue
    if to=='insula/tower' and p['y']>.5: to='insula/balcony';why['tower to balcony on a slope']+=1
    out.append(dict(id=p['id'],was=p['model'],model=to));why[p['model']+' to '+to]+=1
def stats():
    side=collections.defaultdict(list)
    for p in PL:
        if p.get('street') in R and 'street' in p.get('front',''): r,k,s=place(p);side[r,k].append((s,p['model'] in TALL))
    g={}
    for (r,k),l in side.items():
        c=R[r]['cls'];q=g.setdefault(c,dict(houses=0,far=0,rows=0,rows_no_tall=0,rows4=0,rows4_no_tall=0));T=[s for s,t in l if t];reach=dict(artery=22,via=22,street=30).get(c,45)
        q['houses']+=len(l);q['far']+=sum(min([abs(s-t) for t in T],default=999)>reach for s,_ in l);q['rows']+=1;q['rows_no_tall']+=not T
        if len(l)>3: q['rows4']+=1;q['rows4_no_tall']+=not T
    return g
a=stats()
for q in out:
    p=P[q['id']];p['model']=q['model'];p['trade']='INSVLA'
b=stats();ids={q['id'] for q in out};n=0
for q in BS:
    if q['plot'] in ids: q['model']=P[q['plot']]['model'];q['high']=15.4 if q['model']=='insula/tower' else 12.6;n+=1
save('plots',PL);save('blind-sides',BS);M=J('meta');M['version']='v3.3.2';save('meta',M);C=J('changes')
save('changes',dict(version='3.3.2',since='3.3.1',what=['Low houses that become tall ones; lots, fronts, streets and numbers stay'],houses=out,before=C))
print(len(S),'proposed,',len(out),'taken');print(dict(why))
for k in a: print(k,'before',a[k],'\n   after',b[k])
print('blind sides',n,'domus left',sum(p['model'].startswith('domus') for p in PL))
