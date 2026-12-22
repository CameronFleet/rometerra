import json,math,sys
V='v3.5.6/';J=lambda n:json.load(open(V+n+'.json'));rad=math.radians
exec(open('wallsides.py').read().split("W=json.load")[0].replace("D=sys.argv[1]+'/'","D=V"))
def cor(o,m=0): c,s=math.cos(o['yaw']),math.sin(o['yaw']);a,b=o['w']/2+m,o['d']/2+m;return [(o['x']+u*c+v*s,o['z']-u*s+v*c) for u,v in((-a,-b),(a,-b),(a,b),(-a,b))]
def near(x,z,a,b): dx,dz=b[0]-a[0],b[1]-a[1];l=dx*dx+dz*dz or 1;t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/l));return math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)
def out(o,x,z): c,s=math.cos(o['yaw']),math.sin(o['yaw']);a,b=x-o['x'],z-o['z'];return math.hypot(max(0,abs(a*c-b*s)-o['w']/2),max(0,abs(a*s+b*c)-o['d']/2))
def edge(o,n=5): q=cor(o);return [(a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n) for a,b in zip(q,q[1:]+q[:1]) for t in range(n)]
SOL=[o for o in J('landmarks')+J('arches')+J('plots') if o.get('w') and not o.get('open') and -130<o['x']<80 and -110<o['z']<80]
RD=[(r['id'],a,b,r['half']) for r in J('roads') for a,b in zip(r['pts'],r['pts'][1:]) if -140<a[0]<90 and -120<a[1]<90];WL=[(w['id'],a,b) for w in J('retaining')+J('rock') for a,b in zip(w['pts'],w['pts'][1:]) if -140<a[0]<90 and -120<a[1]<90]
sz={q['key']:q.get('size') for q in json.load(open('forum-spots.json'))}
SP=[(q['key'],q['new'][0],q['new'][1],max(.7,min(math.hypot(sz[q['key']]['w'],sz[q['key']]['d'])/2,3.6)) if sz.get(q['key']) else .7) for q in J('forum-turn')['game_spots']]
QP=[(q['id'],*q['at'],1.) for q in J('quest-places')['places'] if q.get('at')]+[(q['id'],q['x'],q['z'],1.) for q in J('places')]
def report(o,skip=()):
    E=edge(o)+[(o['x'],o['z'])];r=[]
    for l in SOL:
        if l['id'] in skip: continue
        g=min([out(l,*p) for p in E]+[out(o,*p) for p in edge(l)]);g<14 and r.append((round(g,1),l['id']))
    for i,a,b,h in RD: g=min(near(*p,a,b) for p in E)-h;g<14 and r.append((round(g,1),'street '+i))
    for i,a,b in WL: g=min(near(*p,a,b) for p in E);g<14 and r.append((round(g,1),'wall '+i))
    for i,x,z,h in SP+QP: g=out(o,x,z)-h;g<14 and r.append((round(g,1),'spot '+i))
    d={}
    for g,i in sorted(r): d.setdefault(i,g)
    return d
def zone(x,z,r=32):
    global SOL,RD,WL,SP,QP,_A
    try: SOL,RD,WL,SP,QP=[list(v) for v in _A]
    except NameError: _A=[list(v) for v in(SOL,RD,WL,SP,QP)]
    SOL=[l for l in SOL if out(l,x,z)<r];RD=[q for q in RD if near(x,z,q[1],q[2])<r];WL=[q for q in WL if near(x,z,q[1],q[2])<r];SP=[q for q in SP if math.dist(q[1:3],(x,z))<r];QP=[q for q in QP if math.dist(q[1:3],(x,z))<r]
if __name__=='__main__':
    sys.stdout.reconfigure(line_buffering=True)
    print([s for s in SP if 5<s[1]<45 and -20<s[2]<45],[q for q in QP if -110<q[1]<60 and -80<q[2]<45])
    A=rad(-111);zone(23,18)
    for sc in(.625,.55,.5,.45,.42,.38):
        best=None
        for i in range(-7,8):
            for j in range(-7,8):
                o=dict(x=23+i*1.,z=18+j*1.,yaw=A,w=26.97*sc,d=30*sc);d=report(o);m=min([g if not k.startswith('spot') else g for k,g in d.items() if k!='castor']+[d.get('castor',99)-3])
                if best is None or m>best[0]: best=(m,o,d)
        print('Caesar',sc,'w d',round(best[1]['w'],1),round(best[1]['d'],1),'at',best[1]['x'],best[1]['z'],'least room %.1f'%best[0],list(best[2].items())[:8])
    zone(-97,-55,28)
    for sc in(.625,.5,.45,.4,.35):
        best=None
        for i in range(-9,10):
            for j in range(-8,9):
                o=dict(x=-97+i*1.5,z=-55+j*1.5,yaw=rad(33),w=22*sc,d=33*sc)
                E=edge(o);hs=[Y(*p) for p in E];d=report(o);m=min(d.values())
                if best is None or m>best[0]: best=(m,o,d,min(hs),max(hs))
        print('Vespasian',sc,round(22*sc,1),round(33*sc,1),'at',best[1]['x'],best[1]['z'],'least room %.1f'%best[0],'ground %.1f to %.1f'%best[3:],list(best[2].items())[:7])
