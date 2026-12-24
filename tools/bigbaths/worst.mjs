// The kits' triangles in the picture round the five great baths, by town-batch.js's own rules (choose), without drawing anything.
globalThis.location??={search:'',hash:''}; process.env.ROME_MAP='2'
import { createRequire } from 'node:module'
const R=process.argv[2],P=process.argv[3],GAP=+(process.argv[4]||10); const T0=await import(createRequire(R+'/x.js').resolve('three')),T=T0.Matrix4?T0:T0.default
const {objects,walkable,elevation:e1}=await import(R+'/world.js'),{elevation}=await import(R+'/geography.js'),{thingsOf}=await import(R+'/kit-view.js')
import { readFileSync } from 'node:fs'
const mine=JSON.parse(readFileSync(R+'/../bb-things-bath.json')),theirs=JSON.parse(readFileSync(R+'/../bb-things-porticoes.json')).filter(o=>o.k.startsWith('port-'));const things=[...mine,...theirs];for(const o of things){o.n=o.k.split('-')[0];o.ball=new T.Sphere(new T.Vector3(o.x,o.y,o.z),o.r+1)};console.log('things',mine.length,'+ porticoes',theirs.length)
const cam=new T.PerspectiveCamera(process.env.WIDE?62:78,process.env.WIDE?1.6:393/659,0.5,600),fr=new T.Frustum(),m=new T.Matrix4(),MID=300,NEAR=110,MOST=16
function look(x,y,z,yaw,budget){cam.position.set(x,y,z);cam.lookAt(x-Math.sin(yaw)*10,y+0.3,z-Math.cos(yaw)*10);cam.updateMatrixWorld();fr.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 const s=[];let t=0,seen={};for(const o of things){const d=Math.hypot(o.x-x,o.y-y,o.z-z);if(d-o.r>440)continue;if(!fr.intersectsSphere(o.ball))continue;const a=Math.max(0,d-o.r*.7)*(o.small||1);if(a<MID*1.2)s.push([a,o]);else t+=o.cost[0]}
 s.sort((p,q)=>p[0]-q[0]);let left=budget,fine=0,miss=0;for(const [a,o] of s){let v=a<MID?1:0;if(a<NEAR&&fine<MOST){if(o.cost[2]<left){v=2;fine++}else miss++}left-=o.cost[v];t+=o.cost[v];seen[o.n]=(seen[o.n]||0)+o.cost[v]}return{t,miss,seen,fine}}
for(const id of ['constantine','trajan','neronis','agrippa','philip']){const o=objects.find(q=>q.kind===id),c=Math.cos(o.yaw),s=Math.sin(o.yaw);let best=null,over=0,views=0,missed=0,capped=0
 for(let u=-o.width/2-120;u<=o.width/2+120;u+=GAP)for(let v=-o.depth/2-120;v<=o.depth/2+120;v+=GAP){const x=Math.round(o.x+u*c+v*s),z=Math.round(o.z-u*s+v*c);if(!walkable(x,z))continue;const y=elevation(x,z)
  for(let k=0;k<12;k++){const yaw=k*Math.PI/6;for(const [up,back] of [[1.6,0],[7,18]]){const X=x+Math.sin(yaw)*back,Z=z+Math.cos(yaw)*back;views++;const free=look(X,y+up,Z,yaw,1e9),real=look(X,y+up,Z,yaw,60000);if(free.t>60000)over++;if(real.miss)missed++;capped=Math.max(capped,real.t);if(!best||free.t>best.t)best={t:free.t,x,z,k:k*30,up,seen:free.seen}}}}
 console.log(id,'views',views,'| worst with no limit',Math.round(best.t),'at',best.x,best.z,'dir',best.k,best.up<2?'eye':'behind him',JSON.stringify(best.seen),'| views over 60,000:',over,'| with the game\'s limit: worst',Math.round(capped),', views where something stays coarser:',missed)}
