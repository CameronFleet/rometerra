# ring.py <plan folder> <landmark id...>: what stands along a building's outer walls: houses, streets, other buildings, or bare ground; and the street at each door
import json,math,sys
V=sys.argv[1]+'/';J=lambda n:json.load(open(V+n+'.json'));L={l['id']:l for l in J('landmarks')+J('arches')};R=J('roads');P=J('plots');AP=[a['poly'] for a in J('approaches') if a.get('paved')]
def near(x,z,a,b):
    dx,dz=b[0]-a[0],b[1]-a[1];l=dx*dx+dz*dz or 1;t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/l));return math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)
S=[(a,b,r['half'],r['id']) for r in R for a,b in zip(r['pts'],r['pts'][1:])]
def road(x,z): return min(((near(x,z,a,b)-h,i) for a,b,h,i in S if min(a[0],b[0])-60<x<max(a[0],b[0])+60 and min(a[1],b[1])-60<z<max(a[1],b[1])+60),default=(99,''))
def paved(x,z):
    for p in AP:
        if sum((a[1]>z)!=(b[1]>z) and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0] for a,b in zip(p,p[1:]+p[:1]))%2: return True
def box(o,x,z): c,s=math.cos(o.get('yaw') or 0),math.sin(o.get('yaw') or 0);a,b=x-o['x'],z-o['z'];return math.hypot(max(0,abs(a*c-b*s)-o['w']/2),max(0,abs(a*s+b*c)-o['d']/2))
for i in sys.argv[2:]:
    C=L[i];c,s=math.cos(C['yaw']),math.sin(C['yaw']);print('==',i,C['x'],C['z'],C['w'],C['d'],round(C['yaw'],3),'floor',C.get('floor'));tot={}
    for side in('left','right','front','back'):
        n=C['d'] if side in('left','right') else C['w'];run=[]
        for k in range(0,int(n)+3,2):
            k=min(k,n)
            if side in('left','right'): u=(C['w']/2+2)*(1 if side=='right' else -1);v=k-n/2
            else: v=(C['d']/2+2)*(1 if side=='front' else -1);u=k-n/2
            x,z=C['x']+u*c+v*s,C['z']-u*s+v*c
            h=min((box(o,x,z) for o in P if abs(o['x']-x)<40 and abs(o['z']-z)<40),default=99);r=road(x,z);l=min((box(o,x,z),o['id']) for o in L.values() if o.get('w') and o['id']!=i)
            t='building '+l[1] if l[0]<3 else 'house' if h<6 else 'street' if r[0]<3 or paved(x,z) else 'bare';tot[t.split()[0]]=tot.get(t.split()[0],0)+2
            if run and run[-1][0]!=t or k==n and run: 
                a,b=run[0],run[-1]
                if len(run)*2>=8: print('  ',side,len(run)*2,'m',a[0],(round(a[1]),round(a[2])),'to',(round(b[1]),round(b[2])),'' if a[0]!='bare' else 'street at %.0f m, house at %.0f'%(min(q[3] for q in run),min(q[4] for q in run)))
                run=[]
            run.append((t,x,z,r[0],h))
    print('   total',tot)
    for e in C.get('entrances',[]):
        x,z=e['at'][0]+2*math.sin(e['facing']),e['at'][1]+2*math.cos(e['facing']);print('   door',e.get('id',''),e['at'],'street %.1f %s'%road(x,z),'paved' if paved(x,z) else '')
