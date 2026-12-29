// M1 fix round (F4, presentation) playtest, WebKit, iPhone 393x659 and 375x667 (touch) and
// desktop 1280x800: speaker roles and the narrator's look, the HUD header at a veteran's
// level and purse (one line), the interior camera in Aquila's domus (Lucius and the person
// he talks to both in frame), dusk and night looks (set and restored), toasts clear of the
// joystick ring, and the Rometerra title. Screenshots: OUT (default .playtest/m1-present/),
// named TAG-size-scene.png (TAG=after by default; TAG=before from a checkout of m1).
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { saveKey } from '../src/game/game.js'
import { xpFor } from '../src/player/xp.js'
import { sites } from '../src/city/world.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await (await import('node:events')).once(server, 'listening')
const out = (process.env.OUT || '.playtest/m1-present') + '/'
const tag = process.env.TAG || 'after'
const before = tag === 'before'
mkdirSync(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const browser = await webkit.launch()
const results = {}

async function size(name, opts, phone) {
  const ctx = await browser.newContext(opts)
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(30000)
  await page.route('**/main.js', async (r) => {
    const response = await r.fetch()
    await r.fulfill({
      response,
      body:
        (await response.text()) +
        '\nwindow.__t={travel,p,s,hud,notify,display,speak,panel,btn,actions,get view(){return view}}',
    })
  })
  // A new game, then a seeded save (as tests/m1-ink.js does): the prologue done, a
  // veteran's level and purse, Lucius in Aquila's domus.
  await page.goto(url + '/')
  await page.waitForSelector('#begin')
  const title = await page.title()
  const mast = await page.locator('.mast h1').textContent().catch(() => '')
  await page.screenshot({ path: out + tag + '-' + name + '-title.png' })
  await (phone ? page.tap('#begin') : page.click('#begin'))
  await wait(1500)
  const seeded = await page.evaluate(
    ([k, xp]) => {
      const s = JSON.parse(localStorage.getItem(k))
      delete s.intro
      Object.assign(s, { graduate: true, issued: true, tips: 255, x: -60, z: -120, gold: 1800, asses: 15, focus: 'q:morning-call', calendar: 6 })
      s.quests = { ...(s.quests || {}), prologue: { at: 3, done: true }, 'morning-call': { at: 4 } }
      s.xp.Brawling = xp * 3
      return s
    },
    [saveKey, xpFor(26)],
  )
  await page.addInitScript(([k, d]) => localStorage.setItem(k, JSON.stringify(d)), [saveKey, seeded])
  await page.reload()
  await page.waitForSelector('#begin')
  await (phone ? page.tap('#begin') : page.click('#begin'))
  await wait(2500)
  if (process.env.DEBUG) console.log(await page.evaluate((k) => [window.__t.s.gold, window.__t.s.asses, JSON.parse(localStorage.getItem(k)).gold], saveKey))
  const shot = (n) => page.screenshot({ path: out + tag + '-' + name + '-' + n + '.png' })
  const r = (results[name] = { title, mast, w: opts.viewport.width, h: opts.viewport.height })

  // 1. The header: Lv. 26 and 1800 d 15 as on one line.
  await page.evaluate(() => window.__t.hud())
  await wait(200)
  r.header = await page.evaluate(() => {
    const i = document.querySelector('#info')
    const lines = (el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight || 16))
    return {
      text: i.textContent,
      height: Math.round(i.getBoundingClientRect().height),
      span: Math.round(i.querySelector('span').getBoundingClientRect().height),
      label: Math.round(i.querySelector('label').getBoundingClientRect().height),
      fontSize: parseFloat(getComputedStyle(i).fontSize),
      lines: lines(i.querySelector('label')),
    }
  })
  await page.screenshot({ path: out + tag + '-' + name + '-header.png', clip: { x: 0, y: 0, width: Math.min(420, opts.viewport.width), height: 160 } })

  // 2. The interior: The Morning Call's atrium step, walked into through the domus door
  // with Go (the real route), Rex talking. Both should be in frame, above the panel.
  await page.evaluate(() => document.querySelector('#advance').click())
  for (let i = 0; i < 40 && !(await page.locator('.speech').count()); i++) await wait(500)
  await wait(1800)
  r.interior = await page.evaluate(() => {
    const t = window.__t,
      l = t.view.lens,
      p = t.p
    return { at: [+p.x.toFixed(1), +p.z.toFixed(1)], place: t.view.place, eyeDist: +Math.hypot(l.x - p.x, l.z - p.z).toFixed(2), eyeY: +l.y.toFixed(2) }
  })
  r.speaker = await page.evaluate(() => ({
    name: document.querySelector('.speaker strong')?.textContent,
    role: document.querySelector('.speaker .role')?.textContent,
  }))
  await shot('atrium-talk')
  r.interior.lucius = await page.evaluate(() => window.__t.view.screen(window.__t.p, 1.5).map((v) => +v.toFixed(2)))
  // Rex on screen: project his position through the camera.
  r.interior.rexOnScreen = await page.evaluate((rex) => window.__t.view.screen(rex, 1.5).map((v) => +v.toFixed(2)), sites.rex).catch(() => null)
  await page.evaluate(() => {
    const b = document.createElement('button')
    b.dataset.act = 'close'
    document.body.append(b)
    b.click()
    b.remove()
  })
  await wait(1200)
  await shot('atrium')

  // 3. The narrator's look and a cast role.
  await page.evaluate(() => {
    const t = window.__t
    t.display('quest', 'Septimus', '')
    t.speak(t.panel, ['At the gate on the Flaminian road, in the last light, two men in slaves’ tunics climbed into a hired carriage.', 'Carts, not faces.'], 'Septimus', 'Seven Copies', t.actions(t.btn('Continue', 'close', true)), '', -1, ['Lucius, later', 'Spurius Ancharius'])
  })
  await wait(900)
  r.narrator = await page.evaluate(() => ({
    name: document.querySelector('.speaker strong').textContent,
    letter: document.querySelector('.speaker i').textContent,
    narrator: document.querySelector('.speech').classList.contains('narrator'),
    italic: getComputedStyle(document.querySelector('#line')).fontStyle,
  }))
  await shot('narrator')
  await page.evaluate(() => document.querySelector('#nextLine').click())
  await wait(900)
  r.cast = await page.evaluate(() => ({
    name: document.querySelector('.speaker strong').textContent,
    role: document.querySelector('.speaker .role')?.textContent,
  }))
  await shot('role')
  await page.evaluate(() => {
    const b = document.createElement('button')
    b.dataset.act = 'close'
    document.body.append(b)
    b.click()
    b.remove()
  })

  // 4. Dusk at the gate, night at the treasury, then day restored.
  const sky = () => page.evaluate(() => '#' + window.__t.view.scene.background.getHexString())
  r.light = { day: await sky() }
  for (const [look, site] of [['dusk', 'septimus'], ['night', 'aquila-saturn']]) {
    await page.evaluate(([x, z]) => {
      const t = window.__t
      t.travel(null)
      Object.assign(t.p, { x: x + 3, z: z + 3 })
      t.view.reset()
    }, [sites[site].x, sites[site].z])
    await page.evaluate((look) => window.__t.view.light?.(look), look)
    await wait(2200)
    r.light[look] = await sky()
    await shot(look)
  }
  await page.evaluate(() => window.__t.view.light?.('day'))
  await wait(2000)
  r.light.restored = await sky()
  await shot('day-again')

  // 5. A toast with the joystick showing.
  await page.evaluate(() => {
    const t = window.__t
    t.travel(null)
    Object.assign(t.p, { x: -40, z: -20 })
    t.view.reset()
    t.notify('Flavia’s office is past the fountain. Couriers who dawdle get paid like poets.', 6000)
  })
  await wait(700)
  r.toast = await page.evaluate(() => {
    const n = document.querySelector('#notice').getBoundingClientRect(),
      st = document.querySelector('#stick')
    const k = st && !st.hidden && getComputedStyle(st).display !== 'none' ? st.getBoundingClientRect() : null
    const overlap = k ? !(n.right <= k.left || n.left >= k.right || n.bottom <= k.top || n.top >= k.bottom) : false
    return { stick: !!k, overlap }
  })
  await shot('toast')
  r.errors = errors
  await ctx.close()
}

const iphone = { ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }
const sizes = process.env.SIZE ? process.env.SIZE.split(',') : ['iphone', 'se', 'desktop']
if (sizes.includes('iphone')) await size('iphone', iphone, true)
if (sizes.includes('se')) await size('se', { ...iphone, viewport: { width: 375, height: 667 } }, true)
if (sizes.includes('desktop')) await size('desktop', { viewport: { width: 1280, height: 800 } }, false)
await browser.close()
server.close()
console.log(JSON.stringify(results, null, 1))
if (!before)
  for (const [name, r] of Object.entries(results)) {
    assert.match(r.title, /^Rometerra/, name + ': document title')
    assert.equal(r.mast, 'Rometerra', name + ': title card')
    assert.ok(r.header.label <= r.header.fontSize * 1.6, name + ': the purse stays on one line ' + JSON.stringify(r.header))
    assert.ok(r.header.span <= r.header.fontSize * 1.6, name + ': Lucius Lv. stays on one line ' + JSON.stringify(r.header))
    assert.equal(r.speaker.role, 'senator of Pompey’s party', name + ': Rex has a role')
    assert.equal(r.narrator.name, 'Lucius, later', name + ': the narrator')
    assert.equal(r.narrator.letter, '', name + ': no avatar letter for the narrator')
    assert.ok(r.narrator.narrator && r.narrator.italic === 'italic', name + ': narrator style')
    assert.equal(r.cast.role, 'keeper of the sacred chickens', name + ': Ancharius has a role')
    assert.notEqual(r.light.dusk, r.light.day, name + ': dusk changes the sky')
    assert.notEqual(r.light.night, r.light.day, name + ': night changes the sky')
    assert.equal(r.light.restored, r.light.day, name + ': the day look comes back')
    assert.equal(r.interior.place, 'Domus', name + ': in the domus')
    assert.ok(r.interior.eyeDist >= 2.4, name + ': the interior camera stands back from Lucius ' + JSON.stringify(r.interior))
    for (const who of ['lucius', 'rexOnScreen']) {
      const [x, y] = r.interior[who]
      assert.ok(x > 0 && x < r.w && y > 0 && y < r.h * 0.62, name + ': ' + who + ' in frame above the panel ' + JSON.stringify(r.interior))
    }
    assert.ok(Math.abs(r.interior.lucius[0] - r.interior.rexOnScreen[0]) > 30, name + ': Rex is not hidden behind Lucius ' + JSON.stringify(r.interior))
    assert.ok(!r.toast.overlap, name + ': the toast clears the joystick')
    assert.deepEqual(r.errors, [], name + ': no page errors')
  }
console.log('M1 presentation playtest passed')
