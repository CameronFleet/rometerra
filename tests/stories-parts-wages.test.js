import { test } from 'node:test'
import assert from 'node:assert/strict'
import { wages } from '../stories/parts/wages.js'
import { bind, view, trailPaid } from '../stories/old.js'
import { settleOnce } from '../stories/store.js'

const contract = wages('beans', [
  { quest:'job', step:0, key:'lesson', resume:10 },
  { quest:'job', step:'final', key:'ring', kit:'scribaring' },
  { quest:'job', step:'final', key:'fee', resume:20 },
  { quest:'nia', step:1, key:'lamps' }
])
const switches = { beans:true }
bind({ id:'beans', replaces:contract.replaces }, contract, switches)
const step = { xp:{ Streetwise:1 }, choices:[{ xp:{ Oratory:2 }, flag:'talk' }] }
const registry = { job:{ steps:[step], rewards:{ gold:5, kit:['scribaring'], papers:['note'], items:{bread:1} } } }
const save = () => ({ quests:{ 'st-beans':{ at:0 }, job:{ at:0 } }, gold:0, asses:0,
  receipts:{ stories:{ v:1, paid:{}, slots:{ beans:{ token:1, check:0, data:{ followed:true, old:1 } } } } } })

test('on, off, old hand-in, on again retains XP, independent kit and fee receipts', () => {
  const s = save()
  assert.ok(settleOnce(s,'beans:lesson',{}).paid)
  s.receipts.stories.paid['beans:ring'] = 1
  switches.beans = false
  const q = view(s,registry).job
  assert.deepEqual(q.steps[0], { xp:{}, choices:[{ xp:{}, flag:'talk' }] })
  assert.equal(q.rewards.gold,5)
  assert.deepEqual(q.rewards.kit,[])
  assert.equal(registry.job.rewards.kit.length,1)
  s.gold += q.rewards.gold
  s.quests.job.done = true
  switches.beans = true
  assert.ok(contract.reconcile(s))
  assert.ok(contract.reconcile(s))
  assert.equal(s.quests['st-beans'].at,20)
  assert.deepEqual(s.receipts.stories.slots.beans,{ token:2, check:null, data:{ followed:true } })
  assert.ok(settleOnce(s,'beans:fee',{ denarii:5 }).before)
  assert.equal(s.gold,5)
  assert.deepEqual(view(s,registry).job.rewards,{ dignitas:0 })
})

test('earlier evidence, partial steps, outside errands and reverse order', () => {
  const s = save()
  s.side = { nia:2 }
  s.quests.job.at = 1
  assert.deepEqual(contract.convert(s).paid,['lesson','lamps'])
  assert.ok(contract.reconcile(s))
  assert.ok(trailPaid(s,'nia',1))
  assert.ok(settleOnce(s,'beans:fee',{ denarii:5 }).paid)
  switches.beans = false
  assert.deepEqual(view(s,registry).job.rewards,{ dignitas:0 })
  switches.beans = true
  assert.ok(contract.reconcile(s))
  assert.equal(s.gold,5)
  assert.deepEqual(contract.legacyRegistry(s,{}),{})
})

test('old and replacement payments in every order including an interrupted hand-in', () => {
  // Step and wage stay in order on each path. Interleave both paths.
  for (const sequence of ['abAB','aAbB','aABb','ABab','AaBb','AabB']) {
    const s = save()
    let lessons = 0
    for (const event of sequence) {
      const old = event===event.toLowerCase()
      switches.beans = !old
      if (!old) assert.ok(contract.reconcile(s))
      const q = view(s,registry).job
      if (event==='a') {
        lessons += q.steps[0].xp.Streetwise || 0
        s.quests.job.at = 1
      }
      if (event==='b') {
        s.gold += q.rewards.gold || 0
        s.quests.job.done = true
      }
      if (event==='A' && settleOnce(s,'beans:lesson',{}).paid) lessons++
      if (event==='B') settleOnce(s,'beans:fee',{denarii:5})
    }
    switches.beans = true
    assert.ok(contract.reconcile(s))
    assert.equal(lessons,1,sequence)
    assert.equal(s.gold,5,sequence)
    assert.equal(s.receipts.stories.paid['beans:fee'],1)
  }
})

test('retired steps settle once without advancing an old record', () => {
  const bridge = wages('beans',[{ quest:'job', step:2, key:'retired',
    owed:s=>s.quests.job.at===1, award:{ denarii:2 } }])
  const s = save()
  s.quests.job.at = 1
  assert.ok(bridge.reconcile(s))
  assert.ok(bridge.reconcile(s))
  assert.equal(s.gold,2)
  assert.deepEqual(s.quests.job,{at:1})
})
