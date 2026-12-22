// The painted city as one picture, to show on a page where a thing stands: no marker, buttons or pins, only the great names.
//   node tools/map-picture.mjs <folder of a release> [where to put it]
// <folder> holds dist/ (or is a dist/). It writes rome.jpg and rome.json, ostia.jpg and ostia.json, check.jpg with a dot
// on a few known places, and for the page of the models city-map-<plan>-<hash>.jpg with city-map.js. In the JSON: how to turn the game's x and z into pixels.
import { createServer } from 'node:http'
import { createHash } from 'node:crypto'
import { readFile, writeFile, mkdir, access, readdir, rm } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { webkit } from 'playwright'
const WIDE = 4000, MOST = 3e6, SMALL = 2800 // pixels across, bytes, and pixels across for a phone's page (half the bytes)
const folder = resolve(process.argv[2] || '.')
const dist = await access(join(folder, 'dist/index.html')).then(() => join(folder, 'dist'), () => folder)
const index = await readFile(join(dist, 'index.html'), 'utf8')
const build = index.match(/b\/([0-9a-f]{12})\/main\.js/)?.[1]
if (!build) throw Error(dist + ' is not a built game')
let commit = ''
try { commit = execFileSync('git', ['-C', folder, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() } catch {} // (a folder without git goes by its build)
const out = resolve(process.argv[3] || commit || build)
// A page of its own with the game's files, but without the game.
const page0 = '<!doctype html><meta charset="utf-8">' + index.match(/<script type="importmap">[^]*?<\/script>/)[0] + `<script src="b/${build}/city-data.js"></script><script src="b/${build}/city-houses.js"></script><body>`
const types = { js: 'text/javascript', css: 'text/css', html: 'text/html', json: 'application/json', woff2: 'font/woff2', png: 'image/png' }
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  if (path === '/') return res.writeHead(200, { 'Content-Type': 'text/html' }).end(page0)
  const file = join(dist, path)
  if (!file.startsWith(dist)) return res.writeHead(404).end()
  readFile(file).then((data) => res.writeHead(200, { 'Content-Type': types[path.split('.').pop()] || 'application/octet-stream' }).end(data), () => res.writeHead(404).end())
}).listen(0, '127.0.0.1')
await new Promise((go) => server.once('listening', go))
const browser = await webkit.launch()
try {
  const page = await browser.newPage({ viewport: { width: 400, height: 400 } })
  page.on('pageerror', (e) => console.log('page error: ' + e.message))
  await page.goto('http://127.0.0.1:' + server.address().port + '/')
  const made = await page.evaluate(async ({ build, WIDE, MOST, SMALL }) => {
    const get = (file) => import(`/b/${build}/${file}.js`)
    const { PLAN } = await get('city-plan')
    if (!PLAN) throw Error('this build has no bigger city')
    const [{ paintNow }, names, { rome, chartOf }, { regions }, { sites }] = await Promise.all(['atlas-paint', 'atlas-names', 'map', 'regions', 'world'].map(get))
    document.fonts.add(await new FontFace('Cinzel', `url(/b/${build}/cinzel.woff2)`, { weight: '400 900' }).load())
    const FONT = (px) => '600 ' + px + 'px Cinzel, Georgia, serif'
    const paper = (bounds, edge) => {
      const [x0, x1, z0, z1] = bounds, w = x1 - x0 + edge * 2, scale = WIDE / w, cv = document.createElement('canvas')
      cv.width = WIDE
      cv.height = Math.round((z1 - z0 + edge * 2) * scale)
      const m = { x: (x0 + x1) / 2, z: (z0 + z1) / 2, scale, hw: cv.width / 2, hh: cv.height / 2, dpr: 2 }
      return { cv, c: cv.getContext('2d'), m }
    }
    const spot = (m, x, z) => [m.hw + (x - m.x) * m.scale, m.hh + (z - m.z) * m.scale]
    // JPEG, as good as fits.
    const jpeg = (cv, most) => { for (let q = 0.92; ; q -= 0.04) { const url = cv.toDataURL('image/jpeg', q); if ((url.length * 3) / 4 < most || q < 0.4) return url.slice(url.indexOf(',') + 1) } }
    const known = (m, cv, from, places) => ({
      width: cv.width, height: cv.height, turn: 0, scale: m.scale, originX: m.hw - m.x * m.scale, originY: m.hh - m.z * m.scale,
      formula: 'px = originX + x * scale; py = originY + z * scale (pixels from the top left; x to the right, z down; north is up; no turn)',
      ground: 'The point is where the thing stands on the ground. Buildings are drawn standing up, so their roofs reach above it.',
      covers: { x: [m.x - m.hw / m.scale, m.x + m.hw / m.scale], z: [m.z - m.hh / m.scale, m.z + m.hh / m.scale] }, ...from,
      check: places.map(([name, x, z]) => ({ name, x, z, px: spot(m, x, z).map((n) => Math.round(n)) })),
    })
    const out = {}, crops = []
    const crop = (cv, m, places) => { for (const [name, x, z] of places) {
      const q = document.createElement('canvas'), c = q.getContext('2d'), [a, b] = spot(m, x, z)
      q.width = q.height = 500
      c.drawImage(cv, a - 250, b - 250, 500, 500, 0, 0, 500, 500)
      c.beginPath(), c.arc(250, 250, 9, 0, 7), (c.fillStyle = '#0a5cff'), c.fill(), (c.lineWidth = 4), (c.strokeStyle = '#fff'), c.stroke()
      c.font = '28px sans-serif', (c.fillStyle = '#000'), c.fillText(name, 12, 34)
      crops.push(q)
    } }
    {
      const { cv, c, m } = paper(rome.bounds, 28)
      paintNow(c, m, { seen: () => true })
      // The names of the hills, the river, the forums and the greatest places, set out as the game's own map does it.
      const u = 3.4, k = m.scale / u, wide = (q) => (q.kind === 'hill' ? 1.1 : q.kind === 'river' ? 2.4 : 0)
      const measure = (text, size, q = {}) => ((c.font = FONT(size)), c.measureText(text).width + wide(q) * text.length + 3)
      const items = names.layout([...names.ground(), ...names.buildings([])].map((q) => ({ ...q })), measure).filter((q) => q.text && q.rows && names.shows(q, k))
      const ink = { hill: '#6b4226', river: '#17616b', forum: '#8e1f14', forums: '#8e1f14', romanum: '#8e1f14' }
      c.lineJoin = c.lineCap = 'round'
      for (const q of items) {
        const [x, y] = spot(m, q.spot.x, q.spot.z), p = q.spot.parts[0], mid = q.spot.turn != null ? [0, 0] : [p.x, p.y], color = ink[q.kind] || '#3a2215'
        if (q.spot.lead) {
          const e = [Math.max(p.x - p.w / 2, Math.min(p.x + p.w / 2, 0)), Math.max(p.y - p.h / 2, Math.min(p.y + p.h / 2, 0))]
          for (const [w, s] of [[4, '#fbf1d6'], [1.5, color]]) (c.beginPath(), c.moveTo(x, y), c.lineTo(x + e[0] * u, y + e[1] * u), (c.lineWidth = w * u), (c.strokeStyle = s), c.stroke())
        }
        c.save()
        c.translate(x + mid[0] * u, y + mid[1] * u)
        c.scale(u, u)
        if (q.spot.turn != null) c.rotate(q.spot.turn)
        c.font = FONT(q.size)
        c.textBaseline = 'middle'
        c.letterSpacing = wide(q) + 'px'
        c.textAlign = 'center'
        q.rows.forEach((text, i) => {
          const v = (i + 0.54) * (q.tall / q.rows.length) - q.tall / 2
          c.lineWidth = 4.4, (c.strokeStyle = '#fbf1d6'), c.strokeText(text, 0, v), (c.fillStyle = color), c.fillText(text, 0, v)
        })
        c.restore()
      }
      const places = ['pantheon', 'colosseum', 'circus'].map((id) => [id, sites[id].x, sites[id].z])
      crop(cv, m, places)
      out.rome = { jpg: jpeg(cv, MOST), json: known(m, cv, { names: items.map((q) => q.text) }, places) }
      // The same, smaller, for the page of the models (a phone).
      const small = document.createElement('canvas')
      small.width = SMALL
      small.height = Math.round((cv.height * SMALL) / cv.width)
      small.getContext('2d').imageSmoothingQuality = 'high'
      small.getContext('2d').drawImage(cv, 0, 0, small.width, small.height)
      const f = small.width / cv.width, g = small.height / cv.height, { scale, originX, originY } = out.rome.json
      out.rome.small = { jpg: jpeg(small, MOST / 2), width: small.width, height: small.height, toPixel: [scale * f, 0, originX * f, 0, scale * g, originY * g] }
    }
    for (const region of Object.values(regions)) {
      const [x0, x1, z0, z1] = region.bounds, chart = chartOf({ x: (x0 + x1) / 2, z: (z0 + z1) / 2 })
      if (chart === rome) { console.log('no chart for ' + region.id); continue }
      const { cv, c, m } = paper(chart.bounds, 0)
      c.fillStyle = chart.paper || '#dccf9a'
      c.fillRect(0, 0, cv.width, cv.height)
      chart.ground(c, m, false, true)
      const places = (chart.list?.() || []).filter((q) => q.f === 'landmark' && Number.isFinite(q.x)).slice(0, 3).map((q) => [q.name, q.x, q.z])
      crop(cv, m, places)
      out[region.id] = { jpg: jpeg(cv, MOST), json: known(m, cv, {}, places) }
    }
    const sheet = document.createElement('canvas'), c = sheet.getContext('2d')
    sheet.width = crops.length * 500
    sheet.height = 500
    crops.forEach((q, i) => c.drawImage(q, i * 500, 0))
    return { plan: PLAN.meta, out, check: jpeg(sheet, MOST) }
  }, { build, WIDE, MOST, SMALL })
  await mkdir(out, { recursive: true })
  for (const [id, { jpg, json }] of Object.entries(made.out)) {
    await writeFile(join(out, id + '.jpg'), Buffer.from(jpg, 'base64'))
    await writeFile(join(out, id + '.json'), JSON.stringify({ image: id + '.jpg', map: id, commit, build, plan: made.plan.version, planDate: made.plan.date, ...json }, null, 2) + '\n')
    console.log(join(out, id + '.jpg'), json.width + 'x' + json.height, (Buffer.from(jpg, 'base64').length / 1e6).toFixed(2) + ' MB')
  }
  const { jpg, ...small } = made.out.rome.small, bytes = Buffer.from(jpg, 'base64'), plan = made.plan.version.replace(/^v/, '')
  const file = `city-map-${plan}-${createHash('sha256').update(bytes).digest('hex').slice(0, 8)}.jpg`
  for (const f of await readdir(out)) if (/^city-map-.*\.jpg$/.test(f)) await rm(join(out, f))
  await writeFile(join(out, file), bytes)
  await writeFile(join(out, 'city-map.js'), '// px = a*x + b*z + c, py = d*x + e*z + f\nexport default ' + JSON.stringify({ plan, file, ...small }) + '\n')
  const [a, b, c, d, e, f] = small.toPixel, at = made.out.rome.json.check.find((q) => q.name === 'colosseum')
  console.log(join(out, file), small.width + 'x' + small.height, (bytes.length / 1e6).toFixed(2) + ' MB; the Colosseum', at.x, at.z, '->', (a * at.x + b * at.z + c).toFixed(1), (d * at.x + e * at.z + f).toFixed(1))
  await writeFile(join(out, 'check.jpg'), Buffer.from(made.check, 'base64'))
} finally {
  await browser.close()
  server.close()
}
process.exit(0)
