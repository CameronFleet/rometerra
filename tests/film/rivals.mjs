// node tests/film/rivals.mjs <built folder> <out> [rival keys]: a picture of the fight with a street rival while his red shows, without a key the first of
// each quarter on a hill and one on the level. (26 Dec: on the hills the red hung in the air.)
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { mkdirSync } from 'node:fs'
import { join, resolve, extname } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit } = await import('playwright')
const [dir, out, ...asked] = process.argv.slice(2)
mkdirSync(out, { recursive: true })
const { turf, nearest } = await import('../../src/city/world.js'), { elevation } = await import('../../src/map/geography.js'), { fresh, saveKey } = await import('../../src/game/game.js'), { saveFile } = await import('../../src/map/mapsave.js')
const high = turf.filter((e) => elevation(e.x, e.z) > 1), firsts = [...new Map(high.map((e) => [e.name, e]).reverse()).values()].reverse()
const list = asked.length ? asked.map((k) => turf.find((e) => String(e.key) === k)) : [...firsts, turf.find((e) => elevation(e.x, e.z) < 0.1)]
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.wasm': 'application/wasm', '.woff2': 'font/woff2' }
const server = createServer(async (q, r) => {
  const path = decodeURIComponent(q.url.split('?')[0])
  try { const b = await readFile(join(resolve(dir), path === '/' ? 'index.html' : path)); r.writeHead(200, { 'content-type': types[extname(path || '.html')] || (path === '/' ? 'text/html' : 'application/octet-stream') }); r.end(b) } catch { r.writeHead(404); r.end() }
})
await new Promise((f) => server.listen(0, '127.0.0.1', f))
const browser = await webkit.launch()
for (const e of list) {
  const s = fresh(), at = nearest({ x: e.x + 3, z: e.z + 2 })
  delete s.intro
  Object.assign(s, { x: at.x, z: at.z })
  s.xp.Brawling = 4000
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' }), name = e.name.toLowerCase().replace(/\W+/g, '-')
  try {
    await page.addInitScript(([k, v]) => { if (!sessionStorage.seeded) localStorage.setItem(k, v), (sessionStorage.seeded = '1') }, [saveKey, JSON.stringify(saveFile(s))])
    await page.goto('http://127.0.0.1:' + server.address().port + '/?hour=11&map=2', { waitUntil: 'domcontentloaded' })
    await page.locator('#begin').waitFor({ timeout: 90000 })
    await page.waitForTimeout(1500)
    await page.locator('#begin').click()
    await page.waitForSelector('#welcome', { state: 'detached', timeout: 60000 })
    await page.waitForTimeout(1500)
    await page.evaluate((k) => { const b = document.createElement('button'); b.dataset.act = 'target ' + k; b.hidden = true; document.body.append(b); b.click(); b.remove() }, e.key)
    await page.waitForFunction(() => { const t = window.__street?.state?.tele; return t && t.left < t.ms * 0.6 }, null, { timeout: 40000, polling: 50 })
    await page.screenshot({ path: join(out, name + '.jpg'), type: 'jpeg', quality: 85 })
    console.log(name, 'hill', elevation(e.x, e.z).toFixed(1), 'red seen')
  } catch (x) { await page.screenshot({ path: join(out, name + '-stuck.jpg'), type: 'jpeg', quality: 85 }).catch(() => {}); console.log(name, 'hill', elevation(e.x, e.z).toFixed(1), 'NOT SEEN', String(x).slice(0, 150)) }
  await page.close()
}
await browser.close()
server.close()
process.exit()
