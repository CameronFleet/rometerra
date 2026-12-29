// An older game and this one online together at the pool: node tests/bath-online.js <folder of the older game> <outdir>
// Runs the real multiplayer service on a spare port of this Mac, and both games side by side.
import { spawn } from 'node:child_process'
import { homedir } from 'node:os'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
process.env.ROME_MAP = '2'
const [older, out] = process.argv.slice(2)
const { fresh, saveKey } = await import('../src/game/game.js')
const { great, without } = await import('../src/landmarks/great.js')
const { nearest } = await import('../src/city/world.js')
const { saveFile } = await import('../src/map/mapsave.js')
const { webkit } = await import('playwright')
const kids = [], serve = (cwd, port) => new Promise((r) => { const k = spawn('node', ['server.js'], { cwd, env: { ...process.env, PORT: String(port) }, stdio: ['ignore', 'pipe', 'inherit'] }); kids.push(k); k.stdout.once('data', () => r('http://127.0.0.1:' + port)) })
const PORTS = [5711, 5712, 5713]
let bad = 0, browser
try {
  const urls = await Promise.all([serve(process.cwd(), PORTS[0]), serve(older, PORTS[1])])
  const mp = spawn('bun', [homedir() + '/little-stalling-server/server/rome-mp/mp.ts'], { env: { ...process.env, PORT: String(PORTS[2]), MP_ORIGINS: urls.join(','), MP_PER_IP: '20', MP_TRUST_PROXY: '0' }, stdio: ['ignore', 'pipe', 'inherit'] })
  kids.push(mp)
  await new Promise((r) => mp.stdout.once('data', r))
  browser = await webkit.launch()
  const o = great.caracalla, join = async (url, name, u) => {
    const ctx = await browser.newContext({ viewport: { width: 393, height: 659 } }), page = await ctx.newPage(), at = nearest(without(o, u, -48.6)), s = Object.assign(fresh(), { tips: 31, graduate: true, calendar: 7, ...at })
    delete s.intro
    page.on('console', (m) => m.type() === 'warning' && console.log(name, m.text().slice(0, 160)))
    page.on('pageerror', (e) => (bad++, console.log(name, 'PAGE ERROR', e.message)))
    await page.route('**/main.js*', async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,travel,get view(){return view}}' }) })
    await page.addInitScript(([k, s]) => { localStorage.setItem(k, JSON.stringify(s)); localStorage.setItem('rometerra.guide', JSON.stringify({ off: true })) }, [saveKey, saveFile(s)])
    await page.goto(url + '/?dev=1&hour=11&map=2&mp=' + encodeURIComponent('ws://127.0.0.1:' + PORTS[2] + '/mp'), { timeout: 90000 })
    await page.waitForFunction(() => window.__t?.view, null, { timeout: 90000 })
    if (await page.locator('#mpName').count()) await page.fill('#mpName', name)
    await page.click('#begin')
    await page.waitForTimeout(6000)
    return page
  }
  const now = await join(urls[0], 'Newer', -1), then = await join(urls[1], 'Older', 3)
  const tags = (p) => p.$$eval('.mp-tag', (l) => l.map((e) => [e.querySelector('b')?.textContent, e.style.visibility]))
  await now.waitForTimeout(3000)
  console.log('on dry land  new sees', JSON.stringify(await tags(now)), ' old sees', JSON.stringify(await tags(then)))
  await now.click('#bathLabel')
  await now.waitForTimeout(5000)
  console.log('new swims', JSON.stringify(await now.evaluate(() => window.__bath.state)), ' new sees', JSON.stringify(await tags(now)), ' old sees', JSON.stringify(await tags(then)))
  await now.screenshot({ path: out + '/online-new.jpg', type: 'jpeg', quality: 80 })
  await then.screenshot({ path: out + '/online-old.jpg', type: 'jpeg', quality: 80 })
  await now.click('#bathLabel')
  await now.waitForTimeout(4000)
  console.log('out again  new sees', JSON.stringify(await tags(now)), ' old sees', JSON.stringify(await tags(then)))
} finally { await browser?.close(); for (const k of kids) k.kill() }
process.exit(bad ? 1 : 0)
