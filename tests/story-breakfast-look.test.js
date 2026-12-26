import './old-stage.js'
// The story's own mechanic, played through the real runtime and real presses.
import test from 'node:test'
import assert from 'node:assert/strict'
import { story,places } from '../stories/breakfast/story.js'
import { answer,deciding,doorways,guests,options } from '../stories/breakfast/rules.js'
import { bearing,doors,open } from '../stories/breakfast/house.js'
import { begin,follow } from '../stories/engine.js'
import { rehearse } from '../stories/parts/rehearse.js'
import { recommended } from './fixtures/stories/parts/bout.js'
import { V } from '../stories/parts/props.js'

const wrap = a=>Math.atan2(Math.sin(a),Math.cos(a))
function start(id) {
  const s = recommended()
  rehearse(story,s).dispose() // register with the real engine
  assert.ok(begin(s,'breakfast'))
  const a = story.actions.find(a=>a.id===id)
  s.quests['st-breakfast'].at = s.receipts.stories.slots.breakfast.check = a.at
  assert.ok(follow(s,'breakfast'))
  Object.assign(s,{ x:places.court.x,z:places.court.z })
  return rehearse(story,s)
}
const run = async(t,seconds,until)=>{ for (let n=0;n<seconds*20;n++) { await t.city.ready; t.step(.05); if (until?.()) return true } return !until }
const press = (t,name)=>{
  t.draw(.05)
  const p = t.world.targets[name]
  assert.ok(p,'no '+name)
  const up = t.city.press(p.x,p.y)
  assert.ok(up,'missed '+name)
  up(p.x,p.y,false,.1)
}
// Which way his face points, in the garden's own frame.
const gaze = rig=>rig.g.rotation.y+rig.head.rotation.y
async function turnTo(t,door) {
  for (let n=0;n<5 && t.world.facing!==door;n++) { press(t,'left'); await run(t,3,()=>t.world.expected) }
  assert.equal(t.world.facing,door)
}
for (const [w,h] of [[390,844],[844,390]]) test('his eyes and head lead to his doorway from every side, '+w+'x'+h,async()=>{
  globalThis.innerWidth = w; globalThis.innerHeight = h
  for (const [id,row] of Object.entries(guests)) {
    const t = start(id)
    try {
      for (const g of row) {
        assert.ok(await run(t,15,()=>t.world?.expected && t.world.guest===g.id),g.id+' never came')
        for (const door of doorways) {
          await turnTo(t,door)
          const rig = await (async()=>{ await run(t,1.6); return null })() || find(t,g.id)
          const eyes = [g.eyes].flat(), side = wrap(bearing(eyes[0])-bearing(door)-Math.PI)
          if (eyes.includes(door)) {
            // The doorway stands above him, he turns to it and his eye still shows.
            const seen = wrap(gaze(rig)-bearing(door)-Math.PI)
            assert.ok(seen<-1.3 && seen>-1.95,g.id+' at '+door+': '+seen.toFixed(2))
          } else if (eyes.length>1) continue
          else if (Math.abs(side)>.25) {
            // His face stays in the picture and is turned to the right side.
            const seen = wrap(gaze(rig)-bearing(door)-Math.PI)
            assert.ok(Math.sign(seen)===Math.sign(side) && Math.abs(seen)>.2 && Math.abs(seen)<1.75,g.id+' from '+door+': '+seen.toFixed(2)+' for '+side.toFixed(2))
          }
        }
        // A wrong doorway: he shakes his head, nobody moves, nothing is saved.
        const wrong = doorways.find(d=>!g.want.includes(d)), data = JSON.stringify(t.s.receipts.stories.slots.breakfast.data)
        await turnTo(t,wrong)
        press(t,wrong)
        await run(t,1.6)
        assert.equal(t.world.guest,g.id)
        assert.equal(JSON.stringify(t.s.receipts.stories.slots.breakfast.data),data)
        assert.ok(t.world.expected,'no way on after a wrong doorway')
        await turnTo(t,g.want[0])
        press(t,g.want[0])
      }
      assert.ok(await run(t,8,()=>!t.city.filming && t.action?.id!==id),'stuck after '+id)
    } finally { t.dispose() }
  }
})
function find(t,who) {
  // The mechanic publishes its cast for exactly this test and the driver.
  return t.world.cast[who]
}
test('Leave with guests still on their way: they are seated on return, the next one waits',async()=>{
  globalThis.innerWidth = 390; globalThis.innerHeight = 844
  for (const [id,row] of Object.entries(guests)) for (let stop=1;stop<row.length;stop++) {
    const t = start(id)
    try {
      for (const g of row.slice(0,stop)) {
        assert.ok(await run(t,15,()=>t.world?.expected && t.world.guest===g.id))
        await turnTo(t,g.want[0])
        press(t,g.want[0])
      }
      await run(t,.2)
      t.reload()
      assert.ok(await run(t,15,()=>t.world?.expected),'nobody after the return')
      assert.equal(t.world.guest,row[stop].id)
      for (const g of row.slice(0,stop)) {
        const p = t.world.flow.find(g.id)
        assert.ok(p.seated && open(...p.at) && doors[g.want[0]].seats.some(s=>Math.hypot(s[0]-p.at[0],s[1]-p.at[1])<.01),g.id)
      }
    } finally { t.dispose() }
  }
})
test('both answers of both deciding guests, and nobody shares a seat',async()=>{
  globalThis.innerWidth = 390; globalThis.innerHeight = 844
  for (const [id,who] of Object.entries(deciding)) for (const door of guests[id].find(g=>g.id===who).want) {
    const t = start(id)
    try {
      for (const g of guests[id]) {
        assert.ok(await run(t,15,()=>t.world?.expected && t.world.guest===g.id))
        const to = g.id===who ? door : g.want[0]
        await turnTo(t,to)
        press(t,to)
      }
      const f = t.world.flow
      await run(t,8,()=>!t.city.filming && t.action?.id!==id)
      const choice = t.s.quests['st-breakfast'].flags[id]
      assert.equal(choice,answer(id,door))
      assert.ok(options[id].includes(choice))
      const goals = f.people.map(p=>(p.goal || p.at).join())
      assert.equal(new Set(goals).size,goals.length,'two on one seat: '+goals)
    } finally { t.dispose() }
  }
})
test('pulling the picture sideways walks round him too, a tap on him only repeats his words',async()=>{
  globalThis.innerWidth = 390; globalThis.innerHeight = 844
  const t = start('first')
  try {
    assert.ok(await run(t,15,()=>t.world?.expected))
    for (const [from,to] of [[120,300],[300,120]]) {
      const was = t.world.facing
      t.draw(.05)
      t.city.press(from,560)(to,560,true,.2)
      assert.ok(await run(t,3,()=>t.world.expected))
      assert.notEqual(t.world.facing,was)
    }
    assert.equal(t.world.facing,'front')
    t.draw(.05)
    t.city.press(255,600)(255,600,false,.1)
    await run(t,.5)
    assert.equal(t.world.guest,'rex')
    assert.match(t.city.line[1],/brother/)
  } finally { t.dispose() }
})
