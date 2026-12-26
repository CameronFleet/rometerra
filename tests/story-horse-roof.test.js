import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { drill,near,rounds } from '../stories/horse/roof.js'
import { volleys } from '../stories/horse/rules.js'
import { places,story } from '../stories/horse/story.js'
import { rehearse } from '../stories/parts/rehearse.js'
import { begin,follow } from '../stories/engine.js'
import { recommended } from './fixtures/stories/parts/bout.js'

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
test('through the real runtime: dragged to the light, then let go, and tapped',async()=>{
  globalThis.innerWidth = 390
  globalThis.innerHeight = 844
  const s = recommended()
  rehearse(story,s).dispose() // register with the real engine
  assert.ok(begin(s,'horse'))
  const a = story.actions.find(a=>a.id==='roof'), to = places.range
  s.quests['st-horse'].at = a.at
  s.receipts.stories.slots.horse.check = a.at
  assert.ok(follow(s,'horse'))
  Object.assign(s,{ x:to.x,z:to.z })
  const trial = rehearse(story,s), { city } = trial
  try {
    await city.ready
    let drags = 0, held = 0
    for (let n=0;n<4000 && trial.action?.id==='roof' && !city.filming;n++) {
      trial.step(.05)
      const w = trial.world, p = w?.expected && w.targets.gap
      if (!p || n%6) continue
      trial.draw(.05)
      if (w.drill.done%2) { city.press(p.x,p.y)(p.x,p.y,false,.1); continue }
      const up = city.press(195,p.y+30)
      assert.equal(typeof up.move,'function')
      for (let i=1;i<=8;i++) { up.move(195+(p.x-195)*i/8,p.y+30-30*i/8); trial.step(.05) }
      // The shield already follows while the finger is still down.
      if (near(w.drill.to,w.drill.gap())) held++
      up(p.x,p.y,true,.4)
      drags++
    }
    assert.ok(drags>=3 && held>=3,drags+' '+held)
    assert.ok(city.filming)
    assert.equal(trial.world.drill.bruises,0)
  } finally { trial.dispose() }
})
test('the street’s big ring goes out when a scene begins',async()=>{
  const { mount } = await import('../stories/horse/world.js'), T = await import('three')
  const scene = new T.Scene(), own = new T.Group(), rome = new T.Group()
  const flag = new T.Mesh(new T.RingGeometry(.67,.84,16),new T.MeshBasicMaterial({ color:0xffe067 }))
  scene.add(flag,rome)
  rome.add(own)
  const a = story.actions.find(a=>a.id==='swim')
  const world = mount({ s:{ quests:{ 'st-horse':{ at:a.at,flags:{} } } },data:{},scene:own,hero:{ ...places.bank },floor:()=>0,
    clearing:()=>()=>{},prompt(){},sound(){},camera:{ hold(){},release(){} } })
  assert.equal(flag.visible,false)
  world.dispose()
})
