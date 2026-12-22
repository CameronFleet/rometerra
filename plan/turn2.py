# turn2.py: the Roman Forum turned in parts: an overlay, changes nothing
import math,sys,json
sys.argv=['turn.py','curia','nerva'];import io,contextlib
with contextlib.redirect_stdout(io.StringIO()): 
    import turn as T
B=T.B;deg=math.radians;C0=(20,-12)
G=['works','castor','saturn','vesta','regia','atrium','publica','juturna','rostra'];ALL=G+['aemilia','curia','arch-severus']
OUT=[o for o in T.L if o['id'] not in ALL and abs(o['x'])<330 and abs(o['z'])<330]
base={i:T.turn(B[i],C0,deg(21)) for i in G+['aemilia','arch-severus','curia']}
base['aemilia']['yaw']=-deg(28);base['arch-severus']['yaw']=1.5708-deg(32)
base['curia']=dict(B['curia'],x=-25.6,z=-75.1,yaw=-deg(45))
def high(o): return max(T.Y(*q) for q in T.cor(o)+[(o['x'],o['z'])])-(o.get('floor') or 0)
def cost(o,others,m=1.5):
    q=T.cor(o,m);c=[a['id'] for a in others if T.hit(T.cor(a),q)];h=[p for p in T.P if abs(p['x']-o['x'])<70 and abs(p['z']-o['z'])<70 and T.hit(T.cor(p),T.cor(o,.5))];return c,h,high(o)
def score(D): return 
best=None
for dx in range(-24,25,3):
    for dz in range(-24,25,3):
        S=0
        for i in G:
            o=dict(base[i]);o['x']+=dx;o['z']+=dz;c,h,y=cost(o,OUT);S+=40*len(c)+6*len(h)+4*max(0,y-(5 if i=='atrium' else 2))
        S+=.4*math.hypot(dx,dz)
        if best is None or S<best[0]: best=(S,dx,dz)
print('group slide',best);dx,dz=best[1:]
N={}
for i in G: N[i]=dict(base[i],x=base[i]['x']+dx,z=base[i]['z']+dz)
def fit(i,R,lim,skip=()):
    o0=N.get(i) or dict(base[i],x=base[i]['x']+dx,z=base[i]['z']+dz);b=None
    for a in range(-R,R+1):
        for e in range(-R,R+1):
            o=dict(o0,x=o0['x']+a,z=o0['z']+e);c,h,y=cost(o,OUT+[N[k] for k in N if k!=i and k not in skip],1);s=60*len(c)+6*len(h)+4*max(0,y-lim)+math.hypot(a,e)
            if b is None or s<b[0]: b=(s,o,a,e,c)
    N[i]=b[1];print(i,'slide',b[2:4],'collides',b[4],'score %.1f'%b[0])
N['curia']=base['curia']
for i,l in(('works',2),('atrium',5),('saturn',2),('publica',2),('castor',2),('aemilia',1),('arch-severus',1)): fit(i,16,l)
go={};tot=0
for i in ALL:
    o=N[i];c,h,y=cost(o,OUT+[N[k] for k in N if k!=i],-.3);go.update({p['id']:p for p in h});print('%-13s (%.1f, %.1f) yaw %.3f moves %.0f m ground %.1f'%(i,o['x'],o['z'],o['yaw'],math.hypot(o['x']-B[i]['x'],o['z']-B[i]['z']),y),'overlaps',c)
print('houses under',len(go),[(p['id'],p['model'],p.get('keep')) for p in go.values()])
hu=T.hull([q for i in ALL for q in T.cor(N[i],1)+T.cor(B[i],1)])
print('in the ground: houses',sum(T.ins(hu,p['x'],p['z']) for p in T.P),'quest',[q[0] for q in T.QS if T.ins(hu,q[1],q[2])],'streets',[r['id'] for r in T.R if any(T.ins(T.cor(N[i],1),*p) for i in ALL for p in r['pts'])])
def bare(S):
    t=b=0;ob=[o for o in OUT]+[S[i] for i in ALL]
    for i in ALL:
        o=S[i];q=T.cor(o,2)
        for a,e in zip(q,q[1:]+q[:1]):
            n=max(1,int(math.dist(a,e)/2))
            for k in range(n):
                x,z=a[0]+(e[0]-a[0])*k/n,a[1]+(e[1]-a[1])*k/n;pt=dict(x=x,z=z,w=.1,d=.1,yaw=0);t+=2
                if not any(w is not o and T.hit(T.cor(w,3),T.cor(pt)) for w in ob) and not any(abs(p['x']-x)<16 and abs(p['z']-z)<16 and p['id'] not in go and T.hit(T.cor(p,6),T.cor(pt)) for p in T.P): b+=2
    return b,t
print('wall with neither house within 6 m nor building within 3 m: now',bare(B),'turned',bare(N));json.dump(N,open('/private/tmp/claude-502/s/747421856495/scratchpad/fora/turned.json','w'))
