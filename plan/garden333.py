# garden333.py <folder, a copy of v3.3.2>: v3.3.3. The palace's sunken court is filled; its ground is an open level garden with paths. No building.
import json,math,sys
D=sys.argv[1]+'/';J=lambda n:json.load(open(D+n+'.json'))
def save(n,d): open(D+n+'.json','w').write(json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('},{','},\n{'))
L=J('landmarks');p=next(l for l in L if l['id']=='palatine');Y=26;c,s=math.cos(p['yaw']),math.sin(p['yaw'])
def bed(x,z,m=0): a,b=x-p['x'],z-p['z'];return abs(a*c-b*s)<=p['w']/2+m and abs(a*s+b*c)<=p['d']/2+m
low=dict()
def fill(h):
    n=0
    for j in range(h['rows']):
        z=h['origin'][1]+j*h['step']
        if not 190<z<350: continue
        for i in range(h['columns']):
            x=h['origin'][0]+i*h['step'];k=j*h['columns']+i
            if 60<x<205 and bed(x,z) and h['heights'][k]!=Y: low[(round(x),round(z))]=h['heights'][k];h['heights'][k]=Y;n+=1
    return n
H=J('hills');F=J('hills-fine');n=fill(H),sum(fill(f) for f in F);save('hills',H);save('hills-fine',F);edge=[k for k,v in low.items() if v>21]
for k in('cut','top','hBasis'): p.pop(k,None)
p.update(name='Palatium',h=0,model='none',open=True,entrances=[dict(id='garden',at=[132,272],facing=-0.524,basis='ours')],note='open garden, no building; w and d are the level ground, free to walk on. The villas come here later')
save('landmarks',L)
R=J('roads');tail=next(r for r in R if r['id']=='way-palace-circus')
def path(i,pts,half):
    q=[]
    for a,b in zip(pts,pts[1:]):
        m=max(1,round(math.dist(a,b)/3));q+=[[round(a[0]+(b[0]-a[0])*t/m,2),round(a[1]+(b[1]-a[1])*t/m,2)] for t in range(m)]
    q.append([round(v,2) for v in pts[-1]]);r=dict(tail,id=i,key=i,half=half,pts=q,y=[Y]*len(q),steps=[],note='garden path over the level ground');r.pop('own',0);r.pop('was',0);R.append(r)
ends={r['id']:max(zip(r['y'],map(tuple,r['pts'])),key=lambda t:-math.dist(t[1],(132,272)))[1] for r in R if r['id'].startswith('way-palace')}
m=(118,262);path('way-palatine-garden',[ends['way-palace-main'],(132,228),m,(106,296),ends['way-palace-circus']],1.6);path('way-palatine-garden-west',[ends['way-palace-north-west'],m],1.3)
save('roads',R);M=J('meta');M['version']='v3.3.3';M['counts']['roads']=len(R);save('meta',M);C=J('changes')
save('changes',dict(version='3.3.3',since='3.3.2',what=['The sunken court of the palace is filled: its ground is level at 26, open to walk on, no building','landmark palatine: open true, model none, one spot in the middle of the garden','two garden paths join the three paths that led to the palace doors'],houses='none changed',roads_new=['way-palatine-garden','way-palatine-garden-west'],before=C))
print('points raised',n,'of them not in the court',len(edge),edge[:8],ends)
