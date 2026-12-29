// M3: the faults the independent review of the region switch found (22 Dec 2026), each reproduced in WebKit at iPhone
// size. Every case runs on its own page and the run goes on after a failure, so the list shows what is broken.
//   ONLY=hang,actor   run some of them
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { fresh, saveKey } from '../src/game/game.js'
import { guideOff } from './guide-off.js'
import { wait } from './m1-helpers.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const url = 'http://127.0.0.1:' + server.address().port
const browser = await webkit.launch()
process.on('unhandledRejection', () => {}) // what a failed case left running
const ART = '**/ostia-town.json*' // the models: all that is fetched for the trip
const inOstia = { x: -150, z: 90, abroad: { id: 'ostia', x: 2350, z: 0 } } // as packRegions writes it

async function open(save = {}, { desk = false, routes, begin = true } = {}) {
  const ctx = await browser.newContext(desk ? { viewport: { width: 1280, height: 800 } } : { ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  const page = await ctx.newPage()
  page.errors = []
  page.on('pageerror', (e) => page.errors.push(e.message))
  await page.addInitScript(guideOff)
  await page.addInitScript(([k, d]) => localStorage.getItem(k) || localStorage.setItem(k, JSON.stringify(d)), [saveKey, { ...fresh(), track: 'orders', tips: 255, x: -150, z: 90, ...save }])
  await page.route('**/main.js', async (r) => {
    const a = await r.fetch()
    await r.fulfill({ response: a, body: (await a.text()) + '\nwindow.__t={travel,cross,act,save,held,p,s,get crossing(){return crossing},get path(){return path},get pending(){return pending},get view(){return view}}' })
  })
  await routes?.(page)
  await page.goto(url + '/?dev=1&hour=11', { waitUntil: 'commit' })
  await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
  if (begin) await start(page)
  return page
}
async function start(page) {
  await page.evaluate(() => document.querySelector('#begin').click())
  await wait(1200)
  for (let i = 0; i < 4 && (await page.locator('#film:not([hidden]) button').count()); i++) {
    await page.evaluate(() => document.querySelector('#film button').click())
    await wait(400)
  }
  await wait(1200)
}
const go = (page, to) => page.evaluate((to) => __t.cross(to), to)
const saved = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), saveKey)
const where = (page) => page.evaluate(() => ({ x: Math.round(__t.p.x), z: Math.round(__t.p.z), region: __t.view.region?.id || 'rome', steps: __t.path.length, card: !document.querySelector('#crossing').hidden }))
const inScene = 'const inScene=(o)=>{while(o&&o!==__t.view.scene)o=o.parent;return !!o};'
const run = (page, body, arg) => page.evaluate('(async(arg)=>{' + inScene + body + '})(' + JSON.stringify(arg ?? null) + ')')
// Holds the region's art back until release() is called.
function gate() {
  let release
  const open = new Promise((r) => (release = r))
  return { release, routes: (page) => page.route(ART, async (r) => (await open, r.continue().catch(() => {}))) }
}

const cases = {
  // 1. Input or a timer during a crossing sends him walking through the void.
  async input() {
    const g = gate()
    const page = await open({ x: -187, z: 92 }, { desk: true, routes: g.routes })
    const crossing = go(page, 'ostia').catch(() => false)
    await wait(500)
    await page.keyboard.press('e')
    await page.keyboard.down('d')
    await page.evaluate(() => (__t.travel({ x: 0, z: 3 }), __t.act('go nia'), __t.act('firepit')))
    assert.equal((await where(page)).steps, 0, 'no route is taken while crossing')
    g.release()
    assert.ok(await crossing)
    const landed = await where(page)
    for (let i = 0; i < 6; i++) {
      await wait(400)
      const q = await where(page)
      assert.deepEqual([q.region, q.steps], ['ostia', 0])
      assert.ok(Math.hypot(q.x - landed.x, q.z - landed.z) < 2, 'he stays where he landed')
    }
    assert.equal((await saved(page)).abroad.id, 'ostia')
    await page.keyboard.up('d')
    return page
  },
  // ... and a route that slips past all that still never takes him out of the region's ground.
  async edge() {
    const page = await open()
    await go(page, 'ostia')
    await page.evaluate(() => Object.assign(__t.p, { x: 2050, z: 0 }))
    await wait(1500)
    const q = await where(page)
    assert.equal(q.region, 'ostia')
    assert.ok(q.x > 2120, 'back on the ground: ' + q.x)
    return page
  },
  // 2. What belongs to which world.
  async duel() {
    // A street fight does not come aboard with him (it froze the keys in Ostia).
    const { challenge } = await import('../src/arena/brawl.js')
    const fight = fresh()
    assert.ok(challenge(fight, fight, 0.39))
    const page = await open({ x: fight.x, z: fight.z, track: 'watch', watch: fight.watch })
    assert.ok(await page.evaluate(() => !!__t.s.watch.board), 'a street fight is on')
    await wait(500)
    await go(page, 'ostia')
    assert.equal(await page.evaluate(() => __t.s.watch.board), null)
    // Asked for Rome when he already stands on its ground: no error, no false message.
    // (In one go: left standing there for a frame, the game starts the crossing by itself and this one is refused.)
    assert.equal(await page.evaluate(() => (Object.assign(__t.p, { x: 0, z: 12 }), __t.cross('rome'))), true)
    assert.equal((await where(page)).region, 'rome')
    return page
  },
  async items() {
    const item = (id, x, z) => ({ id, k: 'bread', n: 1, x, z, at: 1 })
    const page = await open({ serial: 9, played: 50, ground: [item(1, -148, 92)], abroad: { ground: [item(2, 2350, 2)] } })
    const drawn = () => run(page, 'return __t.s.ground.filter(q=>inScene(__t.view.finds.get(q))).map(q=>q.id).join()')
    assert.equal(await drawn(), '1')
    await go(page, 'ostia')
    await page.evaluate(() => Object.assign(__t.p, { x: 2350, z: 0 }))
    await wait(700)
    assert.equal(await drawn(), '2', 'on arrival')
    await page.evaluate(() => __t.s.ground.push({ id: 3, k: 'bread', n: 1, x: 2351, z: 1, at: 1 }))
    await wait(500)
    assert.equal(await drawn(), '2,3', 'dropped there')
    await go(page, 'rome')
    await wait(700)
    assert.equal(await drawn(), '1', 'back in Rome')
    await go(page, 'ostia')
    await page.evaluate(() => Object.assign(__t.p, { x: 2350, z: 0 }))
    await wait(700)
    assert.equal(await drawn(), '2,3', 'second visit')
    return page
  },
  async late() {
    const page = await open()
    await go(page, 'ostia')
    await wait(300)
    const r = await run(page, `
      const S=__t.view.scene; let like; S.traverse(o=>{if(!like&&o.isMesh&&o.geometry.index)like=o})
      const make=()=>{const g=new like.constructor(like.geometry.clone(),like.material);g.position.set(2350,0,0);g.freed=false;g.geometry.addEventListener('dispose',()=>g.freed=true);return g}
      const here=make(), city=make(); city.position.set(0,0,3)
      S.add(here); __t.view.add?.(city,{x:0,z:3})
      const out={there:inScene(here),cityHidden:!inScene(city)}
      await __t.cross('rome'); Object.assign(out,{leaked:inScene(here),freed:here.freed,cityShown:inScene(city)})
      await __t.cross('ostia'); out.back=inScene(here)
      return out`)
    assert.deepEqual(r, { there: true, cityHidden: true, leaked: false, freed: true, cityShown: true, back: false })
    return page
  },
  async standins() {
    const page = await open()
    const r = await run(page, `
      const {spots}=await import('/quest-cast.js'),{places}=await import('/registry.js'),V=__t.view
      spots.testrome={a:{dx:2,dz:0,look:'corax'}}; places.testrome={x:-150,z:90}
      spots.testostia={a:{dx:2,dz:0,look:'corax'}}; places.testostia={x:2350,z:0}
      const seen=()=>{let n=[];V.scene.traverse(o=>{if(o.name==='stand-in corax'&&o.visible)n.push(Math.round(o.position.x))});return n.join()}
      const out=[]
      V.standIns('testrome',['a']); out.push(seen())
      await __t.cross('ostia'); Object.assign(__t.p,{x:2350,z:0}); out.push(seen())
      V.standIns('testostia',['a']); out.push(seen())
      await __t.cross('rome'); out.push(seen())
      V.standIns('testrome',['a']); out.push(seen())
      return out`)
    assert.deepEqual(r, ['-148', '', '2352', '', '-148'])
    return page
  },
  async sky() {
    const page = await open()
    const sky = () => run(page, 'let n=0;__t.view.scene.traverse(o=>{if(o.material?.uniforms?.low)n++});return n')
    assert.equal(await sky(), 1)
    await go(page, 'ostia')
    assert.equal(await sky(), 1, 'Ostia has a sky')
    await go(page, 'rome')
    assert.equal(await sky(), 1)
    return page
  },
  // 3. The art never answers: 12 seconds, then the quay, a message and another try.
  async hang() {
    let hold = true
    const waiting = []
    const page = await open(inOstia, { begin: false, routes: (p) => p.route(ART, (r) => (hold ? void waiting.push(r) : r.continue())) })
    await wait(9000)
    assert.equal((await where(page)).card, true, 'still trying at 9 s')
    await wait(6000)
    assert.deepEqual(await where(page), { x: -150, z: 90, region: 'rome', steps: 0, card: false })
    await start(page)
    assert.match(await page.evaluate(() => document.querySelector('#veil').textContent), /Ostia/, 'he is told')
    assert.deepEqual((await saved(page)).abroad, inOstia.abroad, 'and his place there is kept')
    // The first download turns up after all: nothing happens until he asks.
    hold = false
    for (const r of waiting) await r.continue().catch(() => {})
    await wait(1500)
    assert.equal((await where(page)).region, 'rome', 'a late arrival is ignored')
    await page.evaluate(() => document.querySelector('[data-act="ferry"]').click())
    await page.waitForFunction(() => __t.view.region?.id === 'ostia' && !__t.crossing, null, { timeout: 8000 })
    const q = await where(page)
    assert.deepEqual([q.x, q.z], [2350, 0], 'back where he was')
    return page
  },
  // ... and when even the second request hangs, leaving Rome times out too, and works once there is a connection.
  async retry() {
    let hold = true
    const page = await open({}, { routes: (p) => p.route(ART, (r) => (hold ? undefined : r.continue())) })
    const t = Date.now()
    assert.equal(await go(page, 'ostia'), false)
    assert.ok(Date.now() - t < 14000, 'gave up in time')
    assert.equal((await where(page)).region, 'rome')
    hold = false
    assert.equal(await go(page, 'ostia'), true)
    return page
  },
  // 5. Someone in a region who has no entry in world.js `sites`.
  async actor() {
    const page = await open()
    const frames = await run(page, `
      const {regions}=await import('/regions.js'),view=await import('/ostia-view.js'),{person,spot}=await import('/art.js')
      await view.load()
      regions.ostia.art=async()=>({build(x){const w=view.build(x);
        for(const [id,at] of [['boatman',2330],['flavia',2340]]){const a=person('porter');a.g.position.set(at,0.07,-104);a.shade=spot(x.scene,at,-104,1.4,1.1);x.scene.add(a.g);w.actors[id]=a}
        window.__folk=w.actors;return w}})
      await __t.cross('ostia')
      let n=0;const r=__t.view.renderer,old=r.render;r.render=function(...a){n++;return old.apply(this,a)}
      await new Promise(r=>setTimeout(r,1500))
      return {drawing:n>10,x:Math.round(__folk.boatman.g.position.x),flavia:Math.round(__folk.flavia.g.position.x)}`)
    assert.deepEqual(frames, { drawing: true, x: 2330, flavia: 2340 })
    return page
  },
  // 6. The city's shadows are baked once: everything in the shadow's box must be in them, wherever he stands.
  async shadows() {
    const page = await open()
    const r = await run(page, `
      const S=__t.view.scene,all=[],hit=new Set()
      S.traverse(o=>{if(!o.isMesh||!o.castShadow||o.userData.person)return
        const g=o.parent; if(!g?.isGroup||g===S||(g.parent!==S&&!g.parent?.userData.world))return
        const {x,z}=g.position; if(Math.hypot(x,z)<1||Math.abs(x)>150||Math.abs(z)>150)return
        all.push(o); o.onBeforeShadow=()=>hit.add(o)})
      // Which of them cast one before he ever left: not the insides of the shops (22 Dec), which are only drawn while he is in them.
      const R=__t.view.renderer; hit.clear(); R.shadowMap.needsUpdate=true; await new Promise(r=>setTimeout(r,1200)); const before=[...hit]
      await __t.cross('ostia'); await new Promise(r=>setTimeout(r,600)); hit.clear()
      await __t.cross('rome'); await new Promise(r=>setTimeout(r,1200))
      return {all:before.length,missing:before.filter(o=>!hit.has(o)).length}`)
    assert.ok(r.all > 100, 'found the buildings: ' + r.all)
    assert.equal(r.missing, 0, r.missing + ' of ' + r.all + ' buildings that cast a shadow before cast none after a trip')
    return page
  },
  // Nothing of a region is held on to after he leaves: every object and geometry there can be collected.
  async collected() {
    const page = await open()
    for (let i = 0; i < 6; i++) {
      await go(page, 'ostia')
      await wait(400)
      await run(page, `
        window.__refs??=[]; const list=[]
        __t.view.scene.children.find(o=>o.name==='ostia').traverse(o=>{list.push(new WeakRef(o));if(o.geometry)list.push(new WeakRef(o.geometry))})
        __refs.push(list)`)
      await go(page, 'rome')
      await wait(400)
    }
    let alive
    for (let i = 0; i < 5; i++) {
      await page.requestGC()
      await wait(500)
      alive = await page.evaluate(() => __refs.map((l) => l.filter((r) => r.deref()).length + ' of ' + l.length))
    }
    console.log('        alive per trip:', alive.join(', '))
    // (Shapes the art shares between people are cached, once. A trip's own things must go.)
    assert.ok(alive.slice(0, 5).every((a) => parseInt(a) < 30), alive.join(', '))
    return page
  },
  // 7. Small things.
  async failedboot() {
    let fail = true
    const page = await open(inOstia, { routes: (p) => p.route(ART, (r) => (fail ? r.abort() : r.continue())) })
    assert.deepEqual((await saved(page)).abroad, inOstia.abroad, 'Begin keeps his place')
    fail = false
    await page.reload()
    await page.waitForFunction(() => window.__t?.view?.region?.id === 'ostia' && !__t.crossing, null, { timeout: 60000 })
    assert.equal((await where(page)).x, 2350)
    // It fails again, and this time he walks off: he lives in Rome now.
    fail = true
    await page.reload()
    await page.waitForFunction(() => window.__t?.view && !__t.crossing, null, { timeout: 60000 })
    await start(page)
    await page.evaluate(() => (document.querySelector('#veil').hidden || __t.act('close'), __t.travel({ x: -140, z: 95 })))
    await page.waitForFunction(() => !__t.path.length, null, { timeout: 20000 })
    assert.equal((await saved(page)).abroad, undefined)
    return page
  },
  async flyovers() {
    const page = await open()
    const offered = async () => (await page.evaluate(() => __t.act('journal')), page.evaluate(() => /Replay flyovers/.test(document.querySelector('#veil').textContent)))
    assert.equal(await offered(), true)
    await go(page, 'ostia')
    assert.equal(await offered(), false, 'not offered in Ostia')
    await page.evaluate(() => __t.act('movie 1'))
    await wait(500)
    assert.equal(await page.evaluate(() => document.body.classList.contains('flying')), false)
    return page
  },
  async deploy() {
    let gone = false
    // (He has been before, so they are fetched soon after Begin.)
    const page = await open({ flags: { 'barge-down': true, 'barge-up': true } }, { routes: (p) => p.route(ART, (r) => (gone ? r.fulfill({ contentType: 'application/json', body: '{"v":"newer"}' }) : r.continue())) })
    await wait(6000)
    gone = true // a deploy, with this tab left open
    assert.equal(await go(page, 'ostia'), true)
    return page
  },
}
const only = process.env.ONLY?.split(',')
let failed = 0
try {
  for (const [name, fn] of Object.entries(cases)) {
    if (only && !only.includes(name)) continue
    try {
      const page = await Promise.race([fn(), wait(75000).then(() => Promise.reject(Error('no answer after 75 s')))])
      assert.deepEqual(page.errors, [])
      console.log('ok     ', name)
    } catch (e) {
      failed++
      console.log('FAILED ', name, '·', String(e.message).split('\n').slice(0, 12).join(' ').slice(0, 260))
    }
    for (const c of browser.contexts()) await c.close()
  }
} finally {
  await browser.close().catch(() => {})
  server.close()
}
console.log(failed ? failed + ' failed' : 'PASS')
process.exit(failed ? 1 : 0)
