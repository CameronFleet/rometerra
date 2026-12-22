# feet331.py <folder, a copy of v3.3> <feet.json>: v3.3.1. Things at the feet of the main stairs and finds near the top of a climb.
import json,sys
D=sys.argv[1]+'/';J=lambda n:json.load(open(D+n+'.json'));F=json.load(open(sys.argv[2]))
def save(n,d): open(D+n+'.json','w').write(json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('},{','},\n{'))
X=J('dressing');isfoot=lambda q:q['at'].startswith('steps')
X['feet']=[q for q in F['pieces'] if isfoot(q)];X['finds']=[q for q in F['pieces'] if not isfoot(q)];X['findPlaces']=F['finds']
X['about']+=' feet, finds: kit is given in each row; at: the stair, or the id in findPlaces. findPlaces: at is the middle, no planting within r of it, open is the side one comes in from.'
for k in('flanks','washing'):
    for q in X[k]: q['group']='outer' if ((q['x']-10)**2+q['z']**2)**.5>700 else 'inner'
X['about']+=' group on flanks and washing: outer is more than 700 m from the Forum, the first to leave out if the phone struggles.'
save('dressing',X)
M=J('meta');M['version']='v3.3.1';save('meta',M)
C=J('changes');first={}
for q in F['pieces']: first.setdefault(q['at'],[q['x'],q['z']])
save('changes',dict(version='3.3.1',since='3.3',what=['Things at the feet of the main stairs: dressing.json, feet','Four finds near the top of a climb: dressing.json, finds and findPlaces'],houses='none changed',roads='none changed',ground='none changed',check=[dict(id=k,at=next((f['at'] for f in F['finds'] if f['id']==k),first[k]),**F['spots'][k]) for k in F['spots']],before=C))
print({k:len(X[k]) for k in('feet','finds','findPlaces')})
