# mend.py <plan folder> <out.json>: joins dead ends to other streets, opens lanes a house stands on. Houses never move.
import json,math,sys,heapq,re
D=sys.argv[1]+'/';J=lambda n:json.load(open(D+n+'.json'))
R={r['id']:r for r in J('roads')};P=J('plots');L=J('landmarks')+J('arches');G=J('planting');WL=J('retaining')+J('rock');h=J('hills');C=h['columns'];s=h['step'];H=h['heights'];ox,oz=h['origin'];Q=J('quest-places')['places'];LA=J('latrines')
G2=json.load(open('/Users/cameronfleet/rome-models/plan/v3.1/water.json')) if 0 else None
X0,Z0,X1,Z1=-1740,-1420,1740,1330;NX=X1-X0;NZ=Z1-Z0
def Y(x,z):
    a=max(0,min(C-1.01,(x-ox)/s));b=max(0,min(h['rows']-1.01,(z-oz)/s));i=int(a);j=int(b);u=a-i;v=b-j;k=j*C+i;return (H[k]*(1-u)+H[k+1]*u)*(1-v)+(H[k+C]*(1-u)+H[k+C+1]*u)*v
def near(x,z,a,b):
    dx,dz=b[0]-a[0],b[1]-a[1];l=dx*dx+dz*dz or 1;t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/l));return math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)
FINE=J('hills-fine')
hard=bytearray(NX*NZ);yard=bytearray(NX*NZ)
def rect(o,m,arr=hard):
    c,q=math.cos(o['yaw']),math.sin(o['yaw']);w,d=o['w']/2+m,o['d']/2+m;r=math.hypot(w,d)
    for x in range(int(o['x']-r),int(o['x']+r)+2):
        for z in range(int(o['z']-r),int(o['z']+r)+2):
            a,b=x-o['x'],z-o['z']
            if abs(a*c-b*q)<w and abs(a*q+b*c)<d and X0<=x<X1 and Z0<=z<Z1: arr[(z-Z0)*NX+x-X0]=1
def poly(p,arr):
    xs=[q[0] for q in p];zs=[q[1] for q in p]
    for z in range(int(min(zs)),int(max(zs))+2):
        cr=sorted(a[0]+(z+.01-a[1])*(b[0]-a[0])/(b[1]-a[1]) for a,b in zip(p,p[1:]+p[:1]) if (a[1]>z+.01)!=(b[1]>z+.01))
        for a,b in zip(cr[::2],cr[1::2]):
            for x in range(math.ceil(a),int(b)+1):
                if X0<=x<X1 and Z0<=z<Z1: arr[(z-Z0)*NX+x-X0]=1
for p in P: rect(p,.35)
for o in L: rect(o,1.0)
for o in LA: rect(o,.3)
for g in G: poly(g['poly'],yard if g['id'].startswith('yard') else hard)
for w in WL:
    a,b=w['pts'][0],w['pts'][-1];ln=math.dist(a,b) or 1;rect(dict(x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,w=ln+1,d=2.4,yaw=math.atan2(-(b[1]-a[1]),b[0]-a[0])),0)
for r in R.values():
    if r['steps']:
        a,b=r['pts'][0],r['pts'][-1];ln=math.dist(a,b);rect(dict(x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,w=ln-2,d=r['half']*2+1.4,yaw=math.atan2(-(b[1]-a[1]),b[0]-a[0])),0)
T=[(float(a),float(b),4) for a,b in re.findall(r"\[\s*(-?[\d.]+),\s*(-?[\d.]+),\s*'",open('/Users/cameronfleet/rome-game-bigger/places-2.js').read())]+[(q['at'][0],q['at'][1],q.get('r') or max(q['box'])/2) for q in Q if q.get('at') and not q.get('plot')]
NMOVED=len(T);KG=json.load(open('/Users/cameronfleet/rome-models/plan/kept-ground.json'));T+=[tuple(k) for k in KG['kept']]
for ln,m in [(KG['river'],23)]+[(w,3.5) for w in KG['walls']]: # the river and the city walls
    for a,b in zip(ln,ln[1:]):
        for x in range(int(min(a[0],b[0])-m),int(max(a[0],b[0])+m)+2):
            for z in range(int(min(a[1],b[1])-m),int(max(a[1],b[1])+m)+2):
                if X0<=x<X1 and Z0<=z<Z1 and near(x,z,a,b)<m: hard[(z-Z0)*NX+x-X0]=1
for x,z,r in T: rect(dict(x=x,z=z,w=2*r,d=2*r,yaw=0),0)
def dist(arr,cap=4):  # clearance in cells (chebyshev-ish), small cap
    d=[cap if not v else 0 for v in arr]
    return d
blocked=lambda x,z,m:any(hard[(z+j-Z0)*NX+x+i-X0] for i,j in RING[m])
RING={m:[(i,j) for i in range(-3,4) for j in range(-3,4) if math.hypot(i,j)<=m] for m in(1.3,2.2)}
CELL={}
def put(r):
    for a,b in zip(r['pts'],r['pts'][1:]):
        n=max(1,int(math.dist(a,b)))
        for t in range(n+1):
            x=a[0]+(b[0]-a[0])*t/n;z=a[1]+(b[1]-a[1])*t/n;k=int(r['half']);
            for i in range(-k,k+1):
                for j in range(-k,k+1):
                    if math.hypot(i,j)<=r['half']: CELL.setdefault((round(x)+i,round(z)+j),set()).add(r['id'])
for r in R.values(): r['was']=dict(pts=[*r['pts']],y=[*r['y']])
for r in R.values(): put(r)
ENT=[t['at'] for o in L for t in o.get('entrances',[])]
def isdead(rid,p,half):
    if abs(p[0])>1690 or p[1]<-1375 or p[1]>1285: return False
    if min(math.dist(p,e) for e in ENT)<12: return False
    m=int(half+1.5)
    for i in range(-m,m+1):
        for j in range(-m,m+1):
            if math.hypot(i,j)<=half+1 and CELL.get((round(p[0])+i,round(p[1])+j),set())-{rid}: return False
    return True
def route(p,ok,m,far,soft,goal=None):
    st=(round(p[0]),round(p[1]));best={st:0};prev={};hq=[(0,st)];seen=set()
    while hq:
        c,u=heapq.heappop(hq)
        if u in seen: continue
        seen.add(u)
        if u!=st and ok(u):
            o=[u]
            while u in prev: u=prev[u];o.append(u)
            return c,o[::-1]
        if c>far: return None
        yu=Y(*u)
        for i in(-1,0,1):
            for j in(-1,0,1):
                if not(i or j): continue
                v=(u[0]+i,u[1]+j)
                if v in seen or not(X0+5<v[0]<X1-5 and Z0+5<v[1]<Z1-5): continue
                if math.dist(v,st)>(2.5 if m>2 else 4.5) and blocked(v[0],v[1],m): continue
                if hard[(v[1]-Z0)*NX+v[0]-X0]: continue
                y=yard[(v[1]-Z0)*NX+v[0]-X0]
                if y and not soft: continue
                l=math.hypot(i,j);g=abs(Y(*v)-yu)/l
                if g>.21: continue
                e=c+l*(1+(0 if g<.11 else 3 if g<.18 else 8)+y)
                if e<best.get(v,1e9): best[v]=e;prev[v]=u;heapq.heappush(hq,(e,v))
    return None
def clear(a,b,m):
    n=max(1,int(math.dist(a,b)*2))
    return all(not blocked(round(a[0]+(b[0]-a[0])*t/n),round(a[1]+(b[1]-a[1])*t/n),m) for t in range(n+1))
def simple(o,m):
    out=[o[0]];i=0
    while i<len(o)-1:
        j=len(o)-1
        while j>i+1 and not (clear(o[i],o[j],m-.35) and math.dist(o[i],o[j])<40): j-=1
        out.append(o[j]);i=j
    return out
RING.update({m-.35:[(i,j) for i in range(-3,4) for j in range(-3,4) if math.hypot(i,j)<=m-.35] for m in(1.3,2.2)})

def cut(r,s0,s1):  # the part of a line from s0 to s1
    o=[];s=0
    for a,b in zip(r['pts'],r['pts'][1:]):
        l=math.dist(a,b);at=lambda v:[round(a[0]+(b[0]-a[0])*v,2),round(a[1]+(b[1]-a[1])*v,2)]
        if s+l>s0 and s<s1:
            if not o: o.append(at(max(0,(s0-s)/l)))
            o.append(at(min(1,(s1-s)/l)))
        s+=l
    return o
def unput(rid):
    for v in CELL.values(): v.discard(rid)
def yy(r):
    known={tuple(p):y for p,y in zip(r.get('was',r)['pts'],r.get('was',r).get('y',[]))} if r.get('own') else {}
    r['y']=[known.get(tuple(q),round(Y(*q),2)) for q in r['pts']]
def doors(rid,r):
    o=[]
    for p in P:
        if p['street']!=rid: continue
        x=p['x']+math.sin(p['yaw'])*p['d']/2;z=p['z']+math.cos(p['yaw'])*p['d']/2;s=0;b=(99,0)
        for a,c in zip(r['pts'],r['pts'][1:]):
            l=math.dist(a,c);dx,dz=c[0]-a[0],c[1]-a[1];tt=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/(l*l or 1)));d=near(x,z,a,c)
            if d<b[0]: b=(d,s+tt*l)
            s+=l
        o.append(b[1])
    return sorted(o)
def dense(r):
    o=[]
    for a,b in zip(r['pts'],r['pts'][1:]):
        n=max(1,round(math.dist(a,b)));o+=[(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n)]
    return o+[tuple(r['pts'][-1])]
if __name__=='__main__':
    log=[];changed={};dropped=[]
    # 0. hill streets had heights at their corners only: now one every 3 m, from the ground
    HAND=re.compile(r'^(clivus-capitolinus|clivus-asyli|clivus-victoriae|clivus-palatinus|asylum-lane|river-|steps-|viminal-|patricius-|iugarius-head|jupiter-)|-(walk|foot|door|tip)$');low=[]
    for rid,r in R.items():
        if r['steps'] or not r.get('own') or HAND.search(rid): continue
        q=dense(r);n=len(q);g=[Y(*v) for v in q];g=[sum(g[max(0,i-2):i+3])/len(g[max(0,i-2):i+3]) for i in range(n)]
        k=sorted(set(list(range(0,n,3))+[n-1]));unput(rid);r['pts']=[[round(q[i][0],2),round(q[i][1],2)] for i in k];r['y']=[round(g[i],2) for i in k];r['was']=dict(pts=[*r['pts']],y=[*r['y']]);put(r);low.append(rid)
    print('heights from the ground',len(low))
    # 1. ends that run up into a bank past the last door
    for rid,s1 in [('lane-alta-semita-1a2-28',12),('lane-via-flaminia-urbs-4b4-468',9),('lane-vicus-pallacinae-10b2-352',44)]:
        r=R[rid];unput(rid);r['pts']=cut(r,0,s1);yy(r);put(r);changed[rid]='shortened: it ran '+('into a house' if 'campana' in rid else 'up into the bank')+' past its last door'
    unput('lane-via-campana-2b4-238');del R['lane-via-campana-2b4-238'];dropped.append('lane-via-campana-2b4-238')
    # 2. lanes a house, a wall or a closed plot stands on: led round it
    for rid,r in list(R.items()):
        if rid not in('lane-via-praenestina-2-2a1-159','lane-via-campana-2b4-238','lane-via-flaminia-urbs-4b3-467'): continue
        q=dense(r);n=len(q);bad=[i for i,(x,z) in enumerate(q) if 2<i<n-3 and X0+5<x<X1-5 and Z0+5<z<Z1-5 and blocked(round(x),round(z),1.3)]
        if not bad: continue
        # is it really shut? look for any free way across the paving
        shut=[]
        for i in bad:
            x,z=q[i];a,b=q[max(0,i-1)],q[min(n-1,i+1)];l=math.dist(a,b) or 1;nx,nz=-(b[1]-a[1])/l,(b[0]-a[0])/l
            if all(blocked(round(x+nx*k),round(z+nz*k),1.3) for k in [v*.5 for v in range(-int(r['half']*2),int(r['half']*2)+1)]): shut.append(i)
        if not shut or r['carts']:
            if shut: log.append(f'cart road {rid} shut at {[round(v) for v in q[shut[0]]]}')
            continue
        groups=[[shut[0]]]
        for v in shut[1:]:
            if v-groups[-1][-1]>8: groups.append([v])
            else: groups[-1].append(v)
        for shut in groups[::-1]:
          q=dense(r);n=len(q);i0=shut[0]
          while i0>0 and blocked(round(q[i0][0]),round(q[i0][1]),2.2): i0-=1
          i1=shut[-1]
          while i1<n-1 and blocked(round(q[i1][0]),round(q[i1][1]),2.2): i1+=1
          if i1-i0>120 or i0==0 or i1==n-1:
              # shut at its very end: shorten it there
              if i0==0 and i1<n-9: s0,s1=i1,n
              elif i1==n-1 and i0>8: s0,s1=0,i0
              else: log.append(f'{rid} is shut and has no way round, {i0}-{i1} of {n}'); continue
              unput(rid);r['pts']=cut(r,s0,s1);yy(r);put(r);changed[rid]='shortened: a house or wall stood on its end';continue
          g=q[i1];got=route(q[i0],lambda u:math.dist(u,g)<1.5,1.3,3*(i1-i0)+40,0) or route(q[i0],lambda u:math.dist(u,g)<1.5,1.3,3*(i1-i0)+60,1)
          if got:
              o=simple(got[1],1.3);unput(rid);A=cut(r,0,i0) if i0 else [];B=cut(r,i1,n+5);r['pts']=A+[list(map(float,v)) for v in o[1:-1]]+B;yy(r);put(r);changed[rid]='led round a house or wall'
          else: # split it: two lanes that both end at the obstacle
              A=cut(r,0,i0);B=cut(r,i1,n+5);unput(rid);r['pts']=A;yy(r);put(r);nid=rid+'-b';R[nid]=dict(r,id=nid,key=nid,pts=B);yy(R[nid]);put(R[nid]);changed[rid]='split where a house stands on it';changed[nid]='second part of '+rid
    print('shut or shortened',len(changed),list(changed.items()));print('\n'.join(log))
    # 3. dead ends
    todo=[(rid,e) for rid,r in R.items() if not r['steps'] for e in(0,-1) if isdead(rid,r['pts'][e],r['half'])];print('dead',len(todo));new=[];fail=[];used={}
    def inpoly(p,x,z):
        c=False
        for a,b in zip(p,p[1:]+p[:1]):
            if (a[1]>z)!=(b[1]>z) and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]: c=not c
        return c
    SPOT=[(a,b) for a,b,_ in T[:NMOVED]]
    inner=lambda p: inpoly(KG['servian'],*p) or any(math.dist(p,q)<45 for q in SPOT)
    outer=[]
    def passes():
        for rid,e in todo: yield 0,rid,e
        for _,rid,e in sorted(scored): yield 1,rid,e
    scored=[];MOST=190;joined=0
    for rnd,rid,e in passes():
        r=R[rid];p=r['pts'][e]
        if not isdead(rid,p,r['half']): continue
        if rnd and joined>=MOST: fail.append((rid,e));continue
        if not inner(p) and rid.startswith('lane-'):
            if rnd==0: outer.append((rid,e))
            continue
        got=None
        for m,half,soft,far in[(2.2,2.2,0,45),(1.3,1.3,0,60),(1.3,1.3,1,75)]:
            got=route(p,lambda u:bool(CELL.get(u,set())-{rid}),m,far,soft)
            if got: break
        if not got:
            if rnd==0: fail.append((rid,e))
            continue
        # joins cost paving: those that matter most come first (a street with no way on at either end, an end with no door by it, a short gap), and there are at most MOST of them
        door=min([math.hypot(q['x']+math.sin(q['yaw'])*q['d']/2-p[0],q['z']+math.cos(q['yaw'])*q['d']/2-p[1]) for q in P if abs(q['x']-p[0])<25 and abs(q['z']-p[1])<25] or [99]);both=isdead(rid,r['pts'][0],r['half']) and isdead(rid,r['pts'][-1],r['half'])
        rankd=got[0]-(60 if both else 0)-(80 if not rid.startswith('lane-') else 0)-(25 if door>12 else 0)
        if rnd==0: scored.append((rankd,rid,e));continue
        o=simple(got[1],m);o=[list(map(float,q)) for q in o[1:]];to=sorted(CELL[got[1][-1]]-{rid})[0];used[(m,soft)]=used.get((m,soft),0)+1
        if not o: continue
        joined+=1
        if half==2.2 and 1.9<r['half']<=2.4 and not r['carts']:
            unput(rid);r['pts']=r['pts']+o if e else o[::-1]+r['pts'];yy(r);put(r);changed.setdefault(rid,'led on to '+to)
        else:
            i=f'alley-{len(new)+1}';row=dict(id=i,key=i,cls='lane',half=half,pts=[p]+o,carts=False,steps=[],new=True,status='open',note=f'joins {rid} to {to}');yy(row);new.append(i);R[i]=row;put(row)
    # 4. what is left: back to its last door, or away if no door opens on it
    print('left outside',len(outer));left=[]
    for rid,e in fail+outer:
        if rid not in R: continue
        r=R[rid]
        if not isdead(rid,r['pts'][e],r['half']): continue
        d=doors(rid,r);n=len(dense(r))-1
        if not d and rid.startswith('lane-') and isdead(rid,r['pts'][0],r['half']) and isdead(rid,r['pts'][-1],r['half']): unput(rid);del R[rid];dropped.append(rid);changed.pop(rid,0);continue
        if rid.startswith('lane-') and d:
            s0,s1=(0,min(n,d[-1]+3)) if e else (max(0,d[0]-3),n)
            if s1-s0>6 and (s1<n-1.5 or s0>1.5): unput(rid);r['pts']=cut(r,s0,s1);yy(r);put(r);changed[rid]='ends at its last door'
        x,z=r['pts'][e];near_door=min([math.hypot(q['x']+math.sin(q['yaw'])*q['d']/2-x,q['z']+math.cos(q['yaw'])*q['d']/2-z) for q in P if abs(q['x']-x)<25 and abs(q['z']-z)<25] or [99])
        left.append((rid,[round(v) for v in r['pts'][e]],round(near_door,1)))
    print('joined',used,'alleys',len(new),'dropped',dropped);print('still ending',len(left),'at nothing',[v for v in left if v[2]>8])
    # 5. lanes steeper than 20%, or than 12% for more than 40 m: an even climb, at most 20% over one stretch of 38 m and 12% elsewhere
    graded=[];still=[];OK={'lane-vicus-capitis-africae-1b2-329','lane-vicus-capitis-africae-1b3-330'}
    def climb(ys):
        n=len(ys);sm=[sum(ys[max(0,i-3):i+4])/len(ys[max(0,i-3):i+4]) for i in range(n)];g=[abs(sm[min(n-1,i+3)]-sm[max(0,i-3)])/max(1,min(n-1,i+3)-max(0,i-3)) for i in range(n)];run=best=0
        for v in g: run=run+1 if v>.125 else 0;best=max(best,run)
        return max(g),best
    def even(ys):
        n=len(ys);bestp=None
        for w in range(-1,max(1,n-20),4):
            c=[0]
            for i in range(1,n): c.append(c[-1]+(.19 if w>=0 and w<=i<w+38 else .115))
            if abs(ys[-1]-ys[0])>c[-1]+.6: continue
            U=[min(ys[j]+abs(c[i]-c[j]) for j in range(n)) for i in range(n)];V=[max(ys[j]-abs(c[i]-c[j]) for j in range(n)) for i in range(n)];p=[(a+b)/2 for a,b in zip(U,V)]
            p=[max(min(v,ys[0]+c[i],ys[-1]+c[-1]-c[i]),ys[0]-c[i],ys[-1]-c[-1]+c[i]) for i,v in enumerate(p)] if abs(ys[-1]-ys[0])<=c[-1] else p
            d=max(abs(a-b) for a,b in zip(p,ys))
            if bestp is None or d<bestp[0]-.05: bestp=(d,p)
        return bestp
    for rid,r in R.items():
        if r['steps'] or r['carts'] or rid in OK or not(rid.startswith('lane-') or rid.startswith('alley-')): continue
        q=dense(r)
        if len(q)<8: continue
        ys=[Y(*v) for v in q];m,l=climb(ys)
        if m<=.205 and l<=40: continue
        b=even(ys)
        if not b or b[0]>3: still.append((rid,round(m*100),l,b and round(b[0],1)));continue
        k=sorted(set(list(range(0,len(q),3))+[len(q)-1]));r['pts']=[[round(q[i][0],2),round(q[i][1],2)] for i in k];r['y']=[round(b[1][i],2) for i in k];r['own']=True;graded.append((rid,round(m*100),l,round(b[0],1)));changed.setdefault(rid,'evened out');
        for f in [h]+FINE:
            fx,fz=f['origin'];fs=f['step'];cells={}
            for (x,z),y in zip(q,b[1]):
                for i in range(int((x-5-fx)/fs),int((x+5-fx)/fs)+2):
                    for j in range(int((z-5-fz)/fs),int((z+5-fz)/fs)+2):
                        if 0<=i<f['columns'] and 0<=j<f['rows']:
                            d=math.hypot(fx+i*fs-x,fz+j*fs-z)
                            if d<5 and d<cells.get((i,j),(9,))[0]: cells[(i,j)]=(d,y)
            for (i,j),(d,y) in cells.items(): k2=j*f['columns']+i;w=max(0,min(1,1-(d-r['half']-.6)/2));f['heights'][k2]=round(f['heights'][k2]*(1-w)+y*w,2)
    print('evened',graded,'\nstill steep',still)
    # yards an alley now crosses are open again
    def crossed(g): return any(inside(g['poly'],*v) for i in new for v in dense(R[i]))
    def inside(p,x,z):
        c=False
        for a,b in zip(p,p[1:]+p[:1]):
            if (a[1]>z)!=(b[1]>z) and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]: c=not c
        return c
    openy=[g['id'] for g in G if g['id'].startswith('yard') and crossed(g)]
    for r in R.values(): r.pop('was',0)
    def save(n,d): open(D+n+'.json','w').write(json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('},{','},\n{'))
    order=[i for i in R if i not in new]+new;save('roads',[R[i] for i in order]);save('hills',h);save('hills-fine',FINE);save('planting',[g for g in G if g['id'] not in openy])
    for q in P:
        if q['street'] in dropped: q['street']='aventine-docks'
    save('plots',P)
    save('mended',dict(heights=low,changed={k:v for k,v in changed.items() if k in R},alleys=new,dropped=dropped,opened=openy,evened=[g[0] for g in graded],ends=[dict(id=a,at=b,door=c) for a,b,c in left]))
    m=J('meta');m['counts']['roads']=len(R);save('meta',m);print('yards opened',len(openy),'roads',len(R))
