# turn.py: what a turn of the Roman Forum, or of the imperial forums, by 21 degrees would touch. A rough count; changes nothing.
import json,math,sys
V='v3.3.3/';J=lambda n:json.load(open(V+n+'.json'));L=[l for l in J('landmarks') if l.get('w')]+J('arches');P=J('plots');R=J('roads');H=J('hills');B={l['id']:l for l in L};QS=[(q['id'],q['x'],q['z']) for q in J('places')]+[(q['id'],*q['at']) for q in J('quest-places')['places'] if 'at' in q];SH=[s for s in J('shrines')];W=J('retaining')+J('rock')
def Y(x,z): i=round((x-H['origin'][0])/H['step']);j=round((z-H['origin'][1])/H['step']);return H['heights'][j*H['columns']+i]
def cor(o,m=0): c,s=math.cos(o.get('yaw') or 0),math.sin(o.get('yaw') or 0);return [(o['x']+a*(o['w']/2+m)*c+b*(o['d']/2+m)*s,o['z']-a*(o['w']/2+m)*s+b*(o['d']/2+m)*c) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]
def hit(a,b):
    for p in(a,b):
        for i in range(4):
            nx,nz=p[(i+1)%4][1]-p[i][1],p[i][0]-p[(i+1)%4][0];A=[nx*q[0]+nz*q[1] for q in a];C=[nx*q[0]+nz*q[1] for q in b]
            if max(A)<=min(C) or max(C)<=min(A): return False
    return True
def ins(p,x,z):
    s=[(b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]) for a,b in zip(p,p[1:]+p[:1])];return all(v>=0 for v in s) or all(v<=0 for v in s)
def turn(o,c,t): x,z=o['x']-c[0],o['z']-c[1];return dict(o,x=c[0]+x*math.cos(t)-z*math.sin(t),z=c[1]+x*math.sin(t)+z*math.cos(t),yaw=(o.get('yaw') or 0)-t)
def hull(P):
    P=sorted(set(P));h=[]
    for Q in(P,P[::-1]):
        k=[]
        for p in Q:
            while len(k)>1 and (k[-1][0]-k[-2][0])*(p[1]-k[-2][1])-(k[-1][1]-k[-2][1])*(p[0]-k[-2][0])<=0: k.pop()
            k.append(p)
        h+=k[:-1]
    return h
def case(name,ids,c,t):
    S=[B[i] for i in ids];T=[turn(o,c,t) for o in S];C=[cor(o,1) for o in T];old=[cor(o,1) for o in S];hu=hull([q for p in C+old for q in p]);hn=hull([q for p in C for q in p])
    go=[p for p in P if any(hit(cor(p),q) for q in C)];keep=[p for p in P if p in go and p.get('keep')]
    near=[p for p in P if p not in go and ins(hu,p['x'],p['z'])]
    coll=sorted({(o['id'],a['id']) for a,q in zip(T,C) for o in L if o['id'] not in ids and hit(cor(o),q)});own=sorted({(a['id'],b['id']) for i,a in enumerate(T) for b in T[:i] if hit(cor(a,-.5),cor(b,-.5))})
    rd=[r for r in R if any(ins(q,*p) for q in C for p in r['pts'])];rh=[r for r in R if any(ins(hu,*p) for p in r['pts'])]
    y={a['id']:round(max(Y(q[0],q[1]) for q in cor(a)+[(a['x'],a['z'])]),1) for a in T};y={k:v for k,v in y.items() if v>1.5+(B[k].get('floor') or 0)}
    ql=[q[0] for q in QS if ins(hu,q[1],q[2])];sl=[s for s in SH if ins(hu,s['x'],s['z'])]
    print('##',name,'landmarks',len(ids),'| houses under the turned buildings',len(go),'keep',[p['keep'] for p in keep],'shops',sum(p['model'].split('/')[0] in('taberna','thermopolium','bakery','fullonica','workshop') for p in go),'| other houses in the turned ground',len(near),'keep',[p['keep'] for p in near if p.get('keep')])
    print('  streets under buildings',len(rd),[r['id'] for r in rd if r['cls'] in('artery','via','street')],'streets in the ground',len(rh),'| quest',ql,'| shrines',len(sl));print('  collides',coll,'\n  high ground',y,'\n  walls',len([w for w in W if any(ins(q,*p) for q in C for p in w['pts'])]))
    print('  furthest move %.0f m'%max(math.hypot(a['x']-b['x'],a['z']-b['z']) for a,b in zip(S,T)))
if len(sys.argv)<2: print([(l['id'],round(l['x']),round(l['z']),l['w'],l['d'],round(l.get('yaw') or 0,2)) for l in L if -140<l['x']<260 and -330<l['z']<110]);sys.exit()
A=sys.argv[1].split(',');I=sys.argv[2].split(',');t=math.radians(21)
case('A',A,(20,-12),t);cx=sum(B[i]['x'] for i in I)/len(I);cz=sum(B[i]['z'] for i in I)/len(I);case('B',I,(cx,cz),-t);case('B2 (about the corner by the Curia)',I,(10,-90),-t)
