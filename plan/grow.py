# grow.py <folder, a copy of v3.1.1> <extras.json> <dressing.json>: adds houses, street temples and what hangs on walls; settles the ends that stop at nothing. No house moves.
import json,math,sys
sys.path.insert(0,__file__.rsplit('/',1)[0]);import mend as M
D=M.D;J=M.J;X=json.load(open(sys.argv[2]));W=json.load(open(sys.argv[3]));P=M.P;R=M.R;log=[]
GROVE=[('laurel',252.5,530),('plane',241.5,531.5),('laurel',234,518.5),('holmA',244.5,526),('willow',229.5,518),('laurel',239.5,521.5),('holmB',236.5,524.5),('laurel',250.5,521.5),('plane',253,517.5),('laurel',253.5,534.5)] # beside houses and ways, 6 m from the spring
def save(n,d): open(D+n+'.json','w').write(json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('},{','},\n{'))
gone={i for i in X['given']};P[:]=[p for p in P if p['id'] not in gone]
new=[{k:v for k,v in h.items() if k not in('by','type')} for h in X['houses']];P+=new
save('plots',P)
for o in X['houses']+X['shrines']: M.rect(o,.35)
# the hall behind the Pantheon has no model yet: a paved court with a few trees
N=next(l for l in M.L if l['id']=='neptune');A=J('approaches');w,d=N['w']/2,N['d']/2
A.append(dict(id='neptune-court',poly=[[N['x']-w,N['z']-d],[N['x']+w,N['z']-d],[N['x']+w,N['z']+d],[N['x']-w,N['z']+d]],paved=True,clear=None,note='until the hall has a model: a plain paved court with a few trees, no houses'));A[-1].pop('clear');save('approaches',A)
W['court']=[dict(kit='horti',piece=q,x=round(N['x']+a,2),y=N['floor'],z=round(N['z']+b,2),yaw=round(a*.7,2),scale=[1,1,1]) for q,a,b in [('laurel',-17,-6.5),('laurel',-6,-6.8),('laurel',6,-6.6),('laurel',17,-6.4),('plane',-13,4.5),('plane',13,4.2)]]
# the grove round the spring of the Camenae: trees to walk between, clear round the spring, open to the Appian Way and to the gate
W['grove']=[dict(kit='horti',piece=q,x=x,y=round(M.Y(x,z),2),z=z,yaw=round(x*.7%6.28,2),scale=[1,1,1]) for q,x,z in GROVE]
# the rock stair on the Aventine's west slope: nothing on its line
M.rect(dict(x=-353,z=586,w=5,d=30,yaw=math.atan2(28,6)),0)
# ends that stop at nothing
ARRIVES={'vicus-tuscus':'the open Forum','pons-approach-3':'the bridge','river-lane-1':'the river bank'}
KG=M.KG;KEEP=[(a,b) for a,b,_ in M.T[:M.NMOVED]]
def inner(p):
    c=False;q=KG['servian']
    for a,b in zip(q,q[1:]+q[:1]):
        if (a[1]>p[1])!=(b[1]>p[1]) and p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]: c=not c
    return c or any(math.dist(p,s)<45 for s in KEEP)
met=lambda rid,u,k:any(M.CELL.get((round(u[0])+i,round(u[1])+j),set())-{rid} for i in range(-k,k+1) for j in range(-k,k+1) if math.hypot(i,j)<=k)
DO=[(p['x']+math.sin(p['yaw'])*p['d']/2,p['z']+math.cos(p['yaw'])*p['d']/2) for p in P+[s for s in X['shrines']]]
done={};alleys=[]
def settle(e):
    rid=e['id'];r=R.get(rid)
    if not r: return
    i=0 if math.dist(r['pts'][0],e['at'])<math.dist(r['pts'][-1],e['at']) else -1;p=r['pts'][i]
    if rid in ARRIVES: done[rid]='arrives at '+ARRIVES[rid];return
    if not M.isdead(rid,p,r['half']): done[rid]='meets a street now';return
    if min(math.dist(p,q) for q in DO)<=8: done[rid]='ends at a new door';return
    got=None
    if inner(p):
        for m,half,soft,far in[(2.2,2.2,0,45),(1.3,1.3,0,60),(1.3,1.3,1,75)]:
            got=M.route(p,lambda u:bool(M.CELL.get(u,set())-{rid}),m,far,soft)
            if got: break
    if got:
        o=[list(map(float,q)) for q in M.simple(got[1],m)[1:]];to=sorted(M.CELL[got[1][-1]]-{rid})[0]
        if not o: return
        if half==2.2 and 1.9<r['half']<=2.4 and not r['carts']: M.unput(rid);r['pts']=r['pts']+o if i else o[::-1]+r['pts'];M.yy(r);M.put(r)
        else:
            k='alley-'+str(1+max(int(q[6:]) for q in R if q.startswith('alley-')));row=dict(id=k,key=k,cls='lane',half=half,pts=[p]+o,carts=False,steps=[],new=True,status='open',note=f'joins {rid} to {to}');M.yy(row);R[k]=row;M.put(row);alleys.append(k)
        done[rid]='led on to '+to;return
    # back to the last door, or the last street it meets
    q=M.dense(r);q=q if i else q[::-1];n=len(q)
    k=n-1
    while k>0 and not met(rid,q[k],1) and min(math.dist(q[k],v) for v in DO)>6: k-=1
    if not rid.startswith(('lane-','clivus-scauri')): done[rid]='left: a main street, at '+str([round(v) for v in p]);return
    if k<5:
        if any(v['street']==rid for v in P): done[rid]='left: short, with a door on it';return
        M.unput(rid);del R[rid];done[rid]='taken out: no door and no way on';return
    if k<n-2: M.unput(rid);r['pts']=M.cut(r,0,k) if i else M.cut(r,n-1-k,n+5);M.yy(r);M.put(r);done[rid]='cut back to the last door or street'
    else: done[rid]='left at '+str([round(v) for v in p])
    # a second look at what the cut left behind
for e in [e for e in J('mended')['ends'] if e['door']>8]: settle(e)
r=R['lane-via-aurelia-nova-5b2-277'];M.unput(r['id']);r['pts']=[p for p in r['pts'] if p[0]>-908];M.yy(r);M.put(r);done[r['id']]='ends before the tower of the city wall'
for r in R.values(): r.pop('was',0)
save('roads',list(R.values()))
G=M.G;ins=lambda p,x,z:sum((a[1]>z)!=(b[1]>z) and x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0] for a,b in zip(p,p[1:]+p[:1]))%2
save('planting',[g for g in G if not(g['id'].startswith('yard') and any(ins(g['poly'],*v) for k in alleys for v in M.dense(R[k])))])
# nothing solid hangs into a street that is new since the hangings were worked out; flanks of houses given up go
cl=lambda q:min((M.near(q['x'],q['z'],a,b)-r['half'] for r in R.values() if min(math.dist(v,(q['x'],q['z'])) for v in r['pts'])<60 for a,b in zip(r['pts'],r['pts'][1:])),default=99)
W['flanks']=[f for f in W['flanks'] if f['of'] not in gone and not(f['piece']=='flankstore' and cl(f)<.6)]
save('dressing',W);save('shrines',X['shrines'])
for k,v in done.items(): print(k,'|',v)
n=J('mended');n['settled']=done;n['alleys']+=alleys;n['changed']={k:v for k,v in n['changed'].items() if k in R};n['ends']=[e for e in n['ends'] if e['id'] in R and (e['door']<=8 or done.get(e['id'],'').startswith(('left','arrives')))];save('mended',n)
m=J('meta');m.update(version='v3.2',**{'from':'v3.1.1'});m['counts'].update(roads=len(R),plots=len(P));m['changes']=[f'{len(new)} houses by the stairs of four hills, {new[0]["id"]} to {new[-1]["id"]}',f'{len(X["shrines"])} small street temples and crossroads shrines; '+', '.join(sorted(gone))+' give up their places and their numbers stay unused','hangings on blank side walls and washing lines (dressing.json)','streets that stopped at nothing led on, cut back or taken out (mended.json, settled)','a paved court with trees where the hall behind the Pantheon will stand'];save('meta',m)
save('changes',dict(houses_new=[{k:p[k] for k in('id','x','z','yaw','w','d','y','model','trade','street')} for p in new],houses_gone=sorted(gone),shrines_new=[{k:s[k] for k in('id','piece','god','x','z','yaw','w','d','y','street')} for s in X['shrines']],roads={k:v for k,v in done.items() if not v.startswith(('left','arrives'))},alleys_new=alleys))
print('plots',len(P),'roads',len(R),'flanks',len(W['flanks']),'washing',len(W['washing']))
