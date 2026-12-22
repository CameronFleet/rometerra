# baths359.py <v3.5.9 folder, a copy of v3.5.8>: Baths of Diocletian turned to the north-east with a way to every gate; Caracalla's front way cleared; six plain houses before the Forum's temples go. Sources: sources/diocletian.md
import json,math,sys
s=open('fitlot.py').read().replace("V='v3.5.6/'","V=sys.argv[1]+'/'").replace("__name__=='__main__'","False");exec(s)
D=sys.argv[1]+'/'
def save(n,o): json.dump(o,open(D+n+'.json','w'),ensure_ascii=False,separators=(',',':'))
r2=lambda v:round(v,2);L=J('landmarks');R=J('roads');P=J('plots');AP=J('approaches');HI=J('hills');o=next(l for l in L if l['id']=='diocletian');F=o['floor']
o['yaw']=2.217;S,C=math.sin(o['yaw']),math.cos(o['yaw']);W=lambda u,v:[r2(o['x']+u*C+v*S),r2(o['z']-u*S+v*C)];loc=lambda x,z:((x-o['x'])*C-(z-o['z'])*S,(x-o['x'])*S+(z-o['z'])*C)
hw,hd=o['w']/2,o['d']/2;t=lambda a:round((o['yaw']+a+math.pi)%(2*math.pi)-math.pi,4)
o['entrances']=[dict(id='front',at=W(0,hd),facing=t(0),wide=4.7,basis='known'),dict(id='north-west',at=W(hw,0),facing=t(math.pi/2),wide=4.6,basis='likely'),dict(id='south-east',at=W(-hw,0),facing=t(-math.pi/2),wide=4.6,basis='likely'),dict(id='back-north-west',at=W(80,-hd),facing=t(math.pi),wide=4.6,basis='guess'),dict(id='back-south-east',at=W(-80,-hd),facing=t(math.pi),wide=4.6,basis='guess')]
o['marker']=dict(at=W(0,101),why='the label and map pin belong at the front gate, not in the middle')
o['note']='half size; the front looks north-east';save('landmarks',L)
# the street at the south corner bends 3 m further out
VL=next(r for r in R if r['id']=='vicus-longus');k=min(range(len(VL['pts'])),key=lambda i:math.dist(VL['pts'][i],W(-112.7,-114.7)));a,b,c=VL['pts'][k-1:k+2];at=lambda p,q,d:[r2(p[0]+(q[0]-p[0])*d/math.dist(p,q)),r2(p[1]+(q[1]-p[1])*d/math.dist(p,q))]
yb=VL['y'][k];bend=[at(b,a,9),W(-117,-112.5),at(b,c,26)];VL['pts'][k:k+1]=bend
ya,yc=VL['y'][k-1],VL['y'][k+1];VL['y'][k:k+1]=[r2(yb+(ya-yb)*9/math.dist(a,b)),yb,r2(yb+(yc-yb)*26/math.dist(b,c))]
q=next(r for r in R if r['id']=='lane-vicus-longus-4b1-94');i=min(range(len(q['pts'])),key=lambda i:math.dist(q['pts'][i],W(-113.1,95.1)));q['pts'][i]=W(-116,96.5)
# the level ground reaches 116 m to either side, so that one can walk round the halls
n=0;h=HI['heights'];st=HI['step'];cols=HI['columns'];vl=list(zip(VL['pts'],VL['pts'][1:]))
for j in range(int((o['z']-175-HI['origin'][1])/st),int((o['z']+175-HI['origin'][1])/st)):
    for i in range(int((o['x']-175-HI['origin'][0])/st),int((o['x']+175-HI['origin'][0])/st)):
        x,z=HI['origin'][0]+i*st,HI['origin'][1]+j*st;u,v=loc(x,z);e=118.8 if u>0 else 122.5
        if not(105<abs(u)<e and -118<v<118): continue
        f=min(1,(118-abs(v))/6)*min(1,(e-abs(u))/(e-116))
        if u<0 and v<-60: f*=max(0,min(1,(min(near(x,z,*w) for w in vl)-5)/3))
        f=f*f*(3-2*f);y=h[j*cols+i];w=r2(y+(F-y)*f)
        if w!=y: h[j*cols+i]=w;n+=1
print('ground cells levelled',n)
def way(i,pts,half,note,ramp):
    q=[]
    for a,b in zip(pts,pts[1:]): m=max(1,round(math.dist(a,b)/3));q+=[[r2(a[0]+(b[0]-a[0])*t/m),r2(a[1]+(b[1]-a[1])*t/m)] for t in range(m)]
    q.append(list(pts[-1]));ln=[0]
    for a,b in zip(q,q[1:]): ln.append(ln[-1]+math.dist(a,b))
    y1=grid(HI,*q[-1]);ys=[r2(F+(y1-F)*max(0,(d-ln[-1]+min(ramp,ln[-1]))/min(ramp,ln[-1]))) for d in ln];lo=[min(p[t] for p in q)-6 for t in(0,1)];hi=[max(p[t] for p in q)+6 for t in(0,1)]
    for j in range(int((lo[1]-HI['origin'][1])/st),int((hi[1]-HI['origin'][1])/st)+2): # an even ramp, cut into the ground
        for k in range(int((lo[0]-HI['origin'][0])/st),int((hi[0]-HI['origin'][0])/st)+2):
            x,z=HI['origin'][0]+k*st,HI['origin'][1]+j*st;g=[]
            for m,(a,b) in enumerate(zip(q,q[1:])):
                dx,dz=b[0]-a[0],b[1]-a[1];l=dx*dx+dz*dz or 1;t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/l));g.append((math.hypot(x-a[0]-t*dx,z-a[1]-t*dz),ys[m]+(ys[m+1]-ys[m])*t))
            d,yy=min(g);f=max(0,min(1,(half+2.6-d)/1.8))
            if f: h[j*cols+k]=r2(h[j*cols+k]+(yy-h[j*cols+k])*f)
    R.append(dict(id=i,key=i,cls='lane',half=half,pts=q,carts=False,steps=[],new=True,status='open',note=note,y=ys))
near_on=lambda i,p:min(([r2(a[0]+(b[0]-a[0])*t/40),r2(a[1]+(b[1]-a[1])*t/40)] for r in R if r['id']==i for a,b in zip(r['pts'],r['pts'][1:]) for t in range(41)),key=lambda q:math.dist(p,q))
way('way-diocletian-front',[W(0,hd+1),near_on('lane-alta-semita-3a4-55',W(0,118))],2.2,'from the great gate to the lane before it',11)
way('way-diocletian-north-west',[W(hw+1,0),W(114.2,2),W(114.2,111),near_on('lane-alta-semita-3a1-49',W(93,119))],1.7,'from the north-west gate along the wall to the lane at the front corner',28)
way('way-diocletian-south-east',[W(-hw-1,0),W(-116.5,-3),near_on('vicus-longus',W(-128,-34))],2.2,'from the south-east gate to the vicus Longus',36)
way('way-diocletian-back-north-west',[W(80,-hd-1),W(78,-112.5),near_on('lane-alta-semita-3a2-50-2',W(68.3,-119))],2,'from the back way to the lane behind',14)
way('way-diocletian-back-south-east',[W(-80,-hd-1),W(-83,-113),near_on('vicus-longus',W(-109,-122))],2,'from the back way to the vicus Longus',30)
save('roads',R);save('hills',HI);H=HI
AP=[a for a in AP if a['id']!='diocletian'];box=lambda u0,u1,v0,v1:[W(u0,v0),W(u1,v0),W(u1,v1),W(u0,v1)]
AP+=[dict(id='diocletian',poly=box(-116,116,95,115.2),paved=True,clear=dict(half=3,**{'from':W(0,hd),'to':W(0,118)}),note='forecourt before the great gate, up to the walls'),dict(id='diocletian-north-west',poly=box(102,116,-111,95),paved=True,note='paved walk along the wall'),dict(id='diocletian-south-east',poly=box(-116,-102,-98,95),paved=True,note='paved walk along the wall'),dict(id='diocletian-back',poly=box(-102,102,-111.5,-87),paved=True,note='paved walk behind the great curve')]
# Caracalla: the tomb goes, the gap towards the front gate is paved and stays open
K=next(l for l in L if l['id']=='caracalla');Sk,Ck=math.sin(K['yaw']),math.cos(K['yaw']);WK=lambda u,v:[r2(K['x']+u*Ck+v*Sk),r2(K['z']-u*Sk+v*Ck)]
AP.append(dict(id='caracalla-gap',poly=[WK(-7,-125),WK(7,-125),WK(1.1,-136.2),WK(3.2,-147.6),WK(-9.2,-149.8),WK(-11.3,-138)],paved=True,note='the gap between p0867 and p0868 on the line to the front gate: nothing may stand here'))
G=J('ring');save('ring',[q for q in G if q['id']!='r0158'])
# the six houses
OUT=['p7343','p7361','p7348','p2290','p2074','p7363']
for p in P:
    if p['id'] in OUT: AP.append(dict(id='yard-'+p['id'],poly=[[r2(a),r2(b)] for a,b in cor(p)],paved=True,note='open yard: a house stood here and hid the building behind it'))
P2=[p for p in P if p['id'] not in OUT];save('plots',P2);save('approaches',AP);save('blind-sides',[b for b in J('blind-sides') if b['plot'] not in OUT]);T=J('forum-turn');T['houses_new']=[i for i in T['houses_new'] if i not in OUT];save('forum-turn',T)
M=J('meta');M['version']='v3.5.9';M['before']='v3.5.8';M['counts'].update(plots=len(P2),roads=len(R));save('meta',M)
rd={r['id']:r for r in R};old={r['id']:r for r in json.load(open('v3.5.8/roads.json'))}
block=dict(about='everything that belongs to the turned Baths of Diocletian; can be taken over on its own',lot={k:o[k] for k in('id','x','z','yaw','w','d','h','floor','entrances','marker')},was=dict(yaw=.6458),houses=dict(moved=[],removed=[]),
    streets_changed=[dict(id=i,half=rd[i]['half'],pts=rd[i]['pts'],y=rd[i]['y'],was=old[i]['pts']) for i in('vicus-longus','lane-vicus-longus-4b1-94')],ways_new=[rd[i] for i in rd if i.startswith('way-diocletian')],paving=[a for a in AP if a['id'].startswith('diocletian')],
    ground='level at 8.34 out to 116 m on both sides of the lot (its own w axis), 112 m front and back; the new ways are even ramps cut into the ground, steepest 12%. Heights: hills.json of this version, in the square 175 m round the middle',not_part_of_it='the six houses by the Forum, tomb r0158 and caracalla-gap')
save('changes',dict(version='3.5.9',since='3.5.8',diocletian=block,what=['Baths of Diocletian (diocletian) turned to yaw 2.217, front north-east, five ways in, each with a street and paving; marker at the front gate; level ground widened to 116 m on both sides','vicus-longus bends 3 m further out at the south corner of the baths; one lane end (lane-vicus-longus-4b1-94) moved 3 m','five new ways: way-diocletian-front, -north-west, -south-east, -back-north-west, -back-south-east','tomb r0158 before the front gate of Caracalla removed; caracalla-gap paved and kept open'],removed=dict(houses=OUT,tombs=['r0158'],why='they hid Castor, the Temple of Romulus and the Domus Publica'),before=J('changes')))
# checks
E_=edge(o,80);print('streets against the lot',sorted((round(min(near(*p,a,b) for p in E_ for a,b in zip(r['pts'],r['pts'][1:]))-r['half'],1),r['id']) for r in R if min(math.dist(q,(o['x'],o['z'])) for q in r['pts'])<190)[:9])
for i in [r['id'] for r in R if 'diocletian' in r['id']]+['vicus-longus','lane-vicus-longus-4b1-94']:
    r=next(q for q in R if q['id']==i);g=sorted((round(min(near(*c,a,b) for c in edge(p,8) for a,b in zip(r['pts'],r['pts'][1:]))-r['half'],1),p['id']) for p in P2 if math.dist((p['x'],p['z']),(o['x'],o['z']))<200)
    ys=[grid(HI,*p) for p in r['pts']];print(i,'houses',g[:3],'steepest %.0f%%'%max([0]+[100*abs(b-a)/math.dist(p,q) for a,b,p,q in zip(ys,ys[1:],r['pts'],r['pts'][1:]) if math.dist(p,q)>1 and math.dist(p,(o['x'],o['z']))<200]),'y',r2(ys[0]),r2(ys[-1]))
print('ground on the lot',min(grid(HI,*p) for p in E_),max(grid(HI,*p) for p in E_));print('houses whose ground moved',[p['id'] for p in P2 if math.dist((p['x'],p['z']),(o['x'],o['z']))<200 and any(105<abs(loc(*c)[0])<(118.8 if loc(*c)[0]>0 else 122.5) and abs(loc(*c)[1])<118 for c in edge(p,8))])
