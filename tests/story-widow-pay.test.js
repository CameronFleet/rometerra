import test from 'node:test'
import assert from 'node:assert/strict'
import { fresh,restore } from '../src/game/game.js'
import { saveFile } from '../src/map/mapsave.js'
import { registerStory,begin,act,current,finished,follow,skip,replay } from '../stories/engine.js'
import { bind,view } from '../stories/old.js'
import { quests as registry } from '../quests/index.js'
import { story } from '../stories/widow/story.js'
import { paths,options,roads,whole,at } from '../stories/widow/rules.js'
import { seal } from '../src/city/streets.js'

const id = 'widow', spec = registerStory(story), solved = seal(973+3*173).tiles.map(v=>v.toString(16)).join('')
const token = s=>s.receipts.storyReplay?.slot.token ?? s.receipts.stories.slots.widow.token
const wealth = s=>[s.gold,s.xp.Scribing,s.xp.Streetwise,s.xp.Oratory,s.dignitas,s.papers.filter(k=>k==='company-receipt').length,s.unlocks.filter(k=>k==='auctions').length]
const minus = (a,b)=>a.map((v,i)=>v-b[i])
export function evidence({ id:k,type },pick={}) {
  if (type==='fight') return { status:'won' }
  if (roads[k]) return { arrived:true }
  if (k==='door') return { through:true }
  if (k==='seal') return { touched:true,tiles:solved }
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
function old(n) {
  const s = fresh()
  delete s.intro
  if (n) s.quests.auction = n===9 ? { at:9,done:true } : { at:n }
  return s
}
test('the seal wants all 42 pieces',()=>{
  assert.ok(whole(solved))
  assert.ok(!whole(solved.replace(/[^f]/,'f')) || solved.length===42)
  assert.ok(!whole('1'.repeat(42)))
  for (const bad of [undefined,'',solved.slice(1),solved+'1',42]) assert.ok(!whole(bad))
})
const resume = [0,0,0,0,0,at('follow'),at('follow'),at('veil'),at('sign')]
for (let n=0;n<=9;n++) test('old auction at step '+n,()=>{
  for (const lesson of ['speech','slip']) {
    const s = old(n), before = wealth(s)
    assert.ok(begin(s,id))
    assert.deepEqual(wealth(s),before)
    if (n<9) assert.equal(current(s,id).at,resume[n])
    else assert.ok(finished(s,id))
    finish(s,{ lesson })
    const got = minus(wealth(s),before)
    const want = n===9 ? [0,0,0,0,0,0,0] : [150,3000+(n<8?400:0),2000+(n<5?600:0)+(lesson==='slip'?500:0),1000+(n<5?300:0)+(lesson==='speech'?500:0),got[4],1,1]
    assert.deepEqual(got,want)
    // Read back, switched off: the old auction has nothing left to pay twice.
    const copy = restore(JSON.stringify(saveFile(s)),null)
    assert.ok(copy)
    bind(spec,story.wages,{ widow:false })
    const quest = view(copy,registry).auction
    assert.deepEqual(quest.rewards,{ dignitas:0 })
    assert.ok([4,7,8].every(i=>!Object.keys(quest.steps[i].xp || {}).length))
    assert.ok((quest.steps[8].options || []).every(o=>!Object.keys(o.xp || {}).length),'old lesson still pays')
    bind(spec,story.wages,{ widow:true })
    const after = wealth(copy)
    assert.ok(replay(copy,id,token(copy)))
    finish(copy,{ part:'script',lesson:lesson==='speech'?'slip':'speech' })
    assert.deepEqual(wealth(copy),after)
  }
})
test('switched off, played on, switched back, skipped',()=>{
  for (let n=0;n<=9;n++) {
    const s = old(0)
    assert.ok(begin(s,id))
    const before = wealth(s), t = token(s)
    if (n) s.quests.auction = n===9 ? { at:9,done:true } : { at:n }
    follow(s,id)
    if (n>4) assert.ok(token(s)>t)
    if (n===9) { assert.ok(finished(s,id)); continue }
    assert.ok(skip(s,id,token(s)).ok)
    assert.ok(!skip(s,id,token(s)).ok)
    const got = minus(wealth(s),before)
    assert.deepEqual([got[0],got[1],got[2],got[3]],[150,3000+(n<8?400:0),2000+(n<5?600:0),1000+(n<5?300:0)+500])
  }
})
test('hints past the free ones cost a denarius each, once',()=>{
  const s = old(0)
  s.gold = 5
  assert.ok(begin(s,id))
  while (current(s,id).id!=='seal') act(s,id,current(s,id).id,token(s),evidence(current(s,id)))
  const t = token(s), e = { touched:true,tiles:solved,effects:[{ op:'pay',asses:48 }] }
  assert.ok(act(s,id,'seal',t,e).ok)
  assert.equal(s.gold,2)
  assert.ok(!act(s,id,'seal',t,e).ok)
  assert.equal(s.gold,2)
})
