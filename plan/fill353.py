# fill353.py <folder, a copy of v3.5.1>: v3.5.3, instead of the withdrawn v3.5.2. Keeps clear of the river, the bridges, the city walls and their gates; mends what already stood in water or on a street.
# Houses and shops on the bare stretches of the main streets; what stays open gets a reason in open-ground.json.
import sys
src=open('rest34.py').read();a=src.index('import json');b=src.index('# --- 1. cuts');c=src.index('# --- 6. houses: helpers');d=src.index('def wallrow')
exec(src[a:b]+src[c:d],globals())
WA=json.load(open('river-and-walls.json'));lnd=lambda x,z,l:min(near(x,z,a,b) for a,b in zip(l,l[1:]))
def far(o): # the plan's own distances: river, island, both walls, gates
    x,z=o['x'],o['z'];r=math.hypot(o['w'],o['d'])/2
    return lnd(x,z,WA['river'])>=30+r and math.dist((x,z),WA['island'])>=60 and all(lnd(x,z,l)>=8+r for l in WA['walls']) and lnd(x,z,WA['servian'])>=2+r and all(math.dist((x,z),g[:2])>=22 for g in WA['gates'])
ok0=ok
def ok(o,ob,sg,flat=.5): return far(o) and ok0(o,ob,sg,flat)
BR=[dict(id='bridge-%d'%i,x=b['x'],z=b['z'],angle=round(b['angle'],4),dx=round(b['dx'],5),dz=round(b['dz'],5),length=b['length'],half=5.5) for i,b in enumerate(WA['decks'])]
def ondeck(x,z,m=0): return any(abs((x-b['x'])*b['dx']+(z-b['z'])*b['dz'])<b['length']/2+m and abs((z-b['z'])*b['dx']-(x-b['x'])*b['dz'])<b['half']+m for b in BR)
# 0. paved square round the Arch of Constantine, and the two lane ends
P0={p['id'] for p in P};SQN=[('square-constantine-1',[[237,72],[299,72],[277,127],[237,127]]),('square-constantine-2',[[243.5,127],[277,127],[279,133],[243.5,133]]),('square-constantine-3',[[267,133],[279,133],[300,163],[271,158]])];SQ.append([[243.5,127],[277,127],[300,168],[243.5,168]]) # the bank beside the climbing street stays earth and grass, without houses
for n,q in SQN:
    AP.append(dict(id=n,poly=q,paved=True,note='the open square under the three passages of the arch, up to the paving of the Colosseum'));SQ.append(q);print(n,'houses in it',[p['id'] for p in P if hit(cor(p,-.02),q)])
r=RR['lane-clivus-publicius-2b4-404'];r['pts']=[[34,523],[39.3,517],[43.3,512],[42.9,503],[46.8,494.15]];r['y']=[0]*5;r['half']=2
p=next(p for p in P if p['id']=='p2539');MOVED=[dict(id='p2539',old=[p['x'],p['z'],p['yaw']],new=[-44.49,297.7,p['yaw']],why='stood 0.4 m in the lane beside it')];p.update(x=-44.49,z=297.7)
MK=[cor(m,.6) for m in LL['marks'] if m.get('w') and not m.get('piers')]+[cor(dict(m,d=m['d']+9),.6) for m in LL['marks'] if m.get('w') and m.get('piers')];DC+=MK # small monuments the game draws by itself
GP=[(q['x'],q['z']) for q in json.load(open('game-places.json'))];QP+=[(x,z,1.5) for x,z in GP] # every place the game uses: quests, shrines, quays
# 0b. what stood in the river, on a bridge or on a street
def clash(o): # square metres on a street, as the landing check counts them
    m=0
    for i in range(24):
        for j in range(24):
            x,z=loc(o,((i+.5)/24-.5)*o['w'],((j+.5)/24-.5)*o['d'])
            if any(near(x,z,a,b)<h-.25 for _,a,b,h in SGC): m+=1
    return m*o['w']*o['d']/576
def shiftout(o,ob0,reach,flat=.6): # the least move that puts it on free ground
    global SGC
    for k in range(1,int(reach/.25)+1):
        for t in range(24):
            q=dict(o,x=r2(o['x']+k*.25*math.cos(t*math.pi/12)),z=r2(o['z']+k*.25*math.sin(t*math.pi/12)))
            if not far(q) or ondeck(q['x'],q['z'],7): continue
            if ok(q,[c for c in things(o,reach+30) if c not in ob0],segs(q['x'],q['z'],45),flat): return q
r=RR['clodia-lane'];n=len(r['pts'])
for i,p in enumerate(r['pts']):
    if i>=5: r['pts'][i]=[r2(p[0]-.866*1.1),r2(p[1]-.5*1.1)]
OLDMK=['mark118','mark88','mark113','mark71'];MKALL=DC;DC=[c for c in DC if not any(c==cor(m,.6) for m in LL['marks'] if m.get('w') and m['id'] in OLDMK)]
for i in('p1738','p1739','p6441','p6991','p6969','p7334','p6889','p6888','p6651','p2257','p6003','p7021','p6308','p4600'):
    p=next(p for p in P if p['id']==i);P.remove(p);q=None
    for fl in(.6,1.8,3.5):
        q=shiftout(p,[],24,fl)
        if q: break
    P.append(p)
    if not q: print('no room',i);continue
    print('moved',i,r2(math.dist((p['x'],p['z']),(q['x'],q['z']))),'m');MOVED.append(dict(id=i,old=[p['x'],p['z'],p['yaw']],new=[q['x'],q['z'],p['yaw']],why='stood on a street or a bridge'));p.update(x=q['x'],z=q['z'],y=r2(Y(q['x'],q['z'])))
SM=[]
for i in OLDMK:
    m=B[i];L.remove(m);src_=dict(m);was=m.get('was')
    if i=='mark118': src_.update(x=was[0],z=was[1])
    q=None
    for fl in(.6,1.8,3.5):
        q=shiftout(src_,[],60,fl)
        if q: break
    L.append(m)
    if not q: print('no room',i);continue
    print('monument',i,r2(math.dist((m['x'],m['z']),(q['x'],q['z']))),'m to',q['x'],q['z']);SM.append(dict(id=i,name=m['name'],old=[m['x'],m['z']],new=[q['x'],q['z']],why='stood in the river' if i=='mark118' else 'stood on a street'));m.update(x=q['x'],z=q['z'],floor=r2(Y(q['x'],q['z'])),note='a small monument with ground of its own; %d m from its old spot, on free ground'%math.dist(was[:2],(q['x'],q['z'])))
DC=[c for c in MKALL if not any(c==cor(m,.6) for m in LL['marks'] if m.get('w') and m['id'] in OLDMK)]+[cor(B[i],.3) for i in OLDMK]
for lst,i in((SH,'temple-fortuna-palatine'),(LA,'latrine-10')):
    m=next(q for q in lst if q.get('id')==i);lst.remove(m);o=dict(m,w=m.get('w',3),d=m.get('d',3),yaw=m.get('yaw',0));q=None
    for fl in(.6,1.8,3.5):
        q=shiftout(o,[],70,fl)
        if q: break
    lst.append(m)
    if not q: print('no room',i);continue
    print(i,r2(math.dist((m['x'],m['z']),(q['x'],q['z']))),'m to',q['x'],q['z']);SM.append(dict(id=i,old=[m['x'],m['z']],new=[q['x'],q['z']],why='stood in the river' if 'latrine' in i else 'stood on a street'));m.update(x=q['x'],z=q['z'],**({'y':r2(Y(q['x'],q['z']))} if 'y' in m else {}))
num=itertools.count(7600) # numbers used in the withdrawn v3.5.2 are never used again
OPEN=[cor(l) for l in J('lots') if l.get('open')]
SI=[s for s in J('sights') if not s.get('above')];HQ=[p for p in P if p.get('keep')];N0=len(P)
STREETS=[r for r in R if not r.get('steps') and r['cls'] in('street','artery','via')]
G2=collections.defaultdict(list)
for q in R:
    for p,s in zip(q['pts'],q['pts'][1:]):
        for i in range(int(min(p[0],s[0])//30)-1,int(max(p[0],s[0])//30)+2):
            for j in range(int(min(p[1],s[1])//30)-1,int(max(p[1],s[1])//30)+2): G2[i,j].append((q['key'],p,s,q['half']))
def cells(): 
    c=collections.defaultdict(list)
    for o in P: c[int(o['x']//30),int(o['z']//30)].append(o)
    return c
CE=cells();BIG=[o for o in L+AR if o.get('w')]
inb=lambda h,x,z,m:(lambda c,s,a,b:abs(a*c-b*s)<h['w']/2+m and abs(a*s+b*c)<h['d']/2+m)(math.cos(h['yaw']),math.sin(h['yaw']),x-h['x'],z-h['z'])
def built(x,z): i,j=int(x//30),int(z//30);return any(inb(h,x,z,1) for a in(-1,0,1) for b in(-1,0,1) for h in CE[i+a,j+b]) or any(inb(o,x,z,6) for o in BIG)
def other(x,z,k): return any(q!=k and near(x,z,p,s)<h+1 for q,p,s,h in G2[int(x//30),int(z//30)])
def runs(mn=16): # same walk as the street builder's count, with the kerb line kept
    out=[]
    for r in STREETS:
        for sg in(1,-1):
            run=[]
            def end():
                if len(run)*2>=mn: out.append((r,sg,list(run)))
                run.clear()
            for a,b in zip(r['pts'],r['pts'][1:]):
                l=math.dist(a,b)
                if l<.01: continue
                dx,dz=(b[0]-a[0])/l,(b[1]-a[1])/l;s=1
                while s<l or (l<2 and s==1):
                    x,z=a[0]+dx*min(s,l),a[1]+dz*min(s,l);s+=2
                    if math.hypot(x-50,z-50)>800: end();continue
                    nx,nz=-dz*sg,dx*sg;hit_=any(built(x+nx*(r['half']+o),z+nz*(r['half']+o)) or other(x+nx*(r['half']+o),z+nz*(r['half']+o),r['key']) for o in(1,4,7,10,13))
                    if hit_: end()
                    else: (end() if ondeck(x,z,1) or lnd(x,z,WA['river'])<30 else run.append((x,z,nx,nz)))
            end()
    return out
def sight(o):
    if any(hit(cor(o),q) for q in OPEN): return 'open lot'
    for s in SI:
        f,t=s['from'],s['to']
        if any(near(*v,f,t)<s['wide']/2 for v in border(o)): return s['id']
MIX=[('vicus/plain','INSVLA',12.1,12),('taberna/herbs','HERBAE',9.1,11.5),('vicus/plainb','INSVLA',12.1,12),('thermopolium/row','CAUPONA',9.1,11.5),('insula/low','INSVLA',14,12),('bakery/row','PANIS',9.1,12),('taberna/fish','PISCES',9.1,11.5),('insula/row','INSVLA',12.1,12),('vicus/stair','INSVLA',12.1,12),('fullonica/row','INSVLA',9.2,11.5)]
LOW=[('taberna/herbs','HERBAE',9.1,11.5),('insula/cottage','INSVLA',10,9)]
cyc=itertools.cycle(MIX);FLAT=.6
def box(pt,r,m,off): x,z,nx,nz=pt;t=r['half']+off+m[3]/2;return dict(x=x+nx*t,z=z+nz*t,w=m[2],d=m[3],yaw=math.atan2(-nx,-nz))
def try_(pt,r,m,off):
    o=box(pt,r,m,off);return o if ok(o,things(o,30),segs(o['x'],o['z'],45),FLAT) and Y(o['x'],o['z'])>-.4 and not sight(o) else None
start=runs();print('gaps of 16 m or more before',len(start),sum(len(g[2])*2 for g in start),'m')
filled=collections.Counter()
for FLAT in(.6,1.8):
  for r,sg,run in (start if FLAT<1 else runs(8)):
    for off in(.35,1.5,3,5,7): # against the kerb first, further back only where that does not go
        for pt in run:
            m=next(cyc)
            for mm in[m]+LOW:
                o=try_(pt,r,mm,off)
                if o: add(o,mm[0],mm[1],r['id']);CE=cells();filled[r['id']]+=1;break
left=runs();print('after',len(left),sum(len(g[2])*2 for g in left),'m; new houses',len(NEW),dict(filled))
# what is left: why
def why(pt,r):
    if lnd(pt[0],pt[1],WA['river'])<60 and not far(box(pt,r,LOW[1],.35)): return 'river bank'
    if not far(box(pt,r,LOW[1],.35)): return 'city wall or gate'
    if r['id']=='via-sacra' and 0<pt[0]<45 and -15<pt[1]<30: return 'the open square of the Forum'
    m=LOW[1];o=box(pt,r,m,.35);b=border(o);ys=[Y(*v) for v in b]
    if min(ys)<-.4: return 'river bank'
    if any(math.hypot(o['x']-a,o['z']-c)<q+7.5 for a,c,q in QP): return 'quest or work place'
    if any(inp(a,*v) for a in SQ for v in b): return 'square or paved approach'
    if sight(o): return 'view kept clear'
    if any(hit(cor(o),t) for t in MK): return 'something small stands there'
    if any(hit(cor(o),t) for t in DC): return 'before a door'
    if max(ys)-min(ys)>=FLAT: return 'slope'
    if any(hit(cor(o),cor(wl(w))) for w in RW+RK if abs(w['pts'][0][0]-o['x'])<120 and abs(w['pts'][0][1]-o['z'])<120): return 'terrace wall or rock'
    if any(near(*v,p,s)<h-.02 for v in b for _,p,s,h in segs(o['x'],o['z'],45)): return 'another street too near'
    if any(hit(cor(o),t) for t in things(o,30)): return 'something small stands there'
    return 'other'
OG=[]
for r,sg,run in left:
    c=collections.Counter(why(p,r) for p in run);k=c.most_common(1)[0][0];OG.append(dict(street=r['id'],side=sg,**{'from':[r2(run[0][0]),r2(run[0][1])],'to':[r2(run[-1][0]),r2(run[-1][1])]},metres=len(run)*2,reason=k,all=dict(c)))
    print(len(run)*2,r['id'],[round(v) for v in run[0][:2]],[round(v) for v in run[-1][:2]],dict(c))
t=collections.Counter()
for g in OG: t[g['reason']]+=g['metres']
print(dict(t))

TEXT={'slope':'the ground beside the street drops more than 1.8 m over a house: left as hillside','square or paved approach':'a square or the paving before a landmark, kept clear','quest or work place':'room kept for a quest or a working place','another street too near':'no depth for a house between two streets','something small stands there':'a house, shrine, fountain or small monument stands too close for another house','view kept clear':'a view the plan keeps clear','the open square of the Forum':'the open square of the Forum','before a door':'clear before a door','river bank':'the bank of the river or the foot of a bridge','city wall or gate':'the strip along the city wall or before a gate, kept clear','terrace wall or rock':'a terrace wall or rock face','other':'too narrow or crooked for a house'}
for g in OG: g['why']=TEXT[g['reason']]
save('bridges',BR);save('landmarks',L);save('shrines',SH);save('latrines',LA);open(D+'river.json','w').write(json.dumps(dict(WA,half=26,deck=5.5,isle=45),ensure_ascii=False));save('open-ground',OG);save('plots',P);save('roads',R);save('approaches',AP);M=J('meta');M['version']='v3.5.3';M['withdrawn']=dict(version='v3.5.2',why='some of its new houses stood in the Tiber');M['instead_of']='v3.5.2';M['counts'].update(plots=len(P));save('meta',M)
print('ids lost',P0-{p['id'] for p in P})
save('changes',dict(version='3.5.3',since='3.5.1',withdrawn='v3.5.2: some of its new houses stood in the Tiber',what=['Houses and shops on the bare stretches of the main streets within 800 m of the Forum','open-ground.json: every stretch of 16 m or more that stays open, with its reason','A paved square round the Arch of Constantine','Two lane ends no longer run into p2539 and p4600','bridges.json marks the seven bridges, river.json the river, the island, the city walls and gates; nothing may stand there','Houses, small monuments, a shrine and a latrine that stood in the river, on a bridge or on a street have moved'],houses_moved=MOVED,small_moved=SM,houses_new=[p['id'] for p in NEW],streets=['lane-clivus-publicius-2b4-404: straightened, half width 2'],before=J('changes')))
sp=[max(Y(*v) for v in border(p))-min(Y(*v) for v in border(p)) for p in NEW];print('new houses on flat ground',sum(x<=.6 for x in sp),'on a slope',sum(x>.6 for x in sp),'steepest %.1f'%max(sp))
