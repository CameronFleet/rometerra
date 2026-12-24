import {writeFileSync} from 'fs';const W=new URL('./wt/',import.meta.url).href
const imp=f=>import(W+f+'.js');const {unpack}=await import(W+'landmark-view.js').catch(e=>{console.log(e.message);process.exit(1)});const {room}=await imp('town-mesh')
const meta={},chunks=[];let off=0
const put=(name,v,c,i)=>{const b=[Buffer.from(v.buffer),Buffer.from(c.buffer),Buffer.from(i.buffer)];meta[name]={at:off,n:v.length/3,m:i.length};for(const x of b){chunks.push(x);off+=x.length}
 let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let k=0;k<v.length;k++){lo[k%3]=Math.min(lo[k%3],v[k]);hi[k%3]=Math.max(hi[k%3],v[k])}meta[name].lo=lo.map(x=>+x.toFixed(1));meta[name].hi=hi.map(x=>+x.toFixed(1))}
for(const [name,fs] of Object.entries({colosseum:['great-colosseum-outside','great-colosseum-inside','great-colosseum-awning'],capitol:['great-capitol-temple','great-capitol-terrace'],castor:['great-castor-podium','great-castor-temple','great-castor-roof','great-castor-riders'],saturn:['great-saturn-podium','great-saturn-temple','great-saturn-roof'],divi:['great-divi-podium','great-divi-temple','great-divi-roof']})){
 const V=[],C=[],I=[];let base=0
 for(const f of fs)for(const m of (await imp(f)).take()){const g=unpack(m),p=g.attributes.position.data.array,t=g.attributes.color.data.array,ix=g.index.array
  for(let i=0;i<m.corners;i++){for(let k=0;k<3;k++)V.push(p[i*4+k]*m.unit+m.mid[k]);for(let k=0;k<4;k++)C.push((t[i*4+k]/255)**2*(k<3?1.35:1))}
  for(const q of ix)I.push(q+base);base+=m.corners}
 put(name,new Float32Array(V),new Float32Array(C),new Uint32Array(I))}
for(const [pre,far,near,want] of [['','houses-far',null,/^(balcony|balconyLow|tower|towerLow|leaning|upright|cottage)$/],['w-','kit-wall-far','kit-wall-near',/wall-(a|tower|gate-three)$/],['b-','kit-bridges-far','kit-bridges-near',/aq/],['g-','gardens-far',null,/statue|obelisk|dome/]]){
 const m=await imp(far),k=room(m.plan),t=m.take();for(const v of ['far','mid'])if(t[v])k.fill(v,t[v])
 if(near){const u=(await imp(near)).take();for(const v of ['mid','near'])if(u[v])k.fill(v,u[v]);if(!u.near&&!u.mid)k.fill('near',u)}
 for(const id in k.models){if(!want.test(id))continue;const [s,n]=k.models[id][near?'near':'mid'],u=k.models[id].u,map=new Map(),V=[],C=[],I=[]
  for(let i=s;i<s+n;i++){const q=k.index[i];if(!map.has(q)){map.set(q,map.size);for(let a=0;a<3;a++)V.push(k.pos[q*4+a]*u);for(let a=0;a<4;a++)C.push(((k.tint[q*4+a]&252)/255)**2*(a<3?1.35:1))}I.push(map.get(q))}
  put(pre+id,new Float32Array(V),new Float32Array(C),new Uint32Array(I))}}
writeFileSync(new URL('geo/geo.bin',import.meta.url),Buffer.concat(chunks));writeFileSync(new URL('geo/geo.json',import.meta.url),JSON.stringify(meta))
for(const[k,m]of Object.entries(meta))console.log(k,m.n,m.lo.join(),m.hi.join())
