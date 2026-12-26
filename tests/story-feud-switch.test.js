import './old-stage.js'
// Point FEUD_ON and FEUD_OFF at the two b/<build> folders of one release,
// or set FEUD_PACKAGE=1 to build both here into a folder of our own.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { syncBuiltinESMExports } from 'node:module'
import { join,resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { execFileSync } from 'node:child_process'
import { on as live } from '../stories/switch.js'

const id = 'feud'
if (process.env.FEUD_BUILD) {
  // One child process per state, the switch changed only in memory.
  const enabled = process.env.FEUD_BUILD==='on', read = fs.readFile
  live.feud = enabled
  fs.readFile = async(file,...args)=>file==='stories/switch.js' ? Buffer.from('export const on = '+JSON.stringify(live)+'\n') : read(file,...args)
  syncBuiltinESMExports()
  await import('../build.js')
} else {
  let { FEUD_ON,FEUD_OFF } = process.env, temp
  async function packages() {
    if (FEUD_ON && FEUD_OFF) return
    temp = await fs.mkdtemp(resolve('../release-'))
    // Only so that Node finds three beside the package.
    await fs.symlink(resolve('node_modules'),join(temp,'node_modules'))
    const make = async state=>{
      const OUT = join(temp,state)
      await fs.mkdir(OUT)
      execFileSync(process.execPath,[new URL(import.meta.url).pathname],{ env:{ ...process.env,OUT,FEUD_BUILD:state },stdio:'pipe' })
      return join(OUT,'b',(await fs.readdir(join(OUT,'b')))[0])
    }
    FEUD_ON = await make('on')
    FEUD_OFF = await make('off')
  }
  async function open(dir,enabled) {
    const file = path=>pathToFileURL(resolve(dir,path)), load = path=>import(file(path))
    assert.equal((await load('stories/switch.js')).on.feud,enabled)
    for (const name of ['story','world','haul']) assert.equal(existsSync(file('stories/feud/'+name+'.js')),enabled,name)
    assert.ok(existsSync(file('stories/feud/wages.js')))
    const [game,{ saveFile },bridge,quests] = await Promise.all(['game.js','mapsave.js','stories/old.js','quests.js'].map(load))
    return { ...game,load,bridge,quests,write:s=>JSON.stringify(saveFile(s)),
      async read(raw) {
        const s = game.restore(raw,null)
        assert.ok(s)
        if (s.receipts?.stories) await bridge.prepare(s)
        return s
      } }
  }
  const skills = ['Streetwise','Brawling','Scribing','Oratory']
  const wealth = (kit,s)=>({ xp:skills.map(k=>s.xp[k]),kit:['cingulum','pilum'].map(k=>s.kit.owned.filter(x=>x===k).length),dignitas:kit.quests.dignitas(s) })
  test('packaged Feud on, off, on: old, unfinished and finished saves',{ skip:!process.env.FEUD_PACKAGE && !(FEUD_ON && FEUD_OFF) },async()=>{
    try {
      await packages()
      const on = await open(FEUD_ON,true), off = await open(FEUD_OFF,false)
      const engine = await on.load('stories/engine.js'), { act,begin,current,follow,replay } = engine
      engine.registerStories(await on.bridge.playable((await on.load('stories/switch.js')).on))
      const { paths,options,hauls } = await on.load('stories/feud/rules.js')
      const module = await (await on.load('stories/feud/story.js')).story.world()
      assert.equal(typeof module.mount,'function')
      assert.equal(typeof module.revisit,'function')
      const token = s=>s.receipts.stories.slots[id].token
      const step = s=>{
        const { id:k,type } = current(s,id), choice = options[k]?.[0]
        const e = type==='fight' ? { status:'won' } : hauls.includes(k) ? { hauled:true } : { touched:true,path:paths[k].split(' ').concat(choice || []),...(choice && { choice }) }
        assert.ok(act(s,id,k,token(s),e).ok,k)
      }
      // The old Feud, in the build with the switch off.
      const chronicle = await off.load('chronicle.js'), streets = await off.load('streets.js')
      const deliver = (s,choice=1)=>{
        if (!s.watch.board) { for (const [k,n] of Object.entries(chronicle.dispatch(s).need)) s.bag[k] = (s.bag[k] || 0)+n; assert.ok(streets.start(s),'dispatch '+s.watch.index) }
        const m = chronicle.dispatch(s), b = s.watch.board
        if (b.tiles) b.tiles = streets.seal(973+m.index*173).tiles
        else Object.assign(b,{ at:b.exit,goals:[],enemies:[] })
        assert.ok(streets.settle(s,m.leg===7 ? choice : 0))
      }
      const fresh = async()=>{
        const s = on.fresh(), { quests:all } = await on.load('quests/index.js'), { xpFor } = await on.load('xp.js')
        delete s.intro
        s.quests = Object.fromEntries(Object.keys(all).filter(k=>all[k].steps.length).map(k=>[k,{ at:all[k].steps.length,done:true }]))
        for (const k in s.xp) s.xp[k] = xpFor(60)
        s.flags = { 'rubicon-news':true,tribunes:'told',gang:'oratory','opening-end':true }
        return on.read(on.write(s))
      }
      // Whoever plays both to the very end has the same training, belt and kit, in whatever order.
      const legacy = await off.read(on.write(await fresh()))
      // Both pay his Streetwise. The story's job is a flat 25 on top, the old one what the dispatch was worth.
      let more7 = 0
      while (chronicle.mission(legacy)) {
        if (legacy.watch.index<7) more7 += 25-Math.max(4,chronicle.dispatch(legacy).pay)
        deliver(legacy)
      }
      const first = await on.read(off.write(legacy))
      assert.ok(begin(first,id) && follow(first,id))
      assert.equal(current(first,id).id,'crowd')
      while (current(first,id)) step(first)
      const full = wealth(on,first), gold = first.gold
      let ended = false
      const gaps = []
      for (let n=0;!ended;n++) for (const more of [0,2,9]) {
        const s = await fresh()
        assert.ok(begin(s,id) && follow(s,id))
        for (let i=0;i<n && current(s,id);i++) step(s)
        ended = !current(s,id)
        if (ended) assert.ok(replay(s,id,token(s)))
        const kept = [wealth(on,s),s.gold], away = await off.read(off.write(await off.read(on.write(s))))
        assert.deepEqual([wealth(off,away),away.gold],kept,'lost on switching off after '+n)
        assert.deepEqual(away.receipts.stories.paid,s.receipts.stories.paid)
        assert.ok(chronicle.mission(away),'stuck without a dispatch after '+n)
        for (let i=0;i<more;i++) deliver(away)
        const back = await on.read(off.write(away)), rich = back.gold
        if (!ended || current(back,id)) assert.ok(follow(back,id),'stuck after '+n+' and '+more)
        while (current(back,id)) step(back)
        assert.ok(back.gold>=rich)
        // And the rest of the 96 with the switch off again.
        const last = await off.read(on.write(back))
        while (chronicle.mission(last)) deliver(last)
        const home = await on.read(off.write(last))
        follow(home,id)
        while (current(home,id)) step(home)
        assert.deepEqual(wealth(on,home),full,'after '+n+' steps and '+more+' dispatches')
        gaps.push(home.gold-gold)
        assert.ok(home.gold<=gold+Math.max(0,more7),'gold '+(home.gold-gold)+' after '+n+' and '+more)
      }
      console.log('gold against an old player who finished all 96:',Math.min(...gaps),'to',Math.max(...gaps),'denarii, seven jobs differ by',more7)
    } finally { if (temp) await fs.rm(temp,{ recursive:true,force:true }) }
  })
}
