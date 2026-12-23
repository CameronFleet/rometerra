# holitorium3511.py <v3.5.11 folder, a copy of v3.5.10>: the three temples at the vegetable market. Janus and Hope change places, all three fronts look to the market. Sources: sources/holitorium.md
import json,math,sys
s=open('fitlot.py').read().replace("V='v3.5.6/'","V=sys.argv[1]+'/'").replace("__name__=='__main__'","False");exec(s)
D=sys.argv[1]+'/'
def save(n,o): json.dump(o,open(D+n+'.json','w'),ensure_ascii=False,separators=(',',':'))
r2=lambda v:round(v,2);L=J('landmarks');b={l['id']:l for l in L};K=[b[i] for i in('janus','juno','spes')];was={o['id']:dict(x=o['x'],z=o['z'],yaw=o['yaw']) for o in K}
j,h=b['janus'],b['spes'];j['x'],j['z'],h['x'],h['z']=h['x'],h['z'],j['x'],j['z'];src=j['source'] or ['https://penelope.uchicago.edu/Thayer/E/Gazetteer/Places/Europe/Italy/Lazio/Roma/Rome/_Texts/PLATOP*/Aedes_Jani.html'];j['source']=src
for o in K:
    y=o['yaw']=1.9416;o['entrances']=[dict(at=[r2(o['x']+math.sin(y)*o['d']/2),r2(o['z']+math.cos(y)*o['d']/2)],facing=y,basis='likely')]
j['note']='nearest the theatre, as the Ionic ruin called his; the front looks to the market';h['note']='the small Doric ruin, farthest from the theatre; today’s size x 1.25; the front looks to the market';b['juno']['note']='the largest, in the middle; today’s size x 1.25; the front looks to the market'
save('landmarks',L);M=J('meta');M['version']='v3.5.11';M['before']='v3.5.10';save('meta',M)
block=dict(about='the three temples at the vegetable market; can be taken over on its own',lots=[{k:o[k] for k in('id','name','x','z','yaw','w','d','h','floor','entrances')} for o in K],was=was,houses=dict(moved=[],removed=[]),streets='none changed',spots='none changed; map markers site:janus and site:spes change places with their temples')
save('changes',dict(version='3.5.11',since='3.5.10',holitorium=block,what=['Temples of Janus and Hope change places; Janus, Juno and Hope turned half round, fronts to the market'],before=J('changes')))
P=J('plots');R=J('roads');O=[l for l in L+P+J('shrines')+J('latrines')+J('arches') if l.get('w')]
for o in K:
    Q=edge(o,30);print(o['id'],o['x'],o['z'],'nearest',sorted((round(min(min(out(l,*q) for q in Q),min(out(o,*q) for q in edge(l,10))),1),l['id']) for l in O if l is not o and math.dist((l['x'],l['z']),(o['x'],o['z']))<90)[:4],'streets',sorted((round(min(near(*p,a,b2) for p in Q for a,b2 in zip(r['pts'],r['pts'][1:]))-r['half'],1),r['id']) for r in R)[:2])
    f=(math.sin(o['yaw']),math.cos(o['yaw']));w=(f[1],-f[0]);free=99
    for t in range(-10,11):
        for d in range(1,60):
            x=o['x']+f[0]*(o['d']/2+d)+w[0]*t*o['w']/20;z=o['z']+f[1]*(o['d']/2+d)+w[1]*t*o['w']/20
            hit=[l['id'] for l in O if l is not o and not l.get('open') and out(l,x,z)==0]+[q[0] for q in WL if near(x,z,q[1],q[2])<.6]
            if hit: 
                if d<free: free,by=d,hit
                break
    print('   open before the front',free,'m',by,'| spots within 3 m of the lot',[(k['key']) for k in json.load(open('game-places.json')) if out(o,k['x'],k['z'])<3] if isinstance(json.load(open('game-places.json')),list) else '')
print('fish stall',[(o['id'],round(out(o,-237,115),1)) for o in K]);A=[a for a in J('approaches') if a['id']=='marcellus'][0]['poly'];print('theatre paving',[(o['id'],round(min(near(*q,a,b2) for q in edge(o,20) for a,b2 in zip(A,A[1:]+A[:1])),1)) for o in K]);RI=J('river');print('gates by here',[g for g in (RI['gates'] if isinstance(RI['gates'],list) else RI['gates'].items()) if 'arment' in str(g) or 'lument' in str(g)])
