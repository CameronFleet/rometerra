# villas35.py <folder, a copy of v3.4.1>: v3.5. Eight villas on the Palatine along a hilltop street; the open garden's paths go.
import json,math,sys
D=sys.argv[1]+'/';J=lambda n:json.load(open(D+n+'.json'))
def save(n,d): open(D+n+'.json','w').write(json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('},{','},\n{'))
OL=json.load(open('palatine/outline.json'));L=J('landmarks');B={l['id']:l for l in L};R=J('roads');H=J('hills');F=J('hills-fine');W=J('retaining');K=J('rock');G=J('planting');AP=J('approaches');PL=J('places');r2=lambda v:round(v,2)
P=lambda u,v:(round(.5*u+.8660254*v,2),round(-.8660254*u+.5*v,2))
def loc(o,u,v): c,s=math.cos(o['yaw']),math.sin(o['yaw']);return [r2(o['x']+u*c+v*s),r2(o['z']-u*s+v*c)]
def uv(o,x,z): c,s=math.cos(o['yaw']),math.sin(o['yaw']);a,b=x-o['x'],z-o['z'];return a*c-b*s,a*s+b*c
def inb(o,x,z,m=0): u,v=uv(o,x,z);return abs(u)<=o['w']/2+m and abs(v)<=o['d']/2+m
def foot(x,z,a,b): dx,dz=b[0]-a[0],b[1]-a[1];l=dx*dx+dz*dz or 1;t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/l));return math.hypot(x-a[0]-t*dx,z-a[1]-t*dz),t
# 1. villas
FL={'house-caelius':24.6,'house-clodia':24.06};HI={'house-cicero':7.6};NOTE={'house-cicero':'the terrace over the Forum is a piece of its own; its lookout is raised 2.6 m','house-catulus':'the house Catulus built, and nobody will say who has it now','house-griffins':'the house with the griffins under the later palace; its place is approximate'}
NM={'house-cicero':'Cicero’s house','house-quintus':'Quintus Cicero’s house','house-scaurus':'House of Scaurus','house-hortensius':'House of Hortensius','house-clodia':'House of Clodia','house-caelius':'House of Caelius','house-catulus':'House that Catulus built','house-griffins':'House of the Griffins'}
moves=[]
for v in OL['villas']:
    o=B.get(v['id']);old=o and [o['x'],o['z'],o['yaw'],o['w'],o['d']]
    if not o: o=dict(id=v['id'],hBasis='rough',walkin=None,model='block',source=[],sourcesOpened=False);L.append(o);B[o['id']]=o
    o.update(name=NM[v['id']],x=v['x'],z=v['z'],yaw=v['yaw'],w=v['w'],d=v['d'],h=HI.get(v['id'],9.5),floor=FL.get(v['id'],v['floor']),status='likely' if v['id']!='house-griffins' else 'guess',entrances=[dict(id='street',at=v['door'],facing=v['yaw'],basis='guess')],note=NOTE.get(v['id'],'on the rich hill; its exact lot is ours'));moves.append(dict(id=v['id'],old=old,new=[o['x'],o['z'],o['yaw'],o['w'],o['d']]))
C=B['house-cicero'];C['entrances']=[dict(id='street',at=loc(C,0,19),facing=C['yaw'],basis='model'),dict(id='cart-gate',at=loc(C,18,-6.2),facing=round(C['yaw']+math.pi/2,4),basis='model'),dict(id='kitchen',at=loc(C,14.4,-19),facing=round(C['yaw']+math.pi,4),basis='model')];C['terrace']=dict(poly=[loc(C,a,b) for a,b in((-24.2,-18.6),(-18,-18.6),(-18,20.4),(-24.2,20.4))],floor=24.2,look=2.6,foot=19.8)
B['regia'].update(h=6,hBasis='rough');B['aemilia'].update(h=17.2,hBasis='model',front=7.95);B['publica'].update(h=7,hBasis='rough');B['curia'].update(h=24,hBasis='model');q=B['palatine'];q.update(name='Palatium',x=64.5,z=299.5,yaw=-.524,w=11,d=9,floor=25,open=True,model='none',entrances=[dict(id='view',at=[62.3,303.5],facing=-.524,basis='ours')],note='the end of the hilltop street, open ground with the view over the Circus; no building')
for i,h in(('regia',6),('publica',7)): B[i].update(hMax=h,hMaxWhy='the most its model may reach, roof and all: Cicero sees the square over it from his terrace (view35.py)')
save('landmarks',L)
# 2. streets
gone=['way-palace-main','way-palace-north-west','way-palace-circus','way-palatine-garden','way-palatine-garden-west'];R=[r for r in R if r['id'] not in gone];VR=OL['roads']
ST=VR['street']['pts'];CR=[[85.6,169.5],[104.3,181],[111,185.2],[120.71,190.93],[133,198.1],[147,206.2],[168,218.3]];GA=[[168,218.3],[168.1,222.2],[164.1,230.4],[140.4,276.72],[114.77,297.21],[84.72,305.26],[62.27,306.15]];CL=VR['clodia']['pts']
new=dict(palatium_street=(ST,2.75,'street',[24.6,24.4,24.45,25.2,25.9,25.25,25.2,25.2,24.75],'the hilltop street'),palatium_cross=(CR,2.5,'street',[24.45,24.25,24.2,24.6,25.1,25.45,25.45],'the cross street to the houses of Caelius and Catulus'),palatium_garden=(GA,1.6,'lane',[25.45,25.5,25.9,26,26,25.6,24.75],'garden path behind the villas to the view over the Circus'),clodia_lane=([CL[0],[127.5,186],CL[1]],1.3,'lane',[24.65,24.2,24.06],'between the gardens of Cicero and Clodia'))
rib=[]
for i,(pts,half,cls,ys,note) in new.items():
    i=i.replace('_','-');q=[];y=[]
    for k,(a,b) in enumerate(zip(pts,pts[1:])): m=max(1,round(math.dist(a,b)/3));q+=[[r2(a[0]+(b[0]-a[0])*t/m),r2(a[1]+(b[1]-a[1])*t/m)] for t in range(m)];y+=[r2(ys[k]+(ys[k+1]-ys[k])*t/m) for t in range(m)]
    q.append([r2(v) for v in pts[-1]]);y.append(ys[-1]);R.append(dict(id=i,key=i,cls=cls,half=half,pts=q,y=y,carts=i in('palatium-street','palatium-cross'),steps=[],new=True,status='open',note=note,sign=False,own=True));rib+=[(a,b,ya,yb,half) for a,b,ya,yb in zip(q,q[1:],y,y[1:])]
save('roads',R)
# 3. ground
VI=[B[v['id']] for v in OL['villas']];TER=dict(x=loc(C,-20.9,.9)[0],z=loc(C,-20.9,.9)[1],yaw=C['yaw'],w=6.4,d=39);LEDGE=dict(x=loc(C,-25.7,.9)[0],z=loc(C,-25.7,.9)[1],yaw=C['yaw'],w=3.2,d=41)
def ground(x,z,h):
    for o in VI:
        if inb(o,x,z,.6): return o['floor']
    if inb(TER,x,z): return 24.2
    if inb(LEDGE,x,z): return min(h,19.8)
    u,v=uv(C,x,z)
    if 19<=v<=23.4 and -18<u<15.5 or 18<u<=21.2 and abs(v+6.2)<5.2: return 24.2
    best=(99,0,0)
    for a,b,ya,yb,half in rib:
        d,t=foot(x,z,a,b);d-=half
        if d<best[0]: best=(d,ya+(yb-ya)*t,half)
    if best[0]<.7: return r2(best[1])
    if best[0]<4 and abs(h-best[1])<2.6: w=(4-best[0])/3.3;return r2(h+(best[1]-h)*w)
    return h
for h in [H]+F:
    if h['origin'][0]>200 or h['origin'][0]+h['columns']*h['step']<-20: continue
    for j in range(h['rows']):
        z=h['origin'][1]+j*h['step']
        if not 118<z<330: continue
        for i in range(h['columns']):
            x=h['origin'][0]+i*h['step']
            if -8<x<200: k=j*h['columns']+i;h['heights'][k]=ground(x,z,h['heights'][k])
save('hills',H);save('hills-fine',F)
# 4. walls, rock, planting
drop={f'wall-palatine-{n}' for n in(55,56,58,66,67,70,71,72,73,74)};W=[w for w in W if w['id'] not in drop];G=[g for g in G if g['id'] not in {f'cap-{n}' for n in(55,56,58,66,67,70,71,72,73,74)}|{'yard-53','steep-28','steep-31'}]
def Y(x,z):
    for h in F+[H]:
        a=(x-h['origin'][0])/h['step'];b=(z-h['origin'][1])/h['step'];i,j=int(a),int(b)
        if a<0 or b<0 or i>=h['columns']-1 or j>=h['rows']-1: continue
        u,v=a-i,b-j;n=h['columns'];k=j*n+i;q=h['heights'];return (q[k]*(1-u)+q[k+1]*u)*(1-v)+(q[k+n]*(1-u)+q[k+n+1]*u)*v
for q in K:
    if q['id']=='rock-palatine-44': q['pts']=[loc(C,-27,-21.5),loc(C,-27,21.3)];q['top']=19.9
    if q['id']=='rock-palatine-43': q['pts'][0]=loc(C,-26.6,21.3);q['top']=21
nw=0
def wall(a,b,lo,hi,why):
    global nw;nw+=1;W.append(dict(id=f'wall-palatine-villa-{nw}',pts=[[r2(v) for v in a],[r2(v) for v in b]],foot=[r2(lo),r2(lo)],top=[r2(hi),r2(hi)],thick=.8,level='villas',features=[],note=why))
# where a lot or a street stands more than a step above or below the ground beside it: a wall along that edge, except at doors and streets
def edge(a,b,out,why,inner):
    n=max(1,round(math.dist(a,b)));run=[]
    def flush():
        nonlocal run
        if len(run)>2: wall(run[0][0],run[-1][0],min(r[1] for r in run)-.1,max(r[2] for r in run)+.15,why)
        run=[]
    for k in range(n+1):
        x,z=a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n;yi=inner;yo=Y(x+out[0]*2.1,z+out[1]*2.1);road=any(foot(x,z,p,q)[0]<h+.9 for p,q,_,_,h in rib) or any(foot(x,z,p,q)[0]<r['half']+.9 for r in R if r['id'] in('palatine-walk','steps-palatine','circus-walk','quintus-door') for p,q in zip(r['pts'],r['pts'][1:]));door=any(math.dist((x,z),e['at'])<3 for o in VI for e in o['entrances'])
        if abs(yo-yi)>.8 and abs(yo-yi)<5 and not road and not door and not any(inb(o,x+out[0]*1.5,z+out[1]*1.5) for o in VI): run.append(((x+out[0]*.95,z+out[1]*.95),min(yi,yo),max(yi,yo)))
        else: flush()
    flush()
for o in VI:
    c,s=math.cos(o['yaw']),math.sin(o['yaw']);a=o['w']/2;b=o['d']/2
    for (p,q,nu,nv) in(((-a,b),(a,b),0,1),((a,b),(a,-b),1,0),((a,-b),(-a,-b),0,-1),((-a,-b),(-a,b),-1,0)):
        if o is C and nu==-1: continue
        edge(loc(o,*p),loc(o,*q),(nu*c+nv*s,-nu*s+nv*c),'beside '+o['name'],o['floor'])
for a,b,lo in(((144.5,200.8),(171.6,216.4),21.5),((171.6,216.4),(171.4,223.2),21.2),((171.4,223.2),(168.2,230.2),21.2)): wall(a,b,lo,26.3,'the outer edge of the cross street, over the slope')
old=[w for w in W if w.get('level')!='villas'];mid=lambda w:((w['pts'][0][0]+w['pts'][-1][0])/2,(w['pts'][0][1]+w['pts'][-1][1])/2)
W=old+[w for w in W if w.get('level')=='villas' and not any(foot(*mid(w),o['pts'][0],o['pts'][-1])[0]<1.7 for o in old+[dict(pts=k['pts']) for k in K])];nw=len(W)-len(old)
G+=[dict(id='garden-palatium',kind='garden',poly=[[70.5,272],[100,287.5],[116,292],[86,301.5],[68,302.5],[65,290]],closed=False,holes=[],note='open garden with pines above the Circus, open to all'),dict(id='garden-catulus',kind='grove',poly=[[168,238],[180,246],[190,262],[176,290],[150,306],[126,318],[112,306],[121,297],[145,279]],closed=False,holes=[],note='trees on the ground of the later palace; the path runs beside them')]
save('retaining',W);save('rock',K);save('planting',G)
AP=[a for a in AP if a['id'] not in ('palatine','palace-state-rooms','palace-eight-sided-hall','palace-circus-side') and a['id'] not in {o['id'] for o in VI}]
for o in VI:
    dp={'house-cicero':10.5,'house-griffins':8}.get(o['id'],4);a=o['entrances'][0]['at'];AP.append(dict(id=o['id'],poly=[loc(o,-3.2,o['d']/2),loc(o,3.2,o['d']/2),loc(o,3.2,o['d']/2+dp),loc(o,-3.2,o['d']/2+dp)],paved=True,clear=dict(half=2,**{'from':a,'to':loc(o,0,o['d']/2+dp)}),note='paved before the street door'))
save('approaches',AP)
for q in PL:
    if q['id']=='arena': was=[q['x'],q['z']];q['x'],q['z']=loc(C,-13,21.6);now=[q['x'],q['z']]
save('places',PL);SI=J('sights');SI.append(dict(id='cicero-forum',**{'from':loc(C,-22.5,13.2)},to=[4,-19],wide=20,above=24.2,note='from the lookout of Cicero’s terrace to the Rostra: no tree and nothing taller than the Regia at 6 m before the terrace'));save('sights',SI)
M=J('meta');M['version']='v3.5';M['counts'].update(roads=len(R),landmarks=len(L));save('meta',M);Q=J('changes')
save('changes',dict(version='3.5',since='3.4.1',what=['Eight villas along a hilltop street on the Palatine','palatine is now the open end of that street, with the view over the Circus','regia 6 m and publica 7 m high (were 9 and 12.6, rough guesses): both stand in the view from the terrace; the basilica Aemilia and the Curia have the heights of their models','the ground before Cicero’s terrace falls away; no tree there'],villas=moves,landmarks_new=['house-catulus','house-griffins'],roads_new=[r['id'] for r in R if r['id'].startswith('palatium') or r['id']=='clodia-lane'],roads_gone=gone,walls_gone=sorted(drop),walls_new=nw,places=dict(arena=dict(old=was,new=now)),houses='none changed',corrections=['v3.4 changes.json: the lot of records is 77.8 x 21.6 and wall-capitoline-36 moved to the road side; it did not go'],before=Q))
print('walls new',nw,[(w['pts'],w['foot'][0],w['top'][0],w['note']) for w in W if 'villa-' in w['id']])
