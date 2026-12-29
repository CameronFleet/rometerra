import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh,restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { registerStory,begin,act,current,finished,follow,skip,replay } from '../stories/engine.js'
import { bind,view } from '../stories/old.js'
import { quests as registry } from '../quests/index.js'
import { story } from '../stories/hands/story.js'
import { paths,options,roads,at,end } from '../stories/hands/rules.js'

const id = 'hands', spec = registerStory(story)
const token = s=>s.receipts.storyReplay?.slot.token ?? s.receipts.stories.slots.hands.token
const wealth = s=>[s.gold,s.xp.Athletics,s.dignitas]
const minus = (a,b)=>a.map((v,i)=>v-b[i])
function evidence({ id:k,type },pick={}) {
  if (type==='fight') return { status:'won' }
  if (roads[k] || k==='crowd') return { arrived:true }
  if (k==='bend') return { turned:true }
  const choice = options[k] && (pick[k] || options[k][0])
  if (k==='laps') return { choice,home:choice!=='walked' }
  return { touched:true,path:paths[k].split(' ').concat(choice || []),...(choice && { choice }) }
}
function finish(s,pick) {
  while (current(s,id)) {
    const a = current(s,id), t = token(s), e = evidence(a,pick)
    assert.equal(act(s,id,a.id,t,{}).ok,false,a.id+' without evidence')
    assert.ok(act(s,id,a.id,t,e).ok,a.id)
    assert.ok(!act(s,id,a.id,t,e).ok)
  }
}
const old = n=>{
  const s = fresh()
  delete s.intro
  if (n) s.quests['both-hands'] = n===8 ? { at:8,done:true } : { at:n }
  if (n>=6) s.flags = { ...s.flags,'race-colour':'blue' }
  return s
}
const resume = [0,0,0,at('laps'),at('colours'),at('colours'),end,end]
const small = !registry['both-hands'] // the smaller town never had the old errand
for (let n=0;n<=8;n++) test('old errand at step '+n,()=>{
  const s = old(n), before = wealth(s)
  assert.ok(begin(s,id))
  assert.deepEqual(wealth(s),before)
  if (n<8) assert.equal(current(s,id).at,resume[n])
  else assert.ok(finished(s,id))
  if (n>=6) assert.equal(s.quests['st-hands'].flags.colours,'blue')
  finish(s,{ hand:n%2 ? 'hard' : 'gentle' })
  assert.deepEqual(minus(wealth(s),before),n===8 ? [0,0,0] : [30,400,s.dignitas-before[2]])
  // Read back and switched off, the old errand has nothing left to pay twice.
  const copy = restore(JSON.stringify(saveFile(s)),null)
  assert.ok(copy)
  if (!small) {
    bind(spec,story.wages,{ hands:false })
    assert.deepEqual(view(copy,registry)['both-hands'].rewards,{ dignitas:0 })
  }
  bind(spec,story.wages,{ hands:true })
  const after = wealth(copy)
  assert.ok(replay(copy,id,token(copy)))
  finish(copy,{ colours:'green',laps:'walked' })
  assert.deepEqual(wealth(copy),after)
})
test('the race’s own records and purse stay where they are',()=>{
  const s = old(0)
  s.games = { race:{ races:7,wins:3,best:6123,shaves:9,colour:'green',pace:4,lost:0 } }
  const was = structuredClone(s.games)
  assert.ok(begin(s,id))
  finish(s)
  assert.deepEqual(s.games,was)
})
test('switched off, played on, switched back, skipped',()=>{
  for (let n=0;n<=8;n++) {
    const s = old(0)
    assert.ok(begin(s,id))
    const before = wealth(s)
    if (n) s.quests['both-hands'] = n===8 ? { at:8,done:true } : { at:n }
    follow(s,id)
    if (n===8) { assert.ok(finished(s,id)); continue }
    assert.ok(skip(s,id,token(s)).ok)
    assert.ok(!skip(s,id,token(s)).ok)
    assert.deepEqual(minus(wealth(s),before).slice(0,2),[30,400])
  }
})
