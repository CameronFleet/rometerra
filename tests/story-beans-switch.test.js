import './old-stage.js'
// Point BEANS_ON and BEANS_OFF at the two b/<build> folders of the same release (../pair.mjs makes them).
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const { BEANS_ON,BEANS_OFF } = process.env
// In the page an import map names it.
const three = import.meta.resolve('three')
registerHooks({ resolve:(ref,ctx,next)=>next(ref==='three'?three:ref,ctx) })
async function build(dir,enabled) {
  const file = path=>pathToFileURL(resolve(dir,path)), load = path=>import(file(path))
  assert.equal((await load('stories/switch.js')).on.beans,enabled)
  for (const name of ['story','world','night']) assert.equal(existsSync(file('stories/beans/'+name+'.js')),enabled)
  assert.ok(existsSync(file('stories/beans/wages.js')))
  const [game,{saveFile},bridge,quests] = await Promise.all(['game.js','mapsave.js','stories/old.js','quests.js'].map(load))
  return { ...game,load,bridge,quests,write:s=>JSON.stringify(saveFile(s)),async read(raw) {
    const s = game.restore(raw,null)
    assert.ok(s)
    if (s.receipts?.stories) await bridge.prepare(s)
    return s
  } }
}
const wealth = (kit,s)=>({ gold:s.gold,xp:{...s.xp},bread:s.bag.bread||0,dignitas:kit.quests.dignitas(s),papers:s.papers.filter(p=>p==='chief-ledger').length })

test('packaged Nine Black Beans, on, off, on: new, unfinished, finished and old saves',{skip:!BEANS_ON||!BEANS_OFF},async()=>{
  const on = await build(BEANS_ON,true), off = await build(BEANS_OFF,false)
  const engine = await on.load('stories/engine.js'), { act,begin,current,follow,playing,replay } = engine
  engine.registerStories(await on.bridge.playable((await on.load('stories/switch.js')).on))
  const { path,roads } = await on.load('stories/beans/rules.js')
  assert.equal(typeof (await on.load('stories/beans/world.js')).mount,'function')
  const token = s=>s.receipts.storyReplay?.slot.token ?? s.receipts.stories.slots.beans.token
  const step = s=>{
    const a = current(s,'beans'), choice = {vow:'vow',choice:'lamp'}[a.id]
    const e = a.type==='fight'?{status:'won',dodged:true}:roads[a.id]?{arrived:true}:
      {touched:true,choice,path:(path(a.id,playing(s,'beans'))+(choice?' '+choice:'')).split(' ')}
    assert.ok(act(s,'beans',a.id,token(s),e).ok,a.id)
  }
  const fresh = async()=>{
    const s = on.fresh(), { quests } = await on.load('quests/index.js'), { xpFor } = await on.load('xp.js')
    delete s.intro
    s.quests = Object.fromEntries(Object.keys(quests).filter(id=>id!=='beans').map(id=>[id,{at:quests[id].steps.length,done:true}]))
    for (const k in s.xp) s.xp[k] = xpFor(60)
    s.dignitas = 9
    s.unlocks.push('pietas')
    s.flags = {'rubicon-news':true,tribunes:'told','opening-end':true}
    return on.read(on.write(s))
  }
  const finishOld = s=>{
    if (!s.quests.beans) assert.ok(off.quests.start(s,'beans'),'cannot start the old quest')
    for (let i=0;!s.quests.beans.done;i++) {
      assert.ok(i<20,'stuck at '+s.quests.beans.at)
      const a = off.quests.current(s,'beans')
      assert.ok(off.quests.advance(s,'beans',{status:'won',choice:a.options?.at(-1).id}).ok,a.id)
    }
  }
  const legacy = await fresh(), start = wealth(on,legacy)
  finishOld(legacy)
  const full = wealth(off,legacy)
  assert.equal(full.gold,start.gold+60)
  assert.equal(full.papers,1)
  assert.equal(full.xp.Pietas,start.xp.Pietas+1800)
  let ended = false
  for (let n=0;!ended;n++) {
    const s = await fresh()
    assert.ok(begin(s,'beans') && follow(s,'beans'))
    for (let i=0;i<n && current(s,'beans');i++) step(s)
    ended = !current(s,'beans')
    if (ended) assert.ok(replay(s,'beans',token(s)))
    const kept = wealth(on,s), live = await off.read(off.write(await off.read(on.write(s))))
    assert.deepEqual(wealth(off,live),kept,'lost on switching off after '+n)
    assert.deepEqual(live.receipts.stories.paid,s.receipts.stories.paid)
    const back = await on.read(off.write(live))
    assert.deepEqual(wealth(on,back),kept)
    if (!ended) {
      assert.ok(follow(back,'beans'))
      assert.equal(current(back,'beans').id,current(s,'beans').id)
      while (current(back,'beans')) step(back)
    }
    assert.deepEqual(wealth(on,back),full,'story pay after '+n)
    finishOld(live)
    assert.deepEqual(wealth(off,live),full,'old pay after '+n)
    const again = await on.read(off.write(live))
    follow(again,'beans')
    while (current(again,'beans')) step(again)
    assert.deepEqual(wealth(on,again),full,'both after '+n)
  }
  // Finished the old way before the story existed, then played from the Journal.
  const done = await on.read(off.write(legacy))
  follow(done,'beans')
  while (current(done,'beans')) step(done)
  assert.deepEqual(wealth(on,done),full)
  const home = await off.read(on.write(done))
  assert.deepEqual(wealth(off,home),full)
  assert.ok(home.quests.beans.done)
})
