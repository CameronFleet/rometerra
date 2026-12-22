# vespasian358.py <v3.5.8 folder, a copy of v3.5.7>: Temple of Vespasian and Titus beside Concord; alley-7 bends round its front. The Arch of Fabius (mark4) turns square to via-sacra and gets slimmer piers, the Temple of Romulus (mark2) faces via-sacra, Juturna is entered from the square. Nothing else moves. Sources: sources/forum-plan.md
import json,math,sys
D=sys.argv[1]+'/';J=lambda n:json.load(open(D+n+'.json'))
def save(n,o): json.dump(o,open(D+n+'.json','w'),ensure_ascii=False,separators=(',',':'))
s=open('fitlot.py').read().replace("V='v3.5.6/'","V=sys.argv[1]+'/'").replace("__name__=='__main__'","False");exec(s)
r2=lambda v:round(v,2);L=J('landmarks');yaw=round(rad(33),4);o=dict(id='vespasian',name='Temple of Vespasian and Titus',x=-95,z=-51,yaw=yaw,w=13.75,d=20.6,h=15.5,hBasis='columns 15.20 m real, podium and gable guessed (24.8 m in all), times 0.625',floor=3.9,walkin=None,model='block',status='open',source=['https://it.wikipedia.org/wiki/Tempio_di_Vespasiano_e_Tito'],sourcesOpened=True,real=dict(size=[22,33]),note='six columns on the front; stands on the slope, level with alley-7')
f=[r2(o['x']+math.sin(yaw)*o['d']/2),r2(o['z']+math.cos(yaw)*o['d']/2)];o['entrances']=[dict(id='front',at=f,facing=yaw,basis='guess')]
E=edge(o,16);print('ground under it',round(min(Y(*p) for p in E+[(o['x'],o['z'])]),2),'to',round(max(Y(*p) for p in E+[(o['x'],o['z'])]),2))
R=J('roads');r=next(q for q in R if q['id']=='alley-7');old=r['pts'];new=[(-107,-48),(-104,-43.5),(-100.5,-38),(-97.3,-34.4),(-95.4,-35.05),(-87.85,-39.97),(-84,-38.6),(-84,-38)]
pts=[]
for a,b in zip(new,new[1:]): n=max(1,math.ceil(math.dist(a,b)/2.5));pts+=[(a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n) for t in range(n)]
pts.append(new[-1]);r['pts']=[[r2(a),r2(b)] for a,b in pts];H1=H;bed=lambda x,z:(grid(H1,x,z)+sum(grid(H1,x+q*math.cos(k*math.pi/4),z+q*math.sin(k*math.pi/4)) for q in(3,6,9) for k in range(8)))/25
y0,y1=bed(*new[0]),bed(*new[-1]);print('street beds at the ends %.2f %.2f'%(y0,y1));ln=[0]
for a,b in zip(pts,pts[1:]): ln.append(ln[-1]+math.dist(a,b))
r['y']=[r2(y0+(3.9-y0)*min(1,q/5) if q<ln[-1]-7 else 3.9+(y1-3.9)*min(1,(q-ln[-1]+7)/6)) for q in ln];r['own']=True
h=r['half'];cl=lambda p:min(near(*p,a,b) for a,b in zip(new,new[1:]))-h
print('alley half',h,'free to the temple %.1f'%min(cl(p) for p in edge(o,40)),'heights',r['y']);WW={}
for i,a,b in WL: g=min(near(*p,a,b) for p in pts)-h;WW[i]=min(g,WW.get(i,99))
print('walls',sorted((round(g,1),i) for i,g in WW.items())[:4]);
PL=J('plots');print('houses near old or new line',[(p['id'],p.get('street'),round(min(near(p['x']+math.sin(p['yaw'])*p['d']/2,p['z']+math.cos(p['yaw'])*p['d']/2,a,b) for a,b in zip(old,old[1:]))-h,1),round(cl((p['x']+math.sin(p['yaw'])*p['d']/2,p['z']+math.cos(p['yaw'])*p['d']/2)),1)) for p in PL if math.dist((p['x'],p['z']),(-97,-43))<32 or p.get('street')=='alley-7'])
for l in SOL:
    g=min([out(l,*p) for p in pts])-h
    if g<4: print('lot by the alley',l['id'],round(g,1))
for i,x,z,q in SP+QP:
    if out(o,x,z)<4 or cl((x,z))<1: print('spot near',i,round(out(o,x,z),1),round(cl((x,z)),1))
m=next(l for l in L if l['id']=='mark4');m.update(yaw=2.13,w=16,d=3.3,wBasis='guess; slimmer than 20.2 x 7 so that no pier stands in corneta');next(l for l in L if l['id']=='mark2')['yaw']=3.1416;j=next(l for l in L if l['id']=='juturna');j['entrances']=[dict(id='front',at=[24.01,50.17],facing=round(j['yaw']+math.pi,4),basis='guess')];L.append(o);save('landmarks',L);save('roads',R);M=J('meta');M['version']='v3.5.8';M['before']='v3.5.7';M['counts']['landmarks']=len(L);save('meta',M);save('changes',dict(version='3.5.8',since='3.5.7',what=['Temple of Vespasian and Titus (vespasian) beside Concord','alley-7 bends round its front','Arch of Fabius (mark4) turned from yaw 1.13 to 2.13, square to via-sacra, and slimmed from 20.2 x 7 to 16 x 3.3 so that its pier clears corneta; same middle, same opening','Temple of Romulus (mark2) turned to face via-sacra, same lot','Lacus Juturnae: way in on the side of the square'],before=J('changes')))

# room round the turned arch: its two ends stand on piers beside the street
P=edge(m,20);print('mark4 to houses',sorted((round(min(out(p,*q) for q in P),1),p['id']) for p in PL if math.dist((p['x'],p['z']),(m['x'],m['z']))<40)[:4])
print('mark4 to lots',sorted((round(min(out(l,*q) for q in P),1),l['id']) for l in SOL if l['id']!='mark4' and math.dist((l['x'],l['z']),(m['x'],m['z']))<70)[:4])
f=(math.sin(m['yaw']),math.cos(m['yaw']));w=(f[1],-f[0])
for q in R:
    u=[(p[0]-m['x'])*w[0]+(p[1]-m['z'])*w[1] for a,b in zip(q['pts'],q['pts'][1:]) for t in range(41) for p in [(a[0]+(b[0]-a[0])*t/40,a[1]+(b[1]-a[1])*t/40)] if abs((p[0]-m['x'])*f[0]+(p[1]-m['z'])*f[1])<=m['d']/2+q['half'] and abs((p[0]-m['x'])*w[0]+(p[1]-m['z'])*w[1])<m['w']/2+q['half']]
    if u: print('street at mark4',q['id'],'half',q['half'],'middle line from %.1f to %.1f across, piers from %.1f to %.1f'%(min(u),max(u),m['opening']/2,m['w']/2))
print('spots at mark4',[(i,round(out(m,x,z),1)) for i,x,z,q in SP+QP if out(m,x,z)<4])
