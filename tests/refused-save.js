// 22 Dec 2026: a save this build can't read is never lost, even with the storage full. WebKit, iPhone size.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { asked, onMap } from './on-map.js'
process.env.PORT = '0'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { saveKey } = await import('../game.js')
const { webkit, devices } = await import('playwright')
const { default: server } = await import('../server.js')
if (!server.listening) await once(server, 'listening')
const url = 'http://127.0.0.1:' + server.address().port
const browser = await webkit.launch()
try {
  for (const full of [false, true]) {
    const page = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 } })
    const bad = JSON.stringify({ hello: 'a save from another age', gold: 99999, pad: 'x'.repeat(4000) })
    await page.goto(url + '/app.webmanifest')
    await page.evaluate(([k, bad, full]) => {
      localStorage.clear()
      localStorage.setItem(k, bad)
      if (!full) return localStorage.setItem(k + ':refused', 'an earlier one')
      for (let size = 1 << 20; size >= 1; size >>= 1) for (let i = 0; ; i++) try { localStorage.setItem('fill' + size + '-' + i, 'x'.repeat(size)) } catch { break }
    }, [saveKey, bad, full])
    await page.goto(url + '/?dev=1&' + asked)
    await onMap(page)
    await page.click('#begin')
    await page.waitForTimeout(6000)
    await page.evaluate(() => dispatchEvent(new Event('pagehide')))
    const got = await page.evaluate((k) => ({ main: localStorage.getItem(k), one: localStorage.getItem(k + ':refused'), two: localStorage.getItem(k + ':refused2'), warned: !document.querySelector('#warning').hidden }), saveKey)
    if (full) {
      assert.equal(got.main, bad, 'storage full: the old save stays where it was')
      assert.ok(got.warned, 'and the player is told nothing is being saved')
      // If he then chooses a new journey himself, it does take its place.
      await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<button data-act="new" id="t-new">x</button>'))
      await page.evaluate(() => document.querySelector('#t-new').click())
      await page.waitForSelector('[data-act="erase"]') // the opening's card is still up over it, so no real tap
      await page.evaluate(() => document.querySelector('[data-act="erase"]').click())
      await page.waitForTimeout(3000)
      assert.notEqual(await page.evaluate((k) => localStorage.getItem(k), saveKey), bad, 'his own choice to start again is honoured')
    } else {
      assert.equal(got.one, 'an earlier one')
      assert.equal(got.two, bad, 'a second refused save gets its own copy')
      assert.ok(!got.warned && got.main !== bad)
    }
    await page.close()
  }
  console.log('refused saves: ok')
} finally {
  await browser.close()
  server.close()
}
process.exit(0)
