# spots342.py <folder, after forum342.py>: the game's own spots round the moved buildings at new places, the opening view, and the lines of sight in the square. Writes game_spots in forum-turn.json and views.json.
import json,math,sys,io,contextlib,os
os.chdir(os.path.dirname(os.path.abspath(__file__)));D=sys.argv[1]
with contextlib.redirect_stdout(io.StringIO()): import importlib.util as U;m=U.spec_from_file_location('w','walk34.py');w=U.module_from_spec(m);m.loader.exec_module(w)
J=lambda n:json.load(open(D+'/'+n+'.json'));FT=J('forum-turn');R=J('roads');L=J('landmarks');P=J('plots');AR=J('arches')
S=[(a,b,r['half'],r['id']) for r in R for a,b in zip(r['pts'],r['pts'][1:]) if -120<a[0]<140 and -150<a[1]<110]
def near(x,z,a,b): dx,dz=b[0]-a[0],b[1]-a[1];l=dx*dx+dz*dz or 1;t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/l));return math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)
BY={o['id']:o for o in AR+L}
def box(o,x,z,m): c,s=math.cos(o['yaw']),math.sin(o['yaw']);a,b=x-o['x'],z-o['z'];return abs(a*c-b*s)<o['w']/2+m and abs(a*s+b*c)<o['d']/2+m
LOT=[o for o in L+AR+P if o.get('w') and not o.get('open') and -120<o['x']<140 and -150<o['z']<110]
def free(x,z,r,road): return all(w.cell(x+a/2,z+c/2) in w.dist for a in range(-int(r*2),int(r*2)+1) for c in range(-int(r*2),int(r*2)+1) if math.hypot(a,c)/2<=r) and not any(box(o,x,z,r) for o in LOT) and (road or all(near(x,z,a,b)>h+r*.8 for a,b,h,i in S))
# wanted places, with the reason each still makes sense
WANT={'site:board':(-12,-21.5,'the notice board, beside the south end of the Rostra'),'site:praetor':(-13.5,-39.5,'the praetor before the north end of the Rostra, towards the Curia'),'place:praetor-table':(-10,-42,'his table, a few steps from him'),'site:eques':(-6.5,-32,'in the open square, facing the Rostra'),'place:auction-spear':(-12,-29,'the spear of the auctions before the Rostra'),'site:levy':(-3.5,-24.5,'the levy in the open square before the Rostra'),'site:priest':(-14.5,-24.5,'by the Rostra, within sight of Saturn'),'site:mundus':(-17.4,-46.4,'at the north end of the Rostra, where the Umbilicus lies'),'place:treasury-steps':(-37.5,-15,'beside the front of Saturn, where the treasury is')}
sizes={q['key']:q.get('size') for q in json.load(open('forum-spots.json'))};out=FT['game_spots'];taken=[(*q['new'],.6) for q in out if q['key'] not in WANT];LIST=[]
for q in out:
    sz=sizes.get(q['key']);need=max(.7,min(math.hypot(sz['w'],sz['d'])/2,3.6)) if sz else .7
    if q['key'] in WANT:
        X,Z,why=WANT[q['key']];best=None
        for a in range(-24,25):
            for b in range(-24,25):
                d=math.hypot(a,b)/2
                if (best and d>=best[0]) or d>12: continue
                x,z=round(2*X)/2+a/2,round(2*Z)/2+b/2
                if free(x,z,need,False) and all(math.dist((x,z),t[:2])>=t[2]+need+.4 for t in taken): best=(d,x,z)
        if not best: print('NO PLACE',q['key'],need);continue
        old=q['new'];q.update(new=[best[1],best[2]],nudged=round(best[0],1),facing='towards the open square',place=why);taken.append((best[1],best[2],need));LIST.append(dict(key=q['key'],old=old,new=q['new'],why=why,radius=round(need,1)));print(q['key'],old,'->',q['new'],'radius %.1f'%need,why)
    elif not free(*q['new'],.5,True): print('NOT FREE now',q['key'],q['new'])
json.dump(FT,open(D+'/forum-turn.json','w'),ensure_ascii=False,separators=(',',':'))
# lines of sight at Lucius's height
TALL={'insula/tower':15.4,'insula/balcony':14.5,'insula/row':15.4,'insula/leaning':12.6}
OB=[(o['id'],o,o.get('floor') or o.get('ground') or o.get('y') or 0,o.get('h') or o.get('height') or TALL.get(o.get('model'),9.8)) for o in LOT]
def sight(p,ya,q,yb,skip=()):
    n=int(math.dist(p,q)/.2);best=(99,'')
    for i in range(3,n):
        t=i/n;x,z,y=p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,ya+(yb-ya)*t
        g=y-max(0,w.Y(x,z))
        if g<best[0]: best=(g,'ground')
        for i_,o,f,h in OB:
            if i_ in skip: continue
            if box(o,x,z,.2) and y-f-h<best[0]: best=(y-f-h,i_)
    return round(best[0],1),best[1]
C=BY['curia'];c,s=math.cos(C['yaw']),math.sin(C['yaw']);loc=lambda o,u,v:(o['x']+u*math.cos(o['yaw'])+v*math.sin(o['yaw']),o['z']-u*math.sin(o['yaw'])+v*math.cos(o['yaw']))
EYE=1.55;V=dict(eye=EYE,curia_front=[]);door=loc(C,0,C['d']/2+.3)
def deg(p,q): return round(math.degrees(math.atan2(q[0]-p[0],-(q[1]-p[1])))%360)
for p in((-12,-20),(-14,-48),(-6,-22),(-9,-32),(-16,-18),(0,-24)):
    seen={}
    for k,(u,y) in dict(door=(0,2.5),porch_left=(-8.6,3),porch_right=(8.6,3),gable=(0,20),corner_left=(-11,18),corner_right=(11,18)).items(): seen[k]=sight(p,EYE,loc(C,u,C['d']/2+.3),y,('curia',))
    bad=[k for k,q in seen.items() if q[0]<0];V['curia_front'].append(dict(at=list(p),compass=deg(p,door),metres=round(math.dist(p,door),1),hidden={k:seen[k] for k in bad}));print('Curia from',p,'compass',deg(p,door),'%.0f m'%math.dist(p,door),'all in view' if not bad else ('hidden',{k:seen[k] for k in bad}))
st=(0,3);ro=BY['rostra'];o={}
for k,(u,y) in dict(middle=(0,2),north=(-7,2),south=(7,2)).items(): o[k]=sight(st,EYE,loc(ro,u,ro['d']/2+.2),y,('rostra',))
aim=loc(ro,0,0);v=(aim[0]-st[0],aim[1]-st[1]);V['start']=dict(at=[0,3],towards=[round(aim[0],1),round(aim[1],1)],compass=deg(st,aim),yaw=round(math.atan2(v[0],v[1]),4),metres=round(math.dist(st,aim),1),rostra=o);print('start',V['start'])
json.dump(V,open(D+'/views.json','w'),ensure_ascii=False,indent=1)
FM=J('forum-moves');FM['spots']=LIST;json.dump(FM,open(D+'/forum-moves.json','w'),ensure_ascii=False,separators=(',',':'))
