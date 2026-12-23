# janusarch3512.py <v3.5.12 folder, a copy of v3.5.11>: only the four-way arch of Janus (mark48): a square lot, the lane straight through it, one house less behind it
import json,math,sys
s=open('fitlot.py').read().replace("V='v3.5.6/'","V=sys.argv[1]+'/'").replace("__name__=='__main__'","False");exec(s)
D=sys.argv[1]+'/'
def save(n,o): json.dump(o,open(D+n+'.json','w'),ensure_ascii=False,separators=(',',':'))
r2=lambda v:round(v,2);L=J('landmarks');R=J('roads');P=J('plots');GONE=['p2540'];o=next(l for l in L if l['id']=='mark48');was={k:o[k] for k in('x','z','yaw','w','d')}
o.update(x=-126.93,z=187.13,w=11.6,d=11.6,wBasis='its maker',note='square, open on four sides; lane-vicus-tuscus-5a1-5 runs through its middle');S,C=math.sin(o['yaw']),math.cos(o['yaw']);W=lambda u,v:[r2(o['x']+u*C+v*S),r2(o['z']-u*S+v*C)]
r=next(q for q in R if q['id']==o['over']);old=json.loads(json.dumps(r['pts']));i=min(range(len(old)),key=lambda k:math.dist(old[k],W(0,2.8)));a,b=old[i],old[i+1];l=math.dist(a,b);join=[r2(a[0]+(b[0]-a[0])*13/l),r2(a[1]+(b[1]-a[1])*13/l)]
r['pts'][i:i+1]=[W(0,8.6),join]
if 'y' in r: r['y'][i:i+1]=[r['y'][i],r['y'][i]]
P2=[p for p in P if p['id'] not in GONE]
n=next(p for p in P2 if p['id']=='p2541');g=next(p for p in P if p['id']=='p2540');dx,dz=g['x']-n['x'],g['z']-n['z'];side='right' if dx*math.cos(n['yaw'])-dz*math.sin(n['yaw'])>0 else 'left';print('p2541 stands free on its',side,'before',n['touches']);n['touches']=[t for t in n['touches'] if t!=side]
BS=[b for b in J('blind-sides') if b['plot'] not in GONE];e=1 if side=='right' else -1
BS.append(dict(plot=n['id'],model=n['model'],side=side,at=[r2(n['x']+math.cos(n['yaw'])*e*n['w']/2),r2(n['z']-math.sin(n['yaw'])*e*n['w']/2)],y=n['y'],facing=round(n['yaw']+e*math.pi/2,3),deep=9,high=6.7,sees=o['over'],first=True));save('blind-sides',BS)
def drop(q): return [drop(i) for i in q if not(isinstance(i,dict) and any(i.get(k) in GONE for k in('plot','id','house','of')))] if isinstance(q,list) else {k:drop(v) for k,v in q.items()} if isinstance(q,dict) else q
save('dressing',drop(J('dressing')));save('landmarks',L);save('roads',R);save('plots',P2);M=J('meta');M['version']='v3.5.12';M['before']='v3.5.11';M['counts']['plots']=len(P2);save('meta',M)
block=dict(about='the four-way arch of Janus; can be taken over on its own',lot={k:o[k] for k in('id','name','x','z','yaw','w','d','h','floor','opening','over')},was=was,houses=dict(moved=[],removed=GONE,changed=[dict(id='p2541',touches=n['touches'],why='its %s side stands free now'%side)]),streets_changed=[dict(id=r['id'],half=r['half'],pts=r['pts'],y=r.get('y'),was=old)])
save('changes',dict(version='3.5.12',since='3.5.11',arch_of_janus=block,what=['Four-way arch of Janus (mark48) on a square lot, its lane straight through the middle','house p2540 behind it removed'],removed=dict(houses=GONE),before=J('changes')))
Q=edge(o,24);op=o['opening']/2;seg=list(zip(r['pts'],r['pts'][1:]));pier=[W(su*(op+(o['w']/2-op)*a/8),sv*(op+(o['d']/2-op)*b/8)) for su in(1,-1) for sv in(1,-1) for a in range(9) for b in range(9)]
print('lane to the piers %.2f'%(min(near(*p,a,b) for p in pier for a,b in seg)-r['half']),'| via-aurelia to the lot %.1f'%min(near(*p,a,b)-q['half'] for p in Q for q in R if q['id']=='via-aurelia' for a,b in zip(q['pts'],q['pts'][1:])))
print('lane to lots',sorted((round(min(near(*p,a,b) for p in edge(l,20) for a,b in seg)-r['half'],2),l['id']) for l in P2+L if l.get('w') and l is not o and math.dist((l['x'],l['z']),join)<130 and not l.get('open'))[:4]);print('arch to lots',sorted((round(min(min(out(l,*q) for q in Q),min(out(o,*q) for q in edge(l,20))),1),l['id']) for l in P2+L if l.get('w') and l is not o and math.dist((l['x'],l['z']),(o['x'],o['z']))<60)[:4])
