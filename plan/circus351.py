# circus351.py <folder, a copy of v3.5>: v3.5.1. A street all round the Circus Maximus, lanes joined to it, houses and shops across it on the bare stretches, paving up to the arcade.
import sys
src=open('rest34.py').read();a=src.index('import json');b=src.index('# --- 1. cuts');c=src.index('# --- 6. houses: helpers');d=src.index('def wallrow');e=src.index('def street(');f=src.index("street('post-augustum'")
exec(src[a:b]+src[c:d]+src[e:f],globals())
C=B['circus'];uv=lambda x,z:((x-C['x'])*math.cos(C['yaw'])-(z-C['z'])*math.sin(C['yaw']),(x-C['x'])*math.sin(C['yaw'])+(z-C['z'])*math.cos(C['yaw']));W=lambda u,v:loc(C,u,v)
HU,HV=C['w']/2,C['d']/2;HF=2.2;RU,RV=HU+HF+.3,HV+HF+.3;P0=[dict(p) for p in P]
# 1. the ring street, four sides; corners cut a little
K=3;NOTE='runs right round the Circus, along the shops in its arcade'
street('circus-north',[W(-RU,-RV+K),W(-RU+K,-RV),W(RU-K,-RV),W(RU,-RV+K)],HF,'street',NOTE)
street('circus-east',[W(RU,-RV+K),W(RU,RV-K)],HF,'street',NOTE);street('circus-south',[W(RU,RV-K),W(RU-K,RV),W(-RU+K,RV),W(-RU,RV-K)],HF,'street',NOTE);street('circus-west',[W(-RU,RV-K),W(-RU,-RV+K)],HF,'street',NOTE)
RING=[(p,q) for i in('circus-north','circus-east','circus-south','circus-west') for p,q in zip(RR[i]['pts'],RR[i]['pts'][1:])]
AP.append(dict(id='circus-round',poly=cor(C,HF*2+.8),paved=True,under=True,note='paving from the arcade to the ring street, all at street height'))
# 2. ends that point to the Circus reach the ring
def join(i,to):
    r=RR[i];e=min((0,-1),key=lambda k:min(near(*r['pts'][k],p,q) for p,q in RING));to=[r2(v) for v in to]
    if e: r['pts'].append(to);r['y'].append(0)
    else: r['pts'].insert(0,to);r['y'].insert(0,0)
    DONE['streets'].append(i+' joined to the ring')
for i,u,v in(('vicus-tuscus',-150,-HV-4.2),('lane-clivus-publicius-2b4-404',61,RV),('lane-clivus-publicius-4b4-596',95,RV),('lane-clivus-publicius-4b3-595',135.5,RV),('lane-clivus-publicius-4b2-594',171,RV),('lane-clivus-publicius-2b3-590',-12,RV),('via-appia-in',HU+5.9,-19),('lane-via-appia-in-1a1-184',RU,21)): join(i,W(u,v))
join('lane-vicus-tuscus-5b1-4-1',W(-115,-62.6))
r=RR['lane-vicus-tuscus-5b1-4-1'];q=W(-115,-RV)
if math.dist(r['pts'][0],q)<math.dist(r['pts'][-1],q): r['pts'].insert(0,q);r['y'].insert(0,0)
else: r['pts'].append(q);r['y'].append(0)
# 3. houses that stand in the ring: the least move that frees them
HOME=[]
for p in list(P):
    bad=[1 for v in border(p) for a,b in RING if near(*v,a,b)<HF-.02]
    if not bad: continue
    u,v=uv(p['x'],p['z']);P.remove(p);best=None
    for k in range(1,60):
        for th in range(16):
            o=dict(p,x=p['x']+k*.25*math.cos(th*math.pi/8),z=p['z']+k*.25*math.sin(th*math.pi/8))
            if ok(o,things(o,30),segs(o['x'],o['z'],40)): best=o;break
        if best: break
    print('in the ring',p['id'],[round(u),round(v)],'QUEST' if questy(p,0) else '','moves %.2f m'%(k*.25) if best else 'gets a lot in the new rows')
    if best: P.append(p)
    else: assert not p.get('keep');HOME.append(p)
    if best: DONE['houses_moved'].append(dict(id=p['id'],old=[p['x'],p['z'],p['yaw']],new=[r2(best['x']),r2(best['z']),p['yaw']],why='stood in the new street round the Circus'));p.update(x=r2(best['x']),z=r2(best['z']))
# 4. the bare ground under the Palatine: a back lane, two lanes across, two rows of houses
street('circus-back-lane',[W(-115,-62.6),W(55.5,-62.6),W(58.8,-58.5),W(62.5,-52.8)],2,'lane','behind the first row of houses')
for n,u in(('circus-cross-west',-62),('circus-cross-east',2)): street(n,[W(u,-RV),W(u,-62.6)],1.8,'lane','from the ring street to the back lane')
MIX=[('taberna/herbs','HERBAE',9.1,11.5),('thermopolium/row','CAUPONA',9.1,11.5),('vicus/plain','INSVLA',12.1,12),('taberna/fish','PISCES',9.1,11.5),('bakery/row','PANIS',9.1,12),('vicus/plainb','INSVLA',12.1,12),('taberna/books','INSVLA',9.1,11.5),('vicus/stair','INSVLA',12.1,12)]
def row(u0,u1,v,face,st,mix):
    cyc=itertools.cycle(mix);u=u0;n=0
    while u<u1-8:
        m=next(cyc);done=False
        for mm in(m,('taberna/herbs','HERBAE',9.1,11.5),('insula/cottage','INSVLA',10,9)):
            if u+mm[2]>u1: continue
            x,z=W(u+mm[2]/2,v-face*mm[3]/2);o=dict(x=x,z=z,w=mm[2],d=mm[3],yaw=C['yaw']+(0 if face>0 else math.pi))
            if ok(o,things(o,30),segs(x,z,40)): add(o,mm[0],mm[1],st);u+=mm[2]+.02;n+=1;done=True;break
        if not done: u+=.5
    return n
FN=-(RV+HF+.35);FS=RV+HF+.35;BACK=[('vicus/plain3','INSVLA',12.1,12),('insula/row','INSVLA',12.1,12),('vicus/end','INSVLA',12.1,12),('insula/low','INSVLA',14,12)]
u=-108
for p in sorted(HOME,key=lambda p:p['id']):
    while u<50:
        x,z=W(u+p['w']/2,-62.6-2.35-p['d']/2);o=dict(p,x=x,z=z,yaw=round(C['yaw'],4))
        if ok(o,things(o,30),segs(x,z,40)): break
        u+=.5
    else: raise SystemExit('no lot for '+p['id'])
    DONE['houses_moved'].append(dict(id=p['id'],old=[p['x'],p['z'],p['yaw']],new=[r2(x),r2(z),o['yaw']],why='stood in the new street round the Circus with no room beside it'));p.update(x=r2(x),z=r2(z),yaw=o['yaw'],street='circus-back-lane',front='lane',touches=[],y=0);P.append(p);print('new lot',p['id'],round(u));u+=p['w']+.02
print('north row',row(-181,181,FN,1,'circus-north',MIX),'second row',row(-117,56,-62.6-2.35,1,'circus-back-lane',BACK),'south row',row(-181,181,FS,-1,'circus-south',MIX))
G.append(dict(id='garden-circus',kind='kitchen garden',poly=[W(-104,-78),W(38,-78),W(30,-83),W(-60,-84),W(-104,-86)],closed=False,holes=[],note='kitchen plots at the foot of the Palatine'))
for n,q in(('circus-yard-east',[(81,-47),(98,-47),(98,-54),(84,-54)]),('circus-yard-north',[(-13,-47),(0,-47),(0,-60),(-13,-60)])): AP.append(dict(id=n,poly=[W(*v) for v in q],paved=True,under=True,note='paved ground between the houses'))
save('roads',R);save('plots',P);save('approaches',AP);save('planting',G)
M=J('meta');M['version']='v3.5.1';M['counts'].update(roads=len(R),plots=len(P));save('meta',M)
save('changes',dict(version='3.5.1',since='3.5',what=['A street all round the Circus Maximus, along the shops in its own arcade','Lanes and streets that pointed to the Circus are joined to it','Two rows of houses and shops on the bare ground under the Palatine; shops across the street where there was room','Paving from the arcade to the street, all at the same height'],streets=DONE['streets'],houses_moved=DONE['houses_moved'],houses_new=[p['id'] for p in NEW],before=J('changes')))
def bare(P,R):
    t=0;gaps=[]
    for a,b in zip(cor(C),cor(C)[1:]+cor(C)[:1]):
        n=int(math.dist(a,b))
        for i in range(n):
            x,z=a[0]+(b[0]-a[0])*(i+.5)/n,a[1]+(b[1]-a[1])*(i+.5)/n
            if not any(near(x,z,p,q)<r['half']+1 for r in R for p,q in zip(r['pts'],r['pts'][1:]) if abs(p[0]-x)<40 and abs(p[1]-z)<40 or math.dist(p,q)>40) and not any(abs(q['x']-x)<20 and abs(q['z']-z)<20 and inp(cor(q,6),x,z) for q in P): t+=1
    return t
O=json.load(open('v3.5/roads.json'));B0={i:{p['id'] for p in P0 for v in border(p) for a,b in zip(r['pts'],r['pts'][1:]) if abs(a[0]-p['x'])<40 and abs(a[1]-p['z'])<40 and near(*v,a,b)<r['half']-.05} for i,r in ((r['id'],r) for r in O if 'circus' in r['id'] or 'publicius' in r['id'] or 'tuscus' in r['id'])}
print('wall with neither street nor house: before',bare(P0,O),'now',bare(P,R),'plots',len(P0),len(P),'new',len(NEW))
for i in('circus-north','circus-east','circus-south','circus-west','circus-back-lane','circus-cross-west','circus-cross-east'):
    r=RR[i];hit_=sorted({p['id'] for p in P for v in border(p) if abs(p['x']-C['x'])<230 for a,b in zip(r['pts'],r['pts'][1:]) if near(*v,a,b)<r['half']-.05});print(i,'houses in it',hit_,'height',min(r['y']),max(r['y']))
for i in [s.split()[0] for s in DONE['streets'] if 'joined' in s]:
    r=RR[i];h_=sorted({p['id'] for p in P for v in border(p) for a,b in zip(r['pts'],r['pts'][1:]) if abs(a[0]-p['x'])<40 and abs(a[1]-p['z'])<40 and near(*v,a,b)<r['half']-.05});print(i,'new in it',sorted(set(h_)-B0.get(i,set())),'already before',sorted(set(h_)&B0.get(i,set()))) if h_ else 0
