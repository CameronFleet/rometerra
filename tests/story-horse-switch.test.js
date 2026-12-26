// Point HORSE_ON and HORSE_OFF at the two b/<build> folders of one release,
// or set HORSE_PACKAGE=1 to build both here into a folder of our own.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { syncBuiltinESMExports } from 'node:module'
import { join,resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'
import { on as live } from '../stories/switch.js'

const id = 'horse'
if (process.env.HORSE_BUILD) {
  // One child process per state, the switch changed only in memory.
  const enabled = process.env.HORSE_BUILD==='on', read = fs.readFile
  live.horse = enabled
  fs.readFile = async(file,...args)=>file==='stories/switch.js' ? Buffer.from('export const on = '+JSON.stringify(live)+'\n') : read(file,...args)
  syncBuiltinESMExports()
  await import('../build.js')
} else {
  let { HORSE_ON,HORSE_OFF } = process.env, temp
  async function packages() {
    if (HORSE_ON && HORSE_OFF) return
    temp = await fs.mkdtemp(resolve('../release-'))
    // Only so that Node finds three beside the package.
    await fs.symlink(resolve('node_modules'),join(temp,'node_modules'))
    const make = async state=>{
      const OUT = join(temp,state)
      await fs.mkdir(OUT)
      execFileSync(process.execPath,[new URL(import.meta.url).pathname],{ env:{ ...process.env,OUT,HORSE_BUILD:state },stdio:'pipe' })
      return join(OUT,'b',(await fs.readdir(join(OUT,'b')))[0])
    }
    HORSE_ON = await make('on')
    HORSE_OFF = await make('off')
  }
  async function open(dir,enabled) {
    const file = path=>pathToFileURL(resolve(dir,path)), load = path=>import(file(path))
    assert.equal((await load('stories/switch.js')).on.horse,enabled)
    for (const name of ['story','world','roof']) assert.equal(existsSync(file('stories/horse/'+name+'.js')),enabled,name)
    assert.ok(existsSync(file('stories/horse/wages.js')))
    const [game,{ saveFile },bridge,quests] = await Promise.all(['game.js','mapsave.js','stories/old.js','quests.js'].map(load))
    return { ...game,load,bridge,quests,write:s=>JSON.stringify(saveFile(s)),
      async read(raw) {
        const s = game.restore(raw,null)
        assert.ok(s)
        if (s.receipts?.stories) await bridge.prepare(s)
        return s
      } }
  }
  const wealth = (kit,s)=>({ gold:s.gold,xp:Object.values(s.xp).reduce((a,b)=>a+b,0),dignitas:kit.quests.dignitas(s),paper:s.papers.filter(k=>['formiae-receipt','greek-copy','dolphin-page'].includes(k)).length,open:s.unlocks.filter(k=>k==='vow-mars' || k==='clerks').length })
  test('packaged Horse on, off, on: old, unfinished and finished saves',{ skip:!process.env.HORSE_PACKAGE && !(HORSE_ON && HORSE_OFF) },async()=>{
    try {
      await packages()
      const on = await open(HORSE_ON,true), off = await open(HORSE_OFF,false)
      const engine = await on.load('stories/engine.js'), { act,begin,current,follow,replay } = engine
      engine.registerStories(await on.bridge.playable((await on.load('stories/switch.js')).on))
      const { paths,options,roads,volleys } = await on.load('stories/horse/rules.js')
      const module = await (await on.load('stories/horse/story.js')).story.world()
      assert.equal(typeof module.mount,'function')
      assert.equal(typeof module.revisit,'function')
      const token = s=>s.receipts.stories.slots[id].token
      const step = s=>{
        const { id:k,type } = current(s,id), choice = options[k]?.[0]
        const e = type==='fight' ? { status:'won' } : roads[k] ? { arrived:true } : k==='roof' ? { touched:true,volleys } :
          { touched:true,path:paths[k].split(' ').concat(choice || []),...(choice && { choice }) }
        assert.ok(act(s,id,k,token(s),e).ok,k)
      }
      const fresh = async()=>{
        const s = on.fresh(), { quests:all } = await on.load('quests/index.js'), { xpFor } = await on.load('xp.js')
        delete s.intro
        s.quests = Object.fromEntries(Object.keys(all).filter(k=>!['muster','formiae'].includes(k)).map(k=>[k,{ at:all[k].steps.length,done:true }]))
        for (const k in s.xp) s.xp[k] = xpFor(60)
        s.dignitas = 9
        s.watch = { ...s.watch,index:9,turns:40,decisions:[1] } // Letters for Formiae waits for the Feud's first chapter
        s.flags = { 'rubicon-news':true,tribunes:'told',gang:'oratory','opening-end':true }
        return on.read(on.write(s))
      }
      const finishOld = s=>{
        for (const k of ['muster','formiae']) {
          if (!s.quests[k]) assert.ok(off.quests.start(s,k),'cannot start the old '+k)
          for (let i=0;!s.quests[k].done;i++) {
            assert.ok(i<40,'stuck in the old '+k)
            const a = off.quests.current(s,k)
            const choice = a.options && (a.options.find(o=>o.xp) || a.options[0]).id
            assert.ok(off.quests.advance(s,k,{ status:'won',choice }).ok,k+' '+a.id)
          }
        }
        // Rufus: listen, then bring what he asks for.
        while (off.task(s,'rufus') && s.side.rufus<2) {
          for (const [item,n] of Object.entries(off.task(s,'rufus')[5] || {})) s.bag[item] = (s.bag[item] || 0)+n
          assert.ok(off.finish(s,'rufus','rufus'),'Rufus will not have it')
        }
      }
      const legacy = await fresh(), start = wealth(on,legacy)
      finishOld(legacy)
      const full = wealth(off,legacy)
      assert.equal(full.gold,start.gold+175)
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
      // A save that finished the errands before the story existed.
      const done = await on.read(off.write(legacy))
      follow(done,id)
      while (current(done,id)) step(done)
      assert.deepEqual(wealth(on,done),full)
      const home = await off.read(on.write(done))
      assert.deepEqual(wealth(off,home),full)
      assert.ok(home.quests.formiae.done && home.quests.muster.done && home.side.rufus===2)
    } finally { if (temp) await fs.rm(temp,{ recursive:true,force:true }) }
  })
}
