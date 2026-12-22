# map.py <plan.json> <out.svg>: today's Ostia and the outline, at one scale, and the outline large for a phone
import json,sys,math
p=json.load(open(sys.argv[1]));W=1179;H=2560;o=[]
BG='#e8d8b8';SEA='#6ea5b2';PAVE='#78706a';PATH='#c4ac84';HOUSE='#d66842';BIG='#f7f0e2';WALL='#463830'
def text(x,y,t,s,w=600,a='start',c='#32261e'): o.append(f'<text x="{x:.0f}" y="{y:.0f}" font-family="Avenir Next,Helvetica" font-size="{s}" font-weight="{w}" text-anchor="{a}" fill="{c}">{t}</text>')
def draw(y0,h,x0,z0,k,q,names,id):
    g=lambda x,z:f'{(x-x0)*k:.1f},{(z-z0)*k:.1f}';P=lambda l:' '.join(g(*v) for v in l)
    def rect(r):
        c,s=math.cos(r['yaw']),math.sin(r['yaw']);return P([(r['x']+a*r['w']/2*c+b*r['d']/2*s,r['z']-a*r['w']/2*s+b*r['d']/2*c) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))])
    line=lambda l,c,w:o.append(f'<polyline points="{P(l)}" fill="none" stroke="{c}" stroke-width="{w:.1f}" stroke-linejoin="round" stroke-linecap="round"/>')
    o.append(f'<clipPath id="{id}"><rect width="{W}" height="{h}"/></clipPath><g transform="translate(0 {y0})" clip-path="url(#{id})"><rect width="{W}" height="{h}" fill="{SEA}"/>')
    s=q['shore'];first,last=(s[0],s[-1]);ends=[(last[0],2000),(3000,2000),(3000,first[1])];o.append(f'<polygon points="{P(s+ends)}" fill="{BG}"/>')
    for r in q['streets']: line(r['pts'],PAVE if r['paved'] else PATH,max(2,r['half']*2*k))
    for r in q.get('plots',[]): o.append(f'<polygon points="{rect(r)}" fill="{HOUSE}" stroke="#96422a" stroke-width="1"/>')
    for r in q['big']: o.append(f'<polygon points="{rect(r)}" fill="{BIG if q.get("plots") else HOUSE}" stroke="#96422a" stroke-width="1"/>')
    if q.get('fort'): o.append(f'<polygon points="{rect(q["fort"])}" fill="none" stroke="{WALL}" stroke-width="{max(2,1.6*k):.1f}"/>')
    line(q['wall'],WALL,max(3,3*k))
    if q.get('fort'):
        for r in q['streets']:
            if r['id'] in('decumanus','cardo','sea-street','south-street','quay','river-mouth-street','via-ostiensis','south-road','beach-road','mouth-path'): line(r['pts'],PAVE if r['paved'] else PATH,max(2,r['half']*2*k))
    for n,r in (q.get('fights') or {}).items():
        x,z=q['places'][n];o.append(f'<circle cx="{(x-x0)*k:.1f}" cy="{(z-z0)*k:.1f}" r="{r*k:.1f}" fill="none" stroke="#b22222" stroke-width="4"/>')
    for t,x,z in names:
        X,Z=(x-x0)*k,(z-z0)*k;w=len(t)*13.4+18;o.append(f'<rect x="{X-w/2:.0f}" y="{Z-19:.0f}" width="{w:.0f}" height="36" rx="8" fill="#fffaee"/>');text(X,Z+8,t,24,600,'middle')
    o.append('</g>')
f=p['facts'];k=W/1150
text(30,64,'Ostia now',44);text(30,106,f"about {f['nowHouses']} houses, {f['nowHectares']:.0f} hectares inside the wall",28,500)
draw(126,430,-262,-150,k,p['now'],[],'a')
text(30,624,'Ostia, second pass (outline)',44);text(30,666,f"{f['houses']} houses, {f['hectares']:.0f} hectares; same scale as above and as Rome",28,500)
draw(686,570,-262,-150,k,p,[],'b')
draw(1290,1080,-236,-138,1.98,p,[('Quay',120,-101),('Warehouse',27,-76),('Four temples',229,-31),('Forum',82,2),('Tavern',176,14),('Sea Gate',-150,118),('Beach',-170,185),('Cove',-160,328),('South gate',165,194),('River mouth',-178,-64),('Hercules',-36,-62)],'c')
y=2392
for c,t in((HOUSE,'house'),(BIG,'temple, warehouse, quest building'),('#b22222','ring: 24 m of clear ground for a fight')): o.append(f'<rect x="30" y="{y}" width="28" height="28" fill="{c}" stroke="#5a3c28"/>');text(72,y+24,t,28,500);y+=46
open(sys.argv[2],'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><rect width="{W}" height="{H}" fill="#faf4e8"/>'+''.join(o)+'</svg>')
