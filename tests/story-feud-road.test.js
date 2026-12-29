import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { story,places } from '../stories/feud/story.js'
import { journey } from '../src/map/roads.js'
import { walkable } from '../src/city/world.js'

test('every place is open ground, and the city has a road from each to the next',()=>{
  let from = places.flavia, short = 0
  for (const a of story.actions) {
    const to = places[a.goal.place]
    assert.ok(walkable(to.x,to.z),a.id)
    if (to===from) continue
    const legs = journey(from,to,.39)
    assert.ok(legs,a.id+' has no road')
    let m = 0, p = from
    for (const q of legs) { m += Math.hypot(q.x-p.x,q.z-p.z); p = q }
    assert.ok(Math.hypot(p.x-to.x,p.z-to.z)<=to.radius+1.5,a.id+' is never reached')
    console.log(a.id,Math.round(m),'m',story.cuts[a.id] ? 'card' : 'on foot')
    // A card for every walk with nothing to do on it. The rest is short.
    if (story.cuts[a.id]) assert.ok(m>150,a.id+' is too near for a card')
    else { assert.ok(m<75,a.id+' walks '+m); short += m }
    from = to
  }
  assert.ok(short<150)
})
test('the stage grounds hang together: cart and fights have level paving',async()=>{
  const { elevation } = await import('../src/map/geography.js'), { deck } = await import('../src/landmarks/landmarks.js')
  const high = (x,z)=>elevation(x,z)+deck(x,z)
  for (const k of ['rostra','island','market','street']) for (let i=0;i<32;i++) for (const r of [2,4,6]) {
    const x = Math.round(places[k].x+r*Math.sin(i*Math.PI/16)), z = Math.round(places[k].z+r*Math.cos(i*Math.PI/16))
    assert.ok(walkable(x,z) && Math.abs(high(x,z)-high(places[k].x,places[k].z))<.2,k+' '+[x,z])
  }
  // The length of the bridge the cart runs, with room for the collectors' tables.
  const { x,z,yaw } = places.bridge
  for (let s=-10;s<=8;s++) for (const u of [-2,0,3]) assert.ok(walkable(Math.round(x+s*Math.sin(yaw)+u*Math.cos(yaw)),Math.round(z+s*Math.cos(yaw)-u*Math.sin(yaw))),'bridge '+[s,u])
})

test('both outcomes can be remounted twenty times',async()=>{
  const {revisit}=await import('../stories/feud/world.js')
  const ctx={s:{quests:{}},scene:new T.Group(),floor:()=>0}
  assert.equal(revisit(ctx),undefined)
  for (const keeper of ['stewards','compact']) {
    ctx.s.quests['st-feud']={at:180,done:true,flags:{keeper}}
    for (let n=0;n<20;n++) {
      const visit=revisit(ctx)
      visit.tick(.1)
      assert.ok(ctx.scene.children.length)
      visit.dispose()
      assert.equal(ctx.scene.children.length,0)
    }
  }
})

