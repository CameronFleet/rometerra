# dress353.py <folder>: things on the blank side walls of new, moved and passed-over houses, by the rules of dress.mjs; pieces left behind by moved houses or shut in by a neighbour go.
import sys
src=open('rest34.py').read();a=src.index('import json');b=src.index('# --- 1. cuts')
exec(src[a:b],globals())
FL=dict(flankvine=(1.3,0),flanknotice=(9,0),flankwindows=(9,0),flankstore=(1.3,1));AT={'vicus/plain':(6.06,-.5),'vicus/plainb':(6.06,-.5),'vicus/stair':(6.06,-.5),'vicus/plain3':(6.06,-.5),'vicus/end':(6.06,-.5),'vicus/corner':(6.06,-.5),'taberna/fish':(4.51,-.65),'taberna/herbs':(4.51,-.65),'taberna/books':(4.51,-.65),'thermopolium/row':(4.51,-.65),'insula/row':(6.01,-.5),'fullonica/row':(4.51,1.15),'bakery/row':(4.51,1.2)}
NOT={'fullonica/row':('flankvine','flanknotice'),'bakery/row':('flankvine',)};ORD=['flankvine','flankwindows','flankstore','flanknotice','flankwindows'];BP={p['id']:p for p in P}
g=collections.defaultdict(list)
for p in P: g[int(p['x']//30),int(p['z']//30)].append(p)
hood=lambda x,z:[o for i in(-1,0,1) for j in(-1,0,1) for o in g[int(x//30)+i,int(z//30)+j]]
sg=collections.defaultdict(list)
for r in R:
    for p,s in zip(r['pts'],r['pts'][1:]):
        for i in range(int((min(p[0],s[0])-18)//30),int((max(p[0],s[0])+18)//30)+1):
            for j in range(int((min(p[1],s[1])-18)//30),int((max(p[1],s[1])+18)//30)+1): sg[i,j].append((p,s,r['half']))
way=lambda x,z:min([near(x,z,p,s)-h for p,s,h in sg[int(x//30),int(z//30)]] or [99])
inb=lambda h,x,z,m=.2:(lambda c,s,a,b:abs(a*c-b*s)<h['w']/2+m and abs(a*s+b*c)<h['d']/2+m)(math.cos(h['yaw']),math.sin(h['yaw']),x-h['x'],z-h['z'])
LB=[o for o in L+AR if o.get('w') and not o.get('open')];W2=[cor(wl(w),.1) for w in RW+RK]
def spots(p,e): return [loc(p,e*(p['w']/2+1.6),k*p['d']) for k in(-.35,0,.35)]
def shut(p,e): return any(inb(o,*s) for s in spots(p,e) for o in hood(p['x'],p['z'])+[o for o in LB if abs(o['x']-p['x'])<300] if o is not p)
CH=J('changes');MV=set()
while CH and CH.get('version')!='3.5': MV|={m['id'] for m in CH.get('houses_moved',[])};CH=CH.get('before')
F0=DR['flanks'];keep=[];gone=collections.Counter()
for f in F0:
    p=BP.get(f['of'])
    if not p: gone['house gone']+=1;continue
    e=f['scale'][0]
    if p['id'] in MV: gone['house moved '+p['id']]+=1;continue
    if shut(p,e): gone['shut in by a house']+=1;continue
    keep.append(f)
have={(f['of'],f['scale'][0]) for f in keep};why=collections.Counter();new=[]
blind={(b['plot'],1 if b['side']=='right' else -1) for b in BS};old={p['id'] for p in json.load(open('v3.4/plots.json'))}
want=[(BP[i],e) for i,e in blind if i in BP]+[(p,e) for p in P if p['id'] not in old or p['id'] in MV for e in(1,-1)]
seen=set()
for p,e in sorted(want,key=lambda q:(q[0]['id'],q[1])):
    if (p['id'],e) in have or (p['id'],e) in seen: continue
    seen.add((p['id'],e));tag='listed' if (p['id'],e) in blind else 'new house'
    def no(t): why[tag,t if t!='model' else 'model '+p['model']]+=1;(p['id']=='p2127' and print('p2127',e,t))
    if p['model'] not in AT: no('model');continue
    at=AT[p['model']]
    if shut(p,e): no('a neighbour stands against it');continue
    c=loc(p,e*(p['w']/2+1.2),at[1]);d=way(*c)
    if d>16: no('no street within 16 m');continue
    y=max(Y(p['x'],p['z']),Y(*loc(p,0,p['d']/2)));gs=[Y(*s) for s in spots(p,e)]
    up=max(0,max(gs)-y-.35);HI=12 if p['model']=='insula/row' else 6.5
    if up and (up>2 or p['model']=='fullonica/row'): no('the ground rises too far up the wall');continue
    if any(inp(q,*s) for s in spots(p,e) for q in W2): no('a terrace wall in front');continue
    used={f['piece'] for f in keep+new if math.dist((f['x'],f['z']),c)<30};k=abs(round(p['x']*3+p['z']*5))%4
    may=[f for f in ORD[k:]+ORD[:k] if y-min(gs)<=FL[f][0] and f not in NOT.get(p['model'],()) and (not FL[f][1] or d>1.6) and (not up or f in('flanknotice','flankwindows') and up+dict(flanknotice=4.7,flankwindows=6)[f]<=HI)]
    y+=up
    if not may: no('nothing fits');continue
    f=next((f for f in may if f not in used),may[0]);x,z=loc(p,e*at[0],at[1]);new.append(dict(kit='vicus',piece=f,x=x,y=r2(y),z=z,yaw=p['yaw'],scale=[e,1,1],of=p['id'],group='inner' if math.hypot(p['x'],p['z'])<700 else 'outer'));why[tag,'hung'+(' above rising ground' if up else '')]+=1
    if p['id']=='p2127': print('p2127',e,f)
DR['flanks']=keep+new
wa=[w for w in DR['washing'] if not any(inb(o,w['x']+t*math.cos(w['yaw']),w['z']-t*math.sin(w['yaw']),-.3) for t in(-1.5,0,1.5) for o in hood(w['x'],w['z']))];print('washing',len(DR['washing']),'->',len(wa));DR['washing']=wa
BS=[b for b in BS if b['plot'] in BP and math.dist(b['at'],(BP[b['plot']]['x'],BP[b['plot']]['z']))<9.5];save('dressing',DR) if False else open(D+'dressing.json','w').write(json.dumps(DR,ensure_ascii=False,separators=(',',':')).replace('},{','},\n{'));save('blind-sides',BS)
print('taken away',dict(gone));print('flanks',len(F0),'->',len(DR['flanks']));[print(k,v) for k,v in sorted(why.items())]
