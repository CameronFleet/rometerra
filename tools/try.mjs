// Opens every building in ready/ on a phone and a laptop, under the live site's security header.  node tools/try.mjs [id ...]   (no ids: all of them; DIR=<folder>: that one instead of ready/)
import { spawn } from 'node:child_process'
import { openLocal } from '/Users/cameronfleet/tiro-browser-tests/local-browser.mjs'
const root = new URL('../', import.meta.url).pathname
const srv = spawn('node', [root + 'tools/serve.mjs', process.env.DIR || root + 'ready']), url = await new Promise((ok) => srv.stdout.once('data', (d) => ok(String(d).trim())))
let bad = 0
const only = process.argv.slice(2)
try {
  for (const [browser, size] of [['webkit', 'iphone'], ['chromium', 'laptop']]) {
    const { page, close, blocked } = await openLocal({ browser, size })
    page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && !/\/(live|city-map)\.js/.test(m.location().url)) { bad++; console.log(browser, m.text().slice(0, 200)) } })
    page.on('pageerror', (e) => { bad++; console.log(browser, 'PAGE', e.message) })
    await page.goto(url)
    for (const id of await page.evaluate(async () => (await import('./list.js?t=' + Date.now())).default.map((q) => q.id))) {
      if (only.length && !only.includes(id)) continue
      await page.locator('#tabs').click()
      await page.locator(`#list .goto[data-id="${id}"]:not([data-kind])`).click()
      await page.waitForFunction((id) => study.id === id && study.ready, id, { timeout: 60000 })
      for (const b of ['#kind', '#angle', '#dusk', '#old', '#info', '#shut', '#new', '#newshut', '#inside', '#angle', '#inside']) if (await page.locator(b).isVisible()) { await page.locator(b).click(); await page.waitForTimeout(250) }
      console.log(browser, id, JSON.stringify(await page.evaluate(() => study.stats())), 'wide?', await page.evaluate(() => document.documentElement.scrollWidth > innerWidth))
    }
    if (blocked.size) { bad++; console.log('outside addresses', [...blocked]) }
    await close()
  }
} finally { srv.kill() }
console.log('errors', bad); process.exit(bad ? 1 : 0)
