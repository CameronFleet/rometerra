import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh,restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { registerStory,begin,act,current,finished,follow,skip,replay } from '../stories/engine.js'
import { bind,view } from '../stories/old.js'
import { validAward } from '../stories/store.js'
import { quests as registry } from '../quests/index.js'
import { story } from '../stories/jupiter/story.js'
import { paths,options,roads,carries,at,end } from '../stories/jupiter/rules.js'

const id = 'jupiter', spec = registerStory(story)
const token = s=>s.receipts.storyReplay?.slot.token ?? s.receipts.stories.slots[id].token
const skills = ['Pietas','Streetwise','Oratory','Athletics','Harvest','Cooking']
const wealth = s=>[s.gold,...skills.map(k=>s.xp[k]),s.papers.includes('cornelia-letter')?1:0,
  ['pietas','athletics-laps','vow-apollo'].filter(k=>s.unlocks.includes(k)).length,(s.vows?.known || []).filter(k=>['jupiter','apollo'].includes(k)).length]
const full = [100,1200+100+400+350,100+300,300,150+200,100+125,100+125,1,3,2]
const minus = (a,b)=>a.map((v,i)=>v-b[i])
const evidence = ({ id:k,type },pick={})=>{
  if (type==='fight') return { status:'won' }
  if (k==='hen') return { home:true }
  if (roads[k]) return { arrived:true }
  if (carries.includes(k)) return { arrived:true,full:true }
  if (k==='sack') return { full:true }
  if (k==='roast') return { golden:true }
  const choice = options[k] && (pick[k] || options[k][0])
  return { touched:true,path:paths[k].split(' ').concat(choice || []),...(choice && { choice }) }
}
function finish(s,pick) {
  while (current(s,id)) {
    const a = current(s,id), t = token(s), e = evidence(a,pick)
    assert.equal(act(s,id,a.id,t,{}).ok,false)
    assert.ok(act(s,id,a.id,t,e).ok,a.id)
    assert.ok(!act(s,id,a.id,t,e).ok)
  }
}
const order = ['birds','vesta','mola'], length = k=>registry[k].steps.length
// Every point an old player can have stopped at, one errand after the other.
const points = order.flatMap((k,i)=>Array.from({ length:length(k)+1 },(_,n)=>({ i,k,n })))
const set = (s,{ i,k,n })=>{
  for (const j of order.slice(0,i)) s.quests[j] = { at:length(j),done:true }
  if (n) s.quests[k] = { at:n,...(n===length(k) && { done:true }) }
}
// What the old errands had already given by then, from their own pages.
function had({ i,k,n }) {
  const w = full.map(()=>0)
  const xp = o=>{ for (const [s,v] of Object.entries(o || {})) w[1+skills.indexOf(s)] += v }
  for (const [j,name] of order.entries()) {
    const q = registry[name], done = j<i || j===i && n===length(name)
    q.steps.forEach((a,m)=>{ if (done || j===i && m<n) { xp(a.xp); xp(a.grant?.xp) } })
    if (!done) continue
    const r = q.rewards
    xp(r.xp)
    w[0] += r.gold; w[7] += r.papers?.length || 0; w[8] += r.unlocks?.length || 0; w[9] += r.vows?.length || 0
  }
  return w
}
test('the full sum is what the three old errands gave',()=>assert.deepEqual(had({ i:2,k:'mola',n:length('mola') }),full))
test('an award teaches only real vows, and once',()=>{
  assert.ok(validAward({ vows:['jupiter'] }))
  for (const vows of [['nobody'],['jupiter','jupiter'],'jupiter',[1]]) assert.ok(!validAward({ vows }))
})
test('every point in the old errands, both answers, no wage twice or lost',()=>{
  for (const p of points) for (const answer of ['expose','replace']) {
    const label = p.k+' '+p.n, s = fresh()
    delete s.intro
    set(s,p)
    const before = wealth(s)
    assert.ok(begin(s,id),label)
    assert.deepEqual(wealth(s),before,label)
    const over = p.k==='mola' && p.n===length('mola')
    assert.equal(!!finished(s,id),over,label)
    finish(s,{ answer,vow:answer==='expose'?'wait':'offer' })
    assert.deepEqual(minus(wealth(s),before),minus(full,had(p)),label)
    const copy = restore(JSON.stringify(saveFile(s)),null)
    assert.ok(copy)
    assert.deepEqual(copy.vows,s.vows)
    // Switched off again: nothing left in the old errands to pay twice.
    bind(spec,story.wages,{ jupiter:false })
    const quest = view(copy,registry)
    for (const k of order) {
      assert.deepEqual(quest[k].rewards,{ dignitas:0 },label+' '+k)
      for (const a of quest[k].steps) assert.ok(!Object.keys(a.xp || {}).length && !Object.keys(a.grant?.xp || {}).length,label+' '+a.id)
    }
    bind(spec,story.wages,{ jupiter:true })
    const after = wealth(copy)
    assert.ok(replay(copy,id,token(copy)))
    finish(copy,{ answer:answer==='expose'?'replace':'expose' })
    assert.deepEqual(wealth(copy),after)
  }
})
test('where an old save comes in',()=>{
  const want = { 'birds 5':at.feeder,'birds 6':at.dish,'birds 11':at.vow,'birds 12':at.tag,'vesta 2':at.tag,'vesta 3':at.dip,'vesta 6':at.lip,'vesta 8':at.sack,'mola 3':at.sack,'mola 4':at.seal,'mola 5':at.proof }
  for (const [key,n] of Object.entries(want)) {
    const [k,m] = key.split(' '), s = fresh()
    delete s.intro
    set(s,{ i:order.indexOf(k),k,n:+m })
    begin(s,id)
    assert.equal(current(s,id).at,n,key)
  }
})
test('switched off, played on, switched back, then skipped',()=>{
  for (const p of points) {
    const label = p.k+' '+p.n, s = fresh()
    delete s.intro
    assert.ok(begin(s,id))
    const before = wealth(s)
    set(s,p)
    follow(s,id)
    if (finished(s,id)) { assert.equal(p.n,length('mola')); assert.equal(s.quests['st-jupiter'].flags.answer,'expose'); continue }
    assert.ok(skip(s,id,token(s)).ok,label)
    assert.ok(!skip(s,id,token(s)).ok)
    assert.equal(s.quests['st-jupiter'].at,end)
    assert.deepEqual(minus(wealth(s),before),minus(full,had(p)),label)
  }
})
