// The buttons on the big map: in their places at every size, a finger wide, never on one another, on a card or on a name.
// Started by hand: node tests/map-layout.js [folder for pictures]
import { once } from 'node:events'
import { webkit, devices } from 'playwright'
process.env.PORT = '0'
const out = process.argv[2]
const { fresh, saveKey } = await import('../game.js')
const server = (await import('../server.js')).default
if (!server.listening) await once(server, 'listening')
const s = Object.assign(fresh(), { tips: 31, graduate: true, calendar: 7 })
delete s.intro
const b = await webkit.launch()
let bad = 0
const say = (name, wrong) => ((bad += wrong.length), console.log((wrong.length ? 'FAIL ' : 'ok   ') + name + (wrong.length ? ': ' + wrong.join('; ') : '')))
try {
  const start = async (kind) => {
    const page = await b.newPage(kind)
    page.on('pageerror', (e) => say('no errors', [e.message]))
    await page.route(/\/main\.js(\?.*)?$/, async (r) => {
      const res = await r.fetch()
      await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t = { p, travel, get map() { return cityMap } }' })
    })
    await page.addInitScript(([k, v]) => (localStorage.setItem(k, JSON.stringify(v)), localStorage.setItem('rometerra.guide', JSON.stringify({ off: true }))), [saveKey, s])
    await page.goto('http://127.0.0.1:' + server.address().port + '/?dev=1&hour=11')
    await page.waitForFunction(() => window.__t?.p, null, { timeout: 120000 })
    await page.evaluate(() => document.querySelector('#begin').click())
    await page.waitForTimeout(5000)
    return page
  }
  let page = await start({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 })
  const wait = (ms) => page.waitForTimeout(ms)
  const rest = async () => (await page.waitForFunction(() => document.querySelector('#city').dataset.settled === '1', null, { timeout: 25000 }), await wait(300))
  const check = async (name, label) => {
    const wrong = await page.evaluate((label) => {
      const W = innerWidth, H = innerHeight, wrong = []
      const all = [...document.querySelectorAll('#mapHandle, section.cityMap > .close, .seal, .zoomSet button, #mapShowing, #destination')].map((e) => ({ n: e.id || e.dataset.kind || e.getAttribute('aria-label') || e.className, r: e.getBoundingClientRect() })).filter((e) => e.r.width)
      for (const { n, r } of all) {
        if (r.left < 0 || r.top < 0 || r.right > W || r.bottom > H) wrong.push(n + ' is off the screen')
        if (r.width < 44 || r.height < 44) wrong.push(n + ' is small')
      }
      for (const [i, p] of all.entries()) for (const q of all.slice(0, i)) if (p.r.left < q.r.right - 1 && q.r.left < p.r.right - 1 && p.r.top < q.r.bottom - 1 && q.r.top < p.r.bottom - 1) wrong.push(p.n + ' on ' + q.n)
      const c = document.querySelector('#city'), d = c.width / c.clientWidth, t = c.getBoundingClientRect()
      for (const k of __t.map.skin.last().labels) if (k.a > 0.5) for (const { n, r } of all) if (n !== 'destination' && t.x + k.x / d < r.right && t.x + (k.x + k.w) / d > r.left && t.y + k.y / d < r.bottom && t.y + (k.y + k.h) / d > r.top) wrong.push('the name ' + k.e.name + ' is under ' + n)
      const card = !!document.querySelector('#destination:not([hidden])'), at = (q) => all.find((e) => e.n === q)?.r
      if (!card) {
        const me = at('mapWhole'), near = at('Zoom in'), seal = at('quest')
        if (!me || !near || !seal) wrong.push('a button is missing')
        else {
          if (Math.abs(me.bottom - near.top) > 3 || Math.abs(me.left - near.left) > 1) wrong.push('the button isn’t right over the zoom')
          if (seal.left > 30 || seal.bottom < H - 140) wrong.push('the seals aren’t at the bottom left')
        }
        const said = document.querySelector('#mapWhole').getAttribute('aria-label')
        if (label && said !== label) wrong.push('the button says ' + said)
      } else if (at('quest') || (W < 900 && at('Zoom in'))) wrong.push('buttons under the card')
      else if (W >= 900 && !at('Zoom in')) wrong.push('no zoom beside the card')
      return wrong
    }, label)
    say(name, wrong)
    if (out) await page.screenshot({ path: out + name.replace(/[^a-z0-9]+/gi, '-') + '.jpg', type: 'jpeg', quality: 84 })
  }
  for (const [n, width, height] of [['phone', 393, 659], ['small', 320, 568], ['sideways', 750, 342], ['desk', 1280, 800]]) {
    await page.evaluate(() => document.querySelector('section.cityMap .close')?.click())
    await page.setViewportSize({ width, height })
    await wait(900)
    await page.evaluate(() => (__t.travel(null), Object.assign(__t.p, { x: 0, z: 12 })))
    await wait(900)
    await page.evaluate(() => document.querySelector('#expand').click())
    await wait(500), await rest(), await check(n + ' open', 'Show the whole city')
    await page.locator('#mapWhole').tap()
    await wait(700), await rest(), await check(n + ' whole', 'Back to me')
    await page.locator('#mapWhole').tap()
    await wait(700), await rest(), await check(n + ' back', 'Show the whole city')
    await page.locator('.seal[data-kind=trade]').tap()
    await wait(400), await rest(), await check(n + ' filter')
    await page.locator('#mapShowing').tap()
    await wait(300)
    const at = await page.evaluate(() => {
      const c = document.querySelector('#city'), d = c.width / c.clientWidth, r = c.getBoundingClientRect()
      const l = __t.map.skin.last().labels.find((l) => l.a > 0.9 && l.y / d > r.height * 0.25 && l.y / d < r.height * 0.6)
      return { x: r.x + (l.x + l.w / 2) / d, y: r.y + (l.y + l.h / 2) / d }
    })
    await page.touchscreen.tap(at.x, at.y)
    await wait(700), await check(n + ' card')
    await page.locator('#destination .mcX').tap()
    await wait(400), await rest(), await check(n + ' card shut', 'Show the whole city')
    await page.evaluate(() => __t.map.zoomTo(1, { x: 500, z: -500 }))
    await wait(400), await rest(), await check(n + ' away', 'Back to me')
  }
  // On a laptop the list may stay open: the card of a place picked in it stands beside it, and nothing lies on the zoom.
  await page.close()
  page = await start({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
  await page.evaluate(() => document.querySelector('#expand').click())
  await wait(500), await rest()
  if (!(await page.evaluate(() => document.body.classList.contains('mapDrawer')))) await page.locator('#mapHandle').click()
  await wait(600)
  await page.locator('#mapList .place').first().click()
  await wait(1200), await rest()
  say('desk list and card', await page.evaluate(() => {
    const box = (q) => { const e = document.querySelector(q), r = e?.getBoundingClientRect(); return r?.width && getComputedStyle(e).visibility !== 'hidden' ? r : null }
    const on = (p, q) => p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1
    const list = box('#mapSide'), card = box('#destination'), zoom = box('.zoomSet'), wrong = []
    if (!list || list.left < -1) wrong.push('the list isn’t open')
    if (!card) wrong.push('there is no card')
    if (list && card && on(list, card)) wrong.push('the list and the card lie on each other')
    if (card && (card.left < 0 || card.right > innerWidth || card.bottom > innerHeight)) wrong.push('the card is off the screen')
    if (zoom && ((list && on(list, zoom)) || (card && on(card, zoom)))) wrong.push('something lies on the zoom')
    return wrong
  }))
  console.log('     the zoom while the card is open: ' + (await page.locator('.zoomSet').isVisible() ? 'there' : 'hidden'))
  if (out) await page.screenshot({ path: out + 'desk-list-and-card.jpg', type: 'jpeg', quality: 84 })
} finally {
  await b.close()
  server.close()
}
console.log(bad ? bad + ' failed' : 'all of it holds')
process.exit(bad ? 1 : 0)
