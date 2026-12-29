import test from 'node:test'
import assert from 'node:assert/strict'
import { begin, current, registerStory, finished, act } from '../stories/engine.js'
import { story } from '../stories/water/story.js'
import { registered } from '../stories/index.js'
import { work } from '../stories/water/rules.js'
import { doorsSave } from './m2-doors-fixture.js'
import { restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { walkable } from '../src/city/world.js'
import { canRide, leg } from '../src/ostia/barge.js'

const spec = registered.find(q => q.id === 'water') ?? registerStory(story)
const reload = s => restore(JSON.stringify(saveFile(s)),null)
test('all old grain steps, both rolls, both lamps and both versions of the second visit', () => {
  for (let step=0; step<=7; step++) for (const nia of [0,1,2])
    for (const uncle of [0,1,2,3,'pending']) for (const choice of ['flavia','rufus']) {
      const pending = uncle === 'pending'
      const old = doorsSave({ step, choice:step===7 ? choice : '', tales:[pending ? 2 : uncle,0,0],
        ...(pending && { unclePending:true }),side:{ nia,rufus:1 } })
      const c = story.convert(old)
      assert.equal(c.paid.includes('uncle'),uncle===2 || uncle===3)
      assert.equal(c.paid.includes('lamps'),nia===2)
      assert.equal(c.flags.loaf1, step>=3)
      assert.equal(c.flags.loaf2, step>=4)
      assert.equal(c.flags.tablet, step>=5)
      assert.equal(c.flags.roll, step>=6)
      if (step>=6) assert.equal(c.at,step===6 ? 160 : 170)
      let s = reload(old)
      assert.ok(begin(s,'water'))
      const start = structuredClone(s)
      while (!finished(s,'water')) {
        const a = current(s,'water'), id = a.id, token = s.receipts.stories.slots.water.token
        const evidence = { seconds:3, path:work[id]?.map(x=>x.includes('|') ? choice : x), choice, landed:id,status:'won',dodged:true }
        assert.equal(act(s,'water',id,token,{}).ok,false)
        assert.ok(act(s,'water',id,token,evidence).ok,id)
        assert.equal(act(s,'water',id,token,evidence).stale,true)
      }
      const expected = [15,15,20,25,choice==='rufus' ? 75 : 45].slice(Math.max(0,step-2)).reduce((a,b)=>a+b,0)
        + (nia<2 && step<5 ? 48 : 0) + (uncle===2 || uncle===3 ? 0 : 6)
      assert.equal(s.gold-start.gold,expected)
      s = reload(reload(s))
      assert.ok(finished(s,'water'))
      assert.equal(s.quests['st-water'].flags.settle,choice)
      for (const k of ['step','choice','side','tales','bag','track','watch']) assert.deepEqual(s[k],start[k])
      assert.equal(begin(s,'water'),false)
    }
})
test('all destinations are walkable and use the original free quays', () => {
  assert.ok(canRide(doorsSave()))
  let at = spec.places[spec.start.place]
  const boats = []
  for (const a of spec.actions) {
    const next = spec.places[a.goal.place]
    assert.ok(walkable(next.x,next.z),a.id)
    const trip = leg(at,next)
    if (trip) boats.push(trip.id)
    at = next
  }
  assert.deepEqual(boats,['barge-rome','barge-ostia'])
})

test('a payment earned in the old reader between visits is credited on the next successful move',()=>{
  const s=doorsSave({step:6})
  assert.ok(begin(s,'water'))
  s.step=7
  s.choice='rufus'
  s.gold+=75
  const before=structuredClone(s)
  assert.ok(follow(s,'water'))
  assert.equal(current(s,'water').id,'basket')
  assert.equal(act(s,'water','settle',0,{choice:'rufus'}).ok,false)
  assert.equal(s.gold,before.gold)
  assert.equal(s.receipts.stories.paid['water:private'],1)
  assert.equal(s.receipts.stories.paid['water:ledger'],1)
})

test('both chalk rings fit on clear city ground',()=>{
  for(const at of [story.places.line,story.places.cove]) {
    for(let x=-5;x<=5;x++) for(let z=-5;z<=5;z++) {
      if(Math.hypot(x,z)>5.47) continue
      assert.ok(walkable(at.x+x,at.z+z),at.name+' '+x+','+z)
    }
  }
})

test('only the private offer receives the second grant, on the same draft',()=>{
  for (const choice of ['rufus','flavia']) {
    const s=doorsSave({step:6})
    begin(s,'water')
    const evidence={path:['roll','stylus',choice],choice,seconds:3}
    const result=act(s,'water','settle',0,evidence)
    assert.deepEqual(result.awards.map(a=>a.key),choice==='rufus'?['ledger','private']:['ledger'])
    assert.equal(s.gold,choice==='rufus'?575:545)
    const saved=structuredClone(s)
    assert.ok(act(s,'water','settle',0,evidence).stale)
    assert.deepEqual(s,saved)
  }
})

import { follow,skip,checkpoint } from '../stories/engine.js'
import { trails,legacyRegistry,keys,reconcile } from '../stories/water/wages.js'
import { credits,readStory } from '../stories/old.js'

test('wage tables use old pre-hand-in indices without altering the registry',async()=>{
  assert.equal((await readStory('water')).wages.reconcile,reconcile)
  assert.deepEqual(trails.main,[null,null,'queue','lights','weight','cargo','ledger'])
  assert.deepEqual(trails.nia,[null,'lamps'])
  assert.deepEqual(trails.story0,[null,null,'uncle'])
  for (const choice of ['flavia','rufus']) {
    const c=story.convert(doorsSave({step:7,choice}))
    assert.ok(c.paid.includes('private') && c.paid.includes('ledger'))
  }
  for (let i=0;i<7;i++) {
    const old=story.convert(doorsSave({step:i+1,choice:'rufus'}))
    const before=story.convert(doorsSave({step:i}))
    assert.deepEqual(keys('main',i,'rufus'),old.paid.filter(k=>!before.paid.includes(k)))
  }
  assert.deepEqual(keys('nia',1),['lamps'])
  assert.deepEqual(keys('story0',2),['uncle'])
  const quest={steps:Array.from({length:7},()=>({xp:{Oratory:20},choices:[{xp:{Oratory:20}}]})),
    rewards:{gold:45,papers:['p'],items:{bread:1},unlocks:['grain'],xp:{Oratory:20}}}
  const registry={main:quest,nia:quest,story0:quest}
  const s=doorsSave({step:3,side:{nia:2},tales:[2,0,0]})
  begin(s,'water')
  const view=legacyRegistry(s,registry)
  assert.deepEqual(view.main.steps[2].choices[0].xp,{})
  assert.equal(view.main.rewards,quest.rewards)
  assert.deepEqual(view.nia.rewards,{dignitas:0})
  assert.deepEqual(view.story0.rewards,{dignitas:0})
  assert.equal(quest.steps[2].xp.Oratory,20)
  assert.deepEqual(legacyRegistry(s,{}),{})
})

test('resume moves to the old roll once and retires stale hand positions',()=>{
  const s=doorsSave()
  begin(s,'water')
  checkpoint(s,'water',{job:'queue',path:['prima']})
  s.step=6
  const old=structuredClone(s)
  assert.ok(follow(s,'water'))
  const slot=s.receipts.stories.slots.water
  assert.equal(slot.token,1)
  assert.equal(slot.check,160)
  assert.ok(slot.data.followed)
  assert.equal(slot.data.path,undefined)
  assert.equal(current(s,'water').id,'settle')
  assert.ok(follow(s,'water'))
  assert.equal(s.receipts.stories.slots.water.token,1)
  assert.equal(s.gold,old.gold)
  assert.deepEqual(s.xp,old.xp)
  assert.equal(s.receipts.stories.paid['water:cargo'],1)
})

test('Skip from each old step preserves paid decisions and cannot pay twice',()=>{
  for (let step=0;step<=7;step++) {
    const s=doorsSave({step,choice:step===7?'rufus':''})
    begin(s,'water')
    const n=s.gold
    const expected=[15,15,20,25,45].slice(Math.max(0,step-2)).reduce((a,b)=>a+b,0)+(step<5?48:0)+6
    assert.ok(skip(s,'water',0).ok)
    assert.equal(s.gold,n+expected)
    assert.equal(s.quests['st-water'].flags.settle,step===7?'rufus':'flavia')
    assert.ok(credits(s).has('story0'))
    assert.ok(finished(reload(s),'water'))
    assert.equal(skip(s,'water',0).ok,false)
    assert.equal(s.gold,n+expected)
  }
})

import { newJourney } from '../src/game/tutorial.js'
test('the First Day keeps Go until the crossing is available',()=>{
  for (const intro of [0,3]) {
    const s={...newJourney(),intro}
    const before=structuredClone(s)
    assert.equal(canRide(s),false)
    assert.equal(begin(s,'water'),false)
    assert.deepEqual(s,before)
  }
})
test('a retired Nysa job pays the old promise once on entry or a later resume',()=>{
  for (const step of [3,5,6,7]) {
    const s=doorsSave({step,side:{nia:1},choice:step===7?'rufus':''})
    const xp=s.xp.Oratory
    assert.ok(begin(s,'water'))
    if(step===3) {assert.equal(s.gold,500);s.step=5}
    assert.ok(follow(s,'water'))
    assert.ok(follow(s,'water'))
    assert.equal(s.gold,548)
    assert.equal(s.xp.Oratory,xp+20)
    assert.equal(s.side.nia,1)
    assert.equal(s.receipts.stories.paid['water:lamps'],1)
    const slot=s.receipts.stories.slots.water
    assert.ok(skip(s,'water',slot.token).ok)
    assert.equal(s.gold,548+(step<=5?25:0)+(step<7?45:0)+6)
  }
})
