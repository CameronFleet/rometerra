import './old-stage.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import '../src/quests/quest-places.js'
import { fresh,restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { registerStory,begin,act,current,skip,replay,follow } from '../stories/engine.js'
import { bind } from '../stories/old.js'
import { story } from '../stories/beans/story.js'
import { paths,path,roads,at,end } from '../stories/beans/rules.js'

const id = 'beans', spec = registerStory(story)
const token = s=>s.receipts.storyReplay?.slot.token ?? s.receipts.stories.slots.beans.token
const wealth = s=>[s.gold,s.xp.Pietas,s.xp.Brawling,s.bag.bread||0,s.papers.filter(p=>p==='chief-ledger').length]
const minus = (a,b)=>a.map((n,i)=>n-b[i])
const full = [60,1800,800,2,1]
function playing(s) { const r = s.receipts.storyReplay; return r ? {...s,quests:{...s.quests,'st-beans':r.quest}} : s }
function play(s,vow='vow',choice='lamp',stop) {
  for (let a; (a=current(s,id)) && a.id!==stop;) {
    const pick = {vow,choice}[a.id], t = token(s)
    const e = a.type==='fight' ? {status:'won',dodged:true} : roads[a.id] ? {arrived:true} :
      {touched:true,choice:pick,path:(path(a.id,playing(s))+(pick?' '+pick:'')).split(' ')}
    assert.equal(act(s,id,a.id,t,{}).ok,false)
    assert.ok(act(s,id,a.id,t,e).ok,a.id)
    assert.ok(!act(s,id,a.id,t,e).ok,'twice '+a.id)
  }
}
// The old quest's own pay at each resting place, so that both ways add up to the same.
const old = n=>[n>7?60:0,(n>3?300:0)+(n>7?1500:0),n>7?800:0,n>4?2:0,n>7?1:0]
test('every resting place of the old quest: where it resumes and what is still owed',()=>{
  const where = ['press','press','press','press','vow','vow','vow','book','choice']
  for (let n=0;n<=8;n++) for (const [vow,choice] of [['vow','masks'],['road','lamp']]) {
    const s = fresh()
    delete s.intro
    s.quests.beans = n===8 ? {at:8,done:true} : {at:n}
    const before = wealth(s)
    assert.ok(begin(s,id))
    assert.equal(current(s,id).id,where[n],'old step '+n)
    assert.deepEqual(wealth(s),before)
    play(s,vow,choice)
    assert.ok(s.quests['st-beans'].done)
    assert.deepEqual(minus(wealth(s),before),minus(full,old(n)),'pay after old step '+n)
    assert.equal(s.quests['st-beans'].flags.choice,choice)
    assert.equal(s.quests.beans.at,n===8?8:n)
    // Written, read, and played again from the Journal: nothing more.
    const copy = restore(JSON.stringify(saveFile(s)),null), paid = wealth(copy)
    assert.ok(copy && replay(copy,id,token(copy)))
    play(copy,vow==='vow'?'road':'vow',choice==='masks'?'lamp':'masks')
    assert.deepEqual(wealth(copy),paid)
    assert.equal(copy.quests['st-beans'].flags.choice,choice)
  }
})
test('skip from every step pays the rest once',()=>{
  for (const a of story.actions) {
    const s = fresh()
    delete s.intro
    const before = wealth(s)
    assert.ok(begin(s,id))
    play(s,'vow','lamp',a.id)
    assert.equal(current(s,id).id,a.id)
    const t = token(s)
    assert.ok(skip(s,id,t).ok)
    assert.ok(!skip(s,id,t).ok)
    assert.deepEqual(minus(wealth(s),before),full,a.id)
    assert.equal(s.quests['st-beans'].at,end)
  }
})
test('the old quest goes on while the story is switched off',()=>{
  const s = fresh()
  delete s.intro
  assert.ok(begin(s,id))
  bind(spec,story.wages,{beans:false})
  s.quests.beans = {at:7}
  bind(spec,story.wages,{beans:true})
  const t = token(s)
  assert.ok(follow(s,id))
  assert.equal(s.quests['st-beans'].at,at.book)
  assert.ok(token(s)>t)
})
test('the order of the touches is the evidence',()=>{
  const press = story.actions[0]
  assert.equal(press.needs({touched:true,path:['mother','lift','father','gap']},{}),false)
  assert.equal(press.needs({touched:true,path:paths.press.split(' ')},{}),true)
})
