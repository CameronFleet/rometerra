# forum34.py <folder, a copy of v3.3.3>: v3.4, first part. The Roman Forum is turned; streets, paving, shops and houses follow.
import json,math,sys,itertools
D=sys.argv[1]+'/';J=lambda n:json.load(open(D+n+'.json'))
def save(n,d): open(D+n+'.json','w').write(json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('},{','},\n{'))
A=math.radians(21);C,S=math.cos(A),math.sin(A);PV=(-3,14.5);r2=lambda v:round(v,2)
f=lambda x,z:(PV[0]+(x-PV[0])*C-(z-PV[1])*S,PV[1]+(x-PV[0])*S+(z-PV[1])*C)
g=lambda u,v:(u*C-v*S,u*S+v*C) # along and across the turned Forum
L=J('landmarks');AR=J('arches');B={l['id']:l for l in L+AR};R=J('roads');P=J('plots');H=J('hills');F=J('hills-fine');AP=J('approaches');RW=J('retaining');G=J('planting')
def cor(o,m=0): c,s=math.cos(o['yaw']),math.sin(o['yaw']);return [(o['x']+a*(o['w']/2+m)*c+b*(o['d']/2+m)*s,o['z']-a*(o['w']/2+m)*s+b*(o['d']/2+m)*c) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]
def loc(o,u,v): c,s=math.cos(o['yaw']),math.sin(o['yaw']);return [r2(o['x']+u*c+v*s),r2(o['z']-u*s+v*c)]
def hit(a,b):
    for p in(a,b):
        for i in range(len(p)):
            q=p[(i+1)%len(p)];n=(q[1]-p[i][1],p[i][0]-q[0]);x=[n[0]*t[0]+n[1]*t[1] for t in a];y=[n[0]*t[0]+n[1]*t[1] for t in b]
            if max(x)<=min(y)+1e-6 or max(y)<=min(x)+1e-6: return False
    return True
def inp(p,x,z):
    c=False
    for a,b in zip(p,p[1:]+p[:1]):
        if (a[1]>z)!=(b[1]>z) and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0]: c=not c
    return c
def near(x,z,a,b): dx,dz=b[0]-a[0],b[1]-a[1];l=dx*dx+dz*dz or 1;t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/l));return math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)
# 1. the buildings
MAIN=['works','castor','saturn','vesta','regia','atrium','publica','juturna','rostra'];OWN={'works':(-37.6,17.8,-A),'saturn':(-45.6,-33.3,-A),'curia':(-36.45,-85.25,-math.pi/4),'aemilia':(14,-60.5,-math.radians(28)),'arch-severus':(-14.5,-33.5,math.pi/2-math.radians(32)),'atrium':(*g(79.1,43.7),-A)}
moves=[]
for i in MAIN+['aemilia','curia','arch-severus']:
    o=B[i];old=(o['x'],o['z'],o['yaw']);x,z=f(o['x'],o['z']);n=OWN.get(i) or (x,z,o['yaw']-A);t=old[2]-n[2]
    for e in o.get('entrances',[]):
        c,s=math.cos(old[2]),math.sin(old[2]);a,b=e['at'][0]-old[0],e['at'][1]-old[1];u,v=a*c-b*s,a*s+b*c;o2=dict(x=n[0],z=n[1],yaw=n[2]);e['at']=loc(o2,u,v);e['facing']=round(e['facing']-t,4)
    o.update(x=r2(n[0]),z=r2(n[1]),yaw=round(n[2],4));moves.append(dict(id=i,old=[old[0],old[1],round(old[2],4)],new=[o['x'],o['z'],o['yaw']],turn=round(math.degrees(t),1),alone=i in OWN))
q=B['aemilia'];ent=lambda i,u,v,face,b='model':dict(id=i,at=loc(q,u,v),facing=round(q['yaw']+face,4),basis=b)
q['entrances']=[ent('front',0,14.37,0)]+[ent('end-'+n,s*27.5,10.35,s*math.pi/2) for n,s in(('west',-1),('east',1))]+[ent('back-'+n,s*17.54,-14.37,math.pi) for n,s in(('west',-1),('east',1))]
q['ways']=dict(foot=[[loc(q,-27.4,10.35),loc(q,27.4,10.35)],[loc(q,0,14.3),loc(q,0,10.35)],[loc(q,-17.54,-14.3),loc(q,-17.54,10.35)],[loc(q,17.54,-14.3),loc(q,17.54,10.35)]],carts=[]);q=B['curia'];q['entrances']=[ent('front',0,15,0)]
B['castor']['entrances']=[dict(id='front',at=loc(B['castor'],0,-16.875),facing=round(B['castor']['yaw']+math.pi,4),basis='the steps face the square, as on the ground and as the quest spot at their foot has it')]
B['works']['entrances'].append(dict(id='forum',at=loc(B['works'],0,-15.625),facing=round(B['works']['yaw']+math.pi,4),basis='the open side towards the square'))
B['atrium']['entrances']=[dict(id='front',at=loc(B['atrium'],-14.375,-2),facing=round(B['atrium']['yaw']-math.pi/2,4),basis='beside the Temple of Vesta, as on the ground; the long side stands against the hill')]
MO=[dict(id='mark1',name='Temple of Antoninus and Faustina',x=44,z=-6.3,yaw=-.28,w=9.7,d=9,was=[72,-18,0]),dict(id='mark3',name='Arch of Augustus',**dict(zip('xz',map(r2,g(42.1,21)))),yaw=round(-A,4),w=12.4,d=4.3,opening=5,over='lacus-juturnae',was=[1,43]),dict(id='mark4',name='Arch of Fabius',x=74.5,z=6.6,yaw=1.13,w=20.2,d=7,opening=11.6,over='via-sacra',was=[77,17]),dict(id='mark2',name='Temple of Romulus',x=104,z=0,yaw=0,w=9.7,d=9,was=[104,0,0])]
for m in MO: m.update(h=8 if 'over' in m else 7,hBasis='rough',walkin=None,source=[],sourcesOpened=False,**(dict(open=True) if 'over' in m else {}),small=True,kind='arch' if 'over' in m else 'temple',floor=0,entrances=[],status='open',model='none',note='a small monument with ground of its own'+('; the street passes through its opening' if 'over' in m else ''))
save('landmarks',L+MO);save('arches',AR)
# 2. streets
RR={r['id']:r for r in R};new=[]
def street(i,pts,half,cls='street',carts=False,ys=None,note=''):
    q=[];yy=[];ys=ys or [0]*len(pts)
    for k,(a,b) in enumerate(zip(pts,pts[1:])):
        m=max(1,round(math.dist(a,b)/4));q+=[[r2(a[0]+(b[0]-a[0])*t/m),r2(a[1]+(b[1]-a[1])*t/m)] for t in range(m)];yy+=[r2(ys[k]+(ys[k+1]-ys[k])*t/m) for t in range(m)]
    q.append([r2(v) for v in pts[-1]]);yy.append(ys[-1]);r=dict(RR.get(i) or dict(id=i,key=i,new=True,status='open'),cls=cls,half=half,pts=q,y=yy,carts=carts,steps=[])
    if note: r['note']=note
    if i in RR: R[[x['id'] for x in R].index(i)]=r
    else: R.append(r);new.append(i)
    RR[i]=r
def keep(i,test):
    r=RR[i];k=[n for n,p in enumerate(r['pts']) if test(p)];return [r['pts'][n] for n in k],[r['y'][n] for n in k]
p,y=keep('via-sacra',lambda p:p[0]>106);m=p+[(96,-9),(85,0),(64,13.2),(26,3.6),(-14,-13.5),g(-37,2)];street('via-sacra',m,5.8,'artery',True,y+[0]*6);street('sacra-saturn',[g(-37,2),g(-39.6,-12),g(-39.6,-24),g(-36.5,-38)],3,'street',True,note='the road between the Temple of Saturn and the Arch of Severus; carts pass behind the arch')
p,y=keep('via-flaminia-urbs',lambda p:p[1]<-128);street('via-flaminia-urbs',p,5.8,'artery',True,y)
street('clivus-argentarius',[p[-1],(-66.5,-114),(-60.2,-99),(-58.3,-87.5),(-52.2,-73.3),(-39.5,-60.8),(-30,-51.2),g(-36.5,-38)],2.9,'street',True,note='between the Capitol and the Forum of Caesar, past the front of the Curia')
RR['clivus-argentarius']['basis']='the street is known, its line fitted between the buildings of this plan'
o=RR['clivus-capitolinus'];on=[(a,b) for a,b in zip(o['pts'],o['y']) if a[0]<-58];street('clivus-capitolinus',[(-47.5,-68.8),(-53.6,-50),(-58,-44.5)]+[a for a,_ in on],3,'street',False,[0,.8,1.6]+[b for _,b in on]);
p,y=keep('vicus-iugarius',lambda p:p[1]>28);street('vicus-iugarius',[(-78.4,27)]+p,4.1,'street',True,[0]+y)
street('iugarius-head',[g(-37,5),g(-45,8.5),g(-60,9),g(-64.2,14),g(-64.4,32),(-76.8,21),(-78.4,27)],2.2,'lane')
p,y=keep('vicus-tuscus',lambda p:p[1]>100);street('vicus-tuscus',[g(8.55,10),g(8.55,52),(-16,71.5)]+p,4.1,'street',True,[0]*3+y)
p,y=keep('argiletum-foot',lambda p:p[0]>62);street('argiletum-foot',p+[(59.63,-88.87)],2,'street',False,y+[0])
street('argiletum-forum',[(57,-86.2),(55,-85.5),(40,-89.5),(18,-94),(4,-94),(-10,-84.8),(-23.5,-69),(-24,-56),g(-36.5,-38)],2.8,'street',False,note='the foot of the Argiletum: from the Forum of Nerva between the Curia and the Basilica Aemilia');RR['argiletum-forum']['trades']='booksellers and shoemakers'
q=B['aemilia'];street('post-aemiliam',[loc(q,-24,-16.6),loc(q,31.5,-16.6)],1.8,'lane',note='behind the Basilica Aemilia, to its back doors')
street('aemilia-end',[(55,-85.5),(50.5,-72),loc(q,31.5,-16.6),loc(q,31.5,14),(28,-14),(29,4)],2,'lane');street('corneta',[(57.6,-85),(66,-72),(68.5,-45),(67.5,-20),(66,11)],2.2,'lane',note='a lane from the Argiletum to the Sacred Way; the name is old, its line ours')
street('peace-walk',[(67.2,-65),(72,-61.5),(107,-26.5),(108,-12)],2.2,'lane',note='along the wall of the Temple of Peace, a row of houses between')
street('via-nova',[(-12.6,60.5),(4,65.5),(27,70),(39.5,71),g(62.2,41.7)],2.2,'lane',note='its lower end, from the Vicus Tuscus past the front of Vesta to the house of the Vestals');street('publica-side',[(83,1),(86.4,30),(86.4,45),(87.91,55.77)],1.8,'lane')
q=B['works'];street('post-iuliam',[(-77.6,24),loc(q,-32,18.4),loc(q,35,18.4)],2.2,'lane',note='behind the Basilica Julia')
street('lacus-juturnae',[g(42.1,3),g(42.1,35.5)],2.5,'lane',note='past the spring, under the Arch of Augustus')
gone=['lane-via-sacra-13a2-495','lane-argiletum-3a3-443','lane-via-sacra-12a1-494'];R=[r for r in R if r['id'] not in gone];RR={r['id']:r for r in R}
# 3. ground
def each(fn,box):
    for h in [H]+F:
        for j in range(h['rows']):
            z=h['origin'][1]+j*h['step']
            if box[1]<z<box[3]:
                for i in range(h['columns']):
                    x=h['origin'][0]+i*h['step']
                    if box[0]<x<box[2]: k=j*h['columns']+i;h['heights'][k]=fn(x,z,h['heights'][k])
def Y(x,z):
    h=H;a=(x-h['origin'][0])/h['step'];b=(z-h['origin'][1])/h['step'];i,j=int(a),int(b);u,v=a-i,b-j;k=j*h['columns']+i;q=h['heights'];n=h['columns'];return (q[k]*(1-u)+q[k+1]*u)*(1-v)+(q[k+n]*(1-u)+q[k+n+1]*u)*v
at=B['atrium'];bed=cor(at,1);back=[loc(at,-15.2,-8.3),loc(at,15.2,-8.3)]
cc=RR['clivus-capitolinus']
ag=RR['clivus-argentarius']['pts']
def ground(x,z,h):
    if h<4.1 and not inp(cor(B['records'],2.6),x,z) and min(near(x,z,a,b) for a,b in zip(ag,ag[1:]))<(7 if z<-80 else 4.6): return 0
    if inp(bed,x,z): return 0
    if inp(cor(B['works'],1),x,z) or inp(cor(B['saturn'],1),x,z): return 0
    best=(9,0)
    for a,b,ya,yb in zip(cc['pts'],cc['pts'][1:],cc['y'],cc['y'][1:]):
        d=near(x,z,a,b)
        if d<best[0]: l=math.dist(a,b);t=max(0,min(1,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/(l*l)));best=(d,ya+(yb-ya)*t)
    if best[0]<3.9 and x>-66: return r2(best[1])
    if x>-68.3 and z<-36 and z>-53: return 0 if best[0]>4.4 or x>-55 else h
    return h
each(ground,(-85,-125,85,100))
# walls: those of the lost end of the ramp go, new low ones along its turn, one behind the Atrium
drop={f'wall-capitoline-{n}' for n in(294,295,296,299,300,301)};RW=[w for w in RW if w['id'] not in drop];G=[c for c in G if c['id'] not in {f'cap-{n}' for n in(294,295,296,299,300,301)}]
def wall(i,a,b,foot,top,level,t=1): RW.append(dict(id=i,pts=[[r2(v) for v in a],[r2(v) for v in b]],foot=[r2(foot[0]),r2(foot[1])],top=[r2(top[0]),r2(top[1])],thick=t,level=level,features=[]))
pp=[(p,h) for p,h in zip(cc['pts'],cc['y']) if p[0]>-69 and h>.95]
for k,((a,ya),(b,yb)) in enumerate(zip(pp,pp[1:])):
    l=math.dist(a,b);nx,nz=-(b[1]-a[1])/l,(b[0]-a[0])/l
    for n,s in(('l',1),('r',-1)): wall(f'wall-capitoline-turn-{k}{n}',(a[0]+nx*s*3.9,a[1]+nz*s*3.9),(b[0]+nx*s*3.9,b[1]+nz*s*3.9),(-.2,-.2),(max(ya,yb)+.9,)*2,'clivus-capitolinus',.6)
print('hill behind the Atrium',[r2(Y(*loc(at,u,v))) for v in(-9.8,9.8) for u in(-14,0,14)]);top=max(Y(*loc(at,u,-9.5)) for u in(-15,-8,0,8,15));lo,hi=sorted((Y(*loc(at,0,-9.8)),Y(*loc(at,0,9.8))));side=1 if Y(*loc(at,0,9.8))>Y(*loc(at,0,-9.8)) else -1
for n,(a,b) in enumerate((((-15.4,side*8.6),(15.4,side*8.6)),((-15.4,0),(-15.4,side*8.6)),((15.4,0),(15.4,side*8.6)))):
    A1,B1=loc(at,*a),loc(at,*b);h=max(Y(*loc(at,a[0]+(b[0]-a[0])*t+(0 if n==0 else math.copysign(1.6,a[0])),a[1]+(b[1]-a[1])*t+(side*1.6 if n==0 else 0))) for t in(0,.25,.5,.75,1))
    if h>.5: wall(f'wall-palatine-atrium-{n}',A1,B1,(0,0),(h+.3,)*2,'behind the house of the Vestals')
# 4. paving
SQ=[g(-34,-55),(-17.4,-61),(31.2,-35.2),(34.5,-24),(37.5,3),(64,8),(62,18),g(48.5,10.6),g(44.6,10.6),g(44.6,38),g(35.4,38),g(35.4,20.5),g(13.4,20.5),g(13.4,12),g(4.6,12),g(4.6,14.2),g(-60.8,14.2),g(-66,9),g(-63.5,1.5),g(-54.5,1.5),g(-45.3,1.5),g(-44.5,-32)]
SQ=[[r2(a),r2(b)] for a,b in SQ];cu=B['curia']
AP=[a for a in AP if a['id'] not in('saturn','castor','caesarforum','nerva','concord')]
def app(i,poly,a,b,note='paved up to the lowest step'): AP.append(dict(id=i,poly=[[r2(v) for v in p] for p in poly],paved=True,clear=dict(half=3,**{'from':[r2(v) for v in a],'to':[r2(v) for v in b]}),note=note))
def front(i,deep,w=None,v0=None):
    o=B[i];w=w or o['w']/2;v=v0 or o['d']/2;app(i,[loc(o,-w,v),loc(o,w,v),loc(o,w,v+deep),loc(o,-w,v+deep)],loc(o,0,v),loc(o,0,v+deep))
app('forum',SQ,(0,3),(20,-12),'the square of the Roman Forum, one level paving at 0 to the lowest steps of its buildings; no house, stall or tree is planned on it')
front('curia',6);front('aemilia',5);front('saturn',5);front('concord',6);front('caesarforum',7);front('nerva',6);front('works',4.6)
o=B['arch-severus'];AP.append(dict(id='arch-severus',poly=[loc(o,-11.6,-9.5),loc(o,11.6,-9.5),loc(o,11.6,9.5),loc(o,-11.6,9.5)],paved=True,clear=dict(half=3,**{'from':loc(o,0,-9.5),'to':loc(o,0,9.5)}),note='paving to the lowest step on the side of the Forum, road paving to the steps on the side of the Capitol; carts pass behind the arch'))
for n,p,t in (('argiletum',[(-15.5,-86.2),(17.4,-118.2),(22,-114),(42,-95.5),(48,-101),(72,-77.5),(60,-62),(45.5,-60),(-3.5,-86.4),(-17.6,-61),(-37.5,-66.5)],'the ground between Caesar, Augustus, Nerva, the Curia and the Basilica Aemilia'),('capitol-foot',[(-80,-150),(-74,-146),(-34,-105),(-55,-83.5),(-38,-66),(-17,-61),g(-36.5,-50),g(-45,-32),g(-63,1),g(-66.5,-8),(-56,-60),(-62,-89),(-72,-112)],'round the Curia and the Temple of Saturn'),('corneta',[(45.5,-60),(60,-62),(73,-78),(118,-33),(110,-16),(84,-5),(63,8),(36,1),(34,-24),(31.5,-35)],'courts between the shops east of the Basilica Aemilia'),('vesta',[g(35.4,20),g(44,10),(62,17),(88,6),(88,58),(76,68),(62,70),(41,72),(38,80),(0,72),(-15,64),g(13.4,58),g(35.4,54)],'between Castor, Vesta, the Regia and the high priest\'s house')):
    AP.append(dict(id='ground-'+n,poly=[[r2(a),r2(b)] for a,b in p],paved=True,under=True,note='paving under and between the houses: '+t))
# 5. houses: which go, and new ones
polys=[cor(o,.02) for o in L+AR if o.get('w') and abs(o['x'])<330 and abs(o['z'])<330 and not o.get('open')]+[cor(m,.6) for m in MO]
segs=[(a,b,r['half']) for r in R for a,b in zip(r['pts'],r['pts'][1:]) if min(a[0],b[0])<150 and max(a[0],b[0])>-130 and min(a[1],b[1])<130 and max(a[1],b[1])>-170]
def road(o,m=0):
    q=cor(o,m);pts=[(q[i][0]+(q[(i+1)%4][0]-q[i][0])*t/6,q[i][1]+(q[(i+1)%4][1]-q[i][1])*t/6) for i in range(4) for t in range(6)]+[(o['x'],o['z'])];return any(near(x,z,a,b)<h-.02 for x,z in pts for a,b,h in segs if abs(a[0]-x)<20 and abs(a[1]-z)<20)
box=lambda p:-90<p['x']<112 and -128<p['z']<98
lost=[p for p in P if box(p) and (any(hit(cor(p,-.3),q) for q in polys) or inp(SQ,p['x'],p['z']) or road(p,-.3))];ids={p['id'] for p in lost};lane_gone=[p['id'] for p in P if p['street'] in gone and p['id'] not in ids];P=[p for p in P if p['id'] not in ids]
doors=[(e['at'],e['facing']) for o in L for e in o.get('entrances',[]) if abs(o['x'])<220 and abs(o['z'])<260];clear=[dict(x=a[0]+math.sin(t)*2.6,z=a[1]+math.cos(t)*2.6,w=4.2,d=5,yaw=t) for a,t in doors];cl=[cor(c) for c in clear]
near_p=[p for p in P if -115<p['x']<140 and -150<p['z']<120];hp=[cor(p,-.02) for p in near_p];W=[cor(dict(x=(w['pts'][0][0]+w['pts'][-1][0])/2,z=(w['pts'][0][1]+w['pts'][-1][1])/2,w=math.dist(w['pts'][0],w['pts'][-1]),d=w.get('thick',1),yaw=math.atan2(-(w['pts'][-1][1]-w['pts'][0][1]),w['pts'][-1][0]-w['pts'][0][0]))) for w in RW+J('rock')]
apolys=[a['poly'] for a in AP if a['id']!='forum' and not a.get('under')]
XR=[(c['x'],c['z']) for c in J('crossroads')]+[(c['x'],c['z']) for c in J('shrines')]
num=itertools.count(7336);made=[]
def ok(o):
    q=cor(o)
    if not all(-88<x<112 and -126<z<96 for x,z in q): return False
    if any(hit(q,t) for t in polys) or any(hit(q,t) for t in hp) or any(hit(q,t) for t in cl) or any(hit(q,t) for t in W): return False
    pts=[(q[i][0]+(q[(i+1)%4][0]-q[i][0])*t/5,q[i][1]+(q[(i+1)%4][1]-q[i][1])*t/5) for i in range(4) for t in range(5)]+[(o['x'],o['z'])]
    if any(inp(SQ,*v) for v in pts) or any(inp(a,*v) for a in apolys for v in pts): return False
    if any(math.dist(v,s)<2.6 for v in pts for s in XR): return False
    ys=[Y(*v) for v in pts]
    return max(ys)-min(ys)<.35 and not road(o)
MODEL={'shop':[('taberna/books','INSVLA',9.1,11.5),('thermopolium/row','CAUPONA',9.1,11.5),('taberna/herbs','HERBAE',9.1,11.5),('taberna/books','INSVLA',9.1,11.5),('bakery/row','PANIS',9.1,12),('workshop/row','INSVLA',9.1,12)],
 'house':[('insula/row','INSVLA',12.1,12),('horreum/oil','OLEVM',9.4,12),('insula/row','INSVLA',12.1,12),('thermopolium/row','CAUPONA',9.1,11.5),('taberna/fish','PISCES',9.1,11.5),('insula/row','INSVLA',12.1,12),('fullonica/row','INSVLA',9.2,11.5)]}
def add(o,m,st):
    i=f'p{next(num)}';y=r2(max(0,Y(o['x'],o['z'])));r=dict(id=i,x=r2(o['x']),z=r2(o['z']),w=o['w'],d=o['d'],yaw=round(o['yaw'],4),trade=m[1],model=m[0],group='g'+i[1:],touches=[],y=y,cut=False,street=st,front='street' if RR[st]['cls']!='lane' else 'lane',status='open',new=True)
    if m[0]=='insula/row': r['wanted']='plain row, no shop'
    P.append(r);made.append(r);hp.append(cor(r,-.02))
def along(st,kind,sides=(1,-1),lo=0,hi=1e9,gap=.12,small=True):
    r=RR[st];n=0;cyc=itertools.cycle(MODEL[kind])
    for s in sides:
        run=0
        for a,b in zip(*(lambda q:(q,q[1:]))(simple(r['pts']))):
            l=math.dist(a,b);ux,uz=(b[0]-a[0])/l,(b[1]-a[1])/l;nx,nz=uz*s,-ux*s;yaw=math.atan2(-nx,-nz);t=0
            while t<l:
                m=next(cyc);done=False
                for mm in [m]+([('insula/leaning','INSVLA',10,12),('insula/cottage','INSVLA',10,9)] if small else []):
                    c=t+mm[2]/2;o=dict(x=a[0]+ux*c+nx*(r['half']+gap+mm[3]/2),z=a[1]+uz*c+nz*(r['half']+gap+mm[3]/2),w=mm[2],d=mm[3],yaw=yaw)
                    if lo<=run+c<=hi and c<l+mm[2]*.4 and ok(o): add(o,mm,st);t+=mm[2]+.02;done=True;n+=1;break
                if not done: t+=.5
            run+=l
    return n
def simple(p):
    o=[p[0]]
    for i in range(1,len(p)-1):
        a,b,c=o[-1],p[i],p[i+1]
        if abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/(math.dist(a,c) or 1)>.12: o.append(b)
    return o+[p[-1]]
def against(i,sides,kind='shop'): # shops with their backs on an outer wall, fronts on the nearest paving
    n=0;o=B[i];cyc=itertools.cycle(MODEL[kind])
    for sd in sides:
        half,deep=(o['w']/2,o['d']/2) if sd in(0,2) else (o['d']/2,o['w']/2);yaw=o['yaw']+sd*math.pi/2;t=-half
        while t<half:
            m=next(cyc);done=False
            for mm in [m,('insula/cottage','INSVLA',10,9)]:
                b=dict(x=o['x'],z=o['z'],yaw=yaw);x,z=loc(b,t+mm[2]/2,deep+{'forumaugustus':1.12,'caesarforum':.46,'peace':.36}.get(i,.1)+mm[3]/2);q=dict(x=x,z=z,w=mm[2],d=mm[3],yaw=yaw)
                if t+mm[2]>half+4 or not ok(q): continue
                fx,fz=loc(q,0,mm[3]/2+.3);best=min((min(near(fx,fz,a,b2) for a,b2 in zip(r['pts'],r['pts'][1:]))-r['half'],r['id']) for r in R if any(abs(p[0]-fx)<40 and abs(p[1]-fz)<40 for p in r['pts']) or r['id']=='via-sacra')
                if best[0]>6 and not inp(SQ,fx,fz): continue
                add(q,mm,best[1]);t+=mm[2]+.02;done=True;n+=1;break
            if not done: t+=.5
    return n
if __name__=='__main__':
    print('moved');[print('  ',m) for m in moves];print('houses gone',[(p['id'],p['model'],p.get('keep')) for p in lost],'street gone under',lane_gone)
    print('ground over the back of the Atrium',r2(top),'side',side)
    for i,s in(('caesarforum',(1,3)),('nerva',(0,)),('forumaugustus',(0,3)),('peace',(0,3,1,2)),('curia',(3,2)),('castor',(1,3)),('publica',(0,1,2,3)),('atrium',(1,3)),('regia',(1,))): print('against',i,against(i,s))
    for st,k in(('argiletum-forum','shop'),('post-aemiliam','shop'),('via-sacra','shop'),('peace-walk','house'),('corneta','house'),('publica-side','house'),('via-nova','house'),('aemilia-end','shop'),('clivus-argentarius','shop'),('vicus-tuscus','shop'),('post-iuliam','house'),('vicus-iugarius','house'),('iugarius-head','shop'),('lacus-juturnae','shop'),('via-flaminia-urbs','shop'),('lane-new-0-600','house'),('lane-vicus-iugarius-3b1-499','house')):
        if st in RR: print(st,along(st,k))
    # 6. what moves with the Forum
    pts=[q for i in MAIN for q in [(lambda o:o)(m) for m in moves if m['id']==i]]
    PL=J('places');SAT=loc(B['saturn'],7.22,18.33) # at the foot of the temple's steps, as before
    for q in PL:
        if q['id'] in('clerks-table','praetor','52','68'): q['x'],q['z']=SAT if q['id'] in('clerks-table','68') else map(r2,f(q['x'],q['z']));q['turned']=True
    save('places',PL);Q=J('quest-places')
    for q in Q['places']:
        if q['id'] in('grain-table','castor-steps'): q['at']=[r2(v) for v in f(*q['at'])];q['turned']=True
    save('quest-places',Q);X=J('crossroads')
    for c in X:
        if c['id']=='crossroads-1': c['x'],c['z']=map(r2,(-9.2,68.6))
    save('crossroads',X);SI=J('sights')
    for s in SI:
        if s['id'].startswith('severus'): a=B['arch-severus'];s['from']=[a['x'],a['z']];s['to']=[-39.5,-60.8] if 'clivus' in s['id'] else loc(a,0,38)
    save('sights',SI)
    DR=J('dressing')
    for k in DR:
        if isinstance(DR[k],list): DR[k]=[o for o in DR[k] if not(isinstance(o,dict) and o.get('of') in ids)]
    save('dressing',DR);save('blind-sides',[b for b in J('blind-sides') if b['plot'] not in ids])
    save('roads',R);save('plots',P);save('hills',H);save('hills-fine',F);save('approaches',AP);save('retaining',RW);save('planting',G)
    area=[[-80,-52],[-62,-44],[-34,-30],[62,-30],[92,2],[92,40],[90,78],[52,78],[4,60],[-74,50],[-76,14]]
    FT=dict(turn=dict(degrees=21,clockwise=True,about=list(PV),yaw=round(-A,4),how="x' = px + (x-px) cos 21 - (z-pz) sin 21; z' = pz + (x-px) sin 21 + (z-pz) cos 21; yaw' = yaw - 0.3665"),area=area,buildings=moves,places=[dict(id=i,old=a,new=SAT if i in('clerks-table','68') else [r2(v) for v in f(*a)]) for i,a in(('clerks-table',(-52.78,-1.67)),('68',(-52.78,-1.67)),('praetor',(-8.89,-19.59)),('52',(-23.58,47.72)),('grain-table',(14,-24)),('castor-steps',(10,16.5)))],start=dict(at=[0,3],moves=False),houses_gone=sorted(ids),houses_new=[p['id'] for p in made],roads_gone=gone,roads_new=new,sources='The angles rest on the mapped footprints of the ruins (OpenStreetMap) and on a contributor\'s plan on Wikimedia Commons (File:Plan-forums-imperiaux.png), not on an excavator\'s measured plan. The Curia\'s place and its line with the Forum of Caesar are confirmed separately by published studies, named by the history check and not read by the designer: Carettoni 1960 (https://romaarcheologiaerestauroarchitettura.wordpress.com/wp-content/uploads/2020/11/1960-carettoni-forum.pdf) and Digital Augustan Rome (https://www.digitalaugustanrome.org/records/curia-iulia/, https://www.digitalaugustanrome.org/records/forum-iulium/). They do not give the angle of the south side in degrees.')
    save('forum-turn',FT);[p.update(street='corneta') for p in P if p['id']=='p3799'];save('plots',P);M=J('meta');M['version']='v3.4-forum';M['counts'].update(roads=len(R),plots=len(P));save('meta',M)
    save('changes',dict(version='3.4-forum',since='3.3.3',what=['The Roman Forum is turned 21 degrees clockwise; the Basilica Aemilia 28, the Curia 45, the Arch of Severus 32: forum-turn.json','streets, paving, shops and houses round it follow','small monuments with ground of their own stand in landmarks.json (small: true)'],sources=FT['sources'],houses=dict(gone=sorted(ids),new=FT['houses_new']),roads_new=new,roads_gone=gone,before=J('changes')))
    print('hill now',[r2(max(Y(*loc(B['atrium'],u,9.8)) for u in(-14,0,14)))]);print('new houses',len(made),'roads',len(new))
