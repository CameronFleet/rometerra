# rest34.py <folder with the turned Forum>: v3.4, second part. Small monuments' ground, Jupiter's terrace, the Golden House's ground, finished pieces, loose houses and the forums' far walls.
import json,math,sys,itertools,collections,re
D=sys.argv[1]+'/';J=lambda n:json.load(open(D+n+'.json'))
def save(n,d): open(D+n+'.json','w').write(json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('},{','},\n{'))
L=J('landmarks');AR=J('arches');B={l['id']:l for l in L+AR};R=J('roads');RR={r['id']:r for r in R};P=J('plots');H=J('hills');F=J('hills-fine');AP=J('approaches');RW=J('retaining');G=J('planting');RK=J('rock');BS=J('blind-sides');DR=J('dressing');CR=J('crossroads');SH=J('shrines');LA=J('latrines');RI=J('ring')
LL=json.load(open('/Users/cameronfleet/rome-models/tools/landing-list.json'));r2=lambda v:round(v,2);BEND=float(sys.argv[2]) if len(sys.argv)>2 else -3.6
DONE={k:[] for k in('houses_gone','houses_new','houses_moved','monuments','types','streets','ground','walls')}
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
def Y(x,z):
    h=H;a=(x-h['origin'][0])/h['step'];b=(z-h['origin'][1])/h['step'];i,j=int(a),int(b);u,v=a-i,b-j;n=h['columns'];k=j*n+i;q=h['heights'];return (q[k]*(1-u)+q[k+1]*u)*(1-v)+(q[k+n]*(1-u)+q[k+n+1]*u)*v
def each(fn,box):
    for h in [H]+F:
        for j in range(h['rows']):
            z=h['origin'][1]+j*h['step']
            if box[1]<z<box[3]:
                for i in range(h['columns']):
                    x=h['origin'][0]+i*h['step']
                    if box[0]<x<box[2]: k=j*h['columns']+i;h['heights'][k]=fn(x,z,h['heights'][k])
def wl(w): a,b=w['pts'][0],w['pts'][-1];return dict(x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,w=math.dist(a,b),d=w.get('thick',1),yaw=math.atan2(-(b[1]-a[1]),b[0]-a[0]))
def segs(cx,cz,r): return [(q['id'],a,b,q['half']) for q in R for a,b in zip(q['pts'],q['pts'][1:]) if near(cx,cz,a,b)<r]
def border(o,m=0,n=6): q=cor(o,m);return [(q[i][0]+(q[(i+1)%4][0]-q[i][0])*t/n,q[i][1]+(q[(i+1)%4][1]-q[i][1])*t/n) for i in range(4) for t in range(n)]+[(o['x'],o['z'])]
QP=[(q['at'][0],q['at'][1],q.get('r') or max(q.get('box') or [6])/2) for q in J('quest-places')['places'] if q.get('at')]+[(q['x'],q['z'],2) for q in J('places')]+[(*s['new'],1.5) for s in J('forum-turn')['game_spots']]+[(float(a),float(b),2) for a,b in re.findall(r"\[\s*(-?[\d.]+),\s*(-?[\d.]+),\s*'",open('/Users/cameronfleet/rome-game-bigger/places-2.js').read()) if not(-95<float(a)<118 and -130<float(b)<98)]
questy=lambda p,m=5: p.get('keep') or any(math.hypot(p['x']-a,p['z']-b)<p['w']/2+m for a,b,_ in QP)
def things(o,r=60): # everything solid near a place
    k=lambda q:abs(q['x']-o['x'])<r+q.get('w',4) and abs(q['z']-o['z'])<r+q.get('w',4)
    return [cor(q,-.02) for q in P if k(q) and q is not o]+[cor(q) for q in L+AR if q.get('w') and q is not o and k(q) and not q.get('open')]+[cor(q) for q in [wl(w) for w in RW+RK] if k(q)]+[cor(dict(q,w=q.get('w',3),d=q.get('d',3),yaw=q.get('yaw',0)),.2) for q in SH+LA+RI+CR if k(q)]
def drop(ids,why):
    global P
    for p in P:
        if p['id'] in ids: assert not p.get('keep'),p['id']
    P=[p for p in P if p['id'] not in ids];DONE['houses_gone']+=[dict(id=i,why=why) for i in ids]
# --- 1. cuts
L=[l for l in L if l['id']!='aurea'];GH=B['aurea']
# --- 2. the road past the Tabularium's corner, and the ground there
r=RR['clivus-argentarius'];pts=[r['pts'][0],[-68.2,-114],[-65.6,-105.8],[-56.8,-91.8],[-55.9,-89.2],[-56.9,-85.9],[-59.6,-83],[-56.6,-75.6],[-50.4,-69.8],[-39.5,-60.8],[-30,-51.2],r['pts'][-1]];r['pts']=[[r2(a),r2(b)] for a,b in pts];r['y']=[0]*len(pts);r['half']=2.3
r=RR['clivus-capitolinus'];r['pts'][0]=[-49.6,-69.2]
q=B['records'];q.update(w=77.8,d=21.6,h=31.2,hBasis='model',note='full length, 73.6 m, as measured; the lot takes in the foot of the model');G=[g for g in G if g['id']!='cap-36'];w=next(w for w in RW if w['id']=='wall-capitoline-36');w.update(pts=[loc(q,39.4,-10.6),loc(q,39.4,8.4)],foot=[0,0],top=[4.9,4.9],thick=.6,features=[]);RW.append(dict(w,id='wall-capitoline-36-b',pts=[loc(q,39.1,8.4),loc(q,39.4,11.7),loc(q,30,11.7)][1:]));w['pts'][1]=loc(q,39.4,10.6);DONE['walls'].append('wall-capitoline-36 moved out to the lot edge, beside the road')
ag=RR['clivus-argentarius']['pts'];rec=cor(q,.1)
each(lambda x,z,h:4 if inp(rec,x,z) and h<4 else 0 if h<4.1 and not inp(rec,x,z) and x>-72 and z<-80 and min(near(x,z,a,b) for a,b in zip(ag,ag[1:]))<8 else h,(-85,-125,-40,-60))
# --- 3. Jupiter's terrace as a lot of its own beside the temple's: the temple's middle must stay, the game places the model by it
q=B['capitol'];x,z=loc(q,0,10);T=dict(q,id='capitol-terrace',name='Terrace of Jupiter',x=x,z=z,w=65,d=90,h=1,open=True,kind='terrace',model='none',of='capitol',entrances=[dict(id=n,at=loc(q,a,b),facing=round(q['yaw']+f,4),basis='model') for n,a,b,f in(('clivus',-11,55,0),('carts',-20,-35,math.pi),('river-steps',-32.5,52,-math.pi/2))],note='the outline of the finished terrace round the temple: open ground at 26, no house; the temple keeps its own lot');L.append(T);B[T['id']]=T
out=cor(T);near_wall=lambda w:any(inp(cor(T,1.2),*p) for p in w['pts']+[((w['pts'][0][0]+w['pts'][-1][0])/2,(w['pts'][0][1]+w['pts'][-1][1])/2)])
gone=[w['id'] for w in RW if near_wall(w) and w['id'].startswith('wall-capitoline') and max(w['top'])>25];RW=[w for w in RW if w['id'] not in gone];ncap={g.replace('wall-capitoline','cap') for g in gone};G=[g for g in G if g['id'] not in ncap];DONE['walls']+=gone
TI=cor(T,.9);AS=[(a,b) for i in('steps-asylum','steps-asylum-2','asylum-steps-turn') for a,b in zip(RR[i]['pts'],RR[i]['pts'][1:])]
each(lambda x,z,h:26 if inp(TI,x,z) and min(near(x,z,a,b) for a,b in AS)>5.2 else h,(-215,-90,-95,60))
for i in('clivus-asyli',):
    r=RR[i];c0,s0=math.cos(T['yaw']),math.sin(T['yaw']);inside=cor(T,r['half']+.35)
    for k,p in enumerate(r['pts']):
        a,b=p[0]-T['x'],p[1]-T['z'];u,v=a*c0-b*s0,a*s0+b*c0;U,V=T['w']/2+r['half']+.35,T['d']/2+r['half']+.35
        if abs(u)<U and abs(v)<V:
            e=min(((U-abs(u)),'u'),((V-abs(v)),'v'));u,v=(math.copysign(U,u),v) if e[1]=='u' else (u,math.copysign(V,v));r['pts'][k]=loc(T,u,v);DONE['streets']+=[f'{i}: led round the edge of the terrace']*(f'{i}: led round the edge of the terrace' not in DONE['streets'])
    q=[];U,V=T['w']/2+r['half']+.35,T['d']/2+r['half']+.35;lc=lambda p:((p[0]-T['x'])*c0-(p[1]-T['z'])*s0,(p[0]-T['x'])*s0+(p[1]-T['z'])*c0);yq=[]
    for k,p in enumerate(r['pts']):
        if q:
            (u0,v0),(u1,v1)=lc(q[-1]),lc(p)
            for cu,cv in((u0,v1),(u1,v0)):
                if abs(abs(cu)-U)<.1 and abs(abs(cv)-V)<.1 and min(math.dist((cu,cv),(u0,v0)),math.dist((cu,cv),(u1,v1)))>.3: q.append(loc(T,cu,cv));yq.append(r['y'][k])
        q.append(p);yq.append(r['y'][k])
    r['pts'],r['y']=q,yq
r=RR['argiletum-foot'];out=[p for p in r['pts'] if p[0]>=130];rows=[(130,-152),(125.5,-147),(125.5,-137),(123,-136.5),(120,-133.5),(120,-132.5),(117.5,-130),(111,-123.5),(108.5,-123.5),(101,-116),(96,-115.5),(71.5,-91.5),(65,-91.5),(62,-91),(59.63,-88.87)];q=[]
for a,b in zip(rows,rows[1:]): m=max(1,round(math.dist(a,b)/4));q+=[[r2(a[0]+(b[0]-a[0])*t/m),r2(a[1]+(b[1]-a[1])*t/m)] for t in range(m)]
q.append(list(rows[-1]));yq=[0]*len(q);g=dict(r,id='argiletum-gate',key='argiletum-gate',pts=out+[[130,-152]],y=[0]*(len(out)+1),new=True,note='from the Argiletum to the horseshoe entrance of the Forum of Nerva');R.append(g);RR[g['id']]=g;r['half']=.9;r['note']='the walking line through the Forum of Nerva, on its own paving; between columns it is two metres wide'
r['pts'],r['y']=q,yq;DONE['streets'].append('argiletum-foot: led past the altar and the side of the temple, as one walks in the finished Forum of Nerva')
j0=RR['jupiter-ridge'];j0['pts']=[[-159.5,40.9],[-157.2,40.6],loc(T,-31.6,42)];j0['y']=[25.83,26,26];jr=j0['pts'];DONE['streets'].append('jupiter-ridge ends at the opening of the terrace; beyond it one walks on the terrace itself');jb=[(a,b) for a,b in zip(jr,jr[1:])]
each(lambda x,z,h:26 if h<26 and min(near(x,z,a,b) for a,b in jb)<2 else h,(-200,-10,-120,60))
# --- 4. Nerva's foot street, Agrippa and Neptune
q=B['neptune'];q['d']=19.4;q['z']=-378.9
# --- 5. small monuments
S={m['id']:m for m in LL['marks']};GONE={'mark82':'the new Arch of Constantine stands there','mark89':'it marks the site of the Porta Esquilina, which stays','mark70':'one Temple of Flora on the Quirinal is enough','mark41':'the theatre took its place','mark39':'the new Arch of Titus','mark137':"the new Column"}
inh=['mark72','mark117','mark102','mark112','mark116','mark111','mark100','mark98','mark71','mark86','mark118','mark90','mark55','mark103','mark19','mark124','mark125','mark131','mark132','mark133','mark129','mark48','mark126','mark138','mark64','mark127','mark113','mark110','mark59','mark61','mark121','mark88','mark58','mark77','mark91']
def row(m,x,z,yaw,why):
    arch=m.get('piers');o=dict(id=m['id'],name=m['name'],x=r2(x),z=r2(z),yaw=round(yaw,4),w=round(m['w'],2),d=round(m['d'],2),h=8 if arch else 6,hBasis='rough',floor=r2(Y(x,z)),entrances=[],walkin=None,model='none',status='open',source=[],sourcesOpened=False,small=True,kind='arch' if arch else 'fountain' if m['w']==8 else 'temple',was=[m['x'],m['z'],m['yaw']],note='a small monument with ground of its own; '+why)
    if arch: o.update(open=True,opening=round(m['w']*.486,2))
    L.append(o);B[o['id']]=o;DONE['monuments'].append(dict(id=o['id'],moved=r2(math.dist((x,z),(m['x'],m['z']))),why=why));return o
for i in inh:
    m=S.get(i)
    if not m: print('no such mark',i);continue
    if m.get('piers'):
        best=None;tt=(m['w']-m['w']*.486)/2;off=m['w']*.243+tt/2;cand=[]
        for rid,a,b,h in segs(m['x'],m['z'],40):
            if rid.startswith('steps') or h<1.8: continue
            n=max(1,int(math.dist(a,b)));ya=math.atan2(b[0]-a[0],b[1]-a[1])
            for t in range(n+1): x,z=a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n;cand.append((math.dist((x,z),(m['x'],m['z'])),x,z,ya,rid,h))
        cand=sorted(cand)[:400]+[(0,m['x'],m['z'],m['yaw'],None,0)];ob=things(dict(x=m['x'],z=m['z']),75);solidP=[(p,cor(p,-.05)) for p in P if abs(p['x']-m['x'])<75 and abs(p['z']-m['z'])<75]
        other=[cor(q) for q in L+AR if q.get('w') and not q.get('open') and abs(q['x']-m['x'])<75+q['w']/2 and abs(q['z']-m['z'])<75+q['w']/2]+[cor(wl(w)) for w in RW+RK if abs(w['pts'][0][0]-m['x'])<75 and abs(w['pts'][0][1]-m['z'])<75]
        for d,x,z,ya,rid,h in cand:
            pi=[dict(x=x+s*off*math.cos(ya),z=z-s*off*math.sin(ya),w=tt,d=m['d'],yaw=ya) for s in(-1,1)];pc=[cor(q,.1) for q in pi]
            hs=[p['id'] for p,c in solidP if any(hit(c,q) for q in pc)];bad=any(questy(p,0) for p,c in solidP if p['id'] in hs) or any(hit(c,q) for c in other for q in pc)
            cost=d+18*len(hs)+(500 if bad else 0)
            if best is None or cost<best[0]: best=(cost,x,z,ya,hs,d,rid,bad)
        c,x,z,ya,hs,d,rid,bad=best
        if abs(math.remainder(ya-m['yaw'],2*math.pi))>math.pi/2: ya=math.remainder(ya+math.pi,2*math.pi)
        drop(hs,'a pier of '+m['name']+' stands here');o=row(m,x,z,ya,f'over {rid}, {round(d)} m from its old spot' if d else 'where it stood');o['over']=rid
        if bad: print('still in the way',i,m['name'],best)
    else:
        ob=things(dict(x=m['x'],z=m['z']),90);best=None;sg=segs(m['x'],m['z'],110)
        RAD,SL,FR=(75,2.4,30) if i=='mark91' else (40,1.2,16)
        for a in range(-RAD,RAD+1):
            for b in range(-RAD,RAD+1):
                d=math.hypot(a,b)
                if d>RAD or best and d>=best[0]: continue
                x,z=m['x']+a,m['z']+b;fr=min(((near(x,z,p,q)-h,p,q) for _,p,q,h in sg),default=(99,0,0),key=lambda t:t[0])
                if fr[0]>FR: continue
                o=dict(x=x,z=z,w=m['w']+.6,d=m['d']+.6,yaw=0);c=cor(o)
                if any(hit(c,q) for q in ob) or any(math.dist((x,z),q[:2])<q[2]+7 for q in QP): continue
                if any(near(u,v,p,q)<h+.1 for u,v in border(o) for _,p,q,h in sg): continue
                ys=[Y(u,v) for u,v in border(o)]
                if max(ys)-min(ys)>SL: continue
                best=(d,x,z)
        if best: row(m,best[1],best[2],0,f'{round(best[0])} m from its old spot, on free ground' if best[0] else 'where it stood')
        else:
            o=dict(x=m['x'],z=m['z'],w=m['w']+.4,d=m['d']+.4,yaw=0);hs=[p['id'] for p in P if abs(p['x']-o['x'])<25 and abs(p['z']-o['z'])<25 and hit(cor(p,-.05),cor(o))]
            if any(questy(p,0) for p in P if p['id'] in hs): print('quest house in the way',i,hs)
            drop(hs,m['name']+' stands here');row(m,m['x'],m['z'],0,'where it stood; the house on it goes')
for i in('mark3','mark4'): B[i].update(status='likely' if i=='mark3' else 'open')
B['mark3']['basis']="likely: the mapped ruins put an Arch of Augustus beside the Temple of Caesar, which this plan does not have"
# --- 6. houses: helpers
num=itertools.count(1+max(int(p['id'][1:]) for p in P));NEW=[]
def doorclear(): return [cor(dict(x=e['at'][0]+math.sin(e['facing'])*2.6,z=e['at'][1]+math.cos(e['facing'])*2.6,w=4.2,d=5,yaw=e['facing'])) for o in L for e in o.get('entrances',[])]
DC=doorclear();SQ=[a['poly'] for a in AP if a.get('paved') and not a.get('under')]
def ok(o,ob,sg,flat=.5):
    q=cor(o)
    if any(hit(q,t) for t in ob) or any(hit(q,t) for t in DC): return False
    b=border(o)
    if any(inp(a,*v) for a in SQ for v in b) or any(near(u,v,p,s)<h-.02 for u,v in b for _,p,s,h in sg): return False
    if any(math.hypot(o['x']-a,o['z']-c)<r+7.5 for a,c,r in QP) or any(o2.get('kind')=='arch' and hit(q,cor(o2,.3)) for o2 in L): return False
    ys=[Y(*v) for v in b];return max(ys)-min(ys)<flat
def add(o,model,trade,st,front=None):
    i=f'p{next(num)}';p=dict(id=i,x=r2(o['x']),z=r2(o['z']),w=o['w'],d=o['d'],yaw=round(o['yaw'],4),trade=trade,model=model,group='g'+i[1:],touches=[],y=r2(Y(o['x'],o['z'])),cut=False,street=st,front='street' if RR[st]['cls']!='lane' else 'lane',status='open',new=True);P.append(p);NEW.append(p);DONE['houses_new'].append(i);return p
SHOP=[('taberna/herbs','HERBAE',9.1,11.5),('thermopolium/row','CAUPONA',9.1,11.5),('vicus/plain','INSVLA',12.1,12),('workshop/row','INSVLA',9.1,12),('taberna/fish','PISCES',9.1,11.5),('vicus/plainb','INSVLA',12.1,12),('bakery/row','PANIS',9.1,12)]
def wallrow(i,sides,gap,far=9): # backs on the outer wall of i, fronts to the nearest street
    o=B[i];n=0;cyc=itertools.cycle(SHOP)
    for sd in sides:
        half,deep=(o['w']/2,o['d']/2) if sd in(0,2) else (o['d']/2,o['w']/2);yaw=o['yaw']+sd*math.pi/2;b=dict(x=o['x'],z=o['z'],yaw=yaw);t=-half
        while t<half-4:
            m=next(cyc);done=False
            for mm in [m,('taberna/herbs','HERBAE',9.1,11.5),('insula/cottage','INSVLA',10,9)]:
                x,z=loc(b,t+mm[2]/2,deep+gap+mm[3]/2);q=dict(x=x,z=z,w=mm[2],d=mm[3],yaw=yaw)
                if t+mm[2]>half+3: continue
                sg=segs(x,z,45)
                if not sg or not ok(q,things(q,30),sg,.9): continue
                fx,fz=loc(q,0,mm[3]/2+.3);best=min((near(fx,fz,p,s)-h,rid) for rid,p,s,h in sg)
                if best[0]>far: continue
                add(q,mm[0],mm[1],best[1]);t+=mm[2]+.02;done=True;n+=1;break
            if not done: t+=.4
    return n
# --- 7. loose houses west of the Curia and by the Regia: shifted, nothing else in the quarter changes
def shift(i,x,z,yaw,why,**kw): p=next(p for p in P if p['id']==i);DONE['houses_moved'].append(dict(id=i,old=[p['x'],p['z'],p['yaw']],new=[r2(x),r2(z),round(yaw,4)],why=why));p.update(x=r2(x),z=r2(z),yaw=round(yaw,4),**kw)
cs=B['caesarforum'];sw=dict(x=cs['x'],z=cs['z'],yaw=cs['yaw']-math.pi/2)
def slot(b,u,v,w,d): x,z=loc(b,u,v);return dict(x=x,z=z,w=w,d=d,yaw=b['yaw'])
def tryshift(i,o,why):
    p=next(p for p in P if p['id']==i);old=dict(p);P.remove(p);good=ok(o,things(o,30),segs(o['x'],o['z'],40));P.append(p)
    if good: shift(i,o['x'],o['z'],o['yaw'],why)
    return good
door=cs['d']/2 # along the wall, from the middle; the door between the shops is found from its spot
c0,s0=math.cos(sw['yaw']),math.sin(sw['yaw']);dr=min((e['at'] for e in cs['entrances']),key=lambda a:math.dist(a,(-42.48,-113.19)));ud=(dr[0]-sw['x'])*c0-(dr[1]-sw['z'])*s0
for i in('p7336','p7342'):
    p=next(p for p in P if p['id']==i);res=None
    for u in sorted((k*.25 for k in range(-160,161)),key=lambda u:abs(u-(ud+(-1 if i=='p7336' else 1)*(2.2+p['w']/2)))):
        o=slot(sw,u,cs['w']/2+.46+p['d']/2,p['w'],p['d'])
        if tryshift(i,o,'back against the wall of the Forum of Caesar, beside its door'): res=u;break
    print(i,'along the wall',res,'door at',ud)
pu=B['publica'];reg=B['regia'];pick=None
for tgt in [p for p in P if p['id'] in('p7343','p7344','p7350','p7349','p7351')]:
    w7=next(p for p in P if p['id']=='p7360')
    for s in(1,-1):
        o=dict(slot(tgt,s*(tgt['w']/2+w7['w']/2+.02),(tgt['d']-w7['d'])/2,w7['w'],w7['d']))
        if tryshift('p7360',o,'joined to '+tgt['id']): pick=tgt['id'];break
    if pick: break
if not pick: drop(['p7360'],'stood alone by the Regia and fits no row')
print('p7360 joined to',pick)
# --- 8. the last bare walls
def street(i,pts,half,cls,note):
    q=[]
    for a,b in zip(pts,pts[1:]): m=max(1,round(math.dist(a,b)/4));q+=[[r2(a[0]+(b[0]-a[0])*t/m),r2(a[1]+(b[1]-a[1])*t/m)] for t in range(m)]
    q.append([r2(v) for v in pts[-1]]);r=dict(id=i,key=i,cls=cls,half=half,pts=q,y=[r2(Y(*p)) for p in q],carts=False,steps=[],new=True,status='open',note=note,sign=False);R.append(r);RR[i]=r;DONE['streets'].append(i+' new')
street('post-augustum',[(89.6,-229),(52,-210.7),(99.5,-163.2),(106.5,-167.6),(112.3,-168.6),(118,-162.2),(125.5,-154.7),(130,-151.87)],2,'street','the street below the great wall of Augustus, towards the Subura: the wall was a firebreak, so no house leans on it')
for i,s,g in(('caesarforum',(3,),.46),('peace',(1,2,3,0),.36)): print('against',i,wallrow(i,s,g,14))
# Augustus: the firebreak street stays, houses only on its far side
def along(st,side,lo=0,hi=1e9,lim=None):
    r=RR[st];n=0;cyc=itertools.cycle(SHOP);run=0
    for a,b in zip(r['pts'],r['pts'][1:]):
        l=math.dist(a,b)
        if l<1: run+=l;continue
        ux,uz=(b[0]-a[0])/l,(b[1]-a[1])/l;nx,nz=uz*side,-ux*side;yaw=math.atan2(-nx,-nz);t=0
        while t<l:
            m=next(cyc);done=False
            for mm in [m,('insula/leaning','INSVLA',10,12),('insula/cottage','INSVLA',10,9)]:
                c=t+mm[2]/2;o=dict(x=a[0]+ux*c+nx*(r['half']+.12+mm[3]/2),z=a[1]+uz*c+nz*(r['half']+.12+mm[3]/2),w=mm[2],d=mm[3],yaw=yaw)
                if c<l+mm[2]*.4 and (not lim or lim(o)) and ok(o,things(o,30),segs(o['x'],o['z'],40),.9): add(o,mm[0],mm[1],st);t+=mm[2]+.02;done=True;n+=1;break
            if not done: t+=.7
        run+=l
    return n
fa=B['forumaugustus'];fz=cor(fa,34);
for st in ['post-augustum']+sorted({rid for rid,*_ in segs(fa['x']+40,fa['z']-40,60)}-{'post-augustum','argiletum','argiletum-foot'}):
    if not st.startswith('steps'): print('far side of Augustus',st,[along(st,s,lim=lambda o:(inp(fz,o['x'],o['z']) or st=='post-augustum') and not hit(cor(o),cor(fa,5))) for s in(1,-1)])
AP.append(dict(id='ground-peace',poly=[[128,-133.5],[134,-140],[150,-140],[178,-98],[186,-76],[183,-78.7]],paved=True,under=True,note='paving under and between the houses north-east of the Temple of Peace'));AP.append(dict(id='ground-peace-south',poly=[[183,-78.7],[186,-76],[166,-30],[145,-20],[128,-24]],paved=True,under=True,note='paving under and between the houses south-east of the Temple of Peace'))
# --- 9. the Golden House's ground: a street along the level terrace
yy=10.43;a0,b0,c1=loc(GH,-66,7.9),loc(GH,0,7.9),loc(GH,66,7.9);mid=[loc(GH,u,7.9) for u in range(-66,67,6)]
pts=[[450,20.2],[454.5,30.5]]+mid+[[583.5,73.5],[593.9,63]];r=dict(id='terrace-street',key='terrace-street',cls='street',half=2.4,pts=[[r2(a),r2(b)] for a,b in pts],y=[10.44,10.43]+[yy]*len(mid)+[10.4,10.57],carts=False,steps=[],new=True,status='open',note='along the level ground where the Golden House stood; its line is ours');R.append(r);RR[r['id']]=r;DONE['streets'].append('terrace-street new')
def level(x,z,h):
    d=min(near(x,z,a,b) for a,b in zip(r['pts'],r['pts'][1:]));return r2(h+(10.43-h)*max(0,min(1,(4.6-d)/1.6))) if d<4.6 and abs(h-10.43)<3.2 else h
each(level,(440,10,605,100))
for w in list(RW): # openings in the terrace's walls for the street
    a,b=w['pts'][0],w['pts'][-1]
    if not(440<a[0]<600 and 0<a[1]<110): continue
    n=max(2,round(math.dist(a,b)));t=[k/n for k in range(n+1)];cl=[min(near(a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v,p,q) for p,q in zip(r['pts'],r['pts'][1:]))>3.1 for v in t]
    if all(cl): continue
    RW.remove(w);G[:]=[g for g in G if g['id']!=w['id'].replace('wall-esquiline','cap')];k=0;part=0
    while k<=n:
        if not cl[k]: k+=1;continue
        e=k
        while e<n and cl[e+1]: e+=1
        if e-k>1:
            pt=lambda v:[r2(a[0]+(b[0]-a[0])*v),r2(a[1]+(b[1]-a[1])*v)];mix=lambda q,v:r2(q[0]+(q[-1]-q[0])*v)
            RW.append(dict(w,id=w['id']+('' if part==0 else '-b'),pts=[pt(t[k]),pt(t[e])],foot=[mix(w['foot'],t[k]),mix(w['foot'],t[e])],top=[mix(w['top'],t[k]),mix(w['top'],t[e])],features=[]));part+=1
        k=e+1
    DONE['walls'].append(w['id']+': opened for the terrace street')
u=-60
for mo,tr,w,d in(('horreum/court','OLEVM',42,26),('baths/great','INSVLA',26,24),('domus/grand','DOMVS',27,24),('horreum/row','OLEVM',24,14)):
    o=slot(GH,u+w/2,5.3-d/2,w,d);sg=segs(o['x'],o['z'],50)
    if ok(o,things(o,60),sg,2.6): add(o,mo,tr,'terrace-street')
    else: print('does not fit',mo,[p['id'] for p in P if abs(p['x']-o['x'])<50 and abs(p['z']-o['z'])<50 and hit(cor(p,-.02),cor(o))],[w['id'] for w in RW+RK if hit(cor(wl(w)),cor(o))],[i for i,a,b,h in sg if any(near(*v,a,b)<h for v in border(o))],[q for q in QP if math.dist(q[:2],(o['x'],o['z']))<30],[l['id'] for l in L if l.get('w') and hit(cor(l),cor(o))],[round(Y(*v),1) for v in border(o,0,2)])
    u+=w+(1.2 if mo!='domus/grand' else 2)
u=-62
for k,(mo,tr,w,d) in enumerate([('insula/cottage','INSVLA',10,9)]*12):
    if k%4==3: u+=9;continue
    o=slot(GH,u+w/2,10.45+d/2,w,d);o['yaw']+=math.pi
    if ok(o,things(o,40),segs(o['x'],o['z'],40),1.4): add(o,mo,tr,'terrace-street')
    u+=w+.02
G.append(dict(id='garden-terrace',kind='garden',poly=[loc(GH,-64,10.6),loc(GH,64,10.6),loc(GH,64,20.2),loc(GH,-64,20.2)],closed=False,holes=[],note='open gardens between the cottages, looking down on the Colosseum'))
# --- 10. finished pieces on lots of their size, spread over the city
blind={b['plot'] for b in BS}|{o.get('of') for k in DR.values() if isinstance(k,list) for o in k if isinstance(o,dict)};FT=J('forum-turn');newids=set(FT['houses_new'])|{p['id'] for p in NEW}
free=lambda p,ms:p['model'] in ms and not questy(p) and p['id'] not in blind and not p['cut'] and p['id'] not in newids and not p.get('wanted')
def spread(ms,n,tr,to,flat=.7):
    c=[p for p in P if free(p,ms) and max(Y(*v) for v in border(p,0,2))-min(Y(*v) for v in border(p,0,2))<flat];got=[]
    if not c: return
    c.sort(key=lambda p:math.hypot(p['x'],p['z']));got=[c[0]];dd={p['id']:math.dist((p['x'],p['z']),(c[0]['x'],c[0]['z'])) for p in c}
    while len(got)<n:
        p=max(c,key=lambda p:dd[p['id']]*(1 if math.hypot(p['x'],p['z'])<900 else .5));got.append(p)
        for q in c: dd[q['id']]=min(dd[q['id']],math.dist((p['x'],p['z']),(q['x'],q['z'])))
    for p in got: DONE['types'].append(dict(id=p['id'],was=p['model'],model=to));p.update(model=to,trade=tr)
big,slim={'insula/low','insula/modest'},{'domus/old','insula/leaning'}
for to,tr,n,ms in(('workshop/smithy','INSVLA',10,big),('workshop/potter','INSVLA',8,big),('bakery/yard','PANIS',14,big),('bakery/works','PANIS',8,big),('fullonica/hall','INSVLA',8,big),('fullonica/court','INSVLA',6,big),('horreum/grain','OLEVM',14,big),('baths/round','INSVLA',10,big),('baths/court','INSVLA',6,big),('workshop/carpenter','INSVLA',14,slim),('bakery/corner','PANIS',10,slim),('fullonica/narrow','INSVLA',8,slim),('baths/four','INSVLA',8,slim)): spread(ms,n,tr,to)
# the plain row house gets its names: two and three storeys, a stair, ends and corners
seq=itertools.cycle(['vicus/plain','vicus/plainb','vicus/plain3','vicus/plain','vicus/stair','vicus/plainb']);cnt=collections.Counter()
for p in P:
    if not p.pop('wanted',0): continue
    side=dict(p,x=loc(p,p['w']/2+2,0)[0],z=loc(p,p['w']/2+2,0)[1]);right=any(near(side['x'],side['z'],a,b)<h+1 for i,a,b,h in segs(side['x'],side['z'],14) if i!=p['street'])
    p['model']='vicus/corner' if right and p['touches']==['left'] else 'vicus/end' if p['touches']==['left'] else next(seq);cnt[p['model']]+=1
print('plain row named',dict(cnt))
for q in BS:
    p=next((p for p in P if p['id']==q['plot']),None)
    if p and p['model']!=q['model']: q['model']=p['model'];q['high']=9.45 if p['model']=='vicus/plain3' else 6.7
ids={p['id'] for p in P};BS=[b for b in BS if b['plot'] in ids]
for k in DR:
    if isinstance(DR[k],list): DR[k]=[o for o in DR[k] if not(isinstance(o,dict) and o.get('of') and o['of'] not in ids and str(o['of']).startswith('p'))]
for p in P:
    if any(p['id']==m['id'] for m in DONE['houses_moved']): p['y']=r2(Y(p['x'],p['z']))
# --- 11. save
for i in('corneta','lacus-juturnae'): RR[i].update(nameBasis='guess',sign=False)
# closed yards and gardens a new thing stands on are open again
solid=[cor(p) for p in NEW]+[cor(o) for o in L if o.get('small')];op=[g['id'] for g in G if g['id'].startswith('yard') and any(inp(q,*v) for q in solid for v in g['poly'])];G=[g for g in G if g['id'] not in op]
for n,d in(('landmarks',L),('arches',AR),('roads',R),('plots',P),('hills',H),('hills-fine',F),('approaches',AP),('retaining',RW),('planting',G),('blind-sides',BS),('dressing',DR)): save(n,d)
SRC=FT['sources']+' For the Basilica Aemilia there is a published archaeological plan: Valerio Bruni, 2024, in the Roman journal of the German Archaeological Institute, fig. 1 (https://publications.dainst.org/journals/rm/article/download/4606/8419). Its long axis lies about 71 degrees from the axes of the Curia and the Forum of Nerva, so about 19 off square; this plan has 17. Measured off the published plan by our history check; no surveyed figure is given in the text.'
FT['sources']=SRC;save('forum-turn',FT);M=J('meta');M['version']='v3.4';M['counts'].update(roads=len(R),plots=len(P),landmarks=len(L));save('meta',M);C=J('changes');C['sources']=SRC
DONE['marks_gone']=GONE;DONE['since_forum_tag']=dict(note='what changed inside the turned quarter after plan-v3.4-forum',houses_moved=DONE['houses_moved'],houses_gone=[h for h in DONE['houses_gone'] if h['id'] in FT['houses_new']],houses_new=[p['id'] for p in NEW if -90<p['x']<130 and -150<p['z']<98],streets=['clivus-argentarius bends round the corners of the Tabularium and the Curia and is 4.6 m wide','clivus-capitolinus: its first point follows'],records='lot 77.8 x 20.2, height 31.2, wall-capitoline-36 out')
save('changes',dict(version='3.4',since='3.4-forum',**DONE,landmarks_gone=['aurea'],landmarks_new=['capitol-terrace']+[m['id'] for m in DONE['monuments']],yards_opened=op,before=C))
print('monuments',[(m['id'],m['moved']) for m in DONE['monuments']]);print('gone',DONE['houses_gone']);print('new',len(NEW),'moved',DONE['houses_moved'],'types',len(DONE['types']),'yards opened',len(op));print(DONE['streets'],DONE['walls'])
