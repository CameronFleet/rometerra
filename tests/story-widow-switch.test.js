// Point WIDOW_ON and WIDOW_OFF at the two b/<build> folders of one release,
// or set WIDOW_PACKAGE=1 to build both here into a folder of our own.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { syncBuiltinESMExports } from 'node:module'
import { join,resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'
import { on as live } from '../stories/switch.js'

const id = 'widow'
if (process.env.WIDOW_BUILD) {
  // One child process per state, the switch changed only in memory.
  const enabled = process.env.WIDOW_BUILD==='on', read = fs.readFile
  live.widow = enabled
  fs.readFile = async(file,...args)=>file==='stories/switch.js' ? Buffer.from('export const on = '+JSON.stringify(live)+'\n') : read(file,...args)
  syncBuiltinESMExports()
  await import('../build.js')
} else {
  let { WIDOW_ON,WIDOW_OFF } = process.env, temp
  async function packages() {
    if (WIDOW_ON && WIDOW_OFF) return
    temp = await fs.mkdtemp(resolve('../release-'))
    // Only so that Node finds three beside the package.
    await fs.symlink(resolve('node_modules'),join(temp,'node_modules'))
    const make = async state=>{
      const OUT = join(temp,state)
      await fs.mkdir(OUT)
      execFileSync(process.execPath,[new URL(import.meta.url).pathname],{ env:{ ...process.env,OUT,WIDOW_BUILD:state },stdio:'pipe' })
      return join(OUT,'b',(await fs.readdir(join(OUT,'b')))[0])
    }
    WIDOW_ON = await make('on')
    WIDOW_OFF = await make('off')
  }
  async function open(dir,enabled) {
    const file = path=>pathToFileURL(resolve(dir,path)), load = path=>import(file(path))
    assert.equal((await load('stories/switch.js')).on.widow,enabled)
    for (const name of ['story','world','seal']) assert.equal(existsSync(file('stories/widow/'+name+'.js')),enabled,name)
    assert.ok(existsSync(file('stories/widow/wages.js')))
    const [game,{ saveFile },bridge,quests] = await Promise.all(['game.js','mapsave.js','stories/old.js','quests.js'].map(load))
    return { ...game,load,bridge,quests,write:s=>JSON.stringify(saveFile(s)),
      async read(raw) {
        const s = game.restore(raw,null)
        assert.ok(s)
        if (s.receipts?.stories) await bridge.prepare(s)
        return s
      } }
  }
  const wealth = (kit,s)=>({ gold:s.gold,xp:{ ...s.xp },dignitas:kit.quests.dignitas(s),paper:s.papers.filter(k=>k==='company-receipt').length,open:s.unlocks.filter(k=>k==='auctions').length })
  test('packaged Widow on, off, on: old, unfinished and finished saves',{ skip:!process.env.WIDOW_PACKAGE && !(WIDOW_ON && WIDOW_OFF) },async()=>{
    try {
      await packages()
      const on = await open(WIDOW_ON,true), off = await open(WIDOW_OFF,false)
      const engine = await on.load('stories/engine.js'), { act,begin,current,follow,replay } = engine
      engine.registerStories(await on.bridge.playable((await on.load('stories/switch.js')).on))
      const { paths,options,roads } = await on.load('stories/widow/rules.js'), { seal } = await on.load('streets.js')
      const module = await (await on.load('stories/widow/story.js')).story.world()
      assert.equal(typeof module.mount,'function')
      assert.equal(typeof module.revisit,'function')
      const solved = seal(973+3*173).tiles.map(v=>v.toString(16)).join('')
      const token = s=>s.receipts.stories.slots[id].token
      const step = s=>{
        const { id:k,type } = current(s,id), choice = options[k]?.[0]
        const e = type==='fight' ? { status:'won' } : roads[k] ? { arrived:true } : k==='door' ? { through:true } :
          k==='seal' ? { touched:true,tiles:solved } : { touched:true,path:paths[k].split(' ').concat(choice || []),...(choice && { choice }) }
        assert.ok(act(s,id,k,token(s),e).ok,k)
      }
      const fresh = async()=>{
        const s = on.fresh(), { quests:all } = await on.load('quests/index.js'), { xpFor } = await on.load('xp.js')
        delete s.intro
        s.quests = Object.fromEntries(Object.keys(all).filter(k=>k!=='auction').map(k=>[k,{ at:all[k].steps.length,done:true }]))
        for (const k in s.xp) s.xp[k] = xpFor(60)
        s.dignitas = 9
        s.flags = { 'rubicon-news':true,tribunes:'told',gang:'oratory','opening-end':true }
        return on.read(on.write(s))
      }
      // The old lesson picks Oratory too, so both ways should pay the same.
      const finishOld = s=>{
        if (!s.quests.auction) assert.ok(off.quests.start(s,'auction'),'cannot start the old auction')
        for (let i=0;!s.quests.auction.done;i++) {
          assert.ok(i<30,'stuck in the old auction')
          const a = off.quests.current(s,'auction')
          const choice = a.options && (a.options.find(o=>o.xp?.Oratory) || a.options[0]).id
          assert.ok(off.quests.advance(s,'auction',{ status:'won',choice }).ok,a.id)
        }
      }
      const legacy = await fresh(), start = wealth(on,legacy)
      finishOld(legacy)
      const full = wealth(off,legacy)
      assert.equal(full.gold,start.gold+150)
      let ended = false
      for (let n=0;!ended;n++) {
        const s = await fresh()
        assert.ok(begin(s,id) && follow(s,id))
        for (let i=0;i<n && current(s,id);i++) step(s)
        ended = !current(s,id)
        if (ended) assert.ok(replay(s,id,token(s)))
        const kept = wealth(on,s), away = await off.read(off.write(await off.read(on.write(s))))
        assert.deepEqual(wealth(off,away),kept,'lost on switching off after '+n)
        assert.deepEqual(away.receipts.stories.paid,s.receipts.stories.paid)
        const back = await on.read(off.write(away))
        assert.deepEqual(wealth(on,back),kept)
        if (!ended) {
          assert.ok(follow(back,id))
          assert.equal(current(back,id).id,current(s,id).id)
          while (current(back,id)) step(back)
        }
        assert.deepEqual(wealth(on,back),full,'story pay after '+n)
        finishOld(away)
        assert.deepEqual(wealth(off,away),full,'old pay after '+n)
        const again = await on.read(off.write(away))
        follow(again,id)
        while (current(again,id)) step(again)
        assert.deepEqual(wealth(on,again),full,'both after '+n)
      }
      // A save that finished the auction before the story existed.
      const done = await on.read(off.write(legacy))
      follow(done,id)
      while (current(done,id)) step(done)
      assert.deepEqual(wealth(on,done),full)
      const home = await off.read(on.write(done))
      assert.deepEqual(wealth(off,home),full)
      assert.ok(home.quests.auction.done)
    } finally { if (temp) await fs.rm(temp,{ recursive:true,force:true }) }
  })
}
