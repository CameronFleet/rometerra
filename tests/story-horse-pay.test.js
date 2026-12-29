import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh,restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { registerStory,begin,act,current,finished,follow,skip,replay } from '../stories/engine.js'
import { bind,view } from '../stories/old.js'
import { quests as registry } from '../quests/index.js'
import { story } from '../stories/horse/story.js'
import { paths,options,roads,volleys,at } from '../stories/horse/rules.js'

const id = 'horse', spec = registerStory(story)
const token = s=>s.receipts.storyReplay?.slot.token ?? s.receipts.stories.slots.horse.token
const skills = ['Brawling','Missile','Athletics','Oratory','Scribing','Streetwise'], papers = ['formiae-receipt','greek-copy','dolphin-page']
const wealth = s=>[s.gold,...skills.map(k=>s.xp[k]),s.papers.filter(k=>papers.includes(k)).length,s.unlocks.filter(k=>k==='vow-mars').length,s.unlocks.filter(k=>k==='clerks').length]
const minus = (a,b)=>a.map((v,i)=>v-b[i])
const plus = rows=>rows.reduce((a,b)=>a.map((v,i)=>v+b[i]))
export function evidence({ id:k,type },pick={}) {
  if (type==='fight') return { status:'won' }
  if (roads[k]) return { arrived:true }
  if (k==='roof') return { touched:true,volleys }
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
//          gold Bra Mis Ath Ora Scr Str pap mars clerks
const rows = {
  muster:[60,1500,500,500,0,0,0,0,1,0],
  ask:[0,0,0,0,5,0,0,0,0,0], mount:[55,0,0,0,20,0,0,0,0,0],
  road:[0,0,0,100,150,0,150,0,0,0], line:[0,0,0,0,0,300,0,0,0,0],
  fee:[60,0,0,200,500,1200,600,3,0,1]
}
const none = Array(10).fill(0)
const lessons = { spear:[0,0,500,0,0,0,0,0,0,0],sandals:[0,0,0,500,0,0,0,0,0,0] }
function old({ muster,rufus,formiae }) {
  const s = fresh()
  delete s.intro
  if (muster) s.quests.muster = muster===3 ? { at:3,done:true } : { at:muster }
  if (muster>1) s.legion = { ...s.legion,paid:true }
  if (rufus) s.side.rufus = rufus
  if (formiae) s.quests.formiae = formiae===13 ? { at:13,done:true } : { at:formiae }
  return s
}
// What the three old errands had not yet paid.
const owed = ({ muster,rufus,formiae })=>plus([none,...Object.entries(rows).filter(([k])=>
  k==='muster' ? muster<2 : k==='ask' ? rufus<1 : k==='mount' ? rufus<2 : k==='road' ? formiae<5 : k==='line' ? formiae<11 : formiae<13).map(([,v])=>v)])
const all = []
for (let muster=0;muster<=3;muster++) for (let rufus=0;rufus<=2;rufus++) for (let formiae=0;formiae<=13;formiae++) all.push({ muster,rufus,formiae })
test('every mix of the three old errands pays what is left, once',()=>{
  for (const mix of all) for (const lesson of ['spear','sandals']) {
    const s = old(mix), before = wealth(s), name = JSON.stringify(mix)+lesson
    assert.ok(begin(s,id),name)
    if (mix.muster===3 && mix.rufus===2 && mix.formiae===13) assert.ok(finished(s,id))
    finish(s,{ lesson })
    const taught = mix.formiae===13 ? none : lessons[lesson]
    assert.deepEqual(minus(wealth(s),before),plus([owed(mix),taught]),name)
  }
})
test('where an old save goes on',()=>{
  for (const [mix,to] of [[{ muster:0,rufus:0,formiae:0 },0],[{ muster:1,rufus:0,formiae:0 },0],[{ muster:2,rufus:0,formiae:0 },at('altar')],
    [{ muster:3,rufus:0,formiae:0 },at('pens')],[{ muster:3,rufus:2,formiae:0 },at('wax')],[{ muster:3,rufus:0,formiae:4 },at('gate')],
    [{ muster:0,rufus:0,formiae:7 },at('bassus')],[{ muster:3,rufus:2,formiae:9 },at('receipt')],[{ muster:3,rufus:2,formiae:12 },at('lesson')]]) {
    const s = old(mix)
    assert.ok(begin(s,id))
    assert.equal(current(s,id).at,to,JSON.stringify(mix))
  }
})
test('read back and switched off, the old errands have nothing left; replay pays nothing',()=>{
  for (const mix of all.filter((_,i)=>i%5===0)) {
    const s = old(mix)
    assert.ok(begin(s,id))
    finish(s,{ lesson:'spear' })
    const copy = restore(JSON.stringify(saveFile(s)),null)
    assert.ok(copy)
    bind(spec,story.wages,{ horse:false })
    const q = view(copy,registry)
    assert.deepEqual(q.muster.rewards,{ dignitas:0 })
    assert.deepEqual(q.formiae.rewards,{ dignitas:0 })
    assert.ok([4,10,12].every(i=>!Object.keys(q.formiae.steps[i].xp || {}).length))
    assert.ok((q.formiae.steps[12].options || []).every(o=>!Object.keys(o.xp || {}).length),'old lesson still pays')
    bind(spec,story.wages,{ horse:true })
    const after = wealth(copy)
    assert.ok(replay(copy,id,token(copy)))
    finish(copy,{ line:'sealed',rider:'rufus',lesson:'sandals' })
    assert.deepEqual(wealth(copy),after)
  }
})
test('switched off, played on, switched back, skipped',()=>{
  for (const mix of all) {
    const s = old({ muster:0,rufus:0,formiae:0 })
    assert.ok(begin(s,id))
    const before = wealth(s), later = old(mix)
    for (const k of ['quests','side','legion']) if (later[k]) s[k] = { ...s[k],...later[k] }
    follow(s,id)
    const name = JSON.stringify(mix)
    if (finished(s,id)) { assert.deepEqual(minus(wealth(s),before),none,name); continue }
    assert.ok(skip(s,id,token(s)).ok,name)
    assert.ok(!skip(s,id,token(s)).ok)
    assert.deepEqual(minus(wealth(s),before),plus([owed(mix),mix.formiae===13?none:lessons.spear]),name)
  }
})
