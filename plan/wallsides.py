# wallsides.py <folder>: terrace walls whose high side is on the right (it must be on the left as one goes along, seen from above with z to the south), by the plan's own ground
import json,sys,math
D=sys.argv[1]+'/';H=json.load(open(D+'hills.json'));FF=json.load(open(D+'hills-fine.json'))
def grid(h,x,z):
    i=(x-h['origin'][0])/h['step'];j=(z-h['origin'][1])/h['step'];a,b=int(i),int(j)
    if i<0 or j<0 or a>=h['columns']-1 or b>=h['rows']-1: return None
    u,v=i-a,j-b;q=h['heights'];n=h['columns'];k=b*n+a;return (q[k]*(1-u)+q[k+1]*u)*(1-v)+(q[k+n]*(1-u)+q[k+n+1]*u)*v
def Y(x,z):
    for h in FF:
        y=grid(h,x,z)
        if y is not None: return y
    return grid(H,x,z) or 0
W=json.load(open(D+'retaining.json'));bad=[]
for w in W:
    s=[]
    for a,b in zip(w['pts'],w['pts'][1:]):
        l=math.dist(a,b)
        if l<.1: continue
        dx,dz=(b[0]-a[0])/l,(b[1]-a[1])/l
        for k in range(int(l)+1): x,z=a[0]+dx*k,a[1]+dz*k;s.append(Y(x+dz*2.5,z-dx*2.5)-Y(x-dz*2.5,z+dx*2.5))
    if s and sum(s)/len(s)<-.4: bad.append((w['id'],round(sum(s)/len(s),1)))
print(len(W),'walls,',len(bad),'the wrong way round:',bad)
