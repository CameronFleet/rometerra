// M2 set-piece mini-games in the browser: each game is mounted on the dev-only
// bench page (mg-dev.html?mg=<id>) served by server.js and played to a win with
// scripted taps (the careful players from tests/ink2-players.js) at iPhone size
// (393x659 @2x), small-phone size (375x667 @2x), both WebKit with touch, and at
// desktop size (1280x800, WebKit, mouse). Checks tap targets are at least 44 px,
// no canvas text is under 12 px, the game fits the screen and the page has no
// errors. Screenshots go to OUT (default ~/tiro/assets/rome-game/m2/games).
// ONLY=road,greek,job-clerks runs some; SIZE=iphone,se,desktop picks sizes. The jobs
// (job-clerks, job-auctions) run through playJob on the same bench.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { homedir } from 'node:os'
import { make } from './ink2-players.js'
import { guideOff } from './guide-off.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || homedir() + '/tiro/assets/rome-game/m2/games'
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const only = process.env.ONLY?.split(',')
const ids = ['road', 'greek', 'bearers', 'auction', 'hide', 'inventory', 'petitions'].filter((id) => !only || only.includes(id))
const jobIds = ['clerks', 'auctions'].filter((j) => !only || only.includes('job-' + j))
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
// Hit regions that are drawing areas or read-only panels, not buttons.
const passive = ['map', 'vault', 'card', 'label', 'title']

const snap = (page) =>
  page.evaluate(() => {
    const c = document.querySelector('.mgCanvas')
    if (!c?.mg) return null
    const b = c.getBoundingClientRect()
    const st = JSON.parse(JSON.stringify(c.mg, (k, v) => (v === Infinity ? 1e9 : k === 'rand' ? 0 : v)))
    return { st, regions: c.regions, box: { x: b.left, y: b.top, w: b.width, h: b.height, k: b.width / c.cssW } }
  })
const centre = (s, id) => {
  const r = s.regions.find((r) => r.id === id)
  if (!r) throw new Error('no region ' + id + ' in ' + s.regions.map((r) => r.id).join(','))
  return [s.box.x + (r.x + r.w / 2) * s.box.k, s.box.y + (r.y + r.h / 2) * s.box.k]
}
// A player's command as the region a person taps.
function regionsFor(st, [cmd, a, b]) {
  switch (st.id) {
    case 'road':
      return [cmd]
    case 'greek':
      return [{ word: 'word ' + a, crib: 'crib ' + a, symbol: 'sym ' + a, letter: 'let ' + a, slide: 'slide ' + a, view: 'key' }[cmd] || cmd]
    case 'bearers':
      if (cmd === 'hear') return [a < 0 ? 'close' : 'party ' + a]
      return [cmd === 'set' ? 'opt ' + a + ' ' + b : cmd === 'cycle' ? 'term ' + a : cmd]
    case 'auction':
      if (cmd === 'note') return ['bidder ' + a]
      if (cmd === 'accuse') return st.sel === a ? ['accuse'] : ['bidder ' + a, 'accuse']
      return [cmd]
    case 'hide':
      return [cmd === 'pick' ? 'place ' + a : 'go']
    case 'inventory':
      return [cmd === 'call' ? 'call ' + a : cmd]
    case 'petitions':
      return [cmd === 'file' ? 'pile ' + a : cmd]
  }
}

async function run(name, context, phone) {
  const browser = await webkit.launch()
  const page = await browser.newPage(context)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'warning' && /ink2 game frame/.test(m.text()) && errors.push(m.text()))
  page.setDefaultTimeout(30000)
  await page.addInitScript(guideOff) // guide.js: no first-time cards in scripted play
  // Record the smallest font any canvas text is drawn in.
  await page.addInitScript(() => {
    window.minFont = Infinity
    const fill = CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText = function (s, ...rest) {
      const px = +(/([\d.]+)px/.exec(this.font)?.[1] || 99)
      if (String(s).trim() && px < window.minFont) window.minFont = px
      return fill.call(this, s, ...rest)
    }
  })
  const results = []
  // The seven games, then two repeatable jobs (the copy job is M1's copy game, tested by m1-games).
  const targets = [...ids.map((id) => ({ id, q: 'mg=' + id + '&level=1' })), ...jobIds.map((j) => ({ id: 'job-' + j, q: 'job=' + j }))]
  for (const { id, q } of targets) {
    const shot = (n) => page.screenshot({ path: out + '/' + name + '-' + id + '-' + n + '.png', scale: 'css' })
    const tap = async (s, rid) => {
      const [x, y] = centre(s, rid)
      phone ? await page.touchscreen.tap(x, y) : await page.mouse.click(x, y)
      await wait(70)
    }
    // Every layout the game shows is checked: targets, and that the note fits on screen.
    const seen = new Set()
    const check = async (s) => {
      const key = s.st.id + ':' + s.st.phase + ':' + s.st.view + ':' + s.regions.map((r) => r.id.split(' ')[0]).join(',')
      if (seen.has(key)) return
      seen.add(key)
      for (const r of s.regions) {
        if (passive.includes(r.id.split(' ')[0])) continue
        assert.ok(r.w * s.box.k >= 44 && r.h * s.box.k >= 44, name + ' ' + id + ' ' + r.id + ' is ' + (r.w * s.box.k).toFixed(0) + 'x' + (r.h * s.box.k).toFixed(0))
      }
      const vh = await page.evaluate(() => innerHeight)
      const note = await page.locator('.mgNote').boundingBox()
      assert.ok(note.y + note.height <= vh + 1, name + ' ' + id + ': the game fits the screen (' + (note.y + note.height) + ' > ' + vh + ')')
    }
    await page.goto(url + '/mg-dev.html?' + q + '&seed=1')
    await page.waitForSelector('.mgCanvas')
    await page.evaluate(() => document.fonts.ready)
    await wait(400)
    await shot('start')
    const t0 = Date.now()
    let player = null,
      game = '',
      mid = false,
      taps = 0
    for (let k = 0; k < 1500; k++) {
      if (await page.evaluate(() => !!window.mgResult)) break
      const s = await snap(page)
      // A job's next game (job-clerks: the slide, then the petitions) is mounted a frame before it
      // draws: no regions yet, so read again rather than tap into nothing.
      if (!s || s.st.status !== 'play' || !s.regions?.length) {
        await wait(150)
        continue
      }
      if (s.st.id !== game) {
        game = s.st.id
        player = make(game)
      }
      await check(s)
      if (!mid && (k === 8 || (game === 'hide' && s.st.phase === 'move') || (game === 'road' && s.st.phase === 'event'))) {
        mid = true
        await shot('mid')
      }
      // The guidance hint must point at a region on screen whenever there is one.
      const hint = await page.evaluate(async () => {
        const c = document.querySelector('.mgCanvas'),
          { engine } = await import('./ink2-games-ui.js'),
          h = (await import('./ink2-games.js')).nextHint(c.mg)
        return h && { id: h.id, ok: engine.regions(c.mg, c.cssW, c.clientHeight).some((r) => r.id === h.id) }
      })
      if (hint) assert.ok(hint.ok, name + ' ' + id + ' hint ' + hint.id)
      const cmd = player(s.st)
      if (process.env.DEBUG) console.log(id, k, s.st.phase, s.st.last, JSON.stringify(cmd))
      if (!cmd) {
        await wait(100)
        continue
      }
      for (const rid of regionsFor(s.st, cmd)) await tap(s, rid), taps++
      await wait(game === 'auction' ? 60 : 120)
    }
    await page.waitForFunction(() => window.mgResult, null, { timeout: 60000 })
    const res = await page.evaluate(() => window.mgResult)
    await shot('end')
    assert.equal(res.won, true, name + ' ' + id + ' ' + JSON.stringify(res))
    if (id.startsWith('job-')) assert.ok(res.reward?.xp > 0, name + ' ' + id + ' pays')
    const minFont = await page.evaluate(() => window.minFont)
    assert.ok(minFont >= 12, name + ' ' + id + ' draws text at ' + minFont + 'px')
    results.push(id + ' ' + ((Date.now() - t0) / 1000).toFixed(0) + 's ' + taps + ' taps' + (res.quality != null ? ' q' + res.quality : ''))
  }
  // A loss shows its true reason under the canvas.
  if (ids.includes('hide')) {
    await page.goto(url + '/mg-dev.html?mg=hide&seed=1&level=1')
    await page.waitForSelector('.mgCanvas')
    const s = await snap(page)
    await tap0(page, phone, s, 'place ' + s.st.places.findIndex((p) => p.id === 'plate'))
    await wait(150)
    await tap0(page, phone, await snap(page), 'go')
    await page.waitForFunction(() => window.mgResult, null, { timeout: 30000 })
    await wait(300)
    const note = await page.locator('.mgNote').textContent()
    assert.match(note, /They searched/, name + ' hide loss note: ' + note)
    await page.screenshot({ path: out + '/' + name + '-hide-lost.png', scale: 'css' })
  }
  assert.deepEqual(errors, [], name + ' page errors')
  console.log(name, 'won:', results.join(', '))
  await browser.close()
}
async function tap0(page, phone, s, rid) {
  const [x, y] = centre(s, rid)
  phone ? await page.touchscreen.tap(x, y) : await page.mouse.click(x, y)
}

try {
  const sizes = process.env.SIZE?.split(',')
  const want = (n) => !sizes || sizes.includes(n)
  if (want('iphone')) await run('iphone', { ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 }, true)
  if (want('se')) await run('se', { ...devices['iPhone SE'], viewport: { width: 375, height: 667 }, deviceScaleFactor: 2 }, true)
  if (want('desktop')) await run('desktop', { viewport: { width: 1280, height: 800 } }, false)
} finally {
  server.close()
}
console.log('M2 games passed; screenshots in ' + out)
