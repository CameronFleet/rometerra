// The horse remembers how he is driven. Pure rules, shared by the practice
// bend, the race in the Circus and the ending. No DOM, no three.js.
const { min, max, PI } = Math
const clamp = (v,a = 0,b = 1) => min(b,max(a,v))
const mix = (a,b,k) => a+(b-a)*k

// What lasts: kind and hard, whole marks. A kind bend takes a hard one's sting.
export const memory = m => ({ kind:clamp(Math.round(m?.kind) || 0,0,9),hard:clamp(Math.round(m?.hard) || 0,0,9) })
export const mood = m => clamp((m.kind-m.hard)/3,-1,1)
// One held straight, a wide bend or a spill never makes a hard driver.
export const ending = m => m.hard>=2 && m.hard>m.kind ? 'hard' : 'gentle'

export const TIGHT = 1.5 // seconds of pulling on an open straight before he takes it to heart

// He answers at once. The answer: ears -1 flat, 0 turned back to listen, 1 pricked.
// neck -1 gathered, 1 stretched. want: what a kind hand would do now.
export function temper(m) {
  const now = memory(m), t = { ...now,ears:mood(now)*.5+.3,neck:0,toss:0,want:'',tight:0,given:0,told:false,held:false }
  t.memory = () => memory(t)
  // pull: -1 hauls, 1 gives. arc: in a bend, u how far through it. to: metres to the
  // next post, from: metres since the last. last: nothing but the finish
  // ahead. room: how far before the post holding him is no longer hauling.
  t.tick = ({ pull,arc = false,u = 0,to = 999,from = 999,v = 1,last = false,room = 11+v*1.35 },dt) => {
    const hauls = pull<-.3, gives = pull>.3, soon = !last && to<room
    let news = ''
    t.want = arc ? u>.8 ? 'give' : 'hold' : soon ? 'hold' : 'give'
    if (arc) {
      if (hauls && u<.7) t.held = true
      t.bent = true
      t.tight = 0
      t.told = false
    } else {
      if (t.bent) {
        // Out of the bend. Let go inside a second and he has understood you.
        t.after = (t.after || 0)+dt
        if (!t.held || t.after>1.6) { news = t.held ? '' : 'wide'; t.bent = t.held = false; t.after = 0 }
        else if (!hauls) {
          t.kind = min(9,t.kind+1)
          news = 'kind'
          t.bent = t.held = false
          t.after = 0
        }
      }
      if (!soon && hauls && from>4) {
        t.tight += dt
        if (t.tight>TIGHT && !t.told) {
          t.told = true
          t.hard = min(9,t.hard+1)
          t.toss = 1
          news = 'hard'
        }
      } else t.tight = max(0,t.tight-dt*2)
    }
    const m1 = mood(t)
    const ears = hauls ? t.want==='hold' ? .05 : mix(-.35,-1,clamp(t.tight/TIGHT)) : gives ? 1 : .45
    t.ears = clamp(ears+.35*m1-(m1<-.3 && !gives ? .3 : 0),-1,1)
    t.neck = clamp(pull*(hauls ? 1 : .85+.25*m1),-1,1)
    t.toss = max(0,t.toss-dt*1.1)
    if (hauls && t.want!=='hold') t.toss = max(t.toss,clamp(t.tight/TIGHT)*.45)
    return news
  }
  return t
}

// ---- The practice bend. Metres along the inside line, d out from the post.
export const BEND = { before:62,after:64,near:7.4,wide:14,easy:8.6,held:5.6,free:12.8 }
export const arcLength = PI*8.6
// The barrier is on his left, as in the Circus: up along x = -d, round, and back along x = d.
export function place(s,d) {
  const B = BEND
  if (s<B.before) return { x:-d,z:s-B.before,yaw:0 }
  const u = (s-B.before)/arcLength
  if (u<1) { const a = u*PI; return { x:-d*Math.cos(a),z:d*Math.sin(a),yaw:a } }
  return { x:d,z:-(s-B.before-arcLength),yaw:PI }
}
export const lengthOf = BEND.before+arcLength+BEND.after
export function practice(m) {
  const r = { s:0,d:9.4,v:4.6,out:0,wide:0,t:0,temper:temper(m),news:'',done:false,rein:0,grade:'' }
  let late = 0
  r.at = () => {
    const a = r.s-BEND.before
    return a<0 ? { arc:false,to:-a,from:999,last:false } : a<arcLength ? { arc:true,u:a/arcLength,to:0,from:0 } :
      { arc:false,to:999,from:a-arcLength,last:true }
  }
  // Fixed steps, so that a slow phone drives the same bend.
  r.tick = (pull,dt) => {
    r.news = ''
    late += Math.min(dt,.25)
    while (late>=1/60 && !r.done) { late -= 1/60; one(pull) || (late = 0) }
  }
  function one(pull) {
    const dt = 1/60, B = BEND, p = r.at(), quick = 5+3*mood(r.temper)
    r.t += dt
    r.rein = mix(r.rein,pull,1-Math.exp(-quick*dt))
    const hold = clamp(-r.rein), give = clamp(r.rein)
    const top = mix(mix(B.easy,B.free+mood(r.temper),give),B.held,hold)
    r.v += clamp(top-r.v,-6*dt,4*dt)
    // In the bend a gathered horse keeps to the post. Loose, he swings out.
    const want = p.arc ? mix(B.wide,B.near,clamp(hold*1.6)) : p.from<999 ? min(r.d,11) : mix(9.4,8.2,hold)
    const w = clamp((want-r.d)*(p.arc ? 1.5 : .8),-3.4,p.arc ? 4.6 : 2.4)
    r.out = p.arc ? max(0,w) : r.out*.94
    r.d += w*dt
    r.s += r.v*dt*(p.arc ? 8.6/((r.d+8.6)/2) : 1)
    if (p.arc) r.wide = max(r.wide,r.d)
    const news = r.temper.tick({ ...p,pull,v:r.v },dt)
    if (news) r.news = news
    if (news==='hard') r.tight = true
    if (r.s>=lengthOf) {
      r.done = true
      r.grade = r.tight ? 'tight' : r.wide>11.2 ? 'wide' : 'clean'
    }
    return !r.done
  }
  return r
}
