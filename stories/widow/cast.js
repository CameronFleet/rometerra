import { BufferGeometry, Color, ConeGeometry, CylinderGeometry, Float32BufferAttribute, SphereGeometry, TorusGeometry } from 'three'
import { box, group, person, shape, V } from '../parts/props.js'

export const black = 0x1d1a24, white = 0xfff8e6, red = 0xc92a1e, gold = 0xf2b84b, oak = 0x74452a
export const cloth = 0xb5532f, linen = 0xf6e3b4, skin = 0xc98259

function tint(rig,colour) {
  // Only the clothes. Face and arms keep the city's own colours.
  for (const m of rig.body.children.concat(rig.body)) if (m.isMesh && m!==rig.head) {
    m.material = m.material.clone()
    m.material.color.setHex(colour)
  }
}
// The one hand the whole story hangs on: large, white, with a red knot.
export function thumb(rig,bandage,arm=0) {
  const hand = group(rig.joints[arm],0,-.32,0)
  hand.name = bandage ? 'bandaged thumb' : 'bare thumb'
  const side = arm ? -1 : 1
  shape(hand,new SphereGeometry(.105,10,8),skin,0,0,0)
  for (let i=0;i<4;i++) box(hand,skin,-side*(.09-i*.052),-.125,.02,.042,.15,.05)
  const t = group(hand,side*.125,-.06,.03)
  t.rotation.z = side*.42
  shape(t,new CylinderGeometry(bandage?.1:.04,bandage?.09:.046,bandage?.34:.19,10),bandage?white:skin,0,-.05,0)
  if (bandage) {
    // Wrapped round the palm as well, so it shows from every side.
    shape(t,new SphereGeometry(.1,10,8),white,0,-.22,0)
    shape(hand,new CylinderGeometry(.135,.125,.11,12),white,0,.01,0)
    for (const y of [-.14,0]) shape(t,new TorusGeometry(.099,.012,6,16),0xd8c9a8,0,y,0).rotation.x = Math.PI/2
    for (const z of [-.115,.115]) {
      shape(t,new SphereGeometry(.05,8,6),red,0,-.06,z)
      for (const s of [-1,1]) box(t,red,s*.075,-.055,z,.12,.055,.03).rotation.z = s*.5
    }
  }
  return hand
}
// 0 at rest, 1 with the palm up beside the face, elbow bent.
export function raise(rig,k,arm=0,out=.35) {
  const side = arm ? -1 : 1
  rig.limbs[arm].rotation.set(-1.48*k,0,side*(.1+out*k))
  rig.joints[arm].rotation.x = -.12-.74*k
}
export const handAt = (rig,arm=0,y=-.36) => at(rig.joints[arm],V(0,y,.02))
// Any point of a moving thing, in the local metres of its stage.
export function at(object,point=V(0,0,0)) {
  let root = object
  while (root.parent && !root.userData.stage) root = root.parent
  root.updateWorldMatrix(true,true)
  const p = root.worldToLocal(object.localToWorld(point.clone()))
  return [p.x,p.y,p.z]
}

// One sheet of cloth round the head. rows give height, radius and how deep
// the folds are. from and to are angles, with 0 at the back of the neck.
function drape(rows,from,to,n,folds,colour) {
  const pos = [], tone = [], index = [], base = new Color(colour), c = new Color()
  rows.forEach(([y,r,deep],j)=>{
    for (let i=0;i<=n;i++) {
      const a = from+(to-from)*i/n, wave = Math.cos(a*folds)*deep
      pos.push(-Math.sin(a)*(r+wave),y+wave*.35,-Math.cos(a)*(r+wave))
      c.copy(base).multiplyScalar(j===rows.length-1 ? 1.9 : 1+wave*7)
      tone.push(c.r,c.g,c.b)
      if (j && i<n) { const p = j*(n+1)+i, q = p-n-1; index.push(q,p,q+1,q+1,p,p+1) }
    }
  })
  const g = new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(pos,3))
  g.setAttribute('color',new Float32BufferAttribute(tone,3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
function sheet(parent,geometry) {
  const m = shape(parent,geometry,0xffffff,0,0,0)
  m.material.vertexColors = true
  m.material.side = 2
  return m
}
// A mourner's veil. Soft over the hair, open round the face, in folds on
// the shoulders. A short front hides the eyes and leaves nose and mouth.
export function veil(rig,lifted=0) {
  const head = group(rig.g,0,0,-.02)
  head.name = 'veil'
  const wide = Math.PI*.8
  sheet(head,drape([[2.7,0,0],[2.66,.24,.004],[2.5,.46,.012],[2.2,.57,.018]],-Math.PI,Math.PI,40,8,0x2d2735))
  sheet(head,drape([[2.2,.57,.018],[1.98,.575,.022],[1.72,.55,.03],[1.5,.6,.045],[1.34,.7,.055],[1.16,.76,.065],[1.12,.765,.065]],-wide,wide,48,9,0x2d2735))
  const hinge = group(head,0,2.24,0)
  const front = sheet(hinge,drape([[0,.57,.012],[-.12,.59,.02],[-.24,.6,.03],[-.28,.602,.03]],Math.PI*.66,Math.PI*1.34,20,14,0x3a3246))
  // Gathers into a fold across the crown as it goes back.
  head.lift = k => { hinge.rotation.x = -.3*k; hinge.scale.y = 1-.8*k; hinge.position.set(0,2.24+.08*k,.02*k) }
  // Only a scarf over the hair, so a masked face gives nothing else away.
  head.scarf = () => { front.visible = false }
  head.lift(lifted)
  return head
}
export function widow(parent,model,x,z,{ bandage=false,lifted=0 } = {}) {
  const rig = person(parent,model,x,z)
  tint(rig,0x4a4258)
  rig.hand = thumb(rig,bandage)
  rig.other = thumb(rig,false,2)
  rig.veil = veil(rig,lifted)
  return rig
}
export function mask(parent,kind) {
  const g = group(parent)
  const c = kind==='pale' ? 0xfff3dd : kind==='red' ? 0xa8442c : 0xd99a4e
  const face = shape(g,new SphereGeometry(.36,14,10,0,Math.PI*2,0,Math.PI*.5),c,0,0,0)
  face.rotation.x = Math.PI/2
  face.scale.set(1,.62,1.2)
  for (const s of [-1,1]) {
    shape(g,new SphereGeometry(.07,8,6),0x24171a,s*.13,.08,.185)
    box(g,0x3a2320,s*.14,.2,.17,.15,.035,.05).rotation.z = s*(kind==='pale'?-.35:.3)
  }
  shape(g,new SphereGeometry(.1,10,6),0x24171a,0,-.19,.17).scale.set(1.2,kind==='pale'?.6:1.1,.5)
  if (kind==='nose') {
    const nose = shape(g,new ConeGeometry(.085,.52,10),0xc2703a,0,-.02,.42)
    nose.rotation.x = Math.PI/2-.12
  } else shape(g,new SphereGeometry(.055,8,6),c,0,0,.24)
  return g
}
export function wear(rig,kind) {
  const m = mask(rig.g,kind)
  m.position.set(0,1.83,.24)
  return m
}
export function couch(parent,x,z) {
  const g = group(parent,x,0,z)
  g.name = 'couch'
  for (const a of [-.82,.82]) for (const b of [-.27,.27]) {
    shape(g,new CylinderGeometry(.075,.05,.5,8),gold,a,.25,b)
    shape(g,new SphereGeometry(.08,8,6),0xe8dcc0,a,.33,b)
  }
  box(g,oak,0,.53,0,1.92,.12,.78)
  box(g,red,0,.66,0,1.8,.17,.7)
  for (const u of [-.4,0,.4]) box(g,gold,u,.665,0,.045,.176,.71)
  box(g,oak,-.94,.82,0,.1,.62,.78)
  shape(g,new CylinderGeometry(.14,.14,.68,12),linen,-.74,.84,0).rotation.x = Math.PI/2
  // The skirt hides whatever lies below until somebody lifts it.
  g.skirt = group(g,0,.52,.4)
  for (let i=0;i<8;i++) box(g.skirt,i%2?0x8c2018:0xb93325,-.805+i*.23,-.2,0,.225,.4,.03)
  return g
}
export function trunk(parent,x,z) {
  const g = group(parent,x,0,z)
  g.name = 'trunk'
  box(g,0xb07a3c,0,.62,0,1.5,.68,.82)
  for (let i=-3;i<=3;i++) for (const y of [.42,.62,.82]) box(g,(i+y*5)%2>.5?0x8d5a28:0xd0a05a,i*.2,y,.42,.185,.16,.03)
  for (const u of [-.5,.5]) box(g,0x4c2c20,u,.63,.445,.09,.72,.03)
  box(g,0x8d5a28,0,1.01,0,1.58,.11,.9)
  g.wheels = [-.5,.5].map(u=>{
    const w = group(g,u,.24,.46)
    shape(w,new CylinderGeometry(.24,.24,.09,16),0x5a3522,0,0,0).rotation.x = Math.PI/2
    for (const a of [0,Math.PI/2]) box(w,gold,0,0,.055,.42,.045,.02).rotation.z = a
    return w
  })
  g.strap = group(g,.76,.72,.2)
  box(g.strap,0x3c211b,.23,-.06,0,.5,.075,.05).rotation.z = -.25
  shape(g.strap,new TorusGeometry(.12,.028,8,20),gold,.54,-.14,0)
  g.roll = d => { g.position.x = d; for (const w of g.wheels) w.rotation.z = -d/.24 }
  return g
}
export function pot(parent) {
  const g = group(parent)
  g.name = 'pot'
  shape(g,new CylinderGeometry(.19,.12,.34,14),0xc4602f,0,.17,0)
  shape(g,new CylinderGeometry(.13,.17,.07,14),0x7a2f1c,0,.37,0)
  for (const s of [-1,1]) shape(g,new TorusGeometry(.09,.022,6,14),0x7a2f1c,s*.2,.22,0)
  return g
}
export function spear(parent,x,z) {
  const g = group(parent,x,0,z)
  g.name = 'spear'
  shape(g,new CylinderGeometry(.045,.045,3.1,8),0x6b4a2c,0,1.55,0)
  shape(g,new ConeGeometry(.12,.44,6),0xcdd6da,0,3.28,0)
  box(g,red,.17,2.75,0,.32,.36,.02)
  return g
}
export function paper(parent,w=.8,h=.55) {
  const g = group(parent)
  box(g,linen,0,0,0,w,h,.02)
  for (let i=0;i<3;i++) box(g,0x7d583a,-.03*i,h*.28-i*h*.17,.014,w*.72,.018,.004)
  return g
}
// Half or whole of the shared stamp, a dolphin leaping over the cut.
export function wax(parent,half=0) {
  const g = group(parent)
  const start = half<0 ? Math.PI : 0
  shape(g,new CylinderGeometry(.27,.27,.06,24,1,false,start,half?Math.PI:Math.PI*2),0xa31f1a,0,0,0).rotation.x = Math.PI/2
  const arc = 9
  for (let i=0;i<arc;i++) {
    const u = -0.17+.34*i/(arc-1)
    if (half && Math.sign(u)!==half) continue
    const y = .09-3.1*u*u
    box(g,0xf08b5c,u,y,.045,.055,.075-.045*Math.abs(u)/.17,.04).rotation.z = -u*5
  }
  if (half<=0) for (const s of [-1,1]) box(g,0xf08b5c,-.2,-.05+s*.045,.045,.09,.03,.04).rotation.z = s*.7
  if (half>=0) box(g,0xf08b5c,.215,-.045,.045,.09,.026,.04).rotation.z = -.5
  return g
}
