# ends353.py <v3.5.3 folder, after fill353.py and before dress353.py>: moved houses back on a street front, two loose road ends joined, one alley narrower beside p7021.
import sys,heapq
src=open('fill353.py').read();src=src[src.index('import sys'):src.index('# 0. paved square')]
exec(src,globals())
GP=[(q['x'],q['z']) for q in json.load(open('game-places.json'))];QP+=[(x,z,1.5) for x,z in GP];DC+=[cor(dict(m,**{k:B[m['id']][k] for k in('x','z','yaw')}) if m['id'] in B else m,.6) for m in LL['marks'] if m.get('w') and not m.get('piers')]
CH=J('changes');PP={p['id']:p for p in P}
box=lambda x,z,nx,nz,h,p,off:dict(p,x=r2(x+nx*(h+off+p['d']/2)),z=r2(z+nz*(h+off+p['d']/2)),yaw=round(math.atan2(-nx,-nz),4))
def doorgap(p): x,z=loc(p,0,p['d']/2);return min(near(x,z,a,b)-r['half'] for r in R for a,b in zip(r['pts'],r['pts'][1:]) if not r.get('steps'))
for m in CH['houses_moved']:
    p=PP[m['id']]
    if m['id']=='p2539' or doorgap(p)<4: continue
    P.remove(p);c=[]
    for r in R:
        if r.get('steps'): continue
        for a,b in zip(r['pts'],r['pts'][1:]):
            l=math.dist(a,b)
            if l<.5 or near(*m['old'][:2],a,b)>90: continue
            dx,dz=(b[0]-a[0])/l,(b[1]-a[1])/l
            for t in range(0,int(l)+1):
                x,z=a[0]+dx*t,a[1]+dz*t
                for s in(1,-1):
                    o=box(x,z,-dz*s,dx*s,r['half'],p,.5);c.append((math.dist((o['x'],o['z']),m['old'][:2]),r['id'],r['cls'],o))
    c.sort(key=lambda q:q[0]);done=None
    for fl in(.6,1.8):
        for q in c:
            o=q[3]
            if not ondeck(o['x'],o['z'],8) and ok(o,things(o,30),segs(o['x'],o['z'],45),fl): done=q;break
        if done: break
    P.append(p)
    if not done: print('no front for',p['id']);continue
    o=done[3];p.update(x=o['x'],z=o['z'],yaw=o['yaw'],y=r2(Y(o['x'],o['z'])),street=done[1],front='lane' if done[2]=='lane' else 'street',touches=[]);m['new']=[o['x'],o['z'],o['yaw']];print(p['id'],'fronts',done[1],'%.0f m from its old place, door %.1f m off the street'%(done[0],doorgap(p)))
RR['alley-4']['half']=1
# loose ends: the shortest clear way to a street, not steep
def way(e,own,half,reach=110):
    S=1.5;solid_=[q for q in things(dict(x=e[0],z=e[1],w=1,d=1),reach)];bx=[(min(a for a,_ in q)-half-.4,max(a for a,_ in q)+half+.4,min(b for _,b in q)-half-.4,max(b for _,b in q)+half+.4,q) for q in solid_];C_=[(r['id'],a,b,r['half']) for r in R if r['id']!=own and not r.get('steps') for a,b in zip(r['pts'],r['pts'][1:]) if near(*e,a,b)<reach]
    def free(x,z): return not any(x0<x<x1 and z0<z<z1 and (inp(q,x,z) or min(near(x,z,q[i],q[(i+1)%4]) for i in range(4))<half+.4) for x0,x1,z0,z1,q in bx)
    Q=[(0,0,0)];D_={(0,0):0};F_={}
    while Q:
        d,i,j=heapq.heappop(Q)
        if d>D_[i,j]: continue
        x,z=e[0]+i*S,e[1]+j*S;t=[q for q in C_ if near(x,z,q[1],q[2])<q[3]]
        if t:
            pt=[(i,j)]
            while pt[-1] in F_: pt.append(F_[pt[-1]])
            return t[0][0],d,[(e[0]+a*S,e[1]+b*S) for a,b in pt[::-1]]
        for a in(-1,0,1):
            for b in(-1,0,1):
                if (a or b) and math.hypot(i+a,j+b)*S<reach:
                    X,Z=x+a*S,z+b*S;l=S*math.hypot(a,b);g=abs(Y(X,Z)-Y(x,z))/l
                    if g>.2 or not free(X,Z): continue
                    n=d+l*(1+3*g)
                    if n<D_.get((i+a,j+b),1e9): D_[i+a,j+b]=n;F_[i+a,j+b]=(i,j);heapq.heappush(Q,(n,i+a,j+b))
def thin(q,free_=None):
    o=[q[0]]
    for i in range(1,len(q)-1):
        a,b,c=o[-1],q[i],q[i+1]
        if near(*b,a,c)>.45 or math.dist(a,b)>12: o.append(b)
    return o+[q[-1]]
JN=[]
for own,e,k,half in(('clivus-scauri',(148.22,351.65),0,2.2),('vicus-armilustri',(-245,818.75),-1,2.2)):
    w=None
    for h in(half,1.8,1.4):
        w=way(e,own,h)
        if w: break
    if not w: print('no way from',own);continue
    q=thin(w[2]);rid=own+'-foot' if k==0 else own+'-end';R.append(dict(id=rid,key=rid,cls='lane',half=h,pts=[[r2(a),r2(b)] for a,b in q],y=[r2(Y(*p)) for p in q],carts=False,steps=[],new=True,status='open',note='joins '+own+' to '+w[0],sign=False));JN.append(rid);print(rid,'to',w[0],'%.0f m'%sum(math.dist(a,b) for a,b in zip(q,q[1:])),'half',h,q)
RR['pons-approach-3']['openEnd']=['first'];RR['clivus-scauri-out']['openEnd']=['last']
CH['roads_new']=JN;CH['road_ends_meant']=dict(**{'pons-approach-3':'the foot of the bridge at (-345, 412)','clivus-scauri-out':'the city gate at (662, 641)'});CH['streets']+=['alley-4: half width 1 beside p7021']
save('plots',P);save('roads',R);M=J('meta');M['counts']['roads']=len(R);save('meta',M);save('changes',CH)
