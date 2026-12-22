# spots34.py <folder>: the game's own spots in the turned Forum (forum-spots.json: where they are on v3.3.3) at their new places; adds them to forum-turn.json
import json,math,sys,io,contextlib,os
os.chdir(os.path.dirname(os.path.abspath(__file__)));D=sys.argv[1]
with contextlib.redirect_stdout(io.StringIO()): import importlib.util as U;m=U.spec_from_file_location('w','walk34.py');w=U.module_from_spec(m);m.loader.exec_module(w)
FT=json.load(open(D+'/forum-turn.json'));A=math.radians(21);px,pz=FT['turn']['about'];r1=lambda v:round(v*2)/2
OLD={l['id']:l for l in json.load(open('v3.3.3/landmarks.json'))};NEW={l['id']:l for l in json.load(open(D+'/landmarks.json'))};R=json.load(open(D+'/roads.json'));S=[(a,b,r['half']) for r in R for a,b in zip(r['pts'],r['pts'][1:]) if -120<a[0]<140 and -150<a[1]<120]
def near(x,z,a,b): dx,dz=b[0]-a[0],b[1]-a[1];l=dx*dx+dz*dz or 1;t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/l));return math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)
def inp(p,x,z):
    c=False
    for a,b in zip(p,p[1:]+p[:1]):
        if (a[1]>z)!=(b[1]>z) and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]: c=not c
    return c
def local(i,x,z):
    o,n=OLD[i],NEW[i];a,b=x-o['x'],z-o['z'];c,s=math.cos(o['yaw']),math.sin(o['yaw']);u,v=a*c-b*s,a*s+b*c;c,s=math.cos(n['yaw']),math.sin(n['yaw']);return n['x']+u*c+v*s,n['z']-u*s+v*c
def gap(i,x,z): o=OLD[i];a,b=x-o['x'],z-o['z'];c,s=math.cos(o['yaw']),math.sin(o['yaw']);return max(abs(a*c-b*s)-o['w']/2,abs(a*s+b*c)-o['d']/2)
def free(x,z,r,road):
    n=int(r*2)
    return all(w.cell(x+a/2,z+c/2) in w.dist for a in range(-n,n+1) for c in range(-n,n+1) if math.hypot(a,c)/2<=r) and (road or all(near(x,z,a,b)>h+r*.8 for a,b,h in S))
taken=[];out=[]
for q in json.load(open('forum-spots.json')):
    x,z=q['x'],q['z'];by=None
    for i in('saturn','works','atrium'):
        if gap(i,x,z)<(5 if i!='saturn' else 6) and (by is None or gap(i,x,z)<gap(by,x,z)): by=i
    ins=inp(FT['area'],x,z);nx,nz=local(by,x,z) if by else (px+(x-px)*math.cos(A)-(z-pz)*math.sin(A),pz+(x-px)*math.sin(A)+(z-pz)*math.cos(A)) if ins else (x,z)
    sz=q.get('size');need=max(.7,min(math.hypot(sz['w'],sz['d'])/2,3.6)) if sz else .7;onroad=not sz;best=None
    for a in range(-40,41):
        for b in range(-40,41):
            d=math.hypot(a,b)/2
            if d>20 or best and d>=best[0]: continue
            X,Z=r1(nx)+a/2,r1(nz)+b/2
            if free(X,Z,need,onroad) and all(math.dist((X,Z),t[:2])>=t[2]+need-.2 for t in taken): best=(d,X,Z)
    if best: taken.append((best[1],best[2],need if sz else .5))
    out.append(dict(key=q['key'],old=[x,z],new=list(best[1:]) if best else None,turned=bool(ins or by),nudged=round(best[0],1) if best else None,facing='minus 21 degrees' if ins or by else 'as before'))
FT['game_spots']=out;json.dump(FT,open(D+'/forum-turn.json','w'),ensure_ascii=False,separators=(',',':'));print(len(out),'spots, no place for',[o['key'] for o in out if not o['new']],'moved aside more than 6 m',[(o['key'],o['new'],o['nudged']) for o in out if o['new'] and o['nudged']>6])
