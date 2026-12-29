// M1 (Astra existing-model review): stills and frame sequences of existing
// models and animations in context, at iPhone 393x659 @2x (WebKit) and desktop
// 1280x800. LABEL=before|after picks the folder under OUT. ONLY=a,b limits the
// subjects (landmarks, circus, traffic, lucius, brawl). The game loop is paused
// for each still (requestAnimationFrame held), the frame drawn with view.sweep
// from a chosen eye, so the picture is exactly what the scene holds.
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { homedir } from 'node:os'
import { fresh, saveKey } from '../src/game/game.js'
import { nearest, sites, zones } from '../src/city/world.js'
import { monuments } from '../src/landmarks/monuments.js'
import { equip } from '../src/player/kit.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, chromium } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const label = process.env.LABEL || 'after'
const out = (process.env.OUT || homedir() + '/tiro/assets/rome-game/m1-slice/existing') + '/' + label
const only = process.env.ONLY ? process.env.ONLY.split(',') : null
const want = (k) => !only || only.includes(k)
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const errors = []
let slot = 0

async function start(browser, opts, data, video) {
  const ctx = await browser.newContext(video ? { ...opts, recordVideo: { dir: out + '/video-tmp', size: opts.viewport } } : opts)
  const page = await ctx.newPage()
  page.setDefaultTimeout(30000)
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/main.js', async (r) => {
    const response = await r.fetch()
    await r.fulfill({
      response,
      body: (await response.text()) + '\nwindow.__t={travel,get path(){return path},p,s,get view(){return view}}',
    })
  })
  // Hold the game loop while __hold is set, so stills are drawn by hand.
  await page.addInitScript(() => {
    window.__hold = false
    const raf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (cb) => raf(function f(t) {
      if (window.__hold) raf(f)
      else cb(t)
    })
  })
  slot++
  await page.addInitScript(
    ([k, d, i]) => {
      if (location.search.startsWith('?slot=' + i) && d && !sessionStorage.getItem('seeded')) {
        localStorage.setItem(k, JSON.stringify(d))
        sessionStorage.setItem('seeded', '1')
      }
    },
    [saveKey, data, slot],
  )
  await page.goto(url + '/?slot=' + slot + '&hour=10')
  await page.click('#begin')
  await page.waitForTimeout(1500)
  for (let i = 0; i < 4 && (await page.locator('#film:not([hidden]) button').count()); i++) {
    await page.click('#film button')
    await page.waitForTimeout(600)
  }
  // Hide the HUD so the picture is the scene.
  await page.addStyleTag({ content: 'body * { visibility: hidden !important } #world { visibility: visible !important }' })
  return { ctx, page }
}
// Draw one frame from eye towards aim (world metres) and save it.
async function still(page, file, eye, aim) {
  await page.evaluate(([eye, aim]) => {
    window.__hold = true
    window.__t.view.sweep({ eye, aim })
  }, [eye, aim])
  await page.screenshot({ path: out + '/' + file + '.png' })
}
const run = (page, ms) =>
  page.evaluate(async (ms) => {
    window.__hold = false
    await new Promise((r) => setTimeout(r, ms))
    window.__hold = true
  }, ms)
const ground = (page, x, z) =>
  page.evaluate(async ([x, z]) => (await import('/geography.js')).elevation(x, z), [x, z])

// Landmarks: [name, x, z, aim height, eye distance, eye height, bearing (rad, 0 = from +z)]
const circus = monuments.find((o) => o.id === 'circus')
const local = (lx, lz) => {
  const c = Math.cos(circus.yaw),
    s = Math.sin(circus.yaw)
  return [circus.x + lx * c + lz * s, circus.z - lx * s + lz * c]
}
const landmarks = [
  ['forum', -10, -20, 4, 95, 45, 2.9],
  ['capitol', sites.capitol.x, sites.capitol.z, 12, 90, 40, 2.4],
  ['palatine', sites.palatine.x, sites.palatine.z, 10, 130, 55, 0.6],
  ['colosseum', sites.colosseum.x, sites.colosseum.z, 15, 140, 50, 2.2],
  ['pantheon', sites.pantheon.x, sites.pantheon.z, 10, 75, 28, 0.3],
  ['baths-agrippa', sites.agrippa.x, sites.agrippa.z, 6, 95, 40, 2.6],
  ['baths-caracalla', sites.caracalla.x, sites.caracalla.z, 10, 170, 60, 0.4],
  ['theatre-pompey', sites.theatre.x, sites.theatre.z, 8, 110, 45, 1.2],
  ['tiber-island', sites.island.x, sites.island.z, 2, 80, 30, 1.0],
  ['campus-martius', -260, -300, 4, 190, 80, 3.0],
  ['circus-flaminius', sites.northcircus.x, sites.northcircus.z, 3, 70, 30, 1.9],
  ['temple-saturn', sites.saturn.x, sites.saturn.z, 5, 40, 14, 0.4],
]
async function shootLandmarks(page, tag) {
  for (const [name, x, z, ah, dist, eh, b] of landmarks) {
    const y = await ground(page, x, z)
    const eye = [x + dist * Math.sin(b), y + eh, z + dist * Math.cos(b)]
    await still(page, `landmark-${name}-${tag}`, eye, [x, y + ah, z])
  }
}
async function shootCircus(page, tag) {
  const [cx, cz] = local(0, 0)
  const y = await ground(page, cx, cz)
  // Overview from the Palatine side, down the spina, each end of the spina, and the eggs/obelisk mid-points.
  const shots = [
    ['overview', local(-40, 170), 120, [cx, y + 4, cz]],
    ['spina-along', local(-150, 18), 22, local(20, 0), 5],
    ['spina-side', local(0, 13), 4, local(0, 0), 4],
    ['spina-east', local(8, 13), 4, local(40, 0), 9],
    ['spina-west', local(-8, 13), 4, local(-40, 0), 9],
    ['spina-counters', local(63, 13), 3, local(63, 0), 5],
    ['spina-metae', local(84, 12), 4, local(102, 0), 4],
  ]
  for (const [name, [ex, ez], eh, aim, ah = 5] of shots) {
    const a = aim.length === 3 ? aim : [aim[0], y + ah, aim[1]]
    await still(page, `circus-${name}-${tag}`, [ex, y + eh, ez], a)
    const info = await page.evaluate(() => window.__t.view.renderer.info.render)
    console.log(tag, 'circus', name, 'calls', info.calls, 'triangles', info.triangles)
  }
}
// Follow one traffic agent of each kind for a few frames, from the side and front quarter.
async function shootTraffic(page, tag) {
  const kinds = ['mulecart', 'oxcart', 'handcart', 'litter', 'citizen', 'soldier', 'toga', 'amphora']
  for (const kind of kinds) {
    // Pick the nearest agent that shows; wheeled kinds borrow a wheeled agent's slot.
    const id = await page.evaluate((kind) => {
      const p = window.__t.p
      const d = (a) => Math.hypot(a.x - p.x, a.z - p.z)
      const list = window.__traffic.sim.agents.filter((a) => d(a) < 60 && a.v > 0.3).sort((a, b) => d(a) - d(b))
      const wheeled = ['mulecart', 'oxcart', 'handcart', 'litter']
      let a = list.find((a) => a.kind === kind && !a.__shot)
      // None near: dress the nearest agent of the same class as this kind (view only).
      if (!a) {
        a = list.find((a) => !a.__shot && !a.foot === wheeled.includes(kind)) || list.find((a) => !a.foot === wheeled.includes(kind))
        if (a) a.kind = kind
      }
      if (!a) return null
      a.__shot = 1
      window.__follow = a
      return 1
    }, kind)
    if (id == null) {
      console.log('no agent for', kind)
      continue
    }
    for (let f = 0; f < 8; f++) {
      const pose = await page.evaluate(async (id) => {
        const a = window.__follow
        const y = (await import('/geography.js')).elevation(a.x, a.z)
        return { x: a.x, z: a.z, yaw: a.yaw, y }
      }, id)
      const side = pose.yaw + Math.PI / 2
      const near = ['mulecart', 'oxcart'].includes(kind) ? 6.5 : 4.5
      const eye = [pose.x + near * Math.sin(side), pose.y + 2.2, pose.z + near * Math.cos(side)]
      await still(page, `traffic-${kind}-${tag}-f${f}`, eye, [pose.x, pose.y + 1, pose.z])
      await run(page, 110)
    }
    // One front-quarter view.
    const pose = await page.evaluate(async (id) => {
      const a = window.__follow
      return { x: a.x, z: a.z, yaw: a.yaw, y: (await import('/geography.js')).elevation(a.x, a.z) }
    }, id)
    const q = pose.yaw + 0.7
    await still(page, `traffic-${kind}-${tag}-front`, [pose.x + 7 * Math.sin(q), pose.y + 2.2, pose.z + 7 * Math.cos(q)], [pose.x, pose.y + 1, pose.z])
  }
}
// Lucius: idle, walk, run and a turn, as frame sequences from a fixed side camera.
async function shootLucius(page, tag) {
  const p0 = await page.evaluate(() => ({ x: window.__t.p.x, z: window.__t.p.z }))
  const target = nearest({ x: p0.x + 14, z: p0.z })
  const frames = async (name, n, ms) => {
    for (let f = 0; f < n; f++) {
      const pos = await page.evaluate(async () => {
        const p = window.__t.p
        return { x: p.x, z: p.z, y: (await import('/geography.js')).elevation(p.x, p.z) }
      })
      await still(page, `lucius-${name}-${tag}-f${f}`, [pos.x, pos.y + 1.5, pos.z + 4.2], [pos.x, pos.y + 1, pos.z])
      await run(page, ms)
    }
  }
  await frames('idle', 4, 400)
  for (const [name, running] of [['walk', false], ['run', true]]) {
    await page.evaluate(([t, running]) => {
      window.__t.s.running = running
      window.__t.travel(t)
    }, [target, running])
    await run(page, 500)
    await frames(name, 8, running ? 70 : 90)
    await page.evaluate((p) => {
      window.__t.travel(null)
      Object.assign(window.__t.p, p)
    }, p0)
    await run(page, 900)
  }
  // Turn: walk back the other way and catch the turn.
  await page.evaluate((t) => window.__t.travel(t), nearest({ x: p0.x, z: p0.z + 10 }))
  await frames('turn', 6, 80)
  await page.evaluate(() => {
    window.__t.s.running = false
    window.__t.travel(null)
  })
}
async function shootBrawl(browser, opts, tag) {
  const s = fresh()
  s.track = 'main'
  s.tips = 255
  s.motion = 'on'
  s.bag.stew = 48
  s.xp.Brawling = 3000
  for (const k of ['galea', 'sagum', 'mail', 'gladius', 'scutum']) {
    s.kit.owned.push(k)
    equip(s.kit, k)
  }
  const z = [...zones].sort((a, b) => a.level - b.level)[0]
  const i = zones.indexOf(z)
  const { ctx, page } = await start(browser, opts, { ...s, ...nearest({ x: z.x + 3, z: z.z + 3 }) })
  try {
    await page.addStyleTag({ content: '#turf, #turf * { visibility: visible !important }' })
    await page.waitForTimeout(1200)
    const rival = '#turf>div:nth-child(' + (2 * i + 2) + ')'
    await page.locator(rival).first().click({ force: true, timeout: 5000 })
    await page.waitForTimeout(1500)
    for (let f = 0; f < 8; f++) {
      const pos = await page.evaluate(async () => {
        const p = window.__t.p
        return { x: p.x, z: p.z, y: (await import('/geography.js')).elevation(p.x, p.z) }
      })
      await still(page, `brawl-${tag}-f${f}`, [pos.x + 3.5, pos.y + 2, pos.z + 4.5], [pos.x, pos.y + 1, pos.z])
      await run(page, 120)
    }
  } catch (e) {
    console.log('brawl shots skipped:', e.message.split('\n')[0])
  }
  await ctx.close()
}

const devices = [
  ['iphone', webkit, { viewport: { width: 393, height: 659 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }],
  ['desktop', process.env.DESKTOP_WEBKIT ? webkit : chromium, { viewport: { width: 1280, height: 800 } }],
]
for (const [tag, type, opts] of devices) {
  const browser = await (type === chromium ? type.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] }) : type.launch())
  const base = { ...fresh(), track: 'main', tips: 255 }
  if (want('landmarks') || want('circus')) {
    const { ctx, page } = await start(browser, opts, { ...base, ...nearest({ x: 32, z: 8 }) })
    if (want('circus')) await shootCircus(page, tag)
    if (want('landmarks')) await shootLandmarks(page, tag)
    await ctx.close()
  }
  if (want('traffic')) {
    // Open country on the Via Appia outside the gate: few walls to block the side camera.
    const { ctx, page } = await start(browser, opts, { ...base, ...nearest({ x: 449.8, z: 700.9 }) })
    await page.waitForTimeout(3000)
    await shootTraffic(page, tag)
    await ctx.close()
  }
  if (want('lucius')) {
    const { ctx, page } = await start(browser, opts, { ...base, ...nearest({ x: 10, z: 60 }) }, true)
    await shootLucius(page, tag)
    // A short real-time clip at a close game camera for gait and foot sliding.
    await page.evaluate(() => {
      window.__hold = false
      window.__t.view.zoom(-19)
    })
    const p0 = await page.evaluate(() => ({ x: window.__t.p.x, z: window.__t.p.z }))
    for (const running of [false, true]) {
      await page.evaluate(([t, r]) => {
        window.__t.s.running = r
        window.__t.travel(t)
      }, [nearest({ x: p0.x + (running ? -16 : 16), z: p0.z }), running])
      await page.waitForTimeout(3500)
    }
    const video = page.video()
    await ctx.close()
    if (video) await video.saveAs(out + `/lucius-walk-run-${tag}.webm`)
  }
  if (want('brawl')) await shootBrawl(browser, opts, tag)
  await browser.close()
}
server.close()
console.log('errors:', errors.length ? errors.slice(0, 5) : 'none')
console.log('m1 existing renders done:', out)
