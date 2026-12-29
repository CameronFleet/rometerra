// Does today's city look the same as an older build's? Twelve spots at iPhone size in WebKit, on a stopped clock with
// seeded dice, this build against BASE taken out of git, with load time and memory for both.
//   BASE=5c060b5 OUT=.playtest/same node tests/same-shots.js      Prints the share of pixels that differ at each spot.
import { execFileSync, spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fresh, saveKey } from '../src/game/game.js'
import { glMeter, sceneBytes, before, started, processes } from './m3-meter.js'
import { guideOff } from './guide-off.js'
process.env.PLAYWRIGHT_BROWSERS_PATH = '0'
const { webkit, devices } = await import('playwright')
const base = process.env.BASE || '5c060b5',
  out = process.env.OUT || '.playtest/same',
  root = new URL('..', import.meta.url).pathname
mkdirSync(out, { recursive: true })
const dir = mkdtempSync(join(tmpdir(), 'rome-shots-'))
execFileSync('sh', ['-c', 'git archive ' + base + ' | tar -x -C "$0"', dir], { cwd: root })
symlinkSync(join(root, 'node_modules'), join(dir, 'node_modules'))
// The Forum, the Capitol's slope and the Tabularium, Subura, two hilltops, a gate, the river, the Appian tombs...
const spots = [[0, 3], [-86, -38], [-124, -59], [150, -60], [-177, 156], [-191, 296], [-867, 112], [180, -470], [60, 135], [604, -222], [458, 690], [-222, -574]]
const serve = (cwd) =>
  new Promise((done) => {
    const p = spawn(process.execPath, ['server.js'], { cwd, env: { ...process.env, PORT: '0' }, stdio: ['ignore', 'pipe', 'inherit'] })
    p.stdout.on('data', (d) => /http:\S+/.test(d) && done({ p, url: String(d).match(/http:\S+/)[0] }))
  })
const browser = await webkit.launch()
const report = {}
try {
  for (const [name, cwd] of [['before', dir], ['after', root]]) {
    const { p, url } = await serve(cwd)
    const ctx = await browser.newContext({ ...devices['iPhone 13'], viewport: { width: 393, height: 659 }, deviceScaleFactor: 1 })
    const old = before()
    const page = await ctx.newPage()
    page.on('pageerror', (e) => console.log(name, 'ERROR', e.message))
    await page.addInitScript(glMeter)
    await page.addInitScript(guideOff)
    await page.addInitScript(() => {
      let n = 12345
      Math.random = () => (n = (n * 1103515245 + 12345) % 2147483648) / 2147483648
    })
    await page.addInitScript(([k, d]) => localStorage.setItem(k, JSON.stringify(d)), [saveKey, { ...fresh(), track: 'orders', tips: 255 }])
    await page.route('**/main.js', async (r) => {
      const a = await r.fetch()
      await r.fulfill({ response: a, body: (await a.text()) + '\nwindow.__t={p,s,get view(){return view},stop:()=>(path=[],pending=null)}' })
    })
    const t0 = Date.now()
    await page.goto(url + '/?hour=11&day=1', { waitUntil: 'commit' })
    await page.waitForFunction(() => window.__t?.view)
    const loadMs = Date.now() - t0
    const own = started(old)
    await page.tap('#begin')
    await page.waitForTimeout(1200)
    for (let i = 0; i < 4 && (await page.locator('#film:not([hidden]) button').count()); i++) await page.tap('#film button')
    await page.waitForTimeout(1200)
    // Only the ground and what is built on it: people, carts and dogs come and go.
    await page.addStyleTag({ content: 'body > *:not(#world) { visibility: hidden !important }' })
    for (const [i, [x, z]] of spots.entries()) {
      await page.evaluate(([x, z]) => (__t.stop(), Object.assign(__t.p, { x, z })), [x, z])
      await page.waitForTimeout(1600)
      await page.evaluate(() => {
        const v = __t.view
        v.renderer.setAnimationLoop?.(null)
        v.scene.traverse((o) => (o.isInstancedMesh || o.isSprite) && (o.visible = false))
        globalThis.__cam?.(0.5, 0.6, 46)
      })
      await page.waitForTimeout(500)
      await page.screenshot({ path: `${out}/${i}-${name}.png` })
    }
    const read = await page.evaluate(() => __gl())
    report[name] = { loadMs, gl: read, memory: processes(own) }
    await ctx.close()
    p.kill()
  }
  const page = await browser.newPage()
  report.spots = {}
  for (const [i, at] of spots.entries()) {
    const [a, b] = ['before', 'after'].map((n) => 'data:image/png;base64,' + readFileSync(`${out}/${i}-${n}.png`, 'base64'))
    report.spots[at] = await page.evaluate(async ([a, b]) => {
      const px = async (src) => {
        const im = new Image()
        im.src = src
        await im.decode()
        const c = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }).getContext('2d')
        c.drawImage(im, 0, 0)
        return c.getImageData(0, 0, im.width, im.height).data
      }
      const [p, q] = [await px(a), await px(b)]
      let n = 0
      for (let i = 0; i < p.length; i += 4) if (Math.max(Math.abs(p[i] - q[i]), Math.abs(p[i + 1] - q[i + 1]), Math.abs(p[i + 2] - q[i + 2])) > 12) n++
      return +((400 * n) / p.length).toFixed(2)
    }, [a, b])
  }
} finally {
  await browser.close()
  rmSync(dir, { recursive: true, force: true })
}
writeFileSync(out + '/report.json', JSON.stringify(report, null, 1))
console.log(JSON.stringify(report, null, 1))
process.exit(0)
