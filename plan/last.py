# last.py <folder, a copy of v3.2> <dressing.json>: v3.3, the last plan before the new Rome is out. Entrances as built, links to them, the rock by the Asylum steps set back.
import json,math,sys
sys.path.insert(0,__file__.rsplit('/',1)[0]);import mend as M
D=M.D;J=M.J;P=M.P;R=M.R;W=json.load(open(sys.argv[2]));X=J('dressing');A=J('approaches');LM=J('landmarks');by={l['id']:l for l in LM};log={}
def save(n,d): open(D+n+'.json','w').write(json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('},{','},\n{'))
r2=lambda v:round(v,2)
# 1. a house before the Circus' main door goes
GONE=['p6993'];P[:]=[p for p in P if p['id'] not in GONE]
c=by['circus']
hole=next(p for p in J('plots') if p['id']=='p6993')
co,si=math.cos(hole['yaw']),math.sin(hole['yaw'])
for x in range(int(hole['x'])-9,int(hole['x'])+10):
    for z in range(int(hole['z'])-9,int(hole['z'])+10):
        a,b=x-hole['x'],z-hole['z']
        if abs(a*co-b*si)<hole['w']/2+.4 and abs(a*si+b*co)<hole['d']/2+.4 and not any(abs((x-q['x'])*math.cos(q['yaw'])-(z-q['z'])*math.sin(q['yaw']))<q['w']/2+.35 and abs((x-q['x'])*math.sin(q['yaw'])+(z-q['z'])*math.cos(q['yaw']))<q['d']/2+.35 for q in P+[c] if abs(q['x']-x)<260 and abs(q['z']-z)<260): M.hard[(z-M.Z0)*M.NX+x-M.X0]=0
# 1b. Domitian's palace: the sunken court cut out, level ground before its three doors
def inside(p,x,z): return sum((a[1]>z)!=(b[1]>z) and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0] for a,b in zip(p,p[1:]+p[:1]))%2==1
def off(p,x,z): return -1 if inside(p,x,z) else min(M.near(x,z,a,b) for a,b in zip(p,p[1:]+p[:1]))
COURT=[(136.62,269.59),(141.47,272.39),(146.07,264.42),(150.40,266.92),(145.80,274.89),(150.65,277.69),(133.45,307.48),(119.42,299.38)]
LEVEL=[[(123.36,206.97),(145.88,219.97),(150.88,211.31),(128.36,198.31)],[(85.73,244.13),(80.73,252.79),(75.54,249.79),(80.54,241.13)],[(97.34,312.03),(104.27,316.03),(102.27,319.49),(95.34,315.49)]]
def ground():
    for h in [M.h]+M.FINE:
        for j in range(h['rows']):
            z=h['origin'][1]+j*h['step']
            if not 190<z<325: continue
            for i in range(h['columns']):
                x=h['origin'][0]+i*h['step'];k=j*h['columns']+i
                if not 66<x<160: continue
                for q in LEVEL:
                    d=off(q,x,z)
                    if d<3: w=1 if d<=.4 else 1-(d-.4)/2.6;h['heights'][k]=r2(h['heights'][k]*(1-w)+26*w)
                if off(COURT,x,z)<=.4: h['heights'][k]=20.5
ground()
# 2. ways in, as the models have them
def ways(i,l): by[i]['entrances']=[dict(id=n,at=[r2(x),r2(z)],facing=f,wide=w,basis=b) for n,x,z,f,w,b in l]
ways('circus',[('aventine-passage',-.87,457.71,-.61,3.4,'likely'),('palatine-passage',95.79,422.24,2.53,3.4,'likely'),('arch-of-titus',170.97,526.47,.96,3.3,'known'),('starting-gate',-121.15,313.80,-2.37,3.3,'known'),('aventine-stair',13.95,468.09,-.61,3.3,'likely'),('palatine-stair',110.60,432.61,2.53,3.3,'likely')])
c.update(h=13,hBasis='model',levels=dict(street=0,track=.15),spina=[194,9],tall=dict(arch=15.3,obelisk=18.9))
u=lambda a,b:(-54.8+(a+b)*math.sqrt(.5),-272.24+(b-a)*math.sqrt(.5))
UL=[('square',.62,18.75,.79,52,'known'),('south-west-walk',-31.5,18.75,.79,8.9,'likely'),('north-east-walk',32.8,18.75,.79,8.9,'likely'),('south-west-back-door',None,-19.5,-2.36,2.8,'likely'),('north-east-back-door',None,-19.5,-2.36,2.8,'likely')]
BACK=float(sys.argv[3]) if len(sys.argv)>3 else 35.35
ways('ulpia',[(n,*u(a if a is not None else(-BACK if 'south' in n else BACK),b),f,w,g) for n,a,b,f,w,g in UL])
ways('columncourt',[('northern-porch',*u(0,-56.25),-2.36,16,'guess')])
PO=(-531.25,-188.75);ways('theatre',[('north-side-passage',PO[0]-38,PO[1]-48.75,3.14,3.6,'likely'),('south-side-passage',PO[0]-38,PO[1]+48.75,0,3.6,'likely')])
ways('porticus',[('hundred-columns',PO[0]+28.03,PO[1]-41.88,3.14,3.4,'likely'),('four-temples',PO[0]+88.75,PO[1]-31.45,1.57,4.2,'likely')])
ways('palatine',[('state-rooms',134.62,213.47,2.618,21,'likely'),('eight-sided-hall',83.23,248.46,-2.094,5.2,'likely'),('circus-side',100.80,314.03,-.524,4.2,'guess')])
by['palatine'].update(h=18.8,hBasis='model',top=22.6,cut=dict(poly=[list(q) for q in COURT],floor=20.8,ground=20.5,wider=.4,stair=dict(foot=[139.84,280.22,20.8],head=[148.04,266.02,27.3])));by['palatine'].pop('note',0)
ways('caracalla',[('front',438.28,775.55,2.409,5.6,'known'),('north-west-side',289.18,761.06,-2.304,4.6,'likely'),('south-east-side',468.29,922.32,.838,4.6,'likely'),('back',233.41,905.96,-.733,4.6,'guess')])
by['caracalla']['entrances'][3]['exitOnly']=True
# 3. every way in has paving to a street
links=[]
def link(i,e,out=2):
    x,z=e['at'];f=e['facing'];p=(x+math.sin(f)*out,z+math.cos(f)*out)
    if any(math.hypot(a,b)<=2.5 and (round(p[0])+a,round(p[1])+b) in M.CELL for a in range(-2,3) for b in range(-2,3)): log[i+' '+e['id']]='on a street already';return
    for m,h in((2.2,2.2),(1.3,1.3)):
        got=M.route(p,lambda q:q in M.CELL,m,160,1)
        if got: break
    if not got: log[i+' '+e['id']]='NO WAY';return
    o=[[float(a),float(b)] for a,b in M.simple(got[1],m)];o[0]=[r2(p[0]),r2(p[1])];k='way-'+i+'-'+e['id'];to=sorted(M.CELL[got[1][-1]])[0]
    row=dict(id=k,key=k,cls='lane',half=h,pts=o,carts=False,steps=[],new=True,status='open',note=f'from the {i}, {e["id"]}, to {to}');M.yy(row);R[k]=row;M.put(row);links.append(k);log[i+' '+e['id']]=f'{sum(math.dist(a,b) for a,b in zip(o,o[1:])):.0f} m to {to}'
for i in('circus','ulpia','theatre','porticus'):
    for e in by[i]['entrances']:
        if i=='ulpia' and 'back' not in e['id']: continue
        link(i,e)
def path(k,pts,h,to):
    row=dict(id=k,key=k,cls='lane',half=h,pts=[[r2(a),r2(b)] for a,b in pts],carts=False,steps=[],new=True,status='open',note='to '+to)
    q=M.dense(row);bad=[v for v in q if M.blocked(round(v[0]),round(v[1]),1.3) and math.dist(v,pts[0])>3 and math.dist(v,pts[-1])>3];i=sorted(set(list(range(0,len(q),3))+[len(q)-1]));row['pts']=[[r2(q[a][0]),r2(q[a][1])] for a in i];M.yy(row);g=max(abs(b-a)/max(.5,math.dist(u,v)) for a,b,u,v in zip(row['y'],row['y'][1:],row['pts'],row['pts'][1:]));R[k]=row;M.put(row);links.append(k);log[k]=f"{len(q)} m, steepest {g:.0%}, blocked at {[(round(a),round(b)) for a,b in bad][:4]}"
b=by['caracalla'];link('caracalla',dict(b['entrances'][0],id='front'));link('caracalla',b['entrances'][2]);link('caracalla',b['entrances'][1])
# paving along the whole front of the baths, where nothing stands: the shops there are open to the street
cx,cz,ay=b['x'],b['z'],b['yaw'];al=(math.cos(ay),-math.sin(ay));no=(-math.sin(ay),-math.cos(ay));at=lambda u,v:(cx+al[0]*u+no[0]*(b['d']/2+v),cz+al[1]*u+no[1]*(b['d']/2+v));run=[]
def stands(x,z): return any(abs((x-q['x'])*math.cos(q['yaw'])-(z-q['z'])*math.sin(q['yaw']))<q['w']/2+.4 and abs((x-q['x'])*math.sin(q['yaw'])+(z-q['z'])*math.cos(q['yaw']))<q['d']/2+.4 for q in P if abs(q['x']-x)<16 and abs(q['z']-z)<16)
k=0
for s in range(-120,122,2):
    ok=s<=119 and not any(stands(*at(s+e,v)) for e in(0,1) for v in(1,2.5,4))
    if ok: run.append(s)
    if (not ok or s==120) and run:
        if len(run)>3: k+=1;A.append(dict(id=f'caracalla-front-{k}',poly=[[r2(q) for q in at(u,v)] for u,v in((run[0],0),(run[-1]+1,0),(run[-1]+1,4),(run[0],4))],paved=True,note='before the open shops along the front wall'))
        run=[]
A=[a for a in A if a['id']!='caracalla'];A.append(dict(id='caracalla',poly=[[r2(q) for q in at(u,v)] for u,v in((-8,0),(8,0),(8,8),(-8,8))],paved=True,note='clear before the main gate, 16 m wide'))
x,z=b['entrances'][0]['at'];f=2.409;a=R['lane-via-appia-5a1-190']['pts'][-1]
path('way-caracalla-lane',[tuple(a),at((a[0]-cx)*al[0]+(a[1]-cz)*al[1],2.2),(x+math.sin(f)*2.2,z+math.cos(f)*2.2)],1.6,'lane-via-appia-5a1-190')
# the palace: the grand approach 5 m wide, the two others narrower
path('way-palace-main',[(139.6,204.8),(135,192),(130.43,178.72)],2.5,'the lane at the top of the Clivus Palatinus')
path('way-palace-north-west',[(77.8,245.4),(67.26,242.13)],1.6,'the lane by the House of Scaurus')
g=M.route((98.8,317.5),lambda q:math.dist(q,(59.86,304.95))<2,1.3,90,1)
if g: path('way-palace-circus',[(98.8,317.5)]+[tuple(map(float,q)) for q in M.simple(g[1],1.3)[1:]],1.3,'the end of the circus walk')
else: log['way-palace-circus']='NO WAY'
sg=J('sights');sg.append(dict(id='palace-circus',**{'from':[92.9,309.2],'to':[81.4,329.1]},wide=77,note='the view over the Circus: no trees, nothing tall'));save('sights',sg)
for a,q in zip(('state-rooms','eight-sided-hall','circus-side'),LEVEL): A.append(dict(id='palace-'+a,poly=[list(v) for v in q],paved=True,note='level ground before the door'))
x,z=c['entrances'][0]['at'];f=c['entrances'][0]['facing'];s,k=math.sin(f),math.cos(f)
A.append(dict(id='circus-main-door',poly=[[r2(x+s*d+k*e),r2(z+k*d-s*e)] for d,e in((0,-3),(0,3),(8,3),(8,-3))],paved=True,note='clear before the main door, where a house stood'))
A=[a for a in A if not a['id'] in('theatre','porticus')]
for q in W['feet']:
    a,b=q['from'],q['to'];l=math.dist(a,b);n=((b[1]-a[1])/l*q['half'],-(b[0]-a[0])/l*q['half']);A.append(dict(id=q['id'],poly=[[r2(p[0]+g*n[0]),r2(p[1]+g*n[1])] for p,g in((a,1),(b,1),(b,-1),(a,-1))],paved=True,note='the foot of the steps: paved under the fountain, stalls and benches, up to the street'))
save('approaches',A)
save('hills',M.h);save('hills-fine',M.FINE)
X['single']=W['single'];X['flanks']=[f for f in X['flanks'] if f['of'] not in GONE];save('dressing',X)
G=J('planting');n0=len(G);G=[g for g in G if not(g['id'].startswith('yard') and any(inside(g['poly'],*v) for k in links for v in M.dense(R[k])))]
print('yards opened',n0-len(G));save('planting',G)
for r in R.values(): r.pop('was',0)
save('roads',list(R.values()));save('plots',P);save('landmarks',LM)
m=J('meta');m.update(version='v3.3',**{'from':'v3.2'});m['counts'].update(roads=len(R),plots=len(P))
m['changes']=['the sunken court of Domitian’s palace cut out, floor 20.8','ways in as built: Circus Maximus, Basilica Ulpia, Theatre of Pompey, Domitian’s palace, Baths of Caracalla, each with paving to a street','p6993 gives way before the main door of the Circus; its number stays unused','the feet of the main stairs paved','a fig by the first wall of the Aventine steps'];save('meta',m)
save('changes',dict(houses_gone=GONE,roads_new=links,entrances={i:by[i]['entrances'] for i in('circus','ulpia','columncourt','theatre','porticus','palatine','caracalla')},ground=dict(cut='palatine',level=['palace-state-rooms','palace-eight-sided-hall','palace-circus-side']),approaches=['circus-main-door']+[q['id'] for q in W['feet']],links=log))
for k,v in log.items(): print(k,'|',v)
print('plots',len(P),'roads',len(R))
