import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { large,story,places } from '../stories/hands/story.js'
import { nearest,walkable } from '../src/city/world.js'
import { journey } from '../src/map/roads.js'
import { recommended } from './fixtures/stories/parts/bout.js'
import { rehearse } from '../stories/parts/rehearse.js'
import { circus } from './fixtures/stories/hands.js'
import { memory } from '../stories/hands/horse.js'

const length = (a,b)=>{ let d = 0, p = nearest(a); for (const q of journey(p,nearest(b)) || []) { d += Math.hypot(q.x-p.x,q.z-p.z); p = q } return d }
test('every place can be walked to',()=>{
  for (const [k,p] of Object.entries(places)) assert.ok(walkable(p.x,p.z),k)
  const legs = { trail:['altar','bull'],pen:['bull','pen'],lead:['pen','arcade'] }
  for (const [k,[a,b]] of Object.entries(legs)) { const d = length(places[a],places[b]); console.log(k,Math.round(d),'m'); assert.ok(d>0 && d<230,k+' '+d) }
})
// Play a step's touches with the real runtime. `how` drives the reins.
async function play({ until,how = w=>w.due,race }) {
  const s = recommended(), trial = rehearse(story,s), was = globalThis.__circus, facts = []
  globalThis.__circus = race || circus()
  const step = async dt=>{ await trial.city.ready; trial.step(dt); await trial.city.ready }
  try {
    trial.start()
    while (trial.walking) await step(.1)
    trial.talk()
    for (let n=0;n<30000;n++) {
      await step(.06)
      const { world,action,city } = trial
      if (!action && !city.filming) break
      if (action && until?.(action.id,trial,facts)) return { s,trial,facts }
      if (city.filming) continue
      if (!city.atGoal && !trial.walking) city.advance()
      if (city.presentation==='retry') { city.advance(); continue }
      if (trial.walking || !world || world.road) continue
      let p
      if (world.game) { const d = world.decision; p = d.kind!=='wait' && n%4===0 && d } else if (world.want) p = how(world) && world.targets.rein
      else p = world.targets?.[world.phase==='fallen' ? facts.pick : world.expected]
      if (!p) continue
      trial.draw(.1)
      city.press(p.x,p.y)?.(p.x,p.y,false,.1)
    }
    return { s,trial,facts }
  } finally { trial.dispose(); globalThis.__circus = was }
}
test('what he learnt at the post is still in the save at the start line, and he is taken there and back',async()=>{
  const seen = {}
  await play({ until(id,t) {
    seen[id] ??= { ...t.s.receipts.stories.slots.hands.data,x:t.p.x,z:t.p.z }
    return id==='laps' && t.world?.targets?.band
  } }).then(()=>{})
  assert.equal(memory(seen.harness).kind,1,'a calm walk under the seats')
  assert.ok(memory(seen.laps).kind>=2,'and a good bend')
})
test('thrown, then walking home still finishes the story, with full pay',{ skip:!large && 'no Circus to race in on the small map' },async()=>{
  let starts = 0
  const { s } = await play({ race:{ open({ guest,end }) { starts++; guest.line({ you:{} }); queueMicrotask(()=>end('lost',{ home:false,state:'out',place:4 })) } },
    until:(id,t,facts)=>{ facts.pick = starts<2 ? 'again' : 'walk'; return false } })
  assert.equal(starts,2)
  const q = s.quests['st-hands']
  assert.ok(q.done)
  assert.deepEqual([q.flags.laps,q.flags.hand],['walked','gentle'])
  assert.equal(s.receipts.stories.paid['hands:fee'],1)
})
test('a hauled race ends with the ribbon in Sura’s hand',{ skip:!large && 'no Circus to race in on the small map' },async()=>{
  const { s } = await play({ how:w=>w.want==='hold' && w.due,race:{ open({ guest,end }) {
    // Pulling down both far straights.
    guest.line({ you:{} })
    for (let k=0;k<6;k++) { for (let i=0;i<60;i++) guest.temper.tick({ pull:-1,to:150,from:50 },.05); guest.temper.tick({ pull:0,arc:true,u:.9 },.05); guest.temper.tick({ pull:1,to:150,from:2 },2) }
    queueMicrotask(()=>end('won',{ home:true,state:'drive',place:4 }))
  } } })
  assert.equal(s.quests['st-hands'].flags.hand,'hard')
  assert.equal(s.quests['st-hands'].flags.laps,'last')
})
