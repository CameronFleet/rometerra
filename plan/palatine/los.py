# sight lines from the Palatine's northern edge down to the Forum's paving
import json,math
V='/Users/cameronfleet/rome-models/plan/v3.3.3/';J=lambda n:json.load(open(V+n+'.json'));FF=J('hills-fine');CO=J('hills')
def grid(h,x,z):
    i=(x-h['origin'][0])/h['step'];j=(z-h['origin'][1])/h['step'];a,b=int(i),int(j)
    if i<0 or j<0 or a>=h['columns']-1 or b>=h['rows']-1: return None
    u,v=i-a,j-b;H=h['heights'];k=b*h['columns']+a;C=h['columns'];return (H[k]*(1-u)+H[k+1]*u)*(1-v)+(H[k+C]*(1-u)+H[k+C+1]*u)*v
def Y(x,z):
    for h in FF:
        y=grid(h,x,z)
        if y is not None: return y
    return grid(CO,x,z)
TALLH={'insula/tower':15.4,'insula/balcony':14.5,'insula/row':15.4,'insula/leaning':12.6}
OB=[(l['id'],l['x'],l['z'],l['w'],l['d'],l['yaw'],l['floor'] or 0,(l['floor'] or 0)+l['h']) for l in J('landmarks') if l.get('w') and l.get('h') and not l.get('open') and -150<l['x']<260 and -120<l['z']<200]
OB+=[(p['id'],p['x'],p['z'],p['w'],p['d'],p['yaw'],p['y'],p['y']+TALLH.get(p['model'],9.8)) for p in J('plots') if -150<p['x']<260 and -120<p['z']<200]
T={'before the Rostra':(12,-22),'middle of the Forum':(24,-14),'north side by the Curia':(14,-42),'east end':(42,2)}
def line(a,ya,b,yb,skip=()):
    L=math.dist(a,b);n=int(L/.5);best=(99,'',0)
    for i in range(3,n-1):
        t=i/n;x=a[0]+(b[0]-a[0])*t;z=a[1]+(b[1]-a[1])*t;y=ya+(yb-ya)*t;d=t*L
        if d>3:
            c=y-Y(x,z)
            if L-d>3 and c<best[0]: best=(c,'ground',d)
        for o in OB:
            if o[0] in skip: continue
            c,s=math.cos(o[5]),math.sin(o[5]);p,q=x-o[1],z-o[2]
            if abs(p*c-q*s)<o[3]/2 and abs(p*s+q*c)<o[4]/2 and y-o[7]<best[0]: best=(y-o[7],o[0],d)
    return best
if __name__=='__main__':
    H=('house-cicero','house-quintus','house-hortensius','house-clodia','house-caelius','house-scaurus');R=[]
    for x in range(20,190,4):
        for z in range(110,172,2):
            g=Y(x,z)
            if g<22: continue
            v={k:line((x,z),g+1.6,p,.8,H) for k,p in T.items()};R.append((sum(q[0]>.3 for q in v.values()),min(q[0] for q in v.values()),x,z,round(g,1),{k[:9]:(round(q[0],1),q[1]) for k,q in v.items()}))
    R.sort(key=lambda r:(-r[0],-r[1]))
    for r in R[:8]: print(r)
    print('--- best per x');s=set()
    for r in sorted(R,key=lambda r:(r[2],-r[0],-r[1])):
        if r[2] not in s: s.add(r[2]);print(r)
