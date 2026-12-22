# map.py <out.svg>: the Palatine with the old palace, and the hilltop of villas, for a phone
import json,math,sys
sys.path.insert(0,__file__.rsplit('/',1)[0]);import los
from outline import V,R,terrace
J=los.J;W=1179;H=2560;k=4.36;X0,Z0=-58,100;HP=1020;o=[]
def text(x,y,t,s,w=600,a='start',c='#32261e'): o.append(f'<text x="{x:.0f}" y="{y:.0f}" font-family="Avenir Next,Helvetica" font-size="{s}" font-weight="{w}" text-anchor="{a}" fill="{c}">{t}</text>')
g=lambda x,z:f'{(x-X0)*k:.1f},{(z-Z0)*k:.1f}';P=lambda l:' '.join(g(*v) for v in l)
def rect(r): c,s=math.cos(r['yaw']),math.sin(r['yaw']);return P([(r['x']+a*r['w']/2*c+b*r['d']/2*s,r['z']-a*r['w']/2*s+b*r['d']/2*c) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))])
def line(l,c,w,extra=''): o.append(f'<polyline points="{P(l)}" fill="none" stroke="{c}" stroke-width="{w:.1f}" stroke-linejoin="round" stroke-linecap="round" {extra}/>')
def tree(x,z): o.append(f'<circle cx="{(x-X0)*k:.0f}" cy="{(z-Z0)*k:.0f}" r="13" fill="#5f8a45" stroke="#3f6330" stroke-width="2"/>')
def label(t,x,z,s=27,dy=0):
    X,Z=(x-X0)*k,(z-Z0)*k+dy;w=len(t)*s*.56+20;X=max(w/2+6,min(W-w/2-6,X));o.append(f'<rect x="{X-w/2:.0f}" y="{Z-s*.8:.0f}" width="{w:.0f}" height="{s*1.45:.0f}" rx="8" fill="#fffaee" opacity=".94"/>');text(X,Z+s*.36,t,s,600,'middle')
RO=[r for r in J('roads') if any(-70<p[0]<230 and 80<p[1]<360 for p in r['pts'])];LM=[l for l in J('landmarks') if -80<l['x']<240 and 70<l['z']<380];PL=[p for p in J('plots') if -70<p['x']<230 and 85<p['z']<360]
def ground(y0,id):
    o.append(f'<clipPath id="{id}"><rect width="{W}" height="{HP}"/></clipPath><g transform="translate(0 {y0})" clip-path="url(#{id})"><rect width="{W}" height="{HP}" fill="#e8d8b8"/>')
    for x in range(-60,216,3):
        for z in range(98,338,3):
            y=los.Y(x+1.5,z+1.5)
            if y>1.5: t=min(1,y/26);c=[round(a+(b-a)*t) for a,b in zip((214,205,160),(158,188,116))];o.append(f'<rect x="{(x-X0)*k:.1f}" y="{(z-Z0)*k:.1f}" width="{3*k+.6:.1f}" height="{3*k+.6:.1f}" fill="rgb({c[0]},{c[1]},{c[2]})"/>')
    for q in J('rock'): line(q['pts'],'#8a6238',9)
def rest(skip):
    for r in RO:
        if r['id'].startswith(('way-palace','way-palatine')) : continue
        line(r['pts'],'#efe6d2' if r['steps'] else '#8a8178',max(3,r['half']*2*k))
    for p in PL: o.append(f'<polygon points="{rect(p)}" fill="#d68a62" stroke="#96422a"/>')
    for l in LM:
        if l['id'] not in skip and l.get('w'): o.append(f'<polygon points="{rect(l)}" fill="#cfc4ae" stroke="#85745c" stroke-width="2"/>')
ids={v['id'] for v in V}|{'palatine'}
text(30,60,'The Palatine now',44);text(30,100,'six great houses, and the emperor’s palace of a later age',27,500)
ground(122,'a');rest(ids)
for l in LM:
    if l['id'] in ids: o.append(f'<polygon points="{rect(l)}" fill="{"#a9a196" if l["id"]=="palatine" else "#f7efdf"}" stroke="#7a4a30" stroke-width="3"/>')
for r in RO:
    if r['id'].startswith('way-palace'): line(r['pts'],'#c4ac84',12)
for l in LM:
    if l['id'] in ids: label({'palatine':'Domitian’s palace: goes','house-cicero':'Cicero'}.get(l['id'],l['name'].replace('House of ','').replace(' Cicero’s house','')),l['x'],l['z'])
o.append('</g>')
y=1212;text(30,y,'New: eight villas on one hilltop street',44);text(30,y+40,'every one to walk into; street, gardens and views open to all',27,500)
ground(y+62,'b')
o.append(f'<polygon points="{P([(59,290),(70.5,270),(100,287),(138,309),(126.5,328.3),(100,314)])}" fill="#b9d68c" stroke="none"/>')
rest(ids)
for n,c in(('garden','#d9c49a'),('clodia','#d9c49a'),('cross','#8a8178'),('street','#5f574f')): line(R[n]['pts'],c,R[n]['half']*2*k)
line([(140,150),(170,133)],'none',0)
A=(111.9,133.96)
for t in((12,-22),(14,-42),(-2,-46)): line([A,(A[0]+(t[0]-A[0])*.33,A[1]+(t[1]-A[1])*.33)],'#1f5f9a',5,'stroke-dasharray="16 10"')
o.append(f'<polygon points="{P(terrace)}" fill="#f3d98c" stroke="#7a4a30" stroke-width="3"/>')
for v in V:
    grand=v['name'] in('Cicero','Scaurus','Catulus');o.append(f'<polygon points="{rect(v)}" fill="{"#e2734a" if grand else "#f0b48f"}" stroke="#7a3a22" stroke-width="3"/>')
    c=dict(v,w=v['w']*.42,d=v['d']*.36);o.append(f'<polygon points="{rect(c)}" fill="#a9c77d" stroke="#7a3a22" stroke-width="2"/>');x,z=v['door'];o.append(f'<circle cx="{(x-X0)*k:.0f}" cy="{(z-Z0)*k:.0f}" r="10" fill="#32261e"/>')
for x,z in((150,292),(163,300),(178,285),(160,318),(143,328),(188,262),(120,281),(133,290),(172,268),(147,308),(112,274)): tree(x,z)
for v in V: label(v['name'],v['x'],v['z'],28)
label('Terrace over the Forum',134,131,25);label('to the Forum',88,107,24);label('View over the Circus',66,316,25);label('Garden with pines',165,308,25);label('Hilltop street',87,220,22);label('from the Forum',0,146,22)
o.append('</g>')
y=2330
for i,(c,t) in enumerate((('#e2734a','grand villa'),('#f0b48f','smaller villa'),('#a9c77d','open court or garden'),('#32261e','front door'))):
    x=30+(i%2)*560;yy=y+(i//2)*46;o.append(f'<rect x="{x}" y="{yy}" width="28" height="28" rx="{14 if i==3 else 3}" fill="{c}" stroke="#5a3c28"/>');text(x+42,yy+24,t,27,500)
o.append(f'<line x1="30" y1="{y+108}" x2="80" y2="{y+108}" stroke="#1f5f9a" stroke-width="6" stroke-dasharray="14 8"/>');text(96,y+117,'clear view down to the Forum',27,500);o.append(f'<rect x="590" y="{y+94}" width="28" height="28" fill="#8a6238"/>');text(632,y+117,'cliff',27,500)
text(30,y+172,'North is up. Outline for a yes; nothing is built yet.',27,500,c='#6a5a4c')
open(sys.argv[1],'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><rect width="{W}" height="{H}" fill="#faf4e8"/>'+''.join(o)+'</svg>')
