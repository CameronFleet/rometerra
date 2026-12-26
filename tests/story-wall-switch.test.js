import './old-stage.js'
// WALL_ON and WALL_OFF point at the b/<build> directories, not source trees.
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const { WALL_ON, WALL_OFF } = process.env
const old = 'name-on-the-wall'
const slot = s => s.receipts.stories.slots.wall
const cash = s => ({ gold:s.gold, asses:s.asses, xp:s.xp.Brawling, standing:s.dignitas })
const kept = s => ({
  ...cash(s), skills:s.xp, bag:s.bag, unlocks:s.unlocks, games:s.games,
  legacy:s.quests[old], wall:s.quests['st-wall'], book:s.receipts.stories
})

async function build(dir, enabled) {
  const file = path => pathToFileURL(resolve(dir,path))
  const load = path => import(file(path))
  const { on } = await load('stories/switch.js')
  assert.equal(on.wall,enabled)
  for (const name of ['story','world','rules','fights/sand'])
    assert.equal(existsSync(file('stories/wall/'+name+'.js')),enabled,name)
  for (const name of ['wages','convert']) assert.ok(existsSync(file('stories/wall/'+name+'.js')))
  // Use the same import map as the packaged page for the Colosseum gate.
  const hook = registerHooks({
    resolve(specifier,ctx,next) {
      if (specifier==='three' && ctx.parentURL?.startsWith(file('').href+'/'))
        return {url:file('vendor/three/build/three.module.js').href,shortCircuit:true}
      return next(specifier,ctx)
    }
  })
  try {
    const game = await load('game.js'), { saveFile } = await load('mapsave.js')
    const bridge = await load('stories/old.js'), quests = await load('quests.js')
    const { freeBouts } = await load('bout-view.js'), record = await load('bout-record.js')
    const engine = await load('stories/engine.js')
    const live = engine.registerStories(await bridge.playable(on))
    assert.equal(live.some(s=>s.id==='wall'),enabled)
    return { game, quests, freeBouts, record, engine, load, on,
      write:s=>JSON.stringify(saveFile(s)),
      async read(raw) {
        const s=game.restore(raw,null)
        assert.ok(s,'unreadable packaged save')
        await bridge.prepare(s)
        return s
      }
    }
  } finally { hook.deregister() }
}

test('packaged Wall on → off → on at every action and after completion',
  {skip:!WALL_ON || !WALL_OFF}, async () => {
  const on=await build(WALL_ON,true), off=await build(WALL_OFF,false)
  const { act, begin, checkpoint, current, follow, replay }=on.engine
  const { routes }=await on.load('stories/wall/rules.js')
  const { actions }=await on.load('stories/wall/story.js')
  const { quests }=await off.load('quests/index.js')
  const { xpFor }=await off.load('xp.js')
  const base=off.game.fresh()
  delete base.intro
  base.quests.prologue={at:quests.prologue.steps.length,done:true}
  base.xp.Brawling=xpFor(5)
  const before=cash(base)
  const paid={...before,gold:before.gold+20,xp:before.xp+500,
    standing:before.standing+(quests[old]?off.quests.tierDignitas[quests[old].tier]:0)}
  const initial=off.write(base)
  const step=s=>current(s,'wall')
  const play=s=>{
    const { id }=step(s)
    const choice={shield:'loan',lesson:'won',kit:'blade',practice:'rusticus',bout:'draw',
      wall:s.quests['st-wall'].flags?.wall || 'both',fresh:'left'}[id]
    const path=routes[id]
    const trace=(typeof path==='string'?path:path[choice]).split(' ')
    assert.ok(act(s,'wall',id,slot(s).token,{trace,choice,checkpoint:choice ? {result:choice} : {}}).ok,id)
  }
  const finish=s=>{
    if (step(s)) assert.ok(follow(s,'wall'))
    for(let i=0;step(s);i++){
      assert.ok(i<actions.length,'stalled at '+step(s).id)
      play(s)
    }
    assert.ok(s.quests['st-wall'].done)
    assert.equal(s.receipts.stories.paid['wall:fees'],1)
    assert.deepEqual(cash(s),paid)
  }
  const oldTo=(s,end)=>{
    if(!s.quests[old]) assert.ok(off.quests.start(s,old))
    for(let i=s.quests[old].at;i<end;i++){
      assert.equal(s.quests[old].at,i)
      assert.ok(off.quests.advance(s,old,{status:'won'}).ok,'old step '+i)
    }
    assert.equal(!!s.quests[old].done,end===quests[old].steps.length)
  }
  const gate=async (from,to,s)=>{
    assert.ok(from.freeBouts(s))
    // The original quest settled the rent at completion. The new route
    // marks it at the purses, before the bill goes up.
    if(!s.quests[old]?.done) for(const k of ['february-rent','free-bouts','segomar-paid'])
      assert.equal(s.unlocks.filter(x=>x==='wall:'+k).length,1,k)
    const fight=structuredClone(s)
    const { settle,baseFor }=from.record
    const { asses,xp }=settle(fight,{id:'segomar',as:'samnite',result:'both',base:baseFor(5),crowd:80,worth:1})
    assert.ok(asses>0 && xp>0)
    const back=await to.read(from.write(fight))
    assert.ok(to.freeBouts(back))
    assert.equal(to.game.money(back),from.game.money(s)+asses)
    assert.equal(back.xp.Brawling,s.xp.Brawling+xp)
    assert.equal(back.games.sand.bouts,(s.games?.sand?.bouts||0)+1)
    assert.deepEqual(back.quests,s.quests)
    assert.deepEqual(back.receipts.stories,s.receipts.stories)
    assert.deepEqual(back.unlocks,s.unlocks)
  }
  const s=await on.read(initial)
  assert.ok(begin(s,'wall') && follow(s,'wall'))
  for(const action of [...actions,null]){
    assert.equal(step(s)?.id,action?.id)
    if(action) {
      // Include a real partially completed gesture or a saved bout verdict.
      const path=routes[action.id]
      const trace=(typeof path==='string'?path:path.loan || path.blade || path.both || path.left).split(' ').slice(0,-1)
      const data={step:action.id,trace}
      if(action.id==='bout') data.judged='draw'
      if(action.id==='lesson') data.judged='won'
      if(action.id==='practice') data.rusticus=true
      assert.ok(checkpoint(s,'wall',data))
    }
    const live=await off.read(off.write(await off.read(on.write(s))))
    assert.deepEqual(kept(live),kept(s))
    const back=await on.read(off.write(live))
    assert.deepEqual(kept(back),kept(s))
    assert.equal(step(back)?.id,action?.id)
    if(action) {
      assert.ok(follow(back,'wall'))
      assert.deepEqual(slot(back),slot(s))
    }
    finish(back)
    assert.equal(back.quests['st-wall'].flags.wall,'both')
    assert.equal(back.quests['st-wall'].flags.bout,'draw')
    assert.ok(on.quests.fulfilled(back,old))
    assert.equal(back.bag.scrap,(base.bag.scrap||0)+2)
    assert.equal(back.bag.clay,(base.bag.clay||0)+1)
    if(s.receipts.stories.paid['wall:fees']){
      await gate(off,on,live)
      await gate(on,off,s)
    }
    // Alternatively finish the old quest while Wall is switched off.
    if(quests[old]){
      oldTo(live,quests[old].steps.length)
      assert.deepEqual(cash(live),paid)
      const again=await on.read(off.write(live))
      finish(again)
      assert.deepEqual(again.quests[old],live.quests[old])
      await gate(on,off,again)
    }
    if(action) play(s)
  }
  assert.ok(replay(s,'wall',slot(s).token))
  const home=await off.read(on.write(s))
  assert.equal(home.receipts.storyReplay,undefined)
  assert.deepEqual(kept(home),kept(s))
  finish(await on.read(off.write(home)))

  if(!quests[old]) return // Map 1 has no legacy Colosseum quest.
  for(let n=0;n<=quests[old].steps.length;n++){
    const legacy=await off.read(initial)
    oldTo(legacy,n)
    const converted=await on.read(off.write(legacy))
    assert.ok(begin(converted,'wall'))
    finish(converted)
    assert.deepEqual(converted.quests[old],legacy.quests[old])
    const restored=await off.read(on.write(converted))
    assert.deepEqual(kept(restored),kept(converted))
    await gate(off,on,restored)
    oldTo(restored,quests[old].steps.length)
    assert.deepEqual(cash(restored),paid)
  }
})
