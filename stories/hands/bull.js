import { inShape } from '../../src/arena/foes.js'

// Old Thunder. Pure rules, no DOM and no three.js. Nobody strikes him and he
// touches nobody: a step aside is the whole of it. Local metres, the gate is
// in the middle of the far rail, towards -z.
const { sin, cos, atan2, hypot, min, max, abs, PI } = Math
const clamp = (v,a,b) => min(b,max(a,v))
const turn = (a,b) => atan2(sin(b-a),cos(b-a))
export const R = 5.6, GATE = 1.45, FRONT = { x:0,z:-3.7 }
export const NEED = [8,8,4] // calm marks in each part before he gives way
const WARN = 1.95, REST = 2.4, PACE = 3.7, HANDS = 5
const far = (a,b) => hypot(a.x-b.x,a.z-b.z)
const turns = [['charge','sweep'],['kick','charge','sweep','kick'],['wheel','charge','kick']]
export const lines = {
  sweep:'He dips to the red horn. Step back.',
  charge:'He’s pawing. Step aside.',
  kick:'Ears flat. Get round to his side.',
  wheel:'He’s coming round. Step inside the curve.'
}
// How far from a point along a bearing to the rail.
function reach(x,z,a) {
  const u = sin(a), w = cos(a), b = x*u+z*w
  return -b+Math.sqrt(max(0,b*b-(x*x+z*z-R*R)))
}
export function create({ phase = 0,seed = 1,easy = false } = {}) {
  let roll = seed>>>0
  const random = () => ((roll = (Math.imul(roll,1664525)+1013904223)>>>0)/4294967296)
  const q = { def:{ phases:[1,2] },t:0,phase,status:'play',marks:0,hands:HANDS,max:HANDS,gate:0,through:false,
    me:{ x:0,z:2.6,yaw:PI,v:0,goal:null,roll:0,show:0 },
    b:{ x:0,z:-2.4,yaw:0,v:0,mode:'watch',since:0,move:'',n:0,bend:0,pause:.2 },
    red:null,open:false,tries:0,news:[],stats:{ dodged:0,caught:0,shown:0,closest:99 } }
  const { me,b } = q
  const say = (type,more) => q.news.push({ type,...more })
  const go = (mode) => { b.mode = mode; b.pause = .5*random(); b.since = q.t; b.bend = 0 }
  const age = () => q.t-b.since
  const facing = (to,dt,rate) => {
    const d = turn(b.yaw,atan2(to.x-b.x,to.z-b.z)), step = clamp(d,-rate*dt,rate*dt)
    b.yaw += step
    b.bend = clamp(d,-1,1)
    return abs(d)
  }
  const inside = () => !!q.red && inShape(q.red,me.x,me.z)
  function warn(move) {
    const a = move==='kick' ? b.yaw+PI : atan2(me.x-b.x,me.z-b.z)
    let s
    if (move==='sweep') s = { sh:'cone',x:b.x,z:b.z,a:b.yaw,r:4.5,w:1.75 }
    if (move==='kick') s = { sh:'cone',x:b.x,z:b.z,a,r:4.3,w:1.35 }
    if (move==='charge') s = { sh:'line',x:b.x,z:b.z,a,r:reach(b.x,b.z,a),w:2.1 }
    if (move==='wheel') {
      const D = far(b,me), side = sqrt(max(.2,2.55*2.55-D*D/4)), m = { x:(b.x+me.x)/2,z:(b.z+me.z)/2 }
      const n = { x:(me.z-b.z)/(D || 1),z:-(me.x-b.x)/(D || 1) }
      const [c] = [1,-1].map(k=>({ x:m.x+n.x*side*k,z:m.z+n.z*side*k })).sort((p,o)=>hypot(p.x,p.z)-hypot(o.x,o.z))
      s = { sh:'ring',x:c.x,z:c.z,r2:1.35,r:3.65 }
      b.way = Math.sign(turn(atan2(b.x-c.x,b.z-c.z),atan2(me.x-c.x,me.z-c.z))) || 1
    }
    b.move = move
    if (move==='charge') b.yaw = a
    q.red = { ...s,key:move,start:q.t,ms:(easy ? WARN+.5 : WARN)*1000,meant:false }
    q.red.meant = inside()
    go('warn')
    say('warn',{ move })
  }
  const sqrt = Math.sqrt
  function land() {
    const red = q.red, hit = inside(), clean = red.meant && !hit
    q.red = null
    b.path = red
    b.from = { x:b.x,z:b.z,yaw:b.yaw }
    // Shown a way through, with the gate behind the man, he takes it.
    const gx = b.x+sin(red.a)*(-R-b.z)/(cos(red.a) || 1e-6)
    b.gate = b.move==='charge' && q.open && clean && cos(red.a)<-.3 && abs(gx)<GATE+q.tries*.5
    if (b.move==='charge' && q.open && !b.gate) q.tries++
    go('act')
    if (hit) {
      q.hands--
      q.stats.caught++
      me.roll = .7
      // He scrambles out of the way. Nobody is touched, only his nerve.
      const out = spot() || { x:me.x*.4,z:me.z*.4 }
      me.goal = out
      say('scramble')
    } else if (clean) {
      q.stats.dodged++
      q.marks++
      b.fair = true
      say('dodged')
    }
    if (!clean) b.fair = false
    if (q.hands<=0) { q.status = 'lost'; say('lost') }
  }
  // The nearest ground clear of the red, or of him while he runs.
  function spot(red = q.red || b.path) {
    let best, least = 99
    for (let i=0;i<32;i++) for (const r of [.5,.9,1.3,1.7,2.1,2.6,3.2]) {
      const p = { x:me.x+r*sin(i*PI/16),z:me.z+r*cos(i*PI/16) }
      if (hypot(p.x,p.z)>R-.55 || far(p,b)<1.9 && red?.key!=='kick') continue
      if (far(p,b)<1.55) continue
      if (red && [0,1,2,3].some(j=>inShape(red,p.x+.28*sin(j*PI/2),p.z+.28*cos(j*PI/2)))) continue
      if (r<least) { least = r; best = p }
    }
    return best
  }
  function step(dt) {
    q.t += dt
    me.roll = max(0,me.roll-dt)
    me.show = max(0,me.show-dt)
    // ---- Lucius
    me.v = 0
    if (me.goal) {
      const d = far(me,me.goal), pace = PACE*(me.roll ? 1.5 : 1)*dt
      if (d<=pace) { me.x = me.goal.x; me.z = me.goal.z; me.goal = null }
      else { me.x += (me.goal.x-me.x)/d*pace; me.z += (me.goal.z-me.z)/d*pace; me.v = PACE }
    }
    me.yaw += turn(me.yaw,atan2(b.x-me.x,b.z-me.z))*min(1,dt*9)
    const was = { x:b.x,z:b.z }
    // ---- The bull
    if (b.mode==='watch' && q.open) {
      // The gate is open. He drifts back to the middle and looks for whoever
      // stands in line with it. Nobody there: he waits a while, then tries anyway.
      const lined = far(me,FRONT)<1.9, home = { x:0,z:1.5 }, d = far(b,home)
      const off = facing(me,dt,2.6), v = Math.min(1,d)*1.9*dt
      if (d>.2) { b.x += (home.x-b.x)/d*v; b.z += (home.z-b.z)/d*v }
      keep()
      if (off<.12 && (lined ? age()>.9 && d<1.2 : age()>7)) { b.n++; warn('charge') }
    } else if (b.mode==='watch') {
      const next = turns[q.phase][b.n%turns[q.phase].length]
      const away = next==='kick' && age()>.5
      const d = far(b,me), off = away ? facing({ x:2*b.x-me.x,z:2*b.z-me.z },dt,3.4) : facing(me,dt,2.6)
      const want = next==='kick' ? 2.9 : next==='charge' ? 4.6 : next==='sweep' ? 3.1 : 3.9
      const go1 = !away && abs(d-want)>.35 && off<.7 ? clamp(d-want,-1,1)*(d>want ? 2.1 : 1.3) : 0
      b.x += sin(b.yaw)*go1*dt
      b.z += cos(b.yaw)*go1*dt
      keep()
      if (age()>(easy ? 1.6 : 1)+b.pause && off<.12 && (abs(d-want)<.5 || age()>2.6)) { b.n++; warn(next) }
    } else if (b.mode==='warn') {
      if (q.t-q.red.start>=q.red.ms/1000) land()
    } else if (b.mode==='act') act(dt)
    else if (b.mode==='rest') {
      if (age()>.7) facing(me,dt,.7)
      if (age()>REST) {
        q.offer = false
        if (q.marks>=NEED[q.phase] && q.phase<2) {
          q.phase++
          q.marks = 0
          q.hands = min(HANDS,q.hands+1)
          b.n = 0
          say('phase',{ phase:q.phase })
        }
        if (q.phase===2 && q.marks>=NEED[2]) q.open || (q.open = true,say('gate'))
        go('watch')
      }
    }
    if (q.phase===2) q.gate = min(1,q.gate+dt*.6)
    b.v = far(was,b)/dt
    apart()
    q.stats.closest = min(q.stats.closest,gap())
  }
  // Keep him off the rail. Only the open gate lets him past it.
  function keep(room = 1.5) {
    const l = hypot(b.x,b.z)
    if (l>R-room) { b.x *= (R-room)/l; b.z *= (R-room)/l }
  }
  function act(dt) {
    const p = b.path, k = age()
    if (b.move==='charge') {
      const end = b.gate ? 99 : p.r-1.75, gone = hypot(b.x-b.from.x,b.z-b.from.z)
      const left = end-gone, v = min(9.5,2+k*17,b.gate ? 9.5 : max(1.2,left*4.2))
      if (b.gate && b.z<-R+2) b.yaw += turn(b.yaw,PI)*min(1,dt*8), (b.x += -b.x*min(1,dt*7))
      b.x += sin(b.yaw)*v*dt
      b.z += cos(b.yaw)*v*dt
      if (b.gate && b.z<-R-2.1) { b.z = -R-2.1; b.v = 0; q.through = true; q.status = 'won'; say('won') }
      if (!b.gate && (left<.12 || k>2.6)) rest()
    } else if (b.move==='wheel') {
      const a = atan2(b.x-p.x,b.z-p.z)+b.way*dt*2.35*min(1,k*2.5), r = hypot(b.x-p.x,b.z-p.z)
      const l = r+(2.5-r)*min(1,dt*4)
      b.x = p.x+sin(a)*l
      b.z = p.z+cos(a)*l
      b.yaw += turn(b.yaw,a+b.way*PI/2)*min(1,dt*9)
      b.bend = b.way
      keep(1.2)
      if (k>1.9) rest()
    } else if (k>.75) rest()
  }
  function rest() {
    q.offer = !!b.fair
    go('rest')
    say('rest',{ open:q.offer })
  }
  // His body is a bar, nose to rump. Lucius is always clear of it.
  function nearest() {
    const u = sin(b.yaw), w = cos(b.yaw), t = clamp((me.x-b.x)*u+(me.z-b.z)*w,-1.35,1.9)
    return { x:b.x+u*t,z:b.z+w*t }
  }
  const gap = () => far(me,nearest())
  function apart() {
    const n = nearest(), d = far(me,n), need = 1.12
    if (d>=need) return
    let u = (me.x-n.x)/(d || 1), w = (me.z-n.z)/(d || 1)
    if (d<.05) { u = cos(b.yaw); w = -sin(b.yaw) }
    me.x = n.x+u*need
    me.z = n.z+w*need
    const l = hypot(me.x,me.z)
    if (l>R-.35) {
      // Against the rail he slips along it, away from the shoulder.
      const a = atan2(me.x,me.z), s = Math.sign(turn(atan2(n.x,n.z),a)) || 1
      let g = a
      for (let i=0;i<40 && far({ x:sin(g)*(R-.35),z:cos(g)*(R-.35) },n)<need;i++) g += s*.05
      me.x = sin(g)*(R-.35)
      me.z = cos(g)*(R-.35)
    }
  }
  let late = 0
  return Object.assign(q,{ spot,inside,gap,
    tick(dt) {
      late = min(.4,late+dt)
      while (late>=1/60 && q.status==='play') { late -= 1/60; step(1/60) }
    },
    walk(p) {
      if (q.status!=='play') return
      const l = hypot(p.x,p.z), f = l>R-.5 ? (R-.5)/l : 1
      me.goal = { x:p.x*f,z:p.z*f }
    },
    // Open hands. He comes a stride towards them, and that is all.
    show() {
      if (q.status!=='play') return
      me.show = .8
      if (!q.offer) return
      q.offer = false
      q.marks++
      q.stats.shown++
      say('shown')
    }
  })
}
// What somebody who pays attention would do now.
export function careful(q) {
  if (q.status!=='play') return
  if (q.red) {
    if (q.t-q.red.start<.6 || !q.inside() || q.me.goal) return
    const p = q.spot()
    return p && { walk:p }
  }
  if (q.b.mode==='rest' && q.offer && q.t-q.b.since>.45) return { show:true }
  if (q.open && q.b.mode==='watch' && far(q.me,FRONT)>.5 && !q.me.goal) return { walk:FRONT }
}
export function simulate(seed = 1,{ idle = false,phase = 0,hands = true } = {}) {
  const q = create({ seed,phase }), seen = []
  while (q.status==='play' && q.t<240) {
    const c = !idle && careful(q)
    if (c?.walk) q.walk(c.walk)
    if (c?.show && hands) q.show()
    q.tick(1/30)
    seen.push(...q.news.splice(0))
  }
  return { status:q.status,seconds:q.t,phase:q.phase,...q.stats,news:seen }
}
