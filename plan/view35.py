# view35.py <folder>: what one sees of the Forum from Cicero's terrace; metres by which the sight line clears the lowest thing under it
import json,math,sys
s=open('palatine/los.py').read().replace('/v3.3.3/','/'+sys.argv[1]+'/');n={'__name__':'x'};exec(s,n)
L={l['id']:l for l in json.load(open(sys.argv[1]+'/landmarks.json'))};C=L['house-cicero'];c,q=math.cos(C['yaw']),math.sin(C['yaw']);loc=lambda u,v:(C['x']+u*c+v*q,C['z']-u*q+v*c);W=lambda o,u,v:(o['x']+u*math.cos(o['yaw'])+v*math.sin(o['yaw']),o['z']-u*math.sin(o['yaw'])+v*math.cos(o['yaw']))
T={'Rostra (platform, 3 m)':((L['rostra']['x'],L['rostra']['z']),3),'before the Rostra':(W(L['rostra'],0,8),.8),'middle of the square':((22,-8),.8),'Curia steps':(W(L['curia'],0,18),.8),'Curia roof, front (22 m)':(W(L['curia'],0,13),22),'Curia roof, ridge middle (22 m)':((L['curia']['x'],L['curia']['z']),22),'east end by the Regia':((44,10),.8),'player start':((0,3),.8)}
skip=[i for i in L if i.startswith('house-')]
for up,name,p in((2.6,'lookout, west end',loc(-23,16)),(0,'terrace, middle',loc(-23,0)),(0,'terrace, east end',loc(-23,-16))):
    for k,(t,h) in T.items():
        b=n['line'](p,24.2+up+1.6,t,h,skip+(['rostra'] if 'platform' in k else ['curia'] if 'roof' in k else []));print('%-20s %-24s %5.1f %s'%(name,k,b[0],b[1]))
