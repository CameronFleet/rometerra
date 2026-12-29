import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh,restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { registerStory,begin,act,current,follow,skip,replay } from '../stories/engine.js'
import { bind,trailPaid } from '../stories/old.js'
import { story } from '../stories/baths/story.js'
import { registered } from '../stories/index.js'
import { roads,paths,end } from '../stories/baths/rules.js'

const id = 'baths', spec = registered.find(q => q.id === 'baths') ?? registerStory(story)
const token = s=>s.receipts.storyReplay?.slot.token ?? s.receipts.stories.slots.baths.token
const money = s=>[s.gold,s.bag.tonic||0,s.xp.Oratory,s.xp.Streetwise]
function start(n) {
  const s = fresh()
  delete s.intro
  s.bath.step = n
  const before = money(s)
  assert.ok(begin(s,id))
  assert.deepEqual(money(s),before)
  return s
}
function finish(s,choice) {
  while (current(s,id)) {
    const {id:k,type} = current(s,id), t = token(s)
    const evidence = type==='fight' ? {status:'won',dodged:true} :
      roads[k] ? {arrived:true,carried:k==='home'} :
      {choice,touched:true,path:(paths[k]+(k==='list'?' '+choice:'')).split(' ')}
    assert.equal(act(s,id,k,t,{}).ok,false)
    assert.ok(act(s,id,k,t,evidence).ok,k)
    assert.ok(!act(s,id,k,t,evidence).ok)
  }
}
for (let n=0;n<=5;n++) test('old bath '+n+' through settlement and replay',()=>{
  for (const choice of ['warn','sell']) {
    const s=start(n), before=money(s)
    assert.equal(s.quests['st-baths'].at,n<4?n*10:end)
    assert.equal(!!current(s,id),n<4)
    finish(s,choice)
    const answer=n>=4 ? n===4?'warn':'sell' : choice
    assert.equal(s.quests['st-baths'].flags.list,answer)
    assert.deepEqual(money(s).map((a,i)=>a-before[i]),n>=4?[0,0,0,0]:choice==='warn'?[0,2,24,0]:[20,0,0,16])
    const after=money(s)
    const copy=restore(JSON.stringify(saveFile(s)),null)
    assert.ok(copy)
    bind(spec,story.wages,{baths:false})
    assert.ok(trailPaid(copy,'bath',3))
    bind(spec,story.wages,{baths:true})
    assert.ok(replay(copy,id,token(copy)))
    finish(copy,answer==='warn'?'sell':'warn')
    assert.deepEqual(money(copy),after)
    assert.equal(copy.quests['st-baths'].flags.list,answer)
    assert.equal(copy.bath.step,n)
  }
})
test('off then on with further old progress, skip and stale tokens',()=>{
  for (let n=0;n<=5;n++) {
    const s=start(0), before=money(s), t=token(s)
    bind(spec,story.wages,{baths:false})
    s.bath.step=n
    bind(spec,story.wages,{baths:true})
    follow(s,id)
    if (n>0) assert.ok(token(s)>t)
    if (n<4) assert.ok(skip(s,id,token(s)).ok)
    assert.ok(!skip(s,id,token(s)).ok)
    assert.deepEqual(money(s).map((a,i)=>a-before[i]),n<4?[0,2,24,0]:[0,0,0,0])
  }
})
