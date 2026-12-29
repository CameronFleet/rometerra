import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { ending,memory,mood,practice,temper } from '../stories/hands/horse.js'
import { leading,noises } from '../stories/hands/crowd.js'
import { passenger } from '../stories/hands/laps.js'
import { create,step,go,part,DT } from '../src/racing/chariot.js'
import { good } from '../src/racing/chariot-bots.js'

const hands = {
  good:p=>p.arc ? p.u<.85 ? -1 : 1 : p.to<22 ? -1 : 1,
  never:()=>1, haul:()=>-1, idle:()=>0
}
const drive = (f,m,dt = .05) => {
  const r = practice(m), news = []
  while (!r.done && r.t<60) { r.tick(f(r.at()),dt); if (r.news) news.push(r.news) }
  return { ...r.temper.memory(),grade:r.grade,seconds:r.t,news,wide:r.wide }
}
test('he answers at once: ears, neck and pace',()=>{
  const t = temper(), see = (pull,more)=>{ t.tick({ pull,to:200,...more },.1); return { ears:t.ears,neck:t.neck } }
  const give = see(1), pull = see(-1)
  assert.ok(give.ears>.9 && give.neck>.8)
  assert.ok(pull.ears<-.2 && pull.neck<=-1)
  // Asked for, a pull turns his ears back to listen. It never flattens them.
  assert.ok(Math.abs(see(-1,{ to:8 }).ears)<.15)
  const slow = practice(), fast = practice()
  for (let i=0;i<60;i++) { slow.tick(-1,.05); fast.tick(1,.05) }
  assert.ok(fast.v>slow.v*2)
})
test('one bend, four ways to drive it',()=>{
  const a = drive(hands.good), b = drive(hands.never), c = drive(hands.haul), d = drive(hands.idle)
  assert.deepEqual([a.grade,a.kind,a.hard],['clean',1,0])
  assert.deepEqual([b.grade,b.kind,b.hard],['wide',0,0])
  assert.deepEqual([c.grade,c.kind,c.hard],['tight',0,2])
  assert.deepEqual([d.grade,d.hard],['wide',0])
  assert.ok(a.wide<b.wide-3)
  for (const r of [a,b,c,d]) assert.ok(r.seconds>12 && r.seconds<30)
  // A slow phone drives the same bend.
  assert.equal(drive(hands.good,undefined,.016).grade,'clean')
})
test('what he remembers',()=>{
  assert.equal(ending(memory()),'gentle')
  assert.equal(ending({ kind:0,hard:1 }),'gentle')
  assert.equal(ending({ kind:0,hard:2 }),'hard')
  assert.equal(ending({ kind:2,hard:2 }),'gentle')
  assert.deepEqual(memory({ kind:'x',hard:-3 }),{ kind:0,hard:0 })
  const kind = temper({ kind:3 }), hard = temper({ hard:3 })
  for (const t of [kind,hard]) t.tick({ pull:0,to:200 },.1)
  assert.ok(kind.ears>hard.ears+.4)
  assert.ok(mood({ kind:3,hard:0 })>0)
})
// The Circus's own rules with the story's guest on board.
function race(seed,before,change = h=>h) {
  const r = create({ seed,you:'white' }), hand = good(()=>.5,{ spare:.7 }), g = passenger(before), said = []
  g.begin(new T.Group())
  g.line(r)
  go(r)
  for (let n=0;n<20000 && !r.over;n++) {
    const h = change(hand(r,r.you),r.you)
    step(r,h)
    g.drive(r,h,DT,t=>said.push(t))
  }
  return { you:r.you,memory:g.memory,said }
}
test('the race: a fair hand is kind, hauling on the straights is hard',()=>{
  for (const seed of [1,4,9]) {
    const a = race(seed,{})
    assert.equal(a.memory.hard,0,'fair hand '+seed)
    assert.ok(a.memory.kind>=2)
    assert.equal(ending(a.memory),'gentle')
    const b = race(seed,{},(h,q)=>({ ...h,pull:part(q.s).arc ? h.pull : -1 }))
    assert.ok(b.memory.hard>=2 && ending(b.memory)==='hard',JSON.stringify(b.memory))
    assert.ok(b.said.includes('He can’t stretch'))
  }
  // How he was treated before counts at the start line.
  const trust = m=>{ const r = { you:{} }; const g = passenger(m); g.line(r); return r.you.trust }
  assert.ok(trust({ kind:3 })>trust({}) && trust({})>trust({ hard:3 }))
  assert.equal(trust({}),.5)
})
test('under the seats: six noises, and standing still is not enough',()=>{
  const run = follow=>{
    const r = leading()
    let wait = 0
    while (!r.done && r.t<120) { r.tick(.05); wait = r.noise() && r.side!==r.noise() ? wait+.05 : 0; if (follow && wait>.7) r.step(r.noise()) }
    return r
  }
  const a = run(true), b = run(false)
  assert.deepEqual([a.shies,a.calm],[0,noises.length])
  assert.ok(a.t>25 && a.t<45,a.t)
  assert.ok(b.shies>=2 && b.done && b.t<60)
})
