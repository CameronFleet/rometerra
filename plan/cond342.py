# cond342.py <folder> <older folder>: conditions for the moved Forum: doors on paving and level, all reachable, ids kept, ways wide enough
import json,math,sys,io,contextlib,os
os.chdir(os.path.dirname(os.path.abspath(__file__)));D,O=sys.argv[1:3]
sys.argv=['x',D]
with contextlib.redirect_stdout(io.StringIO()): import importlib.util as U;m=U.spec_from_file_location('w','walk34.py');w=U.module_from_spec(m);m.loader.exec_module(w)
J=lambda n,d=D:json.load(open(d+'/'+n+'.json'));L={l['id']:l for l in J('landmarks')};AR={l['id']:l for l in J('arches')};R=J('roads');A=J('approaches')
def near(x,z,a,b): dx,dz=b[0]-a[0],b[1]-a[1];l=dx*dx+dz*dz or 1;t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/l));return math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)
def inp(p,x,z):
    c=False
    for a,b in zip(p,p[1:]+p[:1]):
        if (a[1]>z)!=(b[1]>z) and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]: c=not c
    return c
def paved(x,z): return next((r['id'] for r in R for a,b in zip(r['pts'],r['pts'][1:]) if near(x,z,a,b)<r['half']),None) or next((a['id'] for a in A if a.get('paved') and inp(a['poly'],x,z)),None)
def go(x,z): c=w.cell(x,z);return round(w.dist[c]) if c in w.dist else None
for i in('curia','rostra','aemilia','caesarforum','saturn','concord'):
    for e in L[i]['entrances']:
        f=e['facing'];p=(e['at'][0]+math.sin(f)*1.2,e['at'][1]+math.cos(f)*1.2);print(i,e.get('id',''),e['at'],'before it',paved(*p),'ground %.2f'%w.Y(*p),'on foot from the start',go(*p),'m')
c=L['curia']
for u in(-4.8,4.8): p=(c['x']+u*math.cos(c['yaw'])-16.2*math.sin(c['yaw']),c['z']-u*math.sin(c['yaw'])-16.2*math.cos(c['yaw']));print('curia back door',[round(v,1) for v in p],paved(*p),'ground %.2f'%w.Y(*p),go(*p),'m')
s=AR['arch-severus']
for u in(-7.47,0,7.47):
    for v in(8,-8): p=(s['x']+u*math.cos(s['yaw'])+v*math.sin(s['yaw']),s['z']-u*math.sin(s['yaw'])+v*math.cos(s['yaw']));print('arch bay',u,'side',v,[round(q,1) for q in p],paved(*p),'ground %.2f'%w.Y(*p),go(*p),'m')
def wide(pts,maxw=12): # free width along a line, from the walking grid
    q=99
    for a,b in zip(pts,pts[1:]):
        l=math.dist(a,b);dx,dz=(b[0]-a[0])/l,(b[1]-a[1])/l
        for t in range(int(l*2)+1):
            x,z=a[0]+dx*t/2,a[1]+dz*t/2;t_=0
            for s_ in(1,-1):
                k=0
                while k<maxw and w.cell(x-dz*s_*k,z+dx*s_*k) in w.dist: k+=.25
                t_+=k
            q=min(q,t_)
    return q+.7
RR={r['id']:r for r in R}
print('widths: Curia door to square',wide([(-12.3,-70.6),(-11.5,-44)],8),'Argiletum by the Curia',wide([p for p in RR['argiletum-forum']['pts'] if p[1]>-88 and p[0]<26]),'caesar-doors',wide(RR['caesar-doors']['pts']),'aemilia shops to the Via Sacra',round(min(near(*p,a,b)-RR['via-sacra']['half'] for p in[(L['aemilia']['x']+u*math.cos(L['aemilia']['yaw'])+14.4*math.sin(L['aemilia']['yaw']),L['aemilia']['z']-u*math.sin(L['aemilia']['yaw'])+14.4*math.cos(L['aemilia']['yaw'])) for u in range(-27,28,3)] for a,b in zip(RR['via-sacra']['pts'],RR['via-sacra']['pts'][1:])),1))
for n in('plots','landmarks','roads','arches','shrines','latrines'): a,b=[{q['id'] for q in J(n,d)} for d in(O,D)];print(n,len(a),len(b),'lost',a-b,'new',b-a)
bad=[(g['key'],g['x'],g['z']) for g in json.load(open('game-places.json')) if -125<g['x']<145 and -145<g['z']<105 and not go(g['x'],g['z'])];print('places of the turned Forum not on foot now',bad)
