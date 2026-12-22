# walk34.py <folder>: from the start, what can be reached in the Forum quarter on a 0.5 m grid, and how far
import json,math,sys,collections
import os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
D=sys.argv[1]+'/';J=lambda n:json.load(open(D+n+'.json'));X0,Z0,X1,Z1=eval(os.environ.get('BOX','(-130,-150,150,110)'));K=2;NX=(X1-X0)*K;NZ=(Z1-Z0)*K;b=bytearray(NX*NZ)
def rect(o,m):
    c,s=math.cos(o['yaw']),math.sin(o['yaw']);w,d=o['w']/2+m,o['d']/2+m;r=math.hypot(w,d)
    for i in range(max(0,int((o['x']-r-X0)*K)),min(NX,int((o['x']+r-X0)*K)+2)):
        for j in range(max(0,int((o['z']-r-Z0)*K)),min(NZ,int((o['z']+r-Z0)*K)+2)):
            x,z=X0+i/K-o['x'],Z0+j/K-o['z']
            if abs(x*c-z*s)<w and abs(x*s+z*c)<d: b[j*NX+i]=1
M=.35
for p in J('plots'):
    if X0-10<p['x']<X1+10 and Z0-10<p['z']<Z1+10: rect(p,M)
for o in J('landmarks')+J('arches'):
    if o.get('w') and (not o.get('open') or o.get('kind')=='arch') and -250<o['x']<370 and -300<o['z']<550:
        if o.get('kind')=='arch':
            t=(o['w']-o['opening'])/2
            for q in(-1,1): u=q*(o['opening']+t)/2;rect(dict(x=o['x']+u*math.cos(o['yaw']),z=o['z']-u*math.sin(o['yaw']),w=t,d=o['d'],yaw=o['yaw']),M)
        elif o['id']=='arch-severus':
            for u,t in((-10.28,2.64),(-4.68,2.6),(4.68,2.6),(10.28,2.64)): rect(dict(x=o['x']+u*math.cos(o['yaw']),z=o['z']-u*math.sin(o['yaw']),w=t,d=o['d'],yaw=o['yaw']),M)
        else: rect(o,M)
for w in J('retaining')+J('rock'):
    a,c=w['pts'][0],w['pts'][-1];rect(dict(x=(a[0]+c[0])/2,z=(a[1]+c[1])/2,w=math.dist(a,c),d=w.get('thick',1),yaw=math.atan2(-(c[1]-a[1]),c[0]-a[0])),M)
h=J('hills')
def Y(x,z): a=(x-h['origin'][0])/h['step'];c=(z-h['origin'][1])/h['step'];i,j=int(a),int(c);u,v=a-i,c-j;k=j*h['columns']+i;q=h['heights'];n=h['columns'];return (q[k]*(1-u)+q[k+1]*u)*(1-v)+(q[k+n]*(1-u)+q[k+n+1]*u)*v
def cell(x,z): return round((z-Z0)*K)*NX+round((x-X0)*K)
s=cell(*eval(os.environ.get('FROM','(0,3)')));dist={s:0};q=collections.deque([s]);import heapq;hq=[(0,s)]
while hq:
    d,u=heapq.heappop(hq)
    if d>dist[u]: continue
    i,j=u%NX,u//NX
    if not(0<i<NX-1 and 0<j<NZ-1): continue
    y=Y(X0+i/K,Z0+j/K)
    for a in(-1,0,1):
        for c in(-1,0,1):
            v=u+a+c*NX
            if (a or c) and not b[v]:
                l=math.hypot(a,c)/K
                if abs(Y(X0+(i+a)/K,Z0+(j+c)/K)-y)>.45: continue
                if d+l<dist.get(v,1e9): dist[v]=d+l;heapq.heappush(hq,(d+l,v))
def reach(x,z,r=1.2): return min([dist.get(cell(x+a/2,z+c/2),1e9) for a in range(-3,4) for c in range(-3,4) if math.hypot(a,c)/2<=r])
bad=[]
for o in J('landmarks'):
    for e in o.get('entrances',[]):
        x,z=e['at'][0]+math.sin(e['facing'])*1.2,e['at'][1]+math.cos(e['facing'])*1.2
        if X0+4<x<X1-4 and Z0+4<z<Z1-4 and reach(x,z)>1e8: bad.append((o['id'],e.get('id'),e['at']))
for p in J('plots'):
    x,z=p['x']+math.sin(p['yaw'])*(p['d']/2+1),p['z']+math.cos(p['yaw'])*(p['d']/2+1)
    if X0+30<x<X1-30 and Z0+20<z<Z1-15 and reach(x,z)>1e8: bad.append((p['id'],[x,z]))
print('cells reached',len(dist),'cannot be reached',bad)
print({q['id']:round(reach(q['x'],q['z'],1.5)) for q in J('places') if q['id'] in('clerks-table','praetor','52','68','house-subura')},{q['id']:round(reach(*q['at'],1.5)) for q in J('quest-places')['places'] if q['id'] in('grain-table','castor-steps')},'clivus top',round(reach(-82.5,0)),'nerva',round(reach(57,-86)),'flaminia',round(reach(-85,-145)),'tuscus',round(reach(-45,105)))
