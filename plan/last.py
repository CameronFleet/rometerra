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
# 3. every way in has paving to a street
links=[]
def link(i,e,half=1.3):
    x,z=e['at'];f=e['facing'];p=(x+math.sin(f)*2,z+math.cos(f)*2)
    if any(math.hypot(a,b)<=2.5 and (round(p[0])+a,round(p[1])+b) in M.CELL for a in range(-2,3) for b in range(-2,3)): log[i+' '+e['id']]='on a street already';return
    for m,h in((2.2,2.2),(1.3,1.3)):
        got=M.route(p,lambda q:q in M.CELL,m,120,1)
        if got: break
    if not got: log[i+' '+e['id']]='NO WAY';return
    o=[[float(a),float(b)] for a,b in M.simple(got[1],m)];o[0]=[r2(p[0]),r2(p[1])];k='way-'+i+'-'+e['id'];to=sorted(M.CELL[got[1][-1]])[0]
    row=dict(id=k,key=k,cls='lane',half=h,pts=o,carts=False,steps=[],new=True,status='open',note=f'from the {i}, {e["id"]}, to {to}');M.yy(row);R[k]=row;M.put(row);links.append(k);log[i+' '+e['id']]=f'{sum(math.dist(a,b) for a,b in zip(o,o[1:])):.0f} m to {to}'
for i in('circus','ulpia','theatre','porticus'):
    for e in by[i]['entrances']:
        if i=='ulpia' and 'back' not in e['id']: continue
        link(i,e)
x,z=c['entrances'][0]['at'];f=c['entrances'][0]['facing'];s,k=math.sin(f),math.cos(f)
A.append(dict(id='circus-main-door',poly=[[r2(x+s*d+k*e),r2(z+k*d-s*e)] for d,e in((0,-3),(0,3),(8,3),(8,-3))],paved=True,note='clear before the main door, where a house stood'))
A=[a for a in A if not a['id'] in('theatre','porticus')]
for q in W['feet']:
    a,b=q['from'],q['to'];l=math.dist(a,b);n=((b[1]-a[1])/l*q['half'],-(b[0]-a[0])/l*q['half']);A.append(dict(id=q['id'],poly=[[r2(p[0]+g*n[0]),r2(p[1]+g*n[1])] for p,g in((a,1),(b,1),(b,-1),(a,-1))],paved=True,note='the foot of the steps: paved under the fountain, stalls and benches, up to the street'))
save('approaches',A)
# 4. Jupiter's rock stands 2.2 m further back beside the Asylum steps, so that it hides nobody on the turn
SH=(-1.87,1.17);rock=J('rock');q=next(r for r in rock if r['id']=='rock-capitoline-18');end=q['pts'][1];cutat=[-128,-40.6];q['pts'][1]=cutat
rock.append(dict(id='rock-capitoline-18b',pts=[[r2(cutat[0]+SH[0]),r2(cutat[1]+SH[1])],[r2(end[0]+SH[0]),r2(end[1]+SH[1])]],foot=3.9,top=26));save('rock',rock)
wl=J('retaining')
for w in wl:
    if w['id']=='wall-capitoline-38': w['pts'][0]=[r2(end[0]+SH[0]),r2(end[1]+SH[1])]
save('retaining',wl);n=0
for h in [M.h]+M.FINE:
    for j in range(h['rows']):
        for i in range(h['columns']):
            x=h['origin'][0]+i*h['step'];z=h['origin'][1]+j*h['step']
            if not(-152<x<-122 and -72<z<-36): continue
            a,b=x+127.05,z+48.1;al=-.53*a-.848*b;off=-.848*a+.53*b
            if -6<al<27.6 and 3<off<6.95:
                y=min(11.65,max(3.85,3.85+(al+5)/21.6*7.8));k=j*h['columns']+i
                if h['heights'][k]>y: h['heights'][k]=r2(y);n+=1
save('hills',M.h);save('hills-fine',M.FINE);print('rock: lowered',n,'points')
X['single']=W['single'];X['flanks']=[f for f in X['flanks'] if f['of'] not in GONE];save('dressing',X)
for r in R.values(): r.pop('was',0)
save('roads',list(R.values()));save('plots',P);save('landmarks',LM)
m=J('meta');m.update(version='v3.3',**{'from':'v3.2'});m['counts'].update(roads=len(R),plots=len(P))
m['changes']=['ways in as built: Circus Maximus, Basilica Ulpia, Theatre of Pompey, each with paving to a street','p6993 gives way before the main door of the Circus; its number stays unused','Jupiter’s rock set back 2.2 m beside the Asylum steps','the feet of the main stairs paved','a fig by the first wall of the Aventine steps'];save('meta',m)
save('changes',dict(houses_gone=GONE,roads_new=links,entrances={i:by[i]['entrances'] for i in('circus','ulpia','columncourt','theatre','porticus')},rock=['rock-capitoline-18 (shorter)','rock-capitoline-18b (new)'],walls=['wall-capitoline-38 (starts 2.2 m later)'],approaches=['circus-main-door']+[q['id'] for q in W['feet']],links=log))
for k,v in log.items(): print(k,'|',v)
print('plots',len(P),'roads',len(R))
