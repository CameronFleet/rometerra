# archpiers.py <folder> [id yaw]: does any street or house run into a pier of an arch? (negative = metres of overlap)
import json,math,sys
D=sys.argv[1]+'/';J=lambda n:json.load(open(D+n+'.json'));R=J('roads');PL=J('plots');o={l['id']:l for l in J('landmarks')}
for a in o.values():
    if a.get('kind')!='arch': continue
    y=float(sys.argv[3]) if len(sys.argv)>3 and sys.argv[2]==a['id'] else a['yaw'];f=(math.sin(y),math.cos(y));w=(f[1],-f[0])
    for side in(1,-1):
        P=[(a['x']+w[0]*side*u+f[0]*v,a['z']+w[1]*side*u+f[1]*v) for i in range(13) for u in [a['opening']/2+(a['w']-a['opening'])/2*i/12] for v in [a['d']*(j/12-.5) for j in range(13)]]
        def near(p,q,r): dx,dz=r[0]-q[0],r[1]-q[1];l=dx*dx+dz*dz or 1;t=max(0,min(1,((p[0]-q[0])*dx+(p[1]-q[1])*dz)/l));return math.hypot(p[0]-q[0]-t*dx,p[1]-q[1]-t*dz)
        g=[]
        for r in R:
            for i,(b,c) in enumerate(zip(r['pts'],r['pts'][1:])):
                if min(math.dist(b,(a['x'],a['z'])),math.dist(c,(a['x'],a['z'])))<60: g.append((round(min(near(p,b,c) for p in P)-r['half'],1),r['id'],[b,c]))
        g.sort(key=lambda q:q[0]);seen={}
        for q in g: seen.setdefault(q[1],q)
        bad=[q for q in seen.values() if q[0]<-.1]
        if bad or len(sys.argv)>3 and sys.argv[2]==a['id']: print(a['id'],a['name'],'yaw',y,'side',side,'pier centre',[round(a['x']+w[0]*side*(a['opening']+a['w'])/4,1),round(a['z']+w[1]*side*(a['opening']+a['w'])/4,1)],bad[:4])
