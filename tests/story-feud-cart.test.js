import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { creep,runs,LOST } from '../stories/feud/creak.js'

// react: seconds between seeing something and doing it.
export function play(id,{ react=.4,stubborn=false,idle=false,dt=.05,most=400,mash=0 }={}) {
  const g = creep(id)
  let t = 0, since = 0, last
  const seen = []
  while (!g.won && t<most) {
    const w = g.wise()
    if (stubborn) g.pull(true)
    else if (mash) { if (Math.floor(t/mash)!==Math.floor((t-dt)/mash)) g.pull(!g.pulling) }
    else if (!idle) {
      if (w!==last) { last = w; since = 0 }
      since += dt
      if (w!==undefined && since>=react) g.pull(w)
    }
    g.tick(dt)
    t += dt
    seen.push(...g.events.splice(0))
  }
  return { g,t,seen }
}
for (const id of Object.keys(runs)) {
  test(id+': short pulls get past everybody unseen, at any frame rate',()=>{
    for (const dt of [.016,.05,.1]) for (const react of [.25,.4,.7]) {
      const { g,t,seen } = play(id,{ react,dt })
      if (dt===.05) console.log(id,'react',react,Math.round(t),'s, turned',seen.filter(e=>e==='turn').length)
      assert.ok(g.won)
      assert.equal(g.seen,0,'react '+react)
      assert.equal(g.done,runs[id].watch.length)
      assert.ok(t>18 && t<60,'took '+t)
      assert.ok(seen.filter(e=>e==='turn').length>=2)
    }
  })
  test(id+': pulling without a break is caught at once, and never the end of the story',()=>{
    const { g,t } = play(id,{ stubborn:true,most:900 }), good = play(id)
    assert.ok(g.seen>=runs[id].watch.length-1,'only seen '+g.seen)
    assert.ok(t>good.t,'stubborn '+t+' careful '+good.t)
    assert.ok(g.won)
  })
  test(id+': a hand that only waits stays where it is and is never caught',()=>{
    const { g } = play(id,{ idle:true })
    assert.equal(g.s,0)
    assert.equal(g.seen,0)
    assert.equal(g.phase,'away')
  })
  test(id+': blind tapping gets there too',()=>{ for (const mash of [.6,1,1.7]) assert.ok(play(id,{ mash,most:900 }).g.won,'mash '+mash) })
}
test('the creak grows with the pull and dies away, and turns the head sooner',()=>{
  const g = creep('tail')
  g.pull(true)
  let last = 0
  for (let i=0;i<20;i++) { g.tick(.05); assert.ok(g.creak>last); last = g.creak }
  g.pull(false)
  for (let i=0;i<60;i++) g.tick(.05)
  assert.equal(g.creak,0)
  const until = pull=>{ const g = creep('tail'); let t = 0; while (g.phase==='away' && t<60) { g.pull(t%(pull+1.2)<pull); g.tick(.05); t += .05 } return t }
  assert.ok(until(3)<until(.7))
})
test('seen: the last few metres, never behind a collector he has passed',()=>{
  const g = creep('tail',{ done:1 }), from = g.s
  g.pull(true)
  while (!g.seen) g.tick(.05)
  const at = g.s
  while (g.phase==='back') g.tick(.05)
  assert.ok(at-g.s<=LOST+.01)
  assert.ok(g.s>=from)
  assert.equal(g.done,1)
  assert.equal(g.pulling,false)
})
test('there is always time to let go after his head begins to turn',()=>{
  for (const id of Object.keys(runs)) for (let done=0;done<runs[id].watch.length;done++) {
    const g = creep(id,{ done })
    g.pull(true)
    let warned = 0
    while (!['turn'].includes(g.phase) && g.done===done) g.tick(.02)
    if (g.done!==done) continue
    for (;warned<.65;warned+=.02) g.tick(.02)
    g.pull(false)
    while (g.phase!=='away') { g.tick(.02); assert.equal(g.seen,0,id+' '+done) }
  }
})
