// Pictures and costs of the gladiator types: node tests/kit-shots.js <out folder> <plan.json>, from the game's folder.
// plan: [{ name, men: [{ type, x, z, yaw, pose, ... }], shot: { w, h, eye, at, fov } }]. Its own small file server, WebKit.
import { createServer } from 'node:http'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { extname, resolve, normalize } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit } = await import('playwright')
const out = resolve(process.argv[2]), plan = JSON.parse(await readFile(process.argv[3], 'utf8')), root = process.cwd()
const kinds = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' }
const server = createServer(async (q, r) => {
  try {
    const f = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname))
    if (f.includes('..')) throw 0
    const body = await readFile(root + f)
    r.writeHead(200, { 'content-type': kinds[extname(f)] || 'application/octet-stream' }).end(body)
  } catch { r.writeHead(404).end() }
}).listen(0, '127.0.0.1')
await new Promise((go) => server.on('listening', go))
await mkdir(out, { recursive: true })
const browser = await webkit.launch()
let bad = 0
try {
  const page = await browser.newPage({ viewport: { width: 400, height: 400 } })
  page.on('pageerror', (e) => (bad++, console.log('PAGE ERROR', e.message)))
  page.on('console', (m) => m.type() === 'error' && console.log('console', m.text()))
  await page.goto('http://127.0.0.1:' + server.address().port + '/tests/kit-gallery.html?hold=1')
  await page.evaluate(async () => { const f = new FontFace('Cinzel', 'url(/cinzel.woff2)', { weight: '400 900' }); document.fonts.add(await f.load()) })
  await page.waitForFunction(() => document.title === 'ready', null, { timeout: 60000 })
  for (const { name, men, shot } of plan) {
    const [url, cost] = await page.evaluate(([men, shot]) => {
      const k = window.kit
      if (men) k.clear(), men.forEach(k.add)
      if (!shot) return [null, k.men.map(k.cost)]
      k.shoot(shot)
      return [k.picture(shot.labels), k.men.map(k.cost)]
    }, [men, shot])
    if (url) await writeFile(out + '/' + name + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
    console.log(name, cost.map((c) => c.draws + ' draws ' + c.tris + ' tris').join(' | '))
  }
} finally {
  await browser.close()
  server.close()
}
process.exit(bad ? 1 : 0)
