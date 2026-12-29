import { sourcePath } from '../tools/source.js'
// Same-camera shots for the graphics round (21 Dec 2026). One page, moved from spot to spot, so before and after match.
// ROOT=/path/to/another/checkout node tests/gfx-shots.js <outdir> [name name ...]   (SIZE=laptop for 1440x900)
import { mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const root = resolve(process.env.ROOT || '.')
process.chdir(root)
process.env.PORT = '0'
const { fresh, saveKey } = await import(root + '/' + sourcePath('game.js', root))
const { webkit, devices } = await import(root + '/node_modules/playwright/index.mjs')
const server = (await import(root + '/server.js')).default
if (!server.listening) await once(server, 'listening')
const url = 'http://127.0.0.1:' + server.address().port
// name: [x, z, yaw, pitch, zoom]
export const SPOTS = {
  banner: [0, -8, 3.5, 0.32, 30],
  signpost: [-70, -28, 0.4, 0.35, 22],
  quayboard: [-160, 80, 0.2, 0.4, 34],
  suburaboard: [79, -15, 0.2, 0.45, 38],
  ring: [282, -422, 0.5, 0.6, 26],
  kerb: [150, -103, 0.5, 0.6, 26],
  gable: [52, 14, 0.4, 0.5, 60],
  gables: [47, -100, 0.4, 0.55, 80],
  shrineclivus: [150, -99, 0.4, 0.45, 26],
  shrinetuscus: [-78, 46, 0.4, 0.45, 26],
  shrinefullers: [190, -78, 0.4, 0.5, 26],
  altarcurtius: [1, 16, 0.4, 0.45, 26],
  plazaclivus: [-62, -34, 0.4, 0.8, 50],
  plazavelabrum: [-91, 30, 0.4, 0.8, 50],
  rostra: [0, -6, 0.39, 0.6, 46],
  circus: [18, 338, 0.4, 0.9, 80],
  minucia: [-300, 549, 0.4, 0.6, 50],
  naevia: [184, 540, 0.4, 0.6, 55],
  salutaris: [185, -566, 0.4, 0.55, 55],
  curia: [0, -46, 0.4, 0.5, 26],
  pier: [-233, 119, 0.5, 0.55, 40],
  oldpier: [-182, 104, 0.5, 0.55, 40],
  island: [-297, 98, 0.4, 0.95, 110],
  islandlow: [-268, 84, -0.6, 0.4, 60],
  aemilius: [-196, 157, 1.2, 0.6, 70],
  sublicius: [-262, 340, 0.6, 0.7, 80],
  aurelia: [-870, 280, 0.4, 0.5, 60],
  riverwall: [-205, 225, 0.4, 0.4, 40],
  fields: [-354, 15, 0.4, 0.5, 60],
  vialata: [-90, -430, 0.4, 0.6, 70],
  mausoleum: [-240, -470, 0.4, 0.5, 60],
  aventine: [-150, 420, 0.4, 0.55, 70],
  caelian: [360, 330, 0.4, 0.55, 70],
  altasemita: [300, -480, 0.4, 0.55, 70],
  transtib: [-420, 200, 0.4, 0.55, 70],
  capena: [205, 440, 0.4, 0.55, 70],
  subura: [150, -60, 0.4, 0.5, 60],
  basilica: [-30, 6, 0.4, 0.5, 60],
  saepta: [-150, -262, 0.4, 0.6, 60],
  crowd: [276, 98, 0.4, 0.5, 60],
  forumtop: [0, 14, 0.4, 1.2, 150],
  twinroads: [386, -253, 0.4, 0.9, 90],
  junction: [110, -95, 0.4, 0.9, 80],
  eastedge: [1190, 10, 0.4, 0.7, 80],
  southedge: [-10, 1010, 3.5, 0.3, 60],
  porta: [636, -200, 0.4, 0.6, 70],
  statues: [52, 30, 0.4, 0.4, 40],
  victory: [12, 6, 0.9, 0.35, 34],
  augustusforum: [51, -105, 0.8, 0.45, 40],
  caesarforum: [-10, -89, 0.4, 0.45, 40],
  pacis: [100, -43, 0.4, 0.55, 46],
  rostraclose: [-3, -14, 0.2, 0.4, 26],
  claudius: [306, 285, 0.4, 0.45, 40],
}
const out = resolve(process.argv[2])
const names = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(SPOTS)
await mkdir(out, { recursive: true })
const browser = await webkit.launch()
try {
  const phone = process.env.SIZE !== 'laptop'
  const page = await browser.newPage(phone ? { ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 2 } : { viewport: { width: 1440, height: 900 } })
  page.on('pageerror', (e) => console.log('PAGE ERROR', e.message))
  page.on('response', (r) => r.status() > 399 && console.log(r.status(), r.url()))
  page.on('console', (m) => m.type() === 'error' && console.log('console', m.text()))
  const s = fresh()
  Object.assign(s, { x: 0, z: 12, tips: 31, graduate: true })
  delete s.intro
  await page.route('**/main.js*', async (r) => {
    const res = await r.fetch()
    await r.fulfill({ response: res, body: (await res.text()) + '\n;window.__t={p,s,get view(){return view}}' })
  })
  await page.addInitScript(([k, s]) => localStorage.setItem(k, JSON.stringify(s)), [saveKey, s])
  await page.goto(url + '/?dev=1&hour=11')
  await page.click('#begin')
  await page.waitForTimeout(5000)
  for (const name of names) {
    const [x, z, yaw, pitch, zoom] = SPOTS[name]
    await page.evaluate(([x, z]) => { const p = window.__t.p; p.x = x; p.z = z; document.querySelectorAll('#viaCard').forEach((e) => (e.style.display = 'none')) }, [x, z])
    await page.waitForTimeout(700)
    await page.evaluate((c) => globalThis.__cam(...c), [yaw, pitch, zoom])
    await page.waitForTimeout(1600)
    await page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 88 })
  }
} finally {
  await browser.close()
  server.close()
}
console.log('shots in', out)
process.exit(0)
