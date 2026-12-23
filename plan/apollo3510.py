# apollo3510.py <v3.5.10 folder, a copy of v3.5.9>: only the lot of the Temple of Apollo Medicus, beside the Theatre of Marcellus. Sources: en/it.wikipedia Temple of Apollo Sosianus
import json,math,sys
s=open('fitlot.py').read().replace("V='v3.5.6/'","V=sys.argv[1]+'/'").replace("__name__=='__main__'","False");exec(s)
D=sys.argv[1]+'/'
def save(n,o): json.dump(o,open(D+n+'.json','w'),ensure_ascii=False,separators=(',',':'))
r2=lambda v:round(v,2);T=dict(x=-300,z=25,yaw=-.4189);S,C=math.sin(T['yaw']),math.cos(T['yaw']);A=lambda u,v:(T['x']+u*C+v*S,T['z']-u*S+v*C) # axes of the theatre
L=J('landmarks');P=J('plots');R=J('roads');HI=J('hills');HF=J('hills-fine');W=J('retaining');G=J('planting');AP=J('approaches')
x,z=A(22.4,-64);o=dict(id='apollo',name='Temple of Apollo Medicus',x=r2(x),z=r2(z),yaw=T['yaw'],w=14,d=24,h=14,hBasis='rough',floor=0,walkin=None,model='block',status='firm',source=['https://en.wikipedia.org/wiki/Temple_of_Apollo_Sosianus','https://it.wikipedia.org/wiki/Tempio_di_Apollo_Sosiano'],sourcesOpened=True,note='just north of the theatre, as in reality; the size is ours. The old temple of 431 BC with its steps in front: they went only when the theatre was built. The real front looked almost due south; ours looks south-south-west, square to the street and the theatre')
W_=lambda u,v:[r2(o['x']+u*C+v*S),r2(o['z']-u*S+v*C)]
o['entrances']=[dict(id='front',at=W_(0,12),facing=o['yaw'],basis='likely')]
spot,teach=W_(0,14.3),W_(3.6,14.2);old=Y
top=lambda u,v:Y(*W_(u,v))
# ground: level under the lot, a wall where the hill is cut
B=[(7.9,-1),(7.9,-12.9),(-7.9,-12.9)] # east side going back, then the back going west
walls=[]
cut=[(7.9,1),(7.9,-4),(7.9,-9),(7.9,-12.9),(3,-12.9),(-2,-12.9),(-5.5,-12.9)]
for i,(a,b) in enumerate(zip(cut,cut[1:])):
    dx,dz=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dz);n=(-dz/l,dx/l) if False else ((1,0) if a[0]==b[0] else (0,-1))
    ta,tb=[max(.4,round(top(q[0]+n[0]*1.2,q[1]+n[1]*1.2)+.1,2)) for q in(a,b)]
    walls.append(dict(id='wall-apollo-%d'%(i+1),pts=[W_(*b),W_(*a)],foot=[0,0],top=[tb,ta],thick=1,level='apollo',features=[]))
n=0
for h in [HI]+[f for f in HF if f['hill']=='Capitoline']:
    g=h['heights'];st=h['step']
    for j in range(int((o['z']-22-h['origin'][1])/st),int((o['z']+22-h['origin'][1])/st)):
        for i in range(int((o['x']-22-h['origin'][0])/st),int((o['x']+22-h['origin'][0])/st)):
            px,pz=h['origin'][0]+i*st,h['origin'][1]+j*st;a,b=px-o['x'],pz-o['z'];u,v=a*C-b*S,a*S+b*C;k=j*h['columns']+i
            if abs(u)<=7.9 and -12.9<=v<=14 and g[k]!=0: g[k]=0;n+=1
print('ground cells cut',n,'walls',[(w['id'],w['top']) for w in walls]);W+=walls
e=[W_(*q) for q in((-8.8,-13.8),(8.8,-13.8),(8.8,12.5),(-8.8,12.5))]
for q in G:
    if q['id']=='steep-1': q['holes'].append(e)
AP.append(dict(id='apollo',poly=[W_(*q) for q in((-7.5,12),(7.5,12),(7.5,16.6),(-7.5,16.6))],paved=True,clear=dict(half=3,**{'from':W_(0,12),'to':W_(0,16.6)}),note='forecourt at the foot of the steps, open to vicus-pallacinae'))
gone=[p['id'] for p in P if min(out(o,*c) for c in edge(p,12))<1 or min(out(p,*c) for c in edge(o,20))<1 or out(p,*spot)<1.5 or out(p,*teach)<1.5];P2=[p for p in P if p['id'] not in gone];print('houses removed',gone)
QP_=J('quest-places');QP_['places'].append(dict(id='apollo-medicus',where='at the foot of the steps of the Temple of Apollo Medicus',r=4,at=spot,y=0,basis='ours',was=[-264,5]))
L.append(o);save('landmarks',L);save('plots',P2);save('hills',HI);save('hills-fine',HF);save('retaining',W);save('planting',G);save('approaches',AP);save('quest-places',QP_)
save('blind-sides',[b for b in J('blind-sides') if b['plot'] not in gone]);dr=J('dressing')
def drop(q): return [drop(i) for i in q if not(isinstance(i,dict) and any(i.get(k) in gone for k in('plot','id','house','of')))] if isinstance(q,list) else {k:drop(v) for k,v in q.items()} if isinstance(q,dict) else q
save('dressing',drop(dr));print('house still named in dressing',[g for g in gone if '"%s"'%g in json.dumps(drop(dr))])
M=J('meta');M['version']='v3.5.10';M['before']='v3.5.9';M['counts'].update(plots=len(P2),landmarks=len(L));save('meta',M)
block=dict(about='everything that belongs to the Temple of Apollo Medicus; can be taken over on its own',lot={k:o[k] for k in('id','name','x','z','yaw','w','d','h','floor','entrances')},spots={'place:apollo-medicus':dict(old=[-264,5],new=spot),'teacher:apollo-medicus':dict(old=[-267,3],new=teach)},houses=dict(moved=[],removed=gone),streets='none changed; the forecourt opens on vicus-pallacinae',paving=[AP[-1]],walls_new=walls,planting='one hole in steep-1 round the lot',ground='level 0 under the lot and the forecourt; heights in hills.json and in the Capitoline of hills-fine.json, within 22 m of the middle')
save('changes',dict(version='3.5.10',since='3.5.9',apollo=block,what=['Temple of Apollo Medicus (apollo) beside the Theatre of Marcellus, with its forecourt and the quest spot apollo-medicus at the foot of its steps'],removed=dict(houses=gone),before=J('changes')))
# checks
Q=edge(o,30);print('lot',o['x'],o['z'],'spot',spot,'teacher',teach)
print('streets',sorted((round(min(near(*p,a,b) for p in Q for a,b in zip(r['pts'],r['pts'][1:]))-r['half'],1),r['id']) for r in R)[:3],'spot to street',round(min(near(*spot,a,b)-r['half'] for r in R for a,b in zip(r['pts'],r['pts'][1:])),1))
print('lots',sorted((round(min(out(l,*q) for q in Q),1),l['id']) for l in L+P2+J('shrines')+J('latrines') if l is not o and l.get('w') and math.dist((l['x'],l['z']),(o['x'],o['z']))<90)[:4]);print('walls',sorted((round(min(near(*q,a,b) for q in Q for a,b in zip(w['pts'],w['pts'][1:])),1),w['id']) for w in W+J('rock'))[:8])
