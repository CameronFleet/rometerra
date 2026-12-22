# archturn.py <folder>: does each arch stand square across its street, with the street through its opening?
import json,math,sys
D=sys.argv[1]+'/';J=lambda n:json.load(open(D+n+'.json'));R={r['id']:r for r in J('roads')}
def near(x,z,a,b): dx,dz=b[0]-a[0],b[1]-a[1];l=dx*dx+dz*dz or 1;t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/l));return math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)
for o in J('landmarks')+J('arches'):
    if o.get('kind')!='arch' and not o.get('bays'): continue
    f=(math.sin(o['yaw']),math.cos(o['yaw']));w=(math.cos(o['yaw']),-math.sin(o['yaw']))
    c=sorted((near(o['x'],o['z'],a,b),i,a,b) for i,r in R.items() for a,b in zip(r['pts'],r['pts'][1:]) if math.dist(a,b)>.05)
    i=o.get('over') if o.get('over') in R else c[0][1];s=next(q for q in c if q[1]==i)
    # the street's direction over the depth of the arch
    P=[p for a,b in zip(R[i]['pts'],R[i]['pts'][1:]) for t in range(21) for p in [(a[0]+(b[0]-a[0])*t/20,a[1]+(b[1]-a[1])*t/20)]];L=[((p[0]-o['x'])*w[0]+(p[1]-o['z'])*w[1],(p[0]-o['x'])*f[0]+(p[1]-o['z'])*f[1]) for p in P]
    dx,dz=s[3][0]-s[2][0],s[3][1]-s[2][1];st=math.atan2(dx,dz);off=(math.degrees(st-o['yaw'])+90)%180-90
    op=o.get('opening') or (o['bays'][0]['wide'] if o.get('bays') else 0);ins=[u for u,v in L if abs(v)<o['d']/2 and abs(u)<o['w']/2+3]
    print('%-14s %-28s over %-18s yaw %.3f off square by %4.0f deg; street half %.1f, opening %.1f, line leaves the middle by %s'%(o['id'],o.get('name','')[:28],i,o['yaw'],off,R[i]['half'],op,'%.1f m'%max(map(abs,ins)) if ins else 'none inside'),'' if abs(off)<=10 else '  <-- LOOK, square would be yaw %.3f or %.3f'%(o['yaw']+math.radians(off),(o['yaw']+math.radians(off)+math.pi)%(2*math.pi)))
