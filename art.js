import * as T from 'three'
import {objects,sites} from './world.js'
const pi=Math.PI,tau=2*pi
let seed=29
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const pick=a=>a[Math.floor(rand()*a.length)]
const stone=0xf5dfbc,ivory=0xfff1ce,trim=0xd3ab80,shadow=0x9e6a50,brick=0xcc643c,red=0xb62522,wine=0x801d22,gold=0xffbf45,wood=0x844128,dark=0x492421,leaf=[0x739340,0x527939,0x90a33d,0x405e36,0xb1b947]
const material=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,side:T.DoubleSide})
let pos=[],colors=[]
const shapes=new Map()
function shape(id,make,x,y,z,w,h,d,color,rz=0,ry=0,rx=0){
 if(!shapes.has(id)){
  const g=make()
  shapes.set(id,(g.index?g.toNonIndexed():g).getAttribute('position'))
 }
 const p=shapes.get(id),c=new T.Color(color)
 const v=new T.Vector3(),rot=new T.Euler(rx,ry,rz,'YXZ')
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);v.x*=w;v.y*=h;v.z*=d
  if(rx||ry||rz)v.applyEuler(rot)
  pos.push(x+v.x,y+v.y,z+v.z);colors.push(c.r,c.g,c.b)
 }
}
const box=(...args)=>shape('box',()=>new T.BoxGeometry(),...args)
const rock=(x,y,z,w,h,d,c,r=0,angle=0)=>shape('rock',()=>new T.DodecahedronGeometry(1),x,y,z,w,h,d,c,r,angle)
function cyl(x,y,z,r,h,c,n=12,ratio=1,rot=0,angle=0,tilt=0){
 shape(n+':'+ratio,()=>new T.CylinderGeometry(ratio,1,1,n),x,y,z,r,h,r,c,rot,angle,tilt)
}
function batch(parent,x=0,y=0,z=0,mat=material){
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geom.computeVertexNormals()
 const m=new T.Mesh(geom,mat)
 m.position.set(x,y,z)
 m.castShadow=m.receiveShadow=true
 parent.add(m);pos=[];colors=[]
 return m
}
function surface(draw,size=256){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=size
 draw(canvas.getContext('2d'),size)
 const tx=new T.CanvasTexture(canvas)
 tx.colorSpace=T.SRGBColorSpace
 return tx
}
const shade=surface((ctx,n)=>{
 const g=ctx.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2)
 g.addColorStop(0,'#36152799');g.addColorStop(.65,'#481c273d');g.addColorStop(1,'#51283300')
 ctx.fillStyle=g;ctx.fillRect(0,0,n,n)
})
const spotMat=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false})
const plane=new T.PlaneGeometry()
export function spot(group,x,z,w,d){
 const m=new T.Mesh(plane,spotMat);m.rotation.x=-pi/2;m.scale.set(w,d,1);m.position.set(x,.054,z);group.add(m);return m
}
const banner=surface((c,n)=>{
 c.scale(n/256,n/256)
 c.fillStyle='#af1820';c.fillRect(0,0,256,256)
 c.fillStyle='#ffcb57'
 for(const x of [7,243])c.fillRect(x,0,5,256)
 c.font='bold 57px Georgia';c.textAlign='center';c.fillText('SPQR',128,175)
 c.fillRect(32,193,192,3)
 for(let s of [-1,1]){
  c.save();c.translate(128,85);c.scale(s,1)
  for(let i=0;i<5;i++){
   c.beginPath();c.moveTo(0,-20+i*6);c.lineTo(101-i*12,-49+i*16);c.lineTo(85-i*12,-30+i*15);c.lineTo(0,10+i*5);c.fill()
  }
  c.restore()
 }
 c.beginPath();c.ellipse(128,80,15,36,0,0,tau);c.fill()
 c.fillRect(30,223,196,7)
})
function flag(g,x,y,z,w=1.25,h=2.55){
 box(x,y,z,w+.44,.09,.11,gold)
 for(const s of [-1,1])rock(x+s*(w/2+.24),y,z,.105,.105,.105,gold)
 const m=new T.Mesh(plane,new T.MeshStandardMaterial({map:banner,side:T.DoubleSide}))
 m.position.set(x,y-h/2,z);m.scale.set(w,h,1);m.castShadow=true;g.add(m)
 for(let i=-3;i<=3;i++)box(x+i*w/7,y-h-.05,z,w/7,.18,.05,i%2===0?gold:red)
}
function column(x,z,y,h,r){
 for(const [v,a,b,c] of [[.12,1.44,.24,stone],[.3,1.22,.15,ivory],[.45,1.11,.14,trim],[h-.5,1.1,.14,trim],[h-.32,1.29,.21,ivory],[h-.12,1.5,.21,stone]])cyl(x,y+v,z,r*a,b,c,12)
 cyl(x,y+h/2,z,r,h-.72,ivory,16,.92)
 for(let i=0;i<12;i++){
  const t=i*pi/6
  cyl(x+Math.cos(t)*r*.92,y+h/2,z+Math.sin(t)*r*.92,r*.09,h-.9,stone,5)
 }
}
function roof(w,d,y){
 const rise=w*.23,a=Math.atan(.46)
 for(let s of [-1,1]){
  box(s*w/4,y+rise/2,0,w*.56,.28,d,brick,-s*a)
  for(let z=-d/2;z<d/2;z+=.26)box(s*w/4,y+rise/2+.14,z,w*.56,.08,.105,pick([0xe37c47,0xc55230,0xcf5935]),-s*a)
  for(let i=0;i<6;i++)box(s*w*(i+.5)/24,y+rise*(1-(i+.5)/6)*.5-.13,0,w/12,rise*(1-(i+.5)/6)+.21,d-.45,stone)
 }
 box(0,y+rise+.16,0,.27,.2,d+.18,0xf18c53)
}
function temple(g){
 for(let i=0;i<7;i++)box(0,.115+i*.214,-i*.22,13.4-i*.22,.235,11-i*.44,i%2?stone:ivory)
 box(0,4.2,-2.35,9,5.4,5,0xe9ba88)
 box(0,3.78,.18,3.2,4.6,.2,wood)
 for(let i=-1;i<=1;i++)box(i*1.55,3.8,.3,.09,4.55,.12,gold)
 for(let i=0;i<6;i++){
  const x=(i-2.5)*2.16
  column(x,2.1,1.48,5.55,.42)
  if(i===0||i===5)for(let j=1;j<=3;j++)column(x,2.1-j*2.2,1.48,5.55,.42)
 }
 for(let i=0;i<5;i++)box(0,7.12+i*.18,-1.12,12.9+(i%2)*.45,.19,7.95+(i%2)*.4,[trim,ivory,red,wine,stone][i])
 for(let x=-6.3;x<6.5;x+=.38)box(x,7.86,3.1,.2,.23,.33,ivory)
 roof(14,9,8.2)
 for(let s of [-1,1]){
  box(s*3.47,9.79,3.37,7.8,.32,.4,ivory,-s*.431)
  flag(g,s*4.32,6.83,2.62,1.22,3.55)
  for(let i=0;i<4;i++)rock(s*(1.2+.86*i),9.16-.13*i,3.26,.52,.68-.12*i,.26,trim)
 }
 cyl(0,9.48,3.39,.88,.2,trim,24,1,0,0,pi/2)
 cyl(0,9.48,3.51,.68,.18,gold,20,1,0,0,pi/2)
}
function house(w,d,v){
 const h=[6,7.6,5.8][v]
 box(0,h/2,0,w,h,d,[0xe9a568,0xefce93,0xffdeb2][v])
 box(0,.72,0,w+.05,1.44,d+.05,[red,0xb45236,0x39817c][v])
 for(const y of [1.42,3.44,h])box(0,y,0,w+.2,.18,d+.2,ivory)
 for(let s of [-1,1]){
  for(let i=-w/2+1;i<w/2;i+=2){
   box(i,h-1.5,s*d/2,.88,1.5,.12,dark)
   box(i,h-2.26,s*(d/2+.06),1.12,.17,.36,stone)
   for(let j=-1;j<=1;j++)box(i+j*.28,h-1.5,s*(d/2+.07),.06,1.55,.09,wood)
  }
  for(let z=-d/2+1;z<d/2;z+=2){
   box(s*w/2,h-1.5,z,.12,1.5,.88,dark)
   box(s*(w/2+.06),h-2.26,z,.36,.17,1.12,stone)
  }
  box(0,1.55,s*d/2,2,3.1,.21,wood)
  box(0,3.1,s*d/2,2.5,.26,.6,stone)
 }
 roof(w+.85,d+.9,h+.24)
}
function arch(g){
 for(let s of [0,6]){
  box(s,3,0,1.85,6,3,stone)
  for(let y of [.25,.65,4.1,5.9])box(s,y,0,2.16,.32,3.3,ivory)
  for(let x of [-.72,.72])column(s+x,1.49,.5,3.6,.18)
 }
 for(let i=0;i<=16;i++){
  const t=pi*i/16
  box(3+2.5*Math.cos(t),4+2.5*Math.sin(t),0,.51,.94,3.11,i%2?ivory:stone,t-pi/2)
 }
 box(3,7,0,8,1.38,3,stone)
 box(3,7.74,0,8.5,.28,3.43,ivory)
 box(3,7.04,1.53,4,.74,.08,trim)
 for(let i=0;i<11;i++)box(1.5+i*.3,7,1.59,.12,.35,.07,gold)
 for(let x of [0,6])flag(g,x,5.77,1.71,.96,2.5)
}
function vase(x,y,z,r,col=brick){
 cyl(x,y+.55*r,z,.6*r,1.1*r,col,10,1.65)
 cyl(x,y+1.38*r,z,r,.56*r,col,10,.67)
 cyl(x,y+1.7*r,z,.8*r,.18*r,shadow,10)
 cyl(x,y+1.8*r,z,.65*r,.04*r,dark,10)
 cyl(x,y+r,z,r,.16*r,trim,10)
}
function flowers(){
 vase(0,0,0,.5)
 for(let i=0;i<21;i++){
  const a=rand()*tau,r=rand()*.54
  rock(r*Math.cos(a),1,r*Math.sin(a),.24,rand()*.43+.18,.25,pick(leaf),rand()-.5)
  rock(r*Math.cos(a),1.31+rand()*.23,r*Math.sin(a),.12,.11,.12,pick([0xf93525,0xffb722,0xff734b,0xfff3cd]))
 }
}
function tree(kind){
 if(kind==='cypress'){
  let h=4+rand()*2
  cyl(0,1,0,.2,2,wood)
  for(let i=0;i<5;i++){
   let r=.82-i*.115
   rock(0,1.65+i*h/5,0,r,h*.32,r,[0x193d32,0x254c32,0x2a5834,0x406d36,0x608538][i],.05*i,rand())
  }
 }else{
  const olive=kind==='olives',h=olive?2:5+rand()
  cyl(0,h/2,0,.33,h,wood,8,.69,.07)
  for(let i=0;i<9;i++){
   const a=i*2.4,r=olive?1:2.45,x=r*Math.cos(a),z=r*Math.sin(a)
   cyl(x*.42,h,z*.42,.16,r*1.3,wood,7,.5,-.98,-a)
   rock(x*.73,h+.7+rand()*.72,z*.73,r*.82,r*.57,r*.8,pick(olive?[0x849747,0x637c41,0xb7bb58]:leaf),rand()*.3,a)
   if(olive)for(let j=0;j<6;j++)rock(x+rand()-.5,h+.35+rand(),z+rand()-.5,.09,.14,.08,dark)
  }
 }
}
function stall(v){
 const col=[red,0x237c7a,0xe18a24][v]
 for(let s of [-1,1])for(let t of [-1,1])cyl(s*1.86,1.64,t*1.29,.078,3.3-t*.42,wood,8)
 box(0,1,0,4.1,.16,2.55,wood)
 box(0,.51,0,3.84,1,2.36,col)
 for(let i=-5;i<=5;i++){
  let c=i%2?col:ivory
  box(i*.41,3.33,0,.414,.088,3.39,c,0,0,.24)
  box(i*.41,2.77,1.64,.414,.36,.09,c)
  rock(i*.41,2.59,1.64,.225,.17,.06,c)
 }
 for(let x of [-1.42,0,1.42]){
  box(x,1.13,.29,1.24,.25,1.63,0xad6030)
  for(let j=0;j<24;j++)rock(x+rand()-.5,1.34+rand()*.27,rand()*1.28-.35,.159,.16,.16,pick(x<0?[0xffb219,0xff8923]:x>0?[0x86ae35,0xc3c94e]:[red,0xeb3520]))
 }
 vase(-1.6,0,1.51,.31)
}
function fountain(){
 cyl(0,.12,0,2.32,.24,trim,12)
 cyl(0,.4,0,2.13,.58,stone)
 cyl(0,.74,0,2.23,.18,ivory)
 cyl(0,.85,0,1.96,.05,0x2abfbf,48)
 cyl(0,1.41,0,.48,1.23,stone,12,.62)
 cyl(0,1.97,0,.42,.38,ivory,16,2.7)
 cyl(0,2.2,0,1.2,.15,stone,16)
 cyl(0,2.29,0,1.08,.06,0x49d4cf,24)
 cyl(0,2.52,0,.24,.57,ivory)
 rock(0,2.9,0,.33,.36,.33,gold)
 for(let i=0;i<12;i++){
  const t=i*tau/12
  box(Math.sin(t)*2.07,.824,Math.cos(t)*2.07,.025,.022,.33,trim,0,t)
  for(let j=0;j<10;j++){
   let r=1.05+j*.056
   rock(Math.sin(t)*r,2.3-j*j*.016,Math.cos(t)*r,.043,.075+j*.011,.049,0x99f5ee)
  }
 }
}
function feature(g,o){
 const {kind:k,w,d,variant:v}=o
 switch(k){
 case 'arch':arch(g);break
 case 'temple':temple(g);break
 case 'house':house(w,d,v);break
 case 'basilica':
  house(w,d,1)
  for(let z=-5;z<=5;z+=2)column(2.56,z,0,4,.3)
  box(2.68,4,0,1,.36,12,stone);break
 case 'pine':case 'cypress':case 'olives':tree(k);break
 case 'standard':
  cyl(0,2.36,0,.067,4.72,wood)
  cyl(0,.25,0,.32,.5,trim)
  rock(0,4.88,0,.16,.29,.16,gold)
  flag(g,0,4.52,.1);break
 case 'statue':
  box(0,.89,0,1.45,1.76,1.45,stone)
  for(let y of [.16,1.77])box(0,y,0,1.78,.32,1.78,ivory)
  cyl(0,2.96,0,.6,2.09,stone,8,.63)
  rock(0,4.36,0,.35,.46,.37,ivory)
  rock(.52,3.83,0,.63,.21,.2,stone,.51)
  rock(-.42,3.37,0,.28,.78,.36,ivory,.12);break
 case 'pot':flowers();break
 case 'stall':stall(v);break
 case 'water':fountain();break
 case 'grain':
  box(0,.06,0,4,.1,2.5,0x896233)
  for(let i=0;i<180;i++){
   let x=rand()*4-2,z=rand()*2.5-1.25,h=.69+rand()*.55
   box(x,h/2,z,.048,h,.045,0xcba042)
   rock(x,h,z,.085,.29,.085,pick([0xe6a832,0xffd450,0xffe781]),rand()-.5)
  }break
 case 'fish':
  for(let i=-4;i<=4;i++)box(i*.55-1.65,.18,0,.525,.28,2.3,wood)
  for(let z of [-1,1])for(let x of [-3.8,.5])cyl(x,.15,z,.14,1.4,shadow)
  vase(0,.35,.52,.39);break
 case 'clay':
  for(let i=0;i<34;i++)rock(rand()*2.7-1.35,.18,rand()*1.74-.87,.44,rand()*.62,.42,pick([shadow,brick,0xb34c2a]));break
 case 'crates':
  for(let i=0;i<3;i++){
   const x=i===0?-.5:.5,y=i>1?1.57:.53
   box(x,y,0,.99,1,1,0xad6837)
   for(let j of [-.4,.4])box(x,y+j,0,1.07,.15,1.08,wood)
   box(x,y,.51,.1,1.28,.05,trim,.73)
  }break
 case 'kiln':case 'oven':{
  const kiln=k==='kiln'
  cyl(0,.58,0,1.36,1.15,trim)
  rock(0,1.18,0,1.42,1.28,1.42,kiln?brick:stone)
  cyl(0,2.33,0,.46,1.13,shadow,8,.82)
  cyl(0,2.93,0,.5,.21,brick)
  box(0,1.15,1.33,1.37,.85,.16,dark)
  for(let i=0;i<13;i++)rock(rand()-.5,.97,1.46,.14,rand()*.54,.14,pick([0xff5a1a,0xffd451]))
  for(let i=0;i<3;i++)vase(-1.29,0,i*.57,.33)
  break}
 case 'board':
  for(let x of [-.67,.67])box(x,1,0,.13,2,.14,wood)
  box(0,1.56,0,1.81,1.15,.16,wood)
  for(let x of [-.4,0,.4])box(x,1.55,.12,.32,.63,.03,ivory,x*.34)
  box(0,2.16,0,1.94,.17,.37,brick);break
 }
}
export function person(id,cloak=false){
 const g=new T.Group(),body=new T.Group()
 const main=id==='hero',woman=['flavia','nia','livia'].includes(id)
 const [cloth,sash,hair,skin]=({
 hero:[ivory,cloak?0x763197:red,0x432321,0xe2925f],
 flavia:[ivory,0x158987,0x582622,0xdb865b],
 nia:[0x257883,0xf5af34,dark,0x9b5435],
 gaius:[brick,0x5b3230,0x53433a,0xab6041],
 titus:[0xdaa031,red,dark,0xc4794e],
 livia:[0xf9d192,0x99394d,0xe4cbac,0xdca57a],
 rufus:[0x4c6978,wine,wood,0xda8555]
 })[id]||[pick([0xb6553c,0x458ba1,0xf3d298,0xfbf0cf]),pick([wine,0xc18132,0x345645]),dark,0xc97c54]
 g.add(body)
 cyl(0,.9,0,.39,.74,cloth,10,.83)
 cyl(0,1.27,0,.328,.29,cloth,10,1.3)
 cyl(0,.96,0,.359,.144,wood,12)
 cyl(0,.604,0,.394,.056,sash,10)
 box(0,.98,.35,.16,.12,.04,gold)
 if(woman)cyl(0,.43,0,.435,.74,cloth,12,.81)
 rock(0,1.43,0,.5,.19,.41,sash)
 box(.05,1.26,.335,.178,.63,.056,sash,-.89)
 rock(-.24,1.42,.35,.086,.09,.056,gold)
 if(main||id==='rufus'){
  box(0,1,-.35,.86,1.13,.15,sash,0,0,.22)
  box(0,.45,-.48,.88,.074,.155,gold)
 }
 rock(0,1.826,0,.422,.47,.408,skin)
 for(let s of [-1,1]){
  rock(s*.394,1.815,0,.081,.123,.093,skin)
  box(s*.157,1.845,.373,.063,.103,.034,dark)
  box(s*.163,1.95,.36,.141,.039,.046,hair,.14*s)
  rock(s*.344,1.996,.084,.107,.194,.228,hair)
 }
 rock(0,1.78,.398,.074,.086,.077,skin)
 rock(0,2.096,-.032,.47,.317,.469,hair)
 for(let i=0;i<7;i++)rock(.13*(i-3),2.13+rand()*.074,.31-.022*(i-3)**2,.127,.134+rand()*.054,.142,hair)
 if(woman)rock(0,2.19,-.32,.32,.36,.34,hair)
 if(id==='titus'||id==='gaius')rock(0,1.64,.22,.35,.31,.26,hair)
 if(main||woman){
  cyl(0,2.097,0,.46,.056,main?gold:sash,16)
  for(let i=-3;i<=3;i++)rock(i*.12,2.135,.437-i*i*.019,.066,.11,.044,main?gold:sash,i*.32)
 }
 batch(body)
 const limbs=[]
 for(let s of [-1,1]){
  rock(0,-.14,0,.16,.21,.19,cloth)
  cyl(0,-.35,0,.12,.39,skin,8,.94)
  cyl(0,-.47,0,.129,.105,wood)
  rock(0,-.576,0,.142,.152,.138,skin)
  limbs.push(batch(body,s*.43,1.38,0))
  cyl(0,-.25,0,.13,.49,skin,8)
  cyl(0,-.44,0,.144,.25,wood,8)
  box(0,-.55,.06,.27,.15,.415,dark)
  limbs.push(batch(g,s*.178,.66,0))
 }
 g.scale.setScalar(main?1:.92)
 return {g,body,limbs}
}
export function city(scene){
 seed=912
 const cut=[],actors={},picks=[],walkers=[]
 function pickable(id,g,w,h,d){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({visible:false}))
  m.position.set(g.position.x,h*.5,g.position.z);scene.add(m);m.name=id;picks.push(m)
 }
 box(2,-.66,0,54,1.26,52,0xbc986f)
 for(const {x,z,w,d,kind} of objects){
  if(!['house','basilica','temple'].includes(kind))continue
  box(x,.11,z,w,.19,d,trim)
  box(x,.21,z,w-.18,.06,d-.18,stone)
 }
 for(let j=-22;j<=22;j++){
  const z=j*1.05
  for(let i=-13;i<=13;i++){
   const x=i*1.94+(j%2)*.97
   if(x < -24.23)continue
   const grass=z>6.6&&x>-10&&x<7&&z<18.6&&Math.abs(x-1)>1.45&&Math.abs(z-10.5)>.67
   const path=Math.abs(x-7)<2||Math.abs(z+1)<1.6||x< -16
   const c=grass?pick([0x94a94b,0x9bad50,0xa9b657]):path?pick([0xd5b58f,0xe8cda1,0xdfbf94]):pick([0xf0d4ac,0xe9cca4,0xefd7b6,0xf5dcb2,0xe6c6a1])
   box(x,.003,z,1.915,.075,1.022,c)
   if(grass)for(let u=0;u<12;u++)rock(x+rand()*1.89-.94,.1,z+rand()-.5,.047,rand()*.23,.064,pick(leaf),rand())
   if(rand()<.52)for(let u=0;u<3;u++)box(x+rand()*.6,.046,z+rand()*.36,.04+rand()*.16,.006,.028,grass?leaf[4]:0xc8a57e,0,rand()*.45)
  }
 }
 for(let x of [-9.3,3.04])for(let i=-7;i<8;i++){
  box(x,.046,i,.25,.006,.986,0xc58661)
  box(x,.051,i,.13,.005,.13,stone,0,.785)
 }
 for(let i=0;i<42;i++){
  box(-24.56,.11,i-20,.56,.27,.96,stone)
  for(let s of [-1,1])box(i-17,.23,s<0?-19.76:20.76,.98,.54,.52,stone)
  box(24.7,.23,i-20,.5,.55,.97,stone)
 }
 box(-35,-.44,0,20,.2,90,0x268e98)
 box(-44,-.39,0,22,.9,100,0xcb996a)
 box(12,-.56,0,74,1,100,0xe0b68b)
 for(let i=-30;i<=30;i++){
  box(-33.1,-.06,i*1.45,.51,.8,1.425,i%2?stone:trim)
  if(i%4===0)cyl(-33.5,.27,i*1.45,.28,1.35,shadow,8)
 }
 for(let i=0;i<540;i++)box(-25-rand()*7.9,-.33,rand()*60-30,.2+rand()*1.8,.02,.065,pick([0x52c5bf,0x56aca8,0x2c999d,0x8fddd2]))
 const ground=batch(scene);ground.castShadow=false
 const backdrop=[]
 for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){
  if(Math.abs(j)<3&&Math.abs(i)<3||i===-3)continue
  backdrop.push({kind:'house',w:8+rand()*2,d:7+rand()*2,x:i*10,z:j*9,variant:i===0?0:Math.floor(rand()*3)})
 }
 for(let o of objects.concat(backdrop)){
  const {kind:k,x,z,w,d}=o,s=sites[k]
  if(k==='pier')continue
  if(s&&['talk','trade'].includes(s.type)){
   const a=person(k);actors[k]=a;a.g.position.set(x,.05,z);a.g.rotation.y=k==='titus'?-1.4:.47
   scene.add(a.g);spot(scene,x,z,1.92,1.34);pickable(k,a.g,1.27,2.44,1.21)
   continue
  }
  const g=new T.Group()
  g.position.set(x,0,z);scene.add(g)
  feature(g,o)
  const mesh=batch(g)
  mesh.geometry.computeBoundingBox()
  const h=mesh.geometry.boundingBox.max.y
  if(s)pickable(k,g,w+.3,h,d+.3)
  if(!backdrop.includes(o)||Math.abs(x)<34&&Math.abs(z)<32){
    spot(scene,x,z,w*1.68+1,d*1.66+1)
    if(s){
     mesh.material=material.clone()
     mesh.material.transparent=true
     mesh.material.forceSinglePass=true
    }
    cut.push({g,mesh,x,z,w,d,h,k})
  }
 }
 for(const [x,z,X,Z] of [[-9,-1,-2,-1],[3,-7,9,-7],[-8,7,-6,7],[6,6,12,6],[-20,-7,-20,-1],[14,-6,20,-6],[3,15,3,19],[-15,0,-9,0]]){
  const a=person('citizen')
  a.g.scale.setScalar(.84);scene.add(a.g);a.shade=spot(scene,x,z,1.64,1.18)
  walkers.push({...a,x,z,X,Z})
 }
 return {cut,actors,picks,walkers}
}

// The ferryman's skiff stays in the river. Grain barges return with the ledger resolved.
export function boats(scene){
 const fleet=[]
 for(let i=0;i<3;i++){
  const hull=new T.Group()
  scene.add(hull)
  for(let j=-7;j<=7;j++){
   const taper=1-j*j*.016
   box(0,.14,j*.46,taper*2.47,.41,.48,wood)
   for(const sign of [-1,1]){
    box(sign*taper*1.22,.41+j*j*.006,j*.46,.15,.68,.51,i?red:0x295a56)
    box(sign*taper*1.22,.78+j*j*.006,j*.46,.18,.081,.51,0xe9b56b)
   }
  }
  for(let j of [-1,1]){
   box(0,.84,j*2.4,1.57,.13,.6,shadow)
   box(0,.87,j*3.36,.47,1.15,.18,wood)
  }
  if(i){
   for(let x of [-.48,.48])for(let j=-2;j<=2;j++){
    const z=j*.83
    rock(x,.92,z,.51,.68,.5,0xe9bc79)
    cyl(x,1.47,z,.18,.2,wood)
    cyl(x,1.62,z,.16,.24,stone,8,1.6)
   }
  }else{
   for(let z of [-1,0,1])box(0,.72,z,2.27,.16,.36,shadow)
   vase(.12,.81,1,.39)
  }
  cyl(0,1.98,-1.93,.077,3.5,wood)
  box(0,3.59,-1.96,2.59,.093,.092,wood)
  for(let j=-3;j<=3;j++)box(j*.337,2.77,-1.93,.34,1.57,.074,j%2?ivory:(i?red:0x188b91))
  batch(hull)
  hull.scale.setScalar(i?1:.77)
  hull.position.set([-30,-28,-32][i],-.32,[-5,4,10][i])
  fleet.push(hull)
 }
 return fleet
}
