import { BufferGeometry, Color, Float32BufferAttribute, Mesh, MeshStandardMaterial } from 'three'
import { group } from '../parts/props.js'

// Tonsor and Old Thunder, built the way horse-model.js builds the city's
// horses, but in joints: neck, head, each ear and each knee can answer.
const { sin, cos, PI, max, min, abs } = Math
const mix = (a,b,k) => a+(b-a)*k
const clamp = (v,a=0,b=1) => min(b,max(a,v))

// rows: [height, forward, half width, half depth, ink, sideways].
// upright rings lie flat and are stacked in height, the others run nose to tail.
function mould(parent,name) {
  const points = [], tones = [], ink = new Color()
  function tri(c,...three) {
    ink.setHex(c)
    for (const p of three) { points.push(...p); tones.push(ink.r,ink.g,ink.b) }
  }
  const form = (colour,n,rows,along = false) => {
    const rings = rows.map(([y,z,w,r,,x = 0]) => Array.from({length:n},(_,j)=>{
      const a = (j+.5)*2*PI/n, u = x+w*cos(a), v = r*sin(a)
      return along ? [u,y+v,z] : [u,y,z+v]
    }))
    // Stacked rings go up or down, long ones forwards or back. Keep every face outwards.
    const flip = along ? rows.at(-1)[1]<rows[0][1] : rows.at(-1)[0]>rows[0][0]
    const face = (c,a,b,d) => flip ? tri(c,a,d,b) : tri(c,a,b,d)
    for (let i=1;i<rings.length;i++) for (let j=0;j<n;j++) {
      const k = (j+1)%n, a = rings[i-1], b = rings[i], c = rows[i][4] ?? colour
      face(c,a[j],a[k],b[k])
      face(c,a[j],b[k],b[j])
    }
    const first = rings[0], last = rings.at(-1)
    for (let j=2;j<n;j++) {
      face(rows[0][4] ?? colour,first[0],first[j],first[j-1])
      face(rows.at(-1)[4] ?? colour,last[0],last[j-1],last[j])
    }
  }
  return { form,tri,done() {
    const g = new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(points,3))
    g.setAttribute('color',new Float32BufferAttribute(tones,3))
    g.computeVertexNormals()
    const m = new Mesh(g,new MeshStandardMaterial({ vertexColors:true,roughness:.86,flatShading:true }))
    m.material.defines = { RIGID_BODY:1 }
    m.name = name
    parent.add(m)
    return m
  } }
}
// A small lump, for buds, bells, eyes and pads.
const lump = (f,c,x,y,z,r,h = r) => f.form(c,6,[[y+h,z,r*.45,r*.45,,x],[y+h*.4,z,r,r,,x],[y-h*.4,z,r,r,,x],[y-h,z,r*.45,r*.45,,x]])

// A leg in two pieces. The hoof keeps its height when the knee folds.
function leg(root,x,z,hip,knee,rows,shin) {
  const top = group(root,x,hip,z), low = group(top,0,knee-hip,0)
  const a = mould(top,'thigh'), b = mould(low,'shin')
  a.form(...rows); a.done()
  b.form(...shin); b.done()
  return { top,low,fold(swing,lift) {
    top.rotation.x = swing-lift*.55
    low.rotation.x = lift*1.25
  } }
}

const bay = 0x6e3c28, dark = 0x2b1b1a, cream = 0xf3dfb4, strap = 0x7b1f1c, brass = 0xeab14b, hoof = 0x2a2224
// The barber. A cropped cream mane runs down his neck, so that from the
// driver's place its line shows at once whether he is gathered or stretched.
export function tonsor(parent,{ harness = true,size = 1.16,coat = bay,crop = cream } = {}) {
  const g = group(parent)
  g.name = 'Tonsor'
  const rig = group(g)
  rig.scale.setScalar(size)
  const body = group(rig)
  const b = mould(body,'barrel')
  b.form(coat,10,[[1.13,-.86,.12,.16],[1.13,-.73,.3,.31],[1.13,-.5,.355,.37],[1.11,-.27,.32,.335],[1.06,-.02,.365,.37],[1.085,.24,.355,.4],[1.14,.43,.325,.39],[1.12,.62,.29,.32],[1.12,.76,.15,.18]],true)
  if (harness) {
    b.form(strap,10,[[1.09,.13,.374,.415],[1.09,.27,.374,.415]],true)
    b.form(strap,10,[[1.1,.6,.318,.35],[1.07,.72,.25,.25]],true)
    for (const s of [-1,1]) lump(b,brass,s*.36,1.22,.2,.055)
  }
  b.done()
  const tail = group(body,0,1.36,-.8), t = mould(tail,'tail')
  t.form(dark,6,[[.03,.03,.08,.08],[-.08,-.1,.12,.12],[-.38,-.23,.13,.135],[-.72,-.28,.1,.11],[-.98,-.29,.04,.05]])
  t.done()

  const neck = group(body,0,1.2,.5), n = mould(neck,'neck')
  n.form(coat,8,[[-.1,0,.24,.24],[.16,.03,.262,.276],[.34,.12,.208,.245],[.53,.235,.17,.216],[.71,.32,.15,.19],[.8,.36,.12,.11]])
  // Cropped and stiff. The barber keeps his own hair short.
  n.form(crop,4,[[.2,-.26,.055,.1],[.4,-.145,.062,.13],[.58,-.01,.062,.13],[.76,.13,.062,.13],[.9,.24,.05,.1]])
  n.done()
  const head = group(neck,0,.76,.36), h = mould(head,'head')
  h.form(coat,8,[[.03,-.02,.105,.1],[.02,.12,.172,.2],[-.055,.235,.16,.2],[-.15,.335,.122,.14],[-.24,.43,.128,.125,0x4a2a24],[-.33,.5,.1,.085,0x59413c]].map(([y,z,w,r,c])=>[y,z,w,r,c]),true)
  h.form(crop,4,[[.235,.1,.05,.03],[.15,.245,.055,.03],[-.005,.35,.045,.03],[-.11,.445,.04,.03]])
  for (const s of [-1,1]) {
    lump(h,0x161012,s*.155,.045,.235,.04)
    lump(h,brass,s*.13,-.17,.36,.035)
    h.form(strap,4,[[.13,.02,.02,.03,,s*.125],[-.02,.16,.02,.03,,s*.185],[-.16,.35,.02,.03,,s*.135]])
  }
  h.done()
  const ears = [-1,1].map(s=>{
    const e = group(head,s*.1,.1,.02), m = mould(e,'ear')
    m.form(coat,4,[[-.03,0,.06,.05],[.11,.01,.09,.055],[.23,.01,.06,.035],[.34,0,.012,.012]])
    m.form(0xe8b08c,4,[[.02,.045,.035,.014],[.12,.05,.055,.014],[.23,.034,.028,.012]])
    m.done()
    return e
  })
  const legs = [[-1,-1],[-1,1],[1,-1],[1,1]].map(([s,f])=>f>0 ?
    leg(body,s*.19,.44,1.1,.54,[coat,6,[[.08,.02,.15,.23],[-.24,0,.135,.15],[-.5,0,.076,.1],[-.6,0,.076,.088]]],
      [dark,6,[[.05,0,.072,.085],[-.28,-.01,.045,.052],[-.34,-.01,.062,.07],[-.42,.02,.048,.055],[-.45,.03,.078,.095,hoof],[-.54,.05,.092,.118,hoof]]]) :
    leg(body,s*.19,-.52,1.12,.57,[coat,6,[[.08,0,.16,.27],[-.22,.03,.145,.22],[-.46,-.09,.082,.115],[-.58,-.13,.076,.095]]],
      [dark,6,[[.06,-.12,.074,.1],[-.3,-.1,.046,.054],[-.37,-.1,.062,.07],[-.45,-.05,.048,.055],[-.48,-.03,.078,.095,hoof],[-.57,-.01,.092,.118,hoof]]]))
  const now = { ear:[.6,.6],neck:0,turn:0 }
  let phase = 0, clock = 0
  return { g,body,neck,head,ears,tail,legs,now,
    // ears: -1 flat back, 0 turned back to listen, 1 pricked. One value or [left, right].
    // neck: -1 arched and gathered in, 1 long and low. speed in metres a second.
    pose({ ears:e = .6,neck:k = 0,turn = 0,speed = 0,dt = 0,quick = 9,low = 0,toss = 0 }) {
      const want = Array.isArray(e) ? e : [e,e], ease = dt ? 1-Math.exp(-quick*dt) : 1
      clock += dt
      now.ear = now.ear.map((v,i)=>mix(v,want[i],ease))
      now.neck = mix(now.neck,k,ease)
      now.turn = mix(now.turn,turn,ease)
      // A canter covers about 3.4 m a stride, a walk 1.7.
      phase += dt*speed/(speed>3 ? 3.4 : 1.7)*2*PI
      const go = clamp(speed/1.2), run = clamp((speed-2.5)/5)
      const flick = max(0,sin(clock*1.7)-.94)*5
      ears.forEach((ear,i)=>{
        const s = i ? 1 : -1, v = now.ear[i]
        const back = clamp(-v), listen = 1-abs(clamp(v,-1,1))
        ear.rotation.set(.12-1.55*back-.25*listen,s*1.5*listen,-s*(.16+.3*listen+.2*back)+s*flick*.2,'YXZ')
      })
      const gather = clamp(-now.neck), stretch = clamp(now.neck), nod = sin(phase)*(.05+.05*run)*go
      neck.rotation.set(-.24*gather+.5*stretch+nod+low*1.05-toss*.35,now.turn*.55,0)
      head.rotation.set(.62*gather-.3*stretch-nod*.5-low*.25-toss*.5,now.turn*.6,toss*.12*sin(clock*22))
      legs.forEach((l,i)=>{
        const fore = i%2, side = i>1 ? 1 : 0
        // Walk: four beats. Canter: hind pair, then fore pair, a little apart.
        const step = mix([0,.25,.5,.75][i],fore ? .52+.1*side : .02+.1*side,run)*2*PI
        const a = phase+step
        l.fold(go*mix(.34,.78,run)*sin(a),go*mix(.45,1,run)*max(0,cos(a)))
      })
      body.position.y = go*mix(.012,.07,run)*abs(sin(phase))
      body.rotation.x = go*run*.055*sin(phase+.6)
      tail.rotation.x = -.35*run+.07*sin(clock*2.1)
      tail.rotation.z = .12*sin(clock*1.3)*(1-run)
    }
  }
}

const hide = 0x40302f, back = 0x5b4038, muzzle = 0xe5cfae, horn = 0xf2e6c8, leaf = 0x4e7f34
export const HORNS = 2.15 // how far the horns reach in front of his middle
// Old Thunder. The hump is well above Lucius's head. One horn is wrapped.
export function thunder(parent,size = 1.22) {
  const g = group(parent)
  g.name = 'Old Thunder'
  const rig = group(g)
  rig.scale.setScalar(size)
  const body = group(rig), b = mould(body,'bull')
  b.form(hide,10,[[1.3,-1.32,.16,.2],[1.29,-1.2,.38,.42],[1.27,-.9,.46,.5],[1.2,-.45,.46,.5],[1.2,0,.54,.6],[1.32,.42,.6,.74],[1.42,.72,.56,.72],[1.36,1,.42,.54],[1.32,1.16,.24,.3]],true)
  // The pale line down his back is what turns first.
  b.form(back,4,[[1.72,-1.1,.12,.03],[1.7,-.5,.12,.04],[1.8,0,.13,.05],[2.07,.42,.15,.06],[2.16,.7,.12,.05],[1.92,1,.08,.03]],true)
  b.form(hide,5,[[.98,1.08,.05,.2],[.72,.9,.05,.26],[.66,.55,.03,.16]])
  b.done()
  const tail = group(body,0,1.5,-1.28), t = mould(tail,'tail')
  t.form(hide,5,[[.02,0,.045,.045],[-.4,-.09,.035,.035],[-.8,-.1,.03,.03]])
  t.form(dark,6,[[-.76,-.1,.05,.05],[-.92,-.1,.095,.095],[-1.12,-.1,.02,.02]])
  t.done()
  const neck = group(body,0,1.42,.95), n = mould(neck,'neck')
  n.form(hide,9,[[.02,-.12,.42,.52],[-.02,.2,.37,.44],[-.08,.42,.27,.31]],true)
  n.done()
  const head = group(neck,0,-.04,.42), h = mould(head,'skull')
  h.form(hide,8,[[.1,-.04,.24,.25],[.06,.12,.27,.27],[-.06,.33,.21,.22],[-.2,.55,.165,.165],[-.29,.7,.185,.15,muzzle],[-.34,.8,.14,.1,muzzle]],true)
  // Curls between the horns.
  for (const [x,y,z] of [[-.12,.33,.08],[.02,.37,.05],[.13,.33,.1],[0,.31,.2]]) lump(h,back,x,y,z,.1,.075)
  for (const s of [-1,1]) {
    lump(h,0xf6e7c6,s*.215,.1,.27,.052)
    lump(h,0x120d0f,s*.238,.095,.29,.034)
    lump(h,0x2b1a19,s*.075,-.27,.83,.036)
    // Out, forward and up. The left one is bound in red linen.
    const rows = [[s*.24,.24,.03,.085],[s*.48,.27,.08,.08],[s*.66,.36,.2,.068],[s*.74,.53,.31,.047],[s*.72,.72,.36,.02]]
    for (let i=1;i<rows.length;i++) {
      const [x,y,z,r] = rows[i-1], [u,v,w,q] = rows[i]
      tube(h,s<0 && i>1 ? 0xb52a20 : horn,[x,y,z],[u,v,w],s<0 && i>1 ? r+.035 : r,s<0 && i>1 ? q+.035 : q)
    }
    if (s<0) lump(h,0xf7dcae,-.72,.75,.365,.075)
  }
  h.done()
  const ears = [-1,1].map(s=>{
    const e = group(head,s*.24,.12,0), m = mould(e,'ear')
    tube(m,hide,[0,0,0],[s*.17,-.02,-.02],.05,.095)
    tube(m,0xc48b72,[s*.17,-.02,-.02],[s*.36,-.06,-.03],.095,.02)
    m.done()
    return e
  })
  // The market dressed him for a feast. It is most of what Lucius can hear.
  const wreath = group(neck,0,-.02,.1), w = mould(wreath,'garland')
  for (let i=0;i<18;i++) {
    const a = i*PI/9, x = .43*sin(a), y = .5*cos(a)-.02, z = .08+.12*(1-cos(a))
    lump(w,leaf,x,y,z,.085)
    if (i%2) lump(w,[0xe2453a,0xf6c23e,0xf7f0dc][(i>>1)%3],x*1.09,y*1.08,z+.07,.062)
  }
  w.done()
  const trail = group(wreath,-.36,-.4,.22), r = mould(trail,'trailing flowers')
  for (let i=0;i<6;i++) { lump(r,leaf,-.03*i,-.13*i,0,.07); if (i%2) lump(r,0xf6c23e,-.03*i+.05,-.13*i,.05,.055) }
  for (const x of [-.05,.09]) lump(r,brass,x-.13,-.82,0,.075)
  r.done()
  const legs = [[-1,-1],[-1,1],[1,-1],[1,1]].map(([s,f])=>f>0 ?
    leg(body,s*.33,.66,1.05,.5,[hide,7,[[.12,0,.2,.33],[-.25,0,.17,.22],[-.48,0,.105,.13],[-.58,0,.1,.115]]],
      [hide,7,[[.05,0,.1,.115],[-.28,0,.075,.085],[-.36,.01,.1,.11],[-.39,.02,.115,.14,hoof],[-.5,.04,.13,.16,hoof]]]) :
    leg(body,s*.3,-.92,1.12,.52,[hide,7,[[.12,0,.2,.36],[-.24,.03,.17,.26],[-.5,-.1,.1,.13],[-.62,-.13,.095,.115]]],
      [hide,7,[[.05,-.12,.09,.115],[-.3,-.1,.07,.08],[-.38,-.09,.1,.11],[-.41,-.07,.115,.14,hoof],[-.52,-.05,.13,.16,hoof]]]))
  let phase = 0, clock = 0
  const now = { dip:0,lean:0,turn:0 }
  return { g,body,neck,head,ears,tail,trail,legs,now,
    // dip: head low, 0 to 1. paw: which forefoot scrapes, 0 to 1. bunch: weight on the
    // forehand, ready to kick. bend: he curls to one side, -1 to 1. kick: the hind feet leave.
    pose({ dip = 0,paw = 0,bunch = 0,bend = 0,kick = 0,flat = 0,speed = 0,puff = 0,dt = 0 }) {
      const ease = dt ? 1-Math.exp(-8*dt) : 1
      clock += dt
      now.dip = mix(now.dip,dip,ease)
      now.turn = mix(now.turn,bend,ease)
      now.lean = mix(now.lean,bunch,ease)
      phase += dt*speed/(speed>3 ? 3.9 : 2)*2*PI
      const go = clamp(speed/1), run = clamp((speed-2.2)/4)
      const breath = sin(clock*(3+5*puff))*(.012+.03*puff)
      body.scale.set(1+breath,1+breath*.7,1)
      body.position.y = go*mix(.015,.1,run)*abs(sin(phase))-.05*now.lean
      body.rotation.set(go*run*.06*sin(phase+.7)+.1*now.lean+.2*kick,0,-.05*now.turn)
      neck.rotation.set(.62*now.dip+.03*sin(clock*2),.4*now.turn,.1*now.turn)
      head.rotation.set(.42*now.dip-.12*kick,.36*now.turn,.22*now.turn+.04*sin(clock*1.3))
      ears.forEach((e,i)=>{
        const s = i ? 1 : -1
        e.rotation.set(0,s*(.95*flat+.12*sin(clock*2.3+i)),-s*(.1+.3*flat)+s*max(0,sin(clock*1.9+i)-.93)*5)
      })
      trail.rotation.set(-.5*run+.12*sin(clock*3),0,.18*sin(clock*2.2)-.5*now.turn)
      tail.rotation.set(-.55*run-.5*kick,0,.32*sin(clock*2.4)*(1-run*.6))
      legs.forEach((l,i)=>{
        const fore = i%2, side = i>1 ? 1 : 0
        const step = mix([0,.25,.5,.75][i],fore ? .5+.08*side : .08*side,run)*2*PI, a = phase+step
        let swing = go*mix(.28,.66,run)*sin(a), lift = go*mix(.36,.85,run)*max(0,cos(a))
        if (fore && side && paw) { const p = (paw*2)%1; swing += -.62*sin(p*PI*2); lift += .7*max(0,sin(p*PI)) }
        if (!fore && kick) { swing += 1.15*kick; lift += .15*kick }
        if (!fore && now.lean) swing -= .16*now.lean
        l.fold(swing,lift)
      })
      g.position.y = 0
    }
  }
}
// A tapered stick between two points.
function tube(f,c,a,b,r,q) {
  const d = b.map((v,i)=>v-a[i]), L = Math.hypot(...d) || 1, u = d.map(v=>v/L)
  const s = abs(u[1])<.9 ? [0,1,0] : [1,0,0]
  let p = [u[1]*s[2]-u[2]*s[1],u[2]*s[0]-u[0]*s[2],u[0]*s[1]-u[1]*s[0]]
  const l = Math.hypot(...p); p = p.map(v=>v/l)
  const o = [u[1]*p[2]-u[2]*p[1],u[2]*p[0]-u[0]*p[2],u[0]*p[1]-u[1]*p[0]]
  const ring = (m,w)=>Array.from({length:6},(_,j)=>{ const t = j*PI/3; return m.map((v,i)=>v+w*(cos(t)*p[i]+sin(t)*o[i])) })
  const A = ring(a,r), B = ring(b,q)
  for (let j=0;j<6;j++) { const k = (j+1)%6; f.tri(c,A[j],A[k],B[k]); f.tri(c,A[j],B[k],B[j]) }
  for (let j=2;j<6;j++) { f.tri(c,A[0],A[j],A[j-1]); f.tri(c,B[0],B[j-1],B[j]) }
}
