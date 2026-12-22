# ends341.py <folder, a copy of v3.4>: v3.4.1. Streets that stopped short of the street they point to are joined; nothing else changes.
import json,math,sys
D=sys.argv[1]+'/';J=lambda n:json.load(open(D+n+'.json'))
def save(n,d): open(D+n+'.json','w').write(json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('},{','},\n{'))
A=math.radians(21);g=lambda u,v:[round(u*math.cos(A)-v*math.sin(A),2),round(u*math.sin(A)+v*math.cos(A),2)]
R=J('roads');RR={r['id']:r for r in R};r2=lambda v:round(v,2)
def near(x,z,a,b): dx,dz=b[0]-a[0],b[1]-a[1];l=dx*dx+dz*dz or 1;t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/l));return math.hypot(x-a[0]-t*dx,z-a[1]-t*dz),[r2(a[0]+t*dx),r2(a[1]+t*dz)]
def cross(a,d,other): # where the line from a in direction d meets the middle of the other street
    best=None
    for p,q in zip(RR[other]['pts'],RR[other]['pts'][1:]):
        ex,ez=q[0]-p[0],q[1]-p[1];k=d[0]*ez-d[1]*ex
        if abs(k)<1e-6: continue
        t=((p[0]-a[0])*ez-(p[1]-a[1])*ex)/k;s=((p[0]-a[0])*d[1]-(p[1]-a[1])*d[0])/k
        if t>0 and -.01<=s<=1.01 and (best is None or t<best[0]): best=(t,[r2(a[0]+d[0]*t),r2(a[1]+d[1]*t)])
    return best[1]
done=[]
def front(i,p): r=RR[i];r['pts'].insert(0,p);r['y'].insert(0,r['y'][0]);done.append(dict(id=i,to=p))
a,b=RR['vicus-tuscus']['pts'][:2];front('vicus-tuscus',cross(a,(a[0]-b[0],a[1]-b[1]),'via-sacra'))
a,b=RR['lacus-juturnae']['pts'][:2];front('lacus-juturnae',cross(a,(a[0]-b[0],a[1]-b[1]),'via-sacra'))
a=RR['post-aemiliam']['pts'][0];front('post-aemiliam',min(near(*a,p,q) for p,q in zip(RR['argiletum-forum']['pts'],RR['argiletum-forum']['pts'][1:]))[1])
RR['argiletum-foot']['pts'].append(list(RR['argiletum-forum']['pts'][0]));RR['argiletum-foot']['y'].append(0);done.append(dict(id='argiletum-foot',to=RR['argiletum-forum']['pts'][0]))
i='lane-vicus-tuscus-3a1-1';r=RR[i];e=0 if math.dist(r['pts'][0],(-50.47,52.47))<.1 else -1;p=min(near(*r['pts'][e],a,b) for a,b in zip(RR['post-iuliam']['pts'],RR['post-iuliam']['pts'][1:]))[1]
p=[r2(p[0]-.82),r2(p[1]-.32)] # along post-iuliam, clear of p7367
if e: r['pts'].append(p);r['y'].append(0)
else: r['pts'].insert(0,p);r['y'].insert(0,0)
done.append(dict(id=i,to=p))
RR['lacus-juturnae']['openEnd']=['last'];RR['via-nova']['openEnd']=['last']
op=['lacus-juturnae: its south end, before the spring and Vesta','via-nova: its east end, before the door of the Vestals']
save('roads',R);M=J('meta');M['version']='v3.4.1';save('meta',M)
save('changes',dict(version='3.4.1',since='3.4',what=['Five streets are joined to the street they point to','Two ends stay ends and get openEnd: no round kerb, the paving runs out into the slabs. No source read says so: between Castor, the spring and Vesta there is no room for a street in this plan'],joined=done,open_ends=op,houses='none changed',before=J('changes')))
P=J('plots');L=J('landmarks')
def inside(o,x,z,m): u=x-o['x'],z-o['z'];c,s=math.cos(o['yaw']),math.sin(o['yaw']);return abs(u[0]*c-u[1]*s)<o['w']/2+m and abs(u[0]*s+u[1]*c)<o['d']/2+m
SP=J('forum-turn')['game_spots']
for d in done:
    r=RR[d['id']];q=r['pts'];h=r['half'];bad=set();near_s=set();k=[(a,b) for a,b in zip(q,q[1:]) if d['to'] in(a,b)]
    for a,b in k:
        for t in range(21):
            x,z=a[0]+(b[0]-a[0])*t/20,a[1]+(b[1]-a[1])*t/20
            bad|={o['id'] for o in P+[l for l in L if l.get('w') and not l.get('open')] if abs(o['x']-x)<90 and abs(o['z']-z)<90 and inside(o,x,z,h-.05)};near_s|={s['key'] for s in SP if math.dist(s['new'],(x,z))<h}
    print(d,'touches',bad,'game spots on it',near_s)
