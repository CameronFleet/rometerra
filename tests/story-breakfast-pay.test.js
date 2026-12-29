import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh,money,restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { registerStory,begin,act,current,finished,follow,skip,replay } from '../stories/engine.js'
import { bind,view } from '../stories/old.js'
import { quests as registry } from '../quests/index.js'
import { story } from '../stories/breakfast/story.js'
import { answer,deciding,guests,paths,options,roads,at } from '../stories/breakfast/rules.js'

const id = 'breakfast', spec = registerStory(story)
const token = s=>s.receipts.storyReplay?.slot.token ?? s.receipts.stories.slots.breakfast.token
const skills = ['Oratory','Scribing','Streetwise'], papers = ['letter','rent-receipt','bearers-contract']
const wealth = s=>[money(s),...skills.map(k=>s.xp[k]),s.papers.filter(k=>papers.includes(k)).length,s.unlocks.filter(k=>k==='litters').length]
const minus = (a,b)=>a.map((v,i)=>v-b[i])
const plus = rows=>rows.reduce((a,b)=>a.map((v,i)=>v+b[i]))
export function evidence({ id:k,type },pick={}) {
  if (type==='fight') return { status:'won' }
  if (roads[k]) return { arrived:true }
  if (guests[k]) {
    // A doorway for every guest, the deciding one's by the answer.
    const want = pick[k] || options[k]?.[0]
    const path = guests[k].map(g=>g.id+':'+(g.id===deciding[k] ? g.want.find(d=>answer(k,d)===want) : g.want[0]))
    return { touched:true,path,...(want && { choice:want }) }
  }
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
//      asses Ora  Scr  Str papers litters
const rows = {
  copy:[0,0,50,0,0,0], change:[8,0,0,0,0,0], sort:[0,0,0,100,0,0], fee:[320,100,400,0,2,0],
  deal:[0,300,0,100,0,0], wage:[960,1500,0,1000,1,1]
}
const none = Array(6).fill(0)
const lessons = { oratory:[0,500,0,0,0,0],scribing:[0,0,500,0,0,0] }
// call: 0 to 8 is the step he is on, 9 is handed in. strike: 0 to 10, 11 is handed in.
function old({ call,strike }) {
  const s = fresh()
  delete s.intro
  if (call) s.quests['morning-call'] = call===9 ? { at:9,done:true } : { at:call }
  if (strike) s.quests.bearers = strike===11 ? { at:11,done:true } : { at:strike }
  return s
}
// What the two old errands had not yet paid.
const last = { sort:['call',2],copy:['call',6],change:['call',7],fee:['call',8],deal:['strike',5],wage:['strike',10] }
const owed = mix=>plus([none,...Object.entries(rows).filter(([k])=>mix[last[k][0]]<=last[k][1]).map(([,v])=>v)])
const all = []
for (let call=0;call<=9;call++) for (let strike=0;strike<=11;strike++) all.push({ call,strike })
test('every mix of the two old errands pays what is left, once',()=>{
  for (const mix of all) for (const lesson of ['oratory','scribing']) {
    const s = old(mix), before = wealth(s), name = JSON.stringify(mix)+lesson
    assert.ok(begin(s,id),name)
    if (mix.call===9 && mix.strike===11) assert.ok(finished(s,id))
    finish(s,{ lesson })
    const taught = mix.strike===11 ? none : lessons[lesson]
    assert.deepEqual(minus(wealth(s),before),plus([owed(mix),taught]),name)
  }
})
test('where an old save goes on',()=>{
  for (const [mix,to] of [[{ call:0,strike:0 },0],[{ call:2,strike:0 },0],[{ call:3,strike:0 },at('letter')],[{ call:9,strike:0 },at('letter')],
    [{ call:9,strike:5 },at('letter')],[{ call:9,strike:6 },at('lift')],[{ call:0,strike:7 },at('lift')],[{ call:9,strike:9 },at('receipt')],
    [{ call:2,strike:11 },0],[{ call:6,strike:11 },at('letter')]]) {
    const s = old(mix)
    assert.ok(begin(s,id))
    assert.equal(current(s,id).at,to,JSON.stringify(mix))
  }
})
test('read back and switched off, the old errands have nothing left; replay pays nothing',()=>{
  for (const mix of all.filter((_,i)=>i%4===0)) {
    const s = old(mix)
    assert.ok(begin(s,id))
    finish(s,{ lesson:'oratory' })
    const copy = restore(JSON.stringify(saveFile(s)),null)
    assert.ok(copy)
    bind(spec,story.wages,{ breakfast:false })
    const q = view(copy,registry)
    assert.deepEqual(q['morning-call'].rewards,{ dignitas:0 })
    assert.deepEqual(q.bearers.rewards,{ dignitas:0 })
    assert.ok([2,6].every(i=>!Object.keys(q['morning-call'].steps[i].xp || {}).length) && !Object.keys(q.bearers.steps[5].xp || {}).length)
    assert.ok((q.bearers.steps[10].options || []).every(o=>!Object.keys(o.xp || {}).length),'old lesson still pays')
    bind(spec,story.wages,{ breakfast:true })
    const after = wealth(copy)
    assert.ok(replay(copy,id,token(copy)))
    finish(copy,{ knot:'hall',offer:'table',rexes:'seat',letter:'private',lesson:'scribing' })
    assert.deepEqual(wealth(copy),after)
  }
})
test('switched off, played on, switched back, skipped',()=>{
  for (const mix of all) {
    const s = old({ call:0,strike:0 })
    assert.ok(begin(s,id))
    const before = wealth(s), later = old(mix)
    s.quests = { ...s.quests,...later.quests }
    follow(s,id)
    const name = JSON.stringify(mix)
    if (finished(s,id)) { assert.deepEqual(minus(wealth(s),before),none,name); continue }
    assert.ok(skip(s,id,token(s)).ok,name)
    assert.ok(!skip(s,id,token(s)).ok)
    assert.deepEqual(minus(wealth(s),before),plus([owed(mix),mix.strike===11?none:lessons.oratory]),name)
  }
})

test('a guest in the wrong doorway, or in the wrong order, is not accepted',()=>{
  const s = old({ call:0,strike:0 })
  assert.ok(begin(s,id))
  while (current(s,id).id!=='knot') { const a = current(s,id); assert.ok(act(s,id,a.id,token(s),evidence(a)).ok) }
  const good = evidence(current(s,id),{ knot:'hall' })
  for (const bad of [{ ...good,choice:'dining' },{ ...good,path:[...good.path].reverse() },{ ...good,path:['varus:kitchen',...good.path.slice(1)] },{ ...good,path:good.path.slice(1) },{ ...good,touched:false }])
    assert.equal(act(s,id,'knot',token(s),bad).ok,false)
  assert.ok(act(s,id,'knot',token(s),good).ok)
  assert.equal(s.quests['st-breakfast'].flags.knot,'hall')
})
