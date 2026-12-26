import test from 'node:test'
import assert from 'node:assert/strict'
import { drill,near,rounds } from '../stories/horse/roof.js'
import { volleys } from '../stories/horse/rules.js'

const columns = [-1.16,0,1.16]
const to = r => ({ u:columns[r.gap[0]],v:r.gap[1] })
// late: seconds after the gap is plain before he moves.
function play({ late=.5,idle=false,wrong=false,dt=.05,still=false }={}) {
  const g = drill({ still })
  let t = 0, wait = 0, stage
  while (g.done<volleys && t<400) {
    if (g.stage!==stage) { stage = g.stage; wait = 0 }
    wait += dt
    if (!idle && g.stage==='wind' && wait>late) {
      const p = to(rounds[g.done])
      g.move(wrong ? { u:-p.u || 1.05,v:1-p.v } : p)
    }
    g.tick(dt)
    t += dt
  }
  return { g,t }
}
test('six volleys, held in time, without a bruise',()=>{
  assert.equal(rounds.length,volleys)
  const { g,t } = play()
  console.log('roof',Math.round(t),'s')
  assert.equal(g.done,volleys)
  assert.equal(g.bruises,0)
  assert.ok(t>22 && t<50,'took '+t)
})
test('a slow hand still makes it, at any frame rate',()=>{
  for (const dt of [.016,.05,.1]) assert.equal(play({ late:2.4,dt }).g.bruises,0)
  assert.equal(play({ still:true }).g.bruises,0)
})
test('an idle or wrong hand never gets through, and only collects bruises',()=>{
  for (const o of [{ idle:true },{ wrong:true }]) {
    const { g } = play(o)
    assert.ok(g.done<volleys)
    assert.ok(g.bruises>3)
  }
})
test('a miss throws the same volley again, with more warning',()=>{
  const g = drill()
  const before = (g.tick(.7),g.warn())
  while (g.stage!=='ouch') g.tick(.05)
  assert.equal(g.done,0)
  assert.equal(g.bruises,1)
  while (g.stage!=='wind') g.tick(.05)
  assert.ok(g.warn()>before)
})
test('the gap is plain long before anything flies',()=>{
  for (let done=0;done<volleys;done++) {
    const g = drill({ done })
    while (g.stage!=='wind') { g.tick(.05); assert.ok(!g.events.includes('fly')) }
    const open = g.open()
    assert.equal(open.length,1)
    let warned = 0
    while (g.stage==='wind') { g.tick(.05); warned += .05; assert.deepEqual(g.open(),open) }
    assert.ok(warned>=4,'volley '+done+' '+warned)
    assert.ok(!near(g.you,g.gap()) || done===0)
  }
})
test('the double load knocks it loose, and he has to go back',()=>{
  const g = drill({ done:4 })
  let knocks = 0
  for (let i=0;i<400 && g.done===4;i++) {
    if (g.stage==='wind') g.move(to(rounds[4]))
    g.tick(.05)
    knocks += g.events.splice(0).filter(e=>e==='knock').length
  }
  assert.equal(knocks,1)
  assert.equal(g.done,5)
  assert.equal(g.bruises,0)
})
