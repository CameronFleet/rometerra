# ends356.py <v3.5.6 folder, a copy of v3.5.5>: the two lanes at the new stair by the Clivus Scauri carry their own heights, so that the stair's landings are level.
import json,math,sys
D=sys.argv[1]+'/';J=lambda n:json.load(open(D+n+'.json'))
def save(n,o): json.dump(o,open(D+n+'.json','w'),ensure_ascii=False,separators=(',',':'))
R=J('roads');H=J('hills');RR={r['id']:r for r in R}
def Y(x,z): a=(x-H['origin'][0])/H['step'];c=(z-H['origin'][1])/H['step'];i,j=int(a),int(c);u,v=a-i,c-j;n=H['columns'];k=j*n+i;q=H['heights'];return (q[k]*(1-u)+q[k+1]*u)*(1-v)+(q[k+n]*(1-u)+q[k+n+1]*u)*v
bed=lambda x,z:(Y(x,z)+sum(Y(x+r*math.cos(k*math.pi/4),z+r*math.sin(k*math.pi/4)) for r in(3,6,9) for k in range(8)))/25 # as the game lays a street
S=RR['steps-clivus-scauri']
def own(i,y0,y1,flat0=0,flat1=0):
    r=RR[i];p=r['pts'];s=[0]
    for a,b in zip(p,p[1:]): s.append(s[-1]+math.dist(a,b))
    r['y']=[round(y0+(y1-y0)*max(0,min(1,(q-flat0)/(s[-1]-flat0-flat1))),2) for q in s];r['own']=True;print(i,'own heights',r['y'][0],'to',r['y'][-1],'over %.0f m'%s[-1])
own('clivus-scauri-foot',bed(*RR['clivus-scauri-foot']['pts'][0]),S['top'],6,5)
own('clivus-scauri-circus',S['foot'],bed(*RR['clivus-scauri-circus']['pts'][-1]),5,3)
save('roads',R);M=J('meta');M['version']='v3.5.6';M['before']='v3.5.5';M['withdrawn']=[M['withdrawn'],dict(version='v3.5.5',why='the new stair by the Clivus Scauri did not meet its landings')] if isinstance(M['withdrawn'],dict) else M['withdrawn'];save('meta',M);save('changes',dict(version='3.5.6',since='3.5.5',what=['the two lanes at the new stair carry their own heights'],before=J('changes')))
