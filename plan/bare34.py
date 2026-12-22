# bare34.py <folder>: metres of outer wall round the forums with a house on it, a street or paving along it, or nothing
import json,math,sys
D=sys.argv[1]+'/';J=lambda n:json.load(open(D+n+'.json'));L={l['id']:l for l in J('landmarks')};P=[p for p in J('plots') if -140<p['x']<200 and -330<p['z']<130];R=[(a,b,r['half']) for r in J('roads') for a,b in zip(r['pts'],r['pts'][1:]) if -160<a[0]<220 and -340<a[1]<140];AP=[a['poly'] for a in J('approaches')]
def inp(p,x,z):
    c=False
    for a,b in zip(p,p[1:]+p[:1]):
        if (a[1]>z)!=(b[1]>z) and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]: c=not c
    return c
def near(x,z,a,b): dx,dz=b[0]-a[0],b[1]-a[1];l=dx*dx+dz*dz or 1;t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/l));return math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)
def inb(o,x,z,m): a,b=x-o['x'],z-o['z'];c,s=math.cos(o['yaw']),math.sin(o['yaw']);return abs(a*c-b*s)<=o['w']/2+m and abs(a*s+b*c)<=o['d']/2+m
T=[0]*4
for i in('works','aemilia','curia','saturn','castor','regia','publica','atrium','caesarforum','nerva','forumaugustus','peace'):
    o=L[i];c,s=math.cos(o['yaw']),math.sin(o['yaw']);n=[0]*4
    for sd in range(4):
        W,H=(o['w'],o['d']) if sd%2==0 else (o['d'],o['w']);t=-W/2+.5
        while t<W/2:
            def at(k):
                v=H/2+k;u,w={0:(t,v),1:(v,-t),2:(-t,-v),3:(-v,t)}[sd];return o['x']+u*c+w*s,o['z']-u*s+w*c
            x,z=at(1.6);x2,z2=at(3)
            if any(q is not o and q.get('w') and not q.get('open') and abs(q['x']-x)<90 and abs(q['z']-z)<90 and inb(q,x,z,0) for q in L.values()): k=3
            elif any(abs(p['x']-x)<20 and abs(p['z']-z)<20 and inb(p,x,z,.1) for p in P): k=0
            elif any(near(x2,z2,a,b)<h+1 for a,b,h in R if abs(a[0]-x)<30 and abs(a[1]-z)<30) or any(inp(a,x2,z2) for a in AP): k=1
            else: k=2
            n[k]+=1;t+=1
    print('%-14s house %3d  street or paving %3d  bare %3d  other building %3d'%(i,*n));T=[a+b for a,b in zip(T,n)]
print('all',T)
