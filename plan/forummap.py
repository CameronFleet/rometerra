# forummap.py <new folder> <out.svg> [one]: the Roman Forum now and new, for a phone; with "one", the new plan alone, large, for checking
import json,math,sys
D,out=sys.argv[1:3];one=len(sys.argv)>3;BX=tuple(map(float,sys.argv[4].split(','))) if len(sys.argv)>4 else (-105,125,-145,118);W=1179;X0,X1,Z0,Z1=BX if one else (-92,118,-128,98);k=W/(X1-X0);HP=int((Z1-Z0)*k) if one else 1030;o=[]
k=min(k,HP/(Z1-Z0));OX=(W-(X1-X0)*k)/2
def text(x,y,t,s,w=600,a='start',c='#32261e'): o.append(f'<text x="{x:.0f}" y="{y:.0f}" font-family="Avenir Next,Helvetica" font-size="{s}" font-weight="{w}" text-anchor="{a}" fill="{c}">{t}</text>')
G=lambda x,z:f'{OX+(x-X0)*k:.1f},{(z-Z0)*k:.1f}'
def rect(r): c,s=math.cos(r['yaw']),math.sin(r['yaw']);return ' '.join(G(r['x']+a*r['w']/2*c+b*r['d']/2*s,r['z']-a*r['w']/2*s+b*r['d']/2*c) for a,b in((-1,-1),(1,-1),(1,1),(-1,1)))
def label(t,x,z,s=25):
    X,Z=OX+(x-X0)*k,(z-Z0)*k;w=len(t)*s*.55+14;X=max(w/2+4,min(W-w/2-4,X));o.append(f'<rect x="{X-w/2:.0f}" y="{Z-s*.78:.0f}" width="{w:.0f}" height="{s*1.4:.0f}" rx="7" fill="#fffaee" opacity=".93"/>');text(X,Z+s*.34,t,s,600,'middle')
NAME={'works':'Basilica Julia','aemilia':'Basilica Aemilia','curia':'Curia','saturn':'Saturn','castor':'Castor','vesta':'Vesta','regia':'Regia','atrium':'Vestals’ house','publica':'High priest’s house','concord':'Concord','rostra':'Rostra','caesarforum':'Forum of Caesar','nerva':'Forum of Nerva','peace':'Peace','forumaugustus':'Forum of Augustus','records':'Tabularium','arch-severus':'Arch of Severus'}
def draw(V,y0,id):
    J=lambda n:json.load(open(V+'/'+n+'.json'));h=J('hills')
    o.append(f'<clipPath id="{id}"><rect width="{W}" height="{HP}"/></clipPath><g transform="translate(0 {y0})" clip-path="url(#{id})"><rect width="{W}" height="{HP}" fill="#ead9b4"/>')
    for j in range(h['rows']):
        z=h['origin'][1]+j*h['step']
        if Z0-2<z<Z1:
            for i in range(h['columns']):
                x=h['origin'][0]+i*h['step'];y=h['heights'][j*h['columns']+i]
                if X0-3<x<X1+3 and y>.25: t=min(1,y/22);q=[round(a+(b-a)*t) for a,b in zip((214,205,160),(140,172,100))];o.append(f'<rect x="{OX+(x-X0-h["step"]/2)*k:.1f}" y="{(z-Z0-h["step"]/2)*k:.1f}" width="{h["step"]*k+.6:.1f}" height="{h["step"]*k+.6:.1f}" fill="rgb({q[0]},{q[1]},{q[2]})"/>')
    for a in J('approaches'): o.append(f'<polygon points="{" ".join(G(*p) for p in a["poly"])}" fill="#cfc8bb"/>')
    if V.endswith('3.3.3'): o.append(f'<polygon points="{" ".join(G(*p) for p in((-30,-44),(72,-44),(72,14),(40,14),(40,20),(6,20),(6,12),(-66,12),(-66,-4),(-30,-4)))}" fill="#cfc8bb"/>')
    for r in J('roads'):
        if any(X0-20<p[0]<X1+20 and Z0-20<p[1]<Z1+20 for p in r['pts']): o.append(f'<polyline points="{" ".join(G(*p) for p in r["pts"])}" fill="none" stroke="#8d857b" stroke-width="{r["half"]*2*k:.1f}" stroke-linejoin="round" stroke-linecap="round"/>'); 
    old=set() if V.endswith('3.3.3') else {p['id'] for p in json.load(open('v3.3.3/plots.json'))}
    for w in J('retaining')+J('rock'): o.append(f'<polyline points="{" ".join(G(*p) for p in w["pts"])}" fill="none" stroke="#7d5a3a" stroke-width="{k*1.0:.1f}"/>')
    for p in J('plots'):
        if X0-9<p['x']<X1+9 and Z0-9<p['z']<Z1+9: o.append(f'<polygon points="{rect(p)}" fill="{"#d68a62" if not old or p["id"] in old else "#e8a13c"}" stroke="#96422a" stroke-width="1.5"/>')
        if one and X0<p['x']<X1 and Z0<p['z']<Z1: X,Z=G(p['x'],p['z']).split(',');text(float(X),float(Z)+5,p['id'][1:],13,500,'middle')
    L=[l for l in J('landmarks')+J('arches') if l.get('w') and not l.get('open') and not l.get('small') and X0-60<l['x']<X1+60 and Z0-60<l['z']<Z1+60]
    for l in L: m=l['id'] in('works','aemilia','curia','saturn','castor','vesta','regia','atrium','publica','rostra','juturna','arch-severus');o.append(f'<polygon points="{rect(l)}" fill="{"#fbf3e2" if m else "#ddd3c0"}" stroke="#6b4630" stroke-width="{3 if m else 1.5}"/>')
    if not V.endswith('3.3.3'):
        for m in [l for l in J('landmarks') if l.get('small')]: o.append(f'<polygon points="{rect(m)}" fill="#c9b6e0" stroke="#5a4680" stroke-width="2"/>')
    if one:
        for l in L:
            for e in l.get('entrances',[]): X,Z=G(*e['at']).split(',');o.append(f'<circle cx="{X}" cy="{Z}" r="5" fill="#c02020"/>')
    for l in L:
        if l['id'] in NAME and X0+6<l['x']<X1-6 and Z0+4<l['z']<Z1-4 : label(NAME[l['id']],l['x'],l['z'],19 if one else 23)
    X,Z=G(0,3).split(',');o.append(f'<circle cx="{X}" cy="{Z}" r="13" fill="#1f5f9a" stroke="#fff" stroke-width="4"/></g>')
if one: H=HP;draw(D,0,'a')
else:
    H=2560;text(30,58,'The Roman Forum now',44);text(30,98,'straight on the map, with empty ground round it',27,500);draw('v3.3.3',118,'a')
    text(30,1212,'New: turned as the ruins lie',44);text(30,1252,'streets, shops and houses close up round it',27,500);draw(D,1272,'b')
    for i,(c,t) in enumerate((('#fbf3e2','turned building'),('#e8a13c','new shop or house'),('#c9b6e0','small monument'),('#1f5f9a','where you start'))): x=30+(i%2)*560;y=2338+(i//2)*48;o.append(f'<rect x="{x}" y="{y}" width="30" height="30" rx="{15 if i==3 else 4}" fill="{c}" stroke="#5a3c28" stroke-width="2"/>');text(x+44,y+25,t,28,500)
    text(30,2478,'North is up. Planned, not in the game yet.',28,500,c='#6a5a4c')
open(out,'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W if one else 2560}" height="{H}" viewBox="{0 if one else -690.5} 0 {W if one else 2560} {H}"><rect width="{W}" height="{H}" fill="#faf4e8"/>'+''.join(o)+'</svg>')
