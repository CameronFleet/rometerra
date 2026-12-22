# monuments357.py <v3.5.7 folder, a copy of v3.5.6>: ground for the Lapis Niger and the bankers' tables in the Forum. Nothing else moves. Sources: sources/forum-plan.md
import json,math,sys
D=sys.argv[1]+'/';J=lambda n:json.load(open(D+n+'.json'))
def save(n,o): json.dump(o,open(D+n+'.json','w'),ensure_ascii=False,separators=(',',':'))
L=J('landmarks');B={l['id']:l for l in L};A=B['aemilia'];C=B['curia'];r2=lambda v:round(v,2)
at=lambda o,u,v:[r2(o['x']+u*math.cos(o['yaw'])+v*math.sin(o['yaw'])),r2(o['z']-u*math.sin(o['yaw'])+v*math.cos(o['yaw']))]
def lot(id,name,x,z,yaw,w,d,h,**k):
    o=dict(id=id,name=name,x=x,z=z,yaw=round(yaw,4),w=w,d=d,h=h,floor=0,walkin=None,sourcesOpened=True,small=True,status='open',model='none',**k);o['entrances']=[dict(id='front',at=at(o,0,d/2),facing=round(yaw,4),basis='guess')];L.append(o)
lot('lapisniger','Lapis Niger',-8,-63.2,C['yaw'],4.4,3.4,1,kind='paving',hBasis='guess: a low white marble edging; no height in the sources',real=dict(size=[4,3]),source=['http://penelope.uchicago.edu/Thayer/E/Gazetteer/Places/Europe/Italy/Lazio/Roma/Rome/_Texts/PLATOP*/Sepulcrum_Romuli.html','https://it.wikipedia.org/wiki/Lapis_niger','https://de.wikipedia.org/wiki/Lapis_Niger'],note='black paving 4 x 3 m, laid square with the Curia, inside a low edging of white marble: fenced, not walked on')
x,z=at(A,-10.5,20)
lot('mensae','Bankers’ tables',x,z,A['yaw'],14,2.4,1,kind='tables',open=True,hBasis='guess: a table',source=['http://penelope.uchicago.edu/Thayer/E/Gazetteer/Places/Europe/Italy/Lazio/Roma/Rome/_Texts/PLATOP*/Tabernae_circa_Forum.html','https://en.wikipedia.org/wiki/Basilica_Aemilia'],note='a row of tables before the shops of the Basilica Aemilia, the old argentariae novae; open ground, people pass between them')
save('landmarks',L);M=J('meta');M['version']='v3.5.7';M['before']='v3.5.6';M['counts']['landmarks']=len(L);save('meta',M)
save('changes',dict(version='3.5.7',since='3.5.6',what=['ground for the Lapis Niger (lapisniger) and the bankers’ tables (mensae); nothing else changed'],left_out=['Temple of the deified Caesar','Temple of Vespasian and Titus'],before=J('changes')))
for l in L[-2:]: print(l['id'],l['x'],l['z'],round(math.degrees(l['yaw'])),l['w'],l['d'],l['h'],l['entrances'])
