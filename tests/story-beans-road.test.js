import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import '../src/quests/quest-places.js'
import { story,places } from '../stories/beans/story.js'
import { roads } from '../stories/beans/rules.js'
import { revisit } from '../stories/beans/world.js'
import { rehearse } from '../stories/parts/rehearse.js'
import { begin,follow } from '../stories/engine.js'
import { journey } from '../src/map/roads.js'
import { recommended } from './fixtures/stories/parts/bout.js'

for (const [i,a] of story.actions.entries()) if (roads[a.id]) test(a.id+' ends on arrival at any speed, without a single find',async()=>{
  for (const mode of ['steady','fast','uneven','leap']) {
    const s = recommended()
    rehearse(story,s).dispose()
    assert.ok(begin(s,'beans'))
    s.quests['st-beans'].at = a.at
    s.receipts.stories.slots.beans.check = a.at
    assert.ok(follow(s,'beans'))
    Object.assign(s,{ x:places[story.actions[i-1].goal.place].x,z:places[story.actions[i-1].goal.place].z })
    const trial = rehearse(story,s), { city,p } = trial, to = places[a.goal.place]
    try {
      await city.ready
      const route = journey(p,to,.39)
      let metres = 0, l = p
      for (const n of route) { metres += Math.hypot(n.x-l.x,n.z-l.z); l = n }
      assert.ok(metres>8 && metres<75,a.id+' '+metres)
      if (mode==='steady') console.log(a.id,Math.round(metres),'m')
      let n = 0
      while (route.length && trial.action.id===a.id) {
        const dt = mode==='uneven'?[.016,.04,.28,.09][n++%4]:.06
        let left = mode==='leap'?Infinity:mode==='fast'?9:dt*7.2
        while (route.length && left>0) {
          const q = route[0], d = Math.hypot(q.x-p.x,q.z-p.z), k = Math.min(1,left/(d||1))
          p.x += (q.x-p.x)*k; p.z += (q.z-p.z)*k
          if (d<=left) route.shift()
          left -= d
        }
        city.frame(Math.min(.28,dt*(mode==='steady'?1:5)))
      }
      for (let j=0;j<20 && trial.action.id===a.id;j++) city.frame(.28)
      assert.equal(trial.action.id,story.actions[i+1].id,mode)
    } finally { trial.dispose() }
  }
})
test('the cart and the lamp walk put Lucius at the next place, also after a reload in the closing shot',async()=>{
  for (const [step,from,to] of [['rinse','tomb','vats'],['guest','shrine','pits'],['prints','pits','shrine'],['choice','shrine','shrine']]) {
    const s = recommended()
    rehearse(story,s).dispose()
    assert.ok(begin(s,'beans'))
    const { at } = story.actions.find(a=>a.id===step), slot = s.receipts.stories.slots.beans
    s.quests['st-beans'].at = at
    slot.check = at
    slot.data = { carried:true,followed:true }
    Object.assign(s,{ x:places[from].x,z:places[from].z })
    const trial = rehearse(story,s)
    try {
      await trial.city.ready
      for (let i=0;i<3;i++) trial.step(.05)
      assert.ok(Math.hypot(trial.p.x-places[to].x,trial.p.z-places[to].z)<.5,step)
      assert.ok(trial.city.atGoal && trial.city.shot,step+' has its own camera')
    } finally { trial.dispose() }
  }
})
test('both endings stay at the shrine, twenty visits leave nothing behind',()=>{
  const ctx = { s:{quests:{}},scene:new T.Group(),floor:()=>0 }
  assert.equal(revisit(ctx),undefined)
  for (const choice of ['masks','lamp']) {
    ctx.s.quests['st-beans'] = { at:140,done:true,flags:{choice} }
    for (let i=0;i<20;i++) {
      const v = revisit(ctx)
      assert.equal(!!ctx.scene.getObjectByName('tenth light'),choice==='lamp')
      v.dispose()
      assert.equal(ctx.scene.children.length,0)
    }
  }
})
