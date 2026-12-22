# forum342.py <folder, a copy of v3.4.1 or a later version>: the west end of the Forum put right. Curia, Arch of Severus, Rostra and Basilica Aemilia to the sides and directions of the real plan (sources/forum-plan.md), streets joined again, five houses moved.
import sys
src=open('rest34.py').read();a=src.index('import json');b=src.index('# --- 1. cuts');c=src.index('# --- 6. houses: helpers');d=src.index('def wallrow')
exec(src[a:b]+src[c:d],globals())
rad=math.radians;AP=J('approaches');SI=J('sights');AA=J('arches')
RR={r['id']:r for r in R};PP={p['id']:p for p in P};LO={l['id']:l for l in L}
SEV=55 # 54 to 55 degrees keeps the steps inside the lot
NEW={'curia':(-1,-82,-45),'arch-severus':(-36,-64,SEV),'rostra':(-22,-36,65),'aemilia':(29,-42.5,-28)}
OLD={}
for l in L+AA:
    if l['id'] not in NEW or (l['id'] in OLD and OLD[l['id']][3] is l): continue
    x0,z0,y0=l['x'],l['z'],l['yaw'];x1,z1,y1=NEW[l['id']];y1=round(rad(y1),4);t=y1-y0;co,si=math.cos(t),math.sin(t)
    def mv(p,x0=x0,z0=z0,x1=x1,z1=z1,co=co,si=si): u,v=p[0]-x0,p[1]-z0;return [r2(x1+u*co+v*si),r2(z1-u*si+v*co)]
    l.update(x=x1,z=z1,yaw=y1)
    for e in l.get('entrances') or []: e['at']=mv(e['at']);e['facing']=round((e['facing']+t+math.pi)%(2*math.pi)-math.pi,4)
    for k,w in (l.get('ways') or {}).items(): l['ways'][k]=[[mv(p) for p in q] for q in w]
    OLD[l['id']]=(x0,z0,y0,l,mv)
sev=OLD['arch-severus'][3];sev.update(over='the way from the square to the Clivus Capitolinus',faces='the Rostra and the Forum square',clear=dict(left=8,right=6,limits='Curia to the north, Temple of Saturn to the south, Temple of Concord behind'))
# streets
def line(i,pts,**k):
    q=[]
    for a,b in zip(pts,pts[1:]):
        n=max(1,math.ceil(math.dist(a,b)/4));q+=[[r2(a[0]+(b[0]-a[0])*t/n),r2(a[1]+(b[1]-a[1])*t/n)] for t in range(n)]
    q.append([r2(pts[-1][0]),r2(pts[-1][1])]);r=RR[i];r['pts']=q;r['y']=[r2(max(0,Y(*p))) for p in q];r.update(k)
JOIN=(-9,-54);W1=(-27,-50.5)
keep=lambda i,n:[p for p in RR[i]['pts'][:n]]
af=RR['argiletum-forum']['pts'];n=min(range(len(af)),key=lambda i:math.dist(af[i],(29,-91.75)))
line('argiletum-forum',af[:n+1]+[(25,-87),(23,-84.4),(8.5,-69.9),(0.5,-61.5),(-4,-56.5),JOIN,W1],note='the foot of the Argiletum: from the Forum of Nerva between the Curia and the Basilica Aemilia to the square and the Rostra')
line('post-aemiliam',[(9.2,-70.6),(13.2,-70.9),(51.2,-50.7)])
ae=RR['aemilia-end']['pts'];n=min(range(len(ae)),key=lambda i:math.dist(ae[i],(49.91,-64.25)));cn=min(RR['corneta']['pts'],key=lambda p:math.dist(p,(67.5,-45.5)))
line('aemilia-end',ae[:n+1]+[(49.7,-58),(51.2,-50.7),(57.5,-47.6),(62.5,-46),cn],note='from the Argiletum round the back corner of the Basilica Aemilia to the Corneta')
ss=RR['sacra-saturn']['pts'];line('sacra-saturn',[ss[0],(-34,-18.4),(-32.6,-29),(-31,-34),(-27,-46),W1],half=2.9,note='the road past the Temple of Saturn and the Rostra to the Arch of Severus; carts go round the north side of the arch')
def newroad(i,pts,half,note,**k):
    if i in RR: R.remove(RR[i])
    R.append(dict(id=i,key=i,new=True,status='open',cls='street',half=half,carts=False,steps=[],note=note,sign=False,pts=[],y=[],**k));RR[i]=R[-1];line(i,pts)
sv=OLD['arch-severus'][3];sx,sz=math.sin(sv['yaw']),math.cos(sv['yaw']);st=lambda v:(sv['x']+sx*v,sv['z']+sz*v)
newroad('severus-way-east',[W1,(-26.3,-54.5),st(8.7)],2.9,'on foot from the square to the steps of the Arch of Severus; its floor, seven steps up, leads through the middle bay',openEnd=['last'])
newroad('severus-way-west',[(-49.6,-69.2),st(-8.7)],2.9,'on foot from the Clivus Capitolinus to the west steps of the Arch of Severus',openEnd=['last'])
newroad('caesar-doors',[(24.6,-88.6),(17,-93.5),(11.7,-100.5),(11.7,-106.5),(15.4,-113)],1.8,'from the Argiletum past the back of the Curia to the open doors of the Forum of Caesar',openEnd=['last'])
ca=RR['clivus-argentarius']['pts'];n=min(range(len(ca)),key=lambda i:math.dist(ca[i],(-56.6,-75.6)));line('clivus-argentarius',ca[:n+1]+[(-50.6,-75.2),(-43,-79.5),(-33.5,-81.8),(-27.4,-78),(-21,-70.8),(-14,-61.5),JOIN],note='between the Capitol and the Forum of Caesar, round the north side of the Arch of Severus to the front of the Curia')
cc=RR['clivus-capitolinus'];cc['pts']=[[-50.6,-75.2],[-50.1,-72.2]]+cc['pts'];cc['y']=[0,0]+cc['y']
# paving
A={a['id']:a for a in AP};fo=A['forum']['poly'];i=next(i for i,p in enumerate(fo) if p==[37.5,3]);j=next(i for i,p in enumerate(fo) if p==[-42.83,-14.83])
A['forum']['poly']=[[-30.5,-45.6],[-23.2,-60.5],[-15,-68],[-2.9,-62.6],[11.0,-68.3],[-2.4,-42.9],[46.7,-16.8]]+fo[i:j+1]
A['curia']['poly']=[[round(v,2) for v in OLD['curia'][4](p)] for p in A['curia']['poly']];A['aemilia']['poly']=[OLD['aemilia'][4](p) for p in A['aemilia']['poly']];A['arch-severus']['poly']=[OLD['arch-severus'][4](p) for p in A['arch-severus']['poly']]
for i in('curia','aemilia','arch-severus'): A[i]['clear'].update({k:OLD[i][4](A[i]['clear'][k]) for k in('from','to')})
A['ground-argiletum']['poly']=[[-15.5,-86.2],[17.4,-118.2],[22,-114],[42,-95.5],[48,-101],[72,-77.5],[60,-62],[60,-43],[45.5,-49.5],[11.2,-68],[-3.1,-62.7]]
A['ground-capitol-foot']['poly']=[[-80,-150],[-74,-146],[-34,-105],[-15.5,-86.2],[-3,-62.7],[-15,-52],[-30.54,-46.0],[-59.17,-21.64],[-59.22,-31.3],[-56,-60],[-62,-89],[-72,-112]]
A['ground-corneta']['poly']=[[60,-43],[60,-62],[73,-78],[118,-33],[110,-16],[84,-5],[63,8],[36,1],[46.7,-16.8]]
AP[:]=[q for q in AP if q['id'] not in('curia-back','curia-way')]
AP.append(dict(id='curia-way',poly=[[-15.2,-71.4],[-8.6,-65],[-8,-44],[-15,-44]],paved=True,clear=dict(half=3,**{'from':[-11.6,-71.4],'to':[-11.5,-44]})))
AP.append(dict(id='curia-back',poly=[[18.6,-84.6],[1.6,-101.6],[5,-105],[22,-88]],paved=True,under=True))
for s in SI:
    if s['id'].startswith('severus-'): s['from']=[-36,-64];s['yaw']=round(sv['yaw'],4) if 'yaw' in s else None;s.pop('yaw') if s['yaw'] is None else 0;s['to']=[-49.6,-69.2] if s['id'].endswith('clivus') else [-12,-46.5]
# houses that must make room
_c=OLD['curia'][3];CB=cor(dict(_c,x=_c['x']+(_c['d']/2+3)*.7071,z=_c['z']-(_c['d']/2+3)*.7071,d=6.4))
LEFT={'site:curia','site:aemilia','site:board','site:praetor','place:praetor-table','site:eques','place:auction-spear','site:levy','site:priest','site:mundus','place:treasury-steps'}
OUT=[(q['x'],q['z']) for q in json.load(open('game-places.json')) if q['key'] in LEFT]+[tuple(q['new']) for q in J('forum-turn')['game_spots'] if q['key'] in LEFT]
QP[:]=[q for q in QP if not any(math.dist(q[:2],o)<.6 for o in OUT)]+[(q['x'],q['z'],1.5) for q in json.load(open('game-places.json')) if q['key'] not in LEFT]
import os
_h=os.path.dirname(os.path.abspath(__file__));EX=[]
if J('meta')['version'].startswith('v3.4'): # only places that are free in v3.5.3 too, so that the houses stand alike in both lines
    _r={(r['id']) for r in R};EX=[p for p in json.load(open(_h+'/v3.5.3/plots.json')) if p['id'] not in('p7347','p7356','p7357','p7361','p7362') and (p['id'] not in PP or math.dist((p['x'],p['z']),(PP[p['id']]['x'],PP[p['id']]['z']))>.2)];P.extend(EX);RX=[r for r in json.load(open(_h+'/v3.5.3/roads.json')) if r['id'] not in _r];R.extend(RX)
MOVE=['p7347','p7356','p7357','p7361','p7362'];HM=[];NB=[]
for i in MOVE:
    p=PP[i];P.remove(p);c=[]
    for r in R:
        if r.get('steps'): continue
        for a,b in zip(r['pts'],r['pts'][1:]):
            l=math.dist(a,b)
            if l<.5 or near(p['x'],p['z'],a,b)>330: continue
            dx,dz=(b[0]-a[0])/l,(b[1]-a[1])/l
            for t in range(0,int(l)+1):
                for s in(1,-1):
                    nx,nz=-dz*s,dx*s;h=r['half']+.5+p['d']/2;o=dict(p,x=r2(a[0]+dx*t+nx*h),z=r2(a[1]+dz*t+nz*h),yaw=round(math.atan2(-nx,-nz),4));c.append((math.dist((o['x'],o['z']),(p['x'],p['z'])),r['id'],r['cls'],o))
    c.sort(key=lambda q:q[0]);done=None
    if not EX: # the later line: the same places as in v3.4.2
        g=next((h for h in json.load(open(_h+'/v3.4.2/forum-moves.json'))['houses'] if h['id']==i),None);c=[q for q in c if g and math.dist((q[3]['x'],q[3]['z']),g['new'][:2])<.05 and abs(q[3]['yaw']-g['new'][2])<.01]
    for q in c:
        o=q[3]
        if -62<o['x']<46 and -80<o['z']<20 or -210<o['x']<-61 and -210<o['z']<90 or hit(cor(o,1),CB) or any(inp(cor(o,1),*e) for e in((14,-115),(16,-117),(-9.5,-91.5),(-7.2,-93.7))): continue
        if ok(o,things(o,30),segs(o['x'],o['z'],45),.6): done=q;break
    P.append(p)
    if not done: print('NO PLACE',i);NB.append(i);continue
    o=done[3];HM.append(dict(id=i,old=[p['x'],p['z'],p['yaw']],new=[o['x'],o['z'],o['yaw']]));p.update(x=o['x'],z=o['z'],yaw=o['yaw'],y=r2(max(0,Y(o['x'],o['z']))),street=done[1],front='lane' if done[2]=='lane' else 'street',touches=[]);print(i,'to',o['x'],o['z'],'on',done[1],'%.0f m'%done[0])
if EX: P[:]=[p for p in P if not any(p is e for e in EX)];R[:]=[r for r in R if not any(r is e for e in RX)]
# older faults the landing check now sees (river, bridges, streets): the mends of v3.5.3
import os
HERE=os.path.dirname(os.path.abspath(__file__));N3=lambda n:json.load(open(HERE+'/v3.5.3/'+n+'.json'));C3=N3('changes');MD=[]
q3={p['id']:p for p in N3('plots')};r3={r['id']:r for r in N3('roads')};l3={l['id']:l for l in N3('landmarks')};SH,LA=J('shrines'),J('latrines')
for m in C3['houses_moved']:
    p=PP.get(m['id'])
    if p and math.dist((p['x'],p['z']),m['old'][:2])<.3:
        o={k:q3[m['id']][k] for k in('x','z','yaw','y','street','front')};p.update(o,touches=[]);MD.append(dict(id=m['id'],old=m['old'],new=m['new'],why=m['why']));HM.append(dict(MD[-1]))
for m in C3['small_moved']:
    for lst,src3 in((L,N3('landmarks')),(SH,N3('shrines')),(LA,N3('latrines'))):
        n3=next((q for q in src3 if q['id']==m['id']),None)
        if not n3: continue
        k=next((i for i,q in enumerate(lst) if q['id']==m['id']),None)
        if k is None: lst.append(n3)
        elif lst[k]==n3: continue
        else: lst[k]=n3
        MD.append(dict(id=m['id'],old=m['old'],new=m['new'],why=m['why']))
for i in('alley-4','lane-clivus-publicius-2b4-404'):
    k=next(i_ for i_,r in enumerate(R) if r['id']==i)
    if R[k]!=r3[i]: R[k]=r3[i];MD.append(dict(id=i,why='narrower or straighter beside a house'))
save('shrines',SH);save('latrines',LA)
# wall pieces and washing lines of houses that moved
gone={m['id'] for m in HM};DR=J('dressing');n0=len(DR['flanks']),len(DR['washing']);DR['flanks']=[f for f in DR['flanks'] if f['of'] not in (MOVE if J('meta')['version'].startswith('v3.5') else gone)];DR['washing']=[w for w in DR['washing'] if not any(g in json.dumps(w) for g in gone)] if not J('meta')['version'].startswith('v3.5') else [w for w in DR['washing'] if not any(g in json.dumps(w) for g in MOVE)];print('dressing taken away',n0[0]-len(DR['flanks']),n0[1]-len(DR['washing']));save('dressing',DR)
print('mended',[m['id'] for m in MD])
save('landmarks',L);save('arches',AA);save('roads',R);save('approaches',AP);save('plots',P);save('sights',SI)
MOVED=dict(landmarks=[dict(id=k,old=[v[0],v[1],round(v[2],4)],new=[v[3]['x'],v[3]['z'],v[3]['yaw']]) for k,v in OLD.items()],houses=HM,mended=MD,roads_new=['severus-way-east','severus-way-west','caesar-doors']);json.dump(MOVED,open(D_+'/forum-moves.json','w') if 'D_' in globals() else open(sys.argv[1].rstrip('/')+'/forum-moves.json','w'),ensure_ascii=False,separators=(',',':'))
print({k:v[:3] for k,v in OLD.items()})
M=J('meta');M['counts']['roads']=len(R);save('meta',M)

M=J('meta');v=M['version']
new='v3.4.2' if v.startswith('v3.4') else 'v3.5.4';M['version']=new;M['before']=v;save('meta',M);OC=J('changes')
save('changes',dict(version=new[1:],since=v[1:],what=['Curia, Arch of Severus, Rostra and Basilica Aemilia moved to the sides and directions of the real Forum (sources/forum-plan.md)','streets round them joined again; the arch is walked through on foot, carts pass north of it','a paved way to the open doors of the Forum of Caesar','five houses moved, ids kept','the game spots round the four at new places (forum-turn.json, forum-moves.json)','lines of sight in the square and the opening view (views.json)']+(['houses and small monuments that stood in the river, on a bridge or on a street moved, as in v3.5.3'] if MD else []),moves=MOVED,before=OC))
F=J('forum-turn')
for b_ in F['buildings']:
    if b_['id'] in OLD: o=OLD[b_['id']][3];b_['new']=[o['x'],o['z'],o['yaw']]
F['buildings']+=[dict(id=i,old=[OLD[i][0],OLD[i][1],round(OLD[i][2],4)],new=[OLD[i][3]['x'],OLD[i][3]['z'],OLD[i][3]['yaw']],alone=True) for i in OLD if i not in {b_['id'] for b_ in F['buildings']}]
F['roads_new']=list(F['roads_new'])+MOVED['roads_new'];save('forum-turn',F)
