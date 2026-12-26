import * as T from 'three'
import { group, shape, box } from '../parts/props.js'
import { colours, ease, mix } from './set.js'

const both = o=>{ o.traverse(m=>{ if (m.material) m.material.side = T.DoubleSide }); return o }

// The two carved faces and the space at knee height, in metres from the middle of the stone.
export const heads = { mother:[-.29,.4,.2], father:[.29,.43,.21], gap:[0,-.42,.16] }
export function relief(u,v) {
  let z = 0
  for (const [x,y,r] of [heads.mother,heads.father]) {
    const d = Math.hypot((u-x)/r,(v-y)/(r*1.25))
    if (d<1) z = Math.max(z,.12*Math.sqrt(1-d*d))
  }
  return z
}
// What the stone leaves on wet linen: outline, brows, eyes, nose, mouth, hair.
function print(u,v,k) {
  let ink = 0
  for (const [name,[x,y,r]] of Object.entries(heads)) {
    const a = (u-x)/r, b = (v-y)/(r*1.25), d = Math.hypot(a,b)
    const line = (on,w=1)=>{ if (on) ink = Math.max(ink,w*k(name)) }
    line(Math.abs(d-1)<.085)
    if (name==='gap') continue
    line(d<1 && b>.55+.12*Math.cos(a*7),.75)
    line(Math.hypot(Math.abs(a)-.36,(b-.12)*1.3)<.12)
    line(Math.abs(b-.34)<.05 && Math.abs(Math.abs(a)-.36)<.2)
    line(Math.abs(a)<.05 && b<.1 && b>-.25)
    line(Math.abs(b+.48-.12*a*a)<.055 && Math.abs(a)<.3)
  }
  return ink
}
export function stone(root,x,y,z) {
  const g = group(root,x,y,z)
  box(g,colours.stone,0,0,-.12,1.32,1.9,.24)
  box(g,0xcdbb9b,0,-1.02,-.08,1.5,.18,.42)
  box(g,0xcdbb9b,0,1,-.1,1.44,.12,.34)
  for (const [i,[a,b,r]] of [heads.mother,heads.father].entries()) {
    const head = group(g,a,b,0), c = 0xd8bd90
    const ball = shape(head,new T.SphereGeometry(r,18,14),c,0,0,0)
    ball.scale.set(1,1.25,.55)
    const hair = shape(head,new T.SphereGeometry(r*1.04,18,8,0,Math.PI*2,0,1.05),0xa5835a,0,.01,0)
    hair.scale.set(1.03,1.27,.6)
    for (const s of [-1,1]) box(head,0x6d5840,s*r*.36,.035,r*.5,.05,.03,.02)
    box(head,c,0,-.02,r*.56,.032,.09,.045)
    box(head,0x8a6d4d,0,-.125,r*.45,.09,.018,.03)
    if (!i) shape(head,new T.SphereGeometry(.075,12,8),0xa5835a,0,r*1.35,0)
  }
  // The place left for the youngest is smooth and pale.
  const [a,b,r] = heads.gap
  const blank = shape(g,new T.CylinderGeometry(r*1.05,r*1.05,.02,28),0xfaf1dd,a,b,.005)
  blank.rotation.x = Math.PI/2
  blank.scale.z = 1.25
  return g
}
// One piece of linen, 1.26 by 1.62. at(u,v) gives its place, k how far each face has come through.
export function cloth(parent) {
  const g = new T.PlaneGeometry(1.26,1.62,63,81), pos = g.attributes.position, home = pos.array.slice()
  const tint = new Float32Array(pos.count*3)
  g.setAttribute('color',new T.BufferAttribute(tint,3))
  const m = new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8}))
  m.material.defines = { RIGID_BODY:1 }
  m.name = 'wet linen'
  m.frustumCulled = false
  parent.add(m)
  const wet = new T.Color(colours.wet), dry = new T.Color(colours.sheet), ink = new T.Color(colours.ink), c = new T.Color()
  let last
  return { mesh:m, draw(key,at,k,damp,extra=()=>0) {
    if (key===last) return
    last = key
    for (let i=0;i<pos.count;i++) {
      const u = home[i*3], v = home[i*3+1]
      pos.setXYZ(i,...at(u,v))
      c.copy(dry).lerp(wet,damp(u,v)).lerp(ink,Math.max(print(u,v,k),extra(u,v)))
      c.toArray(tint,i*3)
    }
    pos.needsUpdate = g.attributes.color.needsUpdate = true
    g.computeVertexNormals()
    g.computeBoundingSphere()
  } }
}

// A sheet with somebody under it: round top, no face, folds down to the hem.
export function shroud(parent,{ h=1.9, r=.34, hem=.62, sleeves=false, color=colours.sheet, folds=7 }={}) {
  const g = group(parent)
  const body = new T.CylinderGeometry(r,hem,h-r,56,8,true), p = body.attributes.position
  for (let i=0;i<p.count;i++) {
    const x = p.getX(i), z = p.getZ(i), a = Math.atan2(x,z), low = ease(.5-p.getY(i)/(h-r))
    const f = 1+low*(.13*Math.cos(a*folds)+.05*Math.sin(a*3))
    p.setXYZ(i,x*f,p.getY(i)+low*.05*Math.cos(a*folds*2),z*f)
  }
  body.computeVertexNormals()
  shape(g,body,color,0,(h-r)/2,0)
  shape(g,new T.SphereGeometry(r,28,14,0,Math.PI*2,0,Math.PI/2),color,0,h-r,0)
  // Damp streaks and a darker seam keep the shape apart from any wall.
  for (let i=0;i<9;i++) {
    const a = i*Math.PI*2/9+.2
    const s = box(g,colours.wet,Math.sin(a)*mix(r,hem,.42)*1.06,(h-r)*.52,Math.cos(a)*mix(r,hem,.42)*1.06,.05,(h-r)*.62,.02)
    s.rotation.set(0,a,0)
    s.rotateX(-Math.atan((hem-r)/(h-r)))
  }
  g.sleeves = []
  if (sleeves) for (const s of [-1,1]) {
    const arm = group(g,s*r*.8,(h-r)*.93,0)
    shape(arm,new T.CylinderGeometry(r*.3,r*.52,h*.56,16,1,true),colours.wet,0,-h*.27,0)
    arm.rotation.z = s*.42
    g.sleeves.push(arm)
  }
  return both(g)
}
// Pulled off and dropped.
export function heap(parent,x,y,z,s=1) {
  const g = group(parent,x,y,z)
  for (let i=0;i<7;i++) {
    const m = shape(g,new T.SphereGeometry(.2,12,8),i%2?colours.sheet:colours.wet,.17*Math.sin(i*2.4),.06+.02*(i%3),.13*Math.cos(i*2.4))
    m.scale.set(1,.42,.8)
    m.rotation.y = i
  }
  g.scale.setScalar(s)
  return g
}

// Letters from straight strokes on a 2 by 4 grid.
const strokes = {
  S:[[2,4,0,4],[0,4,0,2],[0,2,2,2],[2,2,2,0],[2,0,0,0]], E:[[0,0,0,4],[0,4,2,4],[0,2,1.6,2],[0,0,2,0]],
  X:[[0,0,2,4],[0,4,2,0]], T:[[1,0,1,4],[0,4,2,4]], V:[[0,4,1,0],[1,0,2,4]], I:[[1,0,1,4]], F:[[0,0,0,4],[0,4,2,4],[0,2,1.6,2]]
}
export function letter(parent,char,x,y,size=.2,color=colours.ink) {
  const g = group(parent,x,y,0)
  for (const [a,b,c,d] of strokes[char]) {
    const l = Math.hypot(c-a,d-b)
    const m = box(g,color,((a+c)/2-1)*size/4,((b+d)/2-2)*size/4,0,size*.13,l*size/4+size*.13,.014)
    m.rotation.z = -Math.atan2(c-a,d-b)
  }
  return g
}
export function word(parent,text,size=.2,color) {
  const g = group(parent), letters = [...text].map((c,i)=>letter(g,c,(i-(text.length-1)/2)*size*.78,0,size,color))
  g.letters = letters
  return g
}
