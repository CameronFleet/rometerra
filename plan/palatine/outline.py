# The hilltop of villas, an outline: writes outline.json. (u, v): u towards the Forum side along the cliff's normal, v along the cliff, east-north-east.
import json,math,sys
sys.path.insert(0,__file__.rsplit('/',1)[0]);import los
P=lambda u,v:(round(.5*u+.8660254*v,2),round(-.8660254*u+.5*v,2))
N,S,W,E=2.618,-0.524,-2.094,1.047 # which way a front looks: Forum side, Circus side, west, east
def villa(id,name,c,w,d,yaw,floor,door): x,z=c;return dict(id=id,name=name,x=x,z=z,w=w,d=d,yaw=yaw,floor=floor,door=[round(x+math.sin(yaw)*d/2,2),round(z+math.cos(yaw)*d/2,2)],by=door)
V=[villa('house-cicero','Cicero',P(-82.8,181.4),36,38,W,24.2,'street'),
 villa('house-quintus','Quintus',(13,181),28,34,N,23.4,'palatine-walk'),
 villa('house-scaurus','Scaurus',(37,232),46,56,E,25,'street'),
 villa('house-hortensius','Hortensius',(61,193),36,46,E,26,'street'),
 villa('house-clodia','Clodia',(163,169),32,42,W,24.06,'garden to the cross street'),
 villa('house-caelius','Caelius',P(-122,195),18,26,N,25.8,'cross street'),
 villa('house-catulus','Catulus',P(-137,231),46,56,N,25.6,'cross street'),
 villa('house-griffins','Griffins',P(-184,205),24,30,W,26,'street')]
street=[(85,141),P(-90,151),P(-103,158),P(-112,172),P(-122,179.5),P(-180,179.5),P(-200,182),P(-222,196),P(-234,207)]
cross=[P(-104,159),P(-105,200),P(-105,257)]
garden=[P(-105,257),P(-118,259),P(-170,259),P(-200,248),P(-222,226),P(-234,207)]
clodia=[P(-105,203.2),(144.8,158.5)]
terrace=[P(-58.6,161),P(-58.6,200),P(-64.8,200),P(-64.8,161)]
R=dict(street=dict(pts=street,half=2.75),cross=dict(pts=cross,half=2.5),garden=dict(pts=garden,half=1.6),clodia=dict(pts=clodia,half=1.3))
def inside(o,x,z,m=0): a,b=x-o['x'],z-o['z'];c,s=math.cos(o['yaw']),math.sin(o['yaw']);return max(abs(a*c-b*s)-o['w']/2,abs(a*s+b*c)-o['d']/2)<m
if __name__=='__main__':
    F=los.J('hills-fine')
    for v in V:
        c,s=math.cos(v['yaw']),math.sin(v['yaw']);g=[]
        for i in range(-6,7):
            for j in range(-6,7): a,b=i/6*v['w']/2,j/6*v['d']/2;g.append(los.Y(v['x']+a*c+b*s,v['z']-a*s+b*c))
        near=min((min(math.hypot(max(0,abs((x-o['x'])*math.cos(o['yaw'])-(z-o['z'])*math.sin(o['yaw']))-o['w']/2),max(0,abs((x-o['x'])*math.sin(o['yaw'])+(z-o['z'])*math.cos(o['yaw']))-o['d']/2)) for x,z in [(v['x']+a*c+b*s,v['z']-a*s+b*c) for i in range(-9,10) for j in range(-9,10) for a,b in [(i/9*v['w']/2,j/9*v['d']/2)] if max(abs(i),abs(j))==9]),o['name']) for o in V if o is not v)
        print(v['name'],(v['x'],v['z']),f"{v['w']}x{v['d']}",'door',v['door'],'ground %.1f..%.1f'%(min(g),max(g)),'nearest',round(near[0],1),near[1])
    for k,r in R.items():
        L=0;worst=0;hit=set();ys=[]
        for a,b in zip(r['pts'],r['pts'][1:]):
            n=max(1,round(math.dist(a,b)/2))
            for t in range(n+1):
                x,z=a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n;ys.append((L+math.dist(a,b)*t/n,los.Y(x,z)));hit|={v['name'] for v in V if inside(v,x,z,r['half'])}
            L+=math.dist(a,b)
        print(k,'%.0f m'%L,'ground',' '.join('%.0f:%.1f'%y for y in ys[::5]),'touches',hit)
    skip=[v['id'] for v in V]
    for name,p in dict(west_end=P(-60,164),west2=P(-60,170),middle=P(-60,180),east_end=P(-60,198)).items():
        for up in(0,2.6,4.5):
            q={}
            for k,t in los.T.items(): c=los.line(p,24.2+up+1.6,t,.8,skip);q[k]='%.1f %s'%(c[0],c[1])
            print(name,p,'+%.1f'%up,q)
    json.dump(dict(villas=V,roads=R,terrace=terrace),open(__file__.rsplit('/',1)[0]+'/outline.json','w'),indent=0)
