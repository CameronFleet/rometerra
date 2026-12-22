# ends355.py <v3.5.5 folder, a copy of v3.5.4>: road ends only. The Clivus Scauri's start gets a real way down to the Circus instead of the loop of v3.5.3; lanes that stopped less than 6 m short of a street reach it.
import sys,heapq
src=open('fill353.py').read();src=src[src.index('import sys'):src.index('# 0. paved square')];exec(src,globals())
e3=open('ends353.py').read();exec(e3[e3.index('def way('):e3.index('JN=[]')].replace("r['id']!=own","r['id'] not in own").replace('if g>.2 or not free(X,Z)','if g>GRADE or not free(X,Z) or (math.dist((X,Z),e)>9 and any(near(X,Z,a_,b_)<6 for a_,b_ in OWNLINE))'),globals())
JN=[];LANES=[];GRADE=.27;OWNLINE=list(zip(RR['clivus-scauri']['pts'],RR['clivus-scauri']['pts'][1:]))[:40]
def touches(e,own,half=0): return [r['id'] for r in R if r['id'] not in own and min(near(*e,a,b) for a,b in zip(r['pts'],r['pts'][1:]))<r['half']+half+.3]
def newway(rid,own,e,half,avoid=(),reach=150,note=None):
    for h in(half,2.2,1.8,1.4):
        w=way(e,{own,rid,*avoid},h,reach)
        if w: break
    if not w: print('NO WAY',own,e);return
    q=thin(w[2]);r=RR.get(rid)
    if not r: r=dict(id=rid,key=rid,cls='lane',carts=False,steps=[],new=True,status='open',sign=False);R.append(r);RR[rid]=r
    r.update(half=h,pts=[[r2(a),r2(b)] for a,b in q],y=[r2(Y(*p)) for p in q],note='joins '+own+' to '+w[0]);JN.append(dict(id=rid,joins=own,to=w[0],at=[r2(e[0]),r2(e[1])],metres=round(sum(math.dist(a,b) for a,b in zip(q,q[1:])))));print(JN[-1],'half',h)
def dens(q,n=2):
    o=[]
    for a,b in zip(q,q[1:]): k=max(1,math.ceil(math.dist(a,b)/n));o+=[(a[0]+(b[0]-a[0])*t/k,a[1]+(b[1]-a[1])*t/k) for t in range(k)]
    return o+[q[-1]]
def lay(rid,pts,half,note,**k):
    q=dens(pts) if not k.get('steps') else pts;r=RR.get(rid)
    if not r: r=dict(id=rid,key=rid,cls='lane',carts=False,steps=[],new=True,status='open',sign=False);R.append(r);RR[rid]=r
    r.update(half=half,pts=[[r2(a),r2(b)] for a,b in q],y=[r2(max(0,Y(*p))) for p in q],note=note,**k)
    bx=things(dict(x=q[len(q)//2][0],z=q[len(q)//2][1],w=1,d=1),70);w=dens(pts,.5);cl=min(-9 if inp(c,x,z) else min(near(x,z,c[j],c[(j+1)%4]) for j in range(4)) for c in bx for x,z in w);gr=max(abs(Y(*b)-Y(*a))/max(.1,math.dist(a,b)) for a,b in zip(q,q[1:]))
    print(rid,'half',half,'nearest wall or house %.1f m from its middle'%cl,'steepest %.2f'%gr,'ends at',touches(pts[0],{rid}),touches(pts[-1],{rid}))
TOP,FOOT=(155,390),(139.5,390)
lay('clivus-scauri-foot',[(148.22,351.65),(141,350),(139,353),(137.5,356),(135,359),(133.5,362),(133,365),(136,368),(139,370),(142,371),(145,374),(146.5,377),(148.5,380),(150.5,383),(153.5,386),(155,389),TOP],1.6,'from the start of the Clivus Scauri round the end house to the stair')
yt,yf=r2(Y(*TOP)),r2(max(0,Y(*FOOT)))
lay('steps-clivus-scauri',[FOOT,TOP],1.6,'stair from the Circus up to the Clivus Scauri',steps=[[0,1]],foot=yf,top=yt,count=round((yt-yf)/.165),flights=3,own=True)
lay('clivus-scauri-circus',[FOOT,(132.5,386.8),(121,388),(111,397),(104.8,402.5)],1.6,'from the foot of the stair to the lane behind the Circus')
JN.append(dict(id='clivus-scauri-foot, steps-clivus-scauri, clivus-scauri-circus',joins='clivus-scauri',to='circus-back-lane',at=[148.22,351.65],end=[104.8,402.5],stair=[yf,yt]));print('stair ground along it',[round(Y(FOOT[0]+(TOP[0]-FOOT[0])*t/8,390),1) for t in range(9)],'rise',yf,yt)
seg_=lambda own:[(r['id'],a,b,r['half']) for r in R if r['id']!=own for a,b in zip(r['pts'],r['pts'][1:])]
OLD=[r for r in R if r['cls']=='lane' and r['id'] not in{j['id'] for j in JN}];short=[]
for r in OLD:
    for k in(0,-1):
        e=r['pts'][k]
        if math.dist(e,(0,3))>=800 or ('first' if k==0 else 'last') in(r.get('openEnd') or []) or r.get('steps'): continue
        g=min(((near(*e,a,b)-h-r['half'],i,a,b) for i,a,b,h in seg_(r['id']) if min(a[0],b[0])-20<e[0]<max(a[0],b[0])+20 and min(a[1],b[1])-20<e[1]<max(a[1],b[1])+20),default=None,key=lambda q:q[0])
        if g and .3<g[0]<6: short.append((r,k,g))
fail=[]
for r,k,g in short:
    e=r['pts'][k];a,b=g[2:];dx,dz=b[0]-a[0],b[1]-a[1];l=dx*dx+dz*dz or 1;t=max(0,min(1,((e[0]-a[0])*dx+(e[1]-a[1])*dz)/l));q=(a[0]+dx*t,a[1]+dz*t);L_=math.dist(e,q);n=max(1,int(L_/.5));bx=[c for c in things(dict(x=e[0],z=e[1],w=1,d=1),30)];ok_=True
    for i in range(n+1):
        x,z=e[0]+(q[0]-e[0])*i/n,e[1]+(q[1]-e[1])*i/n
        if any(inp(c,x,z) or min(near(x,z,c[j],c[(j+1)%4]) for j in range(4))<r['half'] for c in bx): ok_=False;break
    if not ok_ or abs(Y(*q)-Y(*e))/max(L_,.1)>.25: fail.append((r['id'],[round(v) for v in e],round(g[0],1),g[1]));continue
    p=[r2(q[0]),r2(q[1])];y=r2(Y(*q))
    if k==0: r['pts'].insert(0,p);r['y'].insert(0,y)
    else: r['pts'].append(p);r['y'].append(y)
    LANES.append(dict(id=r['id'],end='first' if k==0 else 'last',to=g[1],at=p))
print('short lane gaps',len(short),'joined',len(LANES),'something in the way or too steep',len(fail),fail[:12])
M=J('meta');M['version']='v3.5.5';M['before']='v3.5.4';M['counts']['roads']=len(R);save('meta',M);save('roads',R)
save('changes',dict(version='3.5.5',since='3.5.4',what=['road ends only: no house, id or landmark changed'],named_joined=JN,lanes_joined=LANES,before=J('changes')))
