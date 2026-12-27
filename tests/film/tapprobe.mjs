// node tests/film/tapprobe.mjs <built folder> <built folder whose rules make the save> <phone|laptop> <x,y> [...]: what each of these taps opens, beside Titus with the goal far away
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { readdirSync } from 'node:fs'
import { join, resolve, extname } from 'node:path'
import { pathToFileURL } from 'node:url'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit } = await import('playwright')
const [dir, rules, device, ...taps] = process.argv.slice(2), phone = device === 'phone'
const b = join(resolve(rules), 'b', readdirSync(join(rules, 'b'))[0]), load = (f) => import(pathToFileURL(join(b, f)))
const game = await load('game.js'), { saveFile } = await load('mapsave.js'), { newJourney } = await load('tutorial.js'), { sites, nearest } = await load('world.js'), engine = await load('stories/engine.js')
engine.registerStories(await (await load('stories/old.js')).playable((await load('stories/switch.js')).on))
const s = newJourney()
engine.follow(s, 'post', { key: 'tab', raw: null })
for (let a; (a = engine.current(s, 'post')) && a.id !== 'aisle'; ) if (!engine.act(s, 'post', a.id, s.receipts.stories.slots.post.token, { worked: true, ...(a.id === 'snatch' && { status: 'won', phase: 1, dodged: true, checkpoint: { post: { hurt: true, ate: false } } }), ...(a.options && { choice: a.options[0].id ?? a.options[0] }) }).ok) throw Error(a.id)
const q = nearest({ x: sites.titus.x + 1.8, z: sites.titus.z + 1 })
if (process.env.FREE) { delete s.receipts.stories.slots.post.data.followed; delete s.intro }
Object.assign(s, { x: q.x, z: q.z })
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }
const server = createServer(async (r, w) => { const p = r.url.split('?')[0]; try { const f = await readFile(join(resolve(dir), p === '/' ? 'index.html' : p)); w.writeHead(200, { 'content-type': types[extname(p)] || (p === '/' ? 'text/html' : 'application/octet-stream') }); w.end(f) } catch { w.writeHead(404).end() } })
await new Promise((f) => server.listen(0, '127.0.0.1', f))
const browser = await webkit.launch()
for (const t of taps) {
  const [x, y] = t.split(',').map(Number), c = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 }, isMobile: phone, hasTouch: phone, serviceWorkers: 'block' }), page = await c.newPage()
  try {
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [game.saveKey, JSON.stringify(saveFile(s))])
    await page.goto('http://127.0.0.1:' + server.address().port + '/?hour=11&map=2', { waitUntil: 'domcontentloaded' })
    await page.locator('#begin').waitFor({ timeout: 60000 })
    await page.waitForTimeout(1000)
    await page.locator('#begin').click()
    await page.waitForSelector('#welcome', { state: 'detached', timeout: 60000 })
    await page.waitForTimeout(2500)
    const at = await page.evaluate((o) => __arenaScreen(o.x, o.z).map(Math.round), sites.titus)
    if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT, type: 'jpeg' })
    await (phone ? page.touchscreen.tap(x, y) : page.mouse.click(x, y))
    await page.waitForTimeout(3500)
    console.log(device, t, 'his feet', at.join(), 'opened:', await page.evaluate(() => { const v = document.querySelector('#veil'); return v.hidden ? 'nothing' : v.querySelector('section').dataset.page }))
  } catch (e) { console.log(t, String(e).slice(0, 120)) }
  await c.close()
}
await browser.close(); server.close(); process.exit()
