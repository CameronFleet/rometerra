// Mini-game guidance in the browser (guide.js, guide-ui.js), as a fresh player at iPhone
// size (393x659 @2x, WebKit, touch), on the dev bench (mg-dev.html), for every slice game:
//  - the "how this works" card shows on the first play (the game paused under it), not the second;
//  - after Start, the guided first move: yellow, the hand on the right answer, one line of why, the clock
//    stopped; any other click ends it; it costs no life, and after it the player is on his own;
//  - after idling (a short idle via ?idle=), the hint highlight comes back, on later plays too;
//  - two wrong moves in a row bring the hint up (salutatio);
//  - ? reopens the card.
// Screenshots go to OUT (default ~/tiro/assets/rome-game/guide). One desktop run (1280x800) too.
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { homedir } from 'node:os'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const out = process.env.OUT || homedir() + '/tiro/assets/rome-game/guide'
await mkdir(out, { recursive: true })
const url = 'http://127.0.0.1:' + server.address().port
const only = process.env.ONLY?.split(',')
const games = [
  ['salutatio', ''],
  ['copy', ''],
  ['posting', ''],
  ['count', ''],
  ['chickens', ''],
  ['birds-feed', '&data=' + encodeURIComponent(JSON.stringify({ start: 'feed' }))],
  ['rite', ''],
  // M2's ink2 games: the same guidance contract.
  ...['road', 'greek', 'bearers', 'auction', 'hide', 'inventory', 'petitions'].map((id) => [id, '']),
].filter(([id]) => !only || only.includes(id))
const IDLE = 1500
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

const guide = (page) =>
  page.evaluate(() => {
    const c = document.querySelector('.mgCanvas')
    if (!c) return null
    const b = c.getBoundingClientRect()
    return { g: JSON.parse(JSON.stringify(c.guide || null)), t: c.mg.t, box: { x: b.left, y: b.top, k: b.width / c.cssW }, cardShown: !!document.querySelector('.mgGuide') }
  })
// Bright guide-yellow pixels drawn on the canvas round the target (the game's own gold is darker).
const yellowAt = (page, rect) =>
  page.evaluate((r) => {
    const c = document.querySelector('.mgCanvas'),
      k = c.width / c.cssW,
      x = Math.max(0, Math.floor((r.x - 12) * k)),
      y = Math.max(0, Math.floor((r.y - 12) * k)),
      d = c.getContext('2d').getImageData(x, y, Math.min(c.width - x, Math.ceil((r.w + 24) * k)), Math.min(c.height - y, Math.ceil((r.h + 24) * k))).data
    let n = 0
    for (let i = 0; i < d.length; i += 4) if (d[i] > 225 && d[i + 1] > 195 && d[i + 2] < 90) n++
    return n
  }, rect)
const rectOf = (g) => (g.target.pt ? { x: g.target.pt[0] - 20, y: g.target.pt[1] - 20, w: 40, h: 40 } : g.target.rect)

async function run(name, context, phone) {
  const browser = await webkit.launch()
  const results = []
  try {
    for (const [id, extra] of games) {
      // A fresh player for each game: a new context, so nothing has been seen yet.
      const ctx = await browser.newContext(context)
      const page = await ctx.newPage()
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      page.setDefaultTimeout(20000)
      const shot = (n) => page.screenshot({ path: out + '/' + name + '-' + id + '-' + n + '.png', scale: 'css' })
      const tapAt = async (x, y) => (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y))
      const open = async () => {
        await page.goto(url + '/mg-dev.html?mg=' + (id === 'birds-feed' ? 'chickens' : id) + '&seed=1&level=1&idle=' + IDLE + extra)
        await page.waitForSelector('.mgCanvas')
        await page.evaluate(() => document.fonts.ready)
        await wait(300)
      }
      // 1. First play: the card, over a paused game.
      await open()
      await page.waitForSelector('.mgGuide .mgGuideGo')
      let s = await guide(page)
      assert.equal(s.g.card, true, name + ' ' + id + ': card on the first play')
      await wait(500)
      assert.equal((await guide(page)).t, 0, name + ' ' + id + ': the game waits under the card')
      const box = await page.locator('.mgGuideCard').boundingBox(),
        vh = await page.evaluate(() => innerHeight)
      assert.ok(box.y >= 0 && box.y + box.height <= vh, name + ' ' + id + ': the card fits the screen')
      await shot('1-card')
      // 2. Start: the guided first move is the right one, in yellow, with its line of why.
      await page.locator('.mgGuideGo').click()
      await wait(900)
      s = await guide(page)
      assert.equal(s.cardShown, false)
      assert.ok(s.g.first && s.g.ghost, name + ' ' + id + ': the hand is on the first move')
      const right = await page.evaluate((m2) => import(m2 ? '/ink2-games.js' : '/slice-games.js').then((m) => (m.firstHint || m.nextHint)(document.querySelector('.mgCanvas').mg)), ['road', 'greek', 'bearers', 'auction', 'hide', 'inventory', 'petitions'].includes(id))
      assert.ok(right.any ? right.any.includes(s.g.target.id) : s.g.target.id === right.id, name + ' ' + id + ': the hand is on the right answer')
      if (id === 'hide') assert.ok(right.any.length > 3 && !/stool|chest|safe one/i.test(s.g.line), 'the ledger’s place is not given away')
      assert.ok((await yellowAt(page, rectOf(s.g))) > 20, name + ' ' + id + ': the first move is yellow')
      assert.equal(await page.locator('.mgNote.first').textContent(), s.g.line)
      assert.ok(s.g.line.length > 10, name + ' ' + id + ': one line of why')
      assert.equal(s.t, 0, name + ' ' + id + ': no clock until it is made')
      const nb = await page.locator('.mgNote').boundingBox()
      assert.ok(nb.y + nb.height <= vh, name + ' ' + id + ': the line is on the screen')
      await shot('2-first-move')
      // Any other click ends it, with no life lost, and says so (Cameron, 24 Dec 2026: it used to refuse them, and seemed locked).
      const before = await page.evaluate(() => document.querySelector('.mgCanvas').mg.misses)
      const other = (await page.evaluate(() => document.querySelector('.mgCanvas').regions)).find((r) => r.w > 10 && r.id !== s.g.target.id && r.id !== right.from && !right.any?.includes(r.id))
      if (other) {
        await tapAt(s.box.x + (other.x + 3) * s.box.k, s.box.y + (other.y + 3) * s.box.k)
        await wait(150)
        const e = await guide(page)
        assert.ok(!e.g.first, name + ' ' + id + ': another click ends the guidance')
        assert.equal(await page.evaluate(() => document.querySelector('.mgCanvas').mg.misses), before, name + ' ' + id + ': and costs nothing')
        assert.match(await page.locator('.mgNote').textContent(), /^Your turn now/)
        // Once more from the start, for the move itself.
        await page.evaluate(() => localStorage.removeItem('rometerra.guide'))
        await open()
        await page.locator('.mgGuideGo').click()
        await wait(900)
        s = await guide(page)
      }
      // 3. Make it: he is on his own (no hand, no yellow); then idle, and the hint comes.
      const t = s.g.target,
        at = ([x, y]) => [s.box.x + x * s.box.k, s.box.y + y * s.box.k]
      if (t.path) {
        // Along the real stroke, as the hand shows it.
        const path = t.path.map(at)
        if (phone)
          await page.evaluate(async (path) => {
            const c = document.querySelector('.mgCanvas')
            const ptr = (type, [x, y]) => c.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 3, pointerType: 'touch', isPrimary: true, buttons: type === 'pointerup' ? 0 : 1, clientX: x, clientY: y }))
            ptr('pointerdown', path[0])
            for (const p of path) ptr('pointermove', p), await new Promise(requestAnimationFrame)
            ptr('pointerup', path.at(-1))
          }, path)
        else {
          await page.mouse.move(...path[0])
          await page.mouse.down()
          for (const p of path) await page.mouse.move(...p)
          await page.mouse.up()
        }
      } else await tapAt(...at(t.pt || [t.rect.x + t.rect.w / 2, t.rect.y + t.rect.h / 2]))
      await wait(200)
      s = await guide(page)
      assert.ok(!s.g.first && !s.g.ghost, name + ' ' + id + ': the hand goes once the move is made')
      assert.equal(await page.evaluate(() => document.querySelector('.mgCanvas').mg.misses), before, name + ' ' + id + ': no life lost on the first move')
      assert.equal(await page.locator('.mgNote.first').count(), 0)
      await page.waitForFunction(() => document.querySelector('.mgCanvas').guide?.hint, null, { timeout: IDLE + 6000 })
      s = await guide(page)
      assert.equal(s.g.why, 'idle')
      assert.ok((await yellowAt(page, rectOf(s.g))) > 20, name + ' ' + id + ': idle hint drawn round ' + s.g.target.id)
      await shot('3-idle-hint')
      if (id === 'hide') {
        // Its rings point at every place at once: they go at the next tap, not only when the ledger is hidden.
        const r = rectOf(s.g)
        await tapAt(...at([r.x + r.w / 2, r.y + r.h / 2]))
        await wait(200)
        s = await guide(page)
        assert.equal(s.g.hint, false, 'the six rings go at the next tap')
      }
      // 4. Second play: no card, no ghost; the idle hint still comes.
      await open()
      s = await guide(page)
      assert.equal(s.cardShown, false, name + ' ' + id + ': no card on the second play')
      assert.ok(!s.g.first && !s.g.ghost, name + ' ' + id + ': no guided move on the second play')
      await page.waitForFunction(() => document.querySelector('.mgCanvas').guide?.hint, null, { timeout: IDLE + 6000 })
      assert.ok((await guide(page)).t > 0, name + ' ' + id + ': the game runs')
      // 5. ? reopens the card, which pauses the game, and closes again.
      await page.locator('.mgHelpBtn').click()
      await page.waitForSelector('.mgGuide')
      const t0 = (await guide(page)).t
      await wait(400)
      assert.equal((await guide(page)).t, t0, name + ' ' + id + ': paused under the reopened card')
      if (id === 'count') await shot('4-help-again')
      await page.locator('.mgGuideGo').click()
      assert.equal(await page.locator('.mgGuide').count(), 0)
      // 6. Salutatio: two wrong doors in a row bring the hint at once.
      if (id === 'salutatio') {
        await open()
        const w = await page.evaluate(() => {
          const c = document.querySelector('.mgCanvas'),
            st = c.mg,
            b = c.getBoundingClientRect(),
            k = b.width / c.cssW,
            wrong = st.groups.find((g) => g.id !== st.callers[st.sel].group).id,
            r = c.regions.find((r) => r.id === 'group ' + wrong)
          return [b.left + (r.x + r.w / 2) * k, b.top + (r.y + r.h / 2) * k]
        })
        await tapAt(...w)
        await wait(150)
        assert.equal((await guide(page)).g.hint, false)
        await tapAt(...w)
        await wait(150)
        s = await guide(page)
        assert.equal(s.g.hint, true, 'two wrong moves bring the hint')
        assert.equal(s.g.why, 'wrong')
        await shot('5-wrong-hint')
      }
      assert.deepEqual(errors, [], name + ' ' + id + ' page errors')
      results.push(id)
      await ctx.close()
    }
  } finally {
    await browser.close()
  }
  console.log(name, 'guided:', results.join(', '))
}

try {
  if (process.env.SIZE !== 'desktop') await run('iphone', { ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 }, true)
  if (process.env.SIZE !== 'iphone') {
    const keep = only
    // One desktop pass is enough: the card (with keys) and the hints on the count and the copy.
    games.splice(0, games.length, ...[['count', ''], ['copy', '']].filter(([id]) => !keep || keep.includes(id)))
    await run('desktop', { viewport: { width: 1280, height: 800 } }, false)
  }
} finally {
  server.close()
}
console.log('Guide passed; screenshots in ' + out)
